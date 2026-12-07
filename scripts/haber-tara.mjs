// Ücretsiz haber kaynaklarını tarar, yeni gelişmeleri ŞİFRELİ olarak public/gelismeler.json'a yazar.
//
// Kaynaklar:
//   - Google Haberler RSS araması (ücretsiz, anahtar gerektirmez; yüzlerce Türk haber sitesini kapsar)
//   - scripts/haber-kaynaklari.json içindeki ek RSS adresleri (anahtar kelimeyle süzülür)
//
// İki tür gelişme bulunur:
//   gecis : "AK Parti'ye geçti / rozet taktı / CHP'den istifa" gibi yeni parti değişikliği haberleri
//   kisi  : listede zaten olan kişilerle ilgili son haberler
//
// Dosya, kayitlar.json ile AYNI şifre ve AYNI salt ile şifrelenir; böylece siteye giriş yapmış
// cihaz ek bir şey sormadan açar. Şifre sadece GitHub'daki SIFRE gizli değişkeninde durur.
//
// Kullanım:  SIFRE='...' node scripts/haber-tara.mjs
// Deneme:    node scripts/haber-tara.mjs --deneme ornek.xml   (ağa çıkmaz, şifrelemez, sonucu yazdırır)

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash, webcrypto as crypto } from 'node:crypto'

const KAYITLAR = 'public/kayitlar.json'
const CIKTI = 'public/gelismeler.json'
const EK_KAYNAKLAR = 'scripts/haber-kaynaklari.json'
const SAKLAMA_GUN = 60
const EN_FAZLA = 400

// Parti değişikliği aramaları (Google Haberler sözdizimi)
const GECIS_ARAMALARI = [
  '"AK Parti\'ye geçti"',
  '"AK Parti\'ye katıldı" belediye',
  '"rozet taktı" belediye başkanı',
  '"rozetini taktı" AK Parti',
  '"CHP\'den istifa" belediye başkanı',
  '"Yeni Parti\'den istifa"',
  '"meclis üyesi" "AK Parti\'ye"',
]
// Ek RSS akışlarında haberi seçmek için
const GECIS_DESENI = /(ak parti'?ye (geçti|geçen|katıldı|katılan|katılacak)|rozet(ini|lerini)? takt|chp'?den istifa|yeni parti'?den istifa)/i

const kucuk = (s) => (s || '').toLocaleLowerCase('tr-TR')
const ozet = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12)
const bekle = (ms) => new Promise((r) => setTimeout(r, ms))

// ---- RSS ----

const varliklar = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
function metin(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, v) => {
      if (v[0] === '#') return String.fromCodePoint(v[1] === 'x' ? parseInt(v.slice(2), 16) : parseInt(v.slice(1), 10))
      return varliklar[v.toLowerCase()] ?? m
    })
    .replace(/\s+/g, ' ')
    .trim()
}
const etiket = (xml, ad) => {
  const m = xml.match(new RegExp(`<${ad}(?:\\s[^>]*)?>([\\s\\S]*?)</${ad}>`, 'i'))
  return m ? metin(m[1]) : ''
}

export function rssOku(xml) {
  const ogeler = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []
  return ogeler.map((o) => {
    let baslik = etiket(o, 'title')
    let kaynak = etiket(o, 'source')
    // Google Haberler başlığı "Başlık - Kaynak" biçimindedir
    if (kaynak && baslik.endsWith(` - ${kaynak}`)) baslik = baslik.slice(0, -(kaynak.length + 3))
    const kaynakUrl = (o.match(/<source[^>]*url="([^"]+)"/i) || [])[1] || ''
    const link = etiket(o, 'link') || (o.match(/<link[^>]*href="([^"]+)"/i) || [])[1] || ''
    const t = new Date(etiket(o, 'pubDate') || etiket(o, 'dc:date') || Date.now())
    if (!kaynak) {
      try {
        kaynak = new URL(link).hostname.replace(/^www\./, '')
      } catch {
        kaynak = ''
      }
    }
    return {
      baslik,
      kaynak,
      kaynakUrl,
      link,
      tarih: Number.isNaN(t.getTime()) ? '' : t.toISOString().slice(0, 10),
    }
  })
}

async function getir(url) {
  for (let deneme = 1; deneme <= 3; deneme++) {
    try {
      const c = await fetch(url, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; haber-tarayici/1.0)' },
        signal: AbortSignal.timeout(20_000),
      })
      if (c.ok) return await c.text()
      console.warn(`  ${c.status} ${url}`)
    } catch (e) {
      console.warn(`  hata (${deneme}) ${url}: ${e.message}`)
    }
    await bekle(1500 * deneme)
  }
  return ''
}

const googleHaber = (sorgu, gun = 3) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(`${sorgu} when:${gun}d`)}&hl=tr&gl=TR&ceid=TR:tr`

// ---- Şifre ----

const b64 = (buf) => Buffer.from(buf).toString('base64')
const b64coz = (s) => Uint8Array.from(Buffer.from(s, 'base64'))

async function anahtar(sifre, salt, iter) {
  const temel = await crypto.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: b64coz(salt), iterations: iter },
    temel,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
async function coz(zarf, sifre) {
  const k = await anahtar(sifre, zarf.salt, zarf.iter)
  const duz = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64coz(zarf.iv) }, k, b64coz(zarf.veri))
  return JSON.parse(new TextDecoder().decode(duz))
}
async function sifrele(veri, sifre, salt, iter) {
  const k = await anahtar(sifre, salt, iter)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const s = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(veri)))
  return { v: 1, kdf: 'PBKDF2-SHA256', iter, salt, iv: b64(iv), veri: b64(s) }
}

// ---- Ana iş ----

// Aynı haberin farklı sitelerdeki kopyalarını tek saymak için
const baslikAnahtari = (b) => kucuk(b).replace(/[^a-zçğıöşü0-9 ]/gi, '').split(' ').filter(Boolean).slice(0, 9).join(' ')

export function adaylariSec(ogeler, { tur, kisi, bilinenLinkler, kisiler }) {
  const cikti = []
  for (const o of ogeler) {
    if (!o.baslik || !o.link || bilinenLinkler.has(o.link)) continue
    if (tur === 'gecis' && !GECIS_DESENI.test(o.baslik) && !/ak parti|akp/i.test(o.baslik)) continue
    if (tur === 'kisi' && !kucuk(o.baslik).includes(kucuk(kisi))) continue
    const ilgili = kisiler.filter((ad) => kucuk(o.baslik).includes(kucuk(ad)))
    cikti.push({
      id: ozet(baslikAnahtari(o.baslik)),
      tur: tur === 'gecis' && ilgili.length ? 'kisi' : tur,
      baslik: o.baslik,
      kaynak: o.kaynak,
      link: o.link,
      tarih: o.tarih,
      kisiler: ilgili,
    })
  }
  return cikti
}

async function main() {
  const arg = process.argv.slice(2)
  if (arg[0] === '--deneme') {
    const ogeler = rssOku(readFileSync(arg[1], 'utf8'))
    const a = adaylariSec(ogeler, { tur: 'gecis', bilinenLinkler: new Set(), kisiler: ['Candan Yüceer'] })
    console.log(JSON.stringify(a, null, 2))
    return
  }

  const sifre = process.env.SIFRE
  if (!sifre) {
    console.error('SIFRE tanımlı değil. GitHub > Settings > Secrets and variables > Actions > New repository secret: SIFRE')
    process.exit(1)
  }

  const zarf = JSON.parse(readFileSync(KAYITLAR, 'utf8'))
  let kayitlar
  try {
    kayitlar = await coz(zarf, sifre)
  } catch {
    console.error('SIFRE kayitlar.json dosyasını açmıyor. Sitedeki şifreyle aynı olmalı.')
    process.exit(1)
  }
  const bilinenLinkler = new Set(
    kayitlar.flatMap((k) => [k.haberLinki, ...(k.kaynaklar || []).map((x) => x.url)]).filter(Boolean),
  )
  const kisiler = [...new Set(kayitlar.filter((k) => k.yayinda !== false).map((k) => (k.kisiAdi || '').trim()).filter(Boolean))]

  // Önceki gelişmeler (başka salt ile şifrelenmiş olabilir; şifre aynıysa açılır)
  let onceki = []
  let oncekiSalt = ''
  if (existsSync(CIKTI)) {
    try {
      const eski = JSON.parse(readFileSync(CIKTI, 'utf8'))
      oncekiSalt = eski.salt
      onceki = (await coz(eski, sifre)).adaylar || []
    } catch {
      console.warn('Önceki gelismeler.json açılamadı, baştan başlanıyor.')
    }
  }

  const yeni = []
  console.log('Parti değişikliği aramaları…')
  for (const s of GECIS_ARAMALARI) {
    yeni.push(...adaylariSec(rssOku(await getir(googleHaber(s))), { tur: 'gecis', bilinenLinkler, kisiler }))
    await bekle(800)
  }

  console.log(`Listedeki ${kisiler.length} kişi için aramalar…`)
  for (const kisi of kisiler) {
    yeni.push(...adaylariSec(rssOku(await getir(googleHaber(`"${kisi}"`, 2))), { tur: 'kisi', kisi, bilinenLinkler, kisiler }))
    await bekle(800)
  }

  if (existsSync(EK_KAYNAKLAR)) {
    const ek = JSON.parse(readFileSync(EK_KAYNAKLAR, 'utf8'))
    console.log(`${ek.length} ek RSS akışı…`)
    for (const { url } of ek) {
      const ogeler = rssOku(await getir(url)).filter(
        (o) => GECIS_DESENI.test(o.baslik) || kisiler.some((ad) => kucuk(o.baslik).includes(kucuk(ad))),
      )
      yeni.push(...adaylariSec(ogeler, { tur: 'gecis', bilinenLinkler, kisiler }))
    }
  }

  const simdi = new Date().toISOString()
  const sinir = new Date(Date.now() - SAKLAMA_GUN * 864e5).toISOString().slice(0, 10)
  const hepsi = new Map(onceki.map((a) => [a.id, a]))
  let eklenen = 0
  for (const a of yeni) {
    if (hepsi.has(a.id)) continue
    hepsi.set(a.id, { ...a, bulunma: simdi })
    eklenen++
  }
  const adaylar = [...hepsi.values()]
    .filter((a) => !a.tarih || a.tarih >= sinir)
    .filter((a) => !bilinenLinkler.has(a.link))
    .sort((a, b) => (b.tarih || '').localeCompare(a.tarih || '') || b.bulunma.localeCompare(a.bulunma))
    .slice(0, EN_FAZLA)

  if (!eklenen && adaylar.length === onceki.length && oncekiSalt === zarf.salt) {
    console.log('Yeni gelişme yok, dosya değişmedi.')
    return
  }
  writeFileSync(CIKTI, JSON.stringify(await sifrele({ guncelleme: simdi, adaylar }, sifre, zarf.salt, zarf.iter)))
  console.log(`${eklenen} yeni gelişme, toplam ${adaylar.length} → ${CIKTI}`)
}

if (import.meta.url === `file://${process.argv[1]}`) await main()

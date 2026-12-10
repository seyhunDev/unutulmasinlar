// Kayıtlar: ŞİMDİLİK YEREL SÜRÜM (Firebase yok).
//
// - Yayındaki `public/kayitlar.json` ŞİFRELİDİR (bkz. kilit.js); sadece şifreyi bilen açar.
// - Admin'in eklediği/düzenlediği kayıtlar önce bu tarayıcıda (localStorage) tutulur.
//   Bu cihazda yerel kayıt varsa site onları gösterir.
// - Admin "Dışa aktar" ile JSON dosyasını indirip repodaki `public/kayitlar.json`
//   yerine koyunca kayıtlar herkese yayınlanır.
//
// Firebase'e geçerken: src/lib/firebase-surumu/kayitlar.js bu dosyanın yerine konur
// (dışa açılan fonksiyonlar aynıdır).

const ANAHTAR = 'unutulmasinlar_kayitlar'
const OLAY = 'unutulmasinlar:kayitlar'
import { coz, kayitliKilit, sifreliMi, sifrele } from './kilit'

const YAYIN_DOSYASI = `${import.meta.env.BASE_URL}kayitlar.json`

let onbellek = null // son okunan liste

function yereldenOku() {
  try {
    const ham = localStorage.getItem(ANAHTAR)
    return ham ? JSON.parse(ham) : null
  } catch {
    return null
  }
}

// Yayındaki dosyanın ham hali (şifreli zarf)
export async function yayindakiZarf() {
  const cevap = await fetch(YAYIN_DOSYASI, { cache: 'no-cache' })
  if (!cevap.ok) throw new Error('Kayıt dosyası bulunamadı.')
  return cevap.json()
}

async function yayindanOku() {
  const zarf = await yayindakiZarf()
  if (!sifreliMi(zarf)) return Array.isArray(zarf) ? zarf : []
  const kilit = await kayitliKilit()
  if (!kilit) throw new Error('Kilitli')
  return coz(zarf, kilit.anahtar)
}

const sirala = (liste) => [...liste].sort((a, b) => (b.olusturma || 0) - (a.olusturma || 0))

async function hepsiniGetir() {
  const yerel = yereldenOku()
  onbellek = sirala(yerel ?? (await yayindanOku()))
  return onbellek
}

function kaydet(liste) {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(liste))
  } catch {
    throw new Error('Tarayıcı hafızası doldu. Daha küçük resim seçin ya da bazı kayıtları silin.')
  }
  onbellek = sirala(liste)
  window.dispatchEvent(new Event(OLAY))
}

// Değiştirmeden önce: bu cihazda yerel liste yoksa yayındaki listeden başla
async function duzenlenecekListe() {
  return yereldenOku() ?? (await yayindanOku())
}

// Tüm kayıtları dinler (yeniden eskiye). Geri dönüş: dinlemeyi bırakan fonksiyon
export function kayitlariDinle(geriCagir, hataCagir) {
  let bitti = false
  const yenile = () =>
    hepsiniGetir()
      .then((l) => !bitti && geriCagir(l))
      .catch((e) => !bitti && hataCagir?.(e))
  const depoOlayi = (e) => (e.key === null || e.key === ANAHTAR) && yenile()
  yenile()
  window.addEventListener(OLAY, yenile)
  window.addEventListener('storage', depoOlayi) // diğer sekmeler
  return () => {
    bitti = true
    window.removeEventListener(OLAY, yenile)
    window.removeEventListener('storage', depoOlayi)
  }
}

export async function kayitGetir(id) {
  const liste = onbellek ?? (await hepsiniGetir())
  return liste.find((k) => k.id === id) ?? null
}

function temizle(veri) {
  return {
    baslik: (veri.baslik || '').trim(),
    kisiAdi: (veri.kisiAdi || '').trim(),
    tarih: veri.tarih || '',
    haberLinki: (veri.haberLinki || '').trim(),
    aciklama: (veri.aciklama || '').trim(),
    fotograf: veri.fotograf || '',
    yuz: veri.yuz || '',
    yayinda: veri.yayinda !== false,
    // Ek alanlar (düzenlemede kaybolmasın)
    kategori: (veri.kategori || '').trim(),
    gorev: (veri.gorev || '').trim(),
    belediye: (veri.belediye || '').trim(),
    eskiParti: (veri.eskiParti || '').trim(),
    yayinOrgani: (veri.yayinOrgani || '').trim(),
    fotografKaynagi: (veri.fotografKaynagi || '').trim(),
    kaynaklar: Array.isArray(veri.kaynaklar)
      ? veri.kaynaklar.filter((k) => k && /^https?:\/\//i.test(k.url || '')).map((k) => ({ ad: (k.ad || '').trim(), url: k.url.trim() }))
      : [],
  }
}

const yeniId = () =>
  globalThis.crypto?.randomUUID?.().slice(0, 12) ?? Math.random().toString(36).slice(2, 14)

export async function kayitEkle(veri) {
  const liste = await duzenlenecekListe()
  const simdi = Date.now()
  const kayit = { id: yeniId(), ...temizle(veri), olusturma: simdi, guncelleme: simdi }
  kaydet([kayit, ...liste])
  return kayit
}

async function degistir(id, fn) {
  const liste = await duzenlenecekListe()
  kaydet(liste.map((k) => (k.id === id ? { ...k, ...fn(k), guncelleme: Date.now() } : k)))
}

export const kayitGuncelle = (id, veri) => degistir(id, () => temizle(veri))
export const yayinDurumuDegistir = (id, yayinda) => degistir(id, () => ({ yayinda }))

export async function kayitSil(id) {
  const liste = await duzenlenecekListe()
  kaydet(liste.filter((k) => k.id !== id))
}

// ---- Yerel sürüme özel: dışa/içe aktarma ----

// Bu cihazda yayına gönderilmemiş yerel kayıt var mı?
export const yerelKayitVar = () => yereldenOku() !== null

// Listeyi bu cihazın şifresiyle şifreleyip kayitlar.json olarak indirir
export async function disaAktar() {
  const liste = onbellek ?? (await hepsiniGetir())
  const kilit = await kayitliKilit()
  if (!kilit) throw new Error('Kilit bulunamadı, tekrar giriş yapın.')
  const blob = new Blob([JSON.stringify(await sifrele(liste, kilit))], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'kayitlar.json'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

// Seçilen JSON dosyasını bu cihazın listesi yapar
export async function iceAktar(dosya) {
  let veri = JSON.parse(await dosya.text())
  if (sifreliMi(veri)) {
    const kilit = await kayitliKilit()
    try {
      veri = await coz(veri, kilit.anahtar)
    } catch {
      throw new Error('Bu dosya başka bir şifreyle kilitlenmiş.')
    }
  }
  const liste = Array.isArray(veri) ? veri : veri.kayitlar
  if (!Array.isArray(liste)) throw new Error('Dosya geçerli bir kayıt listesi değil.')
  kaydet(liste.filter((k) => k && k.id && k.baslik))
  return liste.length
}

// Yerel değişiklikleri siler, yayındaki listeye döner
export function yereliTemizle() {
  try {
    localStorage.removeItem(ANAHTAR)
  } catch {
    /* yok say */
  }
  onbellek = null
  window.dispatchEvent(new Event(OLAY))
}

// "2025-03-14" → "14 Mart 2025"
export function tarihYaz(tarih) {
  if (!tarih) return ''
  const d = new Date(`${tarih}T12:00:00`)
  if (Number.isNaN(d.getTime())) return tarih
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// Linkten sadece site adını çıkarır: "https://www.bbc.com/..." → "bbc.com"
export function siteAdi(link) {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

// Şifre değişince: önce mevcut liste bu cihaza alınır (yayındaki dosya eski şifreyle kalır),
// sonra yeni anahtar kaydedilir. "kayitlar.json indir" + yükleme ile yeni şifre yayına geçer.
export async function sifreyiDegistir(yeniSifre) {
  const liste = await hepsiniGetir()
  // Kanal listesi de bu cihaza alınır, yoksa yeni anahtarla yayındaki kanallar.json açılmaz
  const kanallar = await import('./kanallar')
  const kanalAyarlari = await kanallar.ayarlariGetir()
  const { sifreDegistir } = await import('./kilit')
  await sifreDegistir(yeniSifre)
  kaydet(liste)
  if (kanalAyarlari.apiAnahtari || kanalAyarlari.kanallar.length) kanallar.yereleYaz(kanalAyarlari)
}

// Kilit ekranı için: bu cihazdaki anahtar geçerli mi?
export async function kilitGecerli() {
  try {
    if (yerelKayitVar()) return true
    await yayindanOku()
    return true
  } catch {
    return false
  }
}

// Açıklamanın sonundaki "Fotoğraf: ..." kaynak satırını ayıklar (kaynak ayrıca gösteriliyor)
export const kisaAciklama = (a = '') => a.split(/\n\s*\nFotoğraf:/)[0].trim()

// Basit admin şifre sistemi: ŞİMDİLİK YEREL SÜRÜM (Firebase yok).
//
// Şifre özeti ve sürüm numarası bu tarayıcıda tutulur: { sifreHash, surum }.
// Giriş yapınca cihaz hatırlanır. Şifre değişirse ya da "tüm oturumları kapat"
// yapılırsa sürüm artar ve bu tarayıcının diğer sekmeleri anında çıkış yapar.
// Not: Veri sunucuda olmadığı için şifre cihaza özeldir; her cihazda ilk şifre 123456'dır.
// Firebase'e geçince src/lib/firebase-surumu/yetki.js ile tüm cihazlar birlikte çalışır.

export const VARSAYILAN_SIFRE = '123456'
const AYAR_ANAHTARI = 'unutulmasinlar_ayar'
const OTURUM_ANAHTARI = 'unutulmasinlar_admin'
const OLAY = 'unutulmasinlar:ayar'

const oku = (anahtar) => {
  try {
    return JSON.parse(localStorage.getItem(anahtar) || 'null')
  } catch {
    return null
  }
}
const yaz = (anahtar, deger) => {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger))
  } catch {
    /* gizli sekme vb. */
  }
}

export async function sifreHashle(sifre) {
  const veri = new TextEncoder().encode(`unutulmasinlar:${sifre}`)
  const ozet = await crypto.subtle.digest('SHA-256', veri)
  return [...new Uint8Array(ozet)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function ayarlariGetir() {
  const ayar = oku(AYAR_ANAHTARI)
  if (ayar) return ayar
  const ilk = { sifreHash: await sifreHashle(VARSAYILAN_SIFRE), surum: 1 }
  yaz(AYAR_ANAHTARI, ilk)
  return ilk
}

function ayarKaydet(ayar) {
  yaz(AYAR_ANAHTARI, ayar)
  window.dispatchEvent(new Event(OLAY))
}

export const yerelOturum = () => oku(OTURUM_ANAHTARI)

const oturumKaydet = (ayar) => yaz(OTURUM_ANAHTARI, { sifreHash: ayar.sifreHash, surum: ayar.surum })

export function cikisYap() {
  try {
    localStorage.removeItem(OTURUM_ANAHTARI)
  } catch {
    /* yok say */
  }
}

export function oturumGecerli(ayar) {
  const yerel = yerelOturum()
  return Boolean(yerel && ayar && yerel.surum === ayar.surum && yerel.sifreHash === ayar.sifreHash)
}

export async function girisYap(sifre) {
  const ayar = await ayarlariGetir()
  if ((await sifreHashle(sifre)) !== ayar.sifreHash) return false
  oturumKaydet(ayar)
  return true
}

// Ayarları dinler; geriCagir(gecerliMi) ile haber verir
export function oturumuDinle(geriCagir) {
  const kontrol = () => ayarlariGetir().then((a) => geriCagir(oturumGecerli(a)))
  // Diğer sekmede iki anahtar art arda yazılır; ikisi de gelsin diye biraz bekle
  let zamanlayici
  const depoOlayi = (e) => {
    if (![null, AYAR_ANAHTARI, OTURUM_ANAHTARI].includes(e.key)) return
    clearTimeout(zamanlayici)
    zamanlayici = setTimeout(kontrol, 150)
  }
  kontrol()
  window.addEventListener(OLAY, kontrol)
  window.addEventListener('storage', depoOlayi)
  return () => {
    clearTimeout(zamanlayici)
    window.removeEventListener(OLAY, kontrol)
    window.removeEventListener('storage', depoOlayi)
  }
}

export async function sifreDegistir(eskiSifre, yeniSifre) {
  const ayar = await ayarlariGetir()
  if ((await sifreHashle(eskiSifre)) !== ayar.sifreHash) throw new Error('Mevcut şifre yanlış.')
  const yeni = { sifreHash: await sifreHashle(yeniSifre), surum: (ayar.surum || 1) + 1 }
  oturumKaydet(yeni)
  ayarKaydet(yeni)
}

export async function tumOturumlariKapat() {
  const ayar = await ayarlariGetir()
  cikisYap()
  ayarKaydet({ ...ayar, surum: (ayar.surum || 1) + 1 })
}

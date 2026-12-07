// Kayıtlar: ŞİMDİLİK YEREL SÜRÜM (Firebase yok).
//
// - Ziyaretçiler, sitede yayınlanan `public/kayitlar.json` dosyasını görür.
// - Admin'in eklediği/düzenlediği kayıtlar önce bu tarayıcıda (localStorage) tutulur.
//   Bu cihazda yerel kayıt varsa site onları gösterir.
// - Admin "Dışa aktar" ile JSON dosyasını indirip repodaki `public/kayitlar.json`
//   yerine koyunca kayıtlar herkese yayınlanır.
//
// Firebase'e geçerken: src/lib/firebase-surumu/kayitlar.js bu dosyanın yerine konur
// (dışa açılan fonksiyonlar aynıdır).

const ANAHTAR = 'unutulmasinlar_kayitlar'
const OLAY = 'unutulmasinlar:kayitlar'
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

async function yayindanOku() {
  try {
    const cevap = await fetch(YAYIN_DOSYASI, { cache: 'no-cache' })
    if (!cevap.ok) return []
    const veri = await cevap.json()
    return Array.isArray(veri) ? veri : veri.kayitlar || []
  } catch {
    return []
  }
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

// Listeyi kayitlar.json olarak indirir
export async function disaAktar() {
  const liste = onbellek ?? (await hepsiniGetir())
  const blob = new Blob([JSON.stringify(liste, null, 2)], { type: 'application/json' })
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
  const veri = JSON.parse(await dosya.text())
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

// Takip edilen YouTube kanalları + YouTube API anahtarı.
//
// kayitlar.js ile aynı düzen:
// - Bu cihazdaki değişiklikler localStorage'da tutulur.
// - "kanallar.json indir" ile şifreli dosya indirilip repodaki public/kanallar.json
//   yerine konunca diğer cihazlar da aynı kanalları (ve API anahtarını) görür.
//   Dosya site şifresiyle şifrelidir; repo açık olsa da anahtar okunamaz.

import { coz, kayitliKilit, sifreliMi, sifrele } from './kilit'

const ANAHTAR = 'unutulmasinlar_kanallar'
const OLAY = 'unutulmasinlar:kanallar'
const DOSYA = `${import.meta.env.BASE_URL}kanallar.json`
const BOS = { apiAnahtari: '', kanallar: [] }

function yereldenOku() {
  try {
    const ham = localStorage.getItem(ANAHTAR)
    return ham ? JSON.parse(ham) : null
  } catch {
    return null
  }
}

let yayindaki = null
function yayindanOku() {
  return (yayindaki ??= (async () => {
    const cevap = await fetch(DOSYA, { cache: 'no-cache' })
    if (!cevap.ok) return BOS
    const zarf = await cevap.json().catch(() => null)
    if (!sifreliMi(zarf)) return BOS
    const kilit = await kayitliKilit()
    if (!kilit) return BOS
    try {
      return { ...BOS, ...(await coz(zarf, kilit.anahtar)) }
    } catch {
      return BOS
    }
  })().catch(() => BOS))
}

export async function ayarlariGetir() {
  return { ...BOS, ...(yereldenOku() ?? (await yayindanOku())) }
}

function kaydet(veri) {
  localStorage.setItem(ANAHTAR, JSON.stringify(veri))
  window.dispatchEvent(new Event(OLAY))
}

export function ayarlariDinle(geriCagir) {
  let bitti = false
  const yenile = () => ayarlariGetir().then((a) => !bitti && geriCagir(a))
  const depo = (e) => (e.key === null || e.key === ANAHTAR) && yenile()
  yenile()
  window.addEventListener(OLAY, yenile)
  window.addEventListener('storage', depo)
  return () => {
    bitti = true
    window.removeEventListener(OLAY, yenile)
    window.removeEventListener('storage', depo)
  }
}

async function degistir(fn) {
  kaydet(fn(await ayarlariGetir()))
}

export const apiAnahtariKaydet = (apiAnahtari) => degistir((a) => ({ ...a, apiAnahtari: apiAnahtari.trim() }))

// Kanalın sadece gösterim için gereken kısmı saklanır
export const kanalEkle = (k) =>
  degistir((a) =>
    a.kanallar.some((x) => x.id === k.id)
      ? a
      : {
          ...a,
          kanallar: [
            ...a.kanallar,
            { id: k.id, ad: k.ad, kullaniciAdi: k.kullaniciAdi, resim: k.resim, yuklemeler: k.yuklemeler, eklenme: Date.now() },
          ],
        },
  )

export const kanalCikar = (id) => degistir((a) => ({ ...a, kanallar: a.kanallar.filter((k) => k.id !== id) }))

// Kanal adı/resmi değiştiyse sessizce güncelle
export const kanalBilgisiGuncelle = (k) =>
  degistir((a) => ({
    ...a,
    kanallar: a.kanallar.map((x) => (x.id === k.id ? { ...x, ad: k.ad, kullaniciAdi: k.kullaniciAdi, resim: k.resim } : x)),
  }))

// Şifre değişiminde listeyi bu cihaza sabitlemek için
export const yereleYaz = (veri) => kaydet(veri)

export const yerelKanalVar = () => yereldenOku() !== null

export async function kanallariDisaAktar() {
  const veri = await ayarlariGetir()
  const kilit = await kayitliKilit()
  if (!kilit) throw new Error('Kilit bulunamadı, tekrar giriş yapın.')
  const blob = new Blob([JSON.stringify(await sifrele(veri, kilit))], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'kanallar.json'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

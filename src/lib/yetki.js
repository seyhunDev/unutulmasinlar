// Basit admin şifre sistemi (geçici; güvenlik daha sonra güçlendirilecek).
//
// Firestore'da "ayarlar/admin" belgesi tutulur: { sifreHash, surum }
// - Giriş yapınca bu cihaza { sifreHash, surum } kaydedilir ve cihaz hatırlanır.
// - Şifre değişirse ya da "tüm cihazlardan çıkış" yapılırsa sürüm artar;
//   kayıtlı sürümü tutmayan tüm cihazlar otomatik çıkış yapar.
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

export const VARSAYILAN_SIFRE = '123456'
const YEREL_ANAHTAR = 'unutulmasinlar_admin'
const ayarRef = () => doc(db, 'ayarlar', 'admin')

export async function sifreHashle(sifre) {
  const veri = new TextEncoder().encode(`unutulmasinlar:${sifre}`)
  const ozet = await crypto.subtle.digest('SHA-256', veri)
  return [...new Uint8Array(ozet)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Belge yoksa (ilk kurulum) varsayılan şifreyle oluşturur
async function ayarlariGetir() {
  const snap = await getDoc(ayarRef())
  if (snap.exists()) return snap.data()
  const ilk = { sifreHash: await sifreHashle(VARSAYILAN_SIFRE), surum: 1, guncelleme: serverTimestamp() }
  await setDoc(ayarRef(), ilk)
  return ilk
}

export function yerelOturum() {
  try {
    return JSON.parse(localStorage.getItem(YEREL_ANAHTAR) || 'null')
  } catch {
    return null
  }
}

function yerelKaydet(ayar) {
  try {
    localStorage.setItem(YEREL_ANAHTAR, JSON.stringify({ sifreHash: ayar.sifreHash, surum: ayar.surum }))
  } catch {
    /* gizli sekme vb. */
  }
}

export function cikisYap() {
  try {
    localStorage.removeItem(YEREL_ANAHTAR)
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
  const hash = await sifreHashle(sifre)
  if (hash !== ayar.sifreHash) return false
  yerelKaydet(ayar)
  return true
}

// Ayar belgesini canlı dinler; geriCagir(gecerliMi) ile haber verir
export function oturumuDinle(geriCagir) {
  return onSnapshot(
    ayarRef(),
    (snap) => geriCagir(snap.exists() && oturumGecerli(snap.data())),
    () => geriCagir(false),
  )
}

// Şifre değişince sürüm artar: diğer tüm cihazlar çıkış yapar, bu cihaz açık kalır
export async function sifreDegistir(eskiSifre, yeniSifre) {
  const ayar = await ayarlariGetir()
  if ((await sifreHashle(eskiSifre)) !== ayar.sifreHash) {
    throw new Error('Mevcut şifre yanlış.')
  }
  const yeni = { sifreHash: await sifreHashle(yeniSifre), surum: (ayar.surum || 1) + 1 }
  // Önce bu cihazı kaydet ki dinleyici kendi cihazımızı da atmasın
  yerelKaydet(yeni)
  await setDoc(ayarRef(), { ...yeni, guncelleme: serverTimestamp() })
}

// Şifreyi değiştirmeden bu cihaz dahil her yerden çıkış yaptırır
export async function tumOturumlariKapat() {
  const ayar = await ayarlariGetir()
  await setDoc(ayarRef(), { sifreHash: ayar.sifreHash, surum: (ayar.surum || 1) + 1, guncelleme: serverTimestamp() })
  cikisYap()
}

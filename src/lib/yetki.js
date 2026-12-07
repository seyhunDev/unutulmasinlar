// Admin girişi: ŞİFRE YOK, GİZLİ LİNK VAR (şimdilik).
//
// Admin, yalnızca kendisinin bildiği bir linkle girer:  <site>/giris#<gizli-anahtar>
// Kodda anahtarın kendisi değil, sadece SHA-256 özeti durur (repo herkese açık).
// Link bir kez açılınca anahtar bu cihaza kaydedilir ve cihaz hatırlanır.
// "#" sonrası tarayıcıdan sunucuya hiç gönderilmez.
//
// Anahtarı değiştirmek için: yeni bir anahtar seç, özetini aşağıya yaz
//   (terminalde: printf 'unutulmasinlar:YENI_ANAHTAR' | shasum -a 256)
// Özet değişince eski anahtarla girmiş tüm cihazlar otomatik çıkar.

const ANAHTAR_OZETI = 'faa8ab9d2540e8e9cf5e40a2300b457e07650d2f7986f683dbb1503bb0c38100'
const YEREL_ANAHTAR = 'unutulmasinlar_admin_anahtar'

async function ozet(metin) {
  const veri = new TextEncoder().encode(`unutulmasinlar:${metin}`)
  const sonuc = await crypto.subtle.digest('SHA-256', veri)
  return [...new Uint8Array(sonuc)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const anahtarDogruMu = async (anahtar) => Boolean(anahtar) && (await ozet(anahtar)) === ANAHTAR_OZETI

function yereldenOku() {
  try {
    return localStorage.getItem(YEREL_ANAHTAR)
  } catch {
    return null
  }
}

// Bu cihaz admin olarak tanınıyor mu?
export const oturumGecerli = () => anahtarDogruMu(yereldenOku())

// Gizli linkteki anahtarı doğrular ve cihazı hatırlar
export async function girisYap(anahtar) {
  if (!(await anahtarDogruMu(anahtar))) return false
  try {
    localStorage.setItem(YEREL_ANAHTAR, anahtar)
  } catch {
    /* gizli sekme vb. */
  }
  return true
}

export function cikisYap() {
  try {
    localStorage.removeItem(YEREL_ANAHTAR)
  } catch {
    /* yok say */
  }
}

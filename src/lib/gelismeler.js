// Otomatik haber taraması sonuçları (scripts/haber-tara.mjs, GitHub'da günde iki kez çalışır).
// public/gelismeler.json kayitlar.json ile aynı şifreyle şifrelidir.
// "Yoksay" denen ve kayda dönüştürülen gelişmeler bu cihazda hatırlanır.
import { coz, kayitliKilit, sifreliMi } from './kilit'

const DOSYA = `${import.meta.env.BASE_URL}gelismeler.json`
const YOKSAYILAN = 'unutulmasinlar_yoksayilan'

let bellek = null
// Aynı sayfa ömründe bir kez indirilir
export const gelismeleriGetir = () => (bellek ??= indir().catch(() => ({ durum: 'yok', adaylar: [] })))

async function indir() {
  const cevap = await fetch(DOSYA, { cache: 'no-cache' })
  if (!cevap.ok) return { durum: 'yok', adaylar: [] }
  const zarf = await cevap.json()
  if (!sifreliMi(zarf)) return { durum: 'yok', adaylar: [] }
  const kilit = await kayitliKilit()
  try {
    const veri = await coz(zarf, kilit.anahtar)
    return { durum: 'tamam', guncelleme: veri.guncelleme, adaylar: veri.adaylar || [] }
  } catch {
    // kayitlar.json yeni bir tuzla yeniden şifrelendiyse bir sonraki taramaya kadar açılmaz
    return { durum: 'bekliyor', adaylar: [] }
  }
}

export function yoksayilanlar() {
  try {
    return new Set(JSON.parse(localStorage.getItem(YOKSAYILAN) || '[]'))
  } catch {
    return new Set()
  }
}

export function yoksay(id) {
  const s = yoksayilanlar()
  s.add(id)
  try {
    localStorage.setItem(YOKSAYILAN, JSON.stringify([...s].slice(-2000)))
  } catch {
    /* yok say */
  }
}

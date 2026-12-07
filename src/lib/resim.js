// Seçilen resmi tarayıcıda küçültüp sıkıştırır ve metin (data URL) olarak döner.
// Resimler kaydın içinde saklanır (şimdilik tarayıcıda, ileride Firestore'da).
// Tarayıcı hafızası ~5 MB olduğu için fotoğraf ~1000px, yüz 400px'e indirilir.
export async function resmiKucult(dosya, { enFazla = 1000, kalite = 0.72, kare = false } = {}) {
  const url = URL.createObjectURL(dosya)
  try {
    const img = await new Promise((coz, reddet) => {
      const i = new Image()
      i.onload = () => coz(i)
      i.onerror = () => reddet(new Error('Resim okunamadı'))
      i.src = url
    })

    let sx = 0
    let sy = 0
    let sw = img.naturalWidth
    let sh = img.naturalHeight

    // Yüz için ortadan kare kırp
    if (kare) {
      const kenar = Math.min(sw, sh)
      sx = (sw - kenar) / 2
      sy = (sh - kenar) / 3 // yüzler genelde üst tarafta olur
      sw = sh = kenar
    }

    const oran = Math.min(1, enFazla / Math.max(sw, sh))
    const w = Math.round(sw * oran)
    const h = Math.round(sh * oran)

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#141210'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)

    return canvas.toDataURL('image/jpeg', kalite)
  } finally {
    URL.revokeObjectURL(url)
  }
}

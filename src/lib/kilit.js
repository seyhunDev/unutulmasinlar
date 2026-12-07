// Site kilidi: kayıtlar şifreyle şifrelenmiş olarak yayınlanır.
//
// public/kayitlar.json şu biçimdedir: { v, kdf, iter, salt, iv, veri }
//   - Şifreden PBKDF2 (SHA-256, 600.000 tur) ile 256 bit anahtar türetilir.
//   - Kayıt listesi AES-GCM ile şifrelenir. Şifre olmadan dosya okunamaz.
// Doğru şifre girilince türetilen anahtar bu cihaza kaydedilir (cihaz hatırlanır).
// Şifrenin kendisi hiçbir yere yazılmaz.

const ITER = 600_000
const ANAHTAR_YERI = 'unutulmasinlar_kilit'

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const b64coz = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

// Büyük verilerde btoa(...spread) yığın taşırır; parça parça çevir
function b64Buyuk(buf) {
  const bytes = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

export async function anahtarTuret(sifre, salt, iter = ITER) {
  const temel = await crypto.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter },
    temel,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  )
}

export const sifreliMi = (veri) => Boolean(veri && typeof veri === 'object' && !Array.isArray(veri) && veri.veri && veri.iv)

export async function sifrele(liste, kilit) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const duz = new TextEncoder().encode(JSON.stringify(liste))
  const sifreli = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kilit.anahtar, duz)
  return { v: 1, kdf: 'PBKDF2-SHA256', iter: kilit.iter, salt: kilit.salt, iv: b64(iv), veri: b64Buyuk(sifreli) }
}

// Yanlış anahtarda hata fırlatır
export async function coz(zarf, anahtar) {
  const duz = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64coz(zarf.iv) }, anahtar, b64coz(zarf.veri))
  return JSON.parse(new TextDecoder().decode(duz))
}

// ---- Bu cihazdaki kilit (anahtar + salt) ----

export async function kayitliKilit() {
  try {
    const k = JSON.parse(localStorage.getItem(ANAHTAR_YERI) || 'null')
    if (!k) return null
    const anahtar = await crypto.subtle.importKey('raw', b64coz(k.ham), 'AES-GCM', true, ['encrypt', 'decrypt'])
    return { anahtar, salt: k.salt, iter: k.iter }
  } catch {
    return null
  }
}

async function kilitKaydet(kilit) {
  const ham = await crypto.subtle.exportKey('raw', kilit.anahtar)
  localStorage.setItem(ANAHTAR_YERI, JSON.stringify({ ham: b64(ham), salt: kilit.salt, iter: kilit.iter }))
}

export function kilitle() {
  try {
    localStorage.removeItem(ANAHTAR_YERI)
  } catch {
    /* yok say */
  }
}

// Yayındaki şifreli dosyayı verilen şifreyle açmayı dener. Doğruysa cihazı hatırlar.
export async function kilidiAc(sifre, zarf) {
  const kilit = { salt: zarf.salt, iter: zarf.iter || ITER }
  kilit.anahtar = await anahtarTuret(sifre, b64coz(kilit.salt), kilit.iter)
  try {
    await coz(zarf, kilit.anahtar)
  } catch {
    return false
  }
  await kilitKaydet(kilit)
  return true
}

// Yeni şifre: yeni salt ile yeni anahtar. Yayındaki dosya ancak yeniden yüklenince değişir.
export async function sifreDegistir(yeniSifre) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const kilit = { salt: b64(salt), iter: ITER, anahtar: await anahtarTuret(yeniSifre, salt) }
  await kilitKaydet(kilit)
  return kilit
}

// Düz (şifresiz) bir kayıt listesini sitenin okuyacağı şifreli biçime çevirir.
// Kullanım:  SIFRE='...' node scripts/sifrele.mjs girdi.json public/kayitlar.json
// Şifre hiçbir dosyaya yazılmaz.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { webcrypto as crypto } from 'node:crypto'

const [girdi, cikti] = process.argv.slice(2)
const sifre = process.env.SIFRE
if (!girdi || !cikti || !sifre) {
  console.error("Kullanım: SIFRE='...' node scripts/sifrele.mjs girdi.json cikti.json")
  process.exit(1)
}

const ITER = 600_000
const b64 = (buf) => Buffer.from(buf).toString('base64')
const liste = JSON.parse(readFileSync(girdi, 'utf8'))
if (!Array.isArray(liste)) throw new Error('Girdi bir kayıt listesi (dizi) olmalı.')

// Çıktı dosyası zaten şifreliyse aynı salt kullanılır: anahtar değişmez,
// cihazlar ve aynı anahtarla şifrelenen diğer dosyalar (ör. gelismeler.json) açık kalır.
// Yeni salt için: YENI_SALT=1
let salt = crypto.getRandomValues(new Uint8Array(16))
if (!process.env.YENI_SALT && existsSync(cikti)) {
  try {
    const eski = JSON.parse(readFileSync(cikti, 'utf8'))
    if (eski.salt && eski.iter === ITER) salt = new Uint8Array(Buffer.from(eski.salt, 'base64'))
  } catch {
    /* yeni salt */
  }
}
const iv = crypto.getRandomValues(new Uint8Array(12))
const temel = await crypto.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveKey'])
const anahtar = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER },
  temel,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
)
const veri = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, new TextEncoder().encode(JSON.stringify(liste)))
writeFileSync(cikti, JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), veri: b64(veri) }))
console.log(`${liste.length} kayıt şifrelendi → ${cikti}`)

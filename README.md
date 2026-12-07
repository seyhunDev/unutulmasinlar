# Unutulmasınlar

Haberlerde okuyup unuttuğumuz insanlar ve olaylar için bir liste. Her kayıtta başlık, kısa açıklama,
haber linki, fotoğraf ve kişinin yüzü bulunur.

- **Ziyaretçi tarafı:** `/` (liste) ve `/k/:id` (tek kayıt, paylaşılabilir link)
- **Yönetim tarafı:** yalnızca gizli linkle girilir (şifre yok)

Teknoloji: React 19 + Vite + Tailwind CSS 4. **Şimdilik veritabanı yok**: veriler tarayıcıda ve repodaki
`public/kayitlar.json` dosyasında tutulur. Site GitHub Pages'te yayınlanır. Firebase'e geçiş ve yapay zeka sonra eklenecek.

## Site şifreli

- Sitenin tamamı şifreyle açılır. Doğru şifre girilen cihaz hatırlanır; üst çubuktaki kilit düğmesi cihazı kilitler.
- `public/kayitlar.json` **şifrelidir** (PBKDF2-SHA256 600.000 tur + AES-GCM, bkz. `src/lib/kilit.js`).
  Repo herkese açık olsa da şifre olmadan kayıtlar okunamaz. Şifre hiçbir dosyaya yazılmaz.
- Şifreyi bilen herkes hem görür hem yönetir (Yönetim sekmesi).
- ⚠️ Şifreleme öncesi yapılan commit'lerde kayıtların düz hali git geçmişinde durur.

## Kayıtlar nasıl yayınlanır?

- Yönetim'de eklenen/düzenlenen kayıtlar önce **o cihazda** (tarayıcıda) tutulur.
- Diğer cihazlara geçmesi için: Yönetim > **kayitlar.json indir** (dosya şifreli iner) > GitHub'da
  `public/kayitlar.json` dosyasının yerine yükle > Commit. Site birkaç dakikada güncellenir.
- **Şifreyi değiştir:** Yönetim > Şifreyi değiştir. Yeni şifre, dosya indirilip yüklenince yayına geçer.
- Düz bir JSON listesini şifrelemek için: `SIFRE='...' node scripts/sifrele.mjs girdi.json public/kayitlar.json`

## GitHub Pages'te yayınlama

`main` dalına her gönderimde `.github/workflows/pages.yml` siteyi derleyip yayınlar. Bir kere şunu yap:

1. Repo **public** olmalı (gizli repoda Pages ücretli GitHub planı ister):
   Settings > General > en alt "Danger Zone" > Change visibility > Public.
2. Settings > **Pages** > Build and deployment > Source: **GitHub Actions**.
3. Actions sekmesinde "GitHub Pages" işini **Run workflow** ile bir kez çalıştır.
4. Adres: `https://seyhundev.github.io/unutulmasinlar/`

## Yerelde çalıştırma

```bash
npm install
npm run dev
```

## Sonra: Firebase'e geçiş

1. `src/lib/firebase-surumu/` içindeki `kayitlar.js`, `yetki.js`, `firebase.js` dosyalarını `src/lib/` altına al
   (aynı adlı yerel sürümlerin yerine). Fonksiyon adları aynı olduğu için sayfalar değişmez.
2. `npm install` (firebase paketi zaten kurulu), `.env.example`'daki `VITE_FIREBASE_*` değerlerini gir.
3. Firestore'u aç ve `firestore.rules` kurallarını yayınla. Mevcut kayıtları `kayitlar.json`'dan aktar.

## Otomatik haber takibi

`.github/workflows/haber-tara.yml` günde iki kez (08:00 ve 18:00) `scripts/haber-tara.mjs` betiğini çalıştırır:

- Google Haberler RSS araması ile ücretsiz haber sitelerinde "AK Parti'ye geçti / rozet taktı / CHP'den istifa" haberlerini ve listedeki kişilerle ilgili son haberleri arar.
- İstenirse `scripts/haber-kaynaklari.json` dosyasına `[{"url": "https://.../rss"}]` biçiminde ek RSS akışları eklenebilir.
- Sonuçlar `public/gelismeler.json` dosyasına kayitlar.json ile aynı şifreyle **şifreli** yazılır; sitede **Gelişmeler** sekmesinde görünür. Oradan tek tıkla kayıt açılır ya da yoksayılır.
- Çalışması için repo ayarlarında `SIFRE` adlı bir Actions gizli değişkeni (sitenin şifresi) olmalı. Yoksa iş uyarı verip atlar.

## Kategoriler

Kayıtlar geldikleri partiye göre değil, neyle anıldıklarına göre gruplanır (`src/lib/kategoriler.js`). Kayıtta `kategori` alanı yoksa görevden tahmin edilir.

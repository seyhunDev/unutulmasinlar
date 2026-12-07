# Unutulmasınlar

Haberlerde okuyup unuttuğumuz insanlar ve olaylar için bir liste. Her kayıtta başlık, kısa açıklama,
haber linki, fotoğraf ve kişinin yüzü bulunur.

- **Ziyaretçi tarafı:** `/` (liste) ve `/k/:id` (tek kayıt, paylaşılabilir link)
- **Yönetim tarafı:** yalnızca gizli linkle girilir (şifre yok)

Teknoloji: React 19 + Vite + Tailwind CSS 4. **Şimdilik veritabanı yok**: veriler tarayıcıda ve repodaki
`public/kayitlar.json` dosyasında tutulur. Site GitHub Pages'te yayınlanır. Firebase'e geçiş ve yapay zeka sonra eklenecek.

## Veriler şimdilik nasıl tutuluyor?

- Ziyaretçiler `public/kayitlar.json` dosyasındaki kayıtları görür.
- Admin'in eklediği, düzenlediği ya da sildiği kayıtlar önce **o cihazın tarayıcısında** (localStorage) tutulur.
  O cihazda site bu yerel listeyi gösterir.
- Herkesin görmesi için: Admin paneli > **kayitlar.json indir** > GitHub'da `public/kayitlar.json` dosyasını aç >
  dosyayı indirdiğinle değiştir (Add file > Upload files ile aynı adla `public/` klasörüne yükle) > Commit.
  Birkaç dakika içinde site güncellenir.
- Başka cihazdan devam etmek için **Dosyadan yükle** ile aynı JSON dosyası yüklenebilir.
- Resimler küçültülüp kaydın içine yazılır. Tarayıcı hafızası ~5 MB olduğundan yaklaşık 20-30 resimli kayıt sığar.

## Admin girişi (gizli link)

- Şifre yok. Admin, sadece sahibinin bildiği bir linkle girer: `<site>/giris#<gizli-anahtar>`.
- Kodda anahtarın kendisi yok, sadece SHA-256 özeti var (`src/lib/yetki.js`). Repo herkese açık olsa da anahtar görünmez.
- Link bir kez açılınca cihaz hatırlanır; sonra doğrudan `/admin` açılır. Tanınmayan cihazda `/admin` "bulunamadı" gösterir.
- Paneldeki çıkış düğmesi cihazı unutturur.
- Anahtarı değiştirmek: `printf 'unutulmasinlar:YENI_ANAHTAR' | shasum -a 256` çıktısını `ANAHTAR_OZETI` yerine yaz.
  Eski anahtarla girmiş tüm cihazlar otomatik çıkar.

> ⚠️ Geçici bir sistemdir; gerçek güvenlik Firebase Authentication ile gelecek.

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

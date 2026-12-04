# Unutulmasınlar

Haberlerde okuyup unuttuğumuz insanlar ve olaylar için bir liste. Her kayıtta başlık, kısa açıklama,
haber linki, fotoğraf ve kişinin yüzü bulunur.

- **Ziyaretçi tarafı:** `/` (liste) ve `/k/:id` (tek kayıt, paylaşılabilir link)
- **Yönetim tarafı:** `/admin` (şifreyle girilir, ilk şifre `123456`)

Teknoloji: React 19 + Vite + Tailwind CSS 4 + Firebase Firestore. Netlify'da yayınlanır.

## Admin şifre sistemi

- Şifrenin özeti (SHA-256) Firestore'da `ayarlar/admin` belgesinde, bir **sürüm** numarasıyla tutulur.
  Belge yoksa ilk girişte `123456` ile otomatik oluşturulur.
- Giriş yapılan cihaz hatırlanır (localStorage). Admin sayfaları bu belgeyi canlı dinler.
- **Ayarlar > Şifreyi değiştir** yapılınca sürüm artar: diğer tüm cihazlar anında çıkış yapar.
- **Tüm oturumları kapat** şifreyi değiştirmeden her cihazı (bu cihaz dahil) çıkarır.
- Şifreyi unutursan: Firebase Console > Firestore > `ayarlar` > `admin` belgesini sil. Şifre `123456`'ya döner.

> ⚠️ Bu geçici bir sistemdir. Firestore kuralları şu an herkese yazma izni veriyor. Güvenlik aşamasında
> Firebase Authentication eklenip yazma yetkisi sadece admine verilecek.

## Resimler

Resimler tarayıcıda küçültülüp (fotoğraf ~1200px, yüz 400px kare) doğrudan Firestore belgesine kaydedilir.
Böylece ücretli Blaze plan isteyen Firebase Storage'a gerek kalmaz. İstenirse resim yerine bir resim linki de
yapıştırılabilir. Kayıt sayısı çok artarsa Storage'a geçmek mantıklı olur.

## Kurulum

### 1. Firebase projesi

1. <https://console.firebase.google.com> > **Proje ekle** > ad: `unutulmasinlar` (Analytics gerekmez).
2. Sol menü **Build > Firestore Database > Create database** > konum `eur3 (europe-west)` > **production mode**.
3. **Rules** sekmesine bu repodaki `firestore.rules` dosyasının içeriğini yapıştır > **Publish**.
4. Proje ayarları (dişli) > **Genel** > en altta **Uygulamalarınız** > web simgesi `</>` > ad ver > kaydet.
   Gösterilen `firebaseConfig` değerlerini bir kenara kopyala.

### 2. Yerelde çalıştırma

```bash
npm install
cp .env.example .env    # içini firebaseConfig değerleriyle doldur
npm run dev
```

### 3. Netlify

1. Netlify > **Add new site > Import an existing project > GitHub** > `unutulmasinlar` reposunu seç.
   Build ayarları `netlify.toml`'dan otomatik gelir (`npm run build`, `dist`).
2. **Site configuration > Environment variables** bölümüne şunları ekle (firebaseConfig'teki karşılıkları):

   | Değişken | firebaseConfig alanı |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

3. **Deploys > Trigger deploy > Deploy site.** (Değişkenleri ekledikten sonra yeniden deploy şart.)
4. Siteye girip `/admin` adresinden `123456` ile giriş yap ve **hemen şifreyi değiştir**.

## Yerel test (emülatör)

Gerçek veritabanına dokunmadan denemek için `.env.local` içine `VITE_FIREBASE_EMULATOR=true` yaz ve
`npx firebase-tools emulators:start --only firestore` çalıştır (Java gerekir).

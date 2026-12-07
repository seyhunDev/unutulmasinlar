# Firebase sürümü (şimdilik kullanılmıyor)

Site şu an verileri tarayıcıda (localStorage) ve yayınlanan `public/kayitlar.json` dosyasında tutuyor.
Firebase'e geçerken bu klasördeki `kayitlar.js` ve `yetki.js`, `src/lib/` altındaki aynı adlı dosyaların
yerine konur (dışa açtıkları fonksiyonlar aynıdır), `App.jsx`'e `firebaseHazir` kontrolü geri eklenir.

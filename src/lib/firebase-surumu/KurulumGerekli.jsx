// Firebase ayarları girilmemişse gösterilir (ilk kurulumda yardımcı olur)
export default function KurulumGerekli() {
  return (
    <div className="mx-auto flex min-h-svh max-w-lg flex-col justify-center gap-4 p-6">
      <h1 className="font-baslik text-3xl">Unutulmasınlar</h1>
      <p className="text-soluk">
        Firebase bağlantı bilgileri bulunamadı. Yerelde çalışıyorsan proje klasöründe <code>.env</code> dosyası
        oluştur (<code>.env.example</code> dosyasını kopyala). Netlify'da ise Site ayarları &gt; Environment variables
        bölümüne <code>VITE_FIREBASE_…</code> değerlerini ekleyip yeniden deploy et.
      </p>
    </div>
  )
}

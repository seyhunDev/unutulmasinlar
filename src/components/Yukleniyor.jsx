export default function Yukleniyor({ tamEkran = false, yazi = 'Yükleniyor…' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-soluk ${tamEkran ? 'min-h-svh' : 'py-24'}`}>
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-cizgi border-t-mum" />
      <span className="text-sm">{yazi}</span>
    </div>
  )
}

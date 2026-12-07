import { useRef, useState } from 'react'
import { ImagePlus, X, Link2 } from 'lucide-react'
import { resmiKucult } from '../lib/resim'

// Resim seçme alanı: dosyadan (telefonda galeri/kamera) ya da internet linkinden
export default function ResimAlani({ etiket, aciklama, deger, onChange, yuvarlak = false }) {
  const girdi = useRef(null)
  const [isleniyor, setIsleniyor] = useState(false)
  const [linkModu, setLinkModu] = useState(false)
  const [hata, setHata] = useState('')

  const dosyaSecildi = async (e) => {
    const dosya = e.target.files?.[0]
    e.target.value = ''
    if (!dosya) return
    setIsleniyor(true)
    setHata('')
    try {
      const veri = await resmiKucult(dosya, yuvarlak ? { enFazla: 400, kare: true, kalite: 0.82 } : {})
      onChange(veri)
    } catch (err) {
      setHata(err.message)
    } finally {
      setIsleniyor(false)
    }
  }

  return (
    <div>
      <p className="mb-1 text-sm font-medium">{etiket}</p>
      {aciklama && <p className="mb-2 text-xs text-soluk">{aciklama}</p>}

      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={() => girdi.current?.click()}
          className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-dashed border-cizgi bg-gece text-soluk hover:border-mum hover:text-mum ${
            yuvarlak ? 'h-24 w-24 rounded-full' : 'aspect-[16/10] w-40 rounded-xl sm:w-56'
          }`}
        >
          {deger ? (
            <img src={deger} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          ) : isleniyor ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-cizgi border-t-mum" />
          ) : (
            <ImagePlus size={26} />
          )}
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-2 text-sm">
          <button type="button" onClick={() => girdi.current?.click()} className="text-left text-mum hover:underline">
            {deger ? 'Değiştir' : 'Resim seç'}
          </button>
          <button
            type="button"
            onClick={() => setLinkModu((v) => !v)}
            className="inline-flex items-center gap-1 text-left text-soluk hover:text-kagit"
          >
            <Link2 size={14} /> Link ile ekle
          </button>
          {deger && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 text-left text-soluk hover:text-mum"
            >
              <X size={14} /> Kaldır
            </button>
          )}
        </div>
      </div>

      {linkModu && (
        <input
          type="url"
          placeholder="https://… resim adresi"
          defaultValue={deger?.startsWith('http') ? deger : ''}
          onBlur={(e) => {
            const v = e.target.value.trim()
            if (v) onChange(v)
          }}
          className="alan mt-3"
        />
      )}
      {hata && <p className="mt-2 text-sm text-mum">{hata}</p>}

      <input ref={girdi} type="file" accept="image/*" className="hidden" onChange={dosyaSecildi} />
    </div>
  )
}

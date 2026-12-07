import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { kayitEkle, kayitGetir, kayitGuncelle } from '../../lib/kayitlar'
import AdminUst from '../../components/AdminUst'
import ResimAlani from '../../components/ResimAlani'
import Yukleniyor from '../../components/Yukleniyor'
import { KATEGORI_ADLARI, kategoriBul } from '../../lib/kategoriler'

const BOS = {
  baslik: '',
  kisiAdi: '',
  tarih: '',
  haberLinki: '',
  aciklama: '',
  fotograf: '',
  yuz: '',
  yayinda: true,
  kategori: '',
  gorev: '',
  belediye: '',
  eskiParti: '',
  yayinOrgani: '',
}

// "Yeni gelişmeler"den gelince form haberle dolu açılır (?baslik=&link=&tarih=)
function sorgudanDoldur(sorgu) {
  return {
    ...BOS,
    baslik: sorgu.get('baslik') || '',
    haberLinki: sorgu.get('link') || '',
    tarih: sorgu.get('tarih') || '',
    kategori: sorgu.get('kategori') || KATEGORI_ADLARI[0],
  }
}
const ACIKLAMA_SINIR = 600
// Firestore belgesi en fazla 1 MB olabilir; resimler de belgenin içinde
const BOYUT_SINIRI = 950_000

export default function KayitForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sorgu] = useSearchParams()
  const [form, setForm] = useState(id ? null : () => sorgudanDoldur(sorgu))
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')

  useEffect(() => {
    if (!id) return
    kayitGetir(id).then((k) => (k ? setForm({ ...BOS, ...k, kategori: kategoriBul(k) }) : navigate('/admin', { replace: true })))
  }, [id, navigate])

  if (!form) return <Yukleniyor tamEkran />

  const degistir = (alan) => (deger) => setForm((f) => ({ ...f, [alan]: deger }))
  const girdi = (alan) => (e) => degistir(alan)(e.target.value)

  const kaydet = async (e) => {
    e.preventDefault()
    setHata('')
    if (!form.baslik.trim()) return setHata('Başlık zorunlu.')
    if (form.haberLinki && !/^https?:\/\//i.test(form.haberLinki.trim()))
      return setHata('Haber linki http:// ya da https:// ile başlamalı.')
    if ((form.fotograf?.length || 0) + (form.yuz?.length || 0) > BOYUT_SINIRI)
      return setHata('Resimler çok büyük. Daha küçük bir resim seçin.')

    setKaydediliyor(true)
    try {
      if (id) await kayitGuncelle(id, form)
      else await kayitEkle(form)
      navigate('/admin')
    } catch (err) {
      console.error(err)
      setHata('Kaydedilemedi: ' + err.message)
      setKaydediliyor(false)
    }
  }

  return (
    <div className="min-h-svh">
      <AdminUst />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm text-soluk hover:text-kagit">
          <ArrowLeft size={16} /> Kayıtlar
        </Link>
        <h1 className="mt-3 font-baslik text-2xl font-semibold tracking-tight">{id ? 'Kaydı düzenle' : 'Yeni kayıt'}</h1>

        <form onSubmit={kaydet} className="mt-6 flex flex-col gap-6">
          <Alan etiket="Başlık *" not="Neden unutulmamalı? Kısa ve net bir başlık.">
            <input value={form.baslik} onChange={girdi('baslik')} className="alan" maxLength={140} required />
          </Alan>

          <div className="grid gap-6 sm:grid-cols-2">
            <Alan etiket="Kişi adı" not="İsteğe bağlı">
              <input value={form.kisiAdi} onChange={girdi('kisiAdi')} className="alan" maxLength={80} />
            </Alan>
            <Alan etiket="Olay tarihi" not="İsteğe bağlı">
              <input type="date" value={form.tarih} onChange={girdi('tarih')} className="alan" />
            </Alan>
          </div>

          <Alan etiket="Kategori" not="Neyle anılıyor?">
            <select value={form.kategori || 'Diğer'} onChange={girdi('kategori')} className="alan">
              {KATEGORI_ADLARI.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Alan>

          <div className="grid gap-6 sm:grid-cols-2">
            <Alan etiket="Görev" not="Örn. Belediye Başkanı, Köşe yazarı">
              <input value={form.gorev} onChange={girdi('gorev')} className="alan" maxLength={60} />
            </Alan>
            {form.kategori?.includes('yazar') ? (
              <Alan etiket="Yazdığı yer" not="Gazete / kanal">
                <input value={form.yayinOrgani} onChange={girdi('yayinOrgani')} className="alan" maxLength={60} />
              </Alan>
            ) : (
              <Alan etiket="Belediye" not="Örn. Aydın Söke">
                <input value={form.belediye} onChange={girdi('belediye')} className="alan" maxLength={60} />
              </Alan>
            )}
          </div>
          {!form.kategori?.includes('yazar') && (
            <Alan etiket="Önceki parti" not="İsteğe bağlı">
              <input value={form.eskiParti} onChange={girdi('eskiParti')} className="alan" maxLength={40} />
            </Alan>
          )}

          <Alan etiket={form.kategori?.includes('yazar') ? 'Yazar sayfası linki' : 'Haber linki'}>
            <input
              type="url"
              inputMode="url"
              placeholder="https://"
              value={form.haberLinki}
              onChange={girdi('haberLinki')}
              className="alan"
            />
          </Alan>

          <Alan etiket="Kısa açıklama" not={`${form.aciklama.length}/${ACIKLAMA_SINIR}`}>
            <textarea
              value={form.aciklama}
              onChange={girdi('aciklama')}
              rows={5}
              maxLength={ACIKLAMA_SINIR}
              className="alan resize-y"
              placeholder="Ne oldu, neden hatırlanmalı?"
            />
          </Alan>

          <ResimAlani
            etiket="Fotoğraf"
            aciklama="Haberle ilgili fotoğraf. Otomatik küçültülür."
            deger={form.fotograf}
            onChange={degistir('fotograf')}
          />
          <ResimAlani
            etiket="Yüz"
            aciklama="Kişinin yüzü. Kare olarak kırpılır, yuvarlak gösterilir."
            deger={form.yuz}
            onChange={degistir('yuz')}
            yuvarlak
          />

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.yayinda}
              onChange={(e) => degistir('yayinda')(e.target.checked)}
              className="h-5 w-5 accent-mum"
            />
            Sitede göster (işaretli değilse sadece admin görür)
          </label>

          {hata && <p className="text-sm text-mum">{hata}</p>}

          <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-cizgi bg-gece/95 px-4 py-4 backdrop-blur">
            <button
              type="submit"
              disabled={kaydediliyor}
              className="flex-1 rounded-xl bg-kagit py-3 font-semibold text-gece hover:opacity-90 disabled:opacity-50 sm:flex-none sm:px-8"
            >
              {kaydediliyor ? 'Kaydediliyor…' : 'Kaydet'}
            </button>
            <Link to="/admin" className="rounded-xl border border-cizgi px-5 py-3 text-center hover:border-soluk">
              Vazgeç
            </Link>
          </div>
        </form>
      </main>
    </div>
  )
}

function Alan({ etiket, not, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium">
        {etiket}
        {not && <span className="text-xs font-normal text-soluk">{not}</span>}
      </span>
      {children}
    </label>
  )
}

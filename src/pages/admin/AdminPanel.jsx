import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, EyeOff, Eye, Download, Upload, RotateCcw, KeyRound } from 'lucide-react'
import {
  disaAktar,
  iceAktar,
  kayitlariDinle,
  kayitSil,
  tarihYaz,
  yayinDurumuDegistir,
  yereliTemizle,
  yerelKayitVar,
} from '../../lib/kayitlar'
import AdminUst from '../../components/AdminUst'
import Yukleniyor from '../../components/Yukleniyor'

export default function AdminPanel() {
  const [kayitlar, setKayitlar] = useState(null)
  const [hata, setHata] = useState('')
  const [yerel, setYerel] = useState(yerelKayitVar())
  const dosyaGirdisi = useRef(null)

  useEffect(
    () =>
      kayitlariDinle(
        (l) => {
          setKayitlar(l)
          setYerel(yerelKayitVar())
        },
        (e) => setHata(e.message),
      ),
    [],
  )

  const dosyaSecildi = async (e) => {
    const dosya = e.target.files?.[0]
    e.target.value = ''
    if (!dosya) return
    try {
      const adet = await iceAktar(dosya)
      window.alert(`${adet} kayıt bu cihaza yüklendi.`)
    } catch (err) {
      window.alert('Dosya okunamadı: ' + err.message)
    }
  }

  const yayindakineDon = () => {
    if (!window.confirm('Bu cihazdaki yayınlanmamış değişiklikler silinip yayındaki liste yüklensin mi?')) return
    yereliTemizle()
  }

  const sil = async (k) => {
    if (!window.confirm(`"${k.baslik}" kaydı silinsin mi? Bu işlem geri alınamaz.`)) return
    await kayitSil(k.id)
  }

  return (
    <div className="min-h-svh">
      <AdminUst />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-baslik text-2xl font-semibold tracking-tight">Yönetim</h1>
            {kayitlar && <p className="text-sm text-soluk">{kayitlar.length} kayıt</p>}
          </div>
          <Link
            to="/admin/yeni"
            className="inline-flex items-center gap-2 rounded-xl bg-kagit px-4 py-2.5 text-sm font-semibold text-gece hover:opacity-90"
          >
            <Plus size={18} /> Yeni kayıt
          </Link>
        </div>

        <section className="mb-6 rounded-2xl border border-cizgi bg-kart p-4 text-sm">
          {yerel ? (
            <p className="text-mum">
              Bu cihazda yayınlanmamış değişiklikler var. Diğer cihazlarda da görünmesi için şifreli dosyayı indirip
              GitHub'daki <code>public/kayitlar.json</code> dosyasının yerine yükle.
            </p>
          ) : (
            <p className="text-soluk">Liste yayındakiyle aynı. Değişiklikler önce bu cihazda tutulur, dosya şifreli indirilir.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/admin/ayarlar" className="inline-flex items-center gap-1.5 rounded-lg border border-cizgi px-3 py-2 hover:border-mum">
              <KeyRound size={16} /> Şifreyi değiştir
            </Link>
            <button onClick={() => disaAktar().catch((e) => window.alert(e.message))} className="inline-flex items-center gap-1.5 rounded-lg border border-cizgi px-3 py-2 hover:border-mum">
              <Download size={16} /> kayitlar.json indir
            </button>
            <button
              onClick={() => dosyaGirdisi.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cizgi px-3 py-2 hover:border-mum"
            >
              <Upload size={16} /> Dosyadan yükle
            </button>
            {yerel && (
              <button
                onClick={yayindakineDon}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cizgi px-3 py-2 text-soluk hover:border-red-400 hover:text-mum"
              >
                <RotateCcw size={16} /> Yayındakine dön
              </button>
            )}
          </div>
          <input ref={dosyaGirdisi} type="file" accept="application/json,.json" className="hidden" onChange={dosyaSecildi} />
        </section>

        {hata && <p className="text-red-400">{hata}</p>}
        {!hata && kayitlar === null && <Yukleniyor />}
        {kayitlar?.length === 0 && (
          <div className="rounded-2xl border border-dashed border-cizgi p-10 text-center text-soluk">
            Henüz kayıt yok. "Yeni kayıt" ile ilkini ekle.
          </div>
        )}

        <ul className="flex flex-col gap-3">
          {kayitlar?.map((k) => (
            <li key={k.id} className="flex items-center gap-3 rounded-2xl border border-cizgi bg-kart p-3 sm:gap-4">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-cizgi sm:h-16 sm:w-24">
                {k.fotograf && <img src={k.fotograf} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
                {k.yuz && (
                  <img
                    src={k.yuz}
                    alt=""
                    className="absolute bottom-1 left-1 h-7 w-7 rounded-full border-2 border-kart object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{k.kisiAdi || k.baslik}</p>
                <p className="truncate text-sm text-soluk">
                  {[k.kisiAdi ? k.baslik : '', tarihYaz(k.tarih)].filter(Boolean).join(' · ') || '—'}
                </p>
                {k.yayinda === false && (
                  <span className="mt-1 inline-block rounded bg-cizgi px-1.5 py-0.5 text-xs text-soluk">Gizli</span>
                )}
              </div>
              <div className="flex shrink-0 items-center">
                <button
                  onClick={() => yayinDurumuDegistir(k.id, k.yayinda === false)}
                  className="rounded-lg p-2 text-soluk hover:bg-gece hover:text-kagit"
                  title={k.yayinda === false ? 'Yayınla' : 'Gizle'}
                >
                  {k.yayinda === false ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
                <Link
                  to={`/admin/duzenle/${k.id}`}
                  className="rounded-lg p-2 text-soluk hover:bg-gece hover:text-kagit"
                  title="Düzenle"
                >
                  <Pencil size={18} />
                </Link>
                <button
                  onClick={() => sil(k)}
                  className="rounded-lg p-2 text-soluk hover:bg-gece hover:text-mum"
                  title="Sil"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

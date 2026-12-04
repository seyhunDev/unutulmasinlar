import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, EyeOff, Eye } from 'lucide-react'
import { kayitlariDinle, kayitSil, tarihYaz, yayinDurumuDegistir } from '../../lib/kayitlar'
import AdminUst from '../../components/AdminUst'
import Yukleniyor from '../../components/Yukleniyor'

export default function AdminPanel() {
  const [kayitlar, setKayitlar] = useState(null)
  const [hata, setHata] = useState('')

  useEffect(() => kayitlariDinle(setKayitlar, (e) => setHata(e.message)), [])

  const sil = async (k) => {
    if (!window.confirm(`"${k.baslik}" kaydı silinsin mi? Bu işlem geri alınamaz.`)) return
    await kayitSil(k.id)
  }

  return (
    <div className="min-h-svh">
      <AdminUst />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-baslik text-2xl">Kayıtlar</h1>
            {kayitlar && <p className="text-sm text-soluk">{kayitlar.length} kayıt</p>}
          </div>
          <Link
            to="/admin/yeni"
            className="inline-flex items-center gap-2 rounded-xl bg-mum px-4 py-2.5 text-sm font-semibold text-gece hover:bg-mum-koyu"
          >
            <Plus size={18} /> Yeni kayıt
          </Link>
        </div>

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
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-gece sm:h-20 sm:w-28">
                {k.fotograf && <img src={k.fotograf} alt="" className="h-full w-full object-cover" />}
                {k.yuz && (
                  <img
                    src={k.yuz}
                    alt=""
                    className="absolute bottom-1 left-1 h-7 w-7 rounded-full border-2 border-kart object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{k.baslik}</p>
                <p className="truncate text-sm text-soluk">
                  {[k.kisiAdi, tarihYaz(k.tarih)].filter(Boolean).join(' · ') || '—'}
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
                  className="rounded-lg p-2 text-soluk hover:bg-gece hover:text-red-400"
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

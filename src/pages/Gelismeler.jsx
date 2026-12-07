import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Plus, X, RotateCcw } from 'lucide-react'
import { gelismeleriGetir, yoksay, yoksayilanlar } from '../lib/gelismeler'
import { kayitlariDinle, tarihYaz } from '../lib/kayitlar'
import UstCubuk from '../components/UstCubuk'
import Yukleniyor from '../components/Yukleniyor'

const SEKMELER = [
  { tur: 'gecis', ad: 'Yeni parti değişiklikleri', not: 'Listede olmayan, "AK Parti’ye geçti / rozet taktı / istifa etti" haberleri.' },
  { tur: 'kisi', ad: 'Listedekiler hakkında', not: 'Listede olan kişilerle ilgili son haberler.' },
]

// Otomatik taramanın bulduğu haberler: kayda dönüştür ya da yoksay
export default function Gelismeler() {
  const [veri, setVeri] = useState(null)
  const [kayitLinkleri, setKayitLinkleri] = useState(new Set())
  const [gizli, setGizli] = useState(yoksayilanlar)
  const [tur, setTur] = useState('gecis')
  const [gizlileriGoster, setGizlileriGoster] = useState(false)

  useEffect(() => {
    gelismeleriGetir().then(setVeri)
  }, [])
  useEffect(() => kayitlariDinle((l) => setKayitLinkleri(new Set(l.map((k) => k.haberLinki).filter(Boolean)))), [])

  const liste = useMemo(
    () =>
      (veri?.adaylar || []).filter(
        (a) => a.tur === tur && !kayitLinkleri.has(a.link) && (gizlileriGoster || !gizli.has(a.id)),
      ),
    [veri, tur, kayitLinkleri, gizli, gizlileriGoster],
  )
  const sayi = (t) => (veri?.adaylar || []).filter((a) => a.tur === t && !gizli.has(a.id) && !kayitLinkleri.has(a.link)).length

  const gec = (id) => {
    yoksay(id)
    setGizli(yoksayilanlar())
  }

  const kayitLinki = (a) => {
    const q = new URLSearchParams({ baslik: a.baslik, link: a.link, tarih: a.tarih || '' })
    return `/admin/yeni?${q}`
  }

  const cip = (aktif) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      aktif ? 'border-kagit bg-kagit text-gece' : 'border-cizgi bg-kart text-soluk hover:text-kagit'
    }`

  return (
    <div className="min-h-svh">
      <UstCubuk />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mum">Otomatik takip</p>
        <h1 className="mt-2 font-baslik text-3xl font-bold tracking-tight">Gelişmeler</h1>
        <p className="mt-2 text-sm leading-relaxed text-soluk">
          Google Haberler üzerinden ücretsiz haber siteleri günde iki kez taranır (08:00 ve 18:00).
          {veri?.guncelleme && (
            <>
              {' '}
              Son tarama: <b className="font-medium text-kagit">{new Date(veri.guncelleme).toLocaleString('tr-TR')}</b>.
            </>
          )}
        </p>

        {veri === null && <Yukleniyor />}
        {veri?.durum === 'yok' && (
          <p className="mt-8 rounded-2xl border border-dashed border-cizgi p-8 text-center text-sm text-soluk">
            Henüz tarama yapılmadı. GitHub’da <code>SIFRE</code> gizli değişkeni eklenince ilk tarama çalışır.
          </p>
        )}
        {veri?.durum === 'bekliyor' && (
          <p className="mt-8 rounded-2xl border border-dashed border-cizgi p-8 text-center text-sm text-soluk">
            Kayıt dosyası yeniden şifrelendiği için gelişmeler bir sonraki taramada görünecek.
          </p>
        )}

        {veri?.durum === 'tamam' && (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {SEKMELER.map((s) => (
                <button key={s.tur} className={cip(tur === s.tur)} onClick={() => setTur(s.tur)}>
                  {s.ad} <span className="opacity-60">{sayi(s.tur)}</span>
                </button>
              ))}
              <button
                onClick={() => setGizlileriGoster((g) => !g)}
                className="ml-auto inline-flex items-center gap-1 text-xs text-soluk hover:text-kagit"
              >
                <RotateCcw size={13} /> {gizlileriGoster ? 'Yoksayılanları gizle' : 'Yoksayılanları da göster'}
              </button>
            </div>
            <p className="mt-3 text-sm text-soluk">{SEKMELER.find((s) => s.tur === tur).not}</p>

            {liste.length === 0 && (
              <p className="mt-6 rounded-2xl border border-dashed border-cizgi p-8 text-center text-sm text-soluk">
                Bu bölümde yeni haber yok.
              </p>
            )}
            <ul className="mt-5 flex flex-col gap-3">
              {liste.map((a) => (
                <li
                  key={a.id}
                  className={`rounded-2xl border border-cizgi bg-kart p-4 ${gizli.has(a.id) ? 'opacity-50' : ''}`}
                >
                  <p className="text-xs text-soluk">{[a.kaynak, tarihYaz(a.tarih)].filter(Boolean).join(' · ')}</p>
                  <a
                    href={a.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-start gap-1 font-medium leading-snug hover:text-mum"
                  >
                    {a.baslik} <ArrowUpRight size={15} className="mt-0.5 shrink-0" />
                  </a>
                  {a.kisiler?.length > 0 && (
                    <p className="mt-1 text-xs text-soluk">Listede: {a.kisiler.join(', ')}</p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Link
                      to={kayitLinki(a)}
                      className="inline-flex items-center gap-1 rounded-lg bg-kagit px-3 py-1.5 text-xs font-semibold text-gece hover:opacity-90"
                    >
                      <Plus size={14} /> Kayıt olarak ekle
                    </Link>
                    {!gizli.has(a.id) && (
                      <button
                        onClick={() => gec(a.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cizgi px-3 py-1.5 text-xs text-soluk hover:text-kagit"
                      >
                        <X size={14} /> Yoksay
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { kayitlariDinle } from '../lib/kayitlar'
import KayitKarti from '../components/KayitKarti'
import UstCubuk from '../components/UstCubuk'
import Yukleniyor from '../components/Yukleniyor'

// Türkçe harfleri de doğru eşleştirmek için küçük harfe çevir
const kucuk = (s) => (s || '').toLocaleLowerCase('tr-TR')

export default function Liste() {
  const [kayitlar, setKayitlar] = useState(null)
  const [hata, setHata] = useState('')
  const [arama, setArama] = useState('')
  const [etiket, setEtiket] = useState('')

  useEffect(
    () =>
      kayitlariDinle(
        (liste) => setKayitlar(liste.filter((k) => k.yayinda !== false)),
        () => setHata('Kayıtlar yüklenemedi.'),
      ),
    [],
  )

  // Kayıtlarda "eskiParti" gibi bir grup alanı varsa filtre olarak göster
  const etiketler = useMemo(() => {
    const sayac = {}
    for (const k of kayitlar || []) if (k.eskiParti) sayac[k.eskiParti] = (sayac[k.eskiParti] || 0) + 1
    return Object.entries(sayac).sort((a, b) => b[1] - a[1])
  }, [kayitlar])

  const gorunen = useMemo(() => {
    if (!kayitlar) return []
    const a = kucuk(arama.trim())
    return kayitlar.filter(
      (k) =>
        (!etiket || k.eskiParti === etiket) &&
        (!a || [k.baslik, k.kisiAdi, k.aciklama, k.belediye, k.gorev].some((alan) => kucuk(alan).includes(a))),
    )
  }, [kayitlar, arama, etiket])

  const cip = (aktif) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      aktif ? 'border-kagit bg-kagit text-gece' : 'border-cizgi bg-kart text-soluk hover:text-kagit'
    }`

  return (
    <div className="min-h-svh">
      <UstCubuk />

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mum">Arşiv</p>
        <h1 className="mt-2 font-baslik text-3xl font-bold tracking-tight sm:text-5xl">Unutulmasınlar</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-soluk sm:text-base">
          Haberlerde bir gün okuyup ertesi gün unuttuğumuz insanlar ve olaylar.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-sm">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soluk" />
            <input
              type="search"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="İsim, yer ya da olay ara"
              className="alan pl-10!"
            />
          </label>
          {kayitlar && (
            <p className="text-sm text-soluk">
              <b className="font-semibold text-kagit">{gorunen.length}</b> kayıt
            </p>
          )}
        </div>

        {etiketler.length > 1 && (
          <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            <button className={cip(!etiket)} onClick={() => setEtiket('')}>
              Tümü
            </button>
            {etiketler.map(([e, n]) => (
              <button key={e} className={cip(etiket === e)} onClick={() => setEtiket(etiket === e ? '' : e)}>
                {e} <span className="opacity-60">{n}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {hata && <p className="py-20 text-center text-soluk">{hata}</p>}
        {!hata && kayitlar === null && <Yukleniyor />}
        {!hata && kayitlar && gorunen.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cizgi py-16 text-center text-soluk">
            {arama || etiket ? 'Eşleşen kayıt yok.' : 'Henüz kayıt eklenmedi.'}
            {(arama || etiket) && (
              <button
                onClick={() => {
                  setArama('')
                  setEtiket('')
                }}
                className="inline-flex items-center gap-1 text-sm text-kagit underline"
              >
                <X size={14} /> Filtreyi temizle
              </button>
            )}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {gorunen.map((k) => (
            <KayitKarti key={k.id} kayit={k} />
          ))}
        </div>
      </main>

      <footer className="mx-auto max-w-6xl border-t border-cizgi px-4 py-8 text-xs text-soluk sm:px-6">
        Unutmadık, unutturmayacağız.
      </footer>
    </div>
  )
}

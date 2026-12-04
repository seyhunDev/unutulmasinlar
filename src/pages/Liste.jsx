import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { kayitlariDinle } from '../lib/kayitlar'
import KayitKarti from '../components/KayitKarti'
import Yukleniyor from '../components/Yukleniyor'

// Türkçe harfleri de doğru eşleştirmek için küçük harfe çevir
const kucuk = (s) => (s || '').toLocaleLowerCase('tr-TR')

export default function Liste() {
  const [kayitlar, setKayitlar] = useState(null)
  const [hata, setHata] = useState('')
  const [arama, setArama] = useState('')

  useEffect(
    () =>
      kayitlariDinle(
        (liste) => setKayitlar(liste.filter((k) => k.yayinda !== false)),
        () => setHata('Kayıtlar yüklenemedi. Lütfen daha sonra tekrar deneyin.'),
      ),
    [],
  )

  const gorunen = useMemo(() => {
    if (!kayitlar) return []
    const a = kucuk(arama.trim())
    if (!a) return kayitlar
    return kayitlar.filter((k) => [k.baslik, k.kisiAdi, k.aciklama].some((alan) => kucuk(alan).includes(a)))
  }, [kayitlar, arama])

  return (
    <div className="min-h-svh">
      <header className="border-b border-cizgi">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-10 text-center sm:pb-10 sm:pt-20">
          <div className="mx-auto mb-5 h-10 w-[3px] rounded-full bg-gradient-to-b from-mum to-transparent" />
          <h1 className="font-baslik text-4xl font-bold tracking-tight sm:text-6xl">Unutulmasınlar</h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-soluk sm:text-base">
            Haberlerde bir gün okuyup ertesi gün unuttuğumuz insanlar ve olaylar. Hatırlamak bir sorumluluktur.
          </p>

          <label className="relative mx-auto mt-8 block max-w-md">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soluk" />
            <input
              type="search"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="İsim ya da olay ara"
              className="alan rounded-full! pl-10!"
            />
          </label>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        {hata && <p className="py-20 text-center text-soluk">{hata}</p>}
        {!hata && kayitlar === null && <Yukleniyor />}
        {!hata && kayitlar && gorunen.length === 0 && (
          <p className="py-20 text-center text-soluk">
            {arama ? 'Aramanla eşleşen kayıt yok.' : 'Henüz kayıt eklenmedi.'}
          </p>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gorunen.map((k) => (
            <KayitKarti key={k.id} kayit={k} />
          ))}
        </div>
      </main>

      <footer className="border-t border-cizgi py-8 text-center text-xs text-soluk/70">
        Unutmadık, unutturmayacağız.
      </footer>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight,
  Check,
  Download,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import UstCubuk from '../components/UstCubuk'
import Yukleniyor from '../components/Yukleniyor'
import {
  apiAnahtariKaydet,
  ayarlariDinle,
  kanalBilgisiGuncelle,
  kanalCikar,
  kanalEkle,
  kanallariDisaAktar,
  yerelKanalVar,
} from '../lib/kanallar'
import {
  akisGetir,
  dogrudanKanal,
  kanalAra,
  kanallariGetir,
  kanalYayinlari,
  neZaman,
  onbellegiTemizle,
  sayiYaz,
} from '../lib/youtube'

const SUZGECLER = [
  { id: 'hepsi', ad: 'Hepsi', uyar: () => true },
  { id: 'canli', ad: 'Canlı yayınlar', uyar: (v) => v.durum !== 'video' },
  { id: 'video', ad: 'Videolar', uyar: (v) => v.durum === 'video' && !v.kisa },
  { id: 'kisa', ad: 'Shorts', uyar: (v) => v.kisa },
]

const cip = (aktif) =>
  `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
    aktif ? 'border-kagit bg-kagit text-gece' : 'border-cizgi bg-kart text-soluk hover:text-kagit'
  }`

// YouTube kanallarını ara, ekle ve son yayınlarını izle
export default function Kanallar() {
  const [ayarlar, setAyarlar] = useState(null)
  const [params, setParams] = useSearchParams()
  const secili = params.get('k') || ''
  const [suzgec, setSuzgec] = useState('hepsi')
  const [oynatilan, setOynatilan] = useState(null)
  const [yenileme, setYenileme] = useState(0)

  useEffect(() => ayarlariDinle(setAyarlar), [])

  if (!ayarlar) {
    return (
      <div className="min-h-svh">
        <UstCubuk />
        <Yukleniyor />
      </div>
    )
  }

  const { apiAnahtari, kanallar } = ayarlar
  const seciliKanal = kanallar.find((k) => k.id === secili)
  const sec = (id) => setParams(id ? { k: id } : {}, { replace: true })

  return (
    <div className="min-h-svh">
      <UstCubuk />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mum">YouTube</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-baslik text-3xl font-bold tracking-tight">Kanallar</h1>
          {apiAnahtari && kanallar.length > 0 && (
            <button
              onClick={() => {
                onbellegiTemizle()
                setYenileme((n) => n + 1)
              }}
              className="inline-flex items-center gap-1.5 text-xs text-soluk hover:text-kagit"
            >
              <RefreshCw size={13} /> Yenile
            </button>
          )}
        </div>

        {!apiAnahtari ? (
          <AnahtarGir />
        ) : (
          <>
            <KanalArama anahtar={apiAnahtari} ekliler={kanallar} />

            {kanallar.length === 0 ? (
              <p className="mt-8 rounded-2xl border border-dashed border-cizgi p-8 text-center text-sm text-soluk">
                Henüz kanal eklenmedi. Yukarıdan bir kanal arayıp ekle; yayınları burada görünür.
              </p>
            ) : (
              <>
                <div className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  <button className={cip(!seciliKanal)} onClick={() => sec('')}>
                    Tüm kanallar <span className="opacity-60">{kanallar.length}</span>
                  </button>
                  {kanallar.map((k) => (
                    <button key={k.id} className={cip(secili === k.id)} onClick={() => sec(k.id)}>
                      {k.resim && <img src={k.resim} alt="" className="-ml-1.5 h-5 w-5 rounded-full object-cover" />}
                      {k.ad}
                    </button>
                  ))}
                </div>

                {seciliKanal && (
                  <KanalBasligi
                    anahtar={apiAnahtari}
                    kanal={seciliKanal}
                    cikar={() => {
                      if (!window.confirm(`"${seciliKanal.ad}" takipten çıkarılsın mı?`)) return
                      kanalCikar(seciliKanal.id)
                      sec('')
                    }}
                  />
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  {SUZGECLER.map((s) => (
                    <button key={s.id} className={cip(suzgec === s.id)} onClick={() => setSuzgec(s.id)}>
                      {s.ad}
                    </button>
                  ))}
                </div>

                <Yayinlar
                  key={`${secili || 'hepsi'}-${yenileme}`}
                  anahtar={apiAnahtari}
                  kanallar={seciliKanal ? [seciliKanal] : kanallar}
                  tekKanal={Boolean(seciliKanal)}
                  suzgec={SUZGECLER.find((s) => s.id === suzgec)}
                  oynat={setOynatilan}
                />
              </>
            )}

            <Ayarlar ayarlar={ayarlar} />
          </>
        )}
      </main>
      {oynatilan && <Oynatici video={oynatilan} kapat={() => setOynatilan(null)} />}
    </div>
  )
}

// ---- API anahtarı ----

function AnahtarGir({ ilk = true, kapat }) {
  const [deger, setDeger] = useState('')
  const kaydet = (e) => {
    e.preventDefault()
    if (!deger.trim()) return
    apiAnahtariKaydet(deger)
    kapat?.()
  }
  return (
    <form onSubmit={kaydet} className="mt-6 max-w-xl rounded-2xl border border-cizgi bg-kart p-5">
      <div className="flex items-center gap-2 font-medium">
        <KeyRound size={18} className="text-mum" /> YouTube API anahtarı
      </div>
      {ilk && (
        <p className="mt-2 text-sm leading-relaxed text-soluk">
          Diğer projelerinde kullandığın YouTube Data API v3 anahtarını buraya yapıştır. Anahtar bu cihazda saklanır;
          aşağıdaki “kanallar.json indir” ile şifreli olarak diğer cihazlara da taşınabilir. Google Cloud’da anahtarı{' '}
          <code className="text-kagit">seyhundev.github.io/*</code> adresine kısıtlamanı öneririm.
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <input
          className="alan"
          placeholder="AIza…"
          autoComplete="off"
          spellCheck={false}
          value={deger}
          onChange={(e) => setDeger(e.target.value)}
        />
        <button className="shrink-0 rounded-xl bg-kagit px-4 text-sm font-semibold text-gece hover:opacity-90">
          Kaydet
        </button>
      </div>
    </form>
  )
}

// ---- Arama ----

function KanalArama({ anahtar, ekliler }) {
  const [yazi, setYazi] = useState('')
  const [sonuc, setSonuc] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')
  const ekliIdler = useMemo(() => new Set(ekliler.map((k) => k.id)), [ekliler])

  const ara = async (e) => {
    e.preventDefault()
    if (!yazi.trim()) return
    setBekliyor(true)
    setHata('')
    try {
      setSonuc(await kanalAra(anahtar, yazi))
    } catch (err) {
      setHata(err.message)
      setSonuc(null)
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <section className="mt-6">
      <form onSubmit={ara} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soluk" />
          <input
            className="alan !pl-10"
            placeholder="Kanal ara: ad, @kullanıcıadı ya da kanal linki"
            value={yazi}
            onChange={(e) => setYazi(e.target.value)}
          />
        </div>
        <button
          disabled={bekliyor || !yazi.trim()}
          className="shrink-0 rounded-xl bg-kagit px-5 text-sm font-semibold text-gece hover:opacity-90 disabled:opacity-40"
        >
          {bekliyor ? 'Aranıyor…' : 'Ara'}
        </button>
      </form>
      {yazi.trim() && !dogrudanKanal(yazi) && (
        <p className="mt-1.5 text-xs text-soluk">
          İpucu: @kullanıcıadı ya da kanal linki yazarsan arama kotayı çok daha az harcar.
        </p>
      )}
      {hata && <p className="mt-3 text-sm text-mum">{hata}</p>}

      {sonuc && (
        <div className="mt-4 rounded-2xl border border-cizgi bg-kart p-2">
          <div className="flex items-center justify-between px-2 py-1">
            <p className="text-xs text-soluk">{sonuc.length ? `${sonuc.length} kanal bulundu` : 'Kanal bulunamadı'}</p>
            <button onClick={() => setSonuc(null)} className="p-1 text-soluk hover:text-kagit" title="Kapat">
              <X size={15} />
            </button>
          </div>
          <ul className="grid gap-1 sm:grid-cols-2">
            {sonuc.map((k) => {
              const ekli = ekliIdler.has(k.id)
              return (
                <li key={k.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-kagit/[0.03]">
                  <img src={k.resim} alt="" className="h-11 w-11 shrink-0 rounded-full bg-cizgi object-cover" />
                  <div className="min-w-0 flex-1">
                    <a
                      href={`https://www.youtube.com/channel/${k.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-sm font-medium hover:text-mum"
                    >
                      {k.ad}
                    </a>
                    <p className="truncate text-xs text-soluk">
                      {[k.kullaniciAdi, Number.isFinite(k.abone) && `${sayiYaz(k.abone)} abone`, Number.isFinite(k.videoSayisi) && `${sayiYaz(k.videoSayisi)} video`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <button
                    disabled={ekli}
                    onClick={() => kanalEkle(k)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      ekli ? 'text-soluk' : 'bg-mum text-white hover:bg-mum-koyu'
                    }`}
                  >
                    {ekli ? (
                      <>
                        <Check size={14} /> Eklendi
                      </>
                    ) : (
                      <>
                        <Plus size={14} /> Ekle
                      </>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}

// ---- Seçili kanalın başlığı ----

function KanalBasligi({ anahtar, kanal, cikar }) {
  const [ayrinti, setAyrinti] = useState(null)
  useEffect(() => {
    let iptal = false
    kanallariGetir(anahtar, [kanal.id])
      .then(([k]) => {
        if (iptal || !k) return
        setAyrinti(k)
        if (k.ad !== kanal.ad || k.resim !== kanal.resim) kanalBilgisiGuncelle(k)
      })
      .catch(() => {})
    return () => {
      iptal = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anahtar, kanal.id])
  const k = ayrinti || kanal

  return (
    <section className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-cizgi bg-kart p-4">
      <img src={k.resim} alt="" className="h-16 w-16 rounded-full bg-cizgi object-cover" />
      <div className="min-w-0 flex-1">
        <h2 className="font-baslik text-xl font-semibold tracking-tight">{k.ad}</h2>
        <p className="text-sm text-soluk">
          {[k.kullaniciAdi, Number.isFinite(k.abone) && `${sayiYaz(k.abone)} abone`, Number.isFinite(k.videoSayisi) && `${sayiYaz(k.videoSayisi)} video`]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {k.aciklama && <p className="mt-1 line-clamp-2 text-sm text-soluk">{k.aciklama}</p>}
      </div>
      <div className="flex gap-2">
        <a
          href={`https://www.youtube.com/channel/${k.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-cizgi px-3 py-1.5 text-xs text-soluk hover:text-kagit"
        >
          YouTube’da aç <ArrowUpRight size={14} />
        </a>
        <button
          onClick={cikar}
          className="inline-flex items-center gap-1 rounded-lg border border-cizgi px-3 py-1.5 text-xs text-soluk hover:text-mum"
        >
          <Trash2 size={14} /> Çıkar
        </button>
      </div>
    </section>
  )
}

// ---- Yayın listesi ----

function Yayinlar({ anahtar, kanallar, tekKanal, suzgec, oynat }) {
  const [videolar, setVideolar] = useState(null)
  const [sonraki, setSonraki] = useState('')
  const [hata, setHata] = useState('')
  const [dahaBekliyor, setDahaBekliyor] = useState(false)

  // Bileşen seçim değişince yeniden kurulur (key), bu yüzden ilk yükleme bir kez yapılır
  const idler = kanallar.map((k) => k.id).join()
  useEffect(() => {
    let iptal = false
    const yukle = tekKanal
      ? kanalYayinlari(anahtar, kanallar[0])
      : akisGetir(anahtar, kanallar).then((videolar) => ({ videolar, sonraki: '' }))
    yukle
      .then((r) => {
        if (iptal) return
        setVideolar(r.videolar)
        setSonraki(r.sonraki)
      })
      .catch((err) => {
        if (iptal) return
        setHata(err.message)
        setVideolar([])
      })
    return () => {
      iptal = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anahtar, tekKanal, idler])

  const dahaFazla = async () => {
    setDahaBekliyor(true)
    try {
      const r = await kanalYayinlari(anahtar, kanallar[0], { sayfa: sonraki })
      setVideolar((v) => [...v, ...r.videolar])
      setSonraki(r.sonraki)
    } catch (err) {
      setHata(err.message)
    } finally {
      setDahaBekliyor(false)
    }
  }

  if (videolar === null) return <Yukleniyor yazi="Yayınlar getiriliyor…" />
  const gorunen = videolar.filter(suzgec.uyar)

  return (
    <>
      {hata && <p className="mt-4 text-sm text-mum">{hata}</p>}
      {gorunen.length === 0 && !hata && (
        <p className="mt-6 rounded-2xl border border-dashed border-cizgi p-8 text-center text-sm text-soluk">
          Bu bölümde gösterilecek yayın yok{tekKanal && sonraki ? ', daha eskilere bakmak için aşağıdan yükle' : ''}.
        </p>
      )}
      <ul className="mt-5 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {gorunen.map((v) => (
          <VideoKarti key={v.id} video={v} kanalGoster={!tekKanal} oynat={oynat} />
        ))}
      </ul>
      {tekKanal && sonraki && (
        <div className="mt-8 text-center">
          <button
            onClick={dahaFazla}
            disabled={dahaBekliyor}
            className="rounded-xl border border-cizgi bg-kart px-5 py-2.5 text-sm font-medium text-soluk hover:text-kagit disabled:opacity-50"
          >
            {dahaBekliyor ? 'Yükleniyor…' : 'Daha eski yayınlar'}
          </button>
        </div>
      )}
    </>
  )
}

function Rozet({ video }) {
  if (video.durum === 'canli')
    return (
      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-mum px-1.5 py-0.5 text-[11px] font-bold text-white">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> CANLI
        {Number.isFinite(video.izleyen) && <span className="font-medium opacity-90">· {sayiYaz(video.izleyen)}</span>}
      </span>
    )
  if (video.durum === 'yaklasan')
    return (
      <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">
        Yaklaşan yayın
      </span>
    )
  return (
    <>
      {video.durum === 'yayin' && (
        <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          Yayın kaydı
        </span>
      )}
      {video.sure && video.sure !== '0:00' && (
        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          {video.sure}
        </span>
      )}
    </>
  )
}

function VideoKarti({ video, kanalGoster, oynat }) {
  const zaman =
    video.durum === 'yaklasan'
      ? new Date(video.tarih).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
      : video.durum === 'canli'
        ? `${neZaman(video.tarih)} başladı`
        : neZaman(video.tarih)
  return (
    <li>
      <button onClick={() => oynat(video)} className="group block w-full text-left">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-cizgi">
          {video.resim && (
            <img
              src={video.resim}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          )}
          <Rozet video={video} />
        </div>
        <p className="mt-2.5 line-clamp-2 text-[15px] font-medium leading-snug group-hover:text-mum">{video.baslik}</p>
      </button>
      <p className="mt-1 text-xs text-soluk">
        {[kanalGoster && video.kanalAdi, Number.isFinite(video.izlenme) && video.durum !== 'canli' && `${sayiYaz(video.izlenme)} izlenme`, zaman]
          .filter(Boolean)
          .join(' · ')}
      </p>
    </li>
  )
}

// ---- Oynatıcı ----

function Oynatici({ video, kapat }) {
  useEffect(() => {
    const tus = (e) => e.key === 'Escape' && kapat()
    window.addEventListener('keydown', tus)
    const eski = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', tus)
      document.body.style.overflow = eski
    }
  }, [kapat])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-8" onClick={kapat}>
      <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start justify-between gap-3 text-white">
          <div className="min-w-0">
            <p className="line-clamp-2 font-medium leading-snug">{video.baslik}</p>
            <p className="text-xs text-white/60">{video.kanalAdi}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={`https://www.youtube.com/watch?v=${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-white/70 hover:text-white"
            >
              YouTube <ArrowUpRight size={14} />
            </a>
            <button onClick={kapat} className="rounded-lg p-1.5 text-white/70 hover:text-white" title="Kapat (Esc)">
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.baslik}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  )
}

// ---- Alt kısım: anahtar ve paylaşım ----

function Ayarlar({ ayarlar }) {
  const [anahtarDegis, setAnahtarDegis] = useState(false)
  const indir = () => kanallariDisaAktar().catch((e) => window.alert(e.message))
  return (
    <section className="mt-16 border-t border-cizgi pt-6 text-sm text-soluk">
      {yerelKanalVar() && (
        <p className="mb-3">
          Kanal listesi bu cihazda. Diğer cihazlarda da görünmesi için şifreli dosyayı indirip GitHub’daki{' '}
          <code className="text-kagit">public/kanallar.json</code> olarak yükle.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={indir}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cizgi bg-kart px-3 py-1.5 text-xs hover:text-kagit"
        >
          <Download size={14} /> kanallar.json indir
        </button>
        <button
          onClick={() => setAnahtarDegis((d) => !d)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cizgi bg-kart px-3 py-1.5 text-xs hover:text-kagit"
        >
          <KeyRound size={14} /> API anahtarını değiştir
        </button>
        <span className="self-center text-xs">Anahtar: {ayarlar.apiAnahtari.slice(0, 6)}…{ayarlar.apiAnahtari.slice(-4)}</span>
      </div>
      {anahtarDegis && <AnahtarGir ilk={false} kapat={() => setAnahtarDegis(false)} />}
    </section>
  )
}

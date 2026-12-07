import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Share2, Check, Pencil } from 'lucide-react'
import { kayitGetir, kisaAciklama, siteAdi, tarihYaz } from '../lib/kayitlar'
import UstCubuk from '../components/UstCubuk'
import Yukleniyor from '../components/Yukleniyor'
import { kategoriBul } from '../lib/kategoriler'

export default function KayitDetay() {
  const { id } = useParams()
  const [kayit, setKayit] = useState(undefined)
  const [kopyalandi, setKopyalandi] = useState(false)

  useEffect(() => {
    let iptal = false
    kayitGetir(id)
      .then((k) => !iptal && setKayit(k))
      .catch(() => !iptal && setKayit(null))
    return () => {
      iptal = true
    }
  }, [id])

  useEffect(() => {
    if (kayit?.baslik) document.title = `${kayit.kisiAdi || kayit.baslik} · Unutulmasınlar`
    return () => {
      document.title = 'Unutulmasınlar'
    }
  }, [kayit])

  const paylas = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: kayit.baslik, url })
      } catch {
        /* vazgeçildi */
      }
      return
    }
    await navigator.clipboard?.writeText(url)
    setKopyalandi(true)
    setTimeout(() => setKopyalandi(false), 2000)
  }

  if (kayit === undefined) return <Yukleniyor tamEkran />

  const {
    baslik,
    kisiAdi,
    aciklama,
    fotograf,
    yuz,
    tarih,
    haberLinki,
    eskiParti,
    gorev,
    belediye,
    yayinOrgani,
    fotografKaynagi,
    kaynaklar = [],
  } = kayit || {}
  const kategori = kayit ? kategoriBul(kayit) : ''
  const yazar = kategori.includes('yazar')
  const etiketler = [kategori, eskiParti && `${eskiParti}'den`, gorev, belediye, yayinOrgani].filter(Boolean)

  return (
    <div className="min-h-svh">
      <UstCubuk />
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-soluk hover:text-kagit">
          <ArrowLeft size={16} /> Arşiv
        </Link>

        {!kayit ? (
          <p className="py-24 text-center text-soluk">Bu kayıt bulunamadı.</p>
        ) : (
          <article className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
            <figure className="lg:sticky lg:top-20 lg:self-start">
              <div className="overflow-hidden rounded-2xl border border-cizgi bg-cizgi">
                {fotograf ? (
                  <img src={fotograf} alt="" referrerPolicy="no-referrer" className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="aspect-[4/3]" />
                )}
              </div>
              {fotografKaynagi && (
                <figcaption className="mt-2 truncate text-xs text-soluk">Fotoğraf: {fotografKaynagi.split(' — ')[0]}</figcaption>
              )}
            </figure>

            <div>
              {etiketler.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {etiketler.map((e, i) => (
                    <span
                      key={e}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        i === 0 ? 'bg-mum-acik text-mum' : 'border border-cizgi text-soluk'
                      }`}
                    >
                      {e}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center gap-3">
                {yuz && <img src={yuz} alt="" className="h-14 w-14 rounded-full object-cover" />}
                <div>
                  <h1 className="font-baslik text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                    {kisiAdi || baslik}
                  </h1>
                  {tarih && <p className="mt-1 text-sm text-soluk">{tarihYaz(tarih)}</p>}
                </div>
              </div>
              {kisiAdi && <p className="mt-4 text-lg font-medium leading-snug">{baslik}</p>}

              {aciklama && (
                <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-soluk sm:text-base">{fotografKaynagi ? kisaAciklama(aciklama) : aciklama}</p>
              )}

              {kaynaklar.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-soluk">Kaynaklar</p>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {kaynaklar.map((k) => (
                      <li key={k.url}>
                        <a
                          href={k.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1 text-sm leading-snug text-kagit underline decoration-cizgi underline-offset-4 hover:decoration-mum"
                        >
                          {k.ad || siteAdi(k.url)} <span className="text-soluk no-underline">({siteAdi(k.url)})</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-2">
                {haberLinki && (
                  <a
                    href={haberLinki}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-kagit px-4 py-2.5 text-sm font-semibold text-gece hover:opacity-90"
                  >
                    {yazar ? 'Yazar sayfası' : 'Habere git'} {siteAdi(haberLinki) && <span className="font-normal opacity-60">{siteAdi(haberLinki)}</span>}
                    <ArrowUpRight size={15} />
                  </a>
                )}
                <button
                  onClick={paylas}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cizgi bg-kart px-4 py-2.5 text-sm font-medium hover:border-soluk"
                >
                  {kopyalandi ? <Check size={15} /> : <Share2 size={15} />}
                  {kopyalandi ? 'Kopyalandı' : 'Paylaş'}
                </button>
                <Link
                  to={`/admin/duzenle/${id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cizgi bg-kart px-4 py-2.5 text-sm font-medium hover:border-soluk"
                >
                  <Pencil size={15} /> Düzenle
                </Link>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  )
}

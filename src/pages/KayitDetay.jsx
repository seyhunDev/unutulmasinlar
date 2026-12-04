import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Share2, Check } from 'lucide-react'
import { kayitGetir, siteAdi, tarihYaz } from '../lib/kayitlar'
import Yukleniyor from '../components/Yukleniyor'

export default function KayitDetay() {
  const { id } = useParams()
  const [kayit, setKayit] = useState(undefined)
  const [kopyalandi, setKopyalandi] = useState(false)

  useEffect(() => {
    let iptal = false
    kayitGetir(id)
      .then((k) => !iptal && setKayit(k && k.yayinda !== false ? k : null))
      .catch(() => !iptal && setKayit(null))
    return () => {
      iptal = true
    }
  }, [id])

  useEffect(() => {
    if (kayit?.baslik) document.title = `${kayit.baslik} · Unutulmasınlar`
    return () => {
      document.title = 'Unutulmasınlar'
    }
  }, [kayit])

  const paylas = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: kayit.baslik, text: 'Unutulmasınlar', url })
      } catch {
        /* kullanıcı vazgeçti */
      }
      return
    }
    await navigator.clipboard?.writeText(url)
    setKopyalandi(true)
    setTimeout(() => setKopyalandi(false), 2000)
  }

  if (kayit === undefined) return <Yukleniyor tamEkran />

  if (kayit === null)
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-soluk">Bu kayıt bulunamadı.</p>
        <Link to="/" className="text-mum hover:underline">
          Listeye dön
        </Link>
      </div>
    )

  const { baslik, kisiAdi, aciklama, fotograf, yuz, tarih, haberLinki } = kayit

  return (
    <div className="min-h-svh pb-16">
      <div className="mx-auto max-w-3xl px-4 pt-5">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-soluk hover:text-kagit">
          <ArrowLeft size={16} /> Tüm kayıtlar
        </Link>
      </div>

      <article className="mx-auto mt-5 max-w-3xl px-4">
        {fotograf && (
          <div className="relative overflow-hidden rounded-2xl border border-cizgi">
            <img src={fotograf} alt={baslik} className="max-h-[70vh] w-full object-cover" />
          </div>
        )}

        <div className={`flex items-start gap-4 ${fotograf && yuz ? '-mt-12 pl-4 sm:pl-6' : 'mt-8'}`}>
          {yuz && (
            <img
              src={yuz}
              alt={kisiAdi || baslik}
              className="relative h-24 w-24 shrink-0 rounded-full border-4 border-gece object-cover shadow-xl sm:h-28 sm:w-28"
            />
          )}
          {(kisiAdi || tarih) && (
            <div className={fotograf && yuz ? 'pt-14 sm:pt-16' : ''}>
              {kisiAdi && <p className="font-baslik text-lg">{kisiAdi}</p>}
              {tarih && <p className="text-sm text-mum">{tarihYaz(tarih)}</p>}
            </div>
          )}
        </div>

        <h1 className="mt-6 font-baslik text-3xl font-bold leading-tight sm:text-4xl">{baslik}</h1>

        {aciklama && (
          <p className="mt-5 whitespace-pre-line text-[17px] leading-relaxed text-kagit/85">{aciklama}</p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {haberLinki && (
            <a
              href={haberLinki}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-mum px-5 py-2.5 text-sm font-semibold text-gece hover:bg-mum-koyu"
            >
              Haberi oku {siteAdi(haberLinki) && `(${siteAdi(haberLinki)})`} <ExternalLink size={15} />
            </a>
          )}
          <button
            onClick={paylas}
            className="inline-flex items-center gap-2 rounded-full border border-cizgi px-5 py-2.5 text-sm font-medium hover:border-mum"
          >
            {kopyalandi ? <Check size={15} /> : <Share2 size={15} />}
            {kopyalandi ? 'Link kopyalandı' : 'Paylaş'}
          </button>
        </div>
      </article>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { kisaAciklama, siteAdi, tarihYaz } from '../lib/kayitlar'
import { kategoriBilgisi, kategoriBul } from '../lib/kategoriler'

export default function KayitKarti({ kayit }) {
  const { id, baslik, kisiAdi, aciklama, fotograf, yuz, tarih, haberLinki, eskiParti, gorev, yayinOrgani } = kayit
  const rozet = kategoriBilgisi(kategoriBul(kayit)).kisa
  const alt = [gorev || yayinOrgani, eskiParti && `${eskiParti}'den`, tarihYaz(tarih)].filter(Boolean)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-cizgi bg-kart transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-cizgi">
        {fotograf && (
          <img
            src={fotograf}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {rozet}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2.5">
          {yuz && <img src={yuz} alt="" className="h-8 w-8 rounded-full object-cover ring-2 ring-kart" />}
          <p className="truncate text-xs font-medium text-soluk">
            {alt.join(' · ')}
          </p>
        </div>
        <h2 className="mt-2 font-baslik text-[17px] font-semibold leading-snug tracking-tight">
          <Link to={`/k/${id}`} className="after:absolute after:inset-0">
            {kisiAdi || baslik}
          </Link>
        </h2>
        {kisiAdi && <p className="mt-0.5 text-sm text-soluk">{baslik}</p>}
        {aciklama && !kisiAdi && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-soluk">{kisaAciklama(aciklama)}</p>
        )}

        {haberLinki && (
          <a
            href={haberLinki}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-auto inline-flex items-center gap-1 self-start pt-4 text-xs font-medium text-soluk hover:text-mum"
          >
            {siteAdi(haberLinki) || 'Haber'} <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </article>
  )
}

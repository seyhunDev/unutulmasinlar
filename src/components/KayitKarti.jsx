import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { siteAdi, tarihYaz } from '../lib/kayitlar'

export default function KayitKarti({ kayit }) {
  const { id, baslik, kisiAdi, aciklama, fotograf, yuz, tarih, haberLinki } = kayit
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-cizgi bg-kart transition hover:border-mum/40">
      <Link to={`/k/${id}`} className="relative block">
        <div className="aspect-[16/10] w-full overflow-hidden bg-gece">
          {fotograf ? (
            <img
              src={fotograf}
              alt={baslik}
              loading="lazy"
              className="h-full w-full object-cover opacity-90 grayscale-[35%] transition duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-cizgi to-gece" />
          )}
        </div>
        {yuz && (
          <img
            src={yuz}
            alt={kisiAdi || baslik}
            loading="lazy"
            className="absolute -bottom-8 left-5 h-16 w-16 rounded-full border-4 border-kart object-cover shadow-lg"
          />
        )}
      </Link>

      <div className={`flex flex-1 flex-col gap-2 p-5 ${yuz ? 'pt-10' : ''}`}>
        {(kisiAdi || tarih) && (
          <p className="text-xs uppercase tracking-wider text-mum">
            {[kisiAdi, tarihYaz(tarih)].filter(Boolean).join(' · ')}
          </p>
        )}
        <h2 className="font-baslik text-xl leading-snug">
          <Link to={`/k/${id}`} className="hover:text-mum">
            {baslik}
          </Link>
        </h2>
        {aciklama && <p className="line-clamp-3 text-[15px] leading-relaxed text-soluk">{aciklama}</p>}

        {haberLinki && (
          <a
            href={haberLinki}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-medium text-kagit/80 hover:text-mum"
          >
            Haberi oku {siteAdi(haberLinki) && <span className="text-soluk">({siteAdi(haberLinki)})</span>}
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </article>
  )
}

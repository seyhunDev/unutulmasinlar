import { Link } from 'react-router-dom'

const basHarfler = (ad = '') =>
  ad
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toLocaleUpperCase('tr-TR')

// Ana sayfadaki küçük kart: sadece fotoğraf ve isim. Tıklanınca detay açılır.
export default function KayitKarti({ kayit }) {
  const { id, baslik, kisiAdi, fotograf, yuz, belediye, yayinOrgani } = kayit
  const ad = kisiAdi || baslik
  const resim = yuz || fotograf
  const alt = belediye || yayinOrgani
  return (
    <Link to={`/k/${id}`} className="group block" title={baslik}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-cizgi bg-cizgi">
        {resim ? (
          <img
            src={resim}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-baslik text-2xl font-semibold text-soluk">
            {basHarfler(ad)}
          </div>
        )}
      </div>
      <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug group-hover:text-mum">{ad}</p>
      {alt && <p className="truncate text-[11px] text-soluk">{alt}</p>}
    </Link>
  )
}

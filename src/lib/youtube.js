// YouTube Data API v3 istemcisi (tarayıcıdan doğrudan çağrılır).
//
// Kota (günlük 10.000 birim): kanal arama 100 birim, geri kalan her şey 1 birim.
// Bu yüzden arama sadece "Ara" deyince yapılır; @kullanıcıadı ya da kanal linki
// yazılırsa arama yerine 1 birimlik doğrudan sorgu kullanılır.
// Sonuçlar bu sekmede kısa süre (10 dk) önbellekte tutulur.

const TABAN = 'https://www.googleapis.com/youtube/v3/'
const ONBELLEK_SURESI = 10 * 60 * 1000
const onbellek = new Map()

async function istek(anahtar, yol, parametreler, { onbellekli = true } = {}) {
  if (!anahtar) throw new Error('YouTube API anahtarı girilmemiş.')
  const q = new URLSearchParams({ ...parametreler, key: anahtar })
  const url = `${TABAN}${yol}?${q}`
  const eski = onbellekli && onbellek.get(url)
  if (eski && Date.now() - eski.zaman < ONBELLEK_SURESI) return eski.veri

  const cevap = await fetch(url)
  const veri = await cevap.json().catch(() => ({}))
  if (!cevap.ok) {
    const neden = veri?.error?.errors?.[0]?.reason || ''
    if (neden === 'quotaExceeded') throw new Error('Günlük YouTube kotası doldu. Yarın (TSİ 10:00 civarı) sıfırlanır.')
    if (/keyInvalid|API_KEY_INVALID/.test(neden + JSON.stringify(veri))) throw new Error('YouTube API anahtarı geçersiz.')
    if (cevap.status === 403 && /referer|Referer|blocked/i.test(JSON.stringify(veri)))
      throw new Error('Anahtar bu siteden kullanıma kapalı (Google Cloud’da HTTP yönlendiren kısıtlamasına bu adresi ekle).')
    throw new Error(veri?.error?.message || `YouTube hatası (${cevap.status})`)
  }
  if (onbellekli) onbellek.set(url, { zaman: Date.now(), veri })
  return veri
}

export const onbellegiTemizle = () => onbellek.clear()

const enIyiResim = (t = {}) => (t.high || t.medium || t.default || {}).url || ''

function kanalOzeti(c) {
  return {
    id: c.id,
    ad: c.snippet?.title || '',
    kullaniciAdi: c.snippet?.customUrl || '',
    aciklama: c.snippet?.description || '',
    resim: enIyiResim(c.snippet?.thumbnails),
    abone: c.statistics?.hiddenSubscriberCount ? null : Number(c.statistics?.subscriberCount ?? NaN),
    videoSayisi: Number(c.statistics?.videoCount ?? NaN),
    yuklemeler: c.contentDetails?.relatedPlaylists?.uploads || (c.id?.startsWith('UC') ? `UU${c.id.slice(2)}` : ''),
  }
}

const KANAL_PARCALARI = 'snippet,statistics,contentDetails'

// Kanal ID'leriyle (en fazla 50) ayrıntı getirir
export async function kanallariGetir(anahtar, idler) {
  if (!idler.length) return []
  const veri = await istek(anahtar, 'channels', { part: KANAL_PARCALARI, id: idler.join(','), maxResults: 50 })
  return (veri.items || []).map(kanalOzeti)
}

// Yazılan şey bir kanal linki, @kullanıcıadı ya da UC… kimliği mi?
export function dogrudanKanal(yazi) {
  const s = yazi.trim()
  let m = s.match(/youtube\.com\/channel\/(UC[\w-]{22})/i) || s.match(/^(UC[\w-]{22})$/)
  if (m) return { id: m[1] }
  m = s.match(/youtube\.com\/(@[\w.\-%]+)/i) || s.match(/^(@[\w.\-%]+)$/)
  if (m) return { kullaniciAdi: decodeURIComponent(m[1]) }
  return null
}

// Kanal ara. @ad / link ise 1 birim, serbest metinse 100 birim.
export async function kanalAra(anahtar, yazi) {
  const d = dogrudanKanal(yazi)
  if (d?.id) return kanallariGetir(anahtar, [d.id])
  if (d?.kullaniciAdi) {
    const veri = await istek(anahtar, 'channels', { part: KANAL_PARCALARI, forHandle: d.kullaniciAdi })
    return (veri.items || []).map(kanalOzeti)
  }
  const bulunan = await istek(anahtar, 'search', {
    part: 'snippet',
    type: 'channel',
    q: yazi.trim(),
    maxResults: 12,
    regionCode: 'TR',
    relevanceLanguage: 'tr',
  })
  const idler = (bulunan.items || []).map((i) => i.id?.channelId || i.snippet?.channelId).filter(Boolean)
  const ayrinti = await kanallariGetir(anahtar, idler)
  // Arama sırasını koru
  return idler.map((id) => ayrinti.find((k) => k.id === id)).filter(Boolean)
}

// ISO 8601 süre → "1:02:03"
export function sureYaz(iso = '') {
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return ''
  const sa = Number(m[1] || 0) * 24 + Number(m[2] || 0)
  const dk = Number(m[3] || 0)
  const sn = Number(m[4] || 0)
  const iki = (n) => String(n).padStart(2, '0')
  return sa ? `${sa}:${iki(dk)}:${iki(sn)}` : `${dk}:${iki(sn)}`
}

const saniye = (iso = '') => {
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  return m ? ((Number(m[1] || 0) * 24 + Number(m[2] || 0)) * 60 + Number(m[3] || 0)) * 60 + Number(m[4] || 0) : 0
}

function videoOzeti(v) {
  const canli = v.liveStreamingDetails
  // liveBroadcastContent: live | upcoming | none
  const durum = v.snippet?.liveBroadcastContent === 'live' ? 'canli' : v.snippet?.liveBroadcastContent === 'upcoming' ? 'yaklasan' : canli ? 'yayin' : 'video'
  return {
    id: v.id,
    baslik: v.snippet?.title || '',
    aciklama: v.snippet?.description || '',
    kanalId: v.snippet?.channelId,
    kanalAdi: v.snippet?.channelTitle || '',
    resim: (v.snippet?.thumbnails?.maxres || v.snippet?.thumbnails?.standard || v.snippet?.thumbnails?.high || v.snippet?.thumbnails?.medium || {}).url || '',
    tarih: canli?.actualStartTime || canli?.scheduledStartTime || v.snippet?.publishedAt,
    sure: sureYaz(v.contentDetails?.duration),
    kisa: durum === 'video' && saniye(v.contentDetails?.duration) > 0 && saniye(v.contentDetails?.duration) <= 180,
    izlenme: Number(v.statistics?.viewCount ?? NaN),
    izleyen: Number(canli?.concurrentViewers ?? NaN),
    durum,
  }
}

// Bir kanalın son yüklemeleri (videolar + canlı yayınlar). 2 birim.
export async function kanalYayinlari(anahtar, kanal, { sayfa = '', adet = 24 } = {}) {
  const liste = await istek(anahtar, 'playlistItems', {
    part: 'contentDetails',
    playlistId: kanal.yuklemeler || `UU${kanal.id.slice(2)}`,
    maxResults: adet,
    ...(sayfa ? { pageToken: sayfa } : {}),
  })
  const idler = (liste.items || []).map((i) => i.contentDetails?.videoId).filter(Boolean)
  if (!idler.length) return { videolar: [], sonraki: '' }
  const veri = await istek(anahtar, 'videos', {
    part: 'snippet,contentDetails,liveStreamingDetails,statistics',
    id: idler.join(','),
    maxResults: 50,
  })
  const videolar = idler.map((id) => (veri.items || []).find((v) => v.id === id)).filter(Boolean).map(videoOzeti)
  return { videolar, sonraki: liste.nextPageToken || '' }
}

// Eklenen tüm kanalların son yayınlarını tek akışta birleştirir (kanal başına 2 birim)
export async function akisGetir(anahtar, kanallar, adet = 8) {
  const sonuclar = await Promise.allSettled(kanallar.map((k) => kanalYayinlari(anahtar, k, { adet })))
  const hatalar = sonuclar.filter((s) => s.status === 'rejected').map((s) => s.reason)
  const videolar = sonuclar.flatMap((s) => (s.status === 'fulfilled' ? s.value.videolar : []))
  // Canlı olanlar en üstte, sonra yeniden eskiye
  videolar.sort((a, b) => (b.durum === 'canli') - (a.durum === 'canli') || new Date(b.tarih) - new Date(a.tarih))
  if (!videolar.length && hatalar.length) throw hatalar[0]
  return videolar
}

// 1234567 → "1,2 Mn"
export const sayiYaz = (n) =>
  Number.isFinite(n) ? new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : ''

// "3 saat önce"
export function neZaman(tarih) {
  if (!tarih) return ''
  const fark = (new Date(tarih).getTime() - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' })
  const birimler = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [birim, s] of birimler) if (Math.abs(fark) >= s) return rtf.format(Math.round(fark / s), birim)
  return 'az önce'
}

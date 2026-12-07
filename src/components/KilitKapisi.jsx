import { useEffect, useState } from 'react'
import { Lock, ArrowRight } from 'lucide-react'
import { kilidiAc, kayitliKilit } from '../lib/kilit'
import { kilitGecerli, yayindakiZarf } from '../lib/kayitlar'
import Yukleniyor from './Yukleniyor'

// Sitenin tamamını kapatır. Şifre doğruysa cihaz hatırlanır.
export default function KilitKapisi({ children }) {
  const [durum, setDurum] = useState('kontrol')
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')
  const [bekliyor, setBekliyor] = useState(false)

  useEffect(() => {
    kayitliKilit()
      .then((k) => (k ? kilitGecerli() : false))
      .then((ok) => setDurum(ok ? 'acik' : 'kilitli'))
  }, [])

  const gonder = async (e) => {
    e.preventDefault()
    if (!sifre) return
    setBekliyor(true)
    setHata('')
    try {
      const ok = await kilidiAc(sifre, await yayindakiZarf())
      if (ok) setDurum('acik')
      else setHata('Şifre yanlış.')
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekliyor(false)
    }
  }

  if (durum === 'kontrol') return <Yukleniyor tamEkran />
  if (durum === 'acik') return children

  return (
    <div className="flex min-h-svh items-center justify-center bg-gece p-5">
      <form onSubmit={gonder} className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mum text-white shadow-sm">
            <Lock size={20} />
          </div>
          <div>
            <p className="font-baslik text-lg font-semibold tracking-tight">Unutulmasınlar</p>
            <p className="text-sm text-soluk">Özel arşiv</p>
          </div>
        </div>
        <div className="rounded-2xl border border-cizgi bg-kart p-6 shadow-sm">
          <label className="text-sm font-medium" htmlFor="sifre">
            Şifre
          </label>
          <input
            id="sifre"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={sifre}
            onChange={(e) => {
              setSifre(e.target.value)
              setHata('')
            }}
            className="alan mt-2"
          />
          {hata && <p className="mt-2 text-sm text-mum">{hata}</p>}
          <button
            type="submit"
            disabled={bekliyor || !sifre}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-kagit py-3 text-sm font-semibold text-gece transition hover:opacity-90 disabled:opacity-40"
          >
            {bekliyor ? 'Açılıyor…' : 'Aç'} {!bekliyor && <ArrowRight size={16} />}
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-soluk">Bu cihaz hatırlanır.</p>
      </form>
    </div>
  )
}

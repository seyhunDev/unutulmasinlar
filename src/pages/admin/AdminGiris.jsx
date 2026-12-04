import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Lock, ArrowRight } from 'lucide-react'
import { girisYap, yerelOturum } from '../../lib/yetki'

export default function AdminGiris() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')
  const [bekliyor, setBekliyor] = useState(false)

  // Bu cihaz zaten tanınıyorsa doğrudan panele geç (panel sürümü ayrıca kontrol eder)
  useEffect(() => {
    if (yerelOturum() && !params.get('neden')) navigate('/admin', { replace: true })
  }, [navigate, params])

  const gonder = async (e) => {
    e.preventDefault()
    if (!sifre) return
    setBekliyor(true)
    setHata('')
    try {
      const ok = await girisYap(sifre)
      if (ok) navigate('/admin', { replace: true })
      else setHata('Şifre yanlış.')
    } catch (err) {
      console.error(err)
      setHata('Bağlantı hatası. Firebase ayarlarını kontrol edin.')
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-5">
      <form onSubmit={gonder} className="w-full max-w-sm rounded-2xl border border-cizgi bg-kart p-7 sm:p-8">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gece text-mum">
          <Lock size={22} />
        </div>
        <h1 className="font-baslik text-2xl">Yönetim girişi</h1>
        <p className="mt-1 text-sm text-soluk">Unutulmasınlar</p>

        {params.get('neden') === 'degisti' && (
          <p className="mt-5 rounded-lg border border-mum/30 bg-mum/10 px-3 py-2 text-sm text-mum">
            Şifre değiştirildi ya da oturumlar kapatıldı. Lütfen tekrar giriş yapın.
          </p>
        )}

        <input
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          autoFocus
          value={sifre}
          onChange={(e) => {
            setSifre(e.target.value)
            setHata('')
          }}
          placeholder="Şifre"
          className="alan mt-6"
        />
        {hata && <p className="mt-2 text-sm text-red-400">{hata}</p>}

        <button
          type="submit"
          disabled={bekliyor || !sifre}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-mum py-3 font-semibold text-gece transition hover:bg-mum-koyu disabled:opacity-50"
        >
          {bekliyor ? 'Kontrol ediliyor…' : 'Giriş yap'} {!bekliyor && <ArrowRight size={18} />}
        </button>
      </form>
    </div>
  )
}

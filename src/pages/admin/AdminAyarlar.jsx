import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sifreDegistir, tumOturumlariKapat } from '../../lib/yetki'
import AdminUst from '../../components/AdminUst'

export default function AdminAyarlar() {
  const navigate = useNavigate()
  const [eski, setEski] = useState('')
  const [yeni, setYeni] = useState('')
  const [tekrar, setTekrar] = useState('')
  const [mesaj, setMesaj] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  const degistir = async (e) => {
    e.preventDefault()
    setMesaj(null)
    if (yeni.length < 6) return setMesaj({ hata: true, yazi: 'Yeni şifre en az 6 karakter olmalı.' })
    if (yeni !== tekrar) return setMesaj({ hata: true, yazi: 'Yeni şifreler aynı değil.' })
    setBekliyor(true)
    try {
      await sifreDegistir(eski, yeni)
      setEski('')
      setYeni('')
      setTekrar('')
      setMesaj({ yazi: 'Şifre değişti.' })
    } catch (err) {
      setMesaj({ hata: true, yazi: err.message })
    } finally {
      setBekliyor(false)
    }
  }

  const hepsiniKapat = async () => {
    if (!window.confirm('Tüm oturumlar kapatılsın mı?')) return
    await tumOturumlariKapat()
    navigate('/admin/giris?neden=degisti', { replace: true })
  }

  return (
    <div className="min-h-svh">
      <AdminUst />
      <main className="mx-auto flex max-w-md flex-col gap-8 px-4 py-6">
        <section>
          <h1 className="font-baslik text-2xl">Şifreyi değiştir</h1>
          <p className="mt-1 text-sm text-soluk">Şimdilik şifre bu cihazda tutulur; değişince bu tarayıcının diğer sekmeleri çıkış yapar. Firebase'e geçince tüm cihazlarda geçerli olacak.</p>
          <form onSubmit={degistir} className="mt-5 flex flex-col gap-3">
            <input
              type="password"
              placeholder="Mevcut şifre"
              autoComplete="current-password"
              value={eski}
              onChange={(e) => setEski(e.target.value)}
              className="alan"
            />
            <input
              type="password"
              placeholder="Yeni şifre"
              autoComplete="new-password"
              value={yeni}
              onChange={(e) => setYeni(e.target.value)}
              className="alan"
            />
            <input
              type="password"
              placeholder="Yeni şifre (tekrar)"
              autoComplete="new-password"
              value={tekrar}
              onChange={(e) => setTekrar(e.target.value)}
              className="alan"
            />
            {mesaj && <p className={`text-sm ${mesaj.hata ? 'text-red-400' : 'text-emerald-400'}`}>{mesaj.yazi}</p>}
            <button
              type="submit"
              disabled={bekliyor || !eski || !yeni}
              className="mt-1 rounded-xl bg-mum py-3 font-semibold text-gece hover:bg-mum-koyu disabled:opacity-50"
            >
              {bekliyor ? 'Kaydediliyor…' : 'Şifreyi değiştir'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-cizgi p-5">
          <h2 className="font-medium">Tüm oturumları kapat</h2>
          <p className="mt-1 text-sm text-soluk">Şifreyi değiştirmeden bu tarayıcıdaki tüm admin oturumlarını kapatır.</p>
          <button
            onClick={hepsiniKapat}
            className="mt-4 rounded-xl border border-cizgi px-4 py-2.5 text-sm hover:border-red-400 hover:text-red-400"
          >
            Tüm oturumları kapat
          </button>
        </section>
      </main>
    </div>
  )
}

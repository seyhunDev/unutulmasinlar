import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sifreyiDegistir } from '../../lib/kayitlar'
import AdminUst from '../../components/AdminUst'

export default function AdminAyarlar() {
  const [yeni, setYeni] = useState('')
  const [tekrar, setTekrar] = useState('')
  const [mesaj, setMesaj] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  const degistir = async (e) => {
    e.preventDefault()
    setMesaj(null)
    if (yeni.length < 10) return setMesaj({ hata: true, yazi: 'Şifre en az 10 karakter olmalı.' })
    if (yeni !== tekrar) return setMesaj({ hata: true, yazi: 'Şifreler aynı değil.' })
    setBekliyor(true)
    try {
      await sifreyiDegistir(yeni)
      setYeni('')
      setTekrar('')
      setMesaj({ yazi: 'Şifre bu cihazda değişti.' })
    } catch (err) {
      setMesaj({ hata: true, yazi: err.message })
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <div className="min-h-svh bg-gece">
      <AdminUst />
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="font-baslik text-2xl font-semibold tracking-tight">Şifreyi değiştir</h1>
        <p className="mt-2 text-sm leading-relaxed text-soluk">
          Kayıtlar yeni şifreyle kilitlenir. Yeni şifrenin yayına geçmesi için sonra{' '}
          <Link to="/admin" className="text-kagit underline">
            Yönetim
          </Link>{' '}
          sayfasından <b>kayitlar.json indir</b> deyip dosyayı GitHub'a yükle. O zamana kadar diğer cihazlar eski
          şifreyle açar.
        </p>
        <form onSubmit={degistir} className="mt-6 flex flex-col gap-3 rounded-2xl border border-cizgi bg-kart p-5">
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
          {mesaj && <p className={`text-sm ${mesaj.hata ? 'text-mum' : 'text-emerald-600'}`}>{mesaj.yazi}</p>}
          <button
            type="submit"
            disabled={bekliyor || !yeni}
            className="mt-1 rounded-xl bg-kagit py-3 text-sm font-semibold text-gece hover:opacity-90 disabled:opacity-40"
          >
            {bekliyor ? 'Kaydediliyor…' : 'Şifreyi değiştir'}
          </button>
        </form>
      </main>
    </div>
  )
}

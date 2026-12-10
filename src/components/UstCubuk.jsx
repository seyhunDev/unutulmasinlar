import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LayoutGrid, Settings2, LogOut, Newspaper, MonitorPlay } from 'lucide-react'
import { kilitle } from '../lib/kilit'
import { gelismeleriGetir, yoksayilanlar } from '../lib/gelismeler'

// Tüm sayfalarda üstte duran çubuk
export default function UstCubuk() {
  const [yeniSayisi, setYeniSayisi] = useState(0)
  useEffect(() => {
    let iptal = false
    gelismeleriGetir().then(({ adaylar }) => {
      const y = yoksayilanlar()
      if (!iptal) setYeniSayisi(adaylar.filter((a) => !y.has(a.id)).length)
    })
    return () => {
      iptal = true
    }
  }, [])
  const kilitleVeCik = () => {
    if (!window.confirm('Bu cihaz kilitlensin mi? Tekrar açmak için şifre gerekir.')) return
    kilitle()
    window.location.reload()
  }
  const sekme = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-kagit/[0.06] text-kagit' : 'text-soluk hover:text-kagit'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-cizgi bg-gece/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mum text-[13px] font-bold text-white">
            U
          </span>
          <span className="font-baslik text-[15px] font-semibold tracking-tight">Unutulmasınlar</span>
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={sekme}>
            <LayoutGrid size={16} /> <span className="hidden sm:inline">Arşiv</span>
          </NavLink>
          <NavLink to="/gelismeler" className={sekme}>
            <Newspaper size={16} /> <span className="hidden sm:inline">Gelişmeler</span>
            {yeniSayisi > 0 && (
              <span className="rounded-full bg-mum px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {yeniSayisi > 99 ? '99+' : yeniSayisi}
              </span>
            )}
          </NavLink>
          <NavLink to="/kanallar" className={sekme}>
            <MonitorPlay size={16} /> <span className="hidden sm:inline">Kanallar</span>
          </NavLink>
          <NavLink to="/admin" end className={sekme}>
            <Settings2 size={16} /> <span className="hidden sm:inline">Yönetim</span>
          </NavLink>
          <button onClick={kilitleVeCik} className="ml-1 rounded-lg p-2 text-soluk hover:text-kagit" title="Kilitle">
            <LogOut size={16} />
          </button>
        </nav>
      </div>
    </header>
  )
}

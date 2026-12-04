import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Settings, Eye } from 'lucide-react'
import { cikisYap } from '../lib/yetki'

export default function AdminUst() {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-20 border-b border-cizgi bg-gece/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/admin" className="font-baslik text-lg">
          Unutulmasınlar <span className="text-sm text-mum">· Yönetim</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link to="/" className="rounded-lg p-2 text-soluk hover:bg-kart hover:text-kagit" title="Siteyi gör">
            <Eye size={20} />
          </Link>
          <Link to="/admin/ayarlar" className="rounded-lg p-2 text-soluk hover:bg-kart hover:text-kagit" title="Ayarlar">
            <Settings size={20} />
          </Link>
          <button
            onClick={() => {
              cikisYap()
              navigate('/admin/giris')
            }}
            className="rounded-lg p-2 text-soluk hover:bg-kart hover:text-kagit"
            title="Çıkış yap"
          >
            <LogOut size={20} />
          </button>
        </nav>
      </div>
    </header>
  )
}

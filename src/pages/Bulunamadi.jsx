import { Link } from 'react-router-dom'

export default function Bulunamadi() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-baslik text-4xl">404</h1>
      <p className="text-soluk">Aradığın sayfa bulunamadı.</p>
      <Link to="/" className="text-mum hover:underline">
        Ana sayfaya dön
      </Link>
    </div>
  )
}

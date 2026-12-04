import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { firebaseHazir } from './firebase'
import AdminRoute from './components/AdminRoute'
import Yukleniyor from './components/Yukleniyor'
import KurulumGerekli from './components/KurulumGerekli'
import Liste from './pages/Liste'

const KayitDetay = lazy(() => import('./pages/KayitDetay'))
const Bulunamadi = lazy(() => import('./pages/Bulunamadi'))

// Admin sayfaları ayrı parçada: ziyaretçiler bunları hiç indirmez
const AdminGiris = lazy(() => import('./pages/admin/AdminGiris'))
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'))
const KayitForm = lazy(() => import('./pages/admin/KayitForm'))
const AdminAyarlar = lazy(() => import('./pages/admin/AdminAyarlar'))

export default function App() {
  if (!firebaseHazir) return <KurulumGerekli />

  const korumali = (sayfa) => <AdminRoute>{sayfa}</AdminRoute>

  return (
    <BrowserRouter>
      <Suspense fallback={<Yukleniyor tamEkran />}>
        <Routes>
          <Route path="/" element={<Liste />} />
          <Route path="/k/:id" element={<KayitDetay />} />

          <Route path="/admin/giris" element={<AdminGiris />} />
          <Route path="/admin" element={korumali(<AdminPanel />)} />
          <Route path="/admin/yeni" element={korumali(<KayitForm />)} />
          <Route path="/admin/duzenle/:id" element={korumali(<KayitForm />)} />
          <Route path="/admin/ayarlar" element={korumali(<AdminAyarlar />)} />

          <Route path="*" element={<Bulunamadi />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

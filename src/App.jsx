import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import KilitKapisi from './components/KilitKapisi'
import Yukleniyor from './components/Yukleniyor'
import Liste from './pages/Liste'

const KayitDetay = lazy(() => import('./pages/KayitDetay'))
const Bulunamadi = lazy(() => import('./pages/Bulunamadi'))
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'))
const KayitForm = lazy(() => import('./pages/admin/KayitForm'))
const Gelismeler = lazy(() => import('./pages/Gelismeler'))
const Kanallar = lazy(() => import('./pages/Kanallar'))
const AdminAyarlar = lazy(() => import('./pages/admin/AdminAyarlar'))

// Sitenin tamamı şifreli: şifreyi bilen hem görür hem yönetir
export default function App() {
  return (
    <KilitKapisi>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Suspense fallback={<Yukleniyor tamEkran />}>
          <Routes>
            <Route path="/" element={<Liste />} />
            <Route path="/k/:id" element={<KayitDetay />} />
            <Route path="/gelismeler" element={<Gelismeler />} />
            <Route path="/kanallar" element={<Kanallar />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/admin/yeni" element={<KayitForm />} />
            <Route path="/admin/duzenle/:id" element={<KayitForm />} />
            <Route path="/admin/ayarlar" element={<AdminAyarlar />} />
            <Route path="*" element={<Bulunamadi />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </KilitKapisi>
  )
}

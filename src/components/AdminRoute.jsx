import { useEffect, useState } from 'react'
import { oturumGecerli } from '../lib/yetki'
import Yukleniyor from './Yukleniyor'
import Bulunamadi from '../pages/Bulunamadi'

// Admin sayfalarını korur. Cihaz tanınmıyorsa sayfa hiç yokmuş gibi "bulunamadı" gösterir.
export default function AdminRoute({ children }) {
  const [durum, setDurum] = useState('kontrol')

  useEffect(() => {
    let iptal = false
    oturumGecerli().then((ok) => !iptal && setDurum(ok ? 'tamam' : 'yok'))
    return () => {
      iptal = true
    }
  }, [])

  if (durum === 'kontrol') return <Yukleniyor tamEkran />
  if (durum === 'yok') return <Bulunamadi />
  return children
}

import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { cikisYap, oturumuDinle, yerelOturum } from '../lib/yetki'
import Yukleniyor from './Yukleniyor'

// Admin sayfalarını korur. Firestore'daki şifre sürümünü canlı dinler:
// şifre değişirse ya da oturumlar kapatılırsa bu cihaz anında çıkış yapar.
export default function AdminRoute({ children }) {
  const [yerelVar] = useState(() => Boolean(yerelOturum()))
  const [durum, setDurum] = useState(yerelVar ? 'kontrol' : 'yok')

  useEffect(() => {
    if (!yerelVar) return
    return oturumuDinle((gecerli) => {
      if (gecerli) {
        setDurum('tamam')
      } else {
        cikisYap()
        setDurum('atildi')
      }
    })
  }, [yerelVar])

  if (durum === 'yok') return <Navigate to="/admin/giris" replace />
  if (durum === 'atildi') return <Navigate to="/admin/giris?neden=degisti" replace />
  if (durum === 'kontrol') return <Yukleniyor tamEkran />
  return children
}

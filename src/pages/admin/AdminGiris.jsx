import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { girisYap } from '../../lib/yetki'
import Yukleniyor from '../../components/Yukleniyor'
import Bulunamadi from '../Bulunamadi'

// Gizli link: /giris#<anahtar>. Anahtar doğruysa cihaz hatırlanır ve panele geçilir.
export default function AdminGiris() {
  const navigate = useNavigate()
  const [yanlis, setYanlis] = useState(false)

  useEffect(() => {
    const anahtar = decodeURIComponent(window.location.hash.slice(1))
    // Anahtar adres çubuğunda ve geçmişte kalmasın
    window.history.replaceState(null, '', window.location.pathname)
    girisYap(anahtar).then((ok) => (ok ? navigate('/admin', { replace: true }) : setYanlis(true)))
  }, [navigate])

  return yanlis ? <Bulunamadi /> : <Yukleniyor tamEkran />
}

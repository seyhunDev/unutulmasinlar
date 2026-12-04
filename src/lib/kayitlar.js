// "kayitlar" koleksiyonu için okuma / yazma işlemleri
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

const KOLEKSIYON = 'kayitlar'

// Tüm kayıtları canlı dinler (yeniden eskiye). Geri dönüş: dinlemeyi bırakan fonksiyon
export function kayitlariDinle(geriCagir, hataCagir) {
  const q = query(collection(db, KOLEKSIYON), orderBy('olusturma', 'desc'))
  return onSnapshot(
    q,
    (snap) => geriCagir(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (hata) => hataCagir?.(hata),
  )
}

export async function kayitGetir(id) {
  const snap = await getDoc(doc(db, KOLEKSIYON, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

function temizle(veri) {
  return {
    baslik: (veri.baslik || '').trim(),
    kisiAdi: (veri.kisiAdi || '').trim(),
    tarih: veri.tarih || '',
    haberLinki: (veri.haberLinki || '').trim(),
    aciklama: (veri.aciklama || '').trim(),
    fotograf: veri.fotograf || '',
    yuz: veri.yuz || '',
    yayinda: veri.yayinda !== false,
  }
}

export function kayitEkle(veri) {
  return addDoc(collection(db, KOLEKSIYON), {
    ...temizle(veri),
    olusturma: serverTimestamp(),
    guncelleme: serverTimestamp(),
  })
}

export function kayitGuncelle(id, veri) {
  return updateDoc(doc(db, KOLEKSIYON, id), { ...temizle(veri), guncelleme: serverTimestamp() })
}

export function yayinDurumuDegistir(id, yayinda) {
  return updateDoc(doc(db, KOLEKSIYON, id), { yayinda, guncelleme: serverTimestamp() })
}

export function kayitSil(id) {
  return deleteDoc(doc(db, KOLEKSIYON, id))
}

// "2025-03-14" → "14 Mart 2025"
export function tarihYaz(tarih) {
  if (!tarih) return ''
  const d = new Date(`${tarih}T12:00:00`)
  if (Number.isNaN(d.getTime())) return tarih
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// Linkten sadece site adını çıkarır: "https://www.bbc.com/..." → "bbc.com"
export function siteAdi(link) {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

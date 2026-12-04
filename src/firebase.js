// Firebase bağlantısı. Değerler .env dosyasından (yerelde) ya da
// Netlify ortam değişkenlerinden (canlıda) gelir. Bkz. .env.example
import { initializeApp } from 'firebase/app'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Ayarlar girilmemişse uygulama çökmek yerine kurulum ekranı gösterir
export const firebaseHazir = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

const app = firebaseHazir ? initializeApp(firebaseConfig) : null
export const db = app ? getFirestore(app) : null

// Yerel test için: .env içinde VITE_FIREBASE_EMULATOR=true ise Firestore emülatörüne bağlanır
if (db && import.meta.env.VITE_FIREBASE_EMULATOR === 'true') {
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

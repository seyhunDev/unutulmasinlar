// Kategoriler kişinin neyle anıldığına göredir (geldiği partiye göre değil).
// Kayıtta `kategori` alanı yoksa görev bilgisinden tahmin edilir; böylece eski kayıtlar
// yeniden şifrelenmeden de doğru kategoride görünür.

export const KATEGORILER = [
  {
    ad: 'Parti değiştiren başkanlar',
    kisa: 'Başkan',
    aciklama: 'Seçildiği partiden ayrılıp AK Parti’ye geçen belediye başkanları ve başkanvekilleri.',
  },
  {
    ad: 'Parti değiştiren meclis üyeleri',
    kisa: 'Meclis üyesi',
    aciklama: 'Seçildiği partiden ayrılıp AK Parti’ye geçen belediye meclis üyeleri.',
  },
  {
    ad: 'İktidara yakın gazetelerin yazarları',
    kisa: 'Yazar',
    aciklama:
      'Bağımsız kaynaklarda hükümete yakın diye anılan gazetelerde köşe yazarlığı yapanlar. Her kayıtta yazar sayfası ve kaynak var.',
  },
  { ad: 'Diğer', kisa: 'Diğer', aciklama: '' },
]

export const KATEGORI_ADLARI = KATEGORILER.map((k) => k.ad)

export function kategoriBul(kayit) {
  if (kayit?.kategori && KATEGORI_ADLARI.includes(kayit.kategori)) return kayit.kategori
  const gorev = (kayit?.gorev || '').toLocaleLowerCase('tr-TR')
  if (gorev.includes('meclis')) return 'Parti değiştiren meclis üyeleri'
  if (gorev.includes('başkan')) return 'Parti değiştiren başkanlar'
  if (gorev.includes('yazar') || kayit?.yayinOrgani) return 'İktidara yakın gazetelerin yazarları'
  return 'Diğer'
}

export const kategoriBilgisi = (ad) => KATEGORILER.find((k) => k.ad === ad) || KATEGORILER.at(-1)

// data.js - OSCreate v2.0 - Çekirdek Veriler
const DATA = {
  features: [
    { id: 'tasarim', name: 'Tasarım', desc: 'Arayüz estetiği ve görsel kalite' },
    { id: 'animasyon', name: 'Animasyon', desc: 'Geçiş akıcılığı ve hareketler' },
    { id: 'magaza', name: 'Uygulama Mağazası', desc: 'Ekosistem ve uygulama çeşitliliği' },
    { id: 'ozerklik', name: 'Özerklik', desc: 'Sistem bağımsızlığı ve özgürlük seviyesi' },
    { id: 'fonksiyonel', name: 'Fonksiyonel', desc: 'Ekstra araçlar ve özelleştirme' },
    { id: 'cokdilli', name: 'Çokdilli', desc: 'Global dil desteği' },
    { id: 'optimizasyon', name: 'Optimizasyon', desc: 'RAM ve batarya verimliliği' },
    { id: 'guvenlik', name: 'Güvenlik', desc: 'Şifreleme ve çekirdek koruması' },
    { id: 'kullanilabilirlik', name: 'Kullanılabilirlik', desc: 'Arayüz kolaylığı ve erişilebilirlik' },
    { id: 'hiz', name: 'Çalışma Hızı', desc: 'Tepki süresi ve performans' },
    { id: 'asistan', name: 'Sesli Asistan', desc: 'Akıllı komut ve otomasyon' }
  ],
  kernels: [
    { id: 'monolitik', name: 'Monolitik', bonus: { stability: 8, security: 6, speed: -2 } },
    { id: 'hibrit', name: 'Hibrit', bonus: { stability: 4, speed: 6, modularity: 2 } },
    { id: 'mikro', name: 'Mikroçekirdek', bonus: { autonomy: 8, modularity: 7, stability: -3 } }
  ],
  rootModes: [
    { id: 'closed', name: 'Kapalı Sistem', desc: 'Yüksek güvenlik, düşük mod topluluğu', security: 22, community: -12, stability: 12, autonomy: -8 },
    { id: 'rootless', name: 'Geliştirici İzni (Rootless)', desc: 'Dengeli, tweak desteği', security: 4, community: 12, stability: 2, autonomy: 6 },
    { id: 'rootful', name: 'Tam Root / Jailbreak', desc: 'Maksimum özgürlük, yüksek risk', security: -18, community: 28, stability: -14, autonomy: 15 }
  ],
  starting: {
    budget: 2500000,
    users: 18000,
    reputation: 42,
    stability: 78,
    marketShare: 8
  },
  saveVersion: 2
};

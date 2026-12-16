// data.js - OSCreate v1.0 - Başlangıç Değerleri, Özellikler ve Olaylar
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
    { id: 'monolitik', name: 'Monolitik', bonus: { stability: 5, security: 3 } },
    { id: 'hibrit', name: 'Hibrit', bonus: { stability: 3, speed: 3 } },
    { id: 'mikro', name: 'Mikroçekirdek', bonus: { autonomy: 5, modularity: 4 } }
  ],
  devices: [
    { id: 'telefon', name: 'Akıllı Telefon', userMult: 1.5 },
    { id: 'tablet', name: 'Tablet', userMult: 1.0 },
    { id: 'masaustu', name: 'Masaüstü PC', userMult: 0.7 }
  ],
  rootModes: [
    { id: 'closed', name: 'Kapalı Sistem', desc: 'Yüksek güvenlik, düşük mod topluluğu', security: 20, community: -15, stability: 10 },
    { id: 'rootless', name: 'Geliştirici İzni (Rootless)', desc: 'Dengeli, tweak desteği', security: 5, community: 10, stability: 0 },
    { id: 'rootful', name: 'Tam Root / Jailbreak', desc: 'Maksimum özgürlük, yüksek risk', security: -20, community: 25, stability: -15 }
  ],
  events: [
    {
      id: 'zeroday',
      name: 'Sıfır Gün Güvenlik Açığı',
      condition: (g) => g.features.guvenlik < 60 || g.rootMode === 'rootful',
      options: [
        { text: 'Acil Güvenlik Yamaları Yayınla', effect: { budget: -150000, stability: 5, reputation: 3 } },
        { text: 'Sistemi Geçici Kilitle', effect: { users: -0.05, reputation: -5, security: 10 } },
        { text: 'Görmezden Gel', effect: { reputation: -15, users: -0.1, stability: -10 } }
      ]
    },
    {
      id: 'jailbreaktool',
      name: 'Topluluk Jailbreak Aracı Çıktı',
      condition: (g) => g.rootMode === 'closed',
      options: [
        { text: 'Açığı Resmi Olarak Kapat', effect: { reputation: 5, community: -10, security: 8 } },
        { text: 'Resmi Destek Ver', effect: { reputation: 8, community: 15, security: -5 } },
        { text: 'İzle ve Bekle', effect: { reputation: -3 } }
      ]
    },
    {
      id: 'bugreports',
      name: 'Yoğun Bug Raporları',
      condition: (g) => g.features.optimizasyon < 50 || g.features.hiz < 50,
      options: [
        { text: 'Hızlı Yama Yayınla', effect: { budget: -80000, stability: 8, reputation: 4 } },
        { text: 'Kullanıcıları Sakinleştir', effect: { reputation: -2, users: -0.03 } }
      ]
    },
    {
      id: 'positive',
      name: 'Olumlu Teknoloji İncelemesi',
      condition: (g) => true,
      options: [
        { text: 'Teşekkür Et ve Paylaş', effect: { reputation: 10, users: 0.08 } }
      ]
    },
    {
      id: 'bootloop',
      name: 'Kernel Panic / Bootloop Riski',
      condition: (g) => g.rootMode === 'rootful' && g.stability < 70,
      options: [
        { text: 'Acil Stabilite Yaması', effect: { budget: -200000, stability: 15, reputation: -5 } },
        { text: 'Kullanıcıları Uyar', effect: { users: -0.12, reputation: -10 } }
      ]
    }
  ],
  starting: {
    budget: 1500000,
    users: 25000,
    reputation: 45,
    stability: 75
  }
};

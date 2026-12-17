// events.js - OSCreate v2.0 - Dinamik Olay Sistemi
const Events = {
  list: [
    {
      id: 'zeroday',
      name: 'Sıfır Gün Güvenlik Açığı',
      condition: (g) => (g.features.guvenlik < 55) || g.rootMode === 'rootful' || (g._bonuses?.security || 0) < 5,
      options: [
        { text: 'Acil Güvenlik Yamaları Yayınla', effect: { budget: -180000, baseStability: 8, reputation: 4 } },
        { text: 'Sistemi Geçici Kilitle', effect: { users: -0.06, reputation: -6 } },
        { text: 'Görmezden Gel', effect: { reputation: -18, users: -0.12, baseStability: -12 } }
      ]
    },
    {
      id: 'jailbreaktool',
      name: 'Topluluk Jailbreak Aracı Çıktı',
      condition: (g) => g.rootMode === 'closed',
      options: [
        { text: 'Açığı Resmi Olarak Kapat', effect: { reputation: 6, baseStability: 4 } },
        { text: 'Resmi Destek Ver', effect: { reputation: 10, users: 0.05 } },
        { text: 'İzle ve Bekle', effect: { reputation: -4 } }
      ]
    },
    {
      id: 'bugreports',
      name: 'Yoğun Bug Raporları',
      condition: (g) => g.features.optimizasyon < 48 || g.features.hiz < 48 || g.stability < 55,
      options: [
        { text: 'Hızlı Yama Yayınla', effect: { budget: -95000, baseStability: 10, reputation: 5 } },
        { text: 'Kullanıcıları Sakinleştir', effect: { reputation: -3, users: -0.04 } }
      ]
    },
    {
      id: 'positive',
      name: 'Olumlu Teknoloji İncelemesi',
      condition: (g) => g.reputation > 50 && Math.random() > 0.4,
      options: [
        { text: 'Teşekkür Et ve Paylaş', effect: { reputation: 12, users: 0.09 } }
      ]
    },
    {
      id: 'bootloop',
      name: 'Kernel Panic / Bootloop Riski',
      condition: (g) => g.rootMode === 'rootful' && g.stability < 65,
      options: [
        { text: 'Acil Stabilite Yaması', effect: { budget: -220000, baseStability: 18, reputation: -4 } },
        { text: 'Kullanıcıları Uyar', effect: { users: -0.14, reputation: -12 } }
      ]
    },
    {
      id: 'supplycrisis',
      name: 'Donanım Tedarik Krizi',
      condition: (g) => g.designedDevices.length > 0 && Math.random() > 0.55,
      options: [
        { text: 'Alternatif Tedarikçi Bul', effect: { budget: -120000, reputation: 2 } },
        { text: 'Üretimi Yavaşlat', effect: { reputation: -5 } },
        { text: 'Fiyatları Yükselt', effect: { reputation: -8 } }
      ]
    },
    {
      id: 'viral',
      name: 'Viral Lansman',
      condition: (g) => g.features.tasarim > 70 && g.marketing > 3,
      options: [
        { text: 'Kampanyayı Genişlet', effect: { budget: -80000, users: 0.15, reputation: 8 } },
        { text: 'Doğal Bırak', effect: { users: 0.06, reputation: 4 } }
      ]
    },
    {
      id: 'batteryScandal',
      name: 'Batarya / Isınma Skandalı',
      condition: (g) => g.designedDevices.some(d => d.batteryLife < 40),
      options: [
        { text: 'Ücretsiz Değişim Programı', effect: { budget: -300000, reputation: 10 } },
        { text: 'Yazılımla Sınırla', effect: { reputation: -6, users: -0.08 } },
        { text: 'İnkar Et', effect: { reputation: -20, users: -0.15 } }
      ]
    },
    {
      id: 'appstore',
      name: 'Uygulama Mağazası Politikası Krizi',
      condition: (g) => g.features.magaza < 45 || g.rootMode === 'rootful',
      options: [
        { text: 'Politikayı Gevşet', effect: { reputation: 5, users: 0.04 } },
        { text: 'Sıkılaştır', effect: { reputation: -3, baseStability: 4 } }
      ]
    },
    {
      id: 'opensource',
      name: 'Açık Kaynak / Tweak Dalgası',
      condition: (g) => g.features.ozerklik > 65 && g.rootMode !== 'closed',
      options: [
        { text: 'Topluluğu Destekle', effect: { reputation: 9, users: 0.07 } },
        { text: 'Kontrol Et', effect: { reputation: -2, baseStability: 5 } }
      ]
    }
  ],

  tryTrigger(g) {
    const possible = this.list.filter(e => {
      try { return e.condition(g); } catch { return false; }
    });
    if (possible.length === 0) return;
    // %60 ihtimalle olay tetikle
    if (Math.random() > 0.6) return;
    const event = possible[Math.floor(Math.random() * possible.length)];
    g.lastEvent = event.id;
    UI.showEventModal(event);
  },

  applyChoice(eventId, optionIndex) {
    const event = this.list.find(e => e.id === eventId);
    if (!event || !event.options[optionIndex]) return;
    const eff = event.options[optionIndex].effect || {};
    const g = Engine.game;
    if (eff.budget) g.budget += eff.budget;
    if (eff.baseStability) g.baseStability = Engine.clamp(g.baseStability + eff.baseStability, 0, 100);
    if (eff.reputation) g.reputation = Engine.clamp(g.reputation + eff.reputation, 0, 100);
    if (eff.users) g.users = Math.max(500, Math.round(g.users * (1 + eff.users)));
    Engine.recalculateEffectiveStats();
    Engine.save();
    UI.updateStats();
    UI.notify('Karar uygulandı.');
  }
};

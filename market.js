// market.js - OSCreate v2.0 - Pazar, Rakipler ve Satış Simülasyonu
const Market = {
  strategies: [
    { id: 'premium', name: 'Kapalı & Güvenli Ekosistem', focus: 'security' },
    { id: 'value', name: 'Agresif Fiyat/Performans', focus: 'price' },
    { id: 'open', name: 'Mod & Özgürlük Odaklı', focus: 'autonomy' },
    { id: 'balanced', name: 'Dengeli Genel', focus: 'overall' }
  ],

  generateCompetitors() {
    return [
      { name: 'Aether Systems', strategy: 'premium', marketShare: 28, strength: 72 },
      { name: 'PixelForge', strategy: 'value', marketShare: 22, strength: 65 },
      { name: 'OpenNode', strategy: 'open', marketShare: 15, strength: 58 },
      { name: 'CoreTech', strategy: 'balanced', marketShare: 19, strength: 60 }
    ];
  },

  simulateRelease(g, featureAvg, devCost) {
    const appeal = featureAvg * 0.6 + (g.reputation || 40) * 0.4 + (g.marketing || 0) * 0.3;
    const root = DATA.rootModes.find(m => m.id === g.rootMode) || {};
    let growth = (appeal / 100) * 0.28 + (root.community || 0) / 180;
    growth += (g._bonuses?.autonomy || 0) * 0.002;

    // Cihaz satışları
    let totalSales = 0;
    let deviceRevenue = 0;
    Object.keys(g.inventory || {}).forEach(id => {
      const qty = g.inventory[id] || 0;
      if (qty <= 0) return;
      const dev = g.designedDevices.find(d => d.id === id);
      if (!dev) return;
      const sold = Math.min(qty, Math.round(qty * 0.35 * (dev.appeal / 80) * (1 + growth)));
      totalSales += sold;
      deviceRevenue += sold * (dev.price || dev.productionCost * 2);
      g.inventory[id] -= sold;
      dev.sold += sold;
    });

    // OS / ekosistem geliri
    const userGrowth = Math.round(g.users * growth);
    const newUsers = g.users + userGrowth;
    const ecosystemRevenue = Math.round(newUsers * 1.1 * (featureAvg / 100) * (1 + (g.features.magaza || 40) * 0.005));

    const totalRevenue = deviceRevenue + ecosystemRevenue;
    const repDelta = Math.round((featureAvg - 55) / 8 + (root.community || 0) / 6 + (totalSales > 0 ? 3 : 0));

    // Pazar payı
    let share = g.marketShare + (appeal - 55) * 0.12 + (totalSales / 5000);
    g.competitors.forEach(c => {
      c.marketShare = Math.max(5, c.marketShare - Math.random() * 1.5);
    });
    share = Engine.clamp(share, 2, 55);

    const reviewScore = Math.round((featureAvg / 10 + (g.stability / 20) + (g.reputation / 25)) * 10) / 10;
    let comment = 'Ortalama bir güncelleme.';
    if (reviewScore >= 8.5) comment = 'Mükemmel! Kullanıcılar ve eleştirmenler bayıldı.';
    else if (reviewScore >= 7) comment = 'Güçlü sürüm, olumlu tepkiler hakim.';
    else if (reviewScore < 5.5) comment = 'Hayal kırıklığı. Şikayetler arttı.';

    return {
      users: newUsers,
      revenue: totalRevenue,
      sales: totalSales,
      repDelta,
      marketShare: share,
      review: { score: Math.min(10, reviewScore).toFixed(1), comment }
    };
  },

  runMarketing(amount) {
    if (Engine.game.budget < amount) return { success: false, message: 'Yetersiz bütçe.' };
    Engine.game.budget -= amount;
    Engine.game.marketing = (Engine.game.marketing || 0) + Math.round(amount / 100000);
    Engine.save();
    return { success: true, message: `Pazarlama kampanyası başlatıldı. Etki: +${Math.round(amount / 100000)}` };
  }
};

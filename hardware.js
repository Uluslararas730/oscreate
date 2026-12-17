// hardware.js - OSCreate v2.0 - Donanım & Cihaz Stüdyosu
const Hardware = {
  categories: [
    { id: 'telefon', name: 'Akıllı Telefon', baseCost: 1800, appeal: 1.4, userMult: 1.6 },
    { id: 'tablet', name: 'Tablet', baseCost: 2400, appeal: 1.1, userMult: 1.0 },
    { id: 'laptop', name: 'Laptop', baseCost: 4200, appeal: 1.2, userMult: 0.9 },
    { id: 'masaustu', name: 'Masaüstü PC', baseCost: 3800, appeal: 0.9, userMult: 0.65 },
    { id: 'giyilebilir', name: 'Giyilebilir', baseCost: 900, appeal: 1.3, userMult: 0.7 }
  ],
  components: {
    cpu: [
      { id: 'cpu1', name: 'Giriş Seviye', cost: 120, perf: 40, heat: 30 },
      { id: 'cpu2', name: 'Orta Seviye', cost: 280, perf: 70, heat: 45 },
      { id: 'cpu3', name: 'Üst Seviye', cost: 520, perf: 95, heat: 65 }
    ],
    screen: [
      { id: 'scr1', name: 'HD', cost: 90, quality: 40 },
      { id: 'scr2', name: 'FHD+', cost: 180, quality: 70 },
      { id: 'scr3', name: '2K/OLED', cost: 340, quality: 95 }
    ],
    battery: [
      { id: 'bat1', name: 'Standart', cost: 60, life: 40 },
      { id: 'bat2', name: 'Yüksek Kapasite', cost: 140, life: 75 },
      { id: 'bat3', name: 'Premium', cost: 260, life: 95 }
    ],
    storage: [
      { id: 'st1', name: '64/128 GB', cost: 50, size: 40 },
      { id: 'st2', name: '256 GB', cost: 110, size: 70 },
      { id: 'st3', name: '512+ GB', cost: 220, size: 95 }
    ]
  },

  createDevice(name, categoryId, cpuId, screenId, batteryId, storageId) {
    const cat = this.categories.find(c => c.id === categoryId);
    const cpu = this.components.cpu.find(c => c.id === cpuId);
    const screen = this.components.screen.find(c => c.id === screenId);
    const battery = this.components.battery.find(c => c.id === batteryId);
    const storage = this.components.storage.find(c => c.id === storageId);
    if (!cat || !cpu || !screen || !battery || !storage) return null;

    const productionCost = Math.round(cat.baseCost + cpu.cost + screen.cost + battery.cost + storage.cost);
    const performance = Math.round((cpu.perf * 0.5 + screen.quality * 0.2 + storage.size * 0.15) * (1 + (Engine.game?._bonuses?.speed || 0) * 0.005));
    const batteryLife = Math.round(battery.life * (1 + (Engine.game?.features?.optimizasyon || 40) * 0.004) - cpu.heat * 0.15);
    const appeal = Math.round((screen.quality * 0.4 + performance * 0.3 + cat.appeal * 30) * (1 + (Engine.game?.features?.tasarim || 40) * 0.003));

    return {
      id: 'dev_' + Date.now(),
      name: name || (cat.name + ' Model'),
      category: categoryId,
      categoryName: cat.name,
      components: { cpu: cpu.name, screen: screen.name, battery: battery.name, storage: storage.name },
      productionCost,
      performance: Engine.clamp(performance, 20, 100),
      batteryLife: Engine.clamp(batteryLife, 15, 100),
      appeal: Engine.clamp(appeal, 20, 100),
      produced: 0,
      sold: 0,
      price: Math.round(productionCost * 2.2)
    };
  },

  produce(deviceId, quantity) {
    const g = Engine.game;
    const dev = g.designedDevices.find(d => d.id === deviceId);
    if (!dev) return { success: false, message: 'Cihaz bulunamadı.' };
    const totalCost = dev.productionCost * quantity;
    if (g.budget < totalCost) return { success: false, message: `Yetersiz bütçe! Gerekli: ₺${totalCost.toLocaleString('tr-TR')}` };
    g.budget -= totalCost;
    g.inventory[deviceId] = (g.inventory[deviceId] || 0) + quantity;
    dev.produced += quantity;
    Engine.save();
    return { success: true, message: `${quantity} adet üretildi. Maliyet: ₺${totalCost.toLocaleString('tr-TR')}` };
  }
};

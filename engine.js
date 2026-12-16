// engine.js - OSCreate v1.0 - Oyun Motoru
const Engine = {
  game: null,
  SAVE_KEY: 'oscreate_v1_save',

  init() {
    const saved = localStorage.getItem(this.SAVE_KEY);
    if (saved) {
      try {
        this.game = JSON.parse(saved);
        UI.showLoadButton(true);
      } catch (e) {
        console.error(e);
      }
    }
  },

  newGame(company, osName, kernel, device) {
    this.game = {
      company,
      osName,
      kernel,
      device,
      version: [1, 0, 0],
      budget: DATA.starting.budget,
      users: DATA.starting.users,
      reputation: DATA.starting.reputation,
      stability: DATA.starting.stability,
      rootMode: 'closed',
      features: {},
      turn: 1,
      lastEvent: null,
      terminalUnlocked: false,
      history: []
    };
    DATA.features.forEach(f => this.game.features[f.id] = 40);
    this.save();
    return this.game;
  },

  load() {
    const saved = localStorage.getItem(this.SAVE_KEY);
    if (saved) {
      this.game = JSON.parse(saved);
      return true;
    }
    return false;
  },

  save() {
    if (this.game) {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.game));
    }
  },

  getVersionString() {
    const v = this.game.version;
    return `${v[0]}.${v[1]}${v[2] ? '.' + v[2] : ''}`;
  },

  setFeatures(newFeatures) {
    Object.assign(this.game.features, newFeatures);
    this.save();
  },

  setRootMode(mode) {
    this.game.rootMode = mode;
    this.applyRootEffects();
    this.save();
  },

  applyRootEffects() {
    const mode = DATA.rootModes.find(m => m.id === this.game.rootMode);
    if (!mode) return;
    // Basit etki uygula (daha sonra dengeleyebiliriz)
    this.game.stability = Math.max(20, Math.min(100, this.game.stability + (mode.stability || 0)));
  },

  calculateDevCost() {
    const avg = Object.values(this.game.features).reduce((a, b) => a + b, 0) / 11;
    return Math.round(avg * 8000);
  },

  releaseUpdate(type) { // 'patch', 'minor', 'major'
    const cost = this.calculateDevCost();
    if (this.game.budget < cost) {
      return { success: false, message: 'Yeterli bütçe yok! Geliştirme maliyeti: ₺' + cost.toLocaleString() };
    }

    this.game.budget -= cost;

    // Sürüm artır
    if (type === 'patch') this.game.version[2] += 1;
    else if (type === 'minor') { this.game.version[1] += 1; this.game.version[2] = 0; }
    else if (type === 'major') { this.game.version[0] += 1; this.game.version[1] = 0; this.game.version[2] = 0; }

    // Puan hesaplama
    const avg = Object.values(this.game.features).reduce((a, b) => a + b, 0) / 11;
    const rootMod = DATA.rootModes.find(m => m.id === this.game.rootMode);
    const device = DATA.devices.find(d => d.id === this.game.device);

    let userGrowth = (avg / 100) * 0.25 * (device?.userMult || 1);
    if (rootMod) userGrowth += (rootMod.community || 0) / 200;

    this.game.users = Math.round(this.game.users * (1 + userGrowth));
    this.game.reputation = Math.max(0, Math.min(100, this.game.reputation + (avg - 50) / 10 + (rootMod?.community || 0) / 5));
    this.game.stability = Math.max(10, Math.min(100, this.game.stability + (this.game.features.optimizasyon - 50) / 20 + (rootMod?.stability || 0) / 2));

    // Gelir
    const revenue = Math.round(this.game.users * 0.8 * (avg / 100));
    this.game.budget += revenue;

    this.game.turn += 1;
    this.game.history.push({ version: this.getVersionString(), users: this.game.users, revenue, cost });

    // Rastgele olay
    this.triggerRandomEvent();

    this.save();
    return {
      success: true,
      version: this.getVersionString(),
      cost,
      revenue,
      review: this.generateReview(avg)
    };
  },

  generateReview(avg) {
    const score = Math.round((avg / 10) * 10) / 10; // 0-10
    let comment = 'Ortalama bir güncelleme.';
    if (score >= 8) comment = 'Mükemmel! Kullanıcılar bayıldı.';
    else if (score >= 6.5) comment = 'İyi bir sürüm, olumlu tepkiler var.';
    else if (score < 5) comment = 'Hayal kırıklığı. Birçok şikayet geldi.';
    return { score: score.toFixed(1), comment };
  },

  triggerRandomEvent() {
    const possible = DATA.events.filter(e => e.condition(this.game));
    if (possible.length === 0) return;
    const event = possible[Math.floor(Math.random() * possible.length)];
    this.game.lastEvent = event.id;
    UI.showEventModal(event);
  },

  applyEventChoice(eventId, optionIndex) {
    const event = DATA.events.find(e => e.id === eventId);
    if (!event || !event.options[optionIndex]) return;
    const effect = event.options[optionIndex].effect;
    if (effect.budget) this.game.budget += effect.budget;
    if (effect.stability) this.game.stability = Math.max(0, Math.min(100, this.game.stability + effect.stability));
    if (effect.reputation) this.game.reputation = Math.max(0, Math.min(100, this.game.reputation + effect.reputation));
    if (effect.users) this.game.users = Math.round(this.game.users * (1 + effect.users));
    this.save();
    UI.updateStats();
    UI.notify('Karar uygulandı.');
  },

  terminalCommand(cmd) {
    cmd = cmd.trim().toLowerCase();
    if (this.game.rootMode === 'closed') {
      return 'Erişim Reddedildi: Root Yetkisi Gerekli';
    }
    if (cmd === 'help') {
      return 'Komutlar: overclock, patch, status, clear';
    }
    if (cmd === 'overclock') {
      this.game.features.hiz = Math.min(100, this.game.features.hiz + 10);
      this.game.stability = Math.max(0, this.game.stability - 8);
      this.save();
      return 'Overclock uygulandı. Hız +10, Stabilite -8';
    }
    if (cmd === 'patch') {
      this.game.stability = Math.min(100, this.game.stability + 12);
      this.game.budget -= 50000;
      this.save();
      return 'Çekirdek yaması uygulandı. Stabilite +12, Bütçe -₺50.000';
    }
    if (cmd === 'status') {
      return `Stabilite: ${this.game.stability}% | Root: ${this.game.rootMode}`;
    }
    if (cmd === 'clear') return 'CLEAR';
    return 'Bilinmeyen komut. "help" yazın.';
  },

  reset() {
    localStorage.removeItem(this.SAVE_KEY);
    this.game = null;
  }
};

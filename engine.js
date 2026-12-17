// engine.js - OSCreate v2.0 - Ana Oyun Motoru
const Engine = {
  game: null,
  SAVE_KEY: 'oscreate_v2_save',

  init() {
    const saved = localStorage.getItem(this.SAVE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.game = this.migrate(parsed);
        UI.showLoadButton(true);
      } catch (e) {
        console.error('Save load error', e);
        localStorage.removeItem(this.SAVE_KEY);
      }
    }
  },

  migrate(old) {
    if (!old || typeof old !== 'object') return null;
    const g = {
      saveVersion: DATA.saveVersion,
      company: String(old.company || 'Yeni Şirket'),
      osName: String(old.osName || 'NovaOS'),
      kernel: old.kernel || 'hibrit',
      version: Array.isArray(old.version) ? old.version : [1, 0, 0],
      budget: this.safeNum(old.budget, DATA.starting.budget),
      users: this.safeNum(old.users, DATA.starting.users),
      reputation: this.clamp(this.safeNum(old.reputation, DATA.starting.reputation), 0, 100),
      stability: this.clamp(this.safeNum(old.stability, DATA.starting.stability), 0, 100),
      rootMode: old.rootMode || 'closed',
      features: {},
      turn: this.safeNum(old.turn, 1),
      history: Array.isArray(old.history) ? old.history : [],
      designedDevices: Array.isArray(old.designedDevices) ? old.designedDevices : [],
      inventory: old.inventory || {},
      marketing: this.safeNum(old.marketing, 0),
      marketShare: this.safeNum(old.marketShare, DATA.starting.marketShare),
      competitors: old.competitors || Market.generateCompetitors(),
      baseStability: this.safeNum(old.baseStability, DATA.starting.stability),
      lastRootMode: old.lastRootMode || old.rootMode || 'closed'
    };
    DATA.features.forEach(f => {
      g.features[f.id] = this.clamp(this.safeNum(old.features?.[f.id], 40), 0, 100);
    });
    this.recalculateEffectiveStats(g);
    return g;
  },

  safeNum(v, def) {
    const n = Number(v);
    return Number.isFinite(n) ? n : def;
  },

  clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  },

  newGame(company, osName, kernel) {
    this.game = {
      saveVersion: DATA.saveVersion,
      company: company || 'Yeni Şirket',
      osName: osName || 'NovaOS',
      kernel: kernel || 'hibrit',
      version: [1, 0, 0],
      budget: DATA.starting.budget,
      users: DATA.starting.users,
      reputation: DATA.starting.reputation,
      stability: DATA.starting.stability,
      baseStability: DATA.starting.stability,
      rootMode: 'closed',
      lastRootMode: 'closed',
      features: {},
      turn: 1,
      history: [],
      designedDevices: [],
      inventory: {},
      marketing: 0,
      marketShare: DATA.starting.marketShare,
      competitors: Market.generateCompetitors()
    };
    DATA.features.forEach(f => this.game.features[f.id] = 40);
    this.recalculateEffectiveStats(this.game);
    this.save();
    return this.game;
  },

  recalculateEffectiveStats(g = this.game) {
    if (!g) return;
    const kernel = DATA.kernels.find(k => k.id === g.kernel) || { bonus: {} };
    const root = DATA.rootModes.find(m => m.id === g.rootMode) || {};
    const featAvg = this.getFeatureAvg(g);

    // Çekirdek + root + özellik etkileri
    let stab = g.baseStability;
    stab += kernel.bonus.stability || 0;
    stab += root.stability || 0;
    stab += (g.features.optimizasyon - 50) * 0.15;
    stab += (g.features.guvenlik - 50) * 0.08;
    g.stability = this.clamp(stab, 5, 100);

    // Diğer bonuslar saklanır (hesaplamalarda kullanılır)
    g._bonuses = {
      security: (kernel.bonus.security || 0) + (root.security || 0) + (g.features.guvenlik - 50) * 0.2,
      speed: (kernel.bonus.speed || 0) + (g.features.hiz - 50) * 0.25,
      autonomy: (kernel.bonus.autonomy || 0) + (root.autonomy || 0) + (g.features.ozerklik - 50) * 0.2,
      modularity: (kernel.bonus.modularity || 0) + (g.features.fonksiyonel - 50) * 0.15
    };
  },

  getFeatureAvg(g = this.game) {
    if (!g || !g.features) return 40;
    const vals = Object.values(g.features);
    return vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
  },

  load() {
    const saved = localStorage.getItem(this.SAVE_KEY);
    if (!saved) return false;
    try {
      this.game = this.migrate(JSON.parse(saved));
      return !!this.game;
    } catch {
      return false;
    }
  },

  save() {
    if (this.game) {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.game));
    }
  },

  getVersionString() {
    const v = this.game?.version || [1, 0, 0];
    return `${v[0]}.${v[1]}${v[2] ? '.' + v[2] : ''}`;
  },

  setFeatures(newFeatures) {
    Object.keys(newFeatures).forEach(id => {
      this.game.features[id] = this.clamp(parseInt(newFeatures[id]) || 0, 0, 100);
    });
    this.recalculateEffectiveStats();
    this.save();
  },

  setRootMode(mode) {
    if (!DATA.rootModes.find(m => m.id === mode)) return;
    this.game.lastRootMode = this.game.rootMode;
    this.game.rootMode = mode;
    // Önceki mod etkisini temizle, yeni modu uygula
    this.recalculateEffectiveStats();
    this.save();
  },

  calculateDevCost() {
    const avg = this.getFeatureAvg();
    const mod = (this.game._bonuses?.modularity || 0) * 0.01;
    return Math.round(avg * 12000 * (1 - mod * 0.3));
  },

  releaseUpdate(type) {
    const cost = this.calculateDevCost();
    if (this.game.budget < cost) {
      return { success: false, message: `Yeterli bütçe yok! Maliyet: ₺${cost.toLocaleString('tr-TR')}` };
    }
    this.game.budget -= cost;

    if (type === 'patch') this.game.version[2] = (this.game.version[2] || 0) + 1;
    else if (type === 'minor') {
      this.game.version[1] = (this.game.version[1] || 0) + 1;
      this.game.version[2] = 0;
    } else if (type === 'major') {
      this.game.version[0] = (this.game.version[0] || 1) + 1;
      this.game.version[1] = 0;
      this.game.version[2] = 0;
    }

    const avg = this.getFeatureAvg();
    const result = Market.simulateRelease(this.game, avg, cost);
    this.game.users = Math.max(1000, result.users);
    this.game.budget += result.revenue;
    this.game.reputation = this.clamp(this.game.reputation + result.repDelta, 0, 100);
    this.game.marketShare = this.clamp(result.marketShare, 1, 60);
    this.game.turn += 1;

    const hist = {
      version: this.getVersionString(),
      type,
      featuresAvg: Math.round(avg),
      review: result.review,
      sales: result.sales,
      revenue: result.revenue,
      cost,
      net: result.revenue - cost,
      users: this.game.users,
      marketShare: Math.round(this.game.marketShare),
      devices: this.game.designedDevices.length
    };
    this.game.history.unshift(hist);
    if (this.game.history.length > 20) this.game.history.pop();

    Events.tryTrigger(this.game);
    this.recalculateEffectiveStats();
    this.save();

    return {
      success: true,
      version: this.getVersionString(),
      cost,
      revenue: result.revenue,
      review: result.review,
      sales: result.sales,
      net: hist.net
    };
  },

  terminalCommand(cmd) {
    cmd = (cmd || '').trim().toLowerCase();
    if (!this.game) return 'Oyun yüklü değil.';
    if (this.game.rootMode === 'closed' && cmd !== 'help' && cmd !== 'status') {
      return 'Erişim Reddedildi: Root Yetkisi Gerekli';
    }
    const parts = cmd.split(/\s+/);
    const main = parts[0];

    if (main === 'help') {
      return 'Komutlar: help, status, overclock, patch, sysinfo, bench, kill-bg, jailbreak-log, kernel-tune, clear';
    }
    if (main === 'status') {
      return `Stabilite: ${Math.round(this.game.stability)}% | Root: ${this.game.rootMode} | Bütçe: ₺${Math.round(this.game.budget).toLocaleString('tr-TR')}`;
    }
    if (main === 'overclock') {
      this.game.features.hiz = this.clamp(this.game.features.hiz + 12, 0, 100);
      this.game.baseStability = this.clamp(this.game.baseStability - 10, 0, 100);
      this.recalculateEffectiveStats();
      this.save();
      return 'Overclock uygulandı. Hız +12, Stabilite tabanı -10';
    }
    if (main === 'patch') {
      const cost = 75000;
      if (this.game.budget < cost) return `Yetersiz bütçe! Gerekli: ₺${cost.toLocaleString('tr-TR')}`;
      this.game.budget -= cost;
      this.game.baseStability = this.clamp(this.game.baseStability + 14, 0, 100);
      this.recalculateEffectiveStats();
      this.save();
      return `Çekirdek yaması uygulandı. Stabilite +14, Bütçe -₺${cost.toLocaleString('tr-TR')}`;
    }
    if (main === 'sysinfo') {
      const k = DATA.kernels.find(x => x.id === this.game.kernel);
      return `OS: ${this.game.osName} v${this.getVersionString()}\nÇekirdek: ${k?.name}\nKullanıcı: ${Math.round(this.game.users).toLocaleString('tr-TR')}\nPazar Payı: %${Math.round(this.game.marketShare)}`;
    }
    if (main === 'bench') {
      const speed = Math.round(40 + (this.game.features.hiz || 40) * 0.6 + (this.game._bonuses?.speed || 0));
      return `Benchmark Skoru: ${speed} (Hız + Çekirdek bonusu)`;
    }
    if (main === 'kill-bg') {
      this.game.baseStability = this.clamp(this.game.baseStability + 6, 0, 100);
      this.recalculateEffectiveStats();
      this.save();
      return 'Arka plan süreçleri temizlendi. Stabilite +6';
    }
    if (main === 'jailbreak-log') {
      if (this.game.rootMode !== 'rootful') return 'Sadece Tam Root modunda kullanılabilir.';
      return `Jailbreak log: Aktif tweak sayısı ~${Math.round(this.game.features.ozerklik / 4)} | Risk: ${this.game.stability < 60 ? 'Yüksek' : 'Orta'}`;
    }
    if (main === 'kernel-tune') {
      const cost = 40000;
      if (this.game.budget < cost) return `Yetersiz bütçe! ₺${cost.toLocaleString('tr-TR')} gerekli.`;
      this.game.budget -= cost;
      this.game.baseStability = this.clamp(this.game.baseStability + 8, 0, 100);
      this.game.features.optimizasyon = this.clamp(this.game.features.optimizasyon + 5, 0, 100);
      this.recalculateEffectiveStats();
      this.save();
      return 'Kernel tune uygulandı. Stabilite +8, Optimizasyon +5';
    }
    if (main === 'clear') return 'CLEAR';
    return 'Bilinmeyen komut. "help" yazın.';
  },

  reset() {
    localStorage.removeItem(this.SAVE_KEY);
    this.game = null;
  }
};

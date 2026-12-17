// ui.js - OSCreate v2.0 - Arayüz
const UI = {
  currentScreen: 'dashboard',

  init() {
    Engine.init();
    this.bindEvents();
    this.populateHardwareSelects();
    if (Engine.game) {
      this.showGame();
    } else {
      document.getElementById('setup-screen').style.display = 'block';
    }
  },

  bindEvents() {
    document.getElementById('btn-start').onclick = () => this.startGame();
    document.getElementById('btn-load').onclick = () => this.loadGame();
    document.getElementById('btn-newgame').onclick = () => this.confirmNewGame();

    document.querySelectorAll('.tab').forEach(tab => {
      tab.onclick = () => this.switchScreen(tab.dataset.screen);
    });

    document.getElementById('btn-apply-features').onclick = () => this.applyFeatures();
    document.getElementById('btn-set-root').onclick = () => this.setRoot();
    document.getElementById('btn-terminal-send').onclick = () => this.sendTerminal();
    document.getElementById('terminal-input').onkeydown = (e) => {
      if (e.key === 'Enter') this.sendTerminal();
    };

    document.getElementById('btn-release-patch').onclick = () => this.release('patch');
    document.getElementById('btn-release-minor').onclick = () => this.release('minor');
    document.getElementById('btn-release-major').onclick = () => this.release('major');

    document.getElementById('btn-design-device').onclick = () => this.designDevice();
    document.getElementById('btn-marketing').onclick = () => this.runMarketing();

    document.getElementById('modal-overlay').onclick = (e) => {
      if (e.target.id === 'modal-overlay') this.closeModal();
    };
  },

  populateHardwareSelects() {
    const catSel = document.getElementById('hw-category');
    Hardware.categories.forEach(c => {
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.name;
      catSel.appendChild(o);
    });
    const fill = (id, arr) => {
      const sel = document.getElementById(id);
      arr.forEach(item => {
        const o = document.createElement('option');
        o.value = item.id;
        o.textContent = item.name;
        sel.appendChild(o);
      });
    };
    fill('hw-cpu', Hardware.components.cpu);
    fill('hw-screen', Hardware.components.screen);
    fill('hw-battery', Hardware.components.battery);
    fill('hw-storage', Hardware.components.storage);
  },

  startGame() {
    const company = document.getElementById('input-company').value.trim() || 'Yeni Şirket';
    const os = document.getElementById('input-os').value.trim() || 'NovaOS';
    const kernel = document.getElementById('input-kernel').value;
    Engine.newGame(company, os, kernel);
    this.showGame();
    this.notify('Şirket kuruldu! Hayırlı olsun.');
  },

  loadGame() {
    if (Engine.load()) {
      this.showGame();
      this.notify('Kayıt yüklendi.');
    } else {
      this.notify('Kayıt yüklenemedi.', 'danger');
    }
  },

  showLoadButton(show) {
    const btn = document.getElementById('btn-load');
    if (btn) btn.style.display = show ? 'block' : 'none';
  },

  showGame() {
    document.getElementById('setup-screen').style.display = 'none';
    document.getElementById('game-screens').style.display = 'block';
    document.getElementById('top-bar').style.display = 'flex';
    document.getElementById('tab-bar').style.display = 'flex';
    this.renderFeatures();
    this.renderRootOptions();
    this.updateStats();
    this.switchScreen('dashboard');
    this.updateTerminalAccess();
  },

  switchScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    const el = document.getElementById('screen-' + name);
    if (el) el.style.display = 'block';
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    const tab = document.querySelector(`.tab[data-screen="${name}"]`);
    if (tab) tab.classList.add('active');
    this.currentScreen = name;
    if (name === 'terminal') this.updateTerminalAccess();
    if (name === 'hardware') this.renderDevices();
    if (name === 'market') this.renderCompetitors();
    if (name === 'dashboard') this.renderHistory();
  },

  updateStats() {
    const g = Engine.game;
    if (!g) return;
    document.getElementById('stat-company').textContent = g.company;
    document.getElementById('stat-os').textContent = g.osName;
    document.getElementById('stat-version').textContent = Engine.getVersionString();
    document.getElementById('stat-budget').textContent = '₺' + Math.round(g.budget).toLocaleString('tr-TR');
    document.getElementById('stat-users').textContent = Math.round(g.users).toLocaleString('tr-TR');
    document.getElementById('stat-rep').textContent = Math.round(g.reputation);
    document.getElementById('stat-stab').textContent = Math.round(g.stability) + '%';
    document.getElementById('stat-share').textContent = Math.round(g.marketShare || 0) + '%';

    const info = document.getElementById('dash-info');
    if (info) {
      const avg = Engine.getFeatureAvg();
      const k = DATA.kernels.find(x => x.id === g.kernel);
      const r = DATA.rootModes.find(m => m.id === g.rootMode);
      info.innerHTML = `
        <p><strong>Ortalama Özellik:</strong> ${avg.toFixed(1)}/100</p>
        <p><strong>Root:</strong> ${r?.name || '-'}</p>
        <p><strong>Çekirdek:</strong> ${k?.name || '-'}</p>
        <p><strong>Tur:</strong> ${g.turn}</p>
        <p><strong>Tasarlanan Cihaz:</strong> ${g.designedDevices.length}</p>
        <p><strong>Pazar Payı:</strong> %${Math.round(g.marketShare || 0)}</p>
      `;
    }
  },

  renderHistory() {
    const el = document.getElementById('history-list');
    if (!el || !Engine.game) return;
    const hist = Engine.game.history || [];
    if (hist.length === 0) {
      el.innerHTML = '<p style="color:var(--text-dim)">Henüz sürüm yok.</p>';
      return;
    }
    el.innerHTML = hist.slice(0, 8).map(h => `
      <div class="history-item">
        <strong>v${h.version}</strong> — İnceleme: ${h.review?.score || '-'}/10<br>
        Satış: ${h.sales || 0} | Net: ₺${(h.net || 0).toLocaleString('tr-TR')} | Kullanıcı: ${(h.users || 0).toLocaleString('tr-TR')}
      </div>
    `).join('');
  },

  renderFeatures() {
    const container = document.getElementById('features-container');
    if (!container || !Engine.game) return;
    container.innerHTML = '';
    DATA.features.forEach(f => {
      const val = Engine.game.features[f.id] || 40;
      const row = document.createElement('div');
      row.className = 'feature-row';
      row.innerHTML = `
        <div class="feature-header">
          <span>${f.name}</span>
          <span id="val-${f.id}">${val}</span>
        </div>
        <input type="range" min="0" max="100" value="${val}" data-id="${f.id}">
        <small style="color:var(--text-dim)">${f.desc}</small>
      `;
      const slider = row.querySelector('input');
      slider.oninput = () => {
        document.getElementById('val-' + f.id).textContent = slider.value;
      };
      container.appendChild(row);
    });
  },

  applyFeatures() {
    const newF = {};
    document.querySelectorAll('#features-container input[type=range]').forEach(s => {
      newF[s.dataset.id] = parseInt(s.value);
    });
    Engine.setFeatures(newF);
    this.notify('Özellik puanları güncellendi.');
    this.updateStats();
  },

  renderRootOptions() {
    const container = document.getElementById('root-options');
    if (!container || !Engine.game) return;
    container.innerHTML = '';
    DATA.rootModes.forEach(m => {
      const div = document.createElement('div');
      div.style.marginBottom = '12px';
      div.innerHTML = `
        <label style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;">
          <input type="radio" name="rootmode" value="${m.id}" ${Engine.game.rootMode === m.id ? 'checked' : ''}>
          <div>
            <strong>${m.name}</strong><br>
            <small style="color:var(--text-dim)">${m.desc}</small>
          </div>
        </label>
      `;
      container.appendChild(div);
    });
  },

  setRoot() {
    const selected = document.querySelector('input[name=rootmode]:checked');
    if (selected) {
      Engine.setRootMode(selected.value);
      this.notify('Root modu güncellendi: ' + DATA.rootModes.find(m => m.id === selected.value).name);
      this.updateStats();
      this.updateTerminalAccess();
    }
  },

  updateTerminalAccess() {
    const term = document.getElementById('terminal');
    if (!term || !Engine.game) return;
    if (Engine.game.rootMode === 'closed') {
      term.textContent = 'Erişim Reddedildi: Root Yetkisi Gerekli\n\nRoot modunu "Geliştirici İzni" veya "Tam Root" olarak ayarlayın.';
      document.getElementById('terminal-input').disabled = true;
    } else {
      if (term.textContent.includes('Reddedildi') || term.textContent.includes('bekleniyor')) {
        term.textContent = 'Root Terminali hazır.\n"help" yazarak komutları görün.\n> ';
      }
      document.getElementById('terminal-input').disabled = false;
    }
  },

  sendTerminal() {
    const input = document.getElementById('terminal-input');
    const cmd = input.value;
    if (!cmd) return;
    const result = Engine.terminalCommand(cmd);
    const term = document.getElementById('terminal');
    if (result === 'CLEAR') {
      term.textContent = '> ';
    } else {
      term.textContent += cmd + '\n' + result + '\n> ';
    }
    term.scrollTop = term.scrollHeight;
    input.value = '';
    this.updateStats();
  },

  designDevice() {
    const name = document.getElementById('hw-name').value.trim();
    const cat = document.getElementById('hw-category').value;
    const cpu = document.getElementById('hw-cpu').value;
    const screen = document.getElementById('hw-screen').value;
    const battery = document.getElementById('hw-battery').value;
    const storage = document.getElementById('hw-storage').value;
    const dev = Hardware.createDevice(name, cat, cpu, screen, battery, storage);
    if (!dev) {
      this.notify('Tasarım başarısız.', 'danger');
      return;
    }
    Engine.game.designedDevices.push(dev);
    Engine.save();
    this.notify(`${dev.name} tasarlandı. Üretim maliyeti: ₺${dev.productionCost.toLocaleString('tr-TR')}`);
    this.renderDevices();
    this.updateStats();
  },

  renderDevices() {
    const el = document.getElementById('devices-list');
    if (!el || !Engine.game) return;
    const devs = Engine.game.designedDevices || [];
    if (devs.length === 0) {
      el.innerHTML = '<p style="color:var(--text-dim)">Henüz cihaz yok.</p>';
      return;
    }
    el.innerHTML = devs.map(d => `
      <div class="device-card">
        <strong>${d.name}</strong> (${d.categoryName})<br>
        Perf: ${d.performance} | Batarya: ${d.batteryLife} | Çekicilik: ${d.appeal}<br>
        Maliyet: ₺${d.productionCost.toLocaleString('tr-TR')} | Fiyat: ₺${d.price.toLocaleString('tr-TR')}<br>
        Stok: ${Engine.game.inventory[d.id] || 0} | Satılan: ${d.sold}
        <button onclick="UI.produceDevice('${d.id}')">100 Adet Üret</button>
        <button class="secondary" onclick="UI.setPrice('${d.id}')">Fiyat Ayarla</button>
      </div>
    `).join('');
  },

  produceDevice(id) {
    const res = Hardware.produce(id, 100);
    this.notify(res.message, res.success ? 'info' : 'danger');
    this.renderDevices();
    this.updateStats();
  },

  setPrice(id) {
    const dev = Engine.game.designedDevices.find(d => d.id === id);
    if (!dev) return;
    const newPrice = prompt('Yeni satış fiyatı (₺):', dev.price);
    const p = parseInt(newPrice);
    if (Number.isFinite(p) && p > 0) {
      dev.price = p;
      Engine.save();
      this.notify('Fiyat güncellendi.');
      this.renderDevices();
    }
  },

  renderCompetitors() {
    const el = document.getElementById('competitors-list');
    if (!el || !Engine.game) return;
    const comps = Engine.game.competitors || [];
    el.innerHTML = `
      <div class="competitor-card"><strong>Sen</strong> — Pazar Payı: %${Math.round(Engine.game.marketShare || 0)}</div>
      ${comps.map(c => `<div class="competitor-card">${c.name} (${c.strategy}) — %${Math.round(c.marketShare)} | Güç: ${c.strength}</div>`).join('')}
    `;
  },

  runMarketing() {
    const amount = parseInt(document.getElementById('marketing-amount').value) || 0;
    const res = Market.runMarketing(amount);
    this.notify(res.message, res.success ? 'info' : 'danger');
    this.updateStats();
    this.renderCompetitors();
  },

  release(type) {
    const result = Engine.releaseUpdate(type);
    if (!result.success) {
      this.notify(result.message, 'danger');
      return;
    }
    this.updateStats();
    this.showReview(result);
  },

  showReview(result) {
    const html = `
      <h3>Sürüm ${result.version} Yayınlandı!</h3>
      <p><strong>Geliştirme Maliyeti:</strong> ₺${result.cost.toLocaleString('tr-TR')}</p>
      <p><strong>Toplam Gelir:</strong> ₺${result.revenue.toLocaleString('tr-TR')}</p>
      <p><strong>Net:</strong> ₺${(result.net || 0).toLocaleString('tr-TR')}</p>
      <p><strong>Cihaz Satışı:</strong> ${result.sales || 0}</p>
      <p><strong>İnceleme:</strong> ${result.review.score}/10</p>
      <p>${result.review.comment}</p>
      <button onclick="UI.closeModal()">Tamam</button>
    `;
    this.showModal(html);
  },

  showEventModal(event) {
    let html = `<h3>${event.name}</h3><p>Bir karar vermeniz gerekiyor:</p>`;
    event.options.forEach((opt, i) => {
      html += `<button onclick="UI.chooseEvent('${event.id}', ${i})">${opt.text}</button>`;
    });
    this.showModal(html);
  },

  chooseEvent(eventId, index) {
    Events.applyChoice(eventId, index);
    this.closeModal();
  },

  showModal(html) {
    document.getElementById('modal-content').innerHTML = html;
    document.getElementById('modal-overlay').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
  },

  notify(msg, type = 'info') {
    const n = document.createElement('div');
    n.className = 'notification';
    if (type === 'danger') n.style.borderLeftColor = 'var(--danger)';
    n.textContent = msg;
    document.getElementById('notifications').appendChild(n);
    setTimeout(() => n.remove(), 3800);
  },

  confirmNewGame() {
    if (confirm('Mevcut ilerleme silinecek. Emin misiniz?')) {
      Engine.reset();
      location.reload();
    }
  }
};

document.addEventListener('DOMContentLoaded', () => UI.init());

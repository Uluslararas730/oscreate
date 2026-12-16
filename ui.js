// ui.js - OSCreate v1.0 - Arayüz Güncellemeleri
const UI = {
  currentScreen: 'dashboard',

  init() {
    Engine.init();
    this.bindEvents();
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

    // Tabs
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

    // Modal close
    document.getElementById('modal-overlay').onclick = (e) => {
      if (e.target.id === 'modal-overlay') this.closeModal();
    };
  },

  startGame() {
    const company = document.getElementById('input-company').value.trim() || 'Yeni Şirket';
    const os = document.getElementById('input-os').value.trim() || 'NovaOS';
    const kernel = document.getElementById('input-kernel').value;
    const device = document.getElementById('input-device').value;
    Engine.newGame(company, os, kernel, device);
    this.showGame();
    this.notify('Şirket kuruldu! Hayırlı olsun.');
  },

  loadGame() {
    if (Engine.load()) {
      this.showGame();
      this.notify('Kayıt yüklendi.');
    }
  },

  showLoadButton(show) {
    document.getElementById('btn-load').style.display = show ? 'block' : 'none';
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

    // Dashboard info
    const info = document.getElementById('dash-info');
    if (info) {
      const avg = Object.values(g.features).reduce((a,b)=>a+b,0)/11;
      info.innerHTML = `
        <p><strong>Ortalama Özellik Puanı:</strong> ${avg.toFixed(1)}/100</p>
        <p><strong>Root Modu:</strong> ${DATA.rootModes.find(m=>m.id===g.rootMode)?.name || '-'}</p>
        <p><strong>Çekirdek:</strong> ${DATA.kernels.find(k=>k.id===g.kernel)?.name}</p>
        <p><strong>Hedef:</strong> ${DATA.devices.find(d=>d.id===g.device)?.name}</p>
        <p><strong>Tur:</strong> ${g.turn}</p>
      `;
    }
  },

  renderFeatures() {
    const container = document.getElementById('features-container');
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
    container.innerHTML = '';
    DATA.rootModes.forEach(m => {
      const div = document.createElement('div');
      div.style.marginBottom = '12px';
      div.innerHTML = `
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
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
      this.notify('Root modu güncellendi: ' + DATA.rootModes.find(m=>m.id===selected.value).name);
      this.updateStats();
      this.updateTerminalAccess();
    }
  },

  updateTerminalAccess() {
    const term = document.getElementById('terminal');
    if (Engine.game.rootMode === 'closed') {
      term.textContent = 'Erişim Reddedildi: Root Yetkisi Gerekli\n\nRoot modunu "Geliştirici İzni" veya "Tam Root" olarak ayarlayın.';
      document.getElementById('terminal-input').disabled = true;
    } else {
      if (term.textContent.includes('Reddedildi') || term.textContent === 'Erişim bekleniyor...') {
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
      <p><strong>Gelir:</strong> ₺${result.revenue.toLocaleString('tr-TR')}</p>
      <p><strong>İnceleme Puanı:</strong> ${result.review.score}/10</p>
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
    Engine.applyEventChoice(eventId, index);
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
    setTimeout(() => n.remove(), 3500);
  },

  confirmNewGame() {
    if (confirm('Mevcut ilerleme silinecek. Emin misiniz?')) {
      Engine.reset();
      location.reload();
    }
  }
};

// Başlat
document.addEventListener('DOMContentLoaded', () => UI.init());

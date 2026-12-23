/* Life OS v7.2.0 — Compatibility shim for V6PART1, V6PART2, V64MOD, V64PRO */
(function (global) {
  'use strict';

  const DEFAULT_UI_STYLE = {
    themeMode: 'light',
    density: 'normal',
    radius: 10,
    shadow: 'soft',
    borderW: 1,
    pageMaxW: '100%',
    pagePad: 'normal',
    sideW: 266,
    iconStyle: 'emoji',
    fontWeight: 600,
    navShow: { favs: true, search: true, sync: true, tools: true },
    statusColors: {
      greenBg: '#dce8d7', greenT: '#345638',
      blueBg: '#d8e4ef', blueT: '#2d4a63',
      yellowBg: '#f2e7bd', yellowT: '#67511b'
    }
  };

  function hashPin(pin) {
    let h = 0;
    const s = String(pin || '');
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return 'h_' + Math.abs(h);
  }

  const V6PART1 = global.V6PART1 || {
    parseFiles(val) {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') {
        try {
          const j = JSON.parse(val);
          if (Array.isArray(j)) return j;
        } catch (e) {}
        return val.split(',').map(s => s.trim()).filter(Boolean).map(u => ({ url: u, name: u.split('/').pop() || 'Файл' }));
      }
      return [];
    },
    multiSort(rows, sorts, C, LF) {
      if (!Array.isArray(sorts) || !sorts.length) return rows;
      return [...rows].sort((a, b) => {
        for (const s of sorts) {
          const dir = (s.dir === 'desc' || s.dir < 0) ? -1 : 1;
          const va = LF ? LF.fmt(C.get(a, s.col)) : '';
          const vb = LF ? LF.fmt(C.get(b, s.col)) : '';
          const cmp = String(va).localeCompare(String(vb), 'ru');
          if (cmp !== 0) return cmp * dir;
        }
        return 0;
      });
    },
    evalCondColor() { return ''; },
    renderFeedView(v, R, H) {
      if (!R.length) return `<div class="empty-box">${H.esc(v.empty || 'Нет записей')}</div>`;
      return `<div class="feed">${R.map(r => `<div class="feed-card" data-r="${r.id}"><div class="feed-top"><div class="feed-tit">${H.esc(H.title(r))}</div></div><div class="feed-body">${H.esc((r.v && r.v._body) || '')}</div></div>`).join('')}</div>`;
    },
    renderMapView(v, R, key, H) {
      return `<div class="map-wrap"><div class="map-stage" data-map-stage="${H.esc(key)}"><div class="empty-box">Карта: ${R.length} записей</div></div></div>`;
    },
    renderMasonryView(v, R, H) {
      if (!R.length) return `<div class="empty-box">${H.esc(v.empty || 'Нет записей')}</div>`;
      return `<div class="masonry">${R.map(r => `<div class="m-card" data-r="${r.id}"><div class="m-info"><b>${H.esc(H.title(r))}</b></div></div>`).join('')}</div>`;
    },
    renderHeatmap(src, C) {
      return `<div class="wid-box"><div class="hm-stats">Тепловая карта (${H_esc(src)})</div><div class="hm-wrap"><div class="hm-grid"></div></div></div>`;
    },
    renderPrayerWidget(cfg) {
      return `<div class="wid-box"><b>🕌 Время намазов · ${H_esc((cfg && cfg.prayerCity) || 'Краснодар')}</b></div>`;
    },
    renderRenoDashboard() {
      return `<div class="wid-box"><b>🏡 Сводка ремонта</b></div>`;
    },
    renderRichBodyV6(txt, H) {
      return `<div class="rb-view"><div class="rb-p">${H.esc(txt || '')}</div></div>`;
    },

    MAP_STATE: {},
    PRAYER_CITIES: {
      'Москва': [55.7558, 37.6173, 3],
      'Краснодар': [45.0355, 38.9753, 3],
      'Санкт-Петербург': [59.9343, 30.3351, 3],
      'Казань': [55.7961, 49.1064, 3],
      'Екатеринбург': [56.8389, 60.6057, 5],
      'Новосибирск': [55.0084, 82.9357, 7],
      'Дубай': [25.2048, 55.2708, 4],
      'Стамбул': [41.0082, 28.9784, 3],
    },
    async hashPinSecure(pin) { return hashPin(pin); },
    async verifyPin(pin, hash) { return { ok: hashPin(pin) === hash, needsUpgrade: false }; },
    shiftDependentDates() { return 0; },
    parseCoords() { return null; },
    async geocodeBase() { return 0; },
    hashPin,
  };

  function H_esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  const V6PART2 = global.V6PART2 || {
    renderTodayKBJUBar(cfg) {
      const k = (cfg && cfg.kbju) || { kcal: 1250, p: 90, f: 45, c: 120 };
      return `<div class="kbju-bar"><div class="kbju-box"><b>${k.kcal}</b>Ккал</div><div class="kbju-box"><b>${k.p}г</b>Белки</div><div class="kbju-box"><b>${k.f}г</b>Жиры</div><div class="kbju-box"><b>${k.c}г</b>Углеводы</div></div>`;
    },
    renderPortionScaler() { return ''; },
    openToolBox(html, maxW) {
      const m = document.getElementById('v6modal'), box = document.getElementById('v6modal_box');
      if (!m || !box) return;
      if (maxW) box.style.maxWidth = maxW + 'px';
      box.innerHTML = html;
      m.className = 'modal on';
    },
    closeToolBox() {
      const m = document.getElementById('v6modal');
      if (m) m.className = 'modal';
    },
    openHistoryModal() {},
    openPresentation(slides, title) {
      const ov = document.getElementById('pres-ov');
      if (!ov) return;
      ov.className = 'on';
      ov.innerHTML = `<div class="pres-stage">${slides[0] || ''}</div><div class="pres-nav"><span>${H_esc(title || '')}</span><button type="button" class="sm" id="pres_next">Закрыть</button></div>`;
      const btn = ov.querySelector('#pres_next');
      if (btn) btn.onclick = () => { ov.className = ''; };
    },
    openToolsHub() {},
    openVoiceInputModal() {},
    openFocusMode() {},
    openSplitTxModal() {},
    openDebtCalcModal() {},
    openGymModeModal() {},
    openDayWizard() {},
    openSpacedRepModal() {},
    openMenuToShopModal() {},
    openWhatToCookModal() {},
    openShoppingModeModal() {},
    openBankImportModal() {},
    openCashflowForecastModal() {},
    openSkincareTimerModal() {},
    openCycleForecastModal() {},
    openKnowledgeGraphModal() {},
    openArchiveModal() {},
    openQuickCaptureModal() {},
    runRecurringLocal() { return 0; },
  };

  let _auditLog = [];
  let _auditPersister = null;
  const V64MOD = global.V64MOD || {
    pushAudit(entry) {
      _auditLog.unshift(Object.assign({ ts: Date.now() }, entry || {}));
      if (_auditLog.length > 250) _auditLog.length = 250;
      if (_auditPersister) try { _auditPersister(_auditLog); } catch (e) {}
    },
    getAuditLog() { return _auditLog.slice(); },
    loadAuditLog(arr) { if (Array.isArray(arr)) _auditLog = arr.slice(0, 250); },
    setAuditPersister(fn) { _auditPersister = fn; },
    recordPreEditSnap() {},
    sanitizeRecordV() {},
    renderReviewInsights() { return `<div class="wid-box"><b>🧠 Авто-выводы периода</b></div>`; },
    openAppearanceStudio() {},
    openAuditLogModal() {},
    openDbDoctorModal() {},
    openReconcileModal() {},
    exportEncryptedBackup() {},
    openImportPreviewModal() {},
    openQuickActionSheet() {},
    async decryptIfEncrypted(j) { return j; },
  };

  let _notifs = [];
  let _notifPersister = null;
  let _conflicts = [];
  let _conflictPersister = null;
  const V64PRO = global.V64PRO || {
    DEFAULT_UI_STYLE,
    ACCESS: {
      canAccessRecord() { return true; },
      canAccessBase() { return true; },
      canAccessPage() { return true; },
    },
    UIDialog: {
      async confirm(msg) { return typeof global.confirm === 'function' ? global.confirm(msg) : true; },
      async prompt(msg, opts) { return typeof global.prompt === 'function' ? global.prompt(msg, (opts && opts.defaultValue) || '') : ''; },
    },
    unreadNotifCount() { return _notifs.filter(n => !n.read).length; },
    pushNotif(n) {
      _notifs.unshift(Object.assign({ id: 'nf_' + Date.now(), read: false }, n || {}));
      if (_notifPersister) try { _notifPersister(_notifs); } catch (e) {}
    },
    loadNotifs(arr) { if (Array.isArray(arr)) _notifs = arr; },
    setNotifPersister(fn) { _notifPersister = fn; },
    recordConflict(loc, rem, lbl) { _conflicts.push({ loc, rem, lbl, ts: Date.now() }); },
    loadConflicts(arr) { if (Array.isArray(arr)) _conflicts = arr; },
    setConflictPersister(fn) { _conflictPersister = fn; },
    scanAndGenerateNotifs() {},
    async runSafeMigrations() {},
    renderEmojiStudioHTML(targetId) {
      return `<div class="epick" data-epick="${H_esc(targetId)}">${['🥥','🤍','🤎','🌿','🪙','🌾','🧴','🧘‍♀️','🩺','🏡','🚗','🐾','🌷','🛍️','🏛️','📚','⏳','🌙','⚙️'].map(e => `<button type="button" data-eval="${e}">${e}</button>`).join('')}</div>`;
    },
    trackRecentEmoji() {},
    searchEmojisByText() { return []; },
    toggleFavEmoji() { return false; },
    openSmartPlannerModal() {},
    openNotifCenterModal() {},
    openConflictModal() {},
    openSystemHealthModal() {},
    openMissedRecurModal() {},
  };

  // V64 helper used in app.js

  function applyAppearance(cfg, themes) {
    if (!cfg) return;
    const rootEl = document.documentElement.style;
    const themeMap = themes || {};
    const t = cfg.theme || (cfg.darkMode ? themeMap.dark : themeMap.oatmilk) || {};
    if (t.bg) rootEl.setProperty('--bg', t.bg);
    if (t.side) rootEl.setProperty('--side', t.side);
    if (t.card) rootEl.setProperty('--card', t.card);
    if (t.brownBg) rootEl.setProperty('--brown-bg', t.brownBg);
    if (t.brown) rootEl.setProperty('--brown', t.brown);
    if (t.brownD) rootEl.setProperty('--brown-d', t.brownD);
    if (t.ink) rootEl.setProperty('--ink', t.ink);
    if (t.muted) rootEl.setProperty('--muted', t.muted);
    if (t.inputBg) rootEl.setProperty('--input-bg', t.inputBg);
    if (t.hoverBg) rootEl.setProperty('--hover-bg', t.hoverBg);
    if (t.thBg) rootEl.setProperty('--th-bg', t.thBg);
    if (t.grpBg) rootEl.setProperty('--grp-bg', t.grpBg);
    if (t.line) rootEl.setProperty('--line', t.line);
    if (t.lineD) rootEl.setProperty('--line-d', t.lineD);
    if (cfg.font) rootEl.setProperty('--font', cfg.font);
    if (cfg.fs) rootEl.setProperty('--fs', cfg.fs);
    const ui = cfg.ui || {};
    if (ui.radius != null) rootEl.setProperty('--rad', Number(ui.radius) + 'px');
    if (ui.borderW != null) rootEl.setProperty('--bw', Number(ui.borderW) + 'px');
    if (ui.fontWeight != null) rootEl.setProperty('--hw', String(ui.fontWeight));
    if (ui.sideW != null) rootEl.setProperty('--side-w', Number(ui.sideW) + 'px');
    if (ui.pageMaxW) rootEl.setProperty('--page-maxw', String(ui.pageMaxW));
    document.body.classList.toggle('dark', !!cfg.darkMode);
  }

  const V64 = global.V64 || {
    DEFAULT_UI_STYLE: DEFAULT_UI_STYLE,
    applyAppearance: applyAppearance,
    applyAppearance(cfg) {
      if (!cfg || !cfg.theme) return;
      const rootEl = document.documentElement.style;
      const t = cfg.theme;
      if (t.bg) rootEl.setProperty('--bg', t.bg);
      if (t.side) rootEl.setProperty('--side', t.side);
      if (t.card) rootEl.setProperty('--card', t.card);
      if (t.brownBg) rootEl.setProperty('--brown-bg', t.brownBg);
      if (t.brown) rootEl.setProperty('--brown', t.brown);
      if (t.brownD) rootEl.setProperty('--brown-d', t.brownD);
      if (t.ink) rootEl.setProperty('--ink', t.ink);
      if (t.muted) rootEl.setProperty('--muted', t.muted);
      if (t.line) rootEl.setProperty('--line', t.line);
      if (t.lineD) rootEl.setProperty('--line-d', t.lineD);
    },
    renderReviewInsights: V64MOD.renderReviewInsights,
    openAppearanceStudio: V64MOD.openAppearanceStudio,
    openAuditLogModal: V64MOD.openAuditLogModal,
    openDbDoctorModal: V64MOD.openDbDoctorModal,
    openReconcileModal: V64MOD.openReconcileModal,
    exportEncryptedBackup: V64MOD.exportEncryptedBackup,
    openImportPreviewModal: V64MOD.openImportPreviewModal,
    decryptIfEncrypted: V64MOD.decryptIfEncrypted,
    setAuditPersister: V64MOD.setAuditPersister,
    pushAudit: V64MOD.pushAudit,
    getAuditLog: V64MOD.getAuditLog,
    loadAuditLog: V64MOD.loadAuditLog,
    sanitizeRecordV: V64MOD.sanitizeRecordV,
  };

  global.V6PART1 = V6PART1;
  global.V6PART2 = V6PART2;
  global.V64MOD = V64MOD;
  global.V64PRO = V64PRO;
  if (typeof V64.applyAppearance !== 'function') V64.applyAppearance = applyAppearance;
  global.V64 = V64;
})(typeof window !== 'undefined' ? window : globalThis);

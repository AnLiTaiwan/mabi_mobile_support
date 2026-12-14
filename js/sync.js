/**
 * Mabinogi Mobile Hub — Shared Local + BYO Firebase Cloud Sync Engine
 * Shared by index.html & runes.html
 * Works offline via file:/// and online on GitHub Pages / Google Sites (no build step).
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mabi_mobile_hub_v1';
  const LEGACY_STORAGE_KEYS = [
    'mabi_mobile_manager_state_v5',
    'mabi_mobile_manager_state_v4',
    'mabi_mobile_manager_state_v3',
  ];
  const SYNC_CFG_KEY = 'mabi_mobile_hub_sync_cfg_v1';
  const LEGACY_SYNC_ID_KEY = 'mabi_mobile_manager_sync_id';
  const FIREBASE_CDN_BASE = 'https://www.gstatic.com/firebasejs/11.6.1';

  const DEFAULT_CHARACTERS = [
    { id: 'c_main', name: '本尊', tag: '本尊', classId: 'fighter' },
    { id: 'c_alt1', name: '分身一號', tag: '換物工具人', classId: 'swordmaster' },
    { id: 'c_alt2', name: '分身二號', tag: '掛採分身', classId: 'icemage' },
    { id: 'c_alt3', name: '分身三號', tag: '加工備料', classId: 'bard' },
  ];

  // Internal store & runtime state
  let state = null;
  let syncConfig = null;
  let normalizers = [];
  let stateListeners = [];
  let statusListeners = [];

  // Sync status: 'offline' | 'syncing' | 'synced' | 'error'
  let syncStatus = 'offline';
  let syncMessage = '目前為本機離線存檔模式（尚未設定 Firebase 或無網路連線）';

  // Firebase runtime handles
  let fbSdk = null;
  let fbApp = null;
  let fbDb = null;
  let fbRtdb = null;
  let unsubscribeRemote = null;
  let isApplyingRemote = false;
  let pushDebounceTimer = null;
  let confirmCallback = null;

  // ===========================================================================
  // Utility Helpers (DOM, Escaping, Toasts, Modals)
  // ===========================================================================
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function deepClone(obj) {
    if (typeof structuredClone === 'function') {
      try {
        return structuredClone(obj);
      } catch (_) {}
    }
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureToastContainer() {
    let el = document.getElementById('toastContainer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toastContainer';
      el.className =
        'fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] flex flex-col gap-2 pointer-events-none w-[92vw] max-w-sm';
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(message, tone = 'emerald') {
    const container = ensureToastContainer();
    const toneMap = {
      emerald: 'bg-emerald-600 text-white',
      teal: 'bg-teal-600 text-white',
      amber: 'bg-amber-600 text-white',
      rose: 'bg-rose-600 text-white',
      sky: 'bg-sky-600 text-white',
      slate: 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900',
    };
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-bold text-center transition-all duration-300 ${
      toneMap[tone] || toneMap.emerald
    }`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 280);
    }, 2500);
  }

  function openModal(id) {
    if (id === 'syncModal') ensureSyncModalMounted();
    if (id === 'confirmModal') ensureConfirmModalMounted();
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function ensureConfirmModalMounted() {
    let modal = document.getElementById('confirmModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'confirmModal';
      modal.className =
        'hidden fixed inset-0 z-[75] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3';
      modal.innerHTML = `
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm p-4 shadow-2xl space-y-3">
          <h3 id="confirmModalTitle" class="text-sm font-extrabold">確認操作</h3>
          <p id="confirmModalMessage" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"></p>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" onclick="closeModal('confirmModal')" class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700">取消</button>
            <button type="button" id="confirmModalOkBtn" class="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-500 text-white">確定</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    const okBtn = document.getElementById('confirmModalOkBtn');
    if (okBtn && !okBtn.dataset.boundSyncConfirm) {
      okBtn.dataset.boundSyncConfirm = '1';
      okBtn.addEventListener('click', () => {
        closeModal('confirmModal');
        if (typeof confirmCallback === 'function') {
          const fn = confirmCallback;
          confirmCallback = null;
          fn();
        }
      });
    }
  }

  function openConfirmModal(title, message, onOk) {
    ensureConfirmModalMounted();
    const tEl = document.getElementById('confirmModalTitle');
    const mEl = document.getElementById('confirmModalMessage');
    if (tEl) tEl.textContent = title;
    if (mEl) mEl.textContent = message;
    confirmCallback = onOk;
    openModal('confirmModal');
  }

  // ===========================================================================
  // Base Schema & Local Persistence (mabi_mobile_hub_v1)
  // ===========================================================================
  function generateSyncId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'MABI-' + code;
  }

  function sanitizeSyncId(raw) {
    return String(raw || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
  }

  function loadSyncConfig() {
    let parsed = null;
    try {
      const raw = localStorage.getItem(SYNC_CFG_KEY);
      if (raw) parsed = JSON.parse(raw);
    } catch (_) {}

    let legacySyncId = '';
    try {
      legacySyncId = sanitizeSyncId(localStorage.getItem(LEGACY_SYNC_ID_KEY));
    } catch (_) {}

    // Support optional environment Firebase config if present
    let envFbCfg = null;
    try {
      if (typeof __firebase_config !== 'undefined' && __firebase_config) {
        envFbCfg = typeof __firebase_config === 'string' ? JSON.parse(__firebase_config) : __firebase_config;
      }
    } catch (_) {}

    const cfg = {
      syncId: sanitizeSyncId(parsed?.syncId) || legacySyncId || generateSyncId(),
      provider: parsed?.provider === 'rtdb' ? 'rtdb' : 'firestore',
      autoSync: parsed?.autoSync !== false,
      lastSyncedAt: parsed?.lastSyncedAt || null,
      firebaseConfig: parsed?.firebaseConfig || envFbCfg || null,
    };

    persistSyncConfig(cfg);
    return cfg;
  }

  function persistSyncConfig(cfg = syncConfig) {
    if (!cfg) return;
    syncConfig = cfg;
    try {
      localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  function createBaseHubState() {
    const now = new Date();
    return {
      version: 6,
      updatedAt: Date.now(),
      selectedCharId: DEFAULT_CHARACTERS[0].id,
      settings: {
        resetHour: 6,
        resetMinute: 0,
        weeklyDay: 1,
        theme: 'dark',
        hideCompleted: false,
      },
      lastReset: {
        dailyKey: '',
        weeklyKey: '',
        dailyAt: now.toISOString(),
        weeklyAt: now.toISOString(),
      },
      characters: deepClone(DEFAULT_CHARACTERS),
      checks: {},
      inventory: {
        shared: {},
        chars: {},
      },
      runeParams: {
        baseCritRate: 25,
        baseCritDmg: 150,
      },
      charRuneParams: {},
      charRunes: {},
    };
  }

  function ensureBaseStateIntegrity(raw) {
    const base = createBaseHubState();
    if (!raw || typeof raw !== 'object') {
      return applyNormalizers(base);
    }

    const merged = {
      ...base,
      ...raw,
      settings: { ...base.settings, ...(raw.settings || {}) },
      lastReset: { ...base.lastReset, ...(raw.lastReset || {}) },
      inventory: {
        shared: { ...(raw.inventory?.shared || {}) },
        chars: { ...(raw.inventory?.chars || {}) },
      },
      runeParams: { ...base.runeParams, ...(raw.runeParams || {}) },
      charRuneParams: { ...(raw.charRuneParams || {}) },
      charRunes: { ...(raw.charRunes || {}) },
    };

    // Never allow custom runes array in official-only DB architecture
    delete merged.runes;

    if (!Array.isArray(merged.characters) || merged.characters.length === 0) {
      merged.characters = deepClone(DEFAULT_CHARACTERS);
    } else {
      merged.characters = merged.characters.map((c, idx) => ({
        id: c.id || 'c_' + idx,
        name: String(c.name || `角色 ${idx + 1}`),
        tag: String(c.tag || '分身'),
        classId: String(c.classId || (idx === 0 ? 'fighter' : 'warrior')),
      }));
    }

    if (!merged.characters.some((c) => c.id === merged.selectedCharId)) {
      merged.selectedCharId = merged.characters[0].id;
    }

    if (!merged.checks || typeof merged.checks !== 'object') {
      merged.checks = {};
    }

    if (Number(merged.version || 0) < 6) {
      merged.version = 6;
    }

    return applyNormalizers(merged);
  }

  function applyNormalizers(targetState) {
    let current = targetState;
    for (const fn of normalizers) {
      try {
        const next = fn(current);
        if (next && typeof next === 'object') current = next;
      } catch (err) {
        console.warn('[MabiSync] Normalizer error:', err);
      }
    }
    return current;
  }

  function readRawLocalState() {
    try {
      const primary = localStorage.getItem(STORAGE_KEY);
      if (primary) {
        return { data: JSON.parse(primary), migratedFrom: null };
      }
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyRaw = localStorage.getItem(legacyKey);
        if (legacyRaw) {
          return { data: JSON.parse(legacyRaw), migratedFrom: legacyKey };
        }
      }
    } catch (err) {
      console.warn('[MabiSync] Failed reading localStorage:', err);
    }
    return { data: null, migratedFrom: null };
  }

  function persistLocalState() {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[MabiSync] localStorage quota/access warning:', err);
    }
  }

  // ===========================================================================
  // Theme Control (Dark Default + Light Toggle)
  // ===========================================================================
  function applyTheme() {
    const isDark = (state?.settings?.theme || 'dark') !== 'light';
    document.documentElement.classList.toggle('dark', isDark);
    const btn = document.getElementById('btnThemeToggle');
    if (btn) btn.textContent = isDark ? '🌙' : '☀️';
  }

  function toggleTheme() {
    if (!state) return;
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
    notifyStateListeners('theme');
  }

  // ===========================================================================
  // Firebase Cloud Sync (BYO Config: Firestore or Realtime Database)
  // ===========================================================================
  function hasValidFirebaseConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;
    if (!cfg.apiKey) return false;
    if (syncConfig?.provider === 'rtdb') {
      return Boolean(cfg.databaseURL || cfg.projectId);
    }
    return Boolean(cfg.projectId);
  }

  function parseFirebaseConfigInput(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return null;

    // Try pure JSON first
    try {
      const obj = JSON.parse(trimmed);
      if (obj && typeof obj === 'object' && obj.apiKey) return obj;
    } catch (_) {}

    // Extract key: "value" pairs from pasted JS snippet (`const firebaseConfig = { ... };`)
    const keys = [
      'apiKey',
      'authDomain',
      'databaseURL',
      'projectId',
      'storageBucket',
      'messagingSenderId',
      'appId',
    ];
    const extracted = {};
    let found = 0;
    keys.forEach((k) => {
      const re = new RegExp(`['"]?${k}['"]?\\s*:\\s*['"]([^'"]+)['"]`);
      const m = trimmed.match(re);
      if (m && m[1]) {
        extracted[k] = m[1].trim();
        found++;
      }
    });
    return found >= 2 && extracted.apiKey ? extracted : null;
  }

  function setSyncStatus(status, message) {
    syncStatus = status;
    if (message) syncMessage = message;
    updateSyncIndicators();
    statusListeners.forEach((fn) => {
      try {
        fn({ status: syncStatus, message: syncMessage, syncId: syncConfig?.syncId });
      } catch (_) {}
    });
  }

  function updateSyncIndicators() {
    const dot = document.getElementById('syncStatusDot');
    const text = document.getElementById('syncStatusText');
    const shortText = document.getElementById('syncStatusShortText');
    const banner = document.getElementById('syncModalStatusBanner');

    const map = {
      synced: {
        dot: 'w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]',
        label: '已同步',
        short: '已同步',
        bannerCls:
          'p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium',
      },
      syncing: {
        dot: 'w-2 h-2 rounded-full bg-amber-500 animate-pulse',
        label: '同步中',
        short: '同步中',
        bannerCls:
          'p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-medium',
      },
      error: {
        dot: 'w-2 h-2 rounded-full bg-rose-500',
        label: '離線/異常',
        short: '離線',
        bannerCls:
          'p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium',
      },
      offline: {
        dot: 'w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500',
        label: '單機離線',
        short: '單機',
        bannerCls:
          'p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium',
      },
    };

    const ui = map[syncStatus] || map.offline;
    if (dot) dot.className = ui.dot;
    if (text) text.textContent = ui.label;
    if (shortText) shortText.textContent = ui.short;
    if (banner) {
      banner.className = ui.bannerCls;
      banner.textContent = syncMessage;
    }

    const idInput = document.getElementById('currentSyncIdDisplay');
    if (idInput && syncConfig?.syncId) idInput.value = syncConfig.syncId;

    const lastEl = document.getElementById('syncLastTimestamp');
    if (lastEl) {
      lastEl.textContent = syncConfig?.lastSyncedAt
        ? `上次雲端同步：${new Date(syncConfig.lastSyncedAt).toLocaleString('zh-TW')}`
        : '上次雲端同步：尚無雲端同步紀錄（本機自動即時存檔中）';
    }
  }

  function detachRemoteListener() {
    if (typeof unsubscribeRemote === 'function') {
      try {
        unsubscribeRemote();
      } catch (_) {}
    }
    unsubscribeRemote = null;
  }

  async function loadFirebaseModules(provider) {
    const appMod = await import(`${FIREBASE_CDN_BASE}/firebase-app.js`);
    let authMod = null;
    try {
      authMod = await import(`${FIREBASE_CDN_BASE}/firebase-auth.js`);
    } catch (_) {}

    if (provider === 'rtdb') {
      const rtdbMod = await import(`${FIREBASE_CDN_BASE}/firebase-database.js`);
      return { appMod, authMod, rtdbMod, fsMod: null };
    } else {
      const fsMod = await import(`${FIREBASE_CDN_BASE}/firebase-firestore.js`);
      return { appMod, authMod, fsMod, rtdbMod: null };
    }
  }

  async function connectFirebase(options = { silentPull: true }) {
    detachRemoteListener();
    fbDb = null;
    fbRtdb = null;

    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
      setSyncStatus(
        'offline',
        '💾 本機離線模式運作中（mabi_mobile_hub_v1）。貼上自備免費 Firebase 設定即可開啟跨裝置雲端同步。'
      );
      return false;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline', '📡 偵測到目前無網路連線，已自動切換為本機離線存檔模式。');
      return false;
    }

    setSyncStatus('syncing', `⏳ 正在連線至 Firebase (${syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'})...`);

    try {
      const cfg = { ...syncConfig.firebaseConfig };
      if (syncConfig.provider === 'rtdb' && !cfg.databaseURL && cfg.projectId) {
        cfg.databaseURL = `https://${cfg.projectId}-default-rtdb.firebaseio.com`;
      }

      fbSdk = await loadFirebaseModules(syncConfig.provider);
      const appName = 'mabi_hub_' + (cfg.projectId || 'app') + '_' + syncConfig.provider;
      const existing = fbSdk.appMod.getApps().find((a) => a.name === appName);
      fbApp = existing || fbSdk.appMod.initializeApp(cfg, appName);

      // Optional anonymous sign-in: proceed even if user didn't enable Auth in Firebase Console
      if (fbSdk.authMod) {
        try {
          const auth = fbSdk.authMod.getAuth(fbApp);
          if (!auth.currentUser) {
            if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
              await fbSdk.authMod.signInWithCustomToken(auth, __initial_auth_token);
            } else {
              await fbSdk.authMod.signInAnonymously(auth);
            }
          }
        } catch (authErr) {
          console.info('[MabiSync] Anonymous auth skipped/disabled; continuing with direct DB rules:', authErr?.code || authErr);
        }
      }

      if (syncConfig.provider === 'rtdb') {
        fbRtdb = fbSdk.rtdbMod.getDatabase(fbApp, cfg.databaseURL || undefined);
      } else {
        fbDb = fbSdk.fsMod.getFirestore(fbApp);
      }

      if (options.silentPull) {
        const remote = await fetchRemoteRecord(syncConfig.syncId);
        if (remote && remote.payload) {
          if (Number(remote.updatedAt || 0) > Number(state.updatedAt || 0)) {
            applyIncomingRemotePayload(remote.payload, remote.updatedAt);
          } else if (Number(state.updatedAt || 0) > Number(remote.updatedAt || 0)) {
            await writeRemoteRecord(syncConfig.syncId, state);
          }
        } else {
          await writeRemoteRecord(syncConfig.syncId, state);
        }
      }

      if (syncConfig.autoSync) {
        attachRemoteListener();
      }

      syncConfig.lastSyncedAt = new Date().toISOString();
      persistSyncConfig();
      setSyncStatus(
        'synced',
        `✅ 雲端已連線同步（代碼：${syncConfig.syncId}｜${
          syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
        }）`
      );
      return true;
    } catch (err) {
      console.warn('[MabiSync] Firebase connection error, falling back to localStorage:', err);
      setSyncStatus(
        'error',
        `⚠️ Firebase 連線失敗（${err?.code || err?.message || '請檢查設定或資料庫權限規則'}），已安全退回本機存檔模式。`
      );
      return false;
    }
  }

  function getFirestoreDocRef(roomId) {
    // Support legacy Canvas path if __app_id global is injected, otherwise clean standard collection
    if (typeof __app_id !== 'undefined' && __app_id) {
      return fbSdk.fsMod.doc(fbDb, 'artifacts', __app_id, 'public', 'data', 'mabi_sync_rooms', roomId);
    }
    return fbSdk.fsMod.doc(fbDb, 'mabi_mobile_hub_sync', roomId);
  }

  function getRtdbRef(roomId) {
    return fbSdk.rtdbMod.ref(fbRtdb, `mabi_mobile_hub_sync/${roomId}`);
  }

  async function fetchRemoteRecord(roomId) {
    if (syncConfig.provider === 'rtdb' && fbRtdb && fbSdk?.rtdbMod) {
      const snap = await fbSdk.rtdbMod.get(getRtdbRef(roomId));
      return snap.exists() ? snap.val() : null;
    }
    if (fbDb && fbSdk?.fsMod) {
      const snap = await fbSdk.fsMod.getDoc(getFirestoreDocRef(roomId));
      return snap.exists() ? snap.data() : null;
    }
    throw new Error('尚未連線至雲端資料庫');
  }

  async function writeRemoteRecord(roomId, stateObj) {
    const record = {
      payload: JSON.stringify(stateObj),
      updatedAt: Number(stateObj.updatedAt || Date.now()),
      syncedAtIso: new Date().toISOString(),
    };
    if (syncConfig.provider === 'rtdb' && fbRtdb && fbSdk?.rtdbMod) {
      await fbSdk.rtdbMod.set(getRtdbRef(roomId), record);
      return;
    }
    if (fbDb && fbSdk?.fsMod) {
      await fbSdk.fsMod.setDoc(getFirestoreDocRef(roomId), record, { merge: true });
      return;
    }
    throw new Error('尚未連線至雲端資料庫');
  }

  function applyIncomingRemotePayload(payloadStr, remoteUpdatedAt) {
    try {
      isApplyingRemote = true;
      const parsed = typeof payloadStr === 'string' ? JSON.parse(payloadStr) : payloadStr;
      state = ensureBaseStateIntegrity(parsed);
      if (remoteUpdatedAt) state.updatedAt = Number(remoteUpdatedAt);
      persistLocalState();
      applyTheme();
      notifyStateListeners('cloud');
    } catch (err) {
      console.error('[MabiSync] Failed parsing remote payload:', err);
    } finally {
      isApplyingRemote = false;
    }
  }

  function attachRemoteListener() {
    detachRemoteListener();
    if (!syncConfig?.autoSync) return;

    const roomId = syncConfig.syncId;
    if (syncConfig.provider === 'rtdb' && fbRtdb && fbSdk?.rtdbMod) {
      unsubscribeRemote = fbSdk.rtdbMod.onValue(
        getRtdbRef(roomId),
        (snap) => {
          if (!snap.exists()) return;
          const data = snap.val();
          if (!data?.payload) return;
          if (Number(data.updatedAt || 0) <= Number(state?.updatedAt || 0)) return;
          applyIncomingRemotePayload(data.payload, data.updatedAt);
          syncConfig.lastSyncedAt = new Date().toISOString();
          persistSyncConfig();
          setSyncStatus('synced', `✅ 已接收雲端即時更新（代碼：${roomId}）`);
        },
        (err) => {
          console.warn('[MabiSync] RTDB listener error:', err);
          setSyncStatus('error', `⚠️ 雲端即時監聽中斷（${err?.code || '權限或網路錯誤'}），本機存檔仍正常運作。`);
        }
      );
    } else if (fbDb && fbSdk?.fsMod) {
      unsubscribeRemote = fbSdk.fsMod.onSnapshot(
        getFirestoreDocRef(roomId),
        (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          if (!data?.payload) return;
          if (Number(data.updatedAt || 0) <= Number(state?.updatedAt || 0)) return;
          applyIncomingRemotePayload(data.payload, data.updatedAt);
          syncConfig.lastSyncedAt = new Date().toISOString();
          persistSyncConfig();
          setSyncStatus('synced', `✅ 已接收雲端即時更新（代碼：${roomId}）`);
        },
        (err) => {
          console.warn('[MabiSync] Firestore listener error:', err);
          setSyncStatus('error', `⚠️ 雲端即時監聽中斷（${err?.code || '權限或網路錯誤'}），本機存檔仍正常運作。`);
        }
      );
    }
  }

  // ===========================================================================
  // Public State Save & Manual Cloud Push / Pull
  // ===========================================================================
  function saveState(options = {}) {
    if (!state) return;
    const immediateCloud = options === true || Boolean(options?.immediateCloud);
    state.updatedAt = Date.now();
    persistLocalState();

    if (isApplyingRemote) return;
    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) return;
    if (!fbDb && !fbRtdb) return;
    if (!syncConfig.autoSync && !immediateCloud) return;

    if (pushDebounceTimer) clearTimeout(pushDebounceTimer);

    const doPush = async () => {
      try {
        setSyncStatus('syncing', '⏳ 正在同步變更至雲端...');
        await writeRemoteRecord(syncConfig.syncId, state);
        syncConfig.lastSyncedAt = new Date().toISOString();
        persistSyncConfig();
        setSyncStatus(
          'synced',
          `✅ 雲端已同步（代碼：${syncConfig.syncId}｜${
            syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
          }）`
        );
      } catch (err) {
        console.warn('[MabiSync] Auto push failed:', err);
        setSyncStatus('error', `⚠️ 雲端寫入失敗（${err?.code || err?.message || '離線'}），已保存於本機。`);
      }
    };

    if (immediateCloud) {
      doPush();
    } else {
      pushDebounceTimer = setTimeout(doPush, 550);
    }
  }

  async function pushToCloudManual() {
    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
      showToast('請先在下方填入並儲存 Firebase 設定', 'amber');
      return false;
    }
    if (!fbDb && !fbRtdb) {
      const ok = await connectFirebase({ silentPull: false });
      if (!ok) return false;
    }
    try {
      setSyncStatus('syncing', '⏳ 正在手動推送本機資料至雲端...');
      state.updatedAt = Date.now();
      persistLocalState();
      await writeRemoteRecord(syncConfig.syncId, state);
      syncConfig.lastSyncedAt = new Date().toISOString();
      persistSyncConfig();
      setSyncStatus('synced', `✅ 已手動推送至雲端（代碼：${syncConfig.syncId}）`);
      showToast(`已成功推送本機資料至雲端 (${syncConfig.syncId})！`, 'emerald');
      return true;
    } catch (err) {
      setSyncStatus('error', `⚠️ 推送失敗：${err?.code || err?.message || '連線異常'}`);
      showToast('推送至雲端失敗，請檢查 Firebase 權限規則或網路', 'rose');
      return false;
    }
  }

  async function pullFromCloudManual() {
    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
      showToast('請先在下方填入並儲存 Firebase 設定', 'amber');
      return false;
    }
    if (!fbDb && !fbRtdb) {
      const ok = await connectFirebase({ silentPull: false });
      if (!ok) return false;
    }
    try {
      setSyncStatus('syncing', `⏳ 正在從雲端 (${syncConfig.syncId}) 拉取資料...`);
      const remote = await fetchRemoteRecord(syncConfig.syncId);
      if (!remote || !remote.payload) {
        setSyncStatus('synced', `ℹ️ 雲端代碼 ${syncConfig.syncId} 尚無存檔資料`);
        showToast(`雲端代碼 ${syncConfig.syncId} 尚無資料，可先點擊「推送至雲端」`, 'amber');
        return false;
      }
      applyIncomingRemotePayload(remote.payload, remote.updatedAt || Date.now());
      syncConfig.lastSyncedAt = new Date().toISOString();
      persistSyncConfig();
      setSyncStatus('synced', `✅ 已從雲端拉取最新資料（代碼：${syncConfig.syncId}）`);
      showToast(`已從雲端 (${syncConfig.syncId}) 拉取並套用資料！`, 'emerald');
      return true;
    } catch (err) {
      setSyncStatus('error', `⚠️ 拉取失敗：${err?.code || err?.message || '連線異常'}`);
      showToast('從雲端拉取失敗，請檢查設定或網路狀態', 'rose');
      return false;
    }
  }

  // ===========================================================================
  // Sync Modal UI & Handlers (Shared across all pages)
  // ===========================================================================
  function getSyncModalInnerHtml() {
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
        <div class="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div>
            <h3 class="text-sm sm:text-base font-extrabold">☁️ 雲端同步與備份管理</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">跨分頁共用 <code class="font-mono">mabi_mobile_hub_v1</code>・支援自備免費 Firebase</p>
          </div>
          <button type="button" onclick="closeModal('syncModal')" class="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center font-bold">✕</button>
        </div>

        <div class="p-4 overflow-y-auto space-y-4 text-xs sm:text-sm">
          <!-- Status Banner -->
          <div class="space-y-1">
            <div id="syncModalStatusBanner" class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium"></div>
            <div id="syncLastTimestamp" class="text-[11px] text-slate-500 dark:text-slate-400 px-1"></div>
          </div>

          <!-- 1. Sync ID & Manual Push/Pull -->
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="text-xs font-extrabold">1. 同步代碼（Sync ID）</label>
                <button type="button" onclick="MabiSync.regenerateSyncId()" class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">🎲 產生新代碼</button>
              </div>
              <div class="flex gap-2">
                <input type="text" id="currentSyncIdDisplay" readonly class="flex-1 px-3 py-1.5 font-mono text-xs font-extrabold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
                <button type="button" onclick="copySyncId()" class="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shrink-0">複製代碼</button>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">在手機／副螢幕電腦綁定同一組 Firebase 與 Sync ID，即可同步角色、日常、倉庫與 21 職符文配裝。</p>
            </div>

            <!-- Bind Other Device Sync ID -->
            <div class="pt-2 border-t border-slate-200/80 dark:border-slate-700/70 space-y-1.5">
              <label class="text-xs font-bold text-slate-600 dark:text-slate-300">切換／綁定其他裝置的同步代碼</label>
              <div class="flex gap-2">
                <input type="text" id="joinSyncIdInput" placeholder="輸入他機代碼（例：MABI-8F3K9A）..." class="flex-1 px-3 py-1.5 font-mono text-xs uppercase rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
                <button type="button" onclick="joinSyncRoom()" class="px-3 py-1.5 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white shrink-0">綁定載入</button>
              </div>
            </div>

            <!-- Manual Push / Pull + AutoSync Toggle -->
            <div class="pt-2 border-t border-slate-200/80 dark:border-slate-700/70 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-600 dark:text-slate-300">手動雲端操作</span>
                <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer select-none">
                  <input type="checkbox" id="chkAutoCloudSync" onchange="MabiSync.toggleAutoSync(this.checked)" class="rounded accent-emerald-500" />
                  <span>變更時自動即時同步</span>
                </label>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="MabiSync.pushToCloudManual()" class="py-2 px-3 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors">
                  ⬆ 推送至雲端 (Push)
                </button>
                <button type="button" onclick="MabiSync.pullFromCloudManual()" class="py-2 px-3 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white transition-colors">
                  ⬇ 從雲端拉取 (Pull)
                </button>
              </div>
            </div>
          </div>

          <!-- 2. BYO Firebase Config -->
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-extrabold">2. 自備 Firebase 雲端設定（BYO Config・僅存本機）</span>
              <select id="fbProviderSelect" class="px-2 py-1 text-[11px] font-bold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
                <option value="firestore">Cloud Firestore (推薦)</option>
                <option value="rtdb">Realtime Database</option>
              </select>
            </div>

            <details id="fbQuickPasteDetails" class="group">
              <summary class="text-[11px] font-semibold text-sky-600 dark:text-sky-400 cursor-pointer select-none hover:underline">
                📋 快速貼上 Firebase 網頁版設定碼（自動解析 firebaseConfig）
              </summary>
              <div class="mt-1.5 space-y-1.5">
                <textarea id="fbRawPasteInput" rows="3" placeholder="直接貼上 const firebaseConfig = { apiKey: '...', projectId: '...' }; 或 JSON..." class="w-full px-2.5 py-1.5 font-mono text-[11px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"></textarea>
                <button type="button" onclick="MabiSync.parseAndFillFirebaseFields()" class="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600">解析填入下方欄位</button>
              </div>
            </details>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label class="text-[10px] font-semibold text-slate-500">apiKey *</label>
                <input type="password" id="fbApiKeyInput" autocomplete="off" placeholder="AIzaSy..." class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
              </div>
              <div>
                <label class="text-[10px] font-semibold text-slate-500">projectId *</label>
                <input type="text" id="fbProjectIdInput" placeholder="my-mabi-hub" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
              </div>
              <div>
                <label class="text-[10px] font-semibold text-slate-500">authDomain（選填）</label>
                <input type="text" id="fbAuthDomainInput" placeholder="my-mabi-hub.firebaseapp.com" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
              </div>
              <div>
                <label class="text-[10px] font-semibold text-slate-500">appId（選填）</label>
                <input type="text" id="fbAppIdInput" placeholder="1:123456:web:abcdef" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
              </div>
              <div class="sm:col-span-2">
                <label class="text-[10px] font-semibold text-slate-500">databaseURL（使用 Realtime Database 時必填）</label>
                <input type="text" id="fbDbUrlInput" placeholder="https://my-mabi-hub-default-rtdb.asia-southeast1.firebasedatabase.app" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button type="button" onclick="MabiSync.clearFirebaseConfig()" class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-200 hover:bg-rose-500/15 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-500/20 dark:hover:text-rose-300 transition-colors">
                清除設定（切回純單機）
              </button>
              <button type="button" onclick="MabiSync.saveFirebaseConfigFromModal()" class="px-4 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors">
                💾 儲存並連線雲端
              </button>
            </div>
          </div>

          <!-- 3. Local JSON Export / Import Fallback -->
          <div class="space-y-2 pt-1">
            <div class="text-xs font-extrabold">3. 本機 JSON 備份檔（跨裝置離線保險）</div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="exportJsonBackup()" class="py-2 px-3 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors">
                ⬇ 匯出 JSON 備份
              </button>
              <label class="py-2 px-3 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-center cursor-pointer transition-colors">
                ⬆ 匯入 JSON 還原
                <input type="file" accept=".json,application/json" onchange="importJsonBackup(event)" class="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function ensureSyncModalMounted() {
    let modal = document.getElementById('syncModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'syncModal';
      modal.className =
        'hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3';
      document.body.appendChild(modal);
    }
    if (!modal.dataset.upgradedByMabiSync) {
      modal.innerHTML = getSyncModalInnerHtml();
      modal.dataset.upgradedByMabiSync = '1';
    }
  }

  function populateSyncModalFields() {
    ensureSyncModalMounted();
    const cfg = syncConfig || loadSyncConfig();
    const fb = cfg.firebaseConfig || {};

    document.getElementById('currentSyncIdDisplay').value = cfg.syncId || '';
    document.getElementById('joinSyncIdInput').value = '';
    document.getElementById('chkAutoCloudSync').checked = cfg.autoSync !== false;
    document.getElementById('fbProviderSelect').value = cfg.provider === 'rtdb' ? 'rtdb' : 'firestore';
    document.getElementById('fbApiKeyInput').value = fb.apiKey || '';
    document.getElementById('fbProjectIdInput').value = fb.projectId || '';
    document.getElementById('fbAuthDomainInput').value = fb.authDomain || '';
    document.getElementById('fbAppIdInput').value = fb.appId || '';
    document.getElementById('fbDbUrlInput').value = fb.databaseURL || '';
    const rawPaste = document.getElementById('fbRawPasteInput');
    if (rawPaste) rawPaste.value = '';

    updateSyncIndicators();
  }

  function openSyncModal() {
    populateSyncModalFields();
    openModal('syncModal');
  }

  async function copySyncId() {
    const code = syncConfig?.syncId || document.getElementById('currentSyncIdDisplay')?.value;
    if (!code) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
        showToast(`已複製同步代碼：${code}`, 'emerald');
        return;
      }
    } catch (_) {}

    const input = document.getElementById('currentSyncIdDisplay');
    if (input) {
      input.select();
      input.setSelectionRange(0, 99999);
      try {
        const ok = document.execCommand('copy');
        showToast(ok ? `已複製同步代碼：${code}` : '請手動選取並複製代碼', ok ? 'emerald' : 'amber');
        return;
      } catch (_) {}
    }
    showToast('請手動選取並複製代碼', 'amber');
  }

  function regenerateSyncId() {
    openConfirmModal(
      '產生全新同步代碼',
      '產生新代碼後，本機目前資料會保留並綁定至新的雲端房間代碼（舊雲端房間不會被刪除）。確定要產生新代碼嗎？',
      async () => {
        syncConfig.syncId = generateSyncId();
        persistSyncConfig();
        populateSyncModalFields();
        if (hasValidFirebaseConfig(syncConfig.firebaseConfig)) {
          await connectFirebase({ silentPull: false });
          await pushToCloudManual();
        } else {
          showToast(`已更新本機同步代碼為 ${syncConfig.syncId}`, 'emerald');
        }
      }
    );
  }

  async function joinSyncRoom() {
    const input = document.getElementById('joinSyncIdInput');
    const cleaned = sanitizeSyncId(input ? input.value : '');
    if (!cleaned || cleaned.length < 4) {
      showToast('請輸入至少 4 碼有效的同步代碼', 'rose');
      return;
    }
    syncConfig.syncId = cleaned;
    persistSyncConfig();
    if (input) input.value = '';
    const display = document.getElementById('currentSyncIdDisplay');
    if (display) display.value = cleaned;

    if (hasValidFirebaseConfig(syncConfig.firebaseConfig)) {
      await connectFirebase({ silentPull: false });
      const pulled = await pullFromCloudManual();
      if (syncConfig.autoSync) attachRemoteListener();
      if (!pulled) {
        showToast(`已切換至同步代碼 ${cleaned}（雲端尚無存檔，可點擊推送）`, 'amber');
      }
    } else {
      updateSyncIndicators();
      showToast(`已綁定代碼 ${cleaned}（目前為單機模式，設定 Firebase 後即可拉取雲端）`, 'amber');
    }
  }

  function toggleAutoSync(flag) {
    syncConfig.autoSync = Boolean(flag);
    persistSyncConfig();
    if (syncConfig.autoSync && (fbDb || fbRtdb)) {
      attachRemoteListener();
      showToast('已開啟雲端即時自動同步', 'emerald');
    } else {
      detachRemoteListener();
      showToast('已改為手動推送／拉取模式', 'slate');
    }
  }

  function parseAndFillFirebaseFields() {
    const raw = document.getElementById('fbRawPasteInput')?.value || '';
    const parsed = parseFirebaseConfigInput(raw);
    if (!parsed) {
      showToast('無法解析設定碼，請確認包含 apiKey 與 projectId / databaseURL', 'rose');
      return;
    }
    document.getElementById('fbApiKeyInput').value = parsed.apiKey || '';
    document.getElementById('fbProjectIdInput').value = parsed.projectId || '';
    document.getElementById('fbAuthDomainInput').value = parsed.authDomain || '';
    document.getElementById('fbAppIdInput').value = parsed.appId || '';
    document.getElementById('fbDbUrlInput').value = parsed.databaseURL || '';
    if (parsed.databaseURL && !parsed.projectId) {
      document.getElementById('fbProviderSelect').value = 'rtdb';
    }
    const details = document.getElementById('fbQuickPasteDetails');
    if (details) details.open = false;
    showToast('已自動解析並填入 Firebase 設定欄位，請點「儲存並連線雲端」', 'emerald');
  }

  async function saveFirebaseConfigFromModal() {
    const provider = document.getElementById('fbProviderSelect').value === 'rtdb' ? 'rtdb' : 'firestore';
    const apiKey = document.getElementById('fbApiKeyInput').value.trim();
    const projectId = document.getElementById('fbProjectIdInput').value.trim();
    const authDomain = document.getElementById('fbAuthDomainInput').value.trim();
    const appId = document.getElementById('fbAppIdInput').value.trim();
    const databaseURL = document.getElementById('fbDbUrlInput').value.trim();

    if (!apiKey) {
      showToast('請填入 Firebase apiKey', 'rose');
      return;
    }
    if (provider === 'firestore' && !projectId) {
      showToast('使用 Cloud Firestore 時請填入 projectId', 'rose');
      return;
    }
    if (provider === 'rtdb' && !databaseURL && !projectId) {
      showToast('使用 Realtime Database 時請填入 databaseURL 或 projectId', 'rose');
      return;
    }

    syncConfig.provider = provider;
    syncConfig.firebaseConfig = {
      apiKey,
      projectId: projectId || undefined,
      authDomain: authDomain || (projectId ? `${projectId}.firebaseapp.com` : undefined),
      appId: appId || undefined,
      databaseURL: databaseURL || undefined,
    };
    persistSyncConfig();

    const ok = await connectFirebase({ silentPull: true });
    if (ok) {
      showToast('Firebase 雲端同步已連線生效！', 'emerald');
    }
  }

  function clearFirebaseConfig() {
    openConfirmModal(
      '切回純本機單機模式',
      '確定要清除本機儲存的 Firebase 連線設定嗎？（您的角色、倉庫與符文資料均完整保留於本機瀏覽器中）',
      () => {
        detachRemoteListener();
        fbDb = null;
        fbRtdb = null;
        syncConfig.firebaseConfig = null;
        persistSyncConfig();
        populateSyncModalFields();
        setSyncStatus('offline', '💾 已切回純本機離線存檔模式（mabi_mobile_hub_v1）。');
        showToast('已清除 Firebase 設定，目前為純本機存檔模式', 'slate');
      }
    );
  }

  function exportJsonBackup() {
    try {
      const payload = JSON.stringify(state, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
        d.getDate()
      ).padStart(2, '0')}`;
      a.href = url;
      a.download = `mabi_mobile_hub_backup_${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('已匯出 JSON 完整備份檔！', 'emerald');
    } catch (err) {
      showToast('匯出失敗，請稍後再試', 'rose');
    }
  }

  function importJsonBackup(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        state = ensureBaseStateIntegrity(imported);
        saveState({ immediateCloud: true });
        applyTheme();
        notifyStateListeners('import');
        closeModal('syncModal');
        showToast('已成功還原 JSON 備份資料！', 'emerald');
      } catch (err) {
        showToast('JSON 檔案格式不正確，無法還原', 'rose');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  // ===========================================================================
  // Initialization & Cross-Tab Synchronization
  // ===========================================================================
  function notifyStateListeners(source = 'local') {
    stateListeners.forEach((fn) => {
      try {
        fn(state, source);
      } catch (err) {
        console.error('[MabiSync] State listener error:', err);
      }
    });
  }

  function init(options = {}) {
    if (typeof options.normalizeState === 'function') {
      normalizers.push(options.normalizeState);
    }
    if (typeof options.onStateChange === 'function') {
      stateListeners.push(options.onStateChange);
    }
    if (typeof options.onSyncStatusChange === 'function') {
      statusListeners.push(options.onSyncStatusChange);
    }

    syncConfig = loadSyncConfig();
    const { data, migratedFrom } = readRawLocalState();
    state = ensureBaseStateIntegrity(data);
    persistLocalState();

    applyTheme();
    ensureConfirmModalMounted();
    ensureSyncModalMounted();
    updateSyncIndicators();

    if (migratedFrom) {
      console.info(`[MabiSync] Seamlessly migrated state from ${migratedFrom} -> ${STORAGE_KEY}`);
    }

    // Cross-tab live synchronization when index.html and runes.html are open together
    if (!window.__mabiSyncStorageBound) {
      window.__mabiSyncStorageBound = true;
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            const incoming = JSON.parse(e.newValue);
            if (Number(incoming?.updatedAt || 0) !== Number(state?.updatedAt || 0)) {
              state = ensureBaseStateIntegrity(incoming);
              applyTheme();
              notifyStateListeners('storage');
            }
          } catch (_) {}
        } else if (e.key === SYNC_CFG_KEY && e.newValue) {
          try {
            syncConfig = JSON.parse(e.newValue);
            updateSyncIndicators();
          } catch (_) {}
        }
      });

      window.addEventListener('online', () => {
        if (hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
          connectFirebase({ silentPull: true });
        }
      });
      window.addEventListener('offline', () => {
        setSyncStatus('offline', '📡 網路已中斷，自動切換至本機離線存檔模式。');
      });
    }

    // Kick off optional Firebase connection asynchronously without blocking page render
    connectFirebase({ silentPull: true });

    return state;
  }

  function getState() {
    return state;
  }

  function replaceState(nextState, immediateCloud = false) {
    state = ensureBaseStateIntegrity(nextState);
    saveState({ immediateCloud });
    applyTheme();
    notifyStateListeners('replace');
    return state;
  }

  const MabiSync = {
    STORAGE_KEY,
    SYNC_CFG_KEY,
    DEFAULT_CHARACTERS,
    init,
    getState,
    replaceState,
    saveState,
    applyTheme,
    toggleTheme,
    escapeHtml,
    deepClone,
    showToast,
    openModal,
    closeModal,
    openConfirmModal,
    openSyncModal,
    copySyncId,
    regenerateSyncId,
    joinSyncRoom,
    toggleAutoSync,
    parseAndFillFirebaseFields,
    saveFirebaseConfigFromModal,
    clearFirebaseConfig,
    pushToCloudManual,
    pullFromCloudManual,
    exportJsonBackup,
    importJsonBackup,
    getSyncConfig: () => syncConfig,
    getSyncStatus: () => ({ status: syncStatus, message: syncMessage }),
  };

  window.MabiSync = MabiSync;

  // Expose common modal/sync functions globally for inline onclick attributes
  Object.assign(window, {
    openModal,
    closeModal,
    openConfirmModal,
    openSyncModal,
    copySyncId,
    joinSyncRoom,
    exportJsonBackup,
    importJsonBackup,
    toggleTheme,
  });
})();

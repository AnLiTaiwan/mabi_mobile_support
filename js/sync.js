/**
 * Mabinogi Mobile Hub — Shared Local + BYO Firebase Cloud Sync Engine
 * Shared by index.html & runes.html
 * Works offline via file:/// and online on GitHub Pages / Google Sites (no build step).
 */
(function () {
  'use strict';

  // 顯示於頁首標題旁的語意化版本號（每次更新必調整，依最高變更層級進位：大改版 MAJOR > 新功能 MINOR > Bug修復 PATCH）
  const APP_VERSION = 'v1.0.0';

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
    { id: 'c_main', name: '本尊', tag: '本尊', classId: 'warrior' },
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

  // Firebase runtime handles & stale-tab protection state
  let fbSdk = null;
  let fbApp = null;
  let fbDb = null;
  let fbRtdb = null;
  let unsubscribeRemote = null;
  let isApplyingRemote = false;
  let pushDebounceTimer = null;
  let confirmCallback = null;
  let initialCloudSyncSettled = false;
  let isReconcilingCloud = false;
  let activeReconcilePromise = null;
  let lastCloudCheckAt = 0;
  let lastHiddenAt = 0;
  let pendingConflictRecord = null;
  let inFlightPushUpdatedAt = 0;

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
      emerald: 'bg-mana-btn text-white',
      teal: 'bg-jade text-ink-inverse',
      amber: 'bg-gold-btn text-gold-on',
      rose: 'bg-ruby-btn text-white',
      sky: 'bg-crystal-btn text-white',
      slate: 'bg-elevated text-ink',
    };
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-2.5 px-toast text-xs sm:text-sm font-bold text-center transition-all duration-150 ${
      toneMap[tone] || toneMap.emerald
    }`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => el.remove(), 220);
    }, 2500);
  }

  let lastModalTriggerEl = null;

  function openModal(id) {
    if (id === 'syncModal') ensureSyncModalMounted();
    if (id === 'confirmModal') ensureConfirmModalMounted();
    if (id === 'cloudConflictModal') ensureCloudConflictModalMounted();
    if (id === 'onboardingModal') ensureOnboardingModalMounted();
    const el = document.getElementById(id);
    if (!el) return;
    if (document.activeElement && document.activeElement !== document.body) {
      lastModalTriggerEl = document.activeElement;
    }
    el.classList.remove('hidden');
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        const firstFocusable =
          el.querySelector(
            'input:not([type="hidden"]):not([readonly]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)'
          ) || el.querySelector('button:not(:disabled)');
        if (firstFocusable && typeof firstFocusable.focus === 'function') {
          firstFocusable.focus();
        }
      });
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    if (
      lastModalTriggerEl &&
      typeof lastModalTriggerEl.focus === 'function' &&
      document.contains(lastModalTriggerEl)
    ) {
      const target = lastModalTriggerEl;
      lastModalTriggerEl = null;
      target.focus();
    }
  }

  function ensureConfirmModalMounted() {
    let modal = document.getElementById('confirmModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'confirmModal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'confirmModalTitle');
      modal.className =
        'hidden fixed inset-0 z-[75] px-modal-backdrop flex items-center justify-center p-3';
      modal.innerHTML = `
        <div class="px-modal-shell w-full max-w-sm p-4 space-y-3">
          <h3 id="confirmModalTitle" class="text-sm font-extrabold font-display tracking-wide">▶ 確認操作</h3>
          <p id="confirmModalMessage" class="text-xs text-ink-sub leading-relaxed"></p>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" onclick="closeModal('confirmModal')" class="px-btn px-btn-neutral px-3 py-1.5 text-xs">取消</button>
            <button type="button" id="confirmModalOkBtn" class="px-btn px-btn-danger px-3.5 py-1.5 text-xs">確定</button>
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

  function summarizeStateForConflict(rawPayload) {
    try {
      const obj = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : rawPayload;
      const chars = Array.isArray(obj?.characters) ? obj.characters : [];
      const names = chars
        .slice(0, 4)
        .map((c) => c?.name || '未命名')
        .join('、');
      const more = chars.length > 4 ? ` 等 ${chars.length} 位` : ` 共 ${chars.length} 位`;
      return chars.length > 0 ? `${names}（${more}）` : '尚無角色資料';
    } catch (_) {
      return '雲端存檔資料';
    }
  }

  function formatTimestampZh(ts) {
    const n = Number(ts || 0);
    if (!n || !Number.isFinite(n)) return '尚未與此雲端代碼同步';
    try {
      return new Date(n).toLocaleString('zh-TW', { hour12: false });
    } catch (_) {
      return new Date(n).toISOString();
    }
  }

  function ensureCloudConflictModalMounted() {
    let modal = document.getElementById('cloudConflictModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cloudConflictModal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'cloudConflictModalTitle');
      modal.className =
        'hidden fixed inset-0 z-[78] px-modal-backdrop flex items-center justify-center p-3';
      modal.innerHTML = `
        <div class="px-modal-shell w-full max-w-md p-4 space-y-3.5">
          <div class="flex items-start justify-between gap-2 border-b-2 border-line pb-2.5">
            <div>
              <h3 id="cloudConflictModalTitle" class="text-sm sm:text-base font-extrabold font-display tracking-wide text-gold-ink">雲端新版本保護（已攔截舊分頁覆蓋）</h3>
              <p class="text-[11px] text-ink-muted mt-0.5">偵測到其他裝置已更新雲端存檔，系統已自動暫停舊分頁覆蓋。</p>
            </div>
          </div>
          <p class="text-xs text-ink-sub leading-relaxed">
            雲端目前有比此分頁上次同步時更新的存檔（例如您在電腦版更新過資料），而此分頁也有未同步的本機操作。請選擇要保留哪一份資料：
          </p>
          <div class="p-3 px-slot space-y-2 text-xs">
            <div class="space-y-0.5">
              <div class="font-extrabold text-mana-ink">雲端最新存檔（其他裝置）</div>
              <div id="conflictCloudMeta" class="text-[11px] text-ink-sub font-mono"></div>
            </div>
            <div class="border-t border-line pt-2 space-y-0.5">
              <div class="font-extrabold text-gold-ink">此分頁本機狀態</div>
              <div id="conflictLocalMeta" class="text-[11px] text-ink-sub font-mono"></div>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row-reverse items-stretch sm:items-center justify-start gap-2 pt-1">
            <button type="button" id="btnConflictUseCloud" onclick="MabiSync.resolveCloudConflictUseCloud()" class="px-btn px-btn-primary px-3.5 py-2 text-xs font-extrabold flex-1">
              ⬇ 載入雲端最新資料（推薦）
            </button>
            <button type="button" id="btnConflictForceLocal" onclick="MabiSync.resolveCloudConflictForceLocal()" class="px-btn px-btn-danger-soft px-3 py-2 text-xs font-bold">
              ⬆ 強制以本機覆蓋雲端
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
  }

  function openCloudConflictModal(remoteRecord) {
    if (!remoteRecord || !remoteRecord.payload) return;
    pendingConflictRecord = remoteRecord;
    if (pushDebounceTimer) {
      clearTimeout(pushDebounceTimer);
      pushDebounceTimer = null;
    }
    ensureCloudConflictModalMounted();
    const cloudMetaEl = document.getElementById('conflictCloudMeta');
    const localMetaEl = document.getElementById('conflictLocalMeta');
    const knownBaseTs = getKnownRemoteBaseTs();
    if (cloudMetaEl) {
      cloudMetaEl.textContent = `更新時間：${formatTimestampZh(remoteRecord.updatedAt)} ｜ 角色：${summarizeStateForConflict(
        remoteRecord.payload
      )}`;
    }
    if (localMetaEl) {
      localMetaEl.textContent = `上次同步基底：${formatTimestampZh(knownBaseTs)} ｜ 角色：${summarizeStateForConflict(
        state
      )}`;
    }
    setSyncStatus(
      'error',
      `偵測到雲端有其他裝置較新的存檔（${formatTimestampZh(remoteRecord.updatedAt)}），已攔截舊分頁自動覆蓋。`
    );
    openModal('cloudConflictModal');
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

    const resolvedSyncId = sanitizeSyncId(parsed?.syncId) || legacySyncId || generateSyncId();
    const parsedRemoteSyncId = sanitizeSyncId(parsed?.lastRemoteSyncId);
    const sameRoom = !parsedRemoteSyncId || parsedRemoteSyncId === resolvedSyncId;

    const cfg = {
      syncId: resolvedSyncId,
      provider: parsed?.provider === 'rtdb' ? 'rtdb' : 'firestore',
      autoSync: parsed?.autoSync !== false,
      lastSyncedAt: parsed?.lastSyncedAt || null,
      lastRemoteUpdatedAt: sameRoom ? Number(parsed?.lastRemoteUpdatedAt) || 0 : 0,
      lastRemoteSyncId: sameRoom && parsed?.lastRemoteUpdatedAt ? resolvedSyncId : parsedRemoteSyncId || '',
      hasUnsyncedUserEdit: Boolean(parsed?.hasUnsyncedUserEdit),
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

  const TASK_REGION_ORDER = [
    '堤爾克那',
    '希德斯特',
    '杜加德走廊',
    '杜巴頓',
    '庫漢',
    '萊爾特丘陵',
    '班克爾',
    '山米爾平原',
    '艾明馬夏',
    '塔爾汀',
    '塔拉',
    '卡普港',
    '貝爾法斯特',
  ];

  const NON_TOWN_REGION_LABEL = '選單／野外';

  function getLocationRegionRank(locText, unknownRank = 500) {
    const clean = String(locText || '').trim();
    const idx = TASK_REGION_ORDER.findIndex((r) => clean.includes(r));
    return idx >= 0 ? idx : unknownRank;
  }

  function extractTaskRegionInfo(task) {
    const rawNpc = String(task?.npc || '').trim();
    const rawTitle = String(task?.title || '').trim();

    if (rawNpc) {
      const firstSeg = rawNpc.split('、')[0].trim();
      if (/^[^/→]+\/[^/→]+$/.test(firstSeg)) {
        const [locPart, npcPart] = firstSeg.split('/').map((s) => s.trim());
        const idx = TASK_REGION_ORDER.findIndex((r) => locPart.includes(r));
        return {
          region: idx >= 0 ? TASK_REGION_ORDER[idx] : locPart || NON_TOWN_REGION_LABEL,
          npcName: npcPart || '',
          isTown: true,
          regionRank: idx >= 0 ? idx : 500,
        };
      }
      const npcStartIdx = TASK_REGION_ORDER.findIndex((r) => rawNpc.startsWith(r));
      if (npcStartIdx >= 0) {
        return {
          region: TASK_REGION_ORDER[npcStartIdx],
          npcName: '',
          isTown: true,
          regionRank: npcStartIdx,
        };
      }
    }

    if (rawTitle) {
      const titleIdx = TASK_REGION_ORDER.findIndex(
        (r) => rawTitle.startsWith(r) || rawTitle.includes(r)
      );
      if (titleIdx >= 0) {
        const rest = rawTitle.startsWith(TASK_REGION_ORDER[titleIdx])
          ? rawTitle.slice(TASK_REGION_ORDER[titleIdx].length).trim()
          : '';
        const maybeNpc = rest ? rest.split(/\s+/)[0] : '';
        return {
          region: TASK_REGION_ORDER[titleIdx],
          npcName: maybeNpc,
          isTown: true,
          regionRank: titleIdx,
        };
      }
    }

    return {
      region: NON_TOWN_REGION_LABEL,
      npcName: '',
      isTown: false,
      regionRank: 999,
    };
  }

  function normalizeNpcLocationOrder(npcText) {
    const raw = String(npcText || '').trim();
    if (!raw || !raw.includes('/')) return raw;
    const parts = raw
      .split('、')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length <= 1 || !parts.every((p) => /^[^/→]+\/[^/→]+$/.test(p))) {
      return raw;
    }
    return parts
      .map((seg, i) => ({
        seg,
        rank: getLocationRegionRank(seg.split('/')[0], 500),
        i,
      }))
      .sort((a, b) => a.rank - b.rank || a.i - b.i)
      .map((x) => x.seg)
      .join('、');
  }

  function getTaskRegionSortKey(task, originalIndex = 0) {
    const typeRank = task?.type === 'daily' ? 0 : 1;
    const info = extractTaskRegionInfo(task);
    const rawNpc = String(task?.npc || '').trim();
    const segments = rawNpc
      ? rawNpc
          .split('、')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const isMultiLoc =
      segments.length > 1 && segments.every((p) => /^[^/→]+\/[^/→]+$/.test(p));
    const secondaryRank = isMultiLoc
      ? getLocationRegionRank(segments[1].split('/')[0], 500)
      : info.regionRank;

    return {
      typeRank,
      hasNpcRank: info.isTown ? 0 : 1,
      primaryRegionRank: info.regionRank,
      segmentCount: isMultiLoc ? segments.length : 1,
      secondaryRegionRank: secondaryRank,
      npcName: info.npcName,
      region: info.region,
      originalIndex,
    };
  }

  function sortTasksByMode(tasks, mode = 'type_region', options = {}) {
    if (!Array.isArray(tasks)) return [];
    if (mode === 'custom') return [...tasks];

    const isCompletedFn =
      typeof options.isCompletedFn === 'function' ? options.isCompletedFn : null;

    // Track first appearance index of each (region + npcName) pair so same-NPC daily+weekly tasks stay adjacent in region modes
    const npcOrderMap = new Map();
    const entries = tasks.map((task, idx) => {
      const key = getTaskRegionSortKey(task, idx);
      const npcGroupKey = `${key.region}::${key.npcName || task?.id || idx}`;
      if (!npcOrderMap.has(npcGroupKey)) {
        npcOrderMap.set(npcGroupKey, idx);
      }
      return {
        task,
        key,
        npcGroupIdx: npcOrderMap.get(npcGroupKey),
        doneRank: isCompletedFn ? (isCompletedFn(task) ? 1 : 0) : 0,
      };
    });

    entries.sort((a, b) => {
      const ka = a.key;
      const kb = b.key;

      if (mode === 'region_asc') {
        return (
          ka.hasNpcRank - kb.hasNpcRank ||
          ka.primaryRegionRank - kb.primaryRegionRank ||
          a.npcGroupIdx - b.npcGroupIdx ||
          ka.typeRank - kb.typeRank ||
          ka.originalIndex - kb.originalIndex
        );
      }

      if (mode === 'region_desc') {
        return (
          ka.hasNpcRank - kb.hasNpcRank ||
          (ka.hasNpcRank === 0 ? kb.primaryRegionRank - ka.primaryRegionRank : 0) ||
          a.npcGroupIdx - b.npcGroupIdx ||
          ka.typeRank - kb.typeRank ||
          ka.originalIndex - kb.originalIndex
        );
      }

      if (mode === 'uncompleted') {
        return (
          a.doneRank - b.doneRank ||
          ka.typeRank - kb.typeRank ||
          ka.hasNpcRank - kb.hasNpcRank ||
          ka.primaryRegionRank - kb.primaryRegionRank ||
          ka.originalIndex - kb.originalIndex
        );
      }

      if (mode === 'title_asc') {
        const cmp = String(a.task?.title || '').localeCompare(
          String(b.task?.title || ''),
          'zh-Hant'
        );
        return (
          cmp ||
          ka.typeRank - kb.typeRank ||
          ka.originalIndex - kb.originalIndex
        );
      }

      // Default: 'type_region' (Daily -> Weekly, then Erinn region North -> South)
      return (
        ka.typeRank - kb.typeRank ||
        ka.hasNpcRank - kb.hasNpcRank ||
        ka.primaryRegionRank - kb.primaryRegionRank ||
        ka.segmentCount - kb.segmentCount ||
        ka.secondaryRegionRank - kb.secondaryRegionRank ||
        ka.originalIndex - kb.originalIndex
      );
    });

    return entries.map((entry) => entry.task);
  }

  function sortTasksByTypeAndRegion(tasks) {
    return sortTasksByMode(tasks, 'type_region');
  }

  function createBaseHubState() {
    const now = new Date();
    return {
      version: 7,
      updatedAt: 0,
      onboardingCompleted: false,
      selectedCharId: DEFAULT_CHARACTERS[0].id,
      settings: {
        resetHour: 6,
        resetMinute: 0,
        weeklyDay: 1,
        theme: 'dark',
        hideCompleted: false,
        taskSortMode: 'type_region', // 'type_region' | 'region_asc' | 'region_desc' | 'uncompleted' | 'title_asc' | 'custom'
        abyssHoleAnchorIso: '2026-12-16T06:35:00.000Z', // 2026-12-16 15:35 JST (14:35 TST)
        abyssHoleTz: 'auto', // 'auto' | 'Asia/Tokyo' | 'Asia/Taipei'
      },
      lastReset: {
        dailyKey: '',
        weeklyKey: '',
        dailyAt: now.toISOString(),
        weeklyAt: now.toISOString(),
      },
      characters: deepClone(DEFAULT_CHARACTERS),
      checks: {},
      charIgnoredTasks: {},
      inventory: {
        shared: {},
        chars: {},
      },
      runeParams: {
        baseCritRate: 28,
        baseCritDmg: 190,
        combatMode: 'party',
      },
      charRuneParams: {},
      charRunes: {},
      charOwnedRunes: {},
      charPinnedRunes: {},
      ownedRunes: [],
      iconSignatures: [],
    };
  }

  function isUntouchedLegacyDemo(raw) {
    if (!raw || typeof raw !== 'object') return false;
    if (raw.onboardingCompleted === true || Number(raw.version || 0) >= 7) return false;

    const chars = Array.isArray(raw.characters) ? raw.characters : [];
    if (chars.length !== 4) return false;
    const charSig = chars.map((c) => `${c.id}:${c.name}:${c.tag}:${c.classId || ''}`).join('|');
    if (
      charSig !==
      'c_main:本尊:本尊:fighter|c_alt1:分身一號:換物工具人:swordmaster|c_alt2:分身二號:掛採分身:icemage|c_alt3:分身三號:加工備料:bard'
    ) {
      return false;
    }

    const hasCheckedTasks = Object.values(raw.checks || {}).some(
      (m) => m && typeof m === 'object' && Object.values(m).some(Boolean)
    );
    if (hasCheckedTasks) return false;

    const shared = raw.inventory?.shared || {};
    const charInv = raw.inventory?.chars || {};
    const sharedKeys = Object.keys(shared);
    const charInvKeys = Object.keys(charInv);
    const isEmptyInv = sharedKeys.length === 0 && charInvKeys.length === 0;
    const isExactDemoInv =
      sharedKeys.length === 25 &&
      shared.i_ingot_alloy === 81 &&
      shared.i_parts === 360 &&
      shared.i_redherb === 150 &&
      charInvKeys.length === 1 &&
      charInv.c_main?.i_lifestone === 28 &&
      Object.keys(charInv.c_main || {}).length === 1;
    if (!isEmptyInv && !isExactDemoInv) return false;

    const cr = raw.charRunes || {};
    const crKeys = Object.keys(cr);
    if (crKeys.length === 0) return true;
    if (crKeys.length === 1 && crKeys[0] === 'c_main') {
      const mainSlots = cr.c_main || {};
      if (Object.keys(mainSlots).length === 0) return true;
      const defaultPreset = (window.MabiRunesData?.RUNE_PRESETS || []).find(
        (p) => p.classId === 'fighter' && p.season === 'S1'
      );
      if (defaultPreset) {
        const expected = defaultPreset.slots || {};
        const aKeys = Object.keys(mainSlots).sort();
        const bKeys = Object.keys(expected).sort();
        if (
          aKeys.length === bKeys.length &&
          aKeys.every((k, i) => k === bKeys[i] && mainSlots[k] === expected[k])
        ) {
          return true;
        }
      }
    }
    return false;
  }

  function ensureBaseStateIntegrity(raw) {
    const base = createBaseHubState();
    if (!raw || typeof raw !== 'object' || isUntouchedLegacyDemo(raw)) {
      return applyNormalizers(base);
    }

    const merged = {
      ...base,
      ...raw,
      onboardingCompleted:
        raw.onboardingCompleted !== undefined ? Boolean(raw.onboardingCompleted) : true,
      settings: { ...base.settings, ...(raw.settings || {}) },
      lastReset: { ...base.lastReset, ...(raw.lastReset || {}) },
      inventory: {
        shared: { ...(raw.inventory?.shared || {}) },
        chars: { ...(raw.inventory?.chars || {}) },
      },
      runeParams: { ...base.runeParams, ...(raw.runeParams || {}) },
      charRuneParams: { ...(raw.charRuneParams || {}) },
      charRunes: { ...(raw.charRunes || {}) },
      charOwnedRunes: { ...(raw.charOwnedRunes || {}) },
      charPinnedRunes: { ...(raw.charPinnedRunes || {}) },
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
        classId: String(c.classId || 'warrior'),
      }));
    }

    if (!merged.characters.some((c) => c.id === merged.selectedCharId)) {
      merged.selectedCharId = merged.characters[0].id;
    }

    if (!merged.checks || typeof merged.checks !== 'object') {
      merged.checks = {};
    }

    if (!merged.charIgnoredTasks || typeof merged.charIgnoredTasks !== 'object') {
      merged.charIgnoredTasks = {};
    } else {
      const validCharSet = new Set(merged.characters.map((c) => c.id));
      const cleanIgnored = {};
      Object.keys(merged.charIgnoredTasks).forEach((cid) => {
        if (!validCharSet.has(cid)) return;
        const map = merged.charIgnoredTasks[cid];
        if (map && typeof map === 'object') {
          const sub = {};
          Object.keys(map).forEach((tid) => {
            if (map[tid]) sub[tid] = true;
          });
          if (Object.keys(sub).length > 0) cleanIgnored[cid] = sub;
        }
      });
      merged.charIgnoredTasks = cleanIgnored;
    }

    // One-time cleanup: remove legacy offline crafting daily task (t_d6) from persisted states
    if (!merged.removedOfflineCraftTaskV1) {
      if (Array.isArray(merged.tasks)) {
        merged.tasks = merged.tasks.filter(
          (t) => t && t.id !== 't_d6' && !String(t.title || '').includes('離線掛加工')
        );
      }
      Object.keys(merged.checks).forEach((cid) => {
        if (merged.checks[cid] && typeof merged.checks[cid] === 'object') {
          delete merged.checks[cid].t_d6;
        }
      });
      merged.removedOfflineCraftTaskV1 = true;
    }

    // One-time task update (2026-12): add daily 週幾地下城, rename t_w6 to 深淵, add 團隊副本 & 會員兼職
    if (!merged.migratedTasksV2_202612 && Array.isArray(merged.tasks)) {
      const hasWeekdayDungeon = merged.tasks.some(
        (t) => t && (t.id === 't_d_weekday' || String(t.title || '').includes('週幾地下城'))
      );
      if (!hasWeekdayDungeon) {
        const weekdayTask = {
          id: 't_d_weekday',
          type: 'daily',
          title: '週幾地下城',
          npc: '選單 → 兼職 → 週幾地下城（Lv.32+）',
          content: '一四：閃耀洞穴(金幣)｜二五：璀璨宅邸(寶石)｜三六：燦爛遺跡(再燃燒催化劑)｜日：三選一',
          note: '每日限入場 1 次（06:00 換日），可用金幣額外領最多 3 次戰利品',
        };
        let lastDailyIdx = -1;
        merged.tasks.forEach((t, i) => {
          if (t && t.type === 'daily') lastDailyIdx = i;
        });
        if (lastDailyIdx >= 0) {
          merged.tasks.splice(lastDailyIdx + 1, 0, weekdayTask);
        } else {
          merged.tasks.unshift(weekdayTask);
        }
      }

      const legacyAbyss = merged.tasks.find(
        (t) => t && (t.id === 't_w6' || String(t.title || '').includes('高獎勵週常'))
      );
      if (legacyAbyss) {
        if (String(legacyAbyss.title || '').includes('高獎勵週常')) {
          legacyAbyss.title = '深淵';
          if (!legacyAbyss.npc || legacyAbyss.npc === '每週副本入口') {
            legacyAbyss.npc = '選單 → 深淵（Lv.65+）';
          }
          if (!legacyAbyss.content || legacyAbyss.content === '賺金幣、零件與分身自用魔力石') {
            legacyAbyss.content = '每週 3 次通關戰利品＋領每週結算獎勵（化石袋／特殊貨幣）';
          }
          if (!legacyAbyss.note || legacyAbyss.note === '依各分身戰力挑打得過的難度') {
            legacyAbyss.note = '每週一 06:00 重置，依各分身戰力挑戰最高難度';
          }
        }
      } else if (!merged.tasks.some((t) => t && String(t.title || '').trim() === '深淵')) {
        merged.tasks.push({
          id: 't_w6',
          type: 'weekly',
          title: '深淵',
          npc: '選單 → 深淵（Lv.65+）',
          content: '每週 3 次通關戰利品＋領每週結算獎勵（化石袋／特殊貨幣）',
          note: '每週一 06:00 重置，依各分身戰力挑戰最高難度',
        });
      }

      if (
        !merged.tasks.some(
          (t) =>
            t &&
            (t.id === 't_w7' ||
              String(t.id || '').startsWith('t_w7_') ||
              String(t.title || '').includes('團隊副本'))
        )
      ) {
        merged.tasks.push({
          id: 't_w7',
          type: 'weekly',
          title: '團隊副本',
          npc: '選單 → 團隊副本',
          content: '格里斯貝恩／白魅魔（每角色每週 1 次通關戰利品）',
          note: '各難度共用每週 1 次獎勵次數，每週一 06:00 重置',
        });
      }

      if (!merged.tasks.some((t) => t && (t.id === 't_w8' || String(t.title || '').trim() === '會員兼職'))) {
        merged.tasks.push({
          id: 't_w8',
          type: 'weekly',
          title: '會員兼職',
          npc: '選單 → 兼職（生活會員專屬）',
          content: '每角色每週 1 次 → 會員兼職謝禮箱（金塊／金幣）',
          note: '謝禮箱可存入公用保管箱集中給本尊，每週一 06:00 重置',
        });
      }

      merged.migratedTasksV2_202612 = true;
    }

    // One-time task update (2026-12 v3): add multi-count weekly tasks 黑色坑洞 (13次) & 召喚結界 (7次)
    if (!merged.migratedTasksV3_BlackHoleBarrier && Array.isArray(merged.tasks)) {
      const existingBlackHole = merged.tasks.find(
        (t) => t && (t.id === 't_w9' || String(t.title || '').includes('黑色坑洞'))
      );
      if (!existingBlackHole) {
        merged.tasks.push({
          id: 't_w9',
          type: 'weekly',
          title: '黑色坑洞',
          maxCount: 13,
          npc: '各狩獵場隨機出現（除狼之森林外）',
          content: '每週共 13 次探險獎勵（符文／寶石／裝備戰利品）',
          note: '亦可開啟無主的黑色坑洞戰利品扣次，每週一 06:00 重置',
        });
      } else if (!existingBlackHole.maxCount || Number(existingBlackHole.maxCount) < 2) {
        existingBlackHole.maxCount = 13;
      }

      const existingBarrier = merged.tasks.find(
        (t) => t && (t.id === 't_w10' || String(t.title || '').includes('召喚結界'))
      );
      if (!existingBarrier) {
        merged.tasks.push({
          id: 't_w10',
          type: 'weekly',
          title: '召喚結界',
          maxCount: 7,
          npc: '各狩獵場每整點出現（不祥的召喚結界）',
          content: '每週共 7 次首領戰利品（符文／寶石等）',
          note: '亦可開啟無主的召喚結界戰利品扣次，每週一 06:00 重置',
        });
      } else if (!existingBarrier.maxCount || Number(existingBarrier.maxCount) < 2) {
        existingBarrier.maxCount = 7;
      }

      merged.migratedTasksV3_BlackHoleBarrier = true;
    }

    // One-time task update (2026-12 v4): add weekly 採買強化秘藥乳化劑 (t_w11)
    if (!merged.migratedTasksV4_Emulsifier && Array.isArray(merged.tasks)) {
      const hasEmulsifier = merged.tasks.some(
        (t) => t && (t.id === 't_w11' || String(t.title || '').includes('強化秘藥乳化劑'))
      );
      if (!hasEmulsifier) {
        const emulsifierTask = {
          id: 't_w11',
          type: 'weekly',
          title: '採買強化秘藥乳化劑',
          npc: '史帝華的魔法教室／麗莎的魔法教室',
          content: '每週限購強化秘藥乳化劑（製作混合強化秘藥材料）',
          note: '可使用公用保管箱！各分身買滿丟公用倉集中給本尊',
        };
        const afterShopIdx = merged.tasks.findIndex((t) => t && t.id === 't_w2');
        if (afterShopIdx >= 0) {
          merged.tasks.splice(afterShopIdx + 1, 0, emulsifierTask);
        } else {
          merged.tasks.push(emulsifierTask);
        }
      }
      merged.migratedTasksV4_Emulsifier = true;
    }

    // One-time task update (2026-12 v5): Scheme A — split Black Hole into Daily 1x + Weekly Bonus 7x, label Barrier 7x
    if (!merged.migratedTasksV5_SplitBlackHole && Array.isArray(merged.tasks)) {
      const hasDailyBlackHole = merged.tasks.some(
        (t) =>
          t &&
          (t.id === 't_d_blackhole' ||
            (t.type === 'daily' && String(t.title || '').includes('黑色坑洞')))
      );
      if (!hasDailyBlackHole) {
        const dailyBhTask = {
          id: 't_d_blackhole',
          type: 'daily',
          title: '黑色坑洞（每日免費 1 次）',
          npc: '各狩獵場隨機出現（除狼之森林外）',
          content: '清掉每日免費 1 次探險（優先扣除，未打隔日 06:00 自動消失）',
          note: '亦可開無主的黑色坑洞戰利品扣次；打完當日 1 次後再進才會扣每週超額',
        };
        let lastDailyIdx = -1;
        merged.tasks.forEach((t, i) => {
          if (t && t.type === 'daily') lastDailyIdx = i;
        });
        if (lastDailyIdx >= 0) {
          merged.tasks.splice(lastDailyIdx + 1, 0, dailyBhTask);
        } else {
          merged.tasks.unshift(dailyBhTask);
        }
      }

      const weeklyBh = merged.tasks.find(
        (t) =>
          t &&
          (t.id === 't_w9' ||
            (t.type === 'weekly' && String(t.title || '').includes('黑色坑洞')))
      );
      if (weeklyBh) {
        weeklyBh.title = '黑色坑洞（每週超額 7 次）';
        weeklyBh.maxCount = 7;
        weeklyBh.npc = '各狩獵場隨機出現（當日免費 1 次用完後扣除）';
        weeklyBh.content = '每週共 7 次超額探險獎勵（整週任意時間皆可消化）';
        weeklyBh.note = '每週一 06:00 重置；通往深淵的黑色坑洞（紫洞）不扣探險次數';
        Object.keys(merged.checks || {}).forEach((cid) => {
          const v = merged.checks[cid]?.[weeklyBh.id];
          if (typeof v === 'number' && v > 7) {
            merged.checks[cid][weeklyBh.id] = 7;
          }
        });
      }

      const weeklyBarrier = merged.tasks.find(
        (t) =>
          t &&
          (t.id === 't_w10' ||
            (t.type === 'weekly' && String(t.title || '').includes('召喚結界')))
      );
      if (weeklyBarrier) {
        weeklyBarrier.title = '召喚結界（每週 7 次）';
        weeklyBarrier.maxCount = 7;
      }

      merged.migratedTasksV5_SplitBlackHole = true;
    }

    // One-time task update (2026-12 v6): add weekly rawhide shop sweep + Light Armor & Blacksmithing bulletin scrolls
    if (!merged.migratedTasksV6_CraftingWeekly && Array.isArray(merged.tasks)) {
      const hasRawhideSweep = merged.tasks.some(
        (t) =>
          t &&
          (t.id === 't_w12' ||
            String(t.id || '').startsWith('t_w12_') ||
            String(t.title || '').includes('買滿生皮') ||
            String(t.title || '').includes('買滿每週生皮'))
      );
      if (!hasRawhideSweep) {
        const rawhideTask = {
          id: 't_w12',
          type: 'weekly',
          title: '三城鎮雜貨店買滿生皮 (90張)',
          npc: '堤爾克那／杜巴頓／艾明馬夏雜貨店',
          content: '各城鎮每週限購 30 張生皮（單角共 90 張 → 可製 27 張皮革+）',
          note: '生皮丟公用保管箱集中加工，供應輕甲與鍛造衝等',
        };
        const afterEmulsifierIdx = merged.tasks.findIndex((t) => t && t.id === 't_w11');
        const afterEmainIdx = merged.tasks.findIndex((t) => t && t.id === 't_w2');
        const insertShopIdx = afterEmulsifierIdx >= 0 ? afterEmulsifierIdx : afterEmainIdx;
        if (insertShopIdx >= 0) {
          merged.tasks.splice(insertShopIdx + 1, 0, rawhideTask);
        } else {
          merged.tasks.push(rawhideTask);
        }
      }

      const newScrollTasks = [];
      if (
        !merged.tasks.some(
          (t) =>
            t &&
            (t.id === 't_w13' ||
              String(t.id || '').startsWith('t_w13_') ||
              String(t.title || '').includes('輕甲製作'))
        )
      ) {
        newScrollTasks.push({
          id: 't_w13',
          type: 'weekly',
          title: '每週輕甲製作佈告欄卷軸',
          npc: '庫漢／艾明馬夏任務佈告欄',
          content: '庫漢：厚皮甲靴×2(3張)｜艾明馬夏：皮甲靴S×2(3張)',
          note: '單角共耗皮革+×12、高級皮革×18、鋼錠×18；材料放公用倉由分身各自做完回報',
        });
      }
      if (
        !merged.tasks.some(
          (t) =>
            t &&
            (t.id === 't_w14' || String(t.title || '').includes('鍛造技術'))
        )
      ) {
        newScrollTasks.push({
          id: 't_w14',
          type: 'weekly',
          title: '每週鍛造技術佈告欄卷軸',
          npc: '杜巴頓任務佈告欄',
          content: '杜巴頓：新月佩劍×2(3張)',
          note: '單角 6 把共耗鋼錠×12、皮革+×12；記得由接卷軸的分身自己製作回報（成品不可入公用倉）',
        });
      }
      if (newScrollTasks.length > 0) {
        const afterTirScrollIdx = merged.tasks.findIndex((t) => t && t.id === 't_w4');
        if (afterTirScrollIdx >= 0) {
          merged.tasks.splice(afterTirScrollIdx + 1, 0, ...newScrollTasks);
        } else {
          merged.tasks.push(...newScrollTasks);
        }
      }

      merged.migratedTasksV6_CraftingWeekly = true;
    }

    // One-time task update (2026-12 v7): rename t_w4 to 每週手工藝布告欄卷軸, remove t_w5 (料理看板任務), and standardize NPC subtitles to 地點/NPC
    if (!merged.migratedTasksV7_NpcFormatAndCleanup && Array.isArray(merged.tasks)) {
      merged.tasks = merged.tasks.filter(
        (t) =>
          t &&
          t.id !== 't_w5' &&
          !String(t.title || '').includes('料理看板任務')
      );
      Object.keys(merged.checks || {}).forEach((cid) => {
        if (merged.checks[cid] && typeof merged.checks[cid] === 'object') {
          delete merged.checks[cid].t_w5;
        }
      });

      const legacyNpcUpdates = {
        t_d1: {
          oldNpcs: ['杜加德走廊・艾爾文'],
          newNpc: '杜加德走廊/艾爾文',
        },
        t_d2: {
          oldNpcs: ['杜巴頓・潔米'],
          newNpc: '杜巴頓/潔米',
        },
        t_d3: {
          oldNpcs: ['萊爾特丘陵・休馬斯'],
          newNpc: '萊爾特丘陵/休馬斯',
        },
        t_d4: {
          oldNpcs: ['各城鎮食材／雜貨商店'],
          newNpc: '堤爾克那/凱琳、杜巴頓/格麗娜、杜巴頓/瓦爾特、庫漢/康納、班克爾/珍妮佛',
        },
        t_w1: {
          oldNpcs: ['庫漢・基利安'],
          newNpc: '庫漢/基利安',
        },
        t_w2: {
          oldNpcs: ['艾明馬夏商店'],
          newNpc: '艾明馬夏/安格妮絲',
        },
        t_w11: {
          oldNpcs: ['史帝華的魔法教室／麗莎的魔法教室', '杜巴頓/史帝華、堤爾克那/麗莎'],
          newNpc: '堤爾克那/麗莎、杜巴頓/史帝華',
        },
        t_w12: {
          oldNpcs: ['堤爾克那／杜巴頓／艾明馬夏雜貨店'],
          newNpc: '堤爾克那/麥爾坎、杜巴頓/瓦爾特、艾明馬夏/黛蓮',
        },
        t_w3: {
          oldNpcs: ['班克爾・艾頓'],
          newNpc: '班克爾/艾頓',
        },
        t_w4: {
          oldNpcs: ['堤爾克那任務佈告欄'],
          newNpc: '堤爾克那/任務佈告欄',
        },
        t_w13: {
          oldNpcs: ['庫漢／艾明馬夏任務佈告欄'],
          newNpc: '庫漢/任務佈告欄、艾明馬夏/任務佈告欄',
        },
        t_w14: {
          oldNpcs: ['杜巴頓任務佈告欄'],
          newNpc: '杜巴頓/任務佈告欄',
        },
      };

      merged.tasks.forEach((t) => {
        if (!t) return;
        if (
          t.id === 't_w4' &&
          (!t.title ||
            t.title === '堤爾克那每週佈告欄卷軸' ||
            t.title === '每週手工藝佈告欄卷軸')
        ) {
          t.title = '每週手工藝布告欄卷軸';
        }
        const npcSpec = legacyNpcUpdates[t.id];
        if (npcSpec && (!t.npc || npcSpec.oldNpcs.includes(t.npc))) {
          t.npc = npcSpec.newNpc;
        }
      });

      merged.migratedTasksV7_NpcFormatAndCleanup = true;
    }

    // One-time task update (2026-12 v8): sort tasks Daily -> Weekly, and sort NPC tasks by Erinn region order (North -> South)
    if (!merged.migratedTasksV8_RegionSort && Array.isArray(merged.tasks)) {
      merged.tasks.forEach((t) => {
        if (!t || !t.npc) return;
        if (t.id === 't_w11' && t.npc === '杜巴頓/史帝華、堤爾克那/麗莎') {
          t.npc = '堤爾克那/麗莎、杜巴頓/史帝華';
        } else {
          t.npc = normalizeNpcLocationOrder(t.npc);
        }
      });
      merged.tasks = sortTasksByTypeAndRegion(merged.tasks);
      merged.migratedTasksV8_RegionSort = true;
    }

    // One-time task update (2026-12 v9): add weekly Field Boss (野外首領, t_w15)
    if (!merged.migratedTasksV9_FieldBoss && Array.isArray(merged.tasks)) {
      const hasFieldBoss = merged.tasks.some(
        (t) => t && (t.id === 't_w15' || String(t.title || '').includes('野外首領'))
      );
      if (!hasFieldBoss) {
        const fieldBossTask = {
          id: 't_w15',
          type: 'weekly',
          title: '野外首領',
          npc: '選單 → 野外首領（每日 12:00／18:00／20:00／22:00）',
          content: '索爾蒙哥／惡息者／毒風之刃等（每週首通討伐戰利品・魔物討伐證明／附魔卷軸）',
          note: '出現後維持 30 分鐘，每週一 06:00 重置；討伐證明可於商店兌換物資',
        };
        const afterRaidIdx = merged.tasks.findIndex(
          (t) => t && (t.id === 't_w7_succubus' || t.id === 't_w7_glas' || t.id === 't_w7')
        );
        const afterAbyssIdx = merged.tasks.findIndex((t) => t && t.id === 't_w6');
        const insertIdx = afterRaidIdx >= 0 ? afterRaidIdx : afterAbyssIdx;
        if (insertIdx >= 0) {
          merged.tasks.splice(insertIdx + 1, 0, fieldBossTask);
        } else {
          merged.tasks.push(fieldBossTask);
        }
        merged.tasks = sortTasksByTypeAndRegion(merged.tasks);
      }
      merged.migratedTasksV9_FieldBoss = true;
    }

    // One-time task update (2026-12 v10): mark 採買強化秘藥乳化劑 (t_w11) as account-shared (accountShared: true)
    // and consolidate any existing per-character check progress into checks.__account__.
    if (!merged.migratedTasksV10_AccountSharedEmulsifier && Array.isArray(merged.tasks)) {
      merged.tasks.forEach((t) => {
        if (!t) return;
        if (t.id === 't_w11' || String(t.title || '').includes('強化秘藥乳化劑')) {
          t.accountShared = true;
          if (t.content === '每週限購強化秘藥乳化劑（製作混合強化秘藥材料）') {
            t.content = '全角色共通每週限購強化秘藥乳化劑（製作混合強化秘藥材料）';
          }
          if (
            !t.note ||
            t.note === '可使用公用保管箱！各分身買滿丟公用倉集中給本尊'
          ) {
            t.note = '全帳號共用購買額度（任一角色買滿即全角完成，可放公用保管箱給本尊）';
          }
          const max = Math.max(1, Math.floor(Number(t.maxCount) || 1));
          let bestCount = 0;
          Object.keys(merged.checks || {}).forEach((cid) => {
            const v = merged.checks[cid]?.[t.id];
            if (v === true) {
              bestCount = Math.max(bestCount, max);
            } else if (typeof v === 'number' && Number.isFinite(v)) {
              bestCount = Math.max(bestCount, Math.min(max, Math.floor(v)));
            }
            if (cid !== '__account__' && merged.checks[cid]) {
              delete merged.checks[cid][t.id];
            }
          });
          if (bestCount > 0) {
            if (!merged.checks.__account__) merged.checks.__account__ = {};
            merged.checks.__account__[t.id] = max <= 1 ? true : bestCount;
          }
          Object.keys(merged.charIgnoredTasks || {}).forEach((cid) => {
            if (merged.charIgnoredTasks[cid]?.[t.id]) {
              delete merged.charIgnoredTasks[cid][t.id];
              if (Object.keys(merged.charIgnoredTasks[cid]).length === 0) {
                delete merged.charIgnoredTasks[cid];
              }
            }
          });
        }
      });
      merged.migratedTasksV10_AccountSharedEmulsifier = true;
    }

    // One-time task update (2026-12 v11):
    // 1. Split all multi-NPC / multi-town tasks (t_d4, t_w11, t_w12, t_w13, plus any custom multi-NPC task)
    //    into independent single-NPC tasks, propagating completion status & per-char ignore flags to all split children.
    // 2. Unify task titles & descriptions to "{地點} {NPC} {動作}" format.
    if (!merged.migratedTasksV11_SplitMultiNpcAndFormat && Array.isArray(merged.tasks)) {
      const BUILTIN_SPLIT_MAP = {
        t_d4: [
          {
            id: 't_d4_tir_caitin',
            type: 'daily',
            title: '堤爾克那 凱琳 買滿糖與料理食材',
            npc: '堤爾克那/凱琳',
            content: '於食品店買滿每日限購：糖、高麗菜、鹽、食用油（各 30 個）',
            note: '囤入公用保管箱，供應料理 20～30 級衝等',
          },
          {
            id: 't_d4_dun_glynis',
            type: 'daily',
            title: '杜巴頓 格麗娜 買滿糖與胡椒食材',
            npc: '杜巴頓/格麗娜',
            content: '於食品店買滿每日限購：糖、胡椒、檸檬、高麗菜、食用油',
            note: '囤入公用保管箱，供應料理 20～30 級衝等',
          },
          {
            id: 't_d4_dun_walter',
            type: 'daily',
            title: '杜巴頓 瓦爾特 買滿空瓶與基礎雜貨',
            npc: '杜巴頓/瓦爾特',
            content: '於雜貨店買滿每日限購：空瓶、布料等基礎耗材',
            note: '空瓶可至水井裝水，供應料理與藥水製作',
          },
          {
            id: 't_d4_col_connor',
            type: 'daily',
            title: '庫漢 康納 買滿胡椒與料理食材',
            npc: '庫漢/康納',
            content: '於旅館商店買滿每日限購：胡椒等料理調味食材',
            note: '囤入公用保管箱，供應料理 20～30 級衝等',
          },
          {
            id: 't_d4_ban_jennifer',
            type: 'daily',
            title: '班克爾 珍妮佛 買滿辣椒粉與白蘿蔔',
            npc: '班克爾/珍妮佛',
            content: '於酒館商店買滿每日限購：辣椒粉、白蘿蔔、大蒜、檸檬',
            note: '製作鱸魚辣魚湯（每週換銀合金錠）必備食材',
          },
        ],
        t_w11: [
          {
            id: 't_w11_tir_lisa',
            type: 'weekly',
            accountShared: true,
            title: '堤爾克那 麗莎 採買強化秘藥乳化劑',
            npc: '堤爾克那/麗莎',
            content: '於麗莎的魔法教室買滿每週限購強化秘藥乳化劑（全帳號共通額度）',
            note: '全角色共用購買額度（任一角色買滿即全角完成，可放公用保管箱給本尊）',
          },
          {
            id: 't_w11_dun_stewart',
            type: 'weekly',
            accountShared: true,
            title: '杜巴頓 史帝華 採買強化秘藥乳化劑',
            npc: '杜巴頓/史帝華',
            content: '於史帝華的魔法教室買滿每週限購強化秘藥乳化劑（全帳號共通額度）',
            note: '全角色共用購買額度（任一角色買滿即全角完成，可放公用保管箱給本尊）',
          },
        ],
        t_w12: [
          {
            id: 't_w12_tir_malcolm',
            type: 'weekly',
            title: '堤爾克那 麥爾坎 買滿每週生皮 (30張)',
            npc: '堤爾克那/麥爾坎',
            content: '於雜貨店買滿每週限購生皮 ×30（可加工製成 9 張皮革+）',
            note: '生皮放入公用保管箱集中加工，供應輕甲與鍛造衝等',
          },
          {
            id: 't_w12_dun_walter',
            type: 'weekly',
            title: '杜巴頓 瓦爾特 買滿每週生皮 (30張)',
            npc: '杜巴頓/瓦爾特',
            content: '於雜貨店買滿每週限購生皮 ×30（可加工製成 9 張皮革+）',
            note: '生皮放入公用保管箱集中加工，供應輕甲與鍛造衝等',
          },
          {
            id: 't_w12_ema_delia',
            type: 'weekly',
            title: '艾明馬夏 黛蓮 買滿每週生皮 (30張)',
            npc: '艾明馬夏/黛蓮',
            content: '於雜貨店買滿每週限購生皮 ×30（可加工製成 9 張皮革+）',
            note: '生皮放入公用保管箱集中加工，供應輕甲與鍛造衝等',
          },
        ],
        t_w13: [
          {
            id: 't_w13_col_lightarmor',
            type: 'weekly',
            iconKey: 'bulletin',
            title: '庫漢 任務佈告欄 完成每週輕甲製作卷軸',
            npc: '庫漢/任務佈告欄',
            content: '購買並完成「厚皮甲靴 ×2」佈告欄卷軸（每週限購 3 張）',
            note: '單角 3 張共耗皮革+×12、鋼錠×6；材料放公用倉由分身各自製作回報',
          },
          {
            id: 't_w13_ema_lightarmor',
            type: 'weekly',
            iconKey: 'bulletin',
            title: '艾明馬夏 任務佈告欄 完成每週輕甲製作卷軸',
            npc: '艾明馬夏/任務佈告欄',
            content: '購買並完成「皮甲靴S ×2」佈告欄卷軸（每週限購 3 張）',
            note: '單角 3 張共耗高級皮革×18、鋼錠×12；材料放公用倉由分身各自製作回報',
          },
        ],
      };

      const UNIFIED_SINGLE_TASK_UPDATES = {
        t_d1: {
          oldTitles: ['炒蔬菜換高級木材 (×2)'],
          title: '杜加德走廊 艾爾文 以炒蔬菜換高級木材 (×2)',
          npc: '杜加德走廊/艾爾文',
          content: '交付炒蔬菜 ×1 兌換高級木材 ×4（每日限換 2 次）',
          note: '本尊先煮好放公用保管箱，分身領出直接兌換',
        },
        t_d2: {
          oldTitles: ['蘋果鮮奶油蛋糕換高級布料+ (×1)'],
          title: '杜巴頓 潔米 以蘋果鮮奶油蛋糕換高級布料+ (×1)',
          npc: '杜巴頓/潔米',
          content: '交付蘋果鮮奶油蛋糕 ×1 兌換高級布料+ ×4（每日限換 1 次）',
          note: '料理 Lv.20 解鎖配方後每日必換',
        },
        t_d3: {
          oldTitles: ['沙威瑪換卓越繃帶'],
          title: '萊爾特丘陵 休馬斯 以沙威瑪換卓越繃帶',
          npc: '萊爾特丘陵/休馬斯',
          content: '交付沙威瑪兌換卓越繃帶（每日限換）',
          note: '大幅節省高難度副本與深淵補品開銷',
        },
        t_d5: {
          oldTitles: ['清日常副本＋分解裝備零件'],
          title: '基礎地下城 通關日常副本並分解裝備',
          npc: '選單 → 地下城／每日任務',
          content: '清完每日副本並分解汰換裝備，收集裝備零件與鍊金術碎屑',
          note: '供應本尊製作卓越自動恢復藥水與魔法榴彈',
        },
        t_d_weekday: {
          oldTitles: ['週幾地下城'],
          title: '兼職選單 挑戰今日週幾地下城',
          npc: '選單 → 兼職 → 週幾地下城（Lv.32+）',
          content: '一四：閃耀洞穴(金幣)｜二五：璀璨宅邸(寶石)｜三六：燦爛遺跡(再燃燒催化劑)｜日：三選一',
          note: '每日限入場 1 次（06:00 換日），可用金幣額外領取最多 3 次戰利品',
        },
        t_d_blackhole: {
          oldTitles: ['黑色坑洞（每日免費 1 次）'],
          title: '野外狩獵場 通關每日免費黑色坑洞 (1次)',
          npc: '各狩獵場隨機出現（除狼之森林外）',
          content: '清掉每日免費 1 次黑色坑洞探險（優先扣除，未打隔日 06:00 自動消失）',
          note: '亦可開啟無主的黑色坑洞戰利品扣次；用完當日 1 次後再進才會扣每週超額',
        },
        t_w4: {
          oldTitles: ['每週手工藝布告欄卷軸', '每週手工藝佈告欄卷軸', '堤爾克那每週佈告欄卷軸'],
          title: '堤爾克那 任務佈告欄 完成每週手工藝卷軸',
          npc: '堤爾克那/任務佈告欄',
          content: '購買並完成「專業營火套組(×3)」或「魔法榴彈部件(×3)」佈告欄卷軸',
          note: '單角每週穩拿 1,710+ 手工藝經驗與改良箱',
        },
        t_w14: {
          oldTitles: ['每週鍛造技術佈告欄卷軸'],
          title: '杜巴頓 任務佈告欄 完成每週鍛造技術卷軸',
          npc: '杜巴頓/任務佈告欄',
          content: '購買並完成「新月佩劍 ×2」佈告欄卷軸（每週限購 3 張）',
          note: '單角 6 把共耗鋼錠×12、皮革+×12；須由接卷軸的分身親自製作回報',
        },
        t_w1: {
          oldTitles: ['庫漢買滿淨淨蘑菇汁液 (30次)'],
          title: '庫漢 基利安 買滿淨淨蘑菇汁液 (30次)',
          npc: '庫漢/基利安',
          content: '於藥水商店買滿每週限購淨淨蘑菇汁液 ×30（750 金幣／瓶）',
          note: '省下 2 小時煮汁液時間，供應紫水製作全分身必買',
        },
        t_w3: {
          oldTitles: ['鱸魚辣魚湯換銀合金錠 (×1)'],
          title: '班克爾 艾頓 以鱸魚辣魚湯換銀合金錠 (×1)',
          npc: '班克爾/艾頓',
          content: '交付鱸魚辣魚湯 ×1 兌換銀合金錠 ×10（每週限換 1 次）',
          note: '料理 Lv.20+ 可製作鱸魚辣魚湯，大幅補充高階金屬缺口',
        },
        t_w2: {
          oldTitles: ['艾明馬夏商店汁液掃貨'],
          title: '艾明馬夏 安格妮絲 買滿柔柔蘑菇汁液',
          npc: '艾明馬夏/安格妮絲',
          content: '於醫療所商店買滿每週限購柔柔蘑菇汁液等藥水耗材',
          note: '主線推進至艾明馬夏後每週必清',
        },
        t_w6: {
          oldTitles: ['深淵'],
          title: '深淵選單 挑戰每週深淵地下城',
          npc: '選單 → 深淵（Lv.65+）',
          content: '通關領取每週 3 次深淵戰利品與結算獎勵（化石袋／特殊貨幣）',
          note: '每週一 06:00 重置，依各分身戰力挑戰最高難度',
        },
        t_w7: {
          oldTitles: ['團隊副本'],
          title: '團隊副本 討伐每週團隊首領 (1次)',
          npc: '選單 → 團隊副本',
          content: '討伐格里斯貝恩／塔巴勒塔斯（每角色每週 1 次通關戰利品）',
          note: '各難度共用每週 1 次獎勵次數，每週一 06:00 重置',
        },
        t_w15: {
          oldTitles: ['野外首領'],
          title: '野外首領 討伐每週野外首領',
          npc: '選單 → 野外首領（每日 12:00／18:00／20:00／22:00）',
          content: '討伐佩里／腐化根獸／克拉瑪／索爾蒙哥等領取每週首通討伐戰利品',
          note: '出現後維持 30 分鐘，每週一 06:00 重置；魔物討伐證明可兌換附魔與物資',
        },
        t_w8: {
          oldTitles: ['會員兼職'],
          title: '兼職選單 完成每週生活會員兼職 (1次)',
          npc: '選單 → 兼職（生活會員專屬）',
          content: '完成每角色每週 1 次會員兼職，領取會員兼職謝禮箱（金塊／金幣）',
          note: '謝禮箱可存入公用保管箱集中給本尊，每週一 06:00 重置',
        },
        t_w9: {
          oldTitles: ['黑色坑洞（每週超額 7 次）', '黑色坑洞'],
          title: '野外狩獵場 通關每週超額黑色坑洞 (7次)',
          npc: '各狩獵場隨機出現（當日免費 1 次用完後扣除）',
          content: '累積完成每週 7 次超額黑色坑洞探險獎勵（整週任意時間皆可消化）',
          note: '每週一 06:00 重置；通往深淵的黑色坑洞（紫洞）不扣探險次數',
        },
        t_w10: {
          oldTitles: ['召喚結界（每週 7 次）', '召喚結界'],
          title: '野外狩獵場 討伐每週不祥召喚結界 (7次)',
          npc: '各狩獵場每整點出現（不祥的召喚結界）',
          content: '累積完成每週 7 次召喚結界首領戰利品（符文／寶石等）',
          note: '亦可開啟無主的召喚結界戰利品扣次，每週一 06:00 重置',
        },
      };

      const existingIds = new Set(merged.tasks.filter(Boolean).map((t) => t.id));

      function propagateSplitTaskProgress(oldTask, childDefs) {
        const oldId = oldTask.id;
        const oldMax = Math.max(1, Math.floor(Number(oldTask.maxCount) || 1));

        // Propagate completion checks across every character and __account__
        Object.keys(merged.checks || {}).forEach((ownerKey) => {
          const ownerMap = merged.checks[ownerKey];
          if (!ownerMap || ownerMap[oldId] === undefined) return;
          const prevVal = ownerMap[oldId];
          const wasCompleted =
            prevVal === true || (typeof prevVal === 'number' && prevVal >= oldMax);
          const partialCount =
            typeof prevVal === 'number' && Number.isFinite(prevVal) && prevVal > 0
              ? Math.floor(prevVal)
              : 0;

          if (wasCompleted || partialCount > 0) {
            childDefs.forEach((child) => {
              const cMax = Math.max(1, Math.floor(Number(child.maxCount) || 1));
              const targetOwner = child.accountShared ? '__account__' : ownerKey;
              if (!merged.checks[targetOwner]) merged.checks[targetOwner] = {};
              if (wasCompleted) {
                merged.checks[targetOwner][child.id] = cMax > 1 ? cMax : true;
              } else if (!merged.checks[targetOwner][child.id]) {
                merged.checks[targetOwner][child.id] =
                  cMax > 1 ? Math.min(cMax, partialCount) : true;
              }
            });
          }

          delete ownerMap[oldId];
          if (Object.keys(ownerMap).length === 0) {
            delete merged.checks[ownerKey];
          }
        });

        // Propagate per-character ignore settings
        Object.keys(merged.charIgnoredTasks || {}).forEach((cid) => {
          const ignMap = merged.charIgnoredTasks[cid];
          if (!ignMap || !ignMap[oldId]) return;
          childDefs.forEach((child) => {
            if (!child.accountShared) {
              ignMap[child.id] = true;
            }
          });
          delete ignMap[oldId];
          if (Object.keys(ignMap).length === 0) {
            delete merged.charIgnoredTasks[cid];
          }
        });
      }

      const nextTasks = [];
      merged.tasks.forEach((t) => {
        if (!t || typeof t !== 'object') return;

        // 1. Built-in multi-NPC tasks -> split into curated single-NPC tasks
        if (BUILTIN_SPLIT_MAP[t.id]) {
          const children = BUILTIN_SPLIT_MAP[t.id].map((def) => {
            const child = deepClone(def);
            if (t.type) child.type = t.type;
            if (t.hidden) child.hidden = true;
            if (t.accountShared !== undefined) {
              if (t.accountShared) child.accountShared = true;
              else delete child.accountShared;
            }
            if (t.iconKey && !child.iconKey) child.iconKey = t.iconKey;
            return child;
          });
          propagateSplitTaskProgress(t, children);
          children.forEach((child) => {
            if (!existingIds.has(child.id)) {
              existingIds.add(child.id);
              nextTasks.push(child);
            }
          });
          return;
        }

        // 2. Any custom multi-NPC task ("地點A/NPC甲、地點B/NPC乙") -> split into independent single-NPC tasks
        const stripLeadingToken = (text, token) => {
          const s = String(text || '').trim();
          const tok = String(token || '').trim();
          return tok && s.startsWith(tok) ? s.slice(tok.length).trim() : s;
        };
        const rawNpc = String(t.npc || '').trim();
        const npcParts = rawNpc
          ? rawNpc
              .split('、')
              .map((s) => s.trim())
              .filter(Boolean)
          : [];
        if (npcParts.length > 1 && npcParts.every((p) => /^[^/→]+\/[^/→]+$/.test(p))) {
          const baseTitle = String(t.title || '').trim();
          const children = npcParts.map((seg, idx) => {
            const [loc, npcName] = seg.split('/').map((s) => s.trim());
            let newId = `${t.id}_s${idx + 1}`;
            while (existingIds.has(newId)) newId += '_x';
            const cleanAction = stripLeadingToken(stripLeadingToken(baseTitle, loc), npcName);
            const child = {
              ...deepClone(t),
              id: newId,
              npc: `${loc}/${npcName}`,
              title: `${loc} ${npcName} ${cleanAction || baseTitle}`.trim(),
            };
            return child;
          });
          propagateSplitTaskProgress(t, children);
          children.forEach((child) => {
            existingIds.add(child.id);
            nextTasks.push(child);
          });
          return;
        }

        // 3. Built-in single-NPC / system tasks -> unify to "{地點} {NPC} {動作}" format
        const spec = UNIFIED_SINGLE_TASK_UPDATES[t.id];
        if (spec) {
          const curTitle = String(t.title || '').trim();
          if (!curTitle || spec.oldTitles.includes(curTitle) || curTitle === spec.title) {
            t.title = spec.title;
            t.npc = spec.npc;
            t.content = spec.content;
            t.note = spec.note;
          }
          nextTasks.push(t);
          return;
        }

        // 4. Custom single-NPC task ("地點/NPC") -> ensure title follows "{地點} {NPC} {動作}" if not already
        if (npcParts.length === 1 && /^[^/→]+\/[^/→]+$/.test(npcParts[0])) {
          const [loc, npcName] = npcParts[0].split('/').map((s) => s.trim());
          const curTitle = String(t.title || '').trim();
          if (loc && npcName && curTitle && !curTitle.startsWith(loc)) {
            const cleanAction = stripLeadingToken(curTitle, npcName);
            t.title = `${loc} ${npcName} ${cleanAction || curTitle}`.trim();
          }
        }

        nextTasks.push(t);
      });

      merged.tasks = sortTasksByMode(nextTasks, 'type_region');
      merged.migratedTasksV11_SplitMultiNpcAndFormat = true;
    }

    // One-time task update (2026-12 v12):
    // Split combined Weekly Raid task (t_w7) into two independent boss tasks:
    // - t_w7_glas (格里斯貝恩)
    // - t_w7_succubus (白魅魔)
    // Propagates completion checks, per-char ignores, hidden, and accountShared flags in-place.
    if (!merged.migratedTasksV12_SplitRaidBosses && Array.isArray(merged.tasks)) {
      const RAID_CHILD_TEMPLATES = [
        {
          id: 't_w7_glas',
          type: 'weekly',
          iconKey: 'raid',
          title: '團隊副本 討伐格里斯貝恩 (1次)',
          npc: '選單 → 團隊副本（8人／單人）',
          content: '通關領取每角色每週 1 次格里斯貝恩戰利品（遠征的證明／符文／咆哮之魂時裝）',
          note: '入門／困難／非常困難共用每週 1 次獎勵（與白魅魔次數分開計算），每週一 06:00 重置',
        },
        {
          id: 't_w7_succubus',
          type: 'weekly',
          iconKey: 'raid',
          title: '團隊副本 討伐白魅魔 (1次)',
          npc: '選單 → 團隊副本（4人／單人）',
          content: '通關領取每角色每週 1 次白魅魔戰利品（與格里斯貝恩獎勵次數分開計算）',
          note: '各難度共用每週 1 次獎勵，隊伍共享復活次數限制，每週一 06:00 重置',
        },
      ];

      const existingIds = new Set(merged.tasks.filter(Boolean).map((t) => t.id));
      const nextRaidTasks = [];

      merged.tasks.forEach((t) => {
        if (!t || typeof t !== 'object') return;
        const curTitle = String(t.title || '').trim();
        const isCombinedRaid =
          t.id === 't_w7' ||
          curTitle === '團隊副本' ||
          curTitle === '團隊副本 討伐每週團隊首領 (1次)';

        if (!isCombinedRaid) {
          nextRaidTasks.push(t);
          return;
        }

        const oldId = t.id;
        const oldMax = Math.max(1, Math.floor(Number(t.maxCount) || 1));
        const children = RAID_CHILD_TEMPLATES.map((tpl) => {
          const child = deepClone(tpl);
          if (t.type) child.type = t.type;
          if (t.hidden) child.hidden = true;
          if (t.accountShared) child.accountShared = true;
          if (t.iconKey && t.iconKey !== 'auto') child.iconKey = t.iconKey;
          return child;
        });

        // Propagate completion checks across all characters and __account__
        Object.keys(merged.checks || {}).forEach((ownerKey) => {
          const ownerMap = merged.checks[ownerKey];
          if (!ownerMap || ownerMap[oldId] === undefined) return;
          const prevVal = ownerMap[oldId];
          const wasCompleted =
            prevVal === true || (typeof prevVal === 'number' && prevVal >= oldMax);
          const partialCount =
            typeof prevVal === 'number' && Number.isFinite(prevVal) && prevVal > 0
              ? Math.floor(prevVal)
              : 0;

          if (wasCompleted || partialCount > 0) {
            children.forEach((child) => {
              const cMax = Math.max(1, Math.floor(Number(child.maxCount) || 1));
              const targetOwner = child.accountShared ? '__account__' : ownerKey;
              if (!merged.checks[targetOwner]) merged.checks[targetOwner] = {};
              if (wasCompleted) {
                merged.checks[targetOwner][child.id] = cMax > 1 ? cMax : true;
              } else if (!merged.checks[targetOwner][child.id]) {
                merged.checks[targetOwner][child.id] =
                  cMax > 1 ? Math.min(cMax, partialCount) : true;
              }
            });
          }

          delete ownerMap[oldId];
          if (Object.keys(ownerMap).length === 0) {
            delete merged.checks[ownerKey];
          }
        });

        // Propagate per-character ignore flags
        Object.keys(merged.charIgnoredTasks || {}).forEach((cid) => {
          const ignMap = merged.charIgnoredTasks[cid];
          if (!ignMap || !ignMap[oldId]) return;
          children.forEach((child) => {
            if (!child.accountShared) {
              ignMap[child.id] = true;
            }
          });
          delete ignMap[oldId];
          if (Object.keys(ignMap).length === 0) {
            delete merged.charIgnoredTasks[cid];
          }
        });

        children.forEach((child) => {
          if (!existingIds.has(child.id)) {
            existingIds.add(child.id);
            nextRaidTasks.push(child);
          }
        });
      });

      merged.tasks = nextRaidTasks;
      merged.migratedTasksV12_SplitRaidBosses = true;
    }

    if (!Array.isArray(merged.iconSignatures)) {
      merged.iconSignatures = [];
    } else {
      const perItemCounts = {};
      const cleanedSigs = merged.iconSignatures
        .filter((s) => s && typeof s === 'object' && s.itemId && (s.iconHash || s.dHash) && s.rgb16)
        .map((s, idx) => {
          const h = String(s.iconHash || s.dHash).slice(0, 64);
          return {
            id: String(s.id || `sig_${idx}_${Date.now()}`),
            itemId: String(s.itemId),
            dHash: h,
            iconHash: h,
            rgb16: String(s.rgb16).slice(0, 128),
            labelHash: typeof s.labelHash === 'string' ? s.labelHash.slice(0, 64) : '',
            lw: Math.max(0, Math.min(1, Number(s.lw) || 0)),
            lh: Math.max(0, Math.min(1, Number(s.lh) || 0)),
            plusScore: Math.max(0, Math.min(1, Number(s.plusScore) || 0)),
            thumb: typeof s.thumb === 'string' && s.thumb.length <= 4096 ? s.thumb : '',
            updatedAt: Number(s.updatedAt) || 0,
          };
        })
        .sort((a, b) => b.updatedAt - a.updatedAt);

      merged.iconSignatures = cleanedSigs
        .filter((s) => {
          const cnt = perItemCounts[s.itemId] || 0;
          if (cnt >= 3) return false;
          perItemCounts[s.itemId] = cnt + 1;
          return true;
        })
        .slice(0, 600);
    }

    if (Number(merged.version || 0) < 20) {
      merged.version = 20;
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
  const THEME_MOON_SVG =
    '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges" class="w-3.5 h-3.5 inline-block"><path d="M6 2h3v2H7v2H6v4h1v2h2v1h3v1H6v-1H4v-2H3V5h1V3h2V2z"/></svg>';
  const THEME_SUN_SVG =
    '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges" class="w-3.5 h-3.5 inline-block"><path d="M7 1h2v2H7V1zm0 12h2v2H7v-2zM1 7h2v2H1V7zm12 0h2v2h-2V7zM3 3h2v2H3V3zm8 0h2v2h-2V3zM3 11h2v2H3v-2zm8 0h2v2h-2v-2zM5 5h6v6H5V5z"/></svg>';

  function applyTheme() {
    const isDark = (state?.settings?.theme || 'dark') !== 'light';
    document.documentElement.classList.toggle('dark', isDark);
    const btn = document.getElementById('btnThemeToggle');
    if (btn) btn.innerHTML = isDark ? THEME_MOON_SVG : THEME_SUN_SVG;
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
        dot: 'px-led bg-mana',
        label: '已同步',
        short: '已同步',
        bannerCls: 'p-2.5 px-badge px-tone-primary w-full text-xs font-medium',
      },
      syncing: {
        dot: 'px-led bg-gold animate-pulse',
        label: '同步中',
        short: '同步中',
        bannerCls: 'p-2.5 px-badge px-tone-gold w-full text-xs font-medium',
      },
      error: {
        dot: 'px-led bg-ruby',
        label: '離線/異常',
        short: '離線',
        bannerCls: 'p-2.5 px-badge px-tone-danger w-full text-xs font-medium',
      },
      offline: {
        dot: 'px-led bg-ink-muted',
        label: '單機離線',
        short: '單機',
        bannerCls: 'p-2.5 px-slot text-ink-sub text-xs font-medium',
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
    if (typeof window !== 'undefined' && typeof window.__mabiFirebaseModuleLoader === 'function') {
      return window.__mabiFirebaseModuleLoader(provider);
    }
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

  function getKnownRemoteBaseTs() {
    if (!syncConfig || !syncConfig.syncId) return 0;
    if (syncConfig.lastRemoteSyncId && syncConfig.lastRemoteSyncId !== syncConfig.syncId) {
      return 0;
    }
    return Number(syncConfig.lastRemoteUpdatedAt || 0);
  }

  function recordKnownRemoteVersion(remoteTs, syncedRoomId = syncConfig?.syncId, options = {}) {
    if (!syncConfig) return;
    const mode = options?.mode || 'pull';
    const ts = Number(remoteTs || 0);
    if (ts > 0) {
      syncConfig.lastRemoteUpdatedAt = ts;
      syncConfig.lastRemoteSyncId = sanitizeSyncId(syncedRoomId);
    }
    if (mode === 'pull' || Number(state?.updatedAt || 0) <= ts) {
      syncConfig.hasUnsyncedUserEdit = false;
    }
    syncConfig.lastSyncedAt = new Date().toISOString();
    pendingConflictRecord = null;
    lastCloudCheckAt = Date.now();
    persistSyncConfig();
  }

  function shouldExpectAutoCloudSync() {
    return (
      hasValidFirebaseConfig(syncConfig?.firebaseConfig) &&
      syncConfig?.autoSync !== false &&
      (typeof navigator === 'undefined' || navigator.onLine !== false)
    );
  }

  function isCloudSyncPending() {
    if (!shouldExpectAutoCloudSync()) return false;
    return !initialCloudSyncSettled || isReconcilingCloud;
  }

  function syncFromLocalStorageIfNewer() {
    try {
      const rawCfg = localStorage.getItem(SYNC_CFG_KEY);
      if (rawCfg) {
        const parsedCfg = JSON.parse(rawCfg);
        if (parsedCfg && typeof parsedCfg === 'object') {
          syncConfig = {
            ...syncConfig,
            ...parsedCfg,
            syncId: sanitizeSyncId(parsedCfg.syncId) || syncConfig?.syncId,
          };
          updateSyncIndicators();
        }
      }
    } catch (_) {}

    try {
      const rawState = localStorage.getItem(STORAGE_KEY);
      if (!rawState) return false;
      const incoming = JSON.parse(rawState);
      if (Number(incoming?.updatedAt || 0) > Number(state?.updatedAt || 0)) {
        state = ensureBaseStateIntegrity(incoming);
        applyTheme();
        if (state.onboardingCompleted) closeModal('onboardingModal');
        notifyStateListeners('storage');
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function reconcileRemoteVsLocal(
    remote,
    { allowPush = true, settleInitialBeforeApply = false } = {}
  ) {
    const remoteExists = Boolean(remote && remote.payload);
    const remoteTs = remoteExists ? Number(remote.updatedAt || 0) : 0;
    const localTs = Number(state?.updatedAt || 0);
    const knownBaseTs = getKnownRemoteBaseTs();
    const userDirty = Boolean(syncConfig?.hasUnsyncedUserEdit);

    // 1. Empty cloud room: initialize cloud if user already onboarded locally
    if (!remoteExists) {
      if (state?.onboardingCompleted && allowPush) {
        if (!state.updatedAt) {
          state.updatedAt = Date.now();
          persistLocalState();
        }
        await writeRemoteRecord(syncConfig.syncId, state);
        return 'pushed';
      }
      lastCloudCheckAt = Date.now();
      return 'empty';
    }

    // 2. Fresh un-onboarded tab connecting to an existing cloud room -> always pull
    if (!state?.onboardingCompleted) {
      if (settleInitialBeforeApply) {
        initialCloudSyncSettled = true;
        isReconcilingCloud = false;
      }
      recordKnownRemoteVersion(remoteTs, syncConfig.syncId, { mode: 'pull' });
      applyIncomingRemotePayload(remote.payload, remoteTs);
      return 'pulled';
    }

    // 3. No unsynced user edit on this tab -> pull whenever cloud is newer or advanced past knownBaseTs
    if (!userDirty) {
      if (remoteTs > localTs || (knownBaseTs > 0 && remoteTs !== knownBaseTs)) {
        if (settleInitialBeforeApply) {
          initialCloudSyncSettled = true;
          isReconcilingCloud = false;
        }
        recordKnownRemoteVersion(remoteTs, syncConfig.syncId, { mode: 'pull' });
        applyIncomingRemotePayload(remote.payload, remoteTs);
        return 'pulled';
      }
      if (localTs === remoteTs) {
        recordKnownRemoteVersion(remoteTs, syncConfig.syncId, { mode: 'pull' });
        return 'in_sync';
      }
      // localTs > remoteTs without userDirty: safe to push only if we previously synced this exact remoteTs
      if (knownBaseTs > 0 && remoteTs <= knownBaseTs) {
        if (allowPush) {
          await writeRemoteRecord(syncConfig.syncId, state);
          return 'pushed';
        }
        return 'dirty_ready';
      }
      // Unverified room collision (knownBaseTs === 0 while cloud already has data) -> protect cloud!
      openCloudConflictModal(remote);
      return 'conflict';
    }

    // 4. User explicitly edited locally (`userDirty === true`):
    //    Verify optimistic concurrency (`remoteTs <= knownBaseTs`) before allowing auto-push!
    if (knownBaseTs > 0 && remoteTs <= knownBaseTs) {
      if (allowPush) {
        state.updatedAt = Math.max(Number(state.updatedAt || 0), remoteTs + 1, Date.now());
        persistLocalState();
        await writeRemoteRecord(syncConfig.syncId, state);
        return 'pushed';
      }
      return 'dirty_ready';
    }

    // Remote has advanced beyond what this tab last synced -> block silent overwrite!
    openCloudConflictModal(remote);
    return 'conflict';
  }

  async function resolveCloudConflictUseCloud() {
    let targetRecord = pendingConflictRecord;
    closeModal('cloudConflictModal');
    pendingConflictRecord = null;
    if (pushDebounceTimer) {
      clearTimeout(pushDebounceTimer);
      pushDebounceTimer = null;
    }

    try {
      if (fbDb || fbRtdb) {
        const latest = await fetchRemoteRecord(syncConfig.syncId);
        if (latest && latest.payload) targetRecord = latest;
      }
    } catch (_) {}

    if (!targetRecord || !targetRecord.payload) {
      showToast('無法取得雲端存檔，請稍後再試', 'rose');
      return false;
    }

    const rTs = Number(targetRecord.updatedAt || Date.now());
    recordKnownRemoteVersion(rTs);
    applyIncomingRemotePayload(targetRecord.payload, rTs);
    if (syncConfig?.autoSync && (fbDb || fbRtdb)) {
      attachRemoteListener();
    }
    setSyncStatus(
      'synced',
      `已載入雲端最新存檔（代碼：${syncConfig.syncId}｜${
        syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
      }）`
    );
    showToast('已載入雲端最新資料，其他裝置的進度已完整保留！', 'emerald');
    return true;
  }

  async function resolveCloudConflictForceLocal() {
    closeModal('cloudConflictModal');
    pendingConflictRecord = null;
    return pushToCloudManual({ force: true });
  }

  async function reconcileCloudOnResume(reason = 'resume') {
    syncFromLocalStorageIfNewer();

    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
      initialCloudSyncSettled = true;
      return false;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      initialCloudSyncSettled = true;
      return false;
    }

    if (pushDebounceTimer) {
      clearTimeout(pushDebounceTimer);
      pushDebounceTimer = null;
    }

    if (activeReconcilePromise) {
      return activeReconcilePromise;
    }

    isReconcilingCloud = true;
    activeReconcilePromise = (async () => {
      try {
        if (!fbDb && !fbRtdb) {
          return await connectFirebase({ silentPull: true });
        }
        const remote = await fetchRemoteRecord(syncConfig.syncId);
        const outcome = await reconcileRemoteVsLocal(remote, {
          allowPush: Boolean(syncConfig?.autoSync),
          settleInitialBeforeApply: true,
        });

        const wasLongHidden = lastHiddenAt > 0 && Date.now() - lastHiddenAt > 30000;
        if (syncConfig?.autoSync && (!unsubscribeRemote || wasLongHidden)) {
          attachRemoteListener();
        }
        lastHiddenAt = 0;

        if (outcome === 'pulled') {
          setSyncStatus(
            'synced',
            `已從雲端同步最新變更（代碼：${syncConfig.syncId}｜${
              syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
            }）`
          );
          if (reason !== 'init') {
            showToast('已自動同步其他裝置的最新雲端存檔！', 'sky');
          }
        } else if (outcome !== 'conflict') {
          setSyncStatus(
            'synced',
            `雲端已連線同步（代碼：${syncConfig.syncId}｜${
              syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
            }）`
          );
        }
        return outcome !== 'conflict';
      } catch (err) {
        console.warn(`[MabiSync] Cloud resume reconcile (${reason}) failed:`, err);
        return false;
      } finally {
        isReconcilingCloud = false;
        initialCloudSyncSettled = true;
        activeReconcilePromise = null;
      }
    })();

    return activeReconcilePromise;
  }

  async function connectFirebase(options = { silentPull: true }) {
    detachRemoteListener();
    fbDb = null;
    fbRtdb = null;

    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
      initialCloudSyncSettled = true;
      setSyncStatus(
        'offline',
        '本機離線模式運作中（mabi_mobile_hub_v1）。貼上自備免費 Firebase 設定即可開啟跨裝置雲端同步。'
      );
      return false;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      initialCloudSyncSettled = true;
      setSyncStatus('offline', '偵測到目前無網路連線，已自動切換為本機離線存檔模式。');
      return false;
    }

    if (options.silentPull) {
      isReconcilingCloud = true;
    }
    setSyncStatus('syncing', `正在連線至 Firebase (${syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'})...`);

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

      let outcome = 'noop';
      if (options.silentPull) {
        const remote = await fetchRemoteRecord(syncConfig.syncId);
        outcome = await reconcileRemoteVsLocal(remote, {
          allowPush: Boolean(syncConfig.autoSync),
          settleInitialBeforeApply: true,
        });
      }

      initialCloudSyncSettled = true;
      isReconcilingCloud = false;

      if (syncConfig.autoSync) {
        attachRemoteListener();
      }

      if (outcome !== 'conflict') {
        syncConfig.lastSyncedAt = new Date().toISOString();
        persistSyncConfig();
        setSyncStatus(
          'synced',
          `雲端已連線同步（代碼：${syncConfig.syncId}｜${
            syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
          }）`
        );
      }
      return true;
    } catch (err) {
      console.warn('[MabiSync] Firebase connection error, falling back to localStorage:', err);
      setSyncStatus(
        'error',
        `Firebase 連線失敗（${err?.code || err?.message || '請檢查設定或資料庫權限規則'}），已安全退回本機存檔模式。`
      );
      return false;
    } finally {
      initialCloudSyncSettled = true;
      isReconcilingCloud = false;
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
    const targetTs = Number(stateObj.updatedAt || Date.now());
    const record = {
      payload: JSON.stringify(stateObj),
      updatedAt: targetTs,
      syncedAtIso: new Date().toISOString(),
    };
    inFlightPushUpdatedAt = targetTs;
    try {
      if (syncConfig.provider === 'rtdb' && fbRtdb && fbSdk?.rtdbMod) {
        await fbSdk.rtdbMod.set(getRtdbRef(roomId), record);
        recordKnownRemoteVersion(targetTs, roomId, { mode: 'push' });
        return;
      }
      if (fbDb && fbSdk?.fsMod) {
        await fbSdk.fsMod.setDoc(getFirestoreDocRef(roomId), record, { merge: true });
        recordKnownRemoteVersion(targetTs, roomId, { mode: 'push' });
        return;
      }
      throw new Error('尚未連線至雲端資料庫');
    } finally {
      if (inFlightPushUpdatedAt === targetTs) {
        inFlightPushUpdatedAt = 0;
      }
    }
  }

  function applyIncomingRemotePayload(payloadStr, remoteUpdatedAt) {
    try {
      isApplyingRemote = true;
      const parsed = typeof payloadStr === 'string' ? JSON.parse(payloadStr) : payloadStr;
      if (parsed && typeof parsed === 'object') {
        parsed.onboardingCompleted = true;
      }
      state = ensureBaseStateIntegrity(parsed);
      if (remoteUpdatedAt) state.updatedAt = Number(remoteUpdatedAt);
      persistLocalState();
      applyTheme();
      closeModal('onboardingModal');
      notifyStateListeners('cloud');
    } catch (err) {
      console.error('[MabiSync] Failed parsing remote payload:', err);
    } finally {
      isApplyingRemote = false;
    }
  }

  function handleIncomingRemoteSnapshot(data, roomId) {
    if (!data?.payload || isApplyingRemote) return;
    const incomingTs = Number(data.updatedAt || 0);
    const localTs = Number(state?.updatedAt || 0);
    const knownBaseTs = Math.max(getKnownRemoteBaseTs(), inFlightPushUpdatedAt);

    // Ignore our own in-flight / already-known push echo
    if (incomingTs > 0 && incomingTs === inFlightPushUpdatedAt) {
      return;
    }
    if (incomingTs <= localTs && knownBaseTs > 0 && incomingTs <= knownBaseTs) {
      return;
    }

    if (syncConfig?.hasUnsyncedUserEdit) {
      if (incomingTs > knownBaseTs) {
        openCloudConflictModal(data);
      }
      return;
    }

    if (incomingTs <= localTs && incomingTs <= knownBaseTs) return;

    recordKnownRemoteVersion(incomingTs, roomId, { mode: 'pull' });
    applyIncomingRemotePayload(data.payload, incomingTs);
    closeModal('cloudConflictModal');
    setSyncStatus('synced', `已接收雲端即時更新（代碼：${roomId}）`);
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
          handleIncomingRemoteSnapshot(snap.val(), roomId);
        },
        (err) => {
          console.warn('[MabiSync] RTDB listener error:', err);
          setSyncStatus('error', `雲端即時監聽中斷（${err?.code || '權限或網路錯誤'}），本機存檔仍正常運作。`);
        }
      );
    } else if (fbDb && fbSdk?.fsMod) {
      unsubscribeRemote = fbSdk.fsMod.onSnapshot(
        getFirestoreDocRef(roomId),
        (snap) => {
          if (!snap.exists()) return;
          handleIncomingRemoteSnapshot(snap.data(), roomId);
        },
        (err) => {
          console.warn('[MabiSync] Firestore listener error:', err);
          setSyncStatus('error', `雲端即時監聽中斷（${err?.code || '權限或網路錯誤'}），本機存檔仍正常運作。`);
        }
      );
    }
  }

  // ===========================================================================
  // Public State Save & Manual Cloud Push / Pull
  // ===========================================================================
  function saveState(options = {}) {
    if (!state) return;
    const isObj = options !== null && typeof options === 'object';
    const localOnly = Boolean(isObj && options.localOnly);
    const immediateCloud = options === true || Boolean(isObj && options.immediateCloud);

    // System housekeeping (e.g. 06:00 auto-reset or local tab view switch) persists to localStorage
    // without advancing updatedAt or marking cloud state dirty, preventing stale-tab cloud overwrites.
    if (localOnly) {
      persistLocalState();
      return;
    }

    const knownBaseTs = getKnownRemoteBaseTs();
    state.updatedAt = Math.max(Date.now(), knownBaseTs > 0 ? knownBaseTs + 1 : 0);
    persistLocalState();

    if (isApplyingRemote) return;
    if (syncConfig) {
      syncConfig.hasUnsyncedUserEdit = true;
      persistSyncConfig();
    }

    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) return;
    if (!fbDb && !fbRtdb) return;
    if (!syncConfig.autoSync && !immediateCloud) return;
    if (pendingConflictRecord) return;

    if (pushDebounceTimer) {
      clearTimeout(pushDebounceTimer);
      pushDebounceTimer = null;
    }

    const doPush = async () => {
      pushDebounceTimer = null;
      if (isReconcilingCloud && activeReconcilePromise) {
        try {
          await activeReconcilePromise;
        } catch (_) {}
        if (!syncConfig?.hasUnsyncedUserEdit || pendingConflictRecord) return;
      }

      try {
        setSyncStatus('syncing', '正在檢查雲端版本並同步變更...');
        const remote = await fetchRemoteRecord(syncConfig.syncId);
        const outcome = await reconcileRemoteVsLocal(remote, { allowPush: true });
        if (outcome === 'pushed' || outcome === 'in_sync') {
          setSyncStatus(
            'synced',
            `雲端已同步（代碼：${syncConfig.syncId}｜${
              syncConfig.provider === 'rtdb' ? 'Realtime DB' : 'Firestore'
            }）`
          );
        }
      } catch (err) {
        console.warn('[MabiSync] Auto push failed:', err);
        setSyncStatus('error', `雲端寫入失敗（${err?.code || err?.message || '離線'}），已保存於本機。`);
      }
    };

    if (immediateCloud) {
      doPush();
    } else {
      pushDebounceTimer = setTimeout(doPush, 550);
    }
  }

  async function pushToCloudManual(options = {}) {
    const force = Boolean(options && options.force);
    if (!hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
      showToast('請先在下方填入並儲存 Firebase 設定', 'amber');
      return false;
    }
    if (!fbDb && !fbRtdb) {
      const ok = await connectFirebase({ silentPull: false });
      if (!ok) return false;
    }
    try {
      setSyncStatus('syncing', '正在手動推送本機資料至雲端...');
      const remote = await fetchRemoteRecord(syncConfig.syncId);
      const remoteTs = remote?.payload ? Number(remote.updatedAt || 0) : 0;
      const knownBaseTs = getKnownRemoteBaseTs();

      if (!force && remote?.payload && remoteTs > knownBaseTs && remoteTs > Number(state?.updatedAt || 0)) {
        openCloudConflictModal(remote);
        return false;
      }

      state.updatedAt = Math.max(Date.now(), remoteTs + 1);
      persistLocalState();
      await writeRemoteRecord(syncConfig.syncId, state);
      setSyncStatus('synced', `已手動推送至雲端（代碼：${syncConfig.syncId}）`);
      showToast(`已成功推送本機資料至雲端 (${syncConfig.syncId})！`, 'emerald');
      return true;
    } catch (err) {
      setSyncStatus('error', `推送失敗：${err?.code || err?.message || '連線異常'}`);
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
      setSyncStatus('syncing', `正在從雲端 (${syncConfig.syncId}) 拉取資料...`);
      const remote = await fetchRemoteRecord(syncConfig.syncId);
      if (!remote || !remote.payload) {
        setSyncStatus('synced', `雲端代碼 ${syncConfig.syncId} 尚無存檔資料`);
        showToast(`雲端代碼 ${syncConfig.syncId} 尚無資料，可先點擊「推送至雲端」`, 'amber');
        return false;
      }
      const rTs = Number(remote.updatedAt || Date.now());
      recordKnownRemoteVersion(rTs);
      applyIncomingRemotePayload(remote.payload, rTs);
      closeModal('cloudConflictModal');
      setSyncStatus('synced', `已從雲端拉取最新資料（代碼：${syncConfig.syncId}）`);
      showToast(`已從雲端 (${syncConfig.syncId}) 拉取並套用資料！`, 'emerald');
      return true;
    } catch (err) {
      setSyncStatus('error', `拉取失敗：${err?.code || err?.message || '連線異常'}`);
      showToast('從雲端拉取失敗，請檢查設定或網路狀態', 'rose');
      return false;
    }
  }

  // ===========================================================================
  // Sync Modal UI & Handlers (Shared across all pages)
  // ===========================================================================
  function getSyncModalInnerHtml() {
    return `
      <div class="px-modal-shell w-full max-w-lg max-h-[90vh] flex flex-col">
        <div class="px-4 py-3 px-modal-header flex items-center justify-between shrink-0">
          <div>
            <h3 id="syncModalTitle" class="text-sm sm:text-base font-extrabold">雲端同步與備份管理</h3>
            <p class="text-[11px] text-ink-muted">跨分頁共用 <code class="font-mono text-mana-ink">mabi_mobile_hub_v1</code>・支援自備免費 Firebase</p>
          </div>
          <button type="button" onclick="closeModal('syncModal')" aria-label="關閉同步視窗" class="px-btn px-btn-neutral w-8 h-8 font-bold">✕</button>
        </div>

        <div class="p-4 overflow-y-auto space-y-4 text-xs sm:text-sm">
          <!-- Status Banner -->
          <div class="space-y-1">
            <div id="syncModalStatusBanner" class="p-2.5 px-slot text-xs font-medium"></div>
            <div id="syncLastTimestamp" class="text-[11px] text-ink-muted px-1"></div>
          </div>

          <!-- 1. Sync ID & Manual Push/Pull -->
          <div class="p-3 px-slot space-y-3">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label for="currentSyncIdDisplay" class="text-xs font-extrabold">1. 同步代碼（Sync ID）</label>
                <button type="button" onclick="MabiSync.regenerateSyncId()" class="text-[11px] font-bold text-mana-ink hover:underline">產生新代碼</button>
              </div>
              <div class="flex gap-2">
                <input type="text" id="currentSyncIdDisplay" readonly class="flex-1 px-3 py-1.5 font-mono text-xs font-extrabold px-input" />
                <button type="button" onclick="copySyncId()" class="px-btn px-btn-primary px-3 py-1.5 text-xs shrink-0">複製代碼</button>
              </div>
              <p class="text-[11px] text-ink-muted">在手機／副螢幕電腦綁定同一組 Firebase 與 Sync ID，即可同步角色、日常、倉庫與 21 職符文配裝。</p>
            </div>

            <!-- Bind Other Device Sync ID -->
            <div class="pt-2 border-t-2 border-line space-y-1.5">
              <label for="joinSyncIdInput" class="text-xs font-bold text-ink-sub">切換／綁定其他裝置的同步代碼</label>
              <div class="flex gap-2">
                <input type="text" id="joinSyncIdInput" placeholder="輸入他機代碼（例：MABI-8F3K9A）..." class="flex-1 px-3 py-1.5 font-mono text-xs uppercase px-input" />
                <button type="button" onclick="joinSyncRoom()" class="px-btn px-btn-info px-3 py-1.5 text-xs shrink-0">綁定載入</button>
              </div>
            </div>

            <!-- Manual Push / Pull + AutoSync Toggle -->
            <div class="pt-2 border-t-2 border-line space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-ink-sub">手動雲端操作</span>
                <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer select-none">
                  <input type="checkbox" id="chkAutoCloudSync" onchange="MabiSync.toggleAutoSync(this.checked)" class="px-check" />
                  <span>變更時自動即時同步</span>
                </label>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="MabiSync.pushToCloudManual()" class="px-btn px-btn-primary py-2 px-3 text-xs">
                  ⬆ 推送至雲端 (Push)
                </button>
                <button type="button" onclick="MabiSync.pullFromCloudManual()" class="px-btn px-btn-info py-2 px-3 text-xs">
                  ⬇ 從雲端拉取 (Pull)
                </button>
              </div>
            </div>
          </div>

          <!-- 2. BYO Firebase Config -->
          <div class="p-3 px-slot space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-extrabold">2. 自備 Firebase 雲端設定（BYO Config・僅存本機）</span>
              <select id="fbProviderSelect" aria-label="Firebase 資料庫類型" class="px-2 py-1 text-[11px] font-bold px-input">
                <option value="firestore">Cloud Firestore (推薦)</option>
                <option value="rtdb">Realtime Database</option>
              </select>
            </div>

            <details id="fbQuickPasteDetails" class="group">
              <summary class="text-[11px] font-bold text-crystal-ink cursor-pointer select-none hover:underline">
                快速貼上 Firebase 網頁版設定碼（自動解析 firebaseConfig）
              </summary>
              <div class="mt-1.5 space-y-1.5">
                <textarea id="fbRawPasteInput" rows="3" placeholder="直接貼上 const firebaseConfig = { apiKey: '...', projectId: '...' }; 或 JSON..." class="w-full px-2.5 py-1.5 font-mono text-[11px] px-input"></textarea>
                <button type="button" onclick="MabiSync.parseAndFillFirebaseFields()" class="px-btn px-btn-neutral px-2.5 py-1 text-[11px]">解析填入下方欄位</button>
              </div>
            </details>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label for="fbApiKeyInput" class="text-[10px] font-bold text-ink-muted">apiKey *</label>
                <input type="password" id="fbApiKeyInput" autocomplete="off" placeholder="AIzaSy..." class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs px-input" />
              </div>
              <div>
                <label for="fbProjectIdInput" class="text-[10px] font-bold text-ink-muted">projectId *</label>
                <input type="text" id="fbProjectIdInput" placeholder="my-mabi-hub" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs px-input" />
              </div>
              <div>
                <label for="fbAuthDomainInput" class="text-[10px] font-bold text-ink-muted">authDomain（選填）</label>
                <input type="text" id="fbAuthDomainInput" placeholder="my-mabi-hub.firebaseapp.com" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs px-input" />
              </div>
              <div>
                <label for="fbAppIdInput" class="text-[10px] font-bold text-ink-muted">appId（選填）</label>
                <input type="text" id="fbAppIdInput" placeholder="1:123456:web:abcdef" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs px-input" />
              </div>
              <div class="sm:col-span-2">
                <label for="fbDbUrlInput" class="text-[10px] font-bold text-ink-muted">databaseURL（使用 Realtime Database 時必填）</label>
                <input type="text" id="fbDbUrlInput" placeholder="https://my-mabi-hub-default-rtdb.asia-southeast1.firebasedatabase.app" class="mt-0.5 w-full px-2.5 py-1.5 font-mono text-xs px-input" />
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button type="button" onclick="MabiSync.clearFirebaseConfig()" class="px-btn px-btn-danger-soft px-3 py-1.5 text-xs">
                清除設定（切回純單機）
              </button>
              <button type="button" onclick="MabiSync.saveFirebaseConfigFromModal()" class="px-btn px-btn-primary px-4 py-1.5 text-xs">
                儲存並連線雲端
              </button>
            </div>
          </div>

          <!-- 3. Local JSON Export / Import Fallback & Reset -->
          <div class="space-y-2 pt-1">
            <div class="text-xs font-extrabold">3. 本機 JSON 備份檔與資料重置</div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="exportJsonBackup()" class="px-btn px-btn-neutral py-2 px-3 text-xs">
                ⬇ 匯出 JSON 備份
              </button>
              <label tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.querySelector('input').click();}" class="px-btn px-btn-neutral py-2 px-3 text-xs text-center">
                ⬆ 匯入 JSON 還原
                <input type="file" accept=".json,application/json" onchange="importJsonBackup(event)" class="hidden" />
              </label>
            </div>
            <div class="pt-2 border-t-2 border-line flex items-center justify-between gap-2">
              <span class="text-[11px] text-ink-muted">想清空資料重新設定本尊職業？</span>
              <button type="button" onclick="MabiSync.resetToCleanStart()" class="px-btn px-btn-danger-soft px-2.5 py-1.5 text-[11px] shrink-0">
                重置為全新空白開局
              </button>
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
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'syncModalTitle');
      modal.className =
        'hidden fixed inset-0 z-[65] px-modal-backdrop flex items-center justify-center p-3';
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
        syncConfig.lastRemoteUpdatedAt = 0;
        syncConfig.lastRemoteSyncId = syncConfig.syncId;
        syncConfig.hasUnsyncedUserEdit = false;
        pendingConflictRecord = null;
        closeModal('cloudConflictModal');
        persistSyncConfig();
        populateSyncModalFields();
        if (hasValidFirebaseConfig(syncConfig.firebaseConfig)) {
          await connectFirebase({ silentPull: false });
          await pushToCloudManual({ force: true });
          if (syncConfig.autoSync) attachRemoteListener();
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
    syncConfig.lastRemoteUpdatedAt = 0;
    syncConfig.lastRemoteSyncId = cleaned;
    syncConfig.hasUnsyncedUserEdit = false;
    pendingConflictRecord = null;
    closeModal('cloudConflictModal');
    persistSyncConfig();
    if (input) input.value = '';
    const display = document.getElementById('currentSyncIdDisplay');
    if (display) display.value = cleaned;

    if (hasValidFirebaseConfig(syncConfig.firebaseConfig)) {
      await connectFirebase({ silentPull: false });
      const pulled = await pullFromCloudManual();
      if (syncConfig.autoSync) attachRemoteListener();
      if (pulled) {
        closeModal('onboardingModal');
      } else {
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
      reconcileCloudOnResume('toggle_autosync');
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
      if (state?.onboardingCompleted) closeModal('onboardingModal');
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
        pendingConflictRecord = null;
        closeModal('cloudConflictModal');
        syncConfig.firebaseConfig = null;
        persistSyncConfig();
        populateSyncModalFields();
        setSyncStatus('offline', '已切回純本機離線存檔模式（mabi_mobile_hub_v1）。');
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
        imported.onboardingCompleted = true;
        state = ensureBaseStateIntegrity(imported);
        saveState({ immediateCloud: true });
        applyTheme();
        notifyStateListeners('import');
        closeModal('syncModal');
        closeModal('onboardingModal');
        showToast('已成功還原 JSON 備份資料！', 'emerald');
      } catch (err) {
        showToast('JSON 檔案格式不正確，無法還原', 'rose');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  function resetToCleanStart() {
    openConfirmModal(
      '重置為全新空白開局',
      '確定要清空本機所有角色、日常勾選、倉庫數量與符文配裝，恢復為全新空白開局並重新選擇本尊職業嗎？（建議可先匯出 JSON 備份）',
      () => {
        state = applyNormalizers(createBaseHubState());
        persistLocalState();
        if (syncConfig) {
          syncConfig.hasUnsyncedUserEdit = false;
          persistSyncConfig();
        }
        applyTheme();
        notifyStateListeners('reset');
        closeModal('syncModal');
        openOnboardingModal();
        showToast('已恢復為全新空白開局！請選擇本尊職業', 'emerald');
      }
    );
  }

  // ===========================================================================
  // First-Time User Onboarding Flow (Select Main Class -> Redirect to runes.html)
  // ===========================================================================
  let onboardingSelectedClassId = null;

  function ensureOnboardingModalMounted() {
    let modal = document.getElementById('onboardingModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'onboardingModal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'onboardingModalTitle');
      modal.className =
        'hidden fixed inset-0 z-[60] px-modal-backdrop flex items-center justify-center p-3';
      document.body.appendChild(modal);
    }
    renderOnboardingModal();
  }

  function renderOnboardingModal() {
    const modal = document.getElementById('onboardingModal');
    if (!modal) return;
    const Data = window.MabiRunesData;
    const archetypes = Data?.ARCHETYPES || [
      { id: 'warrior_group', name: '戰士系', icon: '' },
    ];
    const classes = Data?.CLASSES || [
      { id: 'warrior', archetype: 'warrior_group', name: '戰士', icon: '' },
    ];
    const selectedCls = classes.find((c) => c.id === onboardingSelectedClassId) || null;
    const currentNameVal =
      document.getElementById('onboardCharNameInput')?.value ??
      (state?.characters?.[0]?.name || '本尊');

    const gridHtml = archetypes
      .map((arch) => {
        const archClasses = classes.filter((c) => c.archetype === arch.id);
        const archIconHtml = Data?.renderArchetypeIcon
          ? Data.renderArchetypeIcon(arch, 'w-4 h-4')
          : arch.icon;
        return `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between border-b-2 border-line pb-1">
              <span class="text-xs font-bold text-ink inline-flex items-center gap-1.5">${archIconHtml}<span>${escapeHtml(arch.name)}</span></span>
              ${
                arch.armorType
                  ? `<span class="text-[10px] font-bold text-ink-muted">${escapeHtml(arch.armorType)}</span>`
                  : ''
              }
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              ${archClasses
                .map((cls) => {
                  const isSel = cls.id === onboardingSelectedClassId;
                  const seasonBadgeCls =
                    cls.introSeason === 'S2' ? 'px-badge px-tone-info' : 'px-badge px-tone-primary';
                  const clsIconHtml = Data?.renderClassIcon
                    ? Data.renderClassIcon(cls, 'w-6 h-6')
                    : cls.icon;
                  return `
                    <button type="button" data-onboard-class="${cls.id}" aria-pressed="${isSel}" onclick="MabiSync.selectOnboardingClass('${
                    cls.id
                  }')" class="text-left p-2.5 px-card ${isSel ? 'px-card-active' : ''}">
                      <div class="flex items-center justify-between gap-1">
                        <span class="inline-flex items-center justify-center w-6 h-6">${clsIconHtml}</span>
                        <div class="flex items-center gap-1">
                          ${
                            cls.seasonBadge
                              ? `<span class="text-[9px] font-mono px-1 py-0.5 ${seasonBadgeCls}">${cls.introSeason}</span>`
                              : ''
                          }
                          ${
                            isSel
                              ? '<span class="text-[9px] font-bold px-1.5 py-0.5 bg-mana-btn text-white border border-line-strong">▶ 已選</span>'
                              : ''
                          }
                        </div>
                      </div>
                      <div class="mt-1.5 text-xs sm:text-sm font-bold truncate">${escapeHtml(cls.name)}</div>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      })
      .join('');

    modal.innerHTML = `
      <div class="px-modal-shell w-full max-w-2xl max-h-[92vh] flex flex-col">
        <div class="px-4 sm:px-5 py-3.5 px-modal-header flex items-center gap-3 shrink-0">
          <div class="w-9 h-9 px-crest flex items-center justify-center font-extrabold text-sm shrink-0">
            M
          </div>
          <div class="min-w-0">
            <h2 id="onboardingModalTitle" class="text-sm sm:text-base font-extrabold">歡迎使用《瑪奇Mobile》分身管家 &amp; 符文計算機</h2>
            <p class="text-[11px] text-ink-muted">已為您準備好乾淨空白開局！請先選擇您的本尊職業以開啟專屬符文配裝。</p>
          </div>
        </div>

        <div class="p-4 sm:p-5 overflow-y-auto space-y-4">
          <!-- Step 1: Character Name -->
          <div class="p-3 px-slot flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <label for="onboardCharNameInput" class="text-xs font-extrabold text-ink shrink-0">
              1. 本尊角色名稱
            </label>
            <input type="text" id="onboardCharNameInput" value="${escapeHtml(
              currentNameVal
            )}" placeholder="輸入角色暱稱（預設：本尊）" class="flex-1 px-3 py-1.5 text-xs sm:text-sm font-bold px-input" />
          </div>

          <!-- Step 2: 21 Classes Grid -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-ink">2. 選擇本尊主修職業（6 大系全 21 職）</span>
              <span class="text-[11px] text-ink-muted">之後隨時可新增分身或切換職業</span>
            </div>
            <div class="space-y-3.5">
              ${gridHtml}
            </div>
          </div>
        </div>

        <div class="px-4 sm:px-5 py-3 border-t-2 border-line-strong bg-elevated flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          <button type="button" onclick="MabiSync.openSyncModal()" class="text-left text-[11px] font-bold text-crystal-ink hover:underline">
            已有他機同步代碼或 JSON 備份？點此直接匯入還原
          </button>
          <button type="button" id="btnCompleteOnboarding" onclick="MabiSync.completeOnboarding()" ${
            selectedCls ? '' : 'disabled'
          } class="px-btn ${selectedCls ? 'px-btn-primary' : 'px-btn-neutral'} px-4 py-2.5 text-xs sm:text-sm font-extrabold shrink-0">
            ${
              selectedCls
                ? `<span class="inline-flex items-center gap-1.5">${
                    Data?.renderClassIcon ? Data.renderClassIcon(selectedCls, 'w-4 h-4') : ''
                  }<span>以「${escapeHtml(selectedCls.name)}」開始 → 前往符文配裝</span></span>`
                : '請先點選上方任一職業'
            }
          </button>
        </div>
      </div>
    `;
  }

  function openOnboardingModal() {
    onboardingSelectedClassId = null;
    ensureOnboardingModalMounted();
    const el = document.getElementById('onboardingModal');
    if (el) el.classList.remove('hidden');
  }

  function selectOnboardingClass(classId) {
    onboardingSelectedClassId = classId;
    renderOnboardingModal();
  }

  function completeOnboarding() {
    if (!onboardingSelectedClassId) {
      showToast('請先選擇您的本尊職業', 'amber');
      return;
    }
    const rawName = document.getElementById('onboardCharNameInput')?.value || '';
    const charName = rawName.trim() || '本尊';
    const cls = window.MabiRunesData?.findClassById(onboardingSelectedClassId);

    state.characters = [
      {
        id: 'c_main',
        name: charName,
        tag: '本尊',
        classId: onboardingSelectedClassId,
      },
    ];
    state.selectedCharId = 'c_main';
    state.charRunes = {};
    state.charClassRunes = {};
    state.charRuneParams = {};
    state.charOwnedRunes = {};
    state.charPinnedRunes = {};
    if (cls?.defaultWeights) {
      state.charRuneParams.c_main = {
        baseCritRate: 25,
        baseCritDmg: 150,
        multiWeight: cls.defaultWeights.multi,
        burstWeight: cls.defaultWeights.burst,
      };
    }
    state.onboardingCompleted = true;
    saveState({ immediateCloud: true });

    closeModal('onboardingModal');

    // Redirect to runes.html (on https://an-li.tw/mabi_mobile_support/ -> https://an-li.tw/mabi_mobile_support/runes.html)
    const path = window.location.pathname || '';
    const isAlreadyOnRunesPage =
      path.endsWith('/runes.html') ||
      path.endsWith('\\runes.html') ||
      path.endsWith('runes.html') ||
      Boolean(document.getElementById('runeCharStrip'));

    if (!isAlreadyOnRunesPage) {
      window.location.href = './runes.html';
    } else {
      notifyStateListeners('onboarding');
      showToast(`歡迎！已設定本尊「${charName}（${cls ? cls.name : onboardingSelectedClassId}）」`, 'emerald');
    }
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

  function applyAppVersionBadges() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    document.querySelectorAll('[data-app-version]').forEach((el) => {
      el.textContent = APP_VERSION;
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

    initialCloudSyncSettled = false;
    isReconcilingCloud = false;
    activeReconcilePromise = null;
    pendingConflictRecord = null;

    syncConfig = loadSyncConfig();
    const { data, migratedFrom } = readRawLocalState();

    // Seamlessly seed lastRemoteUpdatedAt for browsers upgrading from v24 that already synced earlier,
    // preserving their true historical sync baseline before any local timers or clicks can run.
    if (
      !syncConfig.lastRemoteUpdatedAt &&
      syncConfig.lastSyncedAt &&
      hasValidFirebaseConfig(syncConfig.firebaseConfig)
    ) {
      const seededTs = Number(data?.updatedAt || 0) || Date.parse(syncConfig.lastSyncedAt) || 0;
      if (seededTs > 0) {
        syncConfig.lastRemoteUpdatedAt = seededTs;
        syncConfig.lastRemoteSyncId = syncConfig.syncId;
        persistSyncConfig();
      }
    }

    state = ensureBaseStateIntegrity(data);
    persistLocalState();

    applyTheme();
    applyAppVersionBadges();
    ensureConfirmModalMounted();
    ensureCloudConflictModalMounted();
    ensureSyncModalMounted();
    updateSyncIndicators();

    if (migratedFrom) {
      console.info(`[MabiSync] Seamlessly migrated state from ${migratedFrom} -> ${STORAGE_KEY}`);
    }

    if (!state.onboardingCompleted) {
      openOnboardingModal();
    }

    // Cross-tab live synchronization, mobile wake-up cloud pull, & Escape modal dismissal
    if (!window.__mabiSyncStorageBound) {
      window.__mabiSyncStorageBound = true;
      window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const dismissOrder = [
          'confirmModal',
          'syncModal',
          'transferModal',
          'itemModal',
          'taskModal',
          'settingsModal',
          'runePickerModal',
          'classPickerModal',
          'charModal',
        ];
        for (const id of dismissOrder) {
          const el = document.getElementById(id);
          if (el && !el.classList.contains('hidden')) {
            closeModal(id);
            e.preventDefault();
            break;
          }
        }
      });

      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            const incoming = JSON.parse(e.newValue);
            if (Number(incoming?.updatedAt || 0) !== Number(state?.updatedAt || 0)) {
              state = ensureBaseStateIntegrity(incoming);
              applyTheme();
              if (state.onboardingCompleted) closeModal('onboardingModal');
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

      // Mobile / secondary tab foreground resume protection: pull newer cloud data BEFORE any timer/push can overwrite it
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            lastHiddenAt = Date.now();
          } else {
            reconcileCloudOnResume('visibilitychange');
          }
        });
      }

      window.addEventListener('pageshow', (e) => {
        if (e?.persisted || (lastCloudCheckAt > 0 && Date.now() - lastCloudCheckAt > 5000)) {
          reconcileCloudOnResume('pageshow');
        }
      });

      window.addEventListener('focus', () => {
        syncFromLocalStorageIfNewer();
        if (lastCloudCheckAt > 0 && Date.now() - lastCloudCheckAt > 15000) {
          reconcileCloudOnResume('focus');
        }
      });

      window.addEventListener('online', () => {
        if (hasValidFirebaseConfig(syncConfig?.firebaseConfig)) {
          reconcileCloudOnResume('online');
        }
      });
      window.addEventListener('offline', () => {
        setSyncStatus('offline', '網路已中斷，自動切換至本機離線存檔模式。');
      });

      // Desktop mouse-wheel -> horizontal scroll for character & category strips
      // Prevents vertical page scrolling whenever the pointer is over a scrollable character strip.
      if (typeof document.addEventListener === 'function') {
        document.addEventListener('wheel', handleHorizontalStripWheel, { passive: false });
      }

      window.addEventListener('resize', () => {
        syncStripArrows('runeCharStrip', 'btnCharScrollPrev', 'btnCharScrollNext');
        syncStripArrows('charCardStrip', 'btnDashCharPrev', 'btnDashCharNext');
      });
    }

    // Fail-safe timeout so slow cellular networks never block local daily countdown resets indefinitely
    setTimeout(() => {
      if (!initialCloudSyncSettled) {
        initialCloudSyncSettled = true;
      }
    }, 6000);

    // Kick off optional Firebase connection asynchronously without blocking page render
    connectFirebase({ silentPull: true });

    return state;
  }

  function handleHorizontalStripWheel(e) {
    if (!e || e.ctrlKey || e.metaKey) return false;
    const rawTarget = e.target;
    const targetEl =
      rawTarget && rawTarget.nodeType === 1
        ? rawTarget
        : rawTarget && rawTarget.parentElement
        ? rawTarget.parentElement
        : null;
    if (!targetEl || typeof targetEl.closest !== 'function') return false;

    const strip = targetEl.closest(
      '#charCardStrip, #runeCharStrip, #invGridLocStrip, .px-hscroll, [data-wheel-x], #invCategoryBar'
    );
    if (!strip) return false;

    const isCharStrip =
      strip.id === 'charCardStrip' ||
      strip.id === 'runeCharStrip' ||
      strip.id === 'invGridLocStrip' ||
      strip.classList?.contains('px-hscroll') ||
      strip.hasAttribute?.('data-char-strip');

    const maxScroll = Math.max(0, (strip.scrollWidth || 0) - (strip.clientWidth || 0));
    if (maxScroll <= 1) {
      return false;
    }

    const absY = Math.abs(Number(e.deltaY) || 0);
    const absX = Math.abs(Number(e.deltaX) || 0);
    if (absY === 0 && absX === 0) return false;

    // If user uses a native horizontal trackpad swipe, let deltaX drive or map deltaY -> horizontal
    const primaryDelta = absY >= absX ? Number(e.deltaY) || 0 : Number(e.deltaX) || 0;
    let deltaPx = primaryDelta;
    if (e.deltaMode === 1) {
      // DOM_DELTA_LINE (Firefox / Linux / Windows line mode)
      deltaPx = primaryDelta * 42;
    } else if (e.deltaMode === 2) {
      // DOM_DELTA_PAGE
      deltaPx = primaryDelta * Math.max(180, (strip.clientWidth || 320) * 0.85);
    }

    const curLeft = Number(strip.scrollLeft) || 0;
    const atLeft = curLeft <= 0 && deltaPx < 0;
    const atRight = curLeft >= maxScroll - 0.5 && deltaPx > 0;

    // On character rows, ALWAYS block vertical page scroll even at strip boundaries;
    // on secondary category pill bars, block vertical scroll while scrolling within bounds.
    if (!isCharStrip && (atLeft || atRight)) {
      return false;
    }

    if (typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    const nextLeft = Math.max(0, Math.min(maxScroll, curLeft + deltaPx));
    strip.scrollLeft = nextLeft;
    return true;
  }

  function scrollStripBy(stripId, deltaPx) {
    const el = document.getElementById(stripId);
    if (!el) return;
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ left: deltaPx, behavior: 'smooth' });
    } else {
      el.scrollLeft += deltaPx;
    }
  }

  function syncStripArrows(stripId, prevBtnId, nextBtnId) {
    const el = document.getElementById(stripId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);
    if (!el || !prevBtn || !nextBtn) return;
    const hasOverflow = (el.scrollWidth || 0) > (el.clientWidth || 0) + 4;
    prevBtn.classList.toggle('hidden', !hasOverflow);
    nextBtn.classList.toggle('hidden', !hasOverflow);
  }

  function ensureActiveChildVisible(stripId) {
    const el = document.getElementById(stripId);
    if (!el || typeof el.querySelector !== 'function') return;
    const active = el.querySelector('.px-card-active');
    if (!active) return;
    const left = active.offsetLeft || 0;
    const right = left + (active.offsetWidth || 0);
    const viewLeft = el.scrollLeft || 0;
    const viewRight = viewLeft + (el.clientWidth || 0);
    if (left < viewLeft) {
      el.scrollLeft = Math.max(0, left - 8);
    } else if (right > viewRight) {
      el.scrollLeft = right - (el.clientWidth || 0) + 8;
    }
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
    APP_VERSION,
    STORAGE_KEY,
    SYNC_CFG_KEY,
    DEFAULT_CHARACTERS,
    init,
    applyAppVersionBadges,
    getState,
    replaceState,
    saveState,
    isCloudSyncPending,
    reconcileCloudOnResume,
    syncFromLocalStorageIfNewer,
    resolveCloudConflictUseCloud,
    resolveCloudConflictForceLocal,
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
    resetToCleanStart,
    openOnboardingModal,
    selectOnboardingClass,
    completeOnboarding,
    scrollStripBy,
    handleHorizontalStripWheel,
    syncStripArrows,
    ensureActiveChildVisible,
    TASK_REGION_ORDER,
    NON_TOWN_REGION_LABEL,
    extractTaskRegionInfo,
    normalizeNpcLocationOrder,
    sortTasksByMode,
    sortTasksByTypeAndRegion,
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
    scrollStripBy,
  });
})();

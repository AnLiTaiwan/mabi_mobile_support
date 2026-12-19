/**
 * Mabinogi Mobile Multi-Char Dashboard & Shared Warehouse Controller (js/dashboard-app.js)
 * Depends on:
 *   - js/runes-data.js     (window.MabiRunesData)
 *   - js/dashboard-data.js (window.MabiDashboardData)
 *   - js/sync.js           (window.MabiSync)
 * Works offline via file:/// and online on GitHub Pages / Google Sites (no build step).
 */
(function () {
  'use strict';

  const DashData = window.MabiDashboardData || {
    DEFAULT_TASKS: [],
    ITEM_CATEGORIES: [],
    DEFAULT_ITEMS: [],
  };
  const { DEFAULT_TASKS, ITEM_CATEGORIES, DEFAULT_ITEMS } = DashData;

  // ===========================================================================
  // 1. Application State & UI Ephemeral View State
  // ===========================================================================
  let state = null;
  let activeMainTab = 'single'; // single | matrix | inventory
  let taskTypeFilter = 'all';   // all | daily | weekly | shared
  let taskRegionFilter = 'all'; // all | regionName
  let invSubView = 'compare';   // compare | grid | overview
  let invCategory = 'all';
  let invSearch = '';
  let invNonZeroOnly = false;
  let invGridTarget = 'shared'; // 'shared' | charId
  let showIgnoredTasks = false; // Ephemeral toggle to reveal per-char ignored / globally hidden tasks
  let countdownTimerId = null;

  const TASK_SORT_MODES = [
    { value: 'type_region', label: '排序：每日→每週（北→南）' },
    { value: 'region_asc', label: '地區排序：北→南（同城集中）' },
    { value: 'region_desc', label: '地區排序：南→北（艾明→堤村）' },
    { value: 'uncompleted', label: '未完成優先（依地區）' },
    { value: 'title_asc', label: '任務名稱排序' },
    { value: 'custom', label: '自訂順序（任務管理 ↑↓）' },
  ];
  const VALID_TASK_SORT_MODES = new Set(TASK_SORT_MODES.map((m) => m.value));

  // Shared MabiSync helpers
  const escapeHtml = (s) => window.MabiSync.escapeHtml(s);
  const renderItemGraphic = (item, sizeCls = 'w-6 h-6') =>
    DashData.renderItemIcon ? DashData.renderItemIcon(item, sizeCls) : '';
  const showToast = (msg, tone) => window.MabiSync.showToast(msg, tone);
  const openModal = (id) => window.MabiSync.openModal(id);
  const closeModal = (id) => window.MabiSync.closeModal(id);
  const openConfirmModal = (title, msg, cb) => window.MabiSync.openConfirmModal(title, msg, cb);

  function ensureDashboardState(merged) {
    const now = new Date();
    if (!Array.isArray(merged.tasks)) {
      merged.tasks = window.MabiSync.deepClone(DEFAULT_TASKS);
      merged.migratedTasksV2_202612 = true;
      merged.migratedTasksV3_BlackHoleBarrier = true;
      merged.migratedTasksV4_Emulsifier = true;
      merged.migratedTasksV5_SplitBlackHole = true;
      merged.migratedTasksV6_CraftingWeekly = true;
      merged.migratedTasksV7_NpcFormatAndCleanup = true;
      merged.migratedTasksV8_RegionSort = true;
      merged.migratedTasksV9_FieldBoss = true;
      merged.migratedTasksV10_AccountSharedEmulsifier = true;
      merged.migratedTasksV11_SplitMultiNpcAndFormat = true;
      merged.migratedTasksV12_SplitRaidBosses = true;
    }
    if (!merged.charIgnoredTasks || typeof merged.charIgnoredTasks !== 'object') {
      merged.charIgnoredTasks = {};
    }
    if (!Array.isArray(merged.items) || merged.items.length === 0) {
      merged.items = window.MabiSync.deepClone(DEFAULT_ITEMS);
      merged.migratedOfficialItemsV2_RealOcr = true;
    }

    if (!merged.migratedOfficialItemsV3_RealIcons210 && Array.isArray(merged.items)) {
      const existingIds = new Set(merged.items.map((it) => it && it.id));
      for (const defIt of DEFAULT_ITEMS) {
        if (!existingIds.has(defIt.id)) {
          merged.items.push(window.MabiSync.deepClone(defIt));
          existingIds.add(defIt.id);
        }
      }
      const emojiRe = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2300-\u23FF\u2B50]/u;
      merged.items.forEach((it) => {
        if (!it || typeof it !== 'object') return;
        if (String(it.id || '').startsWith('i_') || emojiRe.test(String(it.icon || ''))) {
          it.icon = '';
        }
      });
      merged.migratedOfficialItemsV3_RealIcons210 = true;
    } else if (!merged.migratedOfficialItemsV2_RealOcr) {
      const existingIds = new Set(merged.items.map((it) => it && it.id));
      const stem = merged.items.find((it) => it && it.id === 'i_long_stem');
      if (stem && stem.name === '長莖') {
        stem.name = '長莖稈';
      }
      for (const defIt of DEFAULT_ITEMS) {
        if (!existingIds.has(defIt.id)) {
          merged.items.push(window.MabiSync.deepClone(defIt));
          existingIds.add(defIt.id);
        }
      }
      merged.migratedOfficialItemsV2_RealOcr = true;
    }

    if (!merged.inventory || typeof merged.inventory !== 'object') {
      merged.inventory = { shared: {}, chars: {} };
    } else {
      if (!merged.inventory.shared || typeof merged.inventory.shared !== 'object') {
        merged.inventory.shared = {};
      }
      if (!merged.inventory.chars || typeof merged.inventory.chars !== 'object') {
        merged.inventory.chars = {};
      }
    }

    if (!merged.settings) merged.settings = {};
    if (!VALID_TASK_SORT_MODES.has(merged.settings.taskSortMode)) {
      merged.settings.taskSortMode = 'type_region';
    }
    if (!merged.settings.abyssHoleAnchorIso || !Number.isFinite(Date.parse(merged.settings.abyssHoleAnchorIso))) {
      merged.settings.abyssHoleAnchorIso = '2026-12-16T06:35:00.000Z';
    }
    if (!merged.settings.abyssHoleTz) {
      merged.settings.abyssHoleTz = 'auto';
    }

    if (!merged.lastReset?.dailyKey) {
      merged.lastReset.dailyKey = getCurrentResetPeriodKey('daily', merged.settings, now);
    }
    if (!merged.lastReset?.weeklyKey) {
      merged.lastReset.weeklyKey = getCurrentResetPeriodKey('weekly', merged.settings, now);
    }

    // Smart warehouse filter default: auto-enable non-zero view once user has recorded stock
    if (typeof merged.settings?.invNonZeroOnly === 'boolean') {
      invNonZeroOnly = merged.settings.invNonZeroOnly;
    } else {
      const hasSharedStock = Object.values(merged.inventory.shared || {}).some((v) => Number(v) > 0);
      const hasCharStock = Object.values(merged.inventory.chars || {}).some((m) =>
        Object.values(m || {}).some((v) => Number(v) > 0)
      );
      invNonZeroOnly = hasSharedStock || hasCharStock;
    }

    return merged;
  }

  // ===========================================================================
  // 2A. Abyss Black Hole (通往深淵的黑色坑洞 / 紫洞) 36h15m Tracker Engine
  //     Default Anchor: 2026-12-16 15:35 JST (2026-12-16T06:35:00.000Z)
  // ===========================================================================
  const ABYSS_HOLE_DEFAULT_ANCHOR_ISO = '2026-12-16T06:35:00.000Z';
  const ABYSS_HOLE_OPEN_MS = 15 * 60 * 1000;          // Open 15 minutes
  const ABYSS_HOLE_COOLDOWN_MS = 36 * 60 * 60 * 1000; // Cooldown 36 hours after close
  const ABYSS_HOLE_CYCLE_MS = ABYSS_HOLE_OPEN_MS + ABYSS_HOLE_COOLDOWN_MS; // 36h 15m
  const ABYSS_HOLE_NOTICE_MS = 60 * 60 * 1000;        // 1h in-game map broadcast lead
  let lastRenderedAbyssScheduleKey = '';

  function getAbyssDisplayTzInfo() {
    const pref = state?.settings?.abyssHoleTz || 'auto';
    if (pref === 'Asia/Tokyo') {
      return { pref, iana: 'Asia/Tokyo', tag: 'JST', inputCode: 'JST' };
    }
    if (pref === 'Asia/Taipei') {
      return { pref, iana: 'Asia/Taipei', tag: 'TST', inputCode: 'TST' };
    }
    const offsetMin = -new Date().getTimezoneOffset(); // +540 for UTC+9, +480 for UTC+8
    if (offsetMin === 540) {
      return { pref: 'auto', iana: 'Asia/Tokyo', tag: 'JST', inputCode: 'JST' };
    }
    if (offsetMin === 480) {
      return { pref: 'auto', iana: 'Asia/Taipei', tag: 'TST', inputCode: 'TST' };
    }
    const sign = offsetMin >= 0 ? '+' : '-';
    const absH = Math.floor(Math.abs(offsetMin) / 60);
    const absM = Math.abs(offsetMin) % 60;
    const tag = absM ? `UTC${sign}${absH}:${String(absM).padStart(2, '0')}` : `UTC${sign}${absH}`;
    return { pref: 'auto', iana: undefined, tag, inputCode: 'LOCAL' };
  }

  function extractTzDateParts(ms, ianaTz) {
    const dtf = new Intl.DateTimeFormat('zh-TW', {
      ...(ianaTz ? { timeZone: ianaTz } : {}),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const map = {};
    dtf.formatToParts(new Date(ms)).forEach((p) => {
      map[p.type] = p.value;
    });
    const wk = String(map.weekday || '').replace('週', '');
    const hh = map.hour === '24' ? '00' : String(map.hour || '00').padStart(2, '0');
    const mm = String(map.minute || '00').padStart(2, '0');
    return {
      year: map.year,
      month: String(map.month || '01').padStart(2, '0'),
      day: String(map.day || '01').padStart(2, '0'),
      weekdayShort: wk,
      hour: hh,
      minute: mm,
      hourNum: Number(hh),
    };
  }

  function formatAbyssWindow(startMs, endMs, ianaTz, tag = '') {
    const s = extractTzDateParts(startMs, ianaTz);
    const e = extractTzDateParts(endMs, ianaTz);
    const crossDay = s.day !== e.day ? `${e.month}/${e.day} ` : '';
    const suffix = tag ? ` ${tag}` : '';
    return `${s.month}/${s.day}(${s.weekdayShort}) ${s.hour}:${s.minute}~${crossDay}${e.hour}:${e.minute}${suffix}`;
  }

  function formatAbyssPoint(ms, ianaTz, tag = '') {
    const s = extractTzDateParts(ms, ianaTz);
    const suffix = tag ? ` ${tag}` : '';
    return `${s.month}/${s.day}(${s.weekdayShort}) ${s.hour}:${s.minute}${suffix}`;
  }

  function getAbyssAnchorMs() {
    const raw = state?.settings?.abyssHoleAnchorIso || ABYSS_HOLE_DEFAULT_ANCHOR_ISO;
    const parsed = Date.parse(raw);
    return Number.isFinite(parsed) ? parsed : Date.parse(ABYSS_HOLE_DEFAULT_ANCHOR_ISO);
  }

  function computeAbyssHoleState(nowMs = Date.now()) {
    const anchorMs = getAbyssAnchorMs();
    let k = Math.floor((nowMs - anchorMs) / ABYSS_HOLE_CYCLE_MS);
    let startMs = anchorMs + k * ABYSS_HOLE_CYCLE_MS;
    let endMs = startMs + ABYSS_HOLE_OPEN_MS;
    if (nowMs >= endMs) {
      k += 1;
      startMs += ABYSS_HOLE_CYCLE_MS;
      endMs = startMs + ABYSS_HOLE_OPEN_MS;
    }

    let status = 'cooldown';
    let remainMs = startMs - nowMs;
    if (nowMs >= startMs && nowMs < endMs) {
      status = 'open';
      remainMs = endMs - nowMs;
    } else if (startMs - nowMs <= ABYSS_HOLE_NOTICE_MS) {
      status = 'notice';
      remainMs = startMs - nowMs;
    }

    return {
      anchorMs,
      cycleIndex: k,
      startMs,
      endMs,
      nextStartMs: startMs + ABYSS_HOLE_CYCLE_MS,
      nextEndMs: startMs + ABYSS_HOLE_CYCLE_MS + ABYSS_HOLE_OPEN_MS,
      status,
      remainMs: Math.max(0, remainMs),
    };
  }

  function formatDurationCompact(ms, showHoursAlways = true) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const hh = Math.floor(sec / 3600);
    const mm = Math.floor((sec % 3600) / 60);
    const ss = sec % 60;
    if (!showHoursAlways && hh === 0) {
      return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    }
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  }

  function updateAbyssHoleTracker(now = new Date()) {
    if (!state) return;
    const nowMs = now.getTime();
    const info = computeAbyssHoleState(nowMs);
    const tz = getAbyssDisplayTzInfo();

    const iconSlotEl = document.getElementById('abyssHoleIconSlot');
    if (iconSlotEl && !iconSlotEl.innerHTML && DashData.renderTaskIcon) {
      iconSlotEl.innerHTML = DashData.renderTaskIcon('blackhole', 'w-3.5 h-3.5');
    }

    const badgeEl = document.getElementById('abyssHoleStatusBadge');
    const statusTextEl = document.getElementById('abyssHoleStatusText');
    const cdEl = document.getElementById('abyssHoleCountdownLabel');
    const winEl = document.getElementById('abyssHoleWindowLabel');
    const subEl = document.getElementById('abyssHoleNextSubLabel');

    const curWindowStr = formatAbyssWindow(info.startMs, info.endMs, tz.iana, tz.tag);
    const nextStartStr = formatAbyssPoint(info.nextStartMs, tz.iana);

    if (badgeEl && statusTextEl && cdEl && winEl) {
      if (info.status === 'open') {
        badgeEl.className =
          'px-1.5 py-0.5 text-[11px] font-extrabold px-badge px-tone-danger inline-flex items-center gap-1 shrink-0';
        statusTextEl.textContent = '紫洞開放中！';
        cdEl.className = 'text-xs sm:text-sm font-mono font-extrabold tabular-nums text-ruby-ink';
        cdEl.textContent = `剩 ${formatDurationCompact(info.remainMs, false)} 關門`;
        winEl.textContent = `本場 ${curWindowStr}`;
        if (subEl) subEl.textContent = `｜下場 ${nextStartStr}`;
      } else if (info.status === 'notice') {
        badgeEl.className =
          'px-1.5 py-0.5 text-[11px] font-extrabold px-badge px-tone-gold inline-flex items-center gap-1 shrink-0';
        statusTextEl.textContent = '紫洞預告中';
        cdEl.className = 'text-xs sm:text-sm font-mono font-extrabold tabular-nums text-gold-ink';
        cdEl.textContent = `${formatDurationCompact(info.remainMs, false)} 後開洞`;
        winEl.textContent = `${curWindowStr}`;
        if (subEl) subEl.textContent = `｜狩獵場地圖已預告・下場 ${nextStartStr}`;
      } else {
        badgeEl.className =
          'px-1.5 py-0.5 text-[11px] font-extrabold px-badge px-tone-teal inline-flex items-center gap-1 shrink-0';
        statusTextEl.textContent = '下次紫洞';
        cdEl.className = 'text-xs sm:text-sm font-mono font-extrabold tabular-nums text-ink';
        cdEl.textContent = `${formatDurationCompact(info.remainMs, true)} 後`;
        winEl.textContent = curWindowStr;
        if (subEl) subEl.textContent = `｜再下場 ${nextStartStr}`;
      }
    }

    const modalEl = document.getElementById('abyssHoleModal');
    if (modalEl && !modalEl.classList.contains('hidden')) {
      const mBadge = document.getElementById('abyssModalStatusBadge');
      const mCd = document.getElementById('abyssModalCountdown');
      const mWin = document.getElementById('abyssModalCurrentWindow');
      if (mBadge && mCd && mWin) {
        if (info.status === 'open') {
          mBadge.className = 'px-2 py-0.5 text-xs font-extrabold px-badge px-tone-danger';
          mBadge.textContent = '紫洞現正開放中（15 分鐘內可壓秒進場）';
          mCd.textContent = `剩餘 ${formatDurationCompact(info.remainMs, false)} 關閉入口`;
        } else if (info.status === 'notice') {
          mBadge.className = 'px-2 py-0.5 text-xs font-extrabold px-badge px-tone-gold';
          mBadge.textContent = '狩獵場地圖預告中（1 小時內開洞）';
          mCd.textContent = `倒數 ${formatDurationCompact(info.remainMs, false)} 開啟`;
        } else {
          mBadge.className = 'px-2 py-0.5 text-xs font-extrabold px-badge px-tone-teal';
          mBadge.textContent = '冷卻中';
          mCd.textContent = `倒數 ${formatDurationCompact(info.remainMs, true)} 開啟`;
        }
        const jstWin = formatAbyssWindow(info.startMs, info.endMs, 'Asia/Tokyo', 'JST');
        const tstWin = formatAbyssWindow(info.startMs, info.endMs, 'Asia/Taipei', 'TST');
        mWin.textContent = `最近場次：${jstWin}  ｜  ${tstWin}`;
      }
      const schedKey = `${info.anchorMs}_${info.startMs}_${info.status}_${tz.pref}`;
      if (schedKey !== lastRenderedAbyssScheduleKey) {
        renderAbyssHoleScheduleList(info);
      }
    }
  }

  // ===========================================================================
  // 2B. Daily / Weekly Auto-Reset & Live Countdowns
  // ===========================================================================
  function getCurrentResetPeriodKey(type, settings, now = new Date()) {
    const h = Number(settings.resetHour ?? 6);
    const m = Number(settings.resetMinute ?? 0);
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
    if (type === 'daily') {
      if (now < d) d.setDate(d.getDate() - 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}_${h}:${m}`;
    }
    const targetDay = Number(settings.weeklyDay ?? 1);
    const diff = (d.getDay() - targetDay + 7) % 7;
    d.setDate(d.getDate() - diff);
    if (now < d) d.setDate(targetDay === d.getDay() ? d.getDate() - 7 : d.getDate() - 7);
    return `W_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}_${h}:${m}`;
  }

  function getNextResetDate(type, settings, now = new Date()) {
    const h = Number(settings.resetHour ?? 6);
    const m = Number(settings.resetMinute ?? 0);
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
    if (type === 'daily') {
      if (target <= now) target.setDate(target.getDate() + 1);
      return target;
    }
    const targetDay = Number(settings.weeklyDay ?? 1);
    const diff = (targetDay - target.getDay() + 7) % 7;
    target.setDate(target.getDate() + diff);
    if (target <= now) target.setDate(target.getDate() + 7);
    return target;
  }

  const WEEKDAY_DUNGEON_SCHEDULE = {
    0: { dayName: '週日', dungeon: '自選地下城', reward: '三選一自選獎勵', fullLabel: '今日（週日）：三選一自選獎勵' },
    1: { dayName: '週一', dungeon: '閃耀洞穴', reward: '金幣', fullLabel: '今日（週一）：閃耀洞穴・金幣' },
    2: { dayName: '週二', dungeon: '璀璨宅邸', reward: '寶石', fullLabel: '今日（週二）：璀璨宅邸・寶石' },
    3: { dayName: '週三', dungeon: '燦爛遺跡', reward: '再燃燒催化劑', fullLabel: '今日（週三）：燦爛遺跡・再燃燒催化劑' },
    4: { dayName: '週四', dungeon: '閃耀洞穴', reward: '金幣', fullLabel: '今日（週四）：閃耀洞穴・金幣' },
    5: { dayName: '週五', dungeon: '璀璨宅邸', reward: '寶石', fullLabel: '今日（週五）：璀璨宅邸・寶石' },
    6: { dayName: '週六', dungeon: '燦爛遺跡', reward: '再燃燒催化劑', fullLabel: '今日（週六）：燦爛遺跡・再燃燒催化劑' },
  };

  function getTodayWeekdayDungeonInfo(settings, now = new Date()) {
    const h = Number(settings?.resetHour ?? 6);
    const m = Number(settings?.resetMinute ?? 0);
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
    if (now < d) d.setDate(d.getDate() - 1);
    const dayIdx = d.getDay();
    return { dayIdx, ...(WEEKDAY_DUNGEON_SCHEDULE[dayIdx] || WEEKDAY_DUNGEON_SCHEDULE[0]) };
  }

  function isWeekdayDungeonTask(task) {
    return Boolean(task && String(task.title || '').includes('週幾地下城'));
  }

  function clearChecksByType(type) {
    const targetIds = new Set(state.tasks.filter((t) => t.type === type).map((t) => t.id));
    Object.keys(state.checks || {}).forEach((cid) => {
      if (!state.checks[cid]) return;
      targetIds.forEach((tid) => {
        delete state.checks[cid][tid];
      });
    });
  }

  function checkAutoReset(now = new Date()) {
    if (!state) return;
    // Wait for initial boot / foreground wake-up cloud pull to finish before running 06:00 auto-reset,
    // so a days-old mobile tab pulls newer PC cloud data first instead of resetting stale data.
    if (window.MabiSync?.isCloudSyncPending?.()) return;

    const curDailyKey = getCurrentResetPeriodKey('daily', state.settings, now);
    const curWeeklyKey = getCurrentResetPeriodKey('weekly', state.settings, now);
    let didResetDaily = false;
    let didResetWeekly = false;

    if (state.lastReset.dailyKey !== curDailyKey) {
      clearChecksByType('daily');
      state.lastReset.dailyKey = curDailyKey;
      state.lastReset.dailyAt = now.toISOString();
      didResetDaily = true;
    }
    if (state.lastReset.weeklyKey !== curWeeklyKey) {
      clearChecksByType('weekly');
      state.lastReset.weeklyKey = curWeeklyKey;
      state.lastReset.weeklyAt = now.toISOString();
      didResetWeekly = true;
    }

    if (didResetDaily || didResetWeekly) {
      // Persist deterministic 06:00 housekeeping locally without advancing updatedAt or pushing stale state to cloud
      saveState({ localOnly: true });
      renderAll();
      const label =
        didResetDaily && didResetWeekly ? '每日與每週清單' : didResetDaily ? '每日清單' : '每週清單';
      showToast(`系統時間已到，已自動刷新${label}！`, 'amber');
    }
  }

  function updateCountdowns() {
    if (!state) return;
    const now = new Date();
    checkAutoReset(now);
    updateAbyssHoleTracker(now);

    const nextDaily = getNextResetDate('daily', state.settings, now);
    const nextWeekly = getNextResetDate('weekly', state.settings, now);

    const fmtHMS = (ms) => {
      const sec = Math.max(0, Math.floor(ms / 1000));
      const hh = Math.floor(sec / 3600);
      const mm = Math.floor((sec % 3600) / 60);
      const ss = sec % 60;
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    };

    const dDiff = nextDaily - now;
    const wDiff = nextWeekly - now;
    const wDays = Math.floor(wDiff / 86400000);
    const wRem = wDiff % 86400000;
    const wHours = Math.floor(wRem / 3600000);

    const dEl = document.getElementById('dailyCountdown');
    const wEl = document.getElementById('weeklyCountdown');
    const wShortEl = document.getElementById('weeklyCountdownShort');
    if (dEl) dEl.textContent = fmtHMS(dDiff);
    if (wEl) wEl.textContent = `${wDays}天 ${fmtHMS(wRem)}`;
    if (wShortEl) wShortEl.textContent = `·週${wDays}天${wHours}h`;
  }

  // ===========================================================================
  // 3. Persistence & Top-Level Navigation
  // ===========================================================================
  function saveState(options = false) {
    if (options && typeof options === 'object') {
      window.MabiSync.saveState(options);
    } else {
      window.MabiSync.saveState({ immediateCloud: Boolean(options) });
    }
  }

  function switchMainTab(tab, updateHash = true) {
    if (tab === 'runes') {
      window.location.href = './runes.html';
      return;
    }
    activeMainTab = tab;
    const views = [
      { key: 'single', view: 'viewSingle' },
      { key: 'matrix', view: 'viewMatrix' },
      { key: 'inventory', view: 'viewInventory' },
    ];
    views.forEach((t) => {
      const isAct = t.key === tab;
      const viewEl = document.getElementById(t.view);
      if (viewEl) viewEl.classList.toggle('hidden', !isAct);
    });
    document.querySelectorAll('.main-nav-tab').forEach((btnEl) => {
      const isAct = btnEl.getAttribute('data-main-tab') === tab;
      btnEl.classList.toggle('px-nav-tab-active', isAct);
      btnEl.setAttribute('aria-selected', String(isAct));
    });
    if (updateHash && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${tab}`);
    }
    renderAll();
  }

  function selectCharacter(charId) {
    if (!state.characters.some((c) => c.id === charId)) return;
    state.selectedCharId = charId;
    saveState({ localOnly: true });
    renderAll();
  }

  // ===========================================================================
  // 4. View 1 & View 2: Single-Char Focus List & All-Char Overview Matrix
  // ===========================================================================
  const ACCOUNT_CHECK_KEY = '__account__';

  function findTaskById(taskId) {
    return state?.tasks?.find((t) => t && t.id === taskId) || null;
  }

  function isAccountSharedTask(taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    return Boolean(t?.accountShared);
  }

  function resolveCheckOwnerKey(charId, taskOrId) {
    return isAccountSharedTask(taskOrId) ? ACCOUNT_CHECK_KEY : charId;
  }

  function getTaskMaxCount(taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    const n = Math.floor(Number(t?.maxCount) || 1);
    return Math.max(1, Math.min(99, n));
  }

  function getTaskCount(charId, taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    if (!t) return 0;
    const max = getTaskMaxCount(t);
    const ownerKey = resolveCheckOwnerKey(charId, t);
    const raw = state?.checks?.[ownerKey]?.[t.id];
    if (raw === true) return max;
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return Math.max(0, Math.min(max, Math.floor(raw)));
    }
    return 0;
  }

  function isTaskChecked(charId, taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    if (!t) return Boolean(state?.checks?.[charId]?.[taskOrId]);
    return getTaskCount(charId, t) >= getTaskMaxCount(t);
  }

  function setTaskCount(charId, taskId, nextVal) {
    const t = findTaskById(taskId);
    if (!t) return;
    const max = getTaskMaxCount(t);
    const clamped = Math.max(0, Math.min(max, Math.floor(Number(nextVal) || 0)));
    const ownerKey = resolveCheckOwnerKey(charId, t);
    if (!state.checks[ownerKey]) state.checks[ownerKey] = {};
    if (clamped <= 0) {
      delete state.checks[ownerKey][taskId];
      if (Object.keys(state.checks[ownerKey]).length === 0) {
        delete state.checks[ownerKey];
      }
    } else if (max <= 1) {
      state.checks[ownerKey][taskId] = true;
    } else {
      state.checks[ownerKey][taskId] = clamped;
    }
    saveState();
    renderAll();
  }

  function adjustTaskCount(charId, taskId, delta) {
    const t = findTaskById(taskId);
    if (!t) return;
    const cur = getTaskCount(charId, t);
    setTaskCount(charId, taskId, cur + Number(delta || 0));
  }

  function toggleCheck(charId, taskId) {
    const t = findTaskById(taskId);
    if (!t) {
      if (!state.checks[charId]) state.checks[charId] = {};
      if (state.checks[charId][taskId]) delete state.checks[charId][taskId];
      else state.checks[charId][taskId] = true;
      saveState();
      renderAll();
      return;
    }
    const max = getTaskMaxCount(t);
    const cur = getTaskCount(charId, t);
    setTaskCount(charId, taskId, cur >= max ? 0 : max);
  }

  function isTaskGloballyHidden(taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    return Boolean(t?.hidden);
  }

  function isCharTaskIgnored(charId, taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    if (t && isAccountSharedTask(t)) return false;
    const tid = typeof taskOrId === 'object' ? taskOrId?.id : taskOrId;
    return Boolean(tid && state?.charIgnoredTasks?.[charId]?.[tid]);
  }

  function isTaskActiveForChar(charId, taskOrId) {
    const t = typeof taskOrId === 'object' ? taskOrId : findTaskById(taskOrId);
    if (!t) return false;
    return !t.hidden && !isCharTaskIgnored(charId, t.id);
  }

  function getTaskRegionInfo(task) {
    if (typeof window.MabiSync?.extractTaskRegionInfo === 'function') {
      return window.MabiSync.extractTaskRegionInfo(task);
    }
    return { region: '選單／野外', npcName: '', isTown: false, regionRank: 999 };
  }

  function getTaskRegion(task) {
    return getTaskRegionInfo(task).region;
  }

  function getTaskSortMode() {
    const m = state?.settings?.taskSortMode;
    return VALID_TASK_SORT_MODES.has(m) ? m : 'type_region';
  }

  function setTaskSortMode(mode) {
    if (!state) return;
    const nextMode = VALID_TASK_SORT_MODES.has(mode) ? mode : 'type_region';
    state.settings.taskSortMode = nextMode;
    saveState({ localOnly: true });
    renderAll();
  }

  function setTaskRegionFilter(region) {
    taskRegionFilter = region || 'all';
    renderAll();
  }

  function matchesTaskTypeFilter(t) {
    if (!t) return false;
    if (taskTypeFilter === 'all') return true;
    if (taskTypeFilter === 'shared') return isAccountSharedTask(t);
    return t.type === taskTypeFilter;
  }

  function matchesTaskRegionFilter(t) {
    if (!t) return false;
    if (!taskRegionFilter || taskRegionFilter === 'all') return true;
    return getTaskRegion(t) === taskRegionFilter;
  }

  function matchesTaskFilters(t) {
    return matchesTaskTypeFilter(t) && matchesTaskRegionFilter(t);
  }

  function getSortedTasksForDisplay(tasks, context = 'single') {
    const mode = getTaskSortMode();
    if (typeof window.MabiSync?.sortTasksByMode !== 'function') {
      return [...(tasks || [])];
    }
    const cid = state?.selectedCharId;
    const isCompletedFn =
      context === 'matrix'
        ? (t) =>
            isAccountSharedTask(t)
              ? isTaskChecked(ACCOUNT_CHECK_KEY, t)
              : state.characters.every(
                  (c) => !isTaskActiveForChar(c.id, t) || isTaskChecked(c.id, t)
                )
        : (t) => isTaskChecked(cid, t);

    return window.MabiSync.sortTasksByMode(tasks, mode, { isCompletedFn });
  }

  function getAvailableRegionsForCurrentType() {
    const typeTasks = (state?.tasks || []).filter((t) => matchesTaskTypeFilter(t));
    const bucketMap = new Map();
    typeTasks.forEach((t) => {
      const info = getTaskRegionInfo(t);
      if (!bucketMap.has(info.region)) {
        bucketMap.set(info.region, {
          region: info.region,
          isTown: info.isTown,
          regionRank: info.regionRank,
          tasks: [],
        });
      }
      bucketMap.get(info.region).tasks.push(t);
    });

    const list = Array.from(bucketMap.values()).sort((a, b) => {
      if (a.isTown !== b.isTown) return a.isTown ? -1 : 1;
      return a.regionRank - b.regionRank || a.region.localeCompare(b.region, 'zh-Hant');
    });

    if (taskRegionFilter !== 'all' && !bucketMap.has(taskRegionFilter)) {
      taskRegionFilter = 'all';
    }
    return { typeTasks, regions: list };
  }

  function updateTaskSortAndRegionControls() {
    const sortMode = getTaskSortMode();
    const sortOptionsHtml = TASK_SORT_MODES.map(
      (opt) =>
        `<option value="${escapeHtml(opt.value)}"${
          opt.value === sortMode ? ' selected' : ''
        }>${escapeHtml(opt.label)}</option>`
    ).join('');

    ['singleTaskSortSelect', 'matrixTaskSortSelect'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.innerHTML = sortOptionsHtml;
        el.value = sortMode;
      }
    });

    const cid = state?.selectedCharId;
    const { typeTasks, regions } = getAvailableRegionsForCurrentType();

    const singleSel = document.getElementById('singleTaskRegionFilter');
    if (singleSel) {
      const activeTotal = typeTasks.filter((t) => isTaskActiveForChar(cid, t)).length;
      const activeDone = typeTasks.filter(
        (t) => isTaskActiveForChar(cid, t) && isTaskChecked(cid, t)
      ).length;
      const opts = [
        `<option value="all"${
          taskRegionFilter === 'all' ? ' selected' : ''
        }>全部地區 (${activeDone}/${activeTotal})</option>`,
        ...regions.map((r) => {
          const rActive = r.tasks.filter((t) => isTaskActiveForChar(cid, t));
          const rDone = rActive.filter((t) => isTaskChecked(cid, t)).length;
          
          const countText =
            rActive.length > 0 ? `${rDone}/${rActive.length}` : `0/${r.tasks.length}`;
          return `<option value="${escapeHtml(r.region)}"${
            r.region === taskRegionFilter ? ' selected' : ''
          }>${escapeHtml(r.region)} (${countText})</option>`;
        }),
      ];
      singleSel.innerHTML = opts.join('');
      singleSel.value = taskRegionFilter;
    }

    const matrixSel = document.getElementById('matrixTaskRegionFilter');
    if (matrixSel) {
      const visibleTotal = typeTasks.filter((t) => !t.hidden || showIgnoredTasks).length;
      const opts = [
        `<option value="all"${
          taskRegionFilter === 'all' ? ' selected' : ''
        }>全部地區 (${visibleTotal})</option>`,
        ...regions.map((r) => {
          const rVis = r.tasks.filter((t) => !t.hidden || showIgnoredTasks).length;
          
          return `<option value="${escapeHtml(r.region)}"${
            r.region === taskRegionFilter ? ' selected' : ''
          }>${escapeHtml(r.region)} (${rVis})</option>`;
        }),
      ];
      matrixSel.innerHTML = opts.join('');
      matrixSel.value = taskRegionFilter;
    }
  }

  function toggleShowIgnoredTasks() {
    showIgnoredTasks = !showIgnoredTasks;
    renderAll();
  }

  function toggleCharTaskIgnore(charId, taskId) {
    const t = findTaskById(taskId);
    if (t && isAccountSharedTask(t)) {
      toggleTaskGlobalHidden(taskId);
      return;
    }
    const char = state.characters.find((c) => c.id === charId);
    if (!t || !char) return;
    if (!state.charIgnoredTasks || typeof state.charIgnoredTasks !== 'object') {
      state.charIgnoredTasks = {};
    }
    if (!state.charIgnoredTasks[charId]) {
      state.charIgnoredTasks[charId] = {};
    }
    const wasIgnored = Boolean(state.charIgnoredTasks[charId][taskId]);
    if (wasIgnored) {
      delete state.charIgnoredTasks[charId][taskId];
      if (Object.keys(state.charIgnoredTasks[charId]).length === 0) {
        delete state.charIgnoredTasks[charId];
      }
    } else {
      state.charIgnoredTasks[charId][taskId] = true;
    }
    saveState();
    const modalEl = document.getElementById('taskModal');
    if (modalEl && !modalEl.classList.contains('hidden')) {
      renderTaskModalList();
    }
    renderAll();
    showToast(
      wasIgnored
        ? `已為「${char.name}」恢復顯示「${t.title}」`
        : `已對「${char.name}」忽略「${t.title}」（可由上方「已忽略」恢復）`,
      wasIgnored ? 'emerald' : 'slate'
    );
  }

  function toggleTaskGlobalHidden(taskId) {
    const t = findTaskById(taskId);
    if (!t) return;
    if (t.hidden) {
      delete t.hidden;
    } else {
      t.hidden = true;
    }
    const editIdEl = document.getElementById('editTaskId');
    const hiddenChkEl = document.getElementById('taskHiddenInput');
    if (editIdEl && hiddenChkEl && editIdEl.value === taskId) {
      hiddenChkEl.checked = Boolean(t.hidden);
    }
    saveState();
    const modalEl = document.getElementById('taskModal');
    if (modalEl && !modalEl.classList.contains('hidden')) {
      renderTaskModalList();
    }
    renderAll();
    showToast(
      t.hidden ? `已設為全角色隱藏：「${t.title}」` : `已恢復全角色顯示：「${t.title}」`,
      t.hidden ? 'amber' : 'emerald'
    );
  }

  function clearTaskCharIgnores(taskId) {
    const t = findTaskById(taskId);
    if (!t || !state.charIgnoredTasks) return;
    let cleared = 0;
    Object.keys(state.charIgnoredTasks).forEach((cid) => {
      if (state.charIgnoredTasks[cid]?.[taskId]) {
        delete state.charIgnoredTasks[cid][taskId];
        cleared++;
        if (Object.keys(state.charIgnoredTasks[cid]).length === 0) {
          delete state.charIgnoredTasks[cid];
        }
      }
    });
    if (cleared > 0) {
      saveState();
      renderTaskModalList();
      renderAll();
      showToast(`已清除 ${cleared} 隻角色對「${t.title}」的單角忽略設定`, 'teal');
    }
  }

  function handleTaskRowClick(charId, taskId) {
    const t = findTaskById(taskId);
    if (!isTaskActiveForChar(charId, t)) return;
    const max = getTaskMaxCount(t);
    if (max > 1) {
      const cur = getTaskCount(charId, t);
      if (cur < max) setTaskCount(charId, taskId, cur + 1);
      return;
    }
    toggleCheck(charId, taskId);
  }

  function setTaskTypeFilter(filter) {
    taskTypeFilter = filter;
    renderAll();
  }

  function toggleHideCompleted(flag) {
    state.settings.hideCompleted = Boolean(flag);
    saveState({ localOnly: true });
    renderSingleView();
  }

  function checkRegionForSelectedChar(regionName, checked = true) {
    const cid = state.selectedCharId;
    const regionTasks = state.tasks.filter(
      (t) =>
        matchesTaskTypeFilter(t) &&
        getTaskRegion(t) === regionName &&
        isTaskActiveForChar(cid, t)
    );
    if (regionTasks.length === 0) return;

    if (checked) {
      regionTasks.forEach((t) => {
        const max = getTaskMaxCount(t);
        const ownerKey = resolveCheckOwnerKey(cid, t);
        if (!state.checks[ownerKey]) state.checks[ownerKey] = {};
        state.checks[ownerKey][t.id] = max > 1 ? max : true;
      });
      saveState();
      renderAll();
      showToast(`✓ 已一鍵完成「${regionName}」共 ${regionTasks.length} 項任務！`, 'emerald');
    }
  }

  function checkAllForSelectedChar(checked) {
    const cid = state.selectedCharId;
    const visibleTasks = state.tasks.filter(
      (t) => matchesTaskFilters(t) && isTaskActiveForChar(cid, t)
    );
    const regionLabel = taskRegionFilter !== 'all' ? `「${taskRegionFilter}」` : '目前顯示';
    if (checked) {
      visibleTasks.forEach((t) => {
        const max = getTaskMaxCount(t);
        const ownerKey = resolveCheckOwnerKey(cid, t);
        if (!state.checks[ownerKey]) state.checks[ownerKey] = {};
        state.checks[ownerKey][t.id] = max > 1 ? max : true;
      });
      saveState();
      renderAll();
      showToast(`已一鍵勾選${regionLabel}的有效任務！`, 'emerald');
      return;
    }

    const personalTasks = visibleTasks.filter((t) => !isAccountSharedTask(t));
    const sharedTasks = visibleTasks.filter((t) => isAccountSharedTask(t));
    const hasPersonalChecked = personalTasks.some((t) => getTaskCount(cid, t) > 0);
    const hasSharedChecked = sharedTasks.some((t) => getTaskCount(cid, t) > 0);
    const clearSharedToo =
      taskTypeFilter === 'shared' ||
      state.characters.length <= 1 ||
      (!hasPersonalChecked && hasSharedChecked);

    personalTasks.forEach((t) => {
      if (state.checks[cid]) delete state.checks[cid][t.id];
    });
    if (clearSharedToo) {
      sharedTasks.forEach((t) => {
        if (state.checks[ACCOUNT_CHECK_KEY]) delete state.checks[ACCOUNT_CHECK_KEY][t.id];
      });
    }
    saveState();
    renderAll();
    if (!clearSharedToo && hasSharedChecked) {
      showToast(`已清空${regionLabel}本角個人任務（全角共通任務仍保留，可單獨點擊取消）`, 'slate');
    } else {
      showToast(`已清空${regionLabel}對應任務勾選`, 'slate');
    }
  }

  function calcCharProgress(charId) {
    const dailyTasks = state.tasks.filter((t) => t.type === 'daily' && isTaskActiveForChar(charId, t));
    const weeklyTasks = state.tasks.filter((t) => t.type === 'weekly' && isTaskActiveForChar(charId, t));
    const dailyDone = dailyTasks.filter((t) => isTaskChecked(charId, t)).length;
    const weeklyDone = weeklyTasks.filter((t) => isTaskChecked(charId, t)).length;
    const dailyRatioSum = dailyTasks.reduce(
      (acc, t) => acc + getTaskCount(charId, t) / getTaskMaxCount(t),
      0
    );
    const weeklyRatioSum = weeklyTasks.reduce(
      (acc, t) => acc + getTaskCount(charId, t) / getTaskMaxCount(t),
      0
    );
    const ignoredCount = state.tasks.filter((t) => !isTaskActiveForChar(charId, t)).length;
    return {
      dailyDone,
      dailyTotal: dailyTasks.length,
      dailyPct: dailyTasks.length ? Math.round((dailyRatioSum / dailyTasks.length) * 100) : 100,
      weeklyDone,
      weeklyTotal: weeklyTasks.length,
      weeklyPct: weeklyTasks.length ? Math.round((weeklyRatioSum / weeklyTasks.length) * 100) : 100,
      ignoredCount,
    };
  }

  function updateTaskFilterButtons() {
    const activeShared = (state?.tasks || []).filter((t) => !t.hidden && isAccountSharedTask(t));
    const sharedDone = activeShared.filter((t) => isTaskChecked(ACCOUNT_CHECK_KEY, t)).length;
    document.querySelectorAll('.task-filter-btn').forEach((btn) => {
      const fKey = btn.getAttribute('data-filter');
      const isAct = fKey === taskTypeFilter;
      btn.className = `task-filter-btn px-btn ${
        isAct ? (fKey === 'shared' ? 'px-btn-info' : 'px-btn-primary') : 'px-btn-neutral'
      } px-3 py-1.5 text-xs font-bold`;
      btn.setAttribute('aria-pressed', String(isAct));
      if (fKey === 'shared') {
        btn.textContent =
          activeShared.length > 0 ? `共通 (${sharedDone}/${activeShared.length})` : '共通';
      }
    });
  }

  // ===========================================================================
  // 4B. Task Note [!] Trigger Badge & Floating Mini-Window Popover
  // ===========================================================================
  let activeNoteTriggerEl = null;
  let activeNotePinned = false;
  let noteHideTimerId = null;
  let noteEventsBound = false;

  function renderTaskNoteTrigger(t) {
    const rawNote = String(t?.note || '').trim();
    if (!rawNote) return '';
    const titleStr = String(t?.title || '任務提示').trim();
    return `<button type="button" class="px-note-trigger" data-task-id="${escapeHtml(
      t?.id || ''
    )}" data-task-title="${escapeHtml(titleStr)}" data-task-note="${escapeHtml(
      rawNote
    )}" aria-label="${escapeHtml(
      titleStr
    )} 提示說明" aria-haspopup="true" aria-expanded="false" onclick="event.stopPropagation(); toggleTaskNotePopover(event, this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.stopPropagation();}">!</button>`;
  }

  function clearNoteHideTimer() {
    if (noteHideTimerId) {
      clearTimeout(noteHideTimerId);
      noteHideTimerId = null;
    }
  }

  function ensureTaskNotePopoverMounted() {
    let pop = document.getElementById('pxTaskNotePopover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'pxTaskNotePopover';
      pop.setAttribute('role', 'tooltip');
      pop.setAttribute('aria-hidden', 'true');
      pop.className = 'px-note-popover hidden';
      pop.innerHTML = `
        <div class="px-note-popover-arrow" aria-hidden="true"></div>
        <div class="px-note-popover-head">
          <span class="px-note-popover-icon" aria-hidden="true">!</span>
          <span id="pxTaskNotePopoverTitle" class="truncate">任務提示</span>
        </div>
        <div id="pxTaskNotePopoverBody" class="px-note-popover-body"></div>
      `;
      pop.addEventListener('mouseenter', () => {
        clearNoteHideTimer();
      });
      pop.addEventListener('mouseleave', () => {
        if (!activeNotePinned) {
          scheduleHideTaskNotePopover(90);
        }
      });
      document.body.appendChild(pop);
    }
    return pop;
  }

  function positionTaskNotePopover(triggerEl) {
    const pop = document.getElementById('pxTaskNotePopover');
    if (!pop || !triggerEl || typeof triggerEl.getBoundingClientRect !== 'function') return;

    const rect = triggerEl.getBoundingClientRect();
    const vw = Number(window.innerWidth) || 1024;
    const vh = Number(window.innerHeight) || 768;
    const margin = 10;
    const gap = 8;

    const popW = Number(pop.offsetWidth) || 260;
    const popH = Number(pop.offsetHeight) || 84;

    const triggerCenterX = rect.left + rect.width / 2;
    let left = Math.round(triggerCenterX - popW / 2);
    left = Math.max(margin, Math.min(vw - popW - margin, left));

    let placement = 'top';
    let top = Math.round(rect.top - popH - gap);
    if (top < margin && rect.bottom + popH + gap <= vh - margin) {
      placement = 'bottom';
      top = Math.round(rect.bottom + gap);
    } else if (top < margin) {
      placement = 'bottom';
      top = Math.max(margin, Math.round(rect.bottom + gap));
    }

    const arrowLeft = Math.max(12, Math.min(popW - 20, Math.round(triggerCenterX - left - 4)));
    pop.setAttribute('data-placement', placement);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.setProperty('--arrow-left', `${arrowLeft}px`);
  }

  function showTaskNotePopover(triggerEl, options = {}) {
    if (!triggerEl) return;
    const noteText = String(triggerEl.getAttribute('data-task-note') || '').trim();
    if (!noteText) return;

    clearNoteHideTimer();
    const pop = ensureTaskNotePopoverMounted();
    if (activeNoteTriggerEl && activeNoteTriggerEl !== triggerEl) {
      activeNoteTriggerEl.setAttribute('aria-expanded', 'false');
      activeNoteTriggerEl.removeAttribute('aria-describedby');
    }

    activeNoteTriggerEl = triggerEl;
    activeNotePinned = Boolean(options.pinned);

    const titleEl = document.getElementById('pxTaskNotePopoverTitle');
    const bodyEl = document.getElementById('pxTaskNotePopoverBody');
    if (titleEl) {
      titleEl.textContent = triggerEl.getAttribute('data-task-title') || '任務提示';
    }
    if (bodyEl) {
      bodyEl.textContent = noteText;
    }

    triggerEl.setAttribute('aria-expanded', 'true');
    triggerEl.setAttribute('aria-describedby', 'pxTaskNotePopover');
    pop.classList.remove('hidden');
    pop.setAttribute('aria-hidden', 'false');

    positionTaskNotePopover(triggerEl);
  }

  function hideTaskNotePopover() {
    clearNoteHideTimer();
    const pop = document.getElementById('pxTaskNotePopover');
    if (pop) {
      pop.classList.add('hidden');
      pop.setAttribute('aria-hidden', 'true');
    }
    if (activeNoteTriggerEl) {
      activeNoteTriggerEl.setAttribute('aria-expanded', 'false');
      activeNoteTriggerEl.removeAttribute('aria-describedby');
      activeNoteTriggerEl = null;
    }
    activeNotePinned = false;
  }

  function scheduleHideTaskNotePopover(delayMs = 90) {
    clearNoteHideTimer();
    noteHideTimerId = setTimeout(() => {
      noteHideTimerId = null;
      hideTaskNotePopover();
    }, delayMs);
  }

  function toggleTaskNotePopover(ev, triggerEl) {
    if (ev && typeof ev.stopPropagation === 'function') {
      ev.stopPropagation();
    }
    if (!triggerEl) return;
    if (activeNoteTriggerEl === triggerEl && activeNotePinned) {
      hideTaskNotePopover();
      return;
    }
    showTaskNotePopover(triggerEl, { pinned: true });
  }

  function bindTaskNotePopoverEvents() {
    if (noteEventsBound) return;
    noteEventsBound = true;

    const findTrigger = (target) => {
      if (!target || typeof target.closest !== 'function') return null;
      return target.closest('.px-note-trigger');
    };

    document.addEventListener('mouseover', (ev) => {
      const trigger = findTrigger(ev.target);
      if (!trigger) return;
      if (activeNoteTriggerEl === trigger) {
        clearNoteHideTimer();
        return;
      }
      showTaskNotePopover(trigger, { pinned: false });
    });

    document.addEventListener('mouseout', (ev) => {
      const trigger = findTrigger(ev.target);
      if (!trigger || trigger !== activeNoteTriggerEl) return;
      if (ev.relatedTarget && typeof trigger.contains === 'function' && trigger.contains(ev.relatedTarget)) {
        return;
      }
      if (!activeNotePinned) {
        scheduleHideTaskNotePopover(90);
      }
    });

    document.addEventListener('focusin', (ev) => {
      const trigger = findTrigger(ev.target);
      if (!trigger) return;
      showTaskNotePopover(trigger, { pinned: false });
    });

    document.addEventListener('focusout', (ev) => {
      const trigger = findTrigger(ev.target);
      if (!trigger || trigger !== activeNoteTriggerEl) return;
      if (!activeNotePinned) {
        scheduleHideTaskNotePopover(60);
      }
    });

    document.addEventListener('click', (ev) => {
      if (!activeNoteTriggerEl) return;
      const trigger = findTrigger(ev.target);
      if (trigger) return;
      const pop = document.getElementById('pxTaskNotePopover');
      if (pop && typeof pop.contains === 'function' && pop.contains(ev.target)) return;
      hideTaskNotePopover();
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && activeNoteTriggerEl) {
        hideTaskNotePopover();
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (!activeNoteTriggerEl) return;
        if (activeNotePinned && document.contains(activeNoteTriggerEl)) {
          positionTaskNotePopover(activeNoteTriggerEl);
        } else {
          hideTaskNotePopover();
        }
      },
      true
    );

    window.addEventListener('resize', () => {
      if (activeNoteTriggerEl && document.contains(activeNoteTriggerEl)) {
        positionTaskNotePopover(activeNoteTriggerEl);
      } else if (activeNoteTriggerEl) {
        hideTaskNotePopover();
      }
    });
  }

  function renderSingleView() {
    updateTaskFilterButtons();
    updateTaskSortAndRegionControls();
    const chkHide = document.getElementById('chkHideCompleted');
    if (chkHide) chkHide.checked = Boolean(state.settings.hideCompleted);

    // Compact Character progress cards strip (side-by-side daily & weekly mini-gauges)
    const stripEl = document.getElementById('charCardStrip');
    if (stripEl) {
      stripEl.innerHTML = state.characters
        .map((c) => {
          const isSelected = c.id === state.selectedCharId;
          const cls = window.MabiRunesData?.findClassById(c.classId || 'warrior');
          const p = calcCharProgress(c.id);
          const dPct = p.dailyPct;
          const wPct = p.weeklyPct;
          return `
            <button type="button" aria-pressed="${isSelected}" onclick="selectCharacter('${c.id}')" class="shrink-0 w-44 sm:w-48 text-left p-2.5 px-card ${
              isSelected ? 'px-card-active' : ''
            }">
              <div class="flex items-center justify-between gap-1">
                <span class="text-xs sm:text-sm font-extrabold truncate">${isSelected ? '▶ ' : ''}${escapeHtml(c.name)}</span>
                <span class="text-[10px] font-bold text-ink-sub truncate shrink-0 inline-flex items-center gap-1">${
                  cls
                    ? `${window.MabiRunesData.renderClassIcon(cls, 'w-3.5 h-3.5')}<span>${escapeHtml(cls.name)}</span>`
                    : escapeHtml(c.tag)
                }</span>
              </div>
              <div class="mt-1.5 grid grid-cols-2 gap-1.5">
                <div>
                  <div class="flex justify-between text-[10px] font-bold mb-0.5">
                    <span class="text-mana-ink">日</span>
                    <span class="font-mono">${p.dailyDone}/${p.dailyTotal}</span>
                  </div>
                  <div class="px-gauge-track px-gauge-track-sm">
                    <div class="px-gauge-fill bg-mana" style="width:${dPct}%"></div>
                  </div>
                </div>
                <div>
                  <div class="flex justify-between text-[10px] font-bold mb-0.5">
                    <span class="text-gold-ink">週</span>
                    <span class="font-mono">${p.weeklyDone}/${p.weeklyTotal}</span>
                  </div>
                  <div class="px-gauge-track px-gauge-track-sm">
                    <div class="px-gauge-fill bg-gold" style="width:${wPct}%"></div>
                  </div>
                </div>
              </div>
            </button>
          `;
        })
        .join('');
      setTimeout(() => {
        window.MabiSync.ensureActiveChildVisible?.('charCardStrip');
      }, 0);
    }

    // Single-character checklist
    const cid = state.selectedCharId;
    const filterMatchedTasks = state.tasks.filter((t) => matchesTaskFilters(t));
    const inactiveInFilter = filterMatchedTasks.filter((t) => !isTaskActiveForChar(cid, t));

    const btnIgnored = document.getElementById('btnToggleShowIgnored');
    if (btnIgnored) {
      if (inactiveInFilter.length > 0 || showIgnoredTasks) {
        btnIgnored.classList.remove('hidden');
        btnIgnored.setAttribute('aria-pressed', String(showIgnoredTasks));
        btnIgnored.className = `px-btn ${
          showIgnoredTasks ? 'px-btn-gold-soft' : 'px-btn-neutral text-ink-sub'
        } px-2.5 py-1 text-xs font-bold`;
        btnIgnored.textContent = showIgnoredTasks
          ? `收合已忽略 (${inactiveInFilter.length})`
          : `已忽略 (${inactiveInFilter.length})`;
      } else {
        btnIgnored.classList.add('hidden');
      }
    }

    const sortedCandidates = getSortedTasksForDisplay(filterMatchedTasks, 'single');
    const filtered = sortedCandidates.filter((t) => {
      const active = isTaskActiveForChar(cid, t);
      if (!active) return showIgnoredTasks;
      if (state.settings.hideCompleted && isTaskChecked(cid, t)) return false;
      return true;
    });

    const listEl = document.getElementById('singleTaskList');
    if (!listEl) return;

    if (filtered.length === 0) {
      const ignoredHintHtml =
        inactiveInFilter.length > 0 && !showIgnoredTasks
          ? `<div class="mt-2.5"><button type="button" onclick="toggleShowIgnoredTasks()" class="px-btn px-btn-neutral px-3 py-1 text-xs font-bold">檢視已忽略／隱藏任務 (${inactiveInFilter.length})</button></div>`
          : '';
      listEl.innerHTML = `
        <div class="px-window p-8 text-center text-xs sm:text-sm text-ink-muted">
          <div>此分類／地區有效任務已全數完成（或尚無任務）</div>
          ${ignoredHintHtml}
        </div>
      `;
      return;
    }

    const todayDungeon = getTodayWeekdayDungeonInfo(state.settings);
    const sortMode = getTaskSortMode();
    const showRegionHeaders = sortMode === 'region_asc' || sortMode === 'region_desc';
    let lastRenderedRegion = null;

    const htmlChunks = [];
    filtered.forEach((t) => {
      const regInfo = getTaskRegionInfo(t);
      if (showRegionHeaders && regInfo.region !== lastRenderedRegion) {
        lastRenderedRegion = regInfo.region;
        const regActiveTasks = filterMatchedTasks.filter(
          (rt) => getTaskRegion(rt) === regInfo.region && isTaskActiveForChar(cid, rt)
        );
        const regDoneCount = regActiveTasks.filter((rt) => isTaskChecked(cid, rt)).length;
        const allRegDone = regActiveTasks.length > 0 && regDoneCount >= regActiveTasks.length;
        
        const quickCheckBtnHtml =
          regActiveTasks.length > 0 && !allRegDone
            ? `<button type="button" onclick="checkRegionForSelectedChar('${escapeHtml(
                regInfo.region
              )}', true)" class="px-btn px-btn-primary-soft px-2 py-0.5 text-[11px] font-bold">✓ 本區全勾</button>`
            : '';

        htmlChunks.push(`
          <div class="px-3 py-1.5 px-slot flex items-center justify-between gap-2 text-xs font-extrabold ${
            htmlChunks.length > 0 ? 'mt-3' : ''
          }">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="text-ink truncate">${escapeHtml(regInfo.region)}</span>
              <span class="text-[11px] font-mono ${
                allRegDone ? 'text-mana-ink' : 'text-ink-muted'
              }">（${regDoneCount}/${regActiveTasks.length}）</span>
            </div>
            ${quickCheckBtnHtml}
          </div>
        `);
      }

      const isDaily = t.type === 'daily';
      const isShared = isAccountSharedTask(t);
      const badgeCls = isDaily ? 'px-badge px-tone-primary' : 'px-badge px-tone-gold';
      const regionPillHtml = regInfo.isTown
        ? `<span class="text-[10px] px-1.5 py-0.5 shrink-0 px-badge px-tone-neutral" title="所屬地區：${escapeHtml(
            regInfo.region
          )}">${escapeHtml(regInfo.region)}</span>`
        : '';
      const sharedBadgeHtml = isShared
        ? `<span class="text-[10px] px-1.5 py-0.5 shrink-0 px-badge px-tone-info" title="全帳號共用進度：任一角色完成即全角色同步完成">全角共通</span>`
        : '';
      const taskIconHtml = DashData.renderTaskIcon
        ? DashData.renderTaskIcon(t, 'w-[18px] h-[18px]')
        : '';
      const weekdayBadgeHtml = isWeekdayDungeonTask(t)
        ? `<span class="text-[11px] px-1.5 py-0.5 shrink-0 px-badge px-tone-teal">${escapeHtml(todayDungeon.fullLabel)}</span>`
        : '';
      const globallyHidden = Boolean(t.hidden);
      const charIgnored = isCharTaskIgnored(cid, t.id);
      const noteTriggerHtml = renderTaskNoteTrigger(t);

      if (globallyHidden || charIgnored) {
        const ignoreBadgeHtml = globallyHidden
          ? `<span class="text-[10px] px-1.5 py-0.5 shrink-0 px-badge px-tone-danger">全角色隱藏</span>`
          : `<span class="text-[10px] px-1.5 py-0.5 shrink-0 px-badge px-tone-neutral">本角已忽略</span>`;
        const restoreBtnHtml = globallyHidden
          ? `<button type="button" onclick="event.stopPropagation(); toggleTaskGlobalHidden('${t.id}')" class="px-btn px-btn-info px-2.5 py-1 text-xs font-bold shrink-0" title="恢復所有角色顯示此任務">↩ 全角恢復</button>`
          : `<button type="button" onclick="event.stopPropagation(); toggleCharTaskIgnore('${cid}', '${t.id}')" class="px-btn px-btn-primary-soft px-2.5 py-1 text-xs font-bold shrink-0" title="恢復目前角色顯示此任務">↩ 恢復</button>`;
        htmlChunks.push(`
          <div class="select-none p-3 sm:p-3.5 flex items-start gap-3 px-card-muted opacity-70">
            <div class="mt-0.5 w-6 h-6 border-2 border-dashed border-line-strong flex items-center justify-center shrink-0 text-ink-muted text-xs font-mono" title="已忽略／隱藏（不計入進度）">—</div>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] px-1.5 py-0.5 shrink-0 ${badgeCls}">${isDaily ? '每日' : '每週'}</span>
                ${!showRegionHeaders ? regionPillHtml : ''}
                ${sharedBadgeHtml}
                ${taskIconHtml}
                <span class="text-sm font-extrabold text-ink-muted line-through">${escapeHtml(t.title)}</span>
                ${noteTriggerHtml}
                ${ignoreBadgeHtml}
                ${weekdayBadgeHtml}
              </div>
              ${t.npc ? `<div class="text-xs text-ink-muted mt-1">${escapeHtml(t.npc)}</div>` : ''}
              ${t.content ? `<div class="text-xs text-ink-sub mt-0.5">${escapeHtml(t.content)}</div>` : ''}
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${restoreBtnHtml}
              <button type="button" onclick="event.stopPropagation(); openTaskModalAndEdit('${t.id}')" aria-label="編輯任務 ${escapeHtml(t.title)}" class="px-btn px-btn-neutral px-2 py-1 text-xs" title="編輯任務">
                ✎
              </button>
            </div>
          </div>
        `);
        return;
      }

      const max = getTaskMaxCount(t);
      const count = getTaskCount(cid, t);
      const done = count >= max;
      const isMulti = max > 1;
      const pct = Math.round((count / max) * 100);
      const countBadgeHtml = isMulti
        ? `<span class="text-[11px] px-1.5 py-0.5 shrink-0 font-mono px-badge ${
            done ? 'px-tone-primary' : count > 0 ? 'px-tone-gold' : 'px-tone-info'
          }">${count} / ${max} 次</span>`
        : '';
      const multiControlsHtml = isMulti
        ? `
          <div class="mt-2 space-y-1.5" onclick="event.stopPropagation()">
            <div class="px-gauge-track px-gauge-track-sm">
              <div class="px-gauge-fill ${done ? 'bg-mana' : 'bg-gold'}" style="width:${pct}%"></div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" onclick="adjustTaskCount('${cid}', '${t.id}', -1)" ${count <= 0 ? 'disabled' : ''} aria-label="減少 ${escapeHtml(t.title)} 1 次" class="px-btn px-btn-neutral px-2.5 py-1 text-xs font-mono font-extrabold">−1</button>
              <button type="button" onclick="adjustTaskCount('${cid}', '${t.id}', 1)" ${done ? 'disabled' : ''} aria-label="新增 ${escapeHtml(t.title)} 1 次" class="px-btn px-btn-primary px-3 py-1 text-xs font-mono font-extrabold">+1 次</button>
              <span class="text-xs font-mono font-bold ${done ? 'text-mana-ink' : count > 0 ? 'text-gold-ink' : 'text-ink-muted'} px-1">${
                done ? `已完成 (${count}/${max})` : `已累積 ${count} / ${max} 次`
              }</span>
              <button type="button" onclick="setTaskCount('${cid}', '${t.id}', ${done ? 0 : max})" class="px-btn ${
                done ? 'px-btn-neutral' : 'px-btn-gold-soft'
              } px-2 py-1 text-[11px] font-bold ml-auto">${done ? '↺ 歸零' : `✓ 全滿(${max})`}</button>
            </div>
          </div>
        `
        : '';

      const ignoreOrHideBtnHtml = isShared
        ? `<button type="button" onclick="event.stopPropagation(); toggleTaskGlobalHidden('${t.id}')" aria-label="全角色隱藏共通任務 ${escapeHtml(t.title)}" class="px-btn px-btn-neutral px-2 py-1 text-xs text-ink-muted hover:text-ink" title="全角色隱藏此共通任務（不計入進度，可隨時恢復）">隱藏</button>`
        : `<button type="button" onclick="event.stopPropagation(); toggleCharTaskIgnore('${cid}', '${t.id}')" aria-label="對此角色忽略任務 ${escapeHtml(t.title)}" class="px-btn px-btn-neutral px-2 py-1 text-xs text-ink-muted hover:text-ink" title="對此角色忽略／隱藏（不計入本角進度，不影響其他角色）">忽略</button>`;

      htmlChunks.push(`
        <div role="checkbox" tabindex="0" aria-checked="${done ? 'true' : isMulti && count > 0 ? 'mixed' : 'false'}" onclick="handleTaskRowClick('${cid}', '${t.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();handleTaskRowClick('${cid}','${t.id}');}" class="cursor-pointer select-none p-3 sm:p-3.5 flex items-start gap-3 ${
          done ? 'px-card-muted opacity-75' : isShared ? 'px-card px-card-shared' : 'px-card'
        }">
          <div onclick="event.stopPropagation(); toggleCheck('${cid}', '${t.id}')" title="${
            isShared
              ? done
                ? '全角色共通任務：點擊全帳號歸零'
                : '全角色共通任務：點擊即全角色同步完成'
              : done
              ? '點擊歸零'
              : '點擊直接全滿'
          }" class="mt-0.5 w-6 h-6 border-2 border-line-strong flex items-center justify-center shrink-0 ${
            done ? 'bg-mana-btn text-white' : count > 0 ? 'bg-gold/20 text-gold-ink' : 'bg-field'
          }">
            ${done ? '<span class="text-xs font-extrabold">✓</span>' : isMulti && count > 0 ? `<span class="text-[10px] font-mono font-extrabold">${count}</span>` : ''}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] px-1.5 py-0.5 shrink-0 ${badgeCls}">${isDaily ? '每日' : '每週'}</span>
              ${!showRegionHeaders ? regionPillHtml : ''}
              ${sharedBadgeHtml}
              ${taskIconHtml}
              <span class="text-sm font-extrabold ${done ? 'line-through text-ink-muted' : 'text-ink'}">${escapeHtml(t.title)}</span>
              ${noteTriggerHtml}
              ${isShared && done ? '<span class="text-[10px] font-bold text-mana-ink">（全角已完成）</span>' : ''}
              ${countBadgeHtml}
              ${weekdayBadgeHtml}
            </div>
            ${t.npc ? `<div class="text-xs text-ink-sub mt-1">${escapeHtml(t.npc)}</div>` : ''}
            ${t.content ? `<div class="text-xs text-ink mt-0.5">${escapeHtml(t.content)}</div>` : ''}
            ${multiControlsHtml}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${ignoreOrHideBtnHtml}
            <button type="button" onclick="event.stopPropagation(); openTaskModalAndEdit('${t.id}')" aria-label="編輯任務 ${escapeHtml(t.title)}" class="px-btn px-btn-neutral px-2 py-1 text-xs" title="編輯任務（亦可切換全角共通／隱藏）">
              ✎
            </button>
          </div>
        </div>
      `);
    });

    listEl.innerHTML = htmlChunks.join('');
  }

  function renderMatrixView() {
    updateTaskFilterButtons();
    updateTaskSortAndRegionControls();
    const headEl = document.getElementById('matrixHead');
    const bodyEl = document.getElementById('matrixBody');
    if (!headEl || !bodyEl) return;

    headEl.innerHTML = `
      <tr>
        <th class="sticky left-0 z-10 px-table-sticky px-3 py-2.5 font-extrabold min-w-[180px]">任務項目</th>
        ${state.characters
          .map((c) => {
            const p = calcCharProgress(c.id);
            const cls = window.MabiRunesData?.findClassById(c.classId || 'warrior');
            const clsIconHtml =
              cls && window.MabiRunesData?.renderClassIcon
                ? window.MabiRunesData.renderClassIcon(cls, 'w-3.5 h-3.5')
                : '';
            return `
              <th class="px-2.5 py-2 text-center min-w-[108px]">
                <div class="font-extrabold text-ink truncate inline-flex items-center justify-center gap-1 max-w-full" title="${
                  cls ? escapeHtml(cls.name) : ''
                }">${clsIconHtml}<span class="truncate">${escapeHtml(c.name)}</span></div>
                <div class="text-[10px] font-mono text-ink-muted mt-0.5">日${p.dailyDone}/${p.dailyTotal}・週${p.weeklyDone}/${p.weeklyTotal}</div>
              </th>
            `;
          })
          .join('')}
      </tr>
    `;

    const filterMatched = state.tasks.filter((t) => matchesTaskFilters(t));
    const globalHiddenInFilter = filterMatched.filter((t) => Boolean(t.hidden));
    const btnMatHidden = document.getElementById('btnMatrixShowHidden');
    if (btnMatHidden) {
      if (globalHiddenInFilter.length > 0 || showIgnoredTasks) {
        btnMatHidden.classList.remove('hidden');
        btnMatHidden.setAttribute('aria-pressed', String(showIgnoredTasks));
        btnMatHidden.className = `px-btn ${
          showIgnoredTasks ? 'px-btn-gold-soft' : 'px-btn-neutral text-ink-sub'
        } px-2.5 py-1 text-xs font-bold`;
        btnMatHidden.textContent = showIgnoredTasks
          ? `收合全角隱藏 (${globalHiddenInFilter.length})`
          : `全角隱藏 (${globalHiddenInFilter.length})`;
      } else {
        btnMatHidden.classList.add('hidden');
      }
    }

    const sortedCandidates = getSortedTasksForDisplay(filterMatched, 'matrix');
    const filtered = sortedCandidates.filter((t) => !t.hidden || showIgnoredTasks);
    if (filtered.length === 0) {
      bodyEl.innerHTML = `<tr><td colspan="${state.characters.length + 1}" class="py-8 text-center text-xs text-ink-muted">尚無對應分類／地區的有效任務</td></tr>`;
      return;
    }

    const todayDungeon = getTodayWeekdayDungeonInfo(state.settings);
    const sortMode = getTaskSortMode();
    const showRegionHeaders = sortMode === 'region_asc' || sortMode === 'region_desc';
    let lastMatrixRegion = null;
    const rowChunks = [];

    filtered.forEach((t) => {
      const regInfo = getTaskRegionInfo(t);
      if (showRegionHeaders && regInfo.region !== lastMatrixRegion) {
        lastMatrixRegion = regInfo.region;
        const regCount = filtered.filter((rt) => getTaskRegion(rt) === regInfo.region).length;
        
        rowChunks.push(`
          <tr class="bg-elevated border-y-2 border-line">
            <td colspan="${state.characters.length + 1}" class="px-3 py-1.5 text-xs font-extrabold text-ink">
              ${escapeHtml(regInfo.region)} <span class="text-[11px] font-mono text-ink-muted font-normal">（共 ${regCount} 項）</span>
            </td>
          </tr>
        `);
      }

      const max = getTaskMaxCount(t);
      const isMulti = max > 1;
      const isDaily = t.type === 'daily';
      const isShared = isAccountSharedTask(t);
      const globallyHidden = Boolean(t.hidden);
      const noteTriggerHtml = renderTaskNoteTrigger(t);
      const badgeCls = isDaily ? 'px-badge px-tone-primary' : 'px-badge px-tone-gold';
      const sharedBadgeHtml = isShared
        ? `<span class="text-[10px] px-1.5 shrink-0 px-badge px-tone-info" title="全角色共通任務">共通</span>`
        : '';
      const taskIconHtml = DashData.renderTaskIcon
        ? DashData.renderTaskIcon(t, 'w-4 h-4')
        : '';
      const weekdayBadgeHtml = isWeekdayDungeonTask(t)
        ? `<div class="mt-0.5"><span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-teal">${escapeHtml(todayDungeon.fullLabel)}</span></div>`
        : '';
      const multiMaxBadgeHtml = isMulti
        ? `<span class="text-[10px] px-1 shrink-0 font-mono px-badge px-tone-info">共${max}次</span>`
        : '';
      const hiddenBadgeHtml = globallyHidden
        ? `<button type="button" onclick="toggleTaskGlobalHidden('${t.id}')" class="text-[10px] px-1.5 py-0.5 shrink-0 px-btn px-btn-info font-bold" title="點擊恢復全角色顯示">全角隱藏・點此恢復</button>`
        : '';

      let cellsHtml = '';
      if (isShared) {
        if (globallyHidden) {
          cellsHtml = `<td colspan="${state.characters.length}" class="px-2.5 py-2 text-center text-xs font-mono text-ink-muted px-matrix-shared-cell">— 全角色共通（已隱藏） —</td>`;
        } else {
          const count = getTaskCount(ACCOUNT_CHECK_KEY, t);
          const done = count >= max;
          if (isMulti) {
            cellsHtml = `
              <td colspan="${state.characters.length}" class="px-2.5 py-2 text-center px-matrix-shared-cell">
                <div class="inline-flex items-center gap-1.5">
                  <span class="text-[11px] font-bold text-crystal-ink mr-0.5">全角共用</span>
                  <button type="button" aria-label="減少全角色共通 ${escapeHtml(t.title)} 1 次" onclick="adjustTaskCount('${ACCOUNT_CHECK_KEY}', '${t.id}', -1)" ${count <= 0 ? 'disabled' : ''} class="px-btn px-btn-neutral w-7 h-8 text-xs font-mono font-extrabold">−</button>
                  <span class="inline-flex items-center justify-center px-2.5 h-8 min-w-[62px] text-xs font-mono font-extrabold ${
                    done ? 'px-badge px-tone-primary' : count > 0 ? 'px-badge px-tone-gold' : 'px-slot text-ink-muted'
                  }">${done ? `✓ ${count}/${max}` : `${count}/${max}`}</span>
                  <button type="button" aria-label="新增全角色共通 ${escapeHtml(t.title)} 1 次" onclick="adjustTaskCount('${ACCOUNT_CHECK_KEY}', '${t.id}', 1)" ${done ? 'disabled' : ''} class="px-btn px-btn-primary w-7 h-8 text-xs font-mono font-extrabold">+</button>
                </div>
              </td>
            `;
          } else {
            cellsHtml = `
              <td colspan="${state.characters.length}" class="px-2.5 py-2 text-center px-matrix-shared-cell">
                <button type="button" aria-label="全角色共通 ${escapeHtml(t.title)}" aria-pressed="${done}" onclick="toggleCheck('${ACCOUNT_CHECK_KEY}', '${t.id}')" class="px-btn ${
                  done ? 'px-btn-primary' : 'px-btn-info-soft'
                } w-full max-w-md mx-auto py-1.5 px-3 text-xs font-extrabold inline-flex items-center justify-center gap-1.5">
                  <span>${done ? '✓ 全角色共通已完成（點擊取消）' : '全角色共通・任一角完成點此勾選'}</span>
                </button>
              </td>
            `;
          }
        }
      } else {
        cellsHtml = state.characters
          .map((c) => {
            if (globallyHidden) {
              return `<td class="px-2 py-2 text-center text-xs font-mono text-ink-muted">—</td>`;
            }
            if (isCharTaskIgnored(c.id, t.id)) {
              return `
                <td class="px-2 py-2 text-center">
                  <button type="button" aria-label="恢復 ${escapeHtml(c.name)} 的 ${escapeHtml(t.title)}" onclick="toggleCharTaskIgnore('${c.id}', '${t.id}')" title="「${escapeHtml(c.name)}」已忽略此任務（點擊恢復顯示）" class="px-btn px-btn-neutral opacity-65 hover:opacity-100 text-ink-muted w-9 h-9 text-xs font-mono font-bold">
                    —
                  </button>
                </td>
              `;
            }
            const count = getTaskCount(c.id, t);
            const done = count >= max;
            if (isMulti) {
              return `
                <td class="px-1.5 py-2 text-center">
                  <div class="inline-flex items-center gap-0.5">
                    <button type="button" aria-label="減少 ${escapeHtml(c.name)} ${escapeHtml(t.title)} 1 次" onclick="adjustTaskCount('${c.id}', '${t.id}', -1)" ${count <= 0 ? 'disabled' : ''} class="px-btn px-btn-neutral w-6 h-8 text-xs font-mono font-extrabold">−</button>
                    <span class="inline-flex items-center justify-center px-1.5 h-8 min-w-[46px] text-[11px] font-mono font-extrabold ${
                      done ? 'px-badge px-tone-primary' : count > 0 ? 'px-badge px-tone-gold' : 'px-slot text-ink-muted'
                    }">${done ? `✓${count}` : `${count}/${max}`}</span>
                    <button type="button" aria-label="新增 ${escapeHtml(c.name)} ${escapeHtml(t.title)} 1 次" onclick="adjustTaskCount('${c.id}', '${t.id}', 1)" ${done ? 'disabled' : ''} class="px-btn px-btn-primary w-6 h-8 text-xs font-mono font-extrabold">+</button>
                  </div>
                </td>
              `;
            }
            return `
              <td class="px-2 py-2 text-center">
                <button type="button" aria-label="${escapeHtml(c.name)} ${escapeHtml(t.title)}" aria-pressed="${done}" onclick="toggleCheck('${c.id}', '${t.id}')" class="px-btn ${
                  done ? 'px-btn-primary' : 'px-btn-neutral text-ink-muted'
                } w-9 h-9 text-sm font-extrabold">
                  ${done ? '✓' : ''}
                </button>
              </td>
            `;
          })
          .join('');
      }

      rowChunks.push(`
        <tr class="px-table-row ${globallyHidden ? 'opacity-65' : ''}">
          <td class="sticky left-0 z-10 px-table-sticky px-3 py-2.5">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] px-1.5 shrink-0 ${badgeCls}">${isDaily ? '日' : '週'}</span>
              ${sharedBadgeHtml}
              ${taskIconHtml}
              <span class="text-xs font-bold leading-snug ${globallyHidden ? 'line-through text-ink-muted' : ''}">${escapeHtml(t.title)}</span>
              ${noteTriggerHtml}
              ${multiMaxBadgeHtml}
              ${hiddenBadgeHtml}
            </div>
            ${weekdayBadgeHtml}
            ${t.npc ? `<div class="text-[10px] text-ink-muted truncate mt-0.5">${escapeHtml(t.npc)}</div>` : ''}
          </td>
          ${cellsHtml}
        </tr>
      `);
    });

    bodyEl.innerHTML = rowChunks.join('');
  }

  // ===========================================================================
  // 5. View 3: Character Backpacks & Shared Account Warehouse
  // ===========================================================================
  function getItemCount(locKey, itemId) {
    if (locKey === 'shared') return Number(state.inventory.shared?.[itemId] || 0);
    return Number(state.inventory.chars?.[locKey]?.[itemId] || 0);
  }

  function setItemCount(locKey, itemId, val) {
    const safeVal = Math.max(0, Math.floor(Number(val) || 0));
    if (locKey === 'shared') {
      if (!state.inventory.shared) state.inventory.shared = {};
      if (safeVal === 0) delete state.inventory.shared[itemId];
      else state.inventory.shared[itemId] = safeVal;
    } else {
      if (!state.inventory.chars) state.inventory.chars = {};
      if (!state.inventory.chars[locKey]) state.inventory.chars[locKey] = {};
      if (safeVal === 0) delete state.inventory.chars[locKey][itemId];
      else state.inventory.chars[locKey][itemId] = safeVal;
    }
    saveState();
    renderInventoryView();
  }

  function adjustItemCount(locKey, itemId, delta) {
    const cur = getItemCount(locKey, itemId);
    setItemCount(locKey, itemId, Math.max(0, cur + delta));
  }

  function setInvSubView(view) {
    invSubView = view;
    renderInventoryView();
  }

  function setInvCategory(cat) {
    invCategory = cat;
    renderInventoryView();
  }

  function setInvSearch(val) {
    invSearch = val || '';
    renderInventoryView();
  }

  function toggleInvNonZeroOnly(flag) {
    invNonZeroOnly = Boolean(flag);
    if (state?.settings) {
      state.settings.invNonZeroOnly = invNonZeroOnly;
      saveState();
    }
    renderInventoryView();
  }

  function setInvGridTarget(target) {
    invGridTarget = target;
    renderInventoryView();
  }

  function getFilteredItemsForInventory(locFilterKey = null) {
    const kw = invSearch.trim().toLowerCase();
    return state.items.filter((item) => {
      if (invCategory !== 'all' && item.category !== invCategory) return false;
      if (
        kw &&
        !item.name.toLowerCase().includes(kw) &&
        !(item.category || '').toLowerCase().includes(kw)
      ) {
        return false;
      }
      if (invNonZeroOnly) {
        if (locFilterKey) {
          if (getItemCount(locFilterKey, item.id) <= 0) return false;
        } else {
          const total =
            getItemCount('shared', item.id) +
            state.characters.reduce((acc, c) => acc + getItemCount(c.id, item.id), 0);
          if (total <= 0) return false;
        }
      }
      return true;
    });
  }

  function renderInventoryItemRow(item, locKey) {
    const count = getItemCount(locKey, item.id);
    const isLow = locKey === 'shared' && item.lowStockAlert > 0 && count < item.lowStockAlert;
    return `
      <div class="px-2 py-2 flex flex-wrap items-center justify-between gap-2 ${
        isLow ? 'px-badge px-tone-warn w-full my-1' : 'px-row-item'
      }">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          ${renderItemGraphic(item, 'w-7 h-7')}
          <div class="min-w-0 flex items-center gap-1.5 flex-wrap">
            <span class="text-xs font-extrabold text-ink truncate">${escapeHtml(item.name)}</span>
            ${item.bound ? '<span class="text-[10px] px-1 px-badge px-tone-danger" title="角色綁定">綁定</span>' : ''}
            ${isLow ? `<span class="text-[10px] px-1 px-badge px-tone-warn">低於 ${item.lowStockAlert}</span>` : ''}
          </div>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="adjustItemCount('${locKey}', '${item.id}', -10)" class="px-btn px-btn-neutral px-1.5 py-0.5 text-[11px]">-10</button>
          <button type="button" onclick="adjustItemCount('${locKey}', '${item.id}', -1)" class="px-btn px-btn-neutral w-6 py-0.5 text-xs">-</button>
          <input type="number" min="0" aria-label="${escapeHtml(item.name)} 數量" value="${count}" onchange="setItemCount('${locKey}', '${item.id}', this.value)" class="w-13 sm:w-14 text-center py-0.5 text-xs font-mono font-extrabold px-input" />
          <button type="button" onclick="adjustItemCount('${locKey}', '${item.id}', 1)" class="px-btn px-btn-neutral w-6 py-0.5 text-xs">+</button>
          <button type="button" onclick="adjustItemCount('${locKey}', '${item.id}', 10)" class="px-btn px-btn-neutral px-1.5 py-0.5 text-[11px]">+10</button>
          <button type="button" onclick="openTransferModal('${item.id}', '${locKey}')" aria-label="轉移 ${escapeHtml(item.name)}" class="px-btn px-btn-info-soft px-1.5 py-0.5 text-xs" title="快速轉移">轉移</button>
        </div>
      </div>
    `;
  }

  function renderInventoryEmptyHint(label) {
    if (invNonZeroOnly) {
      return `
        <div class="text-center py-7 text-xs text-ink-muted space-y-2">
          <div>目前「只看有庫存」開啟中，${label}尚無 &gt;0 的符合項目</div>
          <button type="button" onclick="toggleInvNonZeroOnly(false)" class="px-btn px-btn-neutral px-3 py-1 text-xs font-bold">
            顯示全部 ${state.items.length} 項材料以開始登錄
          </button>
        </div>
      `;
    }
    return `<div class="text-center py-7 text-xs text-ink-muted">找不到符合條件的${label}物品</div>`;
  }

  function renderInventoryView() {
    const subBase = 'px-2.5 py-1 text-xs font-bold px-nav-tab';
    document.getElementById('btnInvCompare').className = `${subBase} ${invSubView === 'compare' ? 'px-nav-tab-active' : ''}`;
    document.getElementById('btnInvGrid').className = `${subBase} ${invSubView === 'grid' ? 'px-nav-tab-active' : ''}`;
    document.getElementById('btnInvOverview').className = `${subBase} ${invSubView === 'overview' ? 'px-nav-tab-active' : ''}`;

    document.getElementById('chkInvNonZeroOnly').checked = invNonZeroOnly;

    // Low-stock alert counter
    const lowCount = state.items.filter(
      (item) => item.lowStockAlert > 0 && getItemCount('shared', item.id) < item.lowStockAlert
    ).length;
    const lowBadge = document.getElementById('sharedLowStockCount');
    if (lowCount > 0) {
      lowBadge.textContent = `${lowCount} 項低庫存`;
      lowBadge.classList.remove('hidden');
    } else {
      lowBadge.classList.add('hidden');
    }

    // Single-row horizontal scrollable category pills
    const catBar = document.getElementById('invCategoryBar');
    const allCats = [{ key: 'all', label: '全部' }, ...ITEM_CATEGORIES];
    catBar.innerHTML = allCats
      .map((c) => {
        const isAct = invCategory === c.key;
        const catIconHtml =
          c.key !== 'all' && DashData.renderCategoryIcon
            ? DashData.renderCategoryIcon(c.key, 'w-4 h-4')
            : '';
        return `
          <button type="button" aria-pressed="${isAct}" onclick="setInvCategory('${c.key}')" class="px-btn ${
            isAct ? 'px-btn-primary' : 'px-btn-neutral'
          } px-2.5 py-1 text-[11px] shrink-0 inline-flex items-center gap-1.5">
            ${catIconHtml}<span>${escapeHtml(c.label)}</span>
          </button>
        `;
      })
      .join('');

    const sharedItems = getFilteredItemsForInventory(invNonZeroOnly ? 'shared' : null);
    const allMatched = getFilteredItemsForInventory(null);
    document.getElementById('invStatsSummary').textContent = `${allMatched.length} / ${state.items.length} 項`;

    document.getElementById('invCompareContainer').classList.toggle('hidden', invSubView !== 'compare');
    document.getElementById('invGridContainer').classList.toggle('hidden', invSubView !== 'grid');
    document.getElementById('invOverviewContainer').classList.toggle('hidden', invSubView !== 'overview');

    if (invSubView === 'compare') {
      const charSel = document.getElementById('invCharSelect');
      charSel.innerHTML = state.characters
        .map(
          (c) =>
            `<option value="${c.id}" ${c.id === state.selectedCharId ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.tag)})</option>`
        )
        .join('');

      const sharedListEl = document.getElementById('sharedStorageList');
      sharedListEl.innerHTML =
        sharedItems.length === 0
          ? renderInventoryEmptyHint('公用保管箱')
          : sharedItems.map((item) => renderInventoryItemRow(item, 'shared')).join('');

      const charItems = getFilteredItemsForInventory(invNonZeroOnly ? state.selectedCharId : null);
      const charListEl = document.getElementById('charBackpackList');
      charListEl.innerHTML =
        charItems.length === 0
          ? renderInventoryEmptyHint('角色背包')
          : charItems.map((item) => renderInventoryItemRow(item, state.selectedCharId)).join('');
    } else if (invSubView === 'grid') {
      if (invGridTarget !== 'shared' && !state.characters.some((c) => c.id === invGridTarget)) {
        invGridTarget = 'shared';
      }
      const gridItems = getFilteredItemsForInventory(invNonZeroOnly ? invGridTarget : null);
      const locs = [
        { key: 'shared', label: '公用保管箱', cls: null },
        ...state.characters.map((c) => ({
          key: c.id,
          label: c.name,
          cls: window.MabiRunesData?.findClassById(c.classId || 'warrior') || null,
        })),
      ];
      const totalStackCount = gridItems.filter((item) => getItemCount(invGridTarget, item.id) > 0).length;

      document.getElementById('invGridContainer').innerHTML = `
        <div class="px-window p-3.5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line pb-2.5">
            <div id="invGridLocStrip" data-char-strip="true" class="flex items-center gap-1.5 overflow-x-auto pb-0.5 px-hscroll max-w-full">
              ${locs
                .map((loc) => {
                  const clsIconHtml =
                    loc.cls && window.MabiRunesData?.renderClassIcon
                      ? window.MabiRunesData.renderClassIcon(loc.cls, 'w-3.5 h-3.5')
                      : '';
                  return `
                <button type="button" aria-pressed="${invGridTarget === loc.key}" onclick="setInvGridTarget('${loc.key}')" class="px-btn ${
                    invGridTarget === loc.key ? 'px-btn-primary' : 'px-btn-neutral'
                  } px-3 py-1.5 text-xs shrink-0 inline-flex items-center gap-1.5">${clsIconHtml}<span>${escapeHtml(loc.label)}</span></button>
              `;
                })
                .join('')}
            </div>
            <div class="flex items-center gap-2">
              <div class="text-xs font-mono text-ink-sub">
                有庫存種類：<strong class="text-mana-ink">${totalStackCount}</strong> / ${gridItems.length}
              </div>
              <button type="button" onclick="openOcrScannerModal('${invGridTarget}')" class="px-btn px-btn-gold-soft px-2.5 py-1 text-xs font-bold">
                掃描此倉
              </button>
            </div>
          </div>

          ${
            gridItems.length === 0
              ? `<div class="text-center py-10 text-xs text-ink-muted">此倉庫尚無符合條件的物品</div>`
              : `
            <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
              ${gridItems
                .map((item) => {
                  const cnt = getItemCount(invGridTarget, item.id);
                  const isLow =
                    invGridTarget === 'shared' && item.lowStockAlert > 0 && cnt < item.lowStockAlert;
                  return `
                    <div class="p-2.5 flex flex-col justify-between gap-2 ${
                      isLow
                        ? 'px-badge px-tone-warn'
                        : cnt > 0
                        ? 'px-card px-card-active'
                        : 'px-slot opacity-85'
                    }">
                      <div class="relative flex items-center justify-center pt-1 pb-0.5">
                        ${renderItemGraphic(item, 'w-11 h-11')}
                        <span class="absolute top-0 right-0 text-[9px] px-1.5 py-0.5 px-badge ${
                          item.bound ? 'px-tone-danger' : 'px-tone-primary'
                        }">${item.bound ? '綁' : '倉'}</span>
                      </div>
                      <div class="text-[11px] font-bold text-ink leading-tight line-clamp-2 min-h-[28px]">${escapeHtml(item.name)}</div>
                      <div class="flex items-center gap-1">
                        <button type="button" onclick="adjustItemCount('${invGridTarget}', '${item.id}', -1)" class="px-btn px-btn-neutral w-6 h-6 text-xs shrink-0">-</button>
                        <input type="number" min="0" aria-label="${escapeHtml(item.name)} 數量" value="${cnt}" onchange="setItemCount('${invGridTarget}', '${item.id}', this.value)" class="w-full min-w-0 text-center py-0.5 text-xs font-mono font-extrabold px-input" />
                        <button type="button" onclick="adjustItemCount('${invGridTarget}', '${item.id}', 1)" class="px-btn px-btn-neutral w-6 h-6 text-xs shrink-0">+</button>
                      </div>
                      <button type="button" onclick="openTransferModal('${item.id}', '${invGridTarget}')" class="px-btn px-btn-info-soft w-full py-1 text-[10px]">
                        轉移
                      </button>
                    </div>
                  `;
                })
                .join('')}
            </div>
          `
          }
        </div>
      `;
    } else {
      // Account-wide overview matrix
      const rows = allMatched;
      document.getElementById('invOverviewContainer').innerHTML = `
        <div class="px-window overflow-hidden">
          <div class="overflow-x-auto max-h-[70vh]">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="sticky top-0 z-20 px-table-head">
                <tr>
                  <th class="sticky left-0 z-30 px-table-sticky px-3 py-2.5 font-extrabold min-w-[160px]">材料名稱</th>
                  <th class="px-2.5 py-2.5 text-center font-extrabold text-mana-ink min-w-[80px]">全帳號合計</th>
                  <th class="px-2.5 py-2.5 text-center font-extrabold min-w-[80px]">公用倉</th>
                  ${state.characters
                    .map((c) => {
                      const cls = window.MabiRunesData?.findClassById(c.classId || 'warrior');
                      const iconHtml =
                        cls && window.MabiRunesData?.renderClassIcon
                          ? window.MabiRunesData.renderClassIcon(cls, 'w-3.5 h-3.5')
                          : '';
                      return `<th class="px-2.5 py-2.5 text-center font-bold min-w-[84px]"><span class="inline-flex items-center justify-center gap-1" title="${
                        cls ? escapeHtml(cls.name) : ''
                      }">${iconHtml}<span>${escapeHtml(c.name)}</span></span></th>`;
                    })
                    .join('')}
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length === 0
                    ? `<tr><td colspan="${state.characters.length + 3}" class="py-8 text-center text-ink-muted">找不到符合條件的物品</td></tr>`
                    : rows
                        .map((item) => {
                          const sharedCnt = getItemCount('shared', item.id);
                          const charCnts = state.characters.map((c) => getItemCount(c.id, item.id));
                          const total = sharedCnt + charCnts.reduce((a, b) => a + b, 0);
                          return `
                            <tr class="px-table-row">
                              <td class="sticky left-0 z-10 px-table-sticky px-3 py-2 font-bold">
                                <span class="inline-flex items-center gap-1.5">${renderItemGraphic(item, 'w-5 h-5')}<span>${escapeHtml(item.name)}</span>${item.bound ? '<span class="text-[10px] px-1 px-badge px-tone-danger">綁</span>' : ''}</span>
                              </td>
                              <td class="px-2.5 py-2 text-center font-mono font-extrabold text-mana-ink">${total}</td>
                              <td class="px-2.5 py-2 text-center font-mono ${sharedCnt > 0 ? 'font-bold text-ink' : 'text-ink-muted'}">${sharedCnt}</td>
                              ${charCnts
                                .map((cnt) => `<td class="px-2.5 py-2 text-center font-mono ${cnt > 0 ? 'font-bold text-ink' : 'text-ink-muted'}">${cnt}</td>`)
                                .join('')}
                            </tr>
                          `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
  }

  // ===========================================================================
  // 6. Management Modals: Characters (21 Classes), Tasks, Reset, Transfer, Items
  // ===========================================================================
  function renderClassOptionsHtml(selectedClassId = 'warrior') {
    if (window.MabiRunesData?.buildClassOptionsHtml) {
      return window.MabiRunesData.buildClassOptionsHtml(selectedClassId);
    }
    return `<option value="warrior" selected>戰士</option>`;
  }

  function openCharModal() {
    const classSel = document.getElementById('newCharClassInput');
    if (classSel && !classSel.options.length) {
      classSel.innerHTML = renderClassOptionsHtml('warrior');
    }
    renderCharModalList();
    openModal('charModal');
  }

  function addCharacter() {
    const name = document.getElementById('newCharNameInput').value.trim();
    const tag = document.getElementById('newCharTagInput').value.trim() || '分身';
    const classId = document.getElementById('newCharClassInput')?.value || 'warrior';
    if (!name) return showToast('請輸入角色名稱', 'rose');
    const newId = 'c_' + Date.now();
    state.characters.push({ id: newId, name, tag, classId });
    if (!state.charRunes) state.charRunes = {};
    state.charRunes[newId] = {};
    document.getElementById('newCharNameInput').value = '';
    document.getElementById('newCharTagInput').value = '';
    saveState();
    renderCharModalList();
    renderAll();
    showToast(`已新增角色「${name}」`, 'emerald');
  }

  function updateCharacter(charId, field, value) {
    const c = state.characters.find((x) => x.id === charId);
    if (!c) return;
    if (field === 'classId') {
      c.classId = value;
    } else {
      const trimmed = value.trim();
      if (field === 'name' && !trimmed) return;
      c[field] = trimmed || '分身';
    }
    saveState();
    if (field === 'classId') {
      renderCharModalList();
    }
    renderAll();
  }

  function moveCharacter(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= state.characters.length) return;
    const tmp = state.characters[idx];
    state.characters[idx] = state.characters[target];
    state.characters[target] = tmp;
    saveState();
    renderCharModalList();
    renderAll();
  }

  function confirmDeleteCharacter(charId) {
    if (state.characters.length <= 1) return showToast('至少需保留 1 隻角色', 'rose');
    const c = state.characters.find((x) => x.id === charId);
    if (!c) return;
    openConfirmModal('刪除角色', `確定要刪除角色「${c.name}」及其待辦、背包與符文紀錄嗎？`, () => {
      state.characters = state.characters.filter((x) => x.id !== charId);
      delete state.checks[charId];
      if (state.charIgnoredTasks) delete state.charIgnoredTasks[charId];
      if (state.inventory.chars) delete state.inventory.chars[charId];
      if (state.charRunes) delete state.charRunes[charId];
      if (state.charClassRunes) delete state.charClassRunes[charId];
      if (state.charRuneParams) delete state.charRuneParams[charId];
      if (state.charOwnedRunes) delete state.charOwnedRunes[charId];
      if (state.charPinnedRunes) delete state.charPinnedRunes[charId];
      if (state.selectedCharId === charId) state.selectedCharId = state.characters[0].id;
      saveState();
      renderCharModalList();
      renderAll();
      showToast(`已刪除角色「${c.name}」`, 'slate');
    });
  }

  function renderCharModalList() {
    document.getElementById('charModalList').innerHTML = state.characters
      .map((c, idx) => {
        const classOpts = renderClassOptionsHtml(c.classId || 'warrior');
        const cls = window.MabiRunesData?.findClassById(c.classId || 'warrior');
        const iconHtml = window.MabiRunesData?.renderClassIcon
          ? window.MabiRunesData.renderClassIcon(cls || c.classId || 'warrior', 'w-5 h-5')
          : '';
        return `
          <div class="p-2.5 px-slot flex flex-wrap items-center gap-2">
            <span class="w-8 h-8 px-card flex items-center justify-center shrink-0" title="${
              cls ? escapeHtml(cls.name) : ''
            }">${iconHtml}</span>
            <input type="text" aria-label="角色名稱" value="${escapeHtml(c.name)}" onchange="updateCharacter('${c.id}', 'name', this.value)" class="flex-1 min-w-[96px] px-2.5 py-1.5 text-xs sm:text-sm font-bold px-input" />
            <select aria-label="角色職業" onchange="updateCharacter('${c.id}', 'classId', this.value)" class="px-2 py-1.5 text-xs font-bold px-input">${classOpts}</select>
            <input type="text" aria-label="角色標籤" value="${escapeHtml(c.tag)}" onchange="updateCharacter('${c.id}', 'tag', this.value)" class="w-24 px-2 py-1.5 text-xs px-input" />
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" aria-label="上移角色" onclick="moveCharacter(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="px-btn px-btn-neutral px-2 py-1 text-xs">↑</button>
              <button type="button" aria-label="下移角色" onclick="moveCharacter(${idx}, 1)" ${idx === state.characters.length - 1 ? 'disabled' : ''} class="px-btn px-btn-neutral px-2 py-1 text-xs">↓</button>
              <button type="button" onclick="confirmDeleteCharacter('${c.id}')" class="px-btn px-btn-danger-soft px-2 py-1 text-xs">刪除</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function ensureTaskIconSelectInitialized(selectedKey = 'auto') {
    const sel = document.getElementById('taskIconInput');
    if (!sel) return;
    if (DashData.buildTaskIconOptionsHtml) {
      sel.innerHTML = DashData.buildTaskIconOptionsHtml(selectedKey);
    }
    sel.value = selectedKey || 'auto';
  }

  function updateTaskFormIconPreview() {
    const previewEl = document.getElementById('taskIconPreview');
    if (!previewEl) return;
    const iconSel = document.getElementById('taskIconInput')?.value || 'auto';
    const id = document.getElementById('editTaskId')?.value || '';
    const title = document.getElementById('taskTitleInput')?.value.trim() || '';
    const npc = document.getElementById('taskNpcInput')?.value.trim() || '';
    const sampleTask =
      iconSel && iconSel !== 'auto'
        ? { id, title, npc, iconKey: iconSel }
        : { id, title, npc };
    const html = DashData.renderTaskIcon ? DashData.renderTaskIcon(sampleTask, 'w-5 h-5') : '';
    previewEl.innerHTML = html || '—';
  }

  function openTaskModal() {
    ensureTaskIconSelectInitialized('auto');
    resetTaskForm();
    renderTaskModalList();
    openModal('taskModal');
  }

  function openTaskModalAndEdit(taskId) {
    openTaskModal();
    loadTaskIntoForm(taskId);
  }

  function migrateTaskCheckScope(taskId, toAccountShared, maxCount = 1) {
    if (!state?.checks || !taskId) return;
    if (toAccountShared) {
      let bestCount = 0;
      Object.keys(state.checks).forEach((key) => {
        const v = state.checks[key]?.[taskId];
        if (v === true) {
          bestCount = Math.max(bestCount, maxCount);
        } else if (typeof v === 'number' && Number.isFinite(v)) {
          bestCount = Math.max(bestCount, Math.min(maxCount, Math.floor(v)));
        }
        if (key !== ACCOUNT_CHECK_KEY && state.checks[key]) {
          delete state.checks[key][taskId];
          if (Object.keys(state.checks[key]).length === 0) {
            delete state.checks[key];
          }
        }
      });
      if (bestCount > 0) {
        if (!state.checks[ACCOUNT_CHECK_KEY]) state.checks[ACCOUNT_CHECK_KEY] = {};
        state.checks[ACCOUNT_CHECK_KEY][taskId] = maxCount <= 1 ? true : bestCount;
      }
      Object.keys(state.charIgnoredTasks || {}).forEach((cid) => {
        if (state.charIgnoredTasks[cid]?.[taskId]) {
          delete state.charIgnoredTasks[cid][taskId];
          if (Object.keys(state.charIgnoredTasks[cid]).length === 0) {
            delete state.charIgnoredTasks[cid];
          }
        }
      });
    } else if (state.checks[ACCOUNT_CHECK_KEY]?.[taskId] !== undefined) {
      const sharedVal = state.checks[ACCOUNT_CHECK_KEY][taskId];
      delete state.checks[ACCOUNT_CHECK_KEY][taskId];
      if (Object.keys(state.checks[ACCOUNT_CHECK_KEY]).length === 0) {
        delete state.checks[ACCOUNT_CHECK_KEY];
      }
      const targetCid = state.selectedCharId || state.characters?.[0]?.id;
      if (targetCid && sharedVal) {
        if (!state.checks[targetCid]) state.checks[targetCid] = {};
        state.checks[targetCid][taskId] = sharedVal;
      }
    }
  }

  function toggleTaskAccountShared(taskId) {
    const t = findTaskById(taskId);
    if (!t) return;
    const nextShared = !Boolean(t.accountShared);
    if (nextShared) {
      t.accountShared = true;
    } else {
      delete t.accountShared;
    }
    migrateTaskCheckScope(t.id, nextShared, getTaskMaxCount(t));

    const editIdEl = document.getElementById('editTaskId');
    const sharedChkEl = document.getElementById('taskAccountSharedInput');
    if (editIdEl && sharedChkEl && editIdEl.value === taskId) {
      sharedChkEl.checked = nextShared;
    }
    saveState();
    const modalEl = document.getElementById('taskModal');
    if (modalEl && !modalEl.classList.contains('hidden')) {
      renderTaskModalList();
    }
    renderAll();
    showToast(
      nextShared
        ? `已設為全角色共通任務：「${t.title}」（全帳號共用進度）`
        : `已改回單一角色獨立任務：「${t.title}」`,
      nextShared ? 'teal' : 'slate'
    );
  }

  function resetTaskForm() {
    document.getElementById('editTaskId').value = '';
    document.getElementById('taskTitleInput').value = '';
    document.getElementById('taskTypeInput').value = 'daily';
    ensureTaskIconSelectInitialized('auto');
    const maxInput = document.getElementById('taskMaxCountInput');
    if (maxInput) maxInput.value = '1';
    document.getElementById('taskNpcInput').value = '';
    document.getElementById('taskContentInput').value = '';
    document.getElementById('taskNoteInput').value = '';
    const sharedChk = document.getElementById('taskAccountSharedInput');
    if (sharedChk) sharedChk.checked = false;
    const hiddenChk = document.getElementById('taskHiddenInput');
    if (hiddenChk) hiddenChk.checked = false;
    document.getElementById('taskFormModeLabel').textContent = '新增任務';
    document.getElementById('btnCancelTaskEdit').classList.add('hidden');
    updateTaskFormIconPreview();
  }

  function loadTaskIntoForm(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    document.getElementById('editTaskId').value = t.id;
    document.getElementById('taskTitleInput').value = t.title;
    document.getElementById('taskTypeInput').value = t.type;
    ensureTaskIconSelectInitialized(t.iconKey || 'auto');
    const maxInput = document.getElementById('taskMaxCountInput');
    if (maxInput) maxInput.value = String(getTaskMaxCount(t));
    document.getElementById('taskNpcInput').value = t.npc || '';
    document.getElementById('taskContentInput').value = t.content || '';
    document.getElementById('taskNoteInput').value = t.note || '';
    const sharedChk = document.getElementById('taskAccountSharedInput');
    if (sharedChk) sharedChk.checked = Boolean(t.accountShared);
    const hiddenChk = document.getElementById('taskHiddenInput');
    if (hiddenChk) hiddenChk.checked = Boolean(t.hidden);
    document.getElementById('taskFormModeLabel').textContent = `編輯任務：${t.title}`;
    document.getElementById('btnCancelTaskEdit').classList.remove('hidden');
    updateTaskFormIconPreview();
  }

  function saveTaskForm() {
    const id = document.getElementById('editTaskId').value;
    const title = document.getElementById('taskTitleInput').value.trim();
    const type = document.getElementById('taskTypeInput').value;
    const iconSel = document.getElementById('taskIconInput')?.value || 'auto';
    const rawMax = Number(document.getElementById('taskMaxCountInput')?.value || 1);
    const maxCount = Math.max(1, Math.min(99, Math.floor(rawMax || 1)));
    const rawNpc = document.getElementById('taskNpcInput').value.trim();
    const npc =
      typeof window.MabiSync.normalizeNpcLocationOrder === 'function'
        ? window.MabiSync.normalizeNpcLocationOrder(rawNpc)
        : rawNpc;
    const content = document.getElementById('taskContentInput').value.trim();
    const note = document.getElementById('taskNoteInput').value.trim();
    const accountShared = Boolean(document.getElementById('taskAccountSharedInput')?.checked);
    const hidden = Boolean(document.getElementById('taskHiddenInput')?.checked);
    if (!title) return showToast('請輸入任務名稱', 'rose');

    const npcSegments = npc
      ? npc
          .split('、')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const isMultiNpcInput =
      !id && npcSegments.length > 1 && npcSegments.every((p) => /^[^/→]+\/[^/→]+$/.test(p));

    if (isMultiNpcInput) {
      const stripLeadingToken = (text, token) => {
        const s = String(text || '').trim();
        const tok = String(token || '').trim();
        return tok && s.startsWith(tok) ? s.slice(tok.length).trim() : s;
      };
      const stamp = Date.now();
      npcSegments.forEach((seg, idx) => {
        const [loc, npcName] = seg.split('/').map((s) => s.trim());
        const cleanAction = stripLeadingToken(stripLeadingToken(title, loc), npcName);
        const itemTitle = `${loc} ${npcName} ${cleanAction || title}`.trim();
        const itemPayload =
          maxCount > 1
            ? { id: `t_${stamp}_${idx + 1}`, type, title: itemTitle, maxCount, npc: `${loc}/${npcName}`, content, note }
            : { id: `t_${stamp}_${idx + 1}`, type, title: itemTitle, npc: `${loc}/${npcName}`, content, note };
        if (iconSel && iconSel !== 'auto') itemPayload.iconKey = iconSel;
        if (accountShared) itemPayload.accountShared = true;
        if (hidden) itemPayload.hidden = true;
        state.tasks.push(itemPayload);
      });
      if (getTaskSortMode() !== 'custom' && typeof window.MabiSync.sortTasksByMode === 'function') {
        const sortTarget = getTaskSortMode() === 'uncompleted' ? 'type_region' : getTaskSortMode();
        state.tasks = window.MabiSync.sortTasksByMode(state.tasks, sortTarget);
      }
      saveState();
      resetTaskForm();
      renderTaskModalList();
      renderAll();
      showToast(`已自動拆分為 ${npcSegments.length} 項獨立單一 NPC 任務！`, 'emerald');
      return;
    }

    const payload = maxCount > 1
      ? { id: id || 't_' + Date.now(), type, title, maxCount, npc, content, note }
      : { id: id || 't_' + Date.now(), type, title, npc, content, note };
    if (iconSel && iconSel !== 'auto') {
      payload.iconKey = iconSel;
    }
    if (accountShared) payload.accountShared = true;
    if (hidden) payload.hidden = true;

    let shouldResort = false;
    if (id) {
      const idx = state.tasks.findIndex((x) => x.id === id);
      let prevWasShared = false;
      if (idx !== -1) {
        const prev = state.tasks[idx];
        prevWasShared = Boolean(prev.accountShared);
        if (prev.type !== payload.type || String(prev.npc || '') !== String(payload.npc || '')) {
          shouldResort = true;
        }
        state.tasks[idx] = payload;
      }
      if (prevWasShared !== accountShared) {
        migrateTaskCheckScope(id, accountShared, maxCount);
      }
      // Clamp any existing character / account counts if maxCount changed
      Object.keys(state.checks || {}).forEach((cid) => {
        if (!state.checks[cid] || state.checks[cid][id] === undefined) return;
        const cur = state.checks[cid][id];
        if (maxCount <= 1) {
          if (cur) state.checks[cid][id] = true;
          else delete state.checks[cid][id];
        } else if (cur === true) {
          state.checks[cid][id] = maxCount;
        } else if (typeof cur === 'number' && cur > maxCount) {
          state.checks[cid][id] = maxCount;
        }
      });
      showToast('已更新任務內容', 'emerald');
    } else {
      state.tasks.push(payload);
      shouldResort = true;
      showToast(`已新增任務「${title}」`, 'emerald');
    }
    if (shouldResort && getTaskSortMode() !== 'custom' && typeof window.MabiSync.sortTasksByMode === 'function') {
      const sortTarget = getTaskSortMode() === 'uncompleted' ? 'type_region' : getTaskSortMode();
      state.tasks = window.MabiSync.sortTasksByMode(state.tasks, sortTarget);
    }
    saveState();
    resetTaskForm();
    renderTaskModalList();
    renderAll();
  }

  function applyPermanentTaskSort(mode = 'type_region') {
    if (typeof window.MabiSync?.sortTasksByMode !== 'function') return;
    const allowed = VALID_TASK_SORT_MODES.has(mode) && mode !== 'custom' && mode !== 'uncompleted'
      ? mode
      : 'type_region';
    state.tasks.forEach((t) => {
      if (t && t.npc && typeof window.MabiSync.normalizeNpcLocationOrder === 'function') {
        t.npc = window.MabiSync.normalizeNpcLocationOrder(t.npc);
      }
    });
    state.tasks = window.MabiSync.sortTasksByMode(state.tasks, allowed);
    state.settings.taskSortMode = allowed;
    saveState();
    renderTaskModalList();
    renderAll();
    const labelMap = {
      type_region: '「每日 → 每週」與愛爾琳地區由北至南',
      region_asc: '愛爾琳地區由北至南（同城鎮每日＋每週集中）',
      region_desc: '愛爾琳地區由南至北（艾明馬夏 → 堤爾克那）',
      title_asc: '任務名稱',
    };
    showToast(`已依${labelMap[allowed] || '地區順序'}重新排序並儲存！`, 'emerald');
  }

  function sortAllTasksByRegion() {
    applyPermanentTaskSort('type_region');
  }

  function moveTask(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= state.tasks.length) return;
    const tmp = state.tasks[idx];
    state.tasks[idx] = state.tasks[target];
    state.tasks[target] = tmp;
    const switchedToCustom = state.settings.taskSortMode !== 'custom';
    state.settings.taskSortMode = 'custom';
    saveState();
    renderTaskModalList();
    renderAll();
    if (switchedToCustom) {
      showToast('已調整任務順序（排序模式已自動切為「自訂順序」）', 'sky');
    }
  }

  function confirmDeleteTask(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    openConfirmModal('刪除任務', `確定要刪除任務「${t.title}」嗎？`, () => {
      state.tasks = state.tasks.filter((x) => x.id !== taskId);
      Object.keys(state.checks || {}).forEach((cid) => {
        if (state.checks[cid]) delete state.checks[cid][taskId];
      });
      Object.keys(state.charIgnoredTasks || {}).forEach((cid) => {
        if (state.charIgnoredTasks[cid]) {
          delete state.charIgnoredTasks[cid][taskId];
          if (Object.keys(state.charIgnoredTasks[cid]).length === 0) {
            delete state.charIgnoredTasks[cid];
          }
        }
      });
      saveState();
      renderTaskModalList();
      renderAll();
      showToast(`已刪除任務「${t.title}」`, 'slate');
    });
  }

  function renderTaskModalList() {
    const todayDungeon = getTodayWeekdayDungeonInfo(state.settings);
    document.getElementById('taskModalList').innerHTML = state.tasks
      .map((t, idx) => {
        const max = getTaskMaxCount(t);
        const isDaily = t.type === 'daily';
        const isShared = isAccountSharedTask(t);
        const globallyHidden = Boolean(t.hidden);
        const noteTriggerHtml = renderTaskNoteTrigger(t);
        const ignoredCharNames = state.characters
          .filter((c) => isCharTaskIgnored(c.id, t.id))
          .map((c) => c.name);
        const badgeCls = isDaily ? 'px-badge px-tone-primary' : 'px-badge px-tone-gold';
        const sharedBadgeHtml = isShared
          ? `<span class="text-[10px] px-1.5 shrink-0 px-badge px-tone-info">全角共通</span>`
          : '';
        const taskIconHtml = DashData.renderTaskIcon
          ? DashData.renderTaskIcon(t, 'w-4 h-4')
          : '';
        const multiBadgeHtml = max > 1
          ? `<span class="text-[10px] px-1.5 shrink-0 font-mono px-badge px-tone-info">共 ${max} 次</span>`
          : '';
        const weekdayBadgeHtml = isWeekdayDungeonTask(t)
          ? `<span class="text-[10px] px-1.5 shrink-0 px-badge px-tone-teal">${escapeHtml(todayDungeon.fullLabel)}</span>`
          : '';
        const globalHiddenBadgeHtml = globallyHidden
          ? `<span class="text-[10px] px-1.5 shrink-0 px-badge px-tone-danger">全角已隱藏</span>`
          : '';
        const charIgnoredBadgeHtml =
          ignoredCharNames.length > 0
            ? `<button type="button" onclick="clearTaskCharIgnores('${t.id}')" class="text-[10px] px-1.5 shrink-0 px-badge px-tone-neutral hover:underline" title="已忽略角色：${escapeHtml(
                ignoredCharNames.join('、')
              )}（點擊一鍵恢復這些角色的顯示）">${ignoredCharNames.length}角忽略 ✕</button>`
            : '';
        return `
          <div class="p-2.5 px-slot flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-xs ${
            globallyHidden ? 'opacity-70' : ''
          }">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] px-1.5 shrink-0 ${badgeCls}">${isDaily ? '每日' : '每週'}</span>
                ${sharedBadgeHtml}
                ${taskIconHtml}
                <span class="font-bold truncate ${globallyHidden ? 'line-through text-ink-muted' : ''}">${escapeHtml(t.title)}</span>
                ${noteTriggerHtml}
                ${multiBadgeHtml}
                ${globalHiddenBadgeHtml}
                ${charIgnoredBadgeHtml}
                ${weekdayBadgeHtml}
              </div>
              ${t.npc ? `<div class="text-[11px] text-ink-muted truncate mt-0.5">${escapeHtml(t.npc)}</div>` : ''}
            </div>
            <div class="flex items-center gap-1 shrink-0 ml-auto">
              <button type="button" aria-label="上移任務" onclick="moveTask(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="px-btn px-btn-neutral px-2 py-1">↑</button>
              <button type="button" aria-label="下移任務" onclick="moveTask(${idx}, 1)" ${idx === state.tasks.length - 1 ? 'disabled' : ''} class="px-btn px-btn-neutral px-2 py-1">↓</button>
              <button type="button" aria-pressed="${isShared}" onclick="toggleTaskAccountShared('${t.id}')" class="px-btn ${
          isShared ? 'px-btn-info' : 'px-btn-neutral text-ink-sub'
        } px-2 py-1" title="${
          isShared
            ? '目前為全角色共通任務（點擊改回單角獨立計算）'
            : '點擊設為全角色共通任務（全帳號共用進度）'
        }">${isShared ? '共通' : '單角'}</button>
              <button type="button" aria-pressed="${globallyHidden}" onclick="toggleTaskGlobalHidden('${t.id}')" class="px-btn ${
          globallyHidden ? 'px-btn-gold-soft' : 'px-btn-neutral text-ink-sub'
        } px-2 py-1" title="${
          globallyHidden ? '恢復全角色顯示此任務' : '對所有角色隱藏此任務（不刪除設定）'
        }">${globallyHidden ? '↩ 顯示' : '全隱藏'}</button>
              <button type="button" onclick="loadTaskIntoForm('${t.id}')" class="px-btn px-btn-neutral px-2 py-1">編輯</button>
              <button type="button" onclick="confirmDeleteTask('${t.id}')" class="px-btn px-btn-danger-soft px-2 py-1">刪除</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openSettingsModal() {
    document.getElementById('settingWeeklyDay').value = String(state.settings.weeklyDay ?? 1);
    document.getElementById('settingResetHour').value = String(state.settings.resetHour ?? 6);
    document.getElementById('settingResetMinute').value = String(state.settings.resetMinute ?? 0);
    const dAt = state.lastReset.dailyAt
      ? new Date(state.lastReset.dailyAt).toLocaleString('zh-TW')
      : '尚未紀錄';
    const wAt = state.lastReset.weeklyAt
      ? new Date(state.lastReset.weeklyAt).toLocaleString('zh-TW')
      : '尚未紀錄';
    document.getElementById('lastResetInfo').innerHTML = `上次每日重置：${dAt}<br />上次每週重置：${wAt}`;
    openModal('settingsModal');
  }

  function saveResetSettings() {
    state.settings.weeklyDay = Number(document.getElementById('settingWeeklyDay').value);
    state.settings.resetHour = Number(document.getElementById('settingResetHour').value);
    state.settings.resetMinute = Number(document.getElementById('settingResetMinute').value);
    const now = new Date();
    state.lastReset.dailyKey = getCurrentResetPeriodKey('daily', state.settings, now);
    state.lastReset.weeklyKey = getCurrentResetPeriodKey('weekly', state.settings, now);
    saveState();
    updateCountdowns();
    closeModal('settingsModal');
    showToast('已更新系統重置時間！', 'emerald');
  }

  function manualTestReset(type) {
    const label = type === 'daily' ? '每日' : '每週';
    openConfirmModal(`手動測試${label}重置`, `確定要立即清空全角色的「${label}」勾選狀態嗎？`, () => {
      clearChecksByType(type);
      const now = new Date();
      if (type === 'daily') state.lastReset.dailyAt = now.toISOString();
      else state.lastReset.weeklyAt = now.toISOString();
      saveState();
      renderAll();
      closeModal('settingsModal');
      showToast(`已執行手動${label}重置！`, 'amber');
    });
  }

  function openTransferModal(itemId, defaultSourceKey = 'shared') {
    const item = state.items.find((x) => x.id === itemId);
    if (!item) return;
    document.getElementById('transferItemId').value = item.id;
    document.getElementById('transferItemIcon').innerHTML = renderItemGraphic(item, 'w-10 h-10');
    document.getElementById('transferItemName').textContent = item.name;
    document.getElementById('transferItemCat').textContent = item.category || '其他';
    document.getElementById('transferBoundBadge').classList.toggle('hidden', !item.bound);
    document.getElementById('transferBoundWarning').classList.toggle('hidden', !item.bound);

    const locations = [
      { key: 'shared', label: '公用保管箱' },
      ...state.characters.map((c) => ({ key: c.id, label: `${c.name} (${c.tag})` })),
    ];
    const srcSel = document.getElementById('transferSourceSelect');
    const tgtSel = document.getElementById('transferTargetSelect');
    srcSel.innerHTML = locations
      .map((loc) => `<option value="${loc.key}">${escapeHtml(loc.label)}</option>`)
      .join('');
    tgtSel.innerHTML = locations
      .map((loc) => `<option value="${loc.key}">${escapeHtml(loc.label)}</option>`)
      .join('');

    srcSel.value = defaultSourceKey;
    const defaultTarget = defaultSourceKey === 'shared' ? state.selectedCharId : 'shared';
    tgtSel.value =
      defaultTarget === defaultSourceKey
        ? locations.find((l) => l.key !== defaultSourceKey)?.key || defaultSourceKey
        : defaultTarget;
    document.getElementById('transferAmountInput').value = 1;
    updateTransferAvailable();
    openModal('transferModal');
  }

  function updateTransferAvailable() {
    const itemId = document.getElementById('transferItemId').value;
    const srcKey = document.getElementById('transferSourceSelect').value;
    document.getElementById('transferAvailableCount').textContent = getItemCount(srcKey, itemId);
  }

  function setTransferAll() {
    const itemId = document.getElementById('transferItemId').value;
    const srcKey = document.getElementById('transferSourceSelect').value;
    document.getElementById('transferAmountInput').value = Math.max(1, getItemCount(srcKey, itemId));
  }

  function executeTransfer() {
    const itemId = document.getElementById('transferItemId').value;
    const srcKey = document.getElementById('transferSourceSelect').value;
    const tgtKey = document.getElementById('transferTargetSelect').value;
    const amount = Math.floor(Number(document.getElementById('transferAmountInput').value) || 0);

    if (srcKey === tgtKey) return showToast('來源與目標位置不能相同', 'rose');
    if (amount <= 0) return showToast('請輸入大於 0 的轉移數量', 'rose');
    const avail = getItemCount(srcKey, itemId);
    if (amount > avail) return showToast(`來源可用數量不足（僅剩 ${avail}）`, 'rose');

    const item = state.items.find((x) => x.id === itemId);
    setItemCount(srcKey, itemId, avail - amount);
    setItemCount(tgtKey, itemId, getItemCount(tgtKey, itemId) + amount);
    closeModal('transferModal');
    showToast(`已轉移 ${item ? item.name : '物品'} ×${amount}`, 'emerald');
  }

  function openItemModal() {
    resetItemForm();
    const s = document.getElementById('itemModalSearch');
    if (s) s.value = '';
    renderItemModalList();
    openModal('itemModal');
  }

  function resetItemForm() {
    document.getElementById('editItemId').value = '';
    document.getElementById('itemIconInput').value = '';
    document.getElementById('itemNameInput').value = '';
    document.getElementById('itemCatInput').value = '金屬與礦石';
    document.getElementById('itemLowStockInput').value = '0';
    document.getElementById('itemBoundInput').checked = false;
    document.getElementById('itemFormModeLabel').textContent = '新增自訂物品';
    document.getElementById('btnCancelItemEdit').classList.add('hidden');
  }

  function syncOfficialItems() {
    const existingIds = new Set(state.items.map((x) => x.id));
    const existingNames = new Set(state.items.map((x) => x.name));
    let added = 0;
    DEFAULT_ITEMS.forEach((def) => {
      if (!existingIds.has(def.id) && !existingNames.has(def.name)) {
        state.items.push(window.MabiSync.deepClone(def));
        added++;
      }
    });
    saveState();
    renderItemModalList();
    renderInventoryView();
    showToast(
      added > 0 ? `已補齊 ${added} 項官方實際材料！` : '清單已包含所有官方材料！',
      added > 0 ? 'emerald' : 'slate'
    );
  }

  function loadItemIntoForm(itemId) {
    const item = state.items.find((x) => x.id === itemId);
    if (!item) return;
    document.getElementById('editItemId').value = item.id;
    document.getElementById('itemIconInput').value = item.icon || '';
    document.getElementById('itemNameInput').value = item.name;
    document.getElementById('itemCatInput').value = item.category || '其他';
    document.getElementById('itemLowStockInput').value = item.lowStockAlert || 0;
    document.getElementById('itemBoundInput').checked = Boolean(item.bound);
    document.getElementById('itemFormModeLabel').textContent = `編輯物品：${item.name}`;
    document.getElementById('btnCancelItemEdit').classList.remove('hidden');
  }

  function saveItemForm() {
    const id = document.getElementById('editItemId').value;
    const icon = document.getElementById('itemIconInput').value.trim();
    const name = document.getElementById('itemNameInput').value.trim();
    const category = document.getElementById('itemCatInput').value;
    const lowStockAlert = Math.max(
      0,
      Math.floor(Number(document.getElementById('itemLowStockInput').value) || 0)
    );
    const bound = document.getElementById('itemBoundInput').checked;
    if (!name) return showToast('請輸入物品名稱', 'rose');

    if (id) {
      const idx = state.items.findIndex((x) => x.id === id);
      if (idx !== -1) state.items[idx] = { id, icon, name, category, lowStockAlert, bound };
      showToast('已更新物品設定', 'emerald');
    } else {
      state.items.push({ id: 'item_' + Date.now(), icon, name, category, lowStockAlert, bound });
      showToast(`已新增物品「${name}」`, 'emerald');
    }
    saveState();
    resetItemForm();
    renderItemModalList();
    renderInventoryView();
  }

  function confirmDeleteItem(itemId) {
    const item = state.items.find((x) => x.id === itemId);
    if (!item) return;
    openConfirmModal('刪除物品', `確定要刪除「${item.name}」及全部庫存紀錄嗎？`, () => {
      state.items = state.items.filter((x) => x.id !== itemId);
      if (state.inventory.shared) delete state.inventory.shared[itemId];
      Object.keys(state.inventory.chars || {}).forEach((cid) => {
        if (state.inventory.chars[cid]) delete state.inventory.chars[cid][itemId];
      });
      saveState();
      renderItemModalList();
      renderInventoryView();
      showToast(`已刪除物品「${item.name}」`, 'slate');
    });
  }

  function renderItemModalList() {
    const kw = (document.getElementById('itemModalSearch')?.value || '').trim().toLowerCase();
    const list = state.items.filter(
      (item) =>
        !kw ||
        item.name.toLowerCase().includes(kw) ||
        (item.category || '').toLowerCase().includes(kw)
    );
    document.getElementById('itemModalList').innerHTML =
      list.length === 0
        ? `<div class="text-center py-6 text-xs text-ink-muted">找不到符合的物品</div>`
        : list
            .map(
              (item) => `
          <div class="flex items-center justify-between gap-2 p-2 px-slot text-xs">
            <div class="flex items-center gap-2 min-w-0">
              ${renderItemGraphic(item, 'w-6 h-6')}
              <div class="min-w-0">
                <div class="font-bold truncate">${escapeHtml(item.name)} ${item.bound ? '<span class="text-[10px] px-1 px-badge px-tone-danger">綁定</span>' : ''}</div>
                <div class="text-[10px] text-ink-muted">${escapeHtml(item.category)}・警戒值 ${item.lowStockAlert || 0}</div>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" onclick="loadItemIntoForm('${item.id}')" class="px-btn px-btn-neutral px-2 py-1">編輯</button>
              <button type="button" onclick="confirmDeleteItem('${item.id}')" class="px-btn px-btn-danger-soft px-2 py-1">刪除</button>
            </div>
          </div>
        `
            )
            .join('');
  }

  // ===========================================================================
  // 7. Master Render & Boot
  // ===========================================================================
  function renderAll() {
    if (!state) return;
    if (activeNoteTriggerEl) hideTaskNotePopover();
    if (activeMainTab === 'single') renderSingleView();
    else if (activeMainTab === 'matrix') renderMatrixView();
    else if (activeMainTab === 'inventory') renderInventoryView();
  }

  function applyHashTab() {
    const h = (window.location.hash || '').replace(/^#/, '');
    if (h === 'single' || h === 'matrix' || h === 'inventory') {
      switchMainTab(h, false);
      return true;
    }
    return false;
  }

  function bootApp() {
    bindTaskNotePopoverEvents();
    const hourSel = document.getElementById('settingResetHour');
    const minSel = document.getElementById('settingResetMinute');
    const pad = (n) => String(n).padStart(2, '0');
    if (hourSel) {
      hourSel.innerHTML = Array.from({ length: 24 }, (_, i) => `<option value="${i}">${pad(i)} 時</option>`).join('');
    }
    if (minSel) {
      minSel.innerHTML = Array.from({ length: 60 }, (_, i) => `<option value="${i}">${pad(i)} 分</option>`).join('');
    }

    state = window.MabiSync.init({
      normalizeState: ensureDashboardState,
      onStateChange: (nextState) => {
        state = nextState;
        lastRenderedAbyssScheduleKey = '';
        renderAll();
        updateCountdowns();
      },
      onSyncStatusChange: () => {
        if (state && !window.MabiSync?.isCloudSyncPending?.()) {
          updateCountdowns();
        }
      },
    });

    if (!applyHashTab()) {
      switchMainTab('single', false);
    }
    window.addEventListener('hashchange', applyHashTab);

    updateCountdowns();
    if (countdownTimerId) clearInterval(countdownTimerId);
    countdownTimerId = setInterval(updateCountdowns, 1000);
  }

  // ===========================================================================
  // 8. Abyss Black Hole (紫洞 36h15m) Schedule Modal & 1-Click Calibration
  // ===========================================================================
  function syncAbyssAnchorFormInputs(targetMs = null) {
    const info = computeAbyssHoleState();
    const baseMs = targetMs !== null ? targetMs : info.startMs;
    const tz = getAbyssDisplayTzInfo();
    const tzSel = document.getElementById('abyssAnchorTzInput');
    const chosenCode = tzSel && tzSel.value ? tzSel.value : tz.inputCode;
    const ianaForInput =
      chosenCode === 'JST' ? 'Asia/Tokyo' : chosenCode === 'TST' ? 'Asia/Taipei' : undefined;
    const parts = extractTzDateParts(baseMs, ianaForInput);
    const dateEl = document.getElementById('abyssAnchorDateInput');
    const timeEl = document.getElementById('abyssAnchorTimeInput');
    if (dateEl) dateEl.value = `${parts.year}-${parts.month}-${parts.day}`;
    if (timeEl) timeEl.value = `${parts.hour}:${parts.minute}`;
    if (tzSel) tzSel.value = chosenCode;

    const anchorTextEl = document.getElementById('abyssAnchorInfoText');
    if (anchorTextEl) {
      const anchorMs = getAbyssAnchorMs();
      anchorTextEl.textContent = `目前基準：${formatAbyssPoint(anchorMs, 'Asia/Tokyo', 'JST')}`;
    }
  }

  function classifyAbyssSlotTag(hourNum) {
    if (hourNum >= 1 && hourNum < 7) {
      return { label: '凌晨場', cls: 'px-tone-neutral' };
    }
    if (hourNum >= 18 || hourNum === 0) {
      return { label: '晚間黃金場', cls: 'px-tone-gold' };
    }
    return { label: '白天／下午場', cls: 'px-tone-info' };
  }

  function renderAbyssHoleScheduleList(info = computeAbyssHoleState()) {
    const listEl = document.getElementById('abyssScheduleList');
    if (!listEl) return;
    const tz = getAbyssDisplayTzInfo();
    lastRenderedAbyssScheduleKey = `${info.anchorMs}_${info.startMs}_${info.status}_${tz.pref}`;

    const anchorTextEl = document.getElementById('abyssAnchorInfoText');
    if (anchorTextEl) {
      anchorTextEl.textContent = `目前基準：${formatAbyssPoint(info.anchorMs, 'Asia/Tokyo', 'JST')}`;
    }

    const rounds = Array.from({ length: 8 }, (_, idx) => {
      const sMs = info.startMs + idx * ABYSS_HOLE_CYCLE_MS;
      const eMs = sMs + ABYSS_HOLE_OPEN_MS;
      return { idx, sMs, eMs };
    });

    listEl.innerHTML = rounds
      .map(({ idx, sMs, eMs }) => {
        const isFirst = idx === 0;
        const isOpenNow = isFirst && info.status === 'open';
        const isNoticeNow = isFirst && info.status === 'notice';
        const dispParts = extractTzDateParts(sMs, tz.iana);
        const slotTag = classifyAbyssSlotTag(dispParts.hourNum);

        const jstStr = formatAbyssWindow(sMs, eMs, 'Asia/Tokyo', 'JST');
        const tstStr = formatAbyssWindow(sMs, eMs, 'Asia/Taipei', 'TST');
        const primaryIsTst = tz.tag === 'TST';
        const primaryStr = primaryIsTst ? tstStr : tz.tag === 'JST' ? jstStr : formatAbyssWindow(sMs, eMs, tz.iana, tz.tag);
        const secondaryStr =
          tz.tag === 'TST'
            ? jstStr
            : tz.tag === 'JST'
            ? tstStr
            : `${jstStr} ｜ ${tstStr}`;

        const stateBadgeHtml = isOpenNow
          ? `<span class="px-1.5 py-0.5 text-[10px] font-extrabold px-badge px-tone-danger">現正開放</span>`
          : isNoticeNow
          ? `<span class="px-1.5 py-0.5 text-[10px] font-extrabold px-badge px-tone-gold">預告中</span>`
          : isFirst
          ? `<span class="px-1.5 py-0.5 text-[10px] font-extrabold px-badge px-tone-primary">▶ 下一場</span>`
          : `<span class="px-1.5 py-0.5 text-[10px] font-mono px-badge px-tone-neutral">#${idx + 1}</span>`;

        return `
          <div class="p-2.5 ${
            isFirst ? 'px-card px-card-active' : 'px-slot'
          } flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              ${stateBadgeHtml}
              <span class="font-mono text-xs sm:text-sm font-extrabold text-ink">${escapeHtml(primaryStr)}</span>
              <span class="text-[11px] font-mono text-ink-muted">（${escapeHtml(secondaryStr)}）</span>
            </div>
            <span class="px-1.5 py-0.5 text-[10px] font-bold px-badge ${slotTag.cls} shrink-0">${slotTag.label}</span>
          </div>
        `;
      })
      .join('');
  }

  function openAbyssHoleModal() {
    const titleIconsEl = document.getElementById('abyssModalTitleIcons');
    if (titleIconsEl && !titleIconsEl.innerHTML && DashData.renderTaskIcon) {
      titleIconsEl.innerHTML =
        DashData.renderTaskIcon('blackhole', 'w-4 h-4') +
        DashData.renderTaskIcon('abyss', 'w-4 h-4');
    }
    const dispSel = document.getElementById('abyssDisplayTzSelect');
    if (dispSel) {
      dispSel.value = state?.settings?.abyssHoleTz || 'auto';
    }
    const tz = getAbyssDisplayTzInfo();
    const anchorTzSel = document.getElementById('abyssAnchorTzInput');
    if (anchorTzSel) {
      anchorTzSel.value = tz.inputCode;
    }
    const info = computeAbyssHoleState();
    syncAbyssAnchorFormInputs(info.startMs);
    renderAbyssHoleScheduleList(info);
    openModal('abyssHoleModal');
    updateAbyssHoleTracker(new Date());
  }

  function setAbyssHoleDisplayTz(val) {
    const allowed = val === 'Asia/Tokyo' || val === 'Asia/Taipei' ? val : 'auto';
    state.settings.abyssHoleTz = allowed;
    saveState();
    const tz = getAbyssDisplayTzInfo();
    const anchorTzSel = document.getElementById('abyssAnchorTzInput');
    if (anchorTzSel) anchorTzSel.value = tz.inputCode;
    const info = computeAbyssHoleState();
    syncAbyssAnchorFormInputs(info.startMs);
    lastRenderedAbyssScheduleKey = '';
    updateAbyssHoleTracker(new Date());
  }

  function applyAbyssHoleAnchorMs(newAnchorMs, toastMsg) {
    if (!Number.isFinite(newAnchorMs)) {
      showToast('時間格式無效，請確認日期與時間', 'rose');
      return;
    }
    state.settings.abyssHoleAnchorIso = new Date(newAnchorMs).toISOString();
    saveState();
    lastRenderedAbyssScheduleKey = '';
    const info = computeAbyssHoleState();
    syncAbyssAnchorFormInputs(info.startMs);
    renderAbyssHoleScheduleList(info);
    updateAbyssHoleTracker(new Date());
    if (toastMsg) showToast(toastMsg, 'emerald');
  }

  function calibrateAbyssHoleNow(mode) {
    const nowMinMs = Math.floor(Date.now() / 60000) * 60000;
    if (mode === 'closed') {
      applyAbyssHoleAnchorMs(
        nowMinMs - ABYSS_HOLE_OPEN_MS,
        '已校正：設剛剛關門（下一場將於 36 小時後開啟）！'
      );
    } else {
      applyAbyssHoleAnchorMs(
        nowMinMs,
        '已校正：設此刻為紫洞開啟起點（開放 15 分鐘）！'
      );
    }
  }

  function saveCustomAbyssHoleAnchor() {
    const dateStr = (document.getElementById('abyssAnchorDateInput')?.value || '').trim();
    const timeStr = (document.getElementById('abyssAnchorTimeInput')?.value || '').trim();
    const tzCode = document.getElementById('abyssAnchorTzInput')?.value || 'JST';
    if (!dateStr || !timeStr) {
      showToast('請選擇開洞日期與時間', 'rose');
      return;
    }
    let ms = NaN;
    if (tzCode === 'JST') {
      ms = Date.parse(`${dateStr}T${timeStr}:00+09:00`);
    } else if (tzCode === 'TST') {
      ms = Date.parse(`${dateStr}T${timeStr}:00+08:00`);
    } else {
      ms = new Date(`${dateStr}T${timeStr}:00`).getTime();
    }
    if (!Number.isFinite(ms)) {
      showToast('無法解析輸入的日期與時間', 'rose');
      return;
    }
    const label = formatAbyssPoint(ms, tzCode === 'TST' ? 'Asia/Taipei' : 'Asia/Tokyo', tzCode === 'TST' ? 'TST' : 'JST');
    applyAbyssHoleAnchorMs(ms, `✓ 已套用紫洞新基準（${label}），時程已自動更新！`);
  }

  function nudgeAbyssHoleAnchor(deltaMinutes) {
    const curMs = getAbyssAnchorMs();
    const nextMs = curMs + Number(deltaMinutes || 0) * 60000;
    const sign = deltaMinutes > 0 ? `+${deltaMinutes}` : `${deltaMinutes}`;
    applyAbyssHoleAnchorMs(nextMs, `已微調紫洞基準 ${sign} 分鐘`);
  }

  function resetAbyssHoleDefaultAnchor() {
    const defMs = Date.parse(ABYSS_HOLE_DEFAULT_ANCHOR_ISO);
    applyAbyssHoleAnchorMs(defMs, '↺ 已恢復預設基準（2026/12/16 15:35 JST）');
  }

  function copyAbyssHoleSchedule() {
    const info = computeAbyssHoleState();
    const lines = ['【瑪奇Mobile 通往深淵的黑色坑洞（紫洞）近期預估時程】'];
    for (let i = 0; i < 6; i++) {
      const sMs = info.startMs + i * ABYSS_HOLE_CYCLE_MS;
      const eMs = sMs + ABYSS_HOLE_OPEN_MS;
      const jst = formatAbyssWindow(sMs, eMs, 'Asia/Tokyo', 'JST');
      const tst = formatAbyssWindow(sMs, eMs, 'Asia/Taipei', 'TST');
      lines.push(`${i + 1}. ${jst} ｜ ${tst}`);
    }
    lines.push('※ 每次開放 15 分鐘（壓秒進場不踢人，不扣黑洞次數；若遇伺服器維護請重新校正）');
    const text = lines.join('\n');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('已複製近期 6 場紫洞時程（可直接貼至公會／Discord）！', 'emerald'),
        () => showToast('複製失敗，請手動選取複製', 'rose')
      );
    } else {
      showToast('瀏覽器不支援自動複製', 'amber');
    }
  }

  function openOcrScannerForActiveInv() {
    const target = invSubView === 'grid' ? invGridTarget : 'shared';
    window.MabiInventoryScanner?.openScannerModal?.(target || 'shared');
  }

  function openOcrScannerForChar() {
    window.MabiInventoryScanner?.openScannerModal?.(state?.selectedCharId || 'c_main');
  }

  const DashboardApp = {
    switchMainTab,
    selectCharacter,
    setTaskTypeFilter,
    setTaskRegionFilter,
    setTaskSortMode,
    getTaskRegion,
    getTaskSortMode,
    toggleHideCompleted,
    checkRegionForSelectedChar,
    checkAllForSelectedChar,
    toggleCheck,
    getTaskMaxCount,
    getTaskCount,
    setTaskCount,
    adjustTaskCount,
    isAccountSharedTask,
    isTaskGloballyHidden,
    isCharTaskIgnored,
    isTaskActiveForChar,
    toggleShowIgnoredTasks,
    toggleCharTaskIgnore,
    toggleTaskGlobalHidden,
    toggleTaskAccountShared,
    clearTaskCharIgnores,
    handleTaskRowClick,
    showTaskNotePopover,
    hideTaskNotePopover,
    toggleTaskNotePopover,
    openCharModal,
    addCharacter,
    updateCharacter,
    moveCharacter,
    confirmDeleteCharacter,
    openTaskModal,
    openTaskModalAndEdit,
    resetTaskForm,
    loadTaskIntoForm,
    saveTaskForm,
    updateTaskFormIconPreview,
    applyPermanentTaskSort,
    sortAllTasksByRegion,
    moveTask,
    confirmDeleteTask,
    openSettingsModal,
    saveResetSettings,
    manualTestReset,
    openAbyssHoleModal,
    setAbyssHoleDisplayTz,
    calibrateAbyssHoleNow,
    saveCustomAbyssHoleAnchor,
    nudgeAbyssHoleAnchor,
    resetAbyssHoleDefaultAnchor,
    copyAbyssHoleSchedule,
    setInvSubView,
    setInvCategory,
    setInvSearch,
    toggleInvNonZeroOnly,
    setInvGridTarget,
    setItemCount,
    adjustItemCount,
    renderInventoryView,
    openOcrScannerForActiveInv,
    openOcrScannerForChar,
    openTransferModal,
    updateTransferAvailable,
    setTransferAll,
    executeTransfer,
    openItemModal,
    resetItemForm,
    syncOfficialItems,
    loadItemIntoForm,
    saveItemForm,
    confirmDeleteItem,
    renderItemModalList,
    getTodayWeekdayDungeonInfo,
  };

  window.DashboardApp = DashboardApp;
  Object.assign(window, DashboardApp);

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', bootApp);
  } else {
    bootApp();
  }
})();

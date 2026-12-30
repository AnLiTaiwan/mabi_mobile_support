/**
 * Mabinogi Mobile 21-Class Rune Build Calculator Controller (js/runes-app.js)
 * Depends on: js/runes-data.js (window.MabiRunesData) & js/sync.js (window.MabiSync)
 */
(function () {
  'use strict';

  const Data = window.MabiRunesData;
  const Sync = window.MabiSync;

  // UI View State
  let activeSubTab = 'builder'; // 'builder' | 'presets' | 'top3' | 'codex'
  let seasonFilter = 'S1';      // 'ALL' | 'S0' | 'S1' | 'S2'
  let pickerCrossSeason = false;
  let currentPickSlotKey = null;
  let activeArchetypeFilter = 'all'; // For class switcher modal/drawer or codex
  let codexClassFilter = 'current';  // 'current' | 'all' | classId
  let presetShowAllSeasons = false;
  let presetSortMode = 'default';    // 'default' | 'owned' | 'mult'
  let top3IncludeCrossSeason = true; // Default ON: allow S0 carryovers (e.g. 絢爛, 狂戰士面甲) in S1 Top 3
  let ownedViewFilter = 'all';       // 'all' | 'owned' | 'unowned' | 'pinned'
  let ownedSeasonFilter = 'ALL';     // 'ALL' | 'S0_S1' | 'S0' | 'S1' | 'S2' (default ALL: cross-season!)
  let ownedSlotFilter = 'all';       // 'all' | 'weapon' | 'emblem' | 'armor' | 'accessory'
  let ownedRarityFilter = 'all';     // 'all' | 'mythic' | 'legendary' | 'unique'
  let ownedTagFilter = 'all';        // 'all' | '覺醒系' | '缺陷永恆' | '團本' | '侵蝕夜祝' | '追擊連擊'
  const top3CacheByChar = {};        // In-memory per-character Top 3 result cache

  // ===========================================================================
  // 1. State Normalization & Character Loadout Helpers
  // ===========================================================================
  function normalizeRunesState(st) {
    const validRuneIds = new Set(Data.OFFICIAL_RUNES.map((r) => r.id));
    const validClassIds = new Set(Data.CLASSES.map((c) => c.id));

    if (!st.charClassRunes || typeof st.charClassRunes !== 'object') {
      st.charClassRunes = {};
    }
    if (!st.charRuneParams || typeof st.charRuneParams !== 'object') {
      st.charRuneParams = {};
    }
    if (!st.charOwnedRunes || typeof st.charOwnedRunes !== 'object') {
      st.charOwnedRunes = {};
    }
    if (!st.charPinnedRunes || typeof st.charPinnedRunes !== 'object') {
      st.charPinnedRunes = {};
    }

    // Ensure every character has a valid classId & initialized owned/pinned arrays
    st.characters.forEach((c) => {
      if (!c.classId || !validClassIds.has(c.classId)) {
        c.classId = 'warrior';
      }
      if (!Array.isArray(st.charOwnedRunes[c.id])) {
        st.charOwnedRunes[c.id] = [];
      }
      if (!Array.isArray(st.charPinnedRunes[c.id])) {
        st.charPinnedRunes[c.id] = [];
      }
    });

    // Clean stale/invalid rune IDs in charRunes & charClassRunes
    Object.keys(st.charRunes || {}).forEach((cid) => {
      const map = st.charRunes[cid] || {};
      Object.keys(map).forEach((sk) => {
        if (!validRuneIds.has(map[sk])) delete map[sk];
      });
    });

    Object.keys(st.charClassRunes || {}).forEach((cid) => {
      const byCls = st.charClassRunes[cid] || {};
      Object.keys(byCls).forEach((clsId) => {
        const map = byCls[clsId] || {};
        Object.keys(map).forEach((sk) => {
          if (!validRuneIds.has(map[sk])) delete map[sk];
        });
      });
    });

    // Seamless one-time migration from legacy global ownedRunes -> active character's charOwnedRunes
    if (Array.isArray(st.ownedRunes) && st.ownedRunes.length > 0 && !st.charOwnedMigrated) {
      const targetCid = st.selectedCharId || st.characters[0]?.id;
      if (targetCid) {
        const mergedSet = new Set([
          ...(st.charOwnedRunes[targetCid] || []),
          ...st.ownedRunes.filter((id) => validRuneIds.has(id)),
        ]);
        st.charOwnedRunes[targetCid] = Array.from(mergedSet);
      }
      st.ownedRunes = [];
      st.charOwnedMigrated = true;
    } else if (!Array.isArray(st.ownedRunes)) {
      st.ownedRunes = [];
    }

    // Sanitize per-character owned & pinned runes (pinned must always be a subset of owned)
    Object.keys(st.charOwnedRunes).forEach((cid) => {
      const arr = Array.isArray(st.charOwnedRunes[cid]) ? st.charOwnedRunes[cid] : [];
      const cleanOwned = Array.from(new Set(arr.filter((id) => validRuneIds.has(id))));
      st.charOwnedRunes[cid] = cleanOwned;
      const ownedLookup = new Set(cleanOwned);
      const pinArr = Array.isArray(st.charPinnedRunes[cid]) ? st.charPinnedRunes[cid] : [];
      st.charPinnedRunes[cid] = Array.from(
        new Set(pinArr.filter((id) => validRuneIds.has(id) && ownedLookup.has(id)))
      );
    });

    return st;
  }

  function getCharOwnedSet(charId) {
    const st = getState();
    const cid = charId || getActiveChar()?.id;
    return new Set(st?.charOwnedRunes?.[cid] || []);
  }

  function setCharOwnedSet(charId, set) {
    const st = getState();
    if (!st.charOwnedRunes) st.charOwnedRunes = {};
    if (!st.charPinnedRunes) st.charPinnedRunes = {};
    const clean = Array.from(set);
    st.charOwnedRunes[charId] = clean;
    const lookup = new Set(clean);
    if (Array.isArray(st.charPinnedRunes[charId])) {
      st.charPinnedRunes[charId] = st.charPinnedRunes[charId].filter((id) => lookup.has(id));
    }
    delete top3CacheByChar[charId];
  }

  function getCharPinnedSet(charId) {
    const st = getState();
    const cid = charId || getActiveChar()?.id;
    return new Set(st?.charPinnedRunes?.[cid] || []);
  }

  function setCharPinnedSet(charId, set) {
    const st = getState();
    if (!st.charPinnedRunes) st.charPinnedRunes = {};
    st.charPinnedRunes[charId] = Array.from(set);
    delete top3CacheByChar[charId];
  }

  function getState() {
    return Sync.getState();
  }

  function getActiveChar() {
    const st = getState();
    return st.characters.find((c) => c.id === st.selectedCharId) || st.characters[0];
  }

  function getActiveClass() {
    const char = getActiveChar();
    return Data.findClassById(char?.classId || 'fighter');
  }

  const DEFAULT_CHAR_ATK_FLAT = 3000;

  function getCharParams(charId) {
    const st = getState();
    const char = st.characters.find((c) => c.id === charId) || getActiveChar();
    const cls = Data.findClassById(char?.classId || 'fighter');
    const baseGlobal = st.runeParams || { baseCritRate: 28, baseCritDmg: 190, combatMode: 'party' };
    // Auto-migrate untouched legacy {25, 150} baseline to verified CritStat=2000 {25, 180}
    if (baseGlobal.baseCritRate === 25 && baseGlobal.baseCritDmg === 150 && !baseGlobal.formulaMigrated) {
      baseGlobal.baseCritDmg = 180;
      baseGlobal.formulaMigrated = true;
    }
    const saved = st.charRuneParams?.[charId] || {};
    const rawCD = Number(saved.baseCritDmg ?? baseGlobal.baseCritDmg ?? 190);
    return {
      baseCritRate: Number(saved.baseCritRate ?? baseGlobal.baseCritRate ?? 28),
      baseCritDmg: rawCD === 150 && !saved.formulaMigrated ? 180 : rawCD,
      combatMode: saved.combatMode || baseGlobal.combatMode || 'party', // 'party' (+20% 隊友給傷) | 'solo'
      multiWeight: Number(saved.multiWeight ?? cls.defaultWeights.multi ?? 1.0),
      burstWeight: Number(saved.burstWeight ?? cls.defaultWeights.burst ?? 1.0),
      fightDuration: Math.max(10, Number(saved.fightDuration ?? baseGlobal.fightDuration ?? 180) || 180),
      // 角色攻擊力（扣除武器符文主屬性後的固定攻擊力），用於武器符文 6★/原型/8★ 主屬性差的稀釋計算
      charAtkFlat: Math.max(0, Number(saved.charAtkFlat ?? baseGlobal.charAtkFlat ?? DEFAULT_CHAR_ATK_FLAT) || 0),
      runeEnhance: Math.max(
        0,
        Math.min(Data.RUNE_MAX_ENHANCE || 20, Math.round(Number(saved.runeEnhance ?? baseGlobal.runeEnhance ?? 0) || 0))
      ),
      protoRunes: { ...(saved.protoRunes || {}) },
    };
  }

  function getRuneBaseStatFor(rune, params) {
    if (!rune || typeof Data.getRuneBaseStat !== 'function') return null;
    return Data.getRuneBaseStat(rune, {
      proto: Boolean(params?.protoRunes?.[rune.id]),
      level: params?.runeEnhance || 0,
    });
  }

  function getCharSlots(charId) {
    const st = getState();
    if (!st.charRunes[charId]) st.charRunes[charId] = {};
    return st.charRunes[charId];
  }

  function saveCurrentCharSlotsSnapshot(charId, classId, slotMap) {
    const st = getState();
    if (!st.charClassRunes) st.charClassRunes = {};
    if (!st.charClassRunes[charId]) st.charClassRunes[charId] = {};
    st.charClassRunes[charId][classId] = { ...slotMap };
  }

  // ===========================================================================
  // 1b. 戰鬥時長 × 動態層數模型
  //   - 「疊層」(雙子星：每次觸發多疊 1 層) 與「計數」(翡翠森林：每次多計 1 次) 分開處理、互不影響
  //   - 緩慢疊層（西沉之月／天體排列／天穹熔爐／黑暗預兆／堅固+／燃燒之心／蒼翠巨木）依戰鬥時長取時間平均
  //   - 會被重置的層數連動職業參數（連擊／強擊比例、組隊與否、元素與持續傷害來源、熟練）
  // ===========================================================================
  const FIGHT_DURATION_PRESETS = [
    { sec: 60, label: '速刷 60 秒' },
    { sec: 180, label: '團本 180 秒' },
    { sec: 600, label: '長線 600 秒' },
  ];
  const DEFAULT_FIGHT_SEC = 180;
  const BASE_ULT_INTERVAL_SEC = 45; // 估計：無絕招量條加成時約 45 秒一次絕招
  const SKILL_CASTS_PER_SEC = 0.4; // 估計：約 2.5 秒施放一次技能
  const MULTI_HITS_PER_SKILL = 4; // 估計：連擊技能平均 4 段命中
  const BOSS_FIRST_BREAK_SEC = 55;    // 估計：開戰削減破防條至首次無防備（Break）約 55 秒
  const BOSS_BREAK_INTERVAL_SEC = 120; // 估計：Boss 破防間隔約 120 秒（木樁／無破防王則為 0 次）
  const FAMILY_LABELS = {
    warrior: '戰士系',
    archer: '弓手系',
    mage: '魔法師系',
    healer: '治癒師系',
    bard: '吟遊詩人系',
    thief: '盜賊系',
  };

  function getClassTraits(classId) {
    const cls = Data.findClassById(classId);
    return (
      cls?.traits ||
      Data.CLASS_SKILL_TRAITS?.[classId] || {
        family: 'warrior',
        mastery: 'dps',
        hasTaunt: false,
        canHealAlly: false,
        range: 'melee',
        moveSkillFreq: 'mid',
        chargeCastShare: 0.35,
        breakSkillShare: 0.2,
        counterRate: 'low',
        auxSkillRate: 'mid',
        lowResourceUptime: 0.4,
        innateStatuses: [],
      }
    );
  }

  // Unified status/DoT trigger detector shared by calcBuildStatsCore, picker, and Top 3 optimizer
  function detectStatusTriggers(idSet, runeList, classId, traits) {
    const tr = traits || getClassTraits(classId);
    const innate = new Set(tr.innateStatuses || []);
    const hasCounter = tr.counterRate !== 'none';
    const hasFireTrigger =
      innate.has('fire') ||
      idSet.has('s1_w_flame') ||
      idSet.has('s1_w_echoingwrath') ||
      idSet.has('s0_w_burningember') ||
      idSet.has('s0_w_harmony') ||
      idSet.has('s0_a_frozenflame') ||
      (hasCounter && idSet.has('s0_a_blackflame'));
    const hasIceTrigger =
      innate.has('ice') ||
      idSet.has('s1_w_crystal') ||
      idSet.has('s1_w_echoingwrath') ||
      idSet.has('s0_w_harshwinter') ||
      idSet.has('s0_w_harmony') ||
      idSet.has('s0_a_frozenflame') ||
      (tr.range !== 'ranged' && idSet.has('s0_a_permafrost'));
    const hasLightningTrigger =
      innate.has('lightning') ||
      idSet.has('s1_w_thunder') ||
      idSet.has('s0_w_livinglightning') ||
      idSet.has('s0_w_harmony') ||
      idSet.has('s0_a_overcharge0') ||
      idSet.has('s2_a_lightningbreath');
    const hasPoisonTrigger =
      innate.has('poison') ||
      idSet.has('s1_w_viper') ||
      idSet.has('s0_w_plague') ||
      idSet.has('s0_w_agony') ||
      idSet.has('s0_a_poisonmist0') ||
      idSet.has('s2_w_decay');
    const hasBleedTrigger =
      innate.has('bleed') ||
      idSet.has('s1_w_beast') ||
      idSet.has('s0_w_rupture') ||
      idSet.has('s0_w_burst') ||
      idSet.has('s0_w_agony') ||
      idSet.has('s0_a_winstreak') ||
      (tr.family === 'warrior' && idSet.has('s0_a_bladebastion')) ||
      (tr.hasTaunt && idSet.has('s0_a_wanderingknight')) ||
      runeList.some(
        (r) =>
          (!r.classId || r.classId === classId) &&
          ['sever', 'bloodwind', 'internalinjury', 'laceration'].some((k) => r.id.endsWith(`_${k}`))
      );
    const hasMentalTrigger =
      innate.has('mental') ||
      idSet.has('s1_w_night') ||
      idSet.has('s0_w_agony') ||
      (tr.hasTaunt && idSet.has('s0_a_wanderingknight')) ||
      (hasCounter && idSet.has('s0_a_blackflame'));
    const hasHolyTrigger =
      innate.has('holy') || idSet.has('s1_w_executor') || idSet.has('s0_w_lightdark');
    const hasDarkTrigger =
      innate.has('dark') ||
      idSet.has('s1_w_fear') ||
      idSet.has('s0_w_lightdark') ||
      idSet.has('s0_w_twistedblade') ||
      idSet.has('s0_a_loomingshadow') ||
      (hasHolyTrigger && idSet.has('s0_a_polarnight'));
    const hasAnyDot =
      hasFireTrigger ||
      hasIceTrigger ||
      hasLightningTrigger ||
      hasPoisonTrigger ||
      hasBleedTrigger ||
      hasMentalTrigger ||
      hasDarkTrigger ||
      hasHolyTrigger;
    return {
      hasFireTrigger,
      hasIceTrigger,
      hasLightningTrigger,
      hasPoisonTrigger,
      hasBleedTrigger,
      hasMentalTrigger,
      hasDarkTrigger,
      hasHolyTrigger,
      hasAnyDot,
    };
  }

  const rampMemo = new Map();
  function memoRamp(key, fn) {
    if (!rampMemo.has(key)) {
      if (rampMemo.size > 2000) rampMemo.clear();
      rampMemo.set(key, fn());
    }
    return rampMemo.get(key);
  }

  // Time-averaged stack count over T seconds: start stacks, +gain every `interval` seconds, capped at max.
  function avgRampStacks(T, interval, gain, max, start = 0) {
    return memoRamp(`ramp|${T}|${interval}|${gain}|${max}|${start}`, () => {
      let area = 0;
      let t = 0;
      let s = Math.min(max, start);
      while (t < T) {
        area += s * Math.min(interval, T - t);
        t += interval;
        s = Math.min(max, s + gain);
      }
      return area / T;
    });
  }

  // 天體排列：開戰 2 層，每 10 秒 +gain（上限 6）；滿層 20 秒後失去全部層數，滿層期間追加 20% 傷害
  function simCelestial(T, gain) {
    return memoRamp(`cel|${T}|${gain}`, () => {
      let s = 2;
      let tick = 0;
      let fullFor = 0;
      let area = 0;
      let fullTime = 0;
      for (let t = 0; t < T; t++) {
        area += s;
        if (s >= 6) {
          fullTime++;
          fullFor++;
          if (fullFor >= 20) {
            s = 0;
            fullFor = 0;
            tick = 0;
          }
          continue;
        }
        tick++;
        if (tick >= 10) {
          tick = 0;
          s = Math.min(6, s + gain);
        }
      }
      return { avg: area / T, fullFrac: fullTime / T };
    });
  }

  // 天穹熔爐：開戰 2 層，每 5 秒 +gain（上限 8）；絕招消耗全部層數 → 15 秒內每層給傷 +3.5%
  function simSkyFurnace(T, gain, ultInt) {
    return memoRamp(`sky|${T}|${gain}|${ultInt}`, () => {
      let s = 2;
      let tick = 0;
      let area = 0;
      let buffLeft = 0;
      let buffVal = 0;
      let nextUlt = ultInt;
      for (let t = 0; t < T; t++) {
        if (buffLeft > 0) {
          area += buffVal;
          buffLeft--;
        }
        tick++;
        if (tick >= 5) {
          tick = 0;
          s = Math.min(8, s + gain);
        }
        if (t + 1 >= nextUlt) {
          buffVal = 3.5 * s;
          buffLeft = 15;
          s = 0;
          nextUlt += ultInt;
        }
      }
      return area / T;
    });
  }

  // Fraction of time a periodic window (first trigger after `interval`) is active over T seconds
  function periodicWindowCoverage(T, interval, windowSec) {
    let area = 0;
    for (let t = interval; t < T; t += interval) area += Math.min(windowSec, T - t);
    return Math.min(1, area / T);
  }

  // 加護：開戰 30s 及每次絕招 30s 的聯集覆蓋率
  function graceWindowCoverage(T, interval, windowSec) {
    let covered = 0;
    for (let t = 0; t < T; t++) {
      if (t < windowSec) {
        covered++;
        continue;
      }
      const k = Math.floor(t / interval);
      if (k >= 1 && t - k * interval < windowSec) covered++;
    }
    return Math.min(1, covered / T);
  }

  // 地鳴：開戰額外 +30% 攻，每 3 秒 -2%（45 秒歸零）
  function earthRumbleAvgBonus(T) {
    let area = 0;
    for (let k = 0; k < 15 && 3 * k < T; k++) area += (30 - 2 * k) * Math.min(3, T - 3 * k);
    return area / T;
  }

  // 暴君：每秒 +1 層、每次暴擊命中 -1 層（0~10 層）→ 生滅鏈穩態平均層數
  function tyrantAvgStacks(critHitsPerSec) {
    if (critHitsPerSec <= 1e-6) return 10;
    const rho = 1 / critHitsPerSec;
    let num = 0;
    let den = 0;
    for (let k = 0; k <= 10; k++) {
      const w = Math.pow(rho, k);
      num += k * w;
      den += w;
    }
    return num / den;
  }

  // Uptime boost when the charge requirement shrinks by `speedup` (shared by 翡翠森林 / 雙子星 per-hit stacks)
  function boostedUptime(u, speedup, cap = 0.98) {
    if (u <= 0) return u;
    return Math.min(cap, Math.max(u, 1 / (1 + (1 - u) / (u * speedup))));
  }

  // Returns { stats?, up?, deferred?, hardIncompatible?, note? } for runes with a `model` id; null = use static stats.
  function runDynamicModel(rune, ctx) {
    const T = ctx.fightSec;
    const g = ctx.hasGemini ? 2 : 1;
    const traits = ctx.traits || getClassTraits(ctx.classId);
    const prof = ctx.prof || Data.findClassById(ctx.classId)?.profile || { basicAtkShare: 0.15 };
    switch (rune.model) {
      case 'tyrant':
        return { deferred: true };
      case 'outlaw':
        return ctx.hasEternity
          ? { stats: { dmg: 15, critRate: 7.5 }, up: 1, note: '永恆：75% 觸發期望 給傷+15%／暴率+7.5%' }
          : { stats: { dmg: 10, critRate: 5 }, up: 1, note: '期望值 0.75×20 − 0.25×20 = 給傷+10%／暴率+5%' };
      case 'demise': {
        const kills = Math.min(10, (ctx.combatMode === 'party' ? 0.5 : 3) * g);
        return { stats: { atk: 24 + 2 * kills }, up: 1, note: `擊殺層平均約 ${kills.toFixed(1)} 層` };
      }
      case 'settingmoon': {
        const st = avgRampStacks(T, 30, g, 10, 0);
        return { stats: { atk: 6 + 2 * st }, up: 1, gemini: g > 1, note: `${T} 秒平均 ${st.toFixed(1)}/10 層` };
      }
      case 'celestial': {
        const r = simCelestial(T, g);
        return {
          stats: { atk: 3 * r.avg, dmg: 3 * r.avg, procDmg: 20 * r.fullFrac },
          up: 1,
          gemini: g > 1,
          note: `平均 ${r.avg.toFixed(1)}/6 層，滿層追擊 ${Math.round(r.fullFrac * 100)}% 時間`,
        };
      }
      case 'skyfurnace': {
        const avgDmg = simSkyFurnace(T, g, ctx.ultIntervalSec);
        return { stats: { atk: 10, dmg: avgDmg }, up: 1, gemini: g > 1, note: `絕招約每 ${Math.round(ctx.ultIntervalSec)} 秒，平均給傷+${avgDmg.toFixed(1)}%` };
      }
      case 'darkomen': {
        const st = avgRampStacks(T, ctx.ultIntervalSec, g, 30, 0);
        const v = 0.6 * st;
        return { stats: { atk: v, dmg: v, critRate: v }, up: 1, gemini: g > 1, note: `${T} 秒平均 ${st.toFixed(1)}/30 層` };
      }
      case 'timeramp': {
        const rp = rune.ramp || {};
        const st = avgRampStacks(T, rp.interval || 10, 1, rp.max || 10, rp.start || 0);
        return { stats: { [rp.stat || 'atk']: (rp.per || 1) * st }, up: 1, note: `${T} 秒平均 ${st.toFixed(1)}/${rp.max} 層` };
      }
      case 'verdant': {
        const needed = ctx.hasEmerald ? 3 : 5;
        const st = avgRampStacks(T, needed / SKILL_CASTS_PER_SEC, 1, 10, 0);
        return { stats: { skillDmg: 2.2 * st }, up: 1, verdantNeeded: needed, note: `每 ${needed} 次施放 1 層，${T} 秒平均 ${st.toFixed(1)}/10 層` };
      }
      case 'purepower': {
        const cov = periodicWindowCoverage(T, ctx.ultIntervalSec, 30);
        return { up: cov, note: `絕招約每 ${Math.round(ctx.ultIntervalSec)} 秒，覆蓋率 ${Math.round(cov * 100)}%` };
      }
      case 'ult10':
      case 'ult15':
      case 'ult20': {
        const win = rune.model === 'ult10' ? 10 : rune.model === 'ult15' ? 15 : 20;
        const cov = periodicWindowCoverage(T, ctx.ultIntervalSec, win);
        return { up: cov, note: `絕招 ${win}s 窗口覆蓋率 ${Math.round(cov * 100)}%` };
      }
      case 'grace30': {
        const cov = graceWindowCoverage(T, ctx.ultIntervalSec, 30);
        return { up: cov, note: `開戰 30s＋絕招 30s 覆蓋率 ${Math.round(cov * 100)}%` };
      }
      case 'guidinglight': {
        const ultCov = periodicWindowCoverage(T, ctx.ultIntervalSec, 15);
        const healMode = traits.canHealAlly;
        const healAtk = healMode === 'full' ? 20 * 0.9 : healMode === 'minor' ? 20 * 0.4 : 0;
        const avgAtk = 8 * ultCov + healAtk;
        return {
          stats: { atk: avgAtk },
          up: 1,
          note:
            healMode === 'full'
              ? `絕招 15s 攻+8%（覆蓋 ${Math.round(ultCov * 100)}%）＋治療職業常駐恢復隊友攻+20% → 平均攻+${avgAtk.toFixed(1)}%`
              : healMode === 'minor'
              ? `絕招 15s 攻+8%＋被動微幅回血部分觸發攻+20% → 平均攻+${avgAtk.toFixed(1)}%`
              : `非治療職業無法觸發「恢復隊友+20%攻」，僅吃絕招 15s 攻+8%（覆蓋 ${Math.round(ultCov * 100)}% → 平均攻+${avgAtk.toFixed(1)}%）`,
        };
      }
      case 'tauntOnly':
        if (!traits.hasTaunt) {
          return {
            up: 0,
            hardIncompatible: true,
            note: '本職無挑釁／嘲諷技能，無法觸發（僅戰士／冰霜術士／騎士可用）',
          };
        }
        return { up: Number(rune.uptime ?? 0.9), note: '挑釁技能常駐觸發' };
      case 'allyHealOnly':
        if (!traits.canHealAlly) {
          return {
            up: 0,
            hardIncompatible: true,
            note: '本職無恢復隊友技能，無法觸發',
          };
        }
        if (traits.canHealAlly === 'minor') {
          return { up: 0.35, note: '被動印記微幅回血，觸發覆蓋率約 35%' };
        }
        return { up: Number(rune.uptime ?? 0.9) };
      case 'familyOnly': {
        if (traits.family !== rune.reqFamily) {
          return {
            up: 0,
            hardIncompatible: true,
            note: `${FAMILY_LABELS[rune.reqFamily] || rune.reqFamily}職業專用，本職不生效`,
          };
        }
        if (rune.partyOnly && ctx.combatMode !== 'party') {
          return { up: 0, hardIncompatible: true, note: '單人模式不生效（需組隊遊戲）' };
        }
        if (rune.lowRes) {
          const lr = traits.lowResourceUptime ?? 0.55;
          return { up: lr, note: `低資源覆蓋約 ${Math.round(lr * 100)}%` };
        }
        if (rune.auxScale) {
          const au = traits.auxSkillRate === 'high' ? 0.92 : traits.auxSkillRate === 'mid' ? 0.55 : 0.25;
          return { up: au, note: `輔助技能維持率約 ${Math.round(au * 100)}%` };
        }
        if (rune.id === 's0_a_silentwind') {
          return { up: traits.range === 'ranged' ? 0.92 : 0.72 };
        }
        return { up: Number(rune.uptime ?? 0.9) };
      }
      case 'thiefOnly': {
        if (traits.family !== 'thief') {
          return { up: 0, hardIncompatible: true, note: '盜賊系職業專用，本職不生效' };
        }
        const hasPB = ctx.hasPoisonTrigger || ctx.hasBleedTrigger;
        const effDmg = (hasPB ? 12 * 0.9 : 0) + 5 * 0.14;
        return {
          stats: { dmg: effDmg },
          up: 1,
          note: hasPB ? '中毒／創傷常駐觸發+12%給傷' : '缺中毒／創傷來源，僅吃無防備+5%',
        };
      }
      case 'mastery':
        return traits.mastery === 'guard'
          ? { up: Number(rune.uptime ?? 0.95) }
          : { up: 0, hardIncompatible: true, note: '需戰鬥熟練：守護（戰士／冰霜術士／騎士）' };
      case 'supportMastery':
        return traits.mastery === 'support'
          ? { up: Number(rune.uptime ?? 0.95) }
          : { up: 0, hardIncompatible: true, note: '需戰鬥熟練：支援（治癒師／祭司／修道士／吟遊詩人）' };
      case 'opener':
        return { up: Math.min(1, 30 / T) };
      case 'earthrumble':
        return { stats: { atk: 8 + earthRumbleAvgBonus(T) }, up: 1 };
      case 'crowd': {
        const rangeFac = traits.range === 'melee' ? 1.0 : traits.range === 'mid' ? 0.6 : 0.2;
        return {
          up: (ctx.combatMode === 'party' ? 0.5 : 0.85) * rangeFac,
          note: traits.range === 'ranged' ? '遠程站位難以涵蓋 5m 周圍敵人' : undefined,
        };
      }
      case 'brawler': {
        const rangeFac = traits.range === 'melee' ? 1.0 : traits.range === 'mid' ? 0.6 : 0.18;
        const effDmg = (ctx.combatMode === 'party' ? 12.5 : 15) * rangeFac;
        return {
          stats: { dmg: effDmg },
          up: 1,
          note:
            traits.range === 'melee'
              ? `近戰 6m 常駐保底+12%（平均+${effDmg.toFixed(1)}%）`
              : `中遠程 6m 覆蓋折減（等效給傷+${effDmg.toFixed(1)}%）`,
        };
      }
      case 'meleeRange': {
        const baseUp = Number(rune.uptime ?? 0.9);
        const rangeFac = traits.range === 'melee' ? 1.0 : traits.range === 'mid' ? 0.55 : 0.15;
        return {
          up: baseUp * rangeFac,
          note: traits.range === 'ranged' ? '遠程站位難以覆蓋近身光環' : undefined,
        };
      }
      case 'rangedDist': {
        const baseUp = Number(rune.uptime ?? 0.92);
        const distFac = traits.range === 'ranged' ? 1.0 : traits.range === 'mid' ? 0.72 : 0.45;
        return {
          up: Math.min(0.96, baseUp * distFac),
          note: traits.range === 'melee' ? '近戰貼身難以拉滿遠距加成' : undefined,
        };
      }
      case 'stationary': {
        const up = traits.moveSkillFreq === 'none' ? 0.82 : traits.moveSkillFreq === 'mid' ? 0.52 : 0.25;
        return { up, note: `依位移頻率估算站樁覆蓋率 ${Math.round(up * 100)}%` };
      }
      case 'redpact': {
        const up = traits.moveSkillFreq === 'none' ? 0.65 : traits.moveSkillFreq === 'mid' ? 0.45 : 0.22;
        return { up, note: `站陣覆蓋率約 ${Math.round(up * 100)}%` };
      }
      case 'moveSkill': {
        if (traits.moveSkillFreq === 'none') {
          if (rune.id === 's0_a_plainswanderer') {
            return { up: 0, hardIncompatible: true, note: '本職無移動技能，無法觸發' };
          }
          return { up: 0.35, note: '本職無移動技能，僅靠閃避觸發' };
        }
        return { up: traits.moveSkillFreq === 'high' ? 0.9 : 0.55 };
      }
      case 'breeze': {
        const openerAvg = Math.min(0.625, 10 / T);
        if (traits.moveSkillFreq === 'none') {
          return { up: openerAvg, note: '本職無移動技能，僅吃開戰 16 秒遞減層數' };
        }
        const up = traits.moveSkillFreq === 'high' ? 0.85 : Math.max(openerAvg, 0.52);
        return { up, note: `加速層維持約 ${(up * 4).toFixed(1)}/4 層` };
      }
      case 'windarrow': {
        const up = traits.moveSkillFreq === 'high' ? 0.88 : traits.moveSkillFreq === 'mid' ? 0.62 : 0.35;
        return { up };
      }
      case 'basicCdr': {
        const bShare = prof.basicAtkShare ?? 0.15;
        const cdrScale = Math.min(1.08, Math.max(0.42, 0.36 + bShare * 2.7));
        const effCdr = (Number(rune.cdr) || 0) * cdrScale;
        return {
          stats: { cdr: effCdr },
          up: Number(rune.uptime ?? 1),
          note: `普攻穿插係數 ${Math.round(cdrScale * 100)}% → 等效冷卻+${effCdr.toFixed(1)}%`,
        };
      }
      case 'basicStack': {
        const bShare = prof.basicAtkShare ?? 0.15;
        return { up: Math.min(0.95, Math.max(0.45, 0.38 + bShare * 2.2)) };
      }
      case 'counterHit': {
        const up = traits.counterRate === 'high' ? 0.55 : traits.counterRate === 'low' ? 0.24 : 0.08;
        return { up, note: `迎擊觸發覆蓋約 ${Math.round(up * 100)}%` };
      }
      case 'auxSkill': {
        const up = traits.auxSkillRate === 'high' ? 0.9 : traits.auxSkillRate === 'mid' ? 0.48 : 0.16;
        return { up, note: `輔助／生存技能維持約 ${Math.round(up * 100)}%` };
      }
      case 'breakSkill': {
        const bSkill = traits.breakSkillShare ?? 0.2;
        const effDmg = 24 * bSkill + 24 * 0.14;
        return {
          stats: { dmg: effDmg },
          up: 1,
          note: `破防技占比 ${Math.round(bSkill * 100)}%＋無防備窗口 → 等效給傷+${effDmg.toFixed(1)}%`,
        };
      }
      case 'lowResource': {
        const up = traits.lowResourceUptime ?? 0.45;
        return { up, note: `低資源覆蓋約 ${Math.round(up * 100)}%` };
      }
      case 'fierceHit': {
        const up = Math.min(0.5, 0.5 * Math.min(1, ctx.pMulti / 0.45));
        return { up };
      }
      case 'nimbleHit': {
        const up = Math.min(0.5, 0.5 * Math.min(1, ctx.pHeavy / 0.45));
        return { up };
      }
      case 'worldMalice': {
        const hasElem = ctx.hasFireTrigger || ctx.hasIceTrigger || ctx.hasLightningTrigger;
        const elemDmg = hasElem ? 16 * 0.94 : ctx.combatMode === 'party' ? 16 * 0.3 : 0;
        const effDmg = 6 + elemDmg + 16 * 0.14;
        return {
          stats: { dmg: effDmg },
          up: 1,
          note: hasElem ? '元素持續傷常駐觸發' : '缺元素持續傷來源，無法穩定吃滿+16%元素給傷',
        };
      }
      case 'dotGate': {
        const map = {
          ice: ctx.hasIceTrigger,
          fire: ctx.hasFireTrigger,
          lightning: ctx.hasLightningTrigger,
          poison: ctx.hasPoisonTrigger,
          bleed: ctx.hasBleedTrigger,
          mental: ctx.hasMentalTrigger,
          dark: ctx.hasDarkTrigger,
          holy: ctx.hasHolyTrigger,
        };
        const ok = Boolean(map[rune.reqDot]);
        return {
          up: ok ? 0.88 : ctx.combatMode === 'party' ? 0.2 : 0,
          note: ok ? undefined : '缺對應持續傷害來源',
        };
      }
      case 'radianceDot': {
        const ok =
          ctx.hasFireTrigger || ctx.hasIceTrigger || ctx.hasLightningTrigger || ctx.hasHolyTrigger;
        const fac = ok ? 1 : ctx.combatMode === 'party' ? 0.25 : 0;
        return {
          stats: { critDmg: (Number(rune.critDmg) || 30) * fac },
          up: Number(rune.uptime ?? 0.95),
          note: ok ? undefined : '缺元素／神聖持續傷來源，暴傷難以觸發',
        };
      }
      case 'darkcloudDot': {
        const ok =
          ctx.hasPoisonTrigger || ctx.hasBleedTrigger || ctx.hasMentalTrigger || ctx.hasDarkTrigger;
        const fac = ok ? 1 : ctx.combatMode === 'party' ? 0.25 : 0;
        return {
          stats: {
            skillDmg: (Number(rune.skillDmg) || 16) * fac,
            procDmg: (Number(rune.procDmg) || 10) * fac,
          },
          up: Number(rune.uptime ?? 0.92),
          note: ok ? undefined : '缺中毒／創傷／恐懼／絕望來源，技傷與直傷難以觸發',
        };
      }
      case 'gravekeeperDot': {
        const ok = ctx.hasDarkTrigger || ctx.hasMentalTrigger || ctx.erosionCount > 0;
        return { up: ok ? 0.92 : ctx.combatMode === 'party' ? 0.28 : 0.1 };
      }
      case 'seaserpentDot': {
        const fac = ctx.hasPoisonTrigger ? 1 : 0.3;
        return {
          stats: {
            atk: (Number(rune.atk) || 12) * fac,
            dmg: (Number(rune.dmg) || 12) * fac,
            addDmg: (Number(rune.addDmg) || 10) * fac,
          },
          up: Number(rune.uptime ?? 0.92),
        };
      }
      case 'elementalist': {
        const n = (ctx.hasFireTrigger ? 1 : 0) + (ctx.hasIceTrigger ? 1 : 0) + (ctx.hasLightningTrigger ? 1 : 0);
        return { stats: { atk: 3.5 * n }, up: 0.9, note: `元素來源 ${n}/3 系` };
      }
      case 'mental':
        return {
          up: ctx.hasMentalTrigger ? 0.92 : ctx.combatMode === 'party' ? 0.25 : 0,
          note: ctx.hasMentalTrigger ? undefined : '缺精神（恐懼）持續傷來源',
        };
      case 'resetMulti': {
        const p = ctx.pMulti;
        let s = 0;
        for (let k = 1; k <= 12; k++) s += Math.pow(p, Math.ceil(k / MULTI_HITS_PER_SKILL));
        const frac = s / 12;
        return { up: Math.max(0.05, frac), note: `連擊比例 ${Math.round(p * 100)}% → 平均 ${(frac * 12).toFixed(1)}/12 層` };
      }
      case 'resetHeavy': {
        const p = ctx.pHeavy;
        let s = 0;
        for (let k = 1; k <= 4; k++) s += Math.pow(p, k);
        const frac = s / 4;
        return { stats: { skillDmg: (Number(rune.skillDmg) || 0) * frac }, note: `強擊比例 ${Math.round(p * 100)}% → 平均 ${(frac * 4).toFixed(1)}/4 層` };
      }
      case 'hitReset': {
        const rBase = traits.range === 'ranged' ? 0.86 : traits.range === 'mid' ? 0.74 : 0.6;
        return { up: ctx.combatMode === 'party' ? rBase : Math.max(0.32, rBase - 0.22) };
      }
      case 'beHit': {
        const rBase = traits.range === 'melee' ? 0.58 : traits.range === 'mid' ? 0.42 : 0.25;
        return { up: ctx.combatMode === 'party' ? rBase : Math.min(0.88, rBase + 0.25) };
      }
      case 'dotNeeded':
        return { up: ctx.hasAnyDot ? 0.9 : 0.3 };
      case 'formless': {
        const fx = [];
        const stats = { atk: 0, dmg: 0, skillDmg: 0, procDmg: 0 };
        if (ctx.hasCurseRune) {
          stats.dmg += 30;
          fx.push('詛咒：給傷+30%');
        }
        if (ctx.erosionCount > 0) {
          stats.procDmg += 10;
          fx.push('侵蝕：每 5 秒直傷');
        }
        if (ctx.hasDragonSet) {
          stats.skillDmg += 27;
          fx.push('龍紋章：技傷+27%');
        }
        if (!fx.length) {
          stats.atk = 30;
          fx.push('單穿：攻+30%');
        }
        return { stats, up: 1, formless: fx, note: fx.join('／') };
      }
      default:
        return null;
    }
  }

  // ===========================================================================
  // 2. Consolidated 6-Bucket KR/TW Community Consensus Calculation Engine
  //    Formula: B[攻擊力] × C[主動給傷×敵方易傷×最終傷] × D[強擊/連擊強化]
  //             × F[暴擊期望(乘算暴傷)] × K[追擊期望+直傷] × R[冷卻/讀條循環]
  //    Sources: KR SNOMET (A~M 13-bucket), Arca.live, MobiStat, Kakao.gg,
  //             TW Bahamut 墨想君名 (snA=2136 / snA=2434).
  // ===========================================================================
  // 覺醒時間占比（一般「攻擊時 50% 機率」徽章）：t=0 開第一次，之後每 cycleSec 一次
  function calcAwakenUptime(durSec, cycleSec, fightSec) {
    const dur = Math.max(0, Number(durSec) || 0);
    const cycle = Math.max(1, Number(cycleSec) || 1);
    const fight = Math.max(1, Number(fightSec) || 1);
    let covered = 0;
    for (let start = 0; start < fight; start += cycle) covered += Math.min(dur, fight - start);
    return Math.min(1, covered / fight);
  }

  // 破防觸發覺醒時間占比（「無防備攻擊時覺醒」徽章，如無情掠食者）：
  // 開戰 t=0 不會觸發，需先打空破防條（預設首破 55s、每 120s 破防一次），且受徽章 CD 限制；盲眼減 CD 無法創造額外破防次數
  function calcBreakAwakenUptime(durSec, emblemCdSec, fightSec) {
    const dur = Math.max(0, Number(durSec) || 0);
    const cd = Math.max(1, Number(emblemCdSec) || 90);
    const fight = Math.max(1, Number(fightSec) || 1);
    let covered = 0;
    let nextReady = 0;
    for (let brk = BOSS_FIRST_BREAK_SEC; brk < fight; brk += BOSS_BREAK_INTERVAL_SEC) {
      if (brk >= nextReady) {
        covered += Math.min(dur, fight - brk);
        nextReady = brk + cd;
      }
    }
    return Math.min(1, covered / fight);
  }

  const BUCKET_KEYS = { atk: 'mAtk', dmg: 'mDmg', hitType: 'mHitType', crit: 'mCrit', addDmg: 'mAdd', speed: 'mSpeed' };

  // 覺醒徽章：覺醒期間與平時各自完整計算總倍率，再依時間占比加權（避免先平均數值再相乘而低估暴率×暴傷等乘算）
  function calcBuildStats(slotMap, options = {}) {
    // Optimizer fast path: only totalMultiplier is needed → 2 passes (off / on) instead of 3
    if (options.totalOnly && !options._awakenState) {
      const offOnly = calcBuildStatsCore(slotMap, { ...options, _awakenState: 'off' });
      const u = offOnly.awakenTimeUptime;
      if (!offOnly.hasAwakenEmblem || !(u > 0)) return offOnly;
      const onOnly = calcBuildStatsCore(slotMap, { ...options, _awakenState: 'on' });
      return { ...offOnly, totalMultiplier: u * onOnly.totalMultiplier + (1 - u) * offOnly.totalMultiplier };
    }
    const avg = calcBuildStatsCore(slotMap, options);
    if (options._awakenState || !avg.hasAwakenEmblem || !(avg.awakenUptime > 0)) return avg;
    const up = avg.awakenUptime;
    const on = calcBuildStatsCore(slotMap, { ...options, _awakenState: 'on' });
    const off = calcBuildStatsCore(slotMap, { ...options, _awakenState: 'off' });
    const blend = (k) => up * on[k] + (1 - up) * off[k];
    const total = blend('totalMultiplier');
    const avgStatTotal = avg.totalMultiplier;
    Object.values(BUCKET_KEYS).forEach((k) => {
      avg[k] = blend(k);
    });
    avg.marginal.forEach((m, i) => {
      if (BUCKET_KEYS[m.key]) m.mult = avg[BUCKET_KEYS[m.key]];
      const gOn = on.marginal[i]?.gainPer10 ?? m.gainPer10;
      const gOff = off.marginal[i]?.gainPer10 ?? m.gainPer10;
      m.gainPer10 =
        ((up * on.totalMultiplier * (1 + gOn / 100) + (1 - up) * off.totalMultiplier * (1 + gOff / 100)) / total - 1) * 100;
    });
    avg.totalMultiplier = total;
    avg.awakenSplit = { uptime: up, onTotal: on.totalMultiplier, offTotal: off.totalMultiplier, avgStatTotal };
    return avg;
  }

  function calcBuildStatsCore(slotMap, options = {}) {
    const char = options.char || getActiveChar();
    const classId = options.classId || char?.classId || 'fighter';
    const cls = Data.findClassById(classId);
    const prof = cls.profile || {
      baseAtkPct: 14,
      skillPowerPct: 10,
      passiveDmgPct: 14,
      heavyRate: 0.6,
      multiHitRate: 0.7,
      pursuitShare: 0.9,
      basicAtkShare: 0.15,
      cdSensitivity: 0.72,
      castSensitivity: 0.52,
    };
    const params = options.params || getCharParams(char?.id);
    const combatMode = options.combatMode || params.combatMode || 'party';
    const weights = options.weights || {
      multi: params.multiWeight,
      burst: params.burstWeight,
    };

    const baseCR = Math.max(0, Number(params.baseCritRate ?? 28));
    const baseCD = Math.max(140, Number(params.baseCritDmg ?? 190));

    let atkSum = 0;
    let dmgSum = 0;
    let skillDmgSum = 0;
    let finalDmgSum = 0;
    let heavyDmgSum = 0;
    let multiDmgSum = 0;
    let crSum = 0;
    let cdSum = 0;
    let pursuitSum = 0;
    let basicPursuitSum = 0;
    let pursuitExtraMultSum = 0;
    let procDmgSum = 0;
    let cdrSum = 0;
    let castSpdSum = 0;
    let basicAtkSpdSum = 0;
    let equippedCount = 0;

    const vulnSources = [];       // [協同效應] 敵方受到傷害+% (non-stacking MAX)
    const armorBreakSources = []; // 防具破壞 敵方受到傷害+% (non-stacking MAX)

    const seenIds = new Set();
    const duplicateSlotKeys = new Set();
    const duplicates = [];
    const offClassAccessories = [];
    const offClassSlotKeys = new Set();
    const incompatibleRunes = [];
    const incompatibleSlotKeys = new Set();
    const equippedRunes = [];
    const traits = getClassTraits(classId);
    const chargeScale = Math.min(1, (traits.chargeCastShare ?? 0.35) / 0.75);

    // First pass: inspect equipped runes for set synergies, awakening CD & conflicts
    Data.SLOT_DEFS.forEach((def) => {
      const rid = slotMap?.[def.key];
      if (!rid) return;
      const r = Data.findRuneById(rid);
      if (!r) return;
      equippedCount++;
      equippedRunes.push({ slotKey: def.key, slotType: def.type, rune: r });
    });

    const uniqueIds = new Set(equippedRunes.map((x) => x.rune.id));
    const raidGroupCounts = {};
    const raidConflictNames = [];
    equippedRunes.forEach(({ rune }) => {
      if (rune.raidExclusiveGroup) {
        raidGroupCounts[rune.raidExclusiveGroup] = (raidGroupCounts[rune.raidExclusiveGroup] || 0) + 1;
      }
    });
    const hasRaidConflict = Object.values(raidGroupCounts).some((cnt) => cnt > 1);
    if (hasRaidConflict) {
      equippedRunes.forEach(({ rune }) => {
        if (rune.raidExclusiveGroup && raidGroupCounts[rune.raidExclusiveGroup] > 1) {
          raidConflictNames.push(rune.name);
        }
      });
    }
    const hasDefect = equippedRunes.some((x) => (x.rune.tags || []).includes('缺陷'));
    const hasEternity = uniqueIds.has('s1_a_eternity');
    const hasFormless = uniqueIds.has('s2_a_formless');
    const hasAwakenArmor = equippedRunes.some((x) => (x.rune.tags || []).includes('覺醒套'));
    const equippedEmblemEntry = equippedRunes.find((x) => x.rune.slot === 'emblem');
    const equippedEmblem = equippedEmblemEntry?.rune || null;
    const hasAwakenEmblem = Boolean(
      equippedEmblem && ((equippedEmblem.tags || []).includes('覺醒') || equippedEmblem.awakenDur)
    );
    const hasBlindProphet = uniqueIds.has('s1_a_blindprophet');
    const hasLongAwakenEmblem = uniqueIds.has('s1_e_crackedearth') || uniqueIds.has('s1_e_scatteringblade');

    // Exact Emblem Awakening Uptime Model:
    // In Mabinogi Mobile, Emblem Awakening (90s CD) starts ticking immediately on activation (+ ~2s average trigger delay).
    // Blind Prophet reduces Awakening CD by 38s (90s -> 52s).
    const awakenCdReduce = hasBlindProphet ? 38 : 0;
    const emblemCdSec = Math.max(32, 90 - awakenCdReduce);
    const awakenCycleSec = emblemCdSec + 2;
    const awakenDurSec = hasAwakenEmblem ? Number(equippedEmblem.awakenDur || 20) : 0;
    const isBreakAwaken = Boolean(hasAwakenEmblem && equippedEmblem.awakenTrigger === 'break');
    const awakenFightSec = Math.max(
      10,
      Number(options.fightDuration ?? params.fightDuration ?? DEFAULT_FIGHT_SEC) || DEFAULT_FIGHT_SEC
    );
    // 一般覺醒徽章：開戰 t=0 即觸發，每 awakenCycleSec 秒一次；破防覺醒（無情掠食者）：需怪物破防（無防備攻擊）才發動
    const awakenTimeUptime =
      awakenDurSec > 0
        ? isBreakAwaken
          ? calcBreakAwakenUptime(awakenDurSec, emblemCdSec, awakenFightSec)
          : calcAwakenUptime(awakenDurSec, awakenCycleSec, awakenFightSec)
        : 0;
    // Split-state passes: 'on' = 覺醒期間（100%）、'off' = 平時（0%）
    const awakenUptime =
      options._awakenState === 'on' ? (awakenDurSec > 0 ? 1 : 0) : options._awakenState === 'off' ? 0 : awakenTimeUptime;

    const equippedRuneObjs = equippedRunes.map((x) => x.rune);
    const triggers = detectStatusTriggers(uniqueIds, equippedRuneObjs, classId, traits);
    const {
      hasFireTrigger,
      hasIceTrigger,
      hasLightningTrigger,
      hasPoisonTrigger,
      hasBleedTrigger,
      hasMentalTrigger,
      hasDarkTrigger,
      hasHolyTrigger,
      hasAnyDot,
    } = triggers;
    const hasSnowMountain = uniqueIds.has('s1_a_snowmountain') || uniqueIds.has('s0_a_icebreaker');
    const hasWildfire = uniqueIds.has('s1_a_wildfire') || uniqueIds.has('s0_a_torch') || uniqueIds.has('s2_a_heatwave');
    const hasIncision = uniqueIds.has('s1_a_incision') || uniqueIds.has('s0_a_vampiric');
    const hasPhantom = uniqueIds.has('s1_a_phantom');
    // 雙子星只加倍「疊層」，翡翠森林只加速「計數」，兩者互不影響
    const hasGemini = uniqueIds.has('s1_a_gemini');
    const hasCelestialGemini =
      (uniqueIds.has('s1_w_celestial') || uniqueIds.has('s1_a_skyfurnace')) && hasGemini;
    const erosionCount = equippedRunes.filter((x) => (x.rune.tags || []).includes('侵蝕套')).length;
    const hasEternalNight = uniqueIds.has('s2_e_eternalnight');
    // 翡翠森林: every 「計數」 condition hit counts as 2 → required count N becomes ceil(N/2)
    const hasEmerald = uniqueIds.has('s1_a_emerald');
    const emeraldBoosts = [];
    const geminiBoosts = [];
    const dynamicNotes = [];
    let formlessEffects = [];

    const fightSec = Math.max(10, Number(options.fightDuration ?? params.fightDuration ?? DEFAULT_FIGHT_SEC) || DEFAULT_FIGHT_SEC);
    const ultGaugeSum = equippedRunes.reduce((s, x) => s + (Number(x.rune.ultGauge) || 0), 0);
    const ultIntervalSec = BASE_ULT_INTERVAL_SEC / Math.max(0.4, 1 + ultGaugeSum / 100);
    const pMulti = Math.min(1, Math.max(0.05, prof.multiHitRate * (0.5 + 0.5 * weights.multi)));
    const pHeavy = Math.min(1, Math.max(0.05, prof.heavyRate * (0.5 + 0.5 * weights.burst)));
    const dynCtx = {
      fightSec,
      ultIntervalSec,
      hasGemini,
      hasEmerald,
      hasEternity,
      combatMode,
      classId,
      traits,
      prof,
      hasFireTrigger,
      hasIceTrigger,
      hasLightningTrigger,
      hasPoisonTrigger,
      hasBleedTrigger,
      hasMentalTrigger,
      hasDarkTrigger,
      hasHolyTrigger,
      hasAnyDot,
      pMulti,
      pHeavy,
      erosionCount,
      hasCurseRune: equippedRunes.some((x) => x.rune.id !== 's2_a_formless' && (x.rune.tags || []).includes('詛咒高傷')),
      hasDragonSet: equippedRunes.some((x) => (x.rune.tags || []).includes('龍紋章套')),
    };
    const deferredRunes = [];

    // Second pass: accumulate effective sub-bucket stats
    equippedRunes.forEach(({ slotKey, slotType, rune }) => {
      const dupKey = rune.accKey ? `acc:${rune.classId}:${rune.accKey}` : rune.id;
      if (seenIds.has(dupKey)) {
        duplicates.push(rune.name);
        duplicateSlotKeys.add(slotKey);
        return; // In-game duplicate runes do not stack (including cross-season same accessory)
      }
      seenIds.add(dupKey);

      if (slotType === 'accessory' && rune.classId && rune.classId !== classId) {
        offClassAccessories.push(rune.name);
        offClassSlotKeys.add(slotKey);
        return; // Off-class skill accessories do not activate on another class
      }

      // 職業專屬飾品為「技能機制變化」（無法以面板公式量化），不計入六大乘區數值計算
      if (rune.slot === 'accessory' || slotType === 'accessory') {
        return;
      }

      let up = Math.min(1, Math.max(0.1, Number(rune.uptime ?? 1)));
      let mult = 1.0;
      const isDefectCleared =
        (hasEternity && (rune.tags || []).includes('缺陷')) ||
        (hasFormless && (rune.tags || []).includes('詛咒高傷'));
      const cleanStat = (v) => {
        const n = Number(v) || 0;
        return isDefectCleared && n < 0 ? 0 : n;
      };

      // 1) Awakening Armor Set (壓倒性力量 / 細膩手法): exact 2x doubling during Emblem Awakening window
      if (rune.awakenDouble && hasAwakenEmblem) {
        mult = 1 + awakenUptime;
      }

      // 2) Ice Pursuit Synergy: 雪山 / 碎冰 (+pursuit on frozen targets)
      if (rune.id === 's1_a_snowmountain' || rune.id === 's0_a_icebreaker') {
        up = hasIceTrigger ? 0.98 : combatMode === 'party' ? 0.35 : 0;
      }

      // 3) Burn Crit Synergy: 野火 / 火炬 / 暴炎+ (+crit rate on burning targets)
      if (rune.id === 's1_a_wildfire' || rune.id === 's0_a_torch' || rune.id === 's2_a_heatwave') {
        up = hasFireTrigger ? 0.98 : combatMode === 'party' ? 0.35 : 0;
      }

      // 4) Bleed ATK Synergy: 切割+ / 吸血+ (+ATK% on bleeding/wounded targets, e.g. 野獸+)
      if (rune.id === 's1_a_incision' || rune.id === 's0_a_vampiric') {
        up = hasBleedTrigger ? 0.98 : combatMode === 'party' ? 0.3 : 0;
      }

      // 5) S2 Erosion Set Synergy with Eternal Night emblem
      if ((rune.tags || []).includes('侵蝕套')) {
        if (hasEternalNight) {
          up = Math.min(1.0, up + 0.08);
          mult = erosionCount >= 2 ? 1.18 : 1.1;
        } else if (erosionCount >= 2) {
          mult = 1.06;
        }
      }

      // 6) Dynamic models: 戰鬥時長 ramp / 缺陷期望值 / 職業技能定位與條件判定 / 無形條件效果
      let src = rune;
      const dyn = rune.model ? runDynamicModel(rune, dynCtx) : null;
      if (dyn) {
        if (dyn.deferred) {
          deferredRunes.push({ rune, cleanStat });
          return;
        }
        if (dyn.stats) src = { ...rune, ...dyn.stats };
        if (dyn.up !== undefined) up = Math.min(1, Math.max(0, dyn.up));
        if (dyn.hardIncompatible) {
          incompatibleSlotKeys.add(slotKey);
          incompatibleRunes.push({
            slotKey,
            id: rune.id,
            name: rune.shortName || rune.name,
            reason: dyn.note || '本職技能無法觸發',
          });
        }
        if (dyn.formless) formlessEffects = dyn.formless;
        if (dyn.note) dynamicNotes.push({ id: rune.id, name: rune.shortName || rune.name, note: dyn.note });
        if (dyn.gemini) {
          const base = runDynamicModel(rune, { ...dynCtx, hasGemini: false });
          geminiBoosts.push({ id: rune.id, name: rune.shortName || rune.name, detail: `${base?.note || ''} → ${dyn.note}` });
        }
        if (dyn.verdantNeeded && hasEmerald) {
          emeraldBoosts.push({ id: rune.id, name: rune.shortName || rune.name, n: 5, needed: dyn.verdantNeeded, note: dyn.note });
        }
      }

      // 7) 雙子星 (「疊層」額外多疊 1 層): per-hit 疊層 runes reach/maintain max stacks twice as fast
      if (hasGemini && up > 0 && !rune.model && rune.stackRule === 'stack' && rune.id !== 's1_a_gemini') {
        const before = up;
        const after = boostedUptime(before, 2, 0.99);
        if (after > before) {
          up = after;
          geminiBoosts.push({
            id: rune.id,
            name: rune.shortName || rune.name,
            from: before,
            to: after,
            detail: `覆蓋率 ${Math.round(before * 100)}%→${Math.round(after * 100)}%`,
          });
        }
      }

      // 8) 翡翠森林 (「計數」額外多計 1 次): N required hits → ceil(N/2).
      //    Uptime model u = D / (D + T_charge): charge time shrinks by speedup s = N / ceil(N/2),
      //    so u' = 1 / (1 + (1 - u) / (u * s)), capped at 98% (internal CDs / combat downtime).
      if (hasEmerald && up > 0 && !dyn?.verdantNeeded && rune.id !== 's1_a_emerald' && (rune.tags || []).includes('計數')) {
        const n = Math.max(2, Number(rune.accumCount) || 6);
        const needed = Math.ceil(n / 2);
        const speedup = n / needed;
        const before = up;
        const after = boostedUptime(before, speedup, 0.98);
        if (after > before) {
          up = after;
          emeraldBoosts.push({
            id: rune.id,
            name: rune.shortName || rune.name,
            n,
            needed,
            from: before,
            to: after,
          });
        }
      }

      const factor = up * mult;

      atkSum += cleanStat(src.atk) * factor;
      dmgSum += cleanStat(src.dmg) * factor;
      skillDmgSum += (cleanStat(src.skillDmg) + cleanStat(src.chargeSkillDmg) * chargeScale) * factor;
      finalDmgSum += cleanStat(src.finalDmg) * factor;
      heavyDmgSum += cleanStat(src.heavyDmg) * factor;
      multiDmgSum += cleanStat(src.multiDmg) * factor;
      crSum += cleanStat(src.critRate) * factor;
      cdSum += cleanStat(src.critDmg) * factor;
      pursuitExtraMultSum += cleanStat(src.pursuitExtraMult) * factor;

      // Route pursuit vs direct proc damage cleanly
      if (src.pursuitRate !== undefined || src.basicPursuitRate !== undefined || src.procDmg !== undefined) {
        pursuitSum += cleanStat(src.pursuitRate) * factor;
        basicPursuitSum += cleanStat(src.basicPursuitRate) * factor;
        procDmgSum += cleanStat(src.procDmg) * factor;
      } else if (src.addDmg) {
        pursuitSum += cleanStat(src.addDmg) * 0.75 * factor;
        procDmgSum += cleanStat(src.addDmg) * 0.25 * factor;
      }

      // Route CDR vs Skill Speed vs Charge/Cast Speed vs Basic Attack Speed cleanly
      if (
        src.cdr !== undefined ||
        src.castSpd !== undefined ||
        src.chargeCastSpd !== undefined ||
        src.basicAtkSpd !== undefined
      ) {
        cdrSum += cleanStat(src.cdr) * factor;
        castSpdSum += (cleanStat(src.castSpd) + cleanStat(src.chargeCastSpd) * chargeScale) * factor;
        basicAtkSpdSum += cleanStat(src.basicAtkSpd) * factor;
      } else if (src.speed) {
        cdrSum += cleanStat(src.speed) * 0.55 * factor;
        castSpdSum += cleanStat(src.speed) * 0.45 * factor;
      }

      // Non-stacking C_passive debuffs (skip when up <= 0 so dead runes don't trigger overlap warnings)
      if (src.vulnDmg && up > 0) {
        vulnSources.push({ name: rune.shortName || rune.name, val: Number(src.vulnDmg) * up });
      }
      if (src.armorBreakDmg && up > 0) {
        const abUp =
          rune.id === 's1_a_phantom'
            ? hasMentalTrigger
              ? up
              : combatMode === 'party'
              ? 0.25
              : 0
            : up;
        if (abUp > 0) {
          armorBreakSources.push({ name: rune.shortName || rune.name, val: Number(src.armorBreakDmg) * abUp });
        }
      }

      // Add Emblem Awakening window bonuses weighted by exact awakenUptime
      if (rune.awakenBonus && awakenUptime > 0 && up > 0) {
        const ab = rune.awakenBonus;
        atkSum += (Number(ab.atk) || 0) * awakenUptime;
        dmgSum += (Number(ab.dmg) || 0) * awakenUptime;
        skillDmgSum += ((Number(ab.skillDmg) || 0) + (Number(ab.chargeSkillDmg) || 0) * chargeScale) * awakenUptime;
        heavyDmgSum += (Number(ab.heavyDmg) || 0) * awakenUptime;
        multiDmgSum += (Number(ab.multiDmg) || 0) * awakenUptime;
        crSum += (Number(ab.critRate) || 0) * awakenUptime;
        cdSum += (Number(ab.critDmg) || 0) * awakenUptime;
        pursuitSum += (Number(ab.pursuitRate) || 0) * awakenUptime;
        basicPursuitSum += (Number(ab.basicPursuitRate) || 0) * awakenUptime;
        procDmgSum += (Number(ab.procDmg) || 0) * awakenUptime;
        cdrSum += (Number(ab.cdr) || 0) * awakenUptime;
        castSpdSum += ((Number(ab.castSpd) || 0) + (Number(ab.chargeCastSpd) || 0) * chargeScale) * awakenUptime;
        basicAtkSpdSum += (Number(ab.basicAtkSpd) || 0) * awakenUptime;
      }
    });

    // Deferred: 暴君 — needs final crit rate. +1 層/秒、每次暴擊命中 -1 層；永恆移除缺陷 → 常駐 10 層
    let tyrantStacks = null;
    deferredRunes.forEach(({ rune }) => {
      if (rune.model !== 'tyrant') return;
      const hitsPerSec = 1 + 2 * prof.multiHitRate;
      const crNow = Math.min(100, Math.max(0, baseCR + crSum)) / 100;
      tyrantStacks = hasEternity ? 10 : tyrantAvgStacks(hitsPerSec * crNow);
      cdSum += 3.5 * tyrantStacks;
      dynamicNotes.push({
        id: rune.id,
        name: rune.shortName || rune.name,
        note: hasEternity
          ? '永恆：暴擊不掉層，常駐 10 層=暴傷+35%'
          : `每秒約 ${(hitsPerSec * crNow).toFixed(2)} 次暴擊命中 → 平均 ${tyrantStacks.toFixed(1)}/10 層（暴傷+${(3.5 * tyrantStacks).toFixed(1)}%）`,
      });
    });

    // -------------------------------------------------------------------------
    // Bucket 1: B [攻擊力乘區] — includes class passive ATK% baseline dilution
    // -------------------------------------------------------------------------
    const baseAtkPct = prof.baseAtkPct;
    // 武器符文主屬性（固定攻擊力）：面板攻擊力 = (角色固定攻擊 + 武器符文攻擊) × (1 + 攻擊力%)
    // 以「同強化等級 6★ 一般版」為基準 1.00；原型 / 8★ 高於 1，未裝武器低於 1
    const charAtkFlat = Math.max(0, Number(params.charAtkFlat ?? DEFAULT_CHAR_ATK_FLAT) || 0);
    const weaponEntry = equippedRunes.find((x) => x.rune.slot === 'weapon');
    const weaponBase = weaponEntry ? getRuneBaseStatFor(weaponEntry.rune, params) : null;
    const weaponBaseAtk = weaponBase ? weaponBase.value : 0;
    const weaponRefAtk =
      typeof Data.getReferenceWeaponAtk === 'function' ? Data.getReferenceWeaponAtk(params.runeEnhance || 0) : 550;
    const mFlatAtk =
      charAtkFlat + weaponRefAtk > 0 ? (charAtkFlat + weaponBaseAtk) / (charAtkFlat + weaponRefAtk) : 1;
    const calcMAtk = (extraAtk = 0) =>
      Math.max(0.5, (1 + (baseAtkPct + atkSum + extraAtk) / 100) / (1 + baseAtkPct / 100)) * mFlatAtk;
    const mAtk = calcMAtk(0);

    // -------------------------------------------------------------------------
    // Bucket 2: C [傷害與易傷乘區] = C_主動(含技能威力/隊伍增益基底) × C_易傷(同類取最高) × L_最終傷
    // -------------------------------------------------------------------------
    const partyDmgPct = combatMode === 'party' ? 20 : 0;
    const skillPowerMult = 1 + prof.skillPowerPct / 100;
    const baseActiveDmgDenom = skillPowerMult + (prof.passiveDmgPct + partyDmgPct) / 100;

    const maxVulnPct = vulnSources.reduce((m, x) => Math.max(m, x.val), 0);
    const maxArmorBreakPct = armorBreakSources.reduce((m, x) => Math.max(m, x.val), 0);
    // In 4/8-player raids, debuffs partially overlap with teammates' armor break / synergy debuffs
    const debuffPartyFactor = combatMode === 'party' ? 0.75 : 1.0;
    const effVulnPct = (maxVulnPct + maxArmorBreakPct) * debuffPartyFactor;
    const mVuln = 1 + effVulnPct / 100;
    const mFinalDmg = 1 + finalDmgSum / 100;

    const calcMDmg = (extraDmg = 0) => {
      const curActive =
        skillPowerMult * (1 + skillDmgSum / 100) +
        (prof.passiveDmgPct + partyDmgPct + dmgSum + extraDmg) / 100;
      return Math.max(0.5, (curActive / baseActiveDmgDenom) * mVuln * mFinalDmg);
    };
    const mDmg = calcMDmg(0);
    const baseDmgTotalPct = Math.round((baseActiveDmgDenom - 1) * 100);

    // -------------------------------------------------------------------------
    // Bucket 3: D [強化群乘區：強擊／連擊] — independent from C [給予傷害]
    // -------------------------------------------------------------------------
    const effHeavyRate = Math.min(1, Math.max(0.05, prof.heavyRate * (0.5 + 0.5 * weights.burst)));
    const effMultiRate = Math.min(1, Math.max(0.05, prof.multiHitRate * (0.5 + 0.5 * weights.multi)));
    const baseHitStatPct = 12; // ~1000 secondary stat / 8500 natural baseline
    const dBase =
      1 + effHeavyRate * (baseHitStatPct / 100) + effMultiRate * (baseHitStatPct / 100);

    const calcMHitType = (extraHeavy = 0, extraMulti = 0) => {
      const hTerm =
        effHeavyRate * ((1 + baseHitStatPct / 100) * (1 + (heavyDmgSum + extraHeavy) / 100) - 1);
      const mTerm =
        effMultiRate * ((1 + baseHitStatPct / 100) * (1 + (multiDmgSum + extraMulti) / 100) - 1);
      return Math.max(0.5, (1 + hTerm + mTerm) / dBase);
    };
    const mHitType = calcMHitType(0, 0);

    // -------------------------------------------------------------------------
    // Bucket 4: F [暴擊期望乘區] — Verified KR SNOMET Multiplicative Crit Damage:
    //   M_crit = (1.40 + CritStat/5000) * (1 + Σ符文暴傷%) = (baseCD/100) * (1 + cdSum/100)
    //   F = [1 + P_crit * (M_crit - 1)] / F_base
    // -------------------------------------------------------------------------
    const rawCR = baseCR + crSum;
    const critOvercap = Math.max(0, rawCR - 100);
    const effCR = Math.min(100, Math.max(0, rawCR));
    const effCD = (baseCD / 100) * (1 + cdSum / 100) * 100;
    const baseCritExpect = 1 + (Math.min(100, baseCR) / 100) * (baseCD / 100 - 1);

    const calcMCrit = (extraCR = 0, extraCD = 0) => {
      const cRate = Math.min(100, Math.max(0, rawCR + extraCR));
      const cMult = (baseCD / 100) * (1 + (cdSum + extraCD) / 100);
      const cExp = 1 + (cRate / 100) * (cMult - 1);
      return Math.max(0.5, cExp / baseCritExpect);
    };
    const mCrit = calcMCrit(0, 0);

    // -------------------------------------------------------------------------
    // Bucket 5: K [追擊與直傷乘區] — Exact extra-hit expectation (linear >100% -> 3rd hit) + proc share
    // -------------------------------------------------------------------------
    const effPursuitRate = pursuitSum + basicPursuitSum * prof.basicAtkShare;
    const effPursuitShare = Math.min(
      1.05,
      Math.max(0.5, prof.pursuitShare * (0.85 + 0.15 * weights.multi))
    );
    const basePursuitStatPct = 8; // ~1000 pursuit stat / 13000 baseline
    const kBase = 1 + (basePursuitStatPct / 100) * effPursuitShare;

    const calcMAdd = (extraPursuit = 0) => {
      const totalP = basePursuitStatPct + effPursuitRate + extraPursuit;
      const pursuitHitMult = 1 + pursuitExtraMultSum / 100;
      const kPursuit = (1 + (totalP / 100) * pursuitHitMult * effPursuitShare) / kBase;
      const procShare = (procDmgSum / 100) * 0.85;
      return Math.max(0.5, kPursuit + procShare);
    };
    const mAdd = calcMAdd(0);

    // -------------------------------------------------------------------------
    // Bucket 6: R [循環效率乘區：冷卻縮減·恢復 × 施法·蓄力·動作速度]
    // -------------------------------------------------------------------------
    const effBasicSpdPct = basicAtkSpdSum * prof.basicAtkShare;
    const calcMSpeed = (extraCdr = 0, extraCast = 0) => {
      const cR = (cdrSum + extraCdr) / 100;
      const sR = (castSpdSum + extraCast) / 100;
      const bR = basicAtkSpdSum / 100;
      const cdrFactor =
        cR >= 0
          ? 1 + (cR * prof.cdSensitivity) / (1 + 0.22 * cR)
          : Math.max(0.5, 1 + cR * prof.cdSensitivity);
      const castFactor =
        sR >= 0
          ? 1 + (sR * prof.castSensitivity) / (1 + 0.45 * sR)
          : Math.max(0.5, 1 + sR * prof.castSensitivity);
      const basicFactor =
        bR >= 0
          ? 1 + (bR * prof.basicAtkShare) / (1 + 0.45 * bR)
          : Math.max(0.5, 1 + bR * prof.basicAtkShare);
      return Math.max(0.5, cdrFactor * castFactor * basicFactor);
    };
    const mSpeed = calcMSpeed(0, 0);

    const totalMultiplier = mAtk * mDmg * mHitType * mCrit * mAdd * mSpeed;

    // Legacy summary aliases so all existing templates render cleanly
    const addDmgSum = effPursuitRate + procDmgSum;
    const speedSum = cdrSum + castSpdSum + effBasicSpdPct;
    const hitTypeSum = heavyDmgSum + multiDmgSum;

    // Exact finite-difference marginal gain per +10% stat in each of the 6 buckets
    const bestHitIsHeavy = effHeavyRate >= effMultiRate;
    const marginal = [
      {
        key: 'atk',
        label: 'B. 攻擊力乘區 (ATK%)',
        short: '攻擊力 %',
        sum: atkSum,
        mult: mAtk,
        gainPer10: (calcMAtk(10) / mAtk - 1) * 100,
      },
      {
        key: 'dmg',
        label: 'C. 傷害與易傷乘區 (DMG%)',
        short: '給予傷害 %',
        sum: dmgSum + skillDmgSum + effVulnPct,
        mult: mDmg,
        gainPer10: (calcMDmg(10) / mDmg - 1) * 100,
      },
      {
        key: 'hitType',
        label: 'D. 強擊／連擊強化乘區',
        short: bestHitIsHeavy ? '強擊傷害 %' : '連擊傷害 %',
        sum: hitTypeSum,
        mult: mHitType,
        gainPer10:
          ((bestHitIsHeavy ? calcMHitType(10, 0) : calcMHitType(0, 10)) / mHitType - 1) * 100,
      },
      {
        key: 'crit',
        label: 'F. 暴擊期望乘區 (乘算暴傷)',
        short: effCR >= 95 ? '暴擊傷害 %' : '暴擊率／暴傷',
        sum: crSum + cdSum * 0.5,
        mult: mCrit,
        gainPer10: ((effCR >= 95 ? calcMCrit(0, 10) : calcMCrit(5, 10)) / mCrit - 1) * 100,
      },
      {
        key: 'addDmg',
        label: 'K. 追擊與直傷乘區 (Pursuit)',
        short: '追加打擊率 %',
        sum: addDmgSum,
        mult: mAdd,
        gainPer10: (calcMAdd(10) / mAdd - 1) * 100,
      },
      {
        key: 'speed',
        label: 'R. 冷卻／讀條循環乘區',
        short: prof.cdSensitivity >= prof.castSensitivity ? '冷卻恢復 %' : '施法／蓄力速度 %',
        sum: speedSum,
        mult: mSpeed,
        gainPer10:
          ((prof.cdSensitivity >= prof.castSensitivity
            ? calcMSpeed(10, 0)
            : calcMSpeed(0, 10)) /
            mSpeed -
            1) *
          100,
      },
    ];

    return {
      equippedCount,
      duplicates: [...new Set(duplicates)],
      duplicateSlotKeys,
      offClassAccessories: [...new Set(offClassAccessories)],
      offClassSlotKeys,
      incompatibleRunes,
      incompatibleSlotKeys,
      hasRaidConflict,
      raidConflictNames: [...new Set(raidConflictNames)],
      hasDefect,
      hasEternity,
      hasFormless,
      hasAwakenArmor,
      hasAwakenEmblem,
      isBreakAwaken,
      hasBlindProphet,
      hasLongAwakenEmblem,
      awakenUptime,
      awakenTimeUptime,
      awakenCycleSec,
      awakenFightSec,
      hasSnowMountain,
      hasIceTrigger,
      hasWildfire,
      hasFireTrigger,
      hasLightningTrigger,
      hasPoisonTrigger,
      hasIncision,
      hasBleedTrigger,
      hasPhantom,
      hasMentalTrigger,
      hasDarkTrigger,
      hasHolyTrigger,
      hasCelestialGemini,
      erosionCount,
      hasEternalNight,
      hasEmerald,
      emeraldBoosts,
      hasGemini,
      geminiBoosts,
      dynamicNotes,
      formlessEffects,
      tyrantStacks,
      fightSec,
      ultIntervalSec,
      vulnSources,
      armorBreakSources,
      effVulnPct,
      baseAtkPct,
      charAtkFlat,
      weaponBase,
      weaponBaseAtk,
      weaponRefAtk,
      mFlatAtk,
      runeEnhance: params.runeEnhance || 0,
      baseDmgTotalPct,
      partyDmgPct,
      combatMode,
      critOvercap,
      totalMultiplier,
      atkSum,
      dmgSum,
      skillDmgSum,
      finalDmgSum,
      heavyDmgSum,
      multiDmgSum,
      hitTypeSum,
      effHeavyRate,
      effMultiRate,
      crSum,
      cdSum,
      rawCR,
      effCR,
      effCD,
      pursuitSum,
      basicPursuitSum,
      effPursuitRate,
      procDmgSum,
      addDmgSum,
      cdrSum,
      castSpdSum,
      basicAtkSpdSum,
      speedSum,
      mAtk,
      mDmg,
      mHitType,
      mCrit,
      mAdd,
      mSpeed,
      marginal,
    };
  }

  // ===========================================================================
  // 3. Visual Badges & Formatting Helpers
  // ===========================================================================
  function seasonBadgeStyle(season) {
    if (season === 'S2') return 'px-badge px-tone-info';
    if (season === 'S1') return 'px-badge px-tone-primary';
    return 'px-badge px-tone-neutral';
  }

  function rarityStyle(rarity) {
    if (rarity === 'mythic')
      return {
        badge: 'px-badge px-tone-danger',
        border: 'border-ruby/70',
        label: '神話',
      };
    if (rarity === 'legendary')
      return {
        badge: 'px-badge px-tone-gold',
        border: 'border-gold/70',
        label: '傳說',
      };
    if (rarity === 'unique')
      return {
        badge: 'px-badge px-tone-teal',
        border: 'border-jade/70',
        label: '獨特',
      };
    return {
      badge: 'px-badge px-tone-neutral',
      border: 'border-line',
      label: '史詩',
    };
  }

  function tagBadgeStyle(tag) {
    if (tag === '神話' || tag === 'T0' || tag === 'T0畢業') return 'px-badge px-tone-danger';
    if (tag === '覺醒' || tag === '覺醒套' || tag === '社群推薦') return 'px-badge px-tone-gold';
    if (tag === '缺陷' || tag === '永恆' || tag === '消缺陷') return 'px-badge px-tone-teal';
    if (tag === '團本' || tag === '侵蝕套' || tag === '侵蝕核心' || tag === '夜之祝福')
      return 'px-badge px-tone-info';
    return 'px-badge px-tone-neutral';
  }

  // 飾品排序：優先當季 → 社群推薦 Top 3 核心技能 → 高星等 → 社群推薦名次
  function compareAccessoriesByCommunity(a, b, preferredSeason) {
    if (preferredSeason && preferredSeason !== 'ALL' && preferredSeason !== 'S0_S1') {
      const aMatch = a.season === preferredSeason ? 1 : 0;
      const bMatch = b.season === preferredSeason ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
    }
    const aTop = (a.communityRank || 99) <= 3 ? 1 : 0;
    const bTop = (b.communityRank || 99) <= 3 ? 1 : 0;
    if (aTop !== bTop) return bTop - aTop;
    if ((b.star || 0) !== (a.star || 0)) return (b.star || 0) - (a.star || 0);
    return (a.communityRank || 99) - (b.communityRank || 99);
  }

  function formatRuneStatsBrief(r) {
    if (r.slot === 'accessory') {
      const rankLabel =
        r.communityRank && r.communityRank <= 3 ? `社群推薦 #${r.communityRank}` : '流派選配';
      return r.skillName ? `${rankLabel}・${r.skillName}` : `${rankLabel}・技能特化`;
    }
    const fmt = (label, v) => `${label}${v > 0 ? '+' : ''}${v}%`;
    const parts = [];
    if (r.atk) parts.push(fmt('攻', r.atk));
    if (r.dmg) parts.push(fmt('給傷', r.dmg));
    if (r.skillDmg) parts.push(fmt('技傷', r.skillDmg));
    if (r.chargeSkillDmg) parts.push(fmt('蓄力技傷', r.chargeSkillDmg));
    if (r.finalDmg) parts.push(fmt('終傷', r.finalDmg));
    if (r.vulnDmg) parts.push(fmt('易傷', r.vulnDmg));
    if (r.armorBreakDmg) parts.push(fmt('破甲', r.armorBreakDmg));
    if (r.heavyDmg) parts.push(fmt('強擊', r.heavyDmg));
    if (r.multiDmg) parts.push(fmt('連擊', r.multiDmg));
    if (r.critRate) parts.push(fmt('暴率', r.critRate));
    if (r.critDmg) parts.push(fmt('暴傷', r.critDmg));
    if (r.pursuitRate) parts.push(fmt('追擊', r.pursuitRate));
    if (r.basicPursuitRate) parts.push(fmt('普攻追', r.basicPursuitRate));
    if (r.procDmg) parts.push(fmt('直傷', r.procDmg));
    if (
      r.addDmg &&
      r.pursuitRate === undefined &&
      r.basicPursuitRate === undefined &&
      r.procDmg === undefined
    ) {
      parts.push(fmt('追傷', r.addDmg));
    }
    if (r.cdr) parts.push(fmt('冷卻', r.cdr));
    if (r.castSpd) parts.push(fmt('讀條/技速', r.castSpd));
    if (r.chargeCastSpd) parts.push(fmt('詠唱蓄力速', r.chargeCastSpd));
    if (r.basicAtkSpd) parts.push(fmt('普攻速', r.basicAtkSpd));
    if (
      r.speed &&
      r.cdr === undefined &&
      r.castSpd === undefined &&
      r.chargeCastSpd === undefined &&
      r.basicAtkSpd === undefined
    ) {
      parts.push(fmt('速冷', r.speed));
    }
    if (r.ultGauge) parts.push(fmt('絕招量條', r.ultGauge));
    if (r.awakenDur) parts.push(`覺醒${r.awakenDur}s`);
    if (r.awakenCdReduce) parts.push(`覺醒CD-${r.awakenCdReduce}s`);
    return parts.join('・') || '防禦／續航機制';
  }

  // ===========================================================================
  // 4. Character & 21-Class Switching Actions
  // ===========================================================================
  function selectCharacter(charId) {
    const st = getState();
    if (!st.characters.some((c) => c.id === charId)) return;
    st.selectedCharId = charId;
    Sync.saveState({ localOnly: true });
    renderAll();
  }

  function changeCharacterClass(newClassId) {
    const st = getState();
    const char = getActiveChar();
    const cls = Data.findClassById(newClassId);
    if (!char || !cls || char.classId === cls.id) return;

    const prevClassId = char.classId;
    const curSlots = getCharSlots(char.id);

    // Save snapshot of previous class loadout on this character
    saveCurrentCharSlotsSnapshot(char.id, prevClassId, curSlots);

    char.classId = cls.id;

    // Restore saved loadout for newClassId if one exists; otherwise keep universal slots & clear off-class accessories
    const savedForNewClass = st.charClassRunes?.[char.id]?.[cls.id];
    if (savedForNewClass && Object.keys(savedForNewClass).length > 0) {
      st.charRunes[char.id] = { ...savedForNewClass };
    } else {
      const nextSlots = {};
      Data.SLOT_DEFS.forEach((def) => {
        const rid = curSlots[def.key];
        if (!rid) return;
        const r = Data.findRuneById(rid);
        if (!r) return;
        if (def.type === 'accessory' && r.classId && r.classId !== cls.id) {
          return; // Auto-clear incompatible class accessories on fresh class switch
        }
        nextSlots[def.key] = rid;
      });

      // Auto-fill the 3 accessory slots from the class's current season preset if universal slots exist or empty
      const matchSeason =
        cls.introSeason === 'S2' && (seasonFilter === 'S0' || seasonFilter === 'S1')
          ? 'S2'
          : cls.introSeason === 'S1' && seasonFilter === 'S0'
          ? 'S1'
          : seasonFilter === 'ALL'
          ? 'S1'
          : seasonFilter;

      if (cls.introSeason === 'S2' && (seasonFilter === 'S0' || seasonFilter === 'S1')) {
        seasonFilter = 'S2';
      } else if (cls.introSeason === 'S1' && seasonFilter === 'S0') {
        seasonFilter = 'S1';
      }

      const preset =
        Data.RUNE_PRESETS.find((p) => p.classId === cls.id && p.season === matchSeason) ||
        Data.RUNE_PRESETS.find((p) => p.classId === cls.id);

      if (Object.keys(nextSlots).length === 0 && preset) {
        Object.assign(nextSlots, preset.slots);
      } else if (preset) {
        ['acc1', 'acc2', 'acc3'].forEach((ak) => {
          if (!nextSlots[ak] && preset.slots[ak]) nextSlots[ak] = preset.slots[ak];
        });
      }

      st.charRunes[char.id] = nextSlots;
      saveCurrentCharSlotsSnapshot(char.id, cls.id, nextSlots);
    }

    // Update character's default combat weights if user hasn't custom-locked them
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id].multiWeight = cls.defaultWeights.multi;
    st.charRuneParams[char.id].burstWeight = cls.defaultWeights.burst;
    delete top3CacheByChar[char.id];

    Sync.saveState();
    Sync.closeModal('classPickerModal');
    renderAll();
    Sync.showToast(`已將「${char.name}」切換為 ${cls.name}（已自動對應專屬飾品）`, 'emerald');
  }

  function setSeasonFilter(season) {
    seasonFilter = season;
    Object.keys(top3CacheByChar).forEach((k) => delete top3CacheByChar[k]);
    renderAll();
  }

  let showClassGuide = false;

  function toggleClassGuide() {
    showClassGuide = !showClassGuide;
    renderCharacterAndClassBar();
  }

  function setSubTab(tab) {
    activeSubTab = tab === 'recommend' ? 'presets' : tab;
    renderAll();
  }

  // ===========================================================================
  // 5. Render Unified Compact Character, Class & Sub-Tab Deck
  // ===========================================================================
  function renderCharacterAndClassBar() {
    const st = getState();
    const activeChar = getActiveChar();
    const activeCls = getActiveClass();
    const activeArch = Data.findArchetypeById(activeCls.archetype);

    // 1. Compact Single-Line Character Pill Strip
    const stripEl = document.getElementById('runeCharStrip');
    if (stripEl) {
      stripEl.innerHTML = st.characters
        .map((c) => {
          const isSel = c.id === activeChar.id;
          const cls = Data.findClassById(c.classId);
          const slots = getCharSlots(c.id);
          const stats = calcBuildStats(slots, { char: c, classId: cls.id });
          const ownedCount = getCharOwnedSet(c.id).size;
          return `
            <button type="button" aria-pressed="${isSel}" onclick="RunesApp.selectCharacter('${c.id}')" class="shrink-0 px-2.5 py-1.5 px-card ${
              isSel ? 'px-card-active' : ''
            } flex items-center gap-1.5 text-xs">
              <span class="font-extrabold truncate max-w-[96px]">${isSel ? '▶ ' : ''}${Sync.escapeHtml(c.name)}</span>
              <span class="inline-flex items-center shrink-0" title="${Sync.escapeHtml(cls.name)}">${Data.renderClassIcon(cls, 'w-4 h-4')}</span>
              <span class="text-[10px] font-mono font-extrabold px-1.5 py-0.5 px-badge px-tone-primary shrink-0">${stats.totalMultiplier.toFixed(2)}x</span>
              <span class="text-[10px] font-mono text-ink-muted shrink-0">持${ownedCount}</span>
            </button>
          `;
        })
        .join('');
      setTimeout(() => {
        Sync.ensureActiveChildVisible?.('runeCharStrip');
      }, 0);
    }

    // 2. Active Class Switcher (Leftmost Anchor) + On-Demand Build Guide Trigger
    const clsSummaryEl = document.getElementById('activeClassSummary');
    if (clsSummaryEl) {
      clsSummaryEl.innerHTML = `
        <button type="button" onclick="RunesApp.openClassPickerModal()" class="px-btn px-btn-primary px-2.5 py-1 text-xs font-bold flex items-center gap-1.5" title="切換此角色的職業（21 職）">
          ${Data.renderClassIcon(activeCls, 'w-4 h-4')}
          <span>${Sync.escapeHtml(activeCls.name)}</span>
          <span class="text-[10px] opacity-85">▾</span>
        </button>
        <button type="button" aria-expanded="${showClassGuide}" onclick="RunesApp.toggleClassGuide()" class="px-btn ${
          showClassGuide ? 'px-btn-info' : 'px-btn-neutral'
        } px-2 py-1 text-xs font-bold" title="檢視本職定位、推薦改造與星光稜晶">
          <span>養成</span>
        </button>
      `;
    }

    const guideEl = document.getElementById('classGuideDrawer');
    if (guideEl) {
      if (showClassGuide) {
        guideEl.classList.remove('hidden');
        guideEl.innerHTML = `
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 leading-relaxed">
            <span class="px-1.5 py-0.5 px-badge px-tone-neutral text-[10px] inline-flex items-center gap-1">${Data.renderArchetypeIcon(
              activeArch,
              'w-3.5 h-3.5'
            )}<span>${Sync.escapeHtml(activeArch.name)}・${Sync.escapeHtml(activeArch.armorType)}</span></span>
            ${
              activeCls.seasonBadge
                ? `<span class="px-1.5 py-0.5 text-[10px] ${seasonBadgeStyle(
                    activeCls.introSeason
                  )}">${Sync.escapeHtml(activeCls.seasonBadge)}</span>`
                : ''
            }
            <span>定位：<strong class="text-ink">${Sync.escapeHtml(activeCls.role)}</strong></span>
            <span>推薦改造：<strong class="font-mono text-mana-ink">${Sync.escapeHtml(activeCls.skillMod)}</strong></span>
            <span>星光稜晶：<strong class="text-gold-ink">${Sync.escapeHtml(activeCls.gemPriority)}</strong></span>
          </div>
        `;
      } else {
        guideEl.classList.add('hidden');
      }
    }

    // 3. Season Filter Buttons
    document.querySelectorAll('.rune-season-btn').forEach((btn) => {
      const isAct = btn.getAttribute('data-season') === seasonFilter;
      btn.className = `rune-season-btn px-btn ${
        isAct ? 'px-btn-primary' : 'px-btn-neutral'
      } px-2 py-1 text-xs font-bold shrink-0`;
      btn.setAttribute('aria-pressed', String(isAct));
    });

    // Season vs Class Intro Hint
    const seasonNoticeEl = document.getElementById('classSeasonNotice');
    if (seasonNoticeEl) {
      if (activeCls.introSeason === 'S2' && (seasonFilter === 'S0' || seasonFilter === 'S1')) {
        seasonNoticeEl.classList.remove('hidden');
        seasonNoticeEl.innerHTML = `
          <span>ℹ️ <strong>${Sync.escapeHtml(activeCls.name)}</strong> 為韓服 S2 職業，專屬 ★10 飾品位於 S2。</span>
          <button type="button" onclick="RunesApp.setSeasonFilter('S2')" class="px-btn px-btn-info px-2 py-0.5 text-xs shrink-0">切至 S2</button>
        `;
      } else if (activeCls.introSeason === 'S1' && seasonFilter === 'S0') {
        seasonNoticeEl.classList.remove('hidden');
        seasonNoticeEl.innerHTML = `
          <span>ℹ️ <strong>${Sync.escapeHtml(activeCls.name)}</strong> 為 S1 職業，專屬飾品位於 S1／S2。</span>
          <button type="button" onclick="RunesApp.setSeasonFilter('S1')" class="px-btn px-btn-primary px-2 py-0.5 text-xs shrink-0">切至 S1</button>
        `;
      } else {
        seasonNoticeEl.classList.add('hidden');
      }
    }

    // 4. 4 Dedicated Sub-Tab Buttons
    ['builder', 'presets', 'top3', 'codex'].forEach((key) => {
      const isAct = activeSubTab === key;
      const btn = document.getElementById(`btnSub_${key}`);
      const panel = document.getElementById(`panel_${key}`);
      if (btn) {
        btn.className = `px-2 sm:px-3 py-1 text-xs font-extrabold px-nav-tab truncate ${
          isAct ? 'px-nav-tab-active' : ''
        }`;
        btn.setAttribute('aria-selected', String(isAct));
      }
      if (panel) panel.classList.toggle('hidden', !isAct);
    });
  }

  // ===========================================================================
  // 6. 21-Class Selector Modal (6 Archetypes Grid)
  // ===========================================================================
  function openClassPickerModal() {
    renderClassPickerModal();
    Sync.openModal('classPickerModal');
  }

  function renderClassPickerModal() {
    const activeChar = getActiveChar();
    const savedClassMap = getState().charClassRunes?.[activeChar.id] || {};
    const bodyEl = document.getElementById('classPickerBody');
    if (!bodyEl) return;

    bodyEl.innerHTML = Data.ARCHETYPES.map((arch) => {
      const classes = Data.CLASSES.filter((c) => c.archetype === arch.id);
      return `
        <div class="space-y-2">
          <div class="flex items-center justify-between border-b-2 border-line pb-1">
            <span class="text-xs font-bold text-ink inline-flex items-center gap-1.5">${Data.renderArchetypeIcon(
              arch,
              'w-4 h-4'
            )}<span>${Sync.escapeHtml(arch.name)}</span></span>
            <span class="text-[10px] font-bold text-ink-muted">${Sync.escapeHtml(arch.armorType)}</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            ${classes
              .map((cls) => {
                const isCur = cls.id === activeChar.classId;
                const hasSaved =
                  !isCur && savedClassMap[cls.id] && Object.keys(savedClassMap[cls.id]).length > 0;
                return `
                  <button type="button" aria-pressed="${isCur}" onclick="RunesApp.changeCharacterClass('${cls.id}')" class="text-left p-2.5 px-card ${
                    isCur ? 'px-card-active' : ''
                  }">
                    <div class="flex items-center justify-between gap-1">
                      <span class="inline-flex items-center justify-center w-6 h-6">${Data.renderClassIcon(
                        cls,
                        'w-6 h-6'
                      )}</span>
                      <div class="flex items-center gap-1">
                        ${
                          cls.seasonBadge
                            ? `<span class="text-[9px] font-mono px-1 py-0.5 ${seasonBadgeStyle(
                                cls.introSeason
                              )}">${cls.introSeason}</span>`
                            : ''
                        }
                        ${
                          isCur
                            ? '<span class="text-[9px] font-bold px-1 py-0.5 bg-mana-btn text-white border border-line-strong">▶ 目前</span>'
                            : hasSaved
                            ? '<span class="text-[9px] px-1 py-0.5 px-badge px-tone-info">有配裝</span>'
                            : ''
                        }
                      </div>
                    </div>
                    <div class="mt-1.5 text-xs sm:text-sm font-bold truncate">${Sync.escapeHtml(cls.name)}</div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  // ===========================================================================
  // 7. Sub-Tab A: 10-Slot Builder, 6 Buckets & Progressive Dilution Diagnostics
  // ===========================================================================
  function renderSlotCard(def, slotMap, stats, activeCls) {
    const rid = slotMap[def.key];
    const r = rid ? Data.findRuneById(rid) : null;
    if (!r) {
      const hint = def.type === 'accessory' ? `＋ ${activeCls.name}飾品` : '＋ 選擇符文';
      return `
        <button type="button" onclick="RunesApp.openRunePicker('${def.key}')" class="w-full text-left p-2 px-socket-empty">
          <div class="text-[10px] font-bold">${Sync.escapeHtml(def.shortLabel || def.label)}</div>
          <div class="text-xs font-bold mt-0.5">${Sync.escapeHtml(hint)}</div>
        </button>
      `;
    }

    const rs = rarityStyle(r.rarity);
    const isDup = stats.duplicateSlotKeys.has(def.key);
    const isOffClass = stats.offClassSlotKeys.has(def.key);
    const isIncompat = Boolean(stats.incompatibleSlotKeys && stats.incompatibleSlotKeys.has(def.key));
    const borderCls = isDup || isOffClass || isIncompat ? 'border-ruby' : rs.border;
    const isCrossSeason = seasonFilter !== 'ALL' && r.season !== seasonFilter;

    const params = stats.params || getCharParams(getActiveChar()?.id);
    const base = getRuneBaseStatFor(r, params);
    const isProto = Boolean(base && base.tierLabel === '6★原型');
    const baseLine = base
      ? `<div class="text-[10px] font-mono mt-0.5 truncate ${r.hasPrototype ? 'pr-11' : ''} ${r.slot === 'weapon' ? 'text-ink-sub' : 'text-ink-muted'}" title="${Sync.escapeHtml(
          `${base.tierLabel} 主屬性（強化 +${base.level}）${r.slot === 'weapon' ? '：計入攻擊力乘區' : '：不影響輸出'}${base.verified ? '' : '｜S2 台版尚無資料，暫以 8★ 估算'}`
        )}">${Sync.escapeHtml(`${base.tierLabel} ${base.label} +${base.value}${base.verified ? '' : '?'}`)}</div>`
      : '';
    const protoBtn = r.hasPrototype
      ? `<button type="button" onclick="RunesApp.toggleRunePrototype('${r.id}')" aria-pressed="${isProto}" title="切換是否為台版「原型：」版本（主屬性約 +8.5%）" class="absolute right-1 bottom-1 px-btn ${isProto ? 'px-btn-primary' : 'px-btn-neutral'} px-1.5 py-0 text-[10px] font-bold">原型</button>`
      : '';

    return `
      <div class="relative">
      <button type="button" onclick="RunesApp.openRunePicker('${def.key}')" class="w-full text-left p-2 px-socket-filled ${borderCls}">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10px] font-bold text-ink-muted truncate">${Sync.escapeHtml(def.shortLabel || def.label)}</span>
          <div class="flex items-center gap-1 shrink-0">
            ${isCrossSeason ? `<span class="text-[9px] font-mono px-1 ${seasonBadgeStyle(r.season)}">${r.season}</span>` : ''}
            <span class="text-[10px] px-1.5 ${rs.badge}">${rs.label}</span>
          </div>
        </div>
        <div class="mt-0.5 text-xs sm:text-sm font-extrabold truncate">
          ${Sync.escapeHtml(r.shortName || r.name)}
        </div>
        <div class="text-[10px] text-ink-sub mt-0.5 truncate">
          ${
            isDup
              ? '<span class="text-ruby-ink font-bold">[重複不生效]</span>'
              : isOffClass
              ? `<span class="text-ruby-ink font-bold">[非${Sync.escapeHtml(activeCls.name)}飾品]</span>`
              : isIncompat
              ? '<span class="text-ruby-ink font-bold">[本職無法觸發]</span>'
              : Sync.escapeHtml(formatRuneStatsBrief(r))
          }
        </div>
        ${baseLine}
      </button>
      ${protoBtn}
      </div>
    `;
  }

  function renderBuilderTab() {
    const char = getActiveChar();
    const cls = getActiveClass();
    const slotMap = getCharSlots(char.id);
    const params = getCharParams(char.id);
    const stats = calcBuildStats(slotMap, { char, classId: cls.id, params });

    // Base param inputs, combat mode toggle & collapsed drawer summary
    const crInput = document.getElementById('baseCritRateInput');
    const cdInput = document.getElementById('baseCritDmgInput');
    if (crInput) crInput.value = params.baseCritRate;
    if (cdInput) cdInput.value = params.baseCritDmg;
    const atkFlatInput = document.getElementById('charAtkFlatInput');
    const enhInput = document.getElementById('runeEnhanceInput');
    if (atkFlatInput) atkFlatInput.value = params.charAtkFlat;
    if (enhInput) enhInput.value = params.runeEnhance;

    const isParty = stats.combatMode === 'party';
    const btnParty = document.getElementById('btnCombatParty');
    const btnSolo = document.getElementById('btnCombatSolo');
    if (btnParty && btnSolo) {
      btnParty.className = `px-btn ${isParty ? 'px-btn-primary' : 'px-btn-neutral'} px-2.5 py-1.5 text-xs font-bold`;
      btnSolo.className = `px-btn ${!isParty ? 'px-btn-primary' : 'px-btn-neutral'} px-2.5 py-1.5 text-xs font-bold`;
      btnParty.setAttribute('aria-pressed', String(isParty));
      btnSolo.setAttribute('aria-pressed', String(!isParty));
    }

    const drawerSummaryEl = document.getElementById('combatDrawerSummary');
    if (drawerSummaryEl) {
      drawerSummaryEl.textContent = `${isParty ? '組隊' : '單人'}・${stats.fightSec} 秒・暴率 ${params.baseCritRate}% / 暴傷 ${params.baseCritDmg}%`;
    }
    const fightBtnWrap = document.getElementById('fightDurationButtons');
    if (fightBtnWrap) {
      fightBtnWrap.innerHTML = FIGHT_DURATION_PRESETS.map((p) => {
        const on = stats.fightSec === p.sec;
        return `<button type="button" onclick="RunesApp.setFightDuration(${p.sec})" aria-pressed="${on}" class="px-btn ${on ? 'px-btn-primary' : 'px-btn-neutral'} px-2 py-1 text-[11px] font-bold">${p.label}</button>`;
      }).join('');
    }

    const baselineTagEl = document.getElementById('combatBaselineTag');
    if (baselineTagEl) {
      baselineTagEl.textContent = `${isParty ? '組隊' : '單人'}｜基攻+${stats.baseAtkPct}%・傷+${stats.baseDmgTotalPct}%`;
    }

    const accHeaderEl = document.getElementById('accSectionHeader');
    if (accHeaderEl) {
      accHeaderEl.textContent = `${cls.name}專屬飾品 (3 格・技能變化依社群推薦，不計入倍率)`;
    }

    // Conflict & Error Alerts
    const alerts = [];
    if (stats.duplicates.length > 0) {
      alerts.push(
        `同名重複（${stats.duplicates.join('、')}）：重複格不疊加，已自動排除計分。`
      );
    }
    if (stats.hasRaidConflict) {
      const names = stats.raidConflictNames.length
        ? `（${stats.raidConflictNames.join('、')}）`
        : '';
      alerts.push(
        `塔巴勒塔斯團本符文${names}唯一效果互斥，遊戲內不可同時裝備。`
      );
    }
    if (stats.offClassAccessories.length > 0) {
      alerts.push(
        `非「${cls.name}」專屬飾品（${stats.offClassAccessories.join('、')}），請點擊替換。`
      );
    }
    if (stats.incompatibleRunes && stats.incompatibleRunes.length > 0) {
      const descList = stats.incompatibleRunes.map((x) => `${x.name}：${x.reason}`).join('；');
      alerts.push(
        `「${cls.name}」無法觸發（${descList}），該符文效果已計為 0%，請點擊替換。`
      );
    }

    const alertEl = document.getElementById('runeConflictAlert');
    if (alertEl) {
      if (alerts.length > 0) {
        alertEl.innerHTML = alerts.map((a) => `<div>[注意] ${Sync.escapeHtml(a)}</div>`).join('');
        alertEl.classList.remove('hidden');
      } else {
        alertEl.classList.add('hidden');
      }
    }

    // Render 10 slots
    document.getElementById('runeSlotsPrimary').innerHTML = Data.SLOT_DEFS.filter(
      (d) => d.group === 'primary'
    )
      .map((d) => renderSlotCard(d, slotMap, stats, cls))
      .join('');

    document.getElementById('runeSlotsArmor').innerHTML = Data.SLOT_DEFS.filter(
      (d) => d.group === 'armor'
    )
      .map((d) => renderSlotCard(d, slotMap, stats, cls))
      .join('');

    document.getElementById('runeSlotsAccessory').innerHTML = Data.SLOT_DEFS.filter(
      (d) => d.group === 'accessory'
    )
      .map((d) => renderSlotCard(d, slotMap, stats, cls))
      .join('');

    // Summary Card
    document.getElementById('runeEquippedCountBadge').textContent = `${stats.equippedCount} / 10 格`;
    document.getElementById('runeTotalMultiplier').textContent = `${stats.totalMultiplier.toFixed(2)}x`;
    document.getElementById('runeTotalGainPct').textContent = `+${(
      (stats.totalMultiplier - 1) *
      100
    ).toFixed(1)}%`;

    // Active Synergy Chips
    const synChips = [];
    if (stats.hasAwakenEmblem) {
      const upPct = Math.round(stats.awakenUptime * 100);
      if (stats.hasAwakenArmor) {
        synChips.push(
          `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">覺醒翻倍 (${upPct}%${
            stats.hasBlindProphet && !stats.isBreakAwaken ? '・盲眼' : ''
          })</span>`
        );
      } else if (stats.hasBlindProphet && !stats.isBreakAwaken) {
        synChips.push(
          `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">盲眼加速 (${upPct}%)</span>`
        );
      }
      if (stats.awakenSplit) {
        const sp = stats.awakenSplit;
        const labelPrefix = stats.isBreakAwaken ? '破防覺醒' : '覺醒';
        const tip = stats.isBreakAwaken
          ? `${stats.awakenFightSec} 秒戰鬥：無防備攻擊（怪物破防）時才覺醒，預估約 ${BOSS_FIRST_BREAK_SEC} 秒首破、每 ${BOSS_BREAK_INTERVAL_SEC} 秒破防一次（木樁／無破防王則為 0%），覺醒時間占 ${upPct}%。覺醒中 ${sp.onTotal.toFixed(2)}x／平時 ${sp.offTotal.toFixed(2)}x，分段加權 = ${stats.totalMultiplier.toFixed(2)}x`
          : `${stats.awakenFightSec} 秒戰鬥：開場即覺醒，每 ${stats.awakenCycleSec} 秒一次，覺醒時間占 ${upPct}%。覺醒中 ${sp.onTotal.toFixed(2)}x／平時 ${sp.offTotal.toFixed(2)}x，分段加權 = ${stats.totalMultiplier.toFixed(2)}x（未假設爆發對齊）`;
        synChips.push(
          `<span title="${Sync.escapeHtml(tip)}" class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">${labelPrefix} ${upPct}%：${sp.onTotal.toFixed(2)}x／平時 ${sp.offTotal.toFixed(2)}x</span>`
        );
      }
    }
    if (stats.hasSnowMountain && stats.hasIceTrigger) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">雪山冰凍常駐</span>`
      );
    }
    if (stats.hasWildfire && stats.hasFireTrigger) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">野火灼燒常駐</span>`
      );
    }
    if (stats.hasIncision && stats.hasBleedTrigger) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">切割創傷常駐</span>`
      );
    }
    if (stats.hasPhantom && stats.hasMentalTrigger) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">幻影破甲常駐</span>`
      );
    }
    if (stats.hasGemini && stats.geminiBoosts.length > 0) {
      const detail = stats.geminiBoosts.map((b) => `${b.name}：${b.detail}`).join('\n');
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub cursor-help" title="雙子星：疊層效果每次多疊 1 層\n${Sync.escapeHtml(detail)}">雙子疊層加倍 (${stats.geminiBoosts.length}顆)</span>`
      );
    }
    if (stats.formlessEffects.length > 0) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">無形：${Sync.escapeHtml(stats.formlessEffects.join('／'))}</span>`
      );
    }
    if (stats.hasDefect && stats.hasEternity) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">永恆消缺陷</span>`
      );
    }
    if (stats.erosionCount > 0 && stats.hasEternalNight) {
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub">侵蝕聯動 (${stats.erosionCount}件)</span>`
      );
    }
    if (stats.hasEmerald && stats.emeraldBoosts.length > 0) {
      const detail = stats.emeraldBoosts
        .map((b) => (b.note ? `${b.name}：${b.n}→${b.needed} 次，${b.note}` : `${b.name}：${b.n}→${b.needed} 次，覆蓋率 ${Math.round(b.from * 100)}%→${Math.round(b.to * 100)}%`))
        .join('\n');
      synChips.push(
        `<span class="px-1.5 py-0.5 border border-hero-accent/60 bg-black/35 text-[10px] font-bold text-hero-sub cursor-help" title="翡翠森林：計數效果每次多計 1 次\n${Sync.escapeHtml(detail)}">翡翠加速計數 (${stats.emeraldBoosts.length}顆)</span>`
      );
    }
    const synBar = document.getElementById('activeSynergyBar');
    if (synBar) {
      synBar.innerHTML = synChips.join('');
      synBar.classList.toggle('hidden', synChips.length === 0);
    }

    // 6 Consolidated Multiplicative Bucket Bars
    const dmgSubParts = [`傷+${stats.dmgSum.toFixed(0)}%`];
    if (stats.skillDmgSum > 0.4) dmgSubParts.push(`技+${stats.skillDmgSum.toFixed(0)}%`);
    if (stats.effVulnPct > 0.4) dmgSubParts.push(`易+${stats.effVulnPct.toFixed(0)}%`);
    if (stats.finalDmgSum > 0.4) dmgSubParts.push(`終+${stats.finalDmgSum.toFixed(0)}%`);

    const bars = [
      {
        label: 'B. 攻擊力',
        sub: `+${stats.atkSum.toFixed(0)}%｜基${stats.baseAtkPct}%${
          stats.weaponBase ? `｜武${stats.weaponBaseAtk}` : '｜未裝武器'
        }`,
        mult: stats.mAtk,
        color: 'bg-ruby',
      },
      {
        label: 'C. 傷害×易傷',
        sub: `${dmgSubParts.join('・')}｜基${stats.baseDmgTotalPct}%`,
        mult: stats.mDmg,
        color: 'bg-gold',
      },
      {
        label: 'D. 強／連擊',
        sub: `強+${stats.heavyDmgSum.toFixed(0)}%・連+${stats.multiDmgSum.toFixed(0)}%`,
        mult: stats.mHitType,
        color: 'bg-jade',
      },
      {
        label: 'F. 暴擊期望',
        sub: `率${stats.effCR.toFixed(1)}%${stats.critOvercap > 0 ? `(溢${stats.critOvercap.toFixed(0)}%)` : ''}・傷${stats.effCD.toFixed(0)}%`,
        mult: stats.mCrit,
        color: 'bg-mana',
      },
      {
        label: 'K. 追擊／直傷',
        sub: `追+${stats.effPursuitRate.toFixed(1)}%${stats.procDmgSum > 0.4 ? `・直+${stats.procDmgSum.toFixed(0)}%` : ''}`,
        mult: stats.mAdd,
        color: 'bg-crystal',
      },
      {
        label: 'R. 冷卻／讀條',
        sub: `CD${stats.cdrSum >= 0 ? '+' : ''}${stats.cdrSum.toFixed(0)}%・速+${stats.castSpdSum.toFixed(0)}%`,
        mult: stats.mSpeed,
        color: 'bg-mana',
      },
    ];

    document.getElementById('runeMultiplierBars').innerHTML = bars
      .map((b) => {
        const pct = Math.min(100, Math.max(4, (b.mult - 1) * 120));
        return `
          <div>
            <div class="flex items-center justify-between text-xs mb-0.5 gap-2">
              <span class="font-bold truncate">${b.label} <span class="font-normal text-[11px] text-ink-muted">(${b.sub})</span></span>
              <span class="font-mono font-extrabold shrink-0">${b.mult.toFixed(2)}x</span>
            </div>
            <div class="px-gauge-track px-gauge-track-sm">
              <div class="px-gauge-fill ${b.color}" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // Progressive Dilution & Synergy Diagnostics (Critical alerts & primary action upfront; secondary notes collapsed)
    const sortedMarginal = [...stats.marginal].sort((a, b) => b.gainPer10 - a.gainPer10);
    const bestNext = sortedMarginal[0];
    const mostDiluted = sortedMarginal[sortedMarginal.length - 1];
    const criticalTips = [];
    const secondaryTips = [];

    if (stats.critOvercap > 0.5) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-danger block w-full font-normal"><strong>[警告] 暴率溢出 ${stats.critOvercap.toFixed(1)}%：</strong>總暴率達 ${stats.rawCR.toFixed(1)}%，建議改換乘算暴傷或追擊符文。</div>`
      );
    }
    if (stats.vulnSources.length > 1) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[注意] 敵易傷重疊：</strong>${Sync.escapeHtml(
          stats.vulnSources.map((x) => x.name).join('、')
        )} 同類易傷僅取最高值不疊加。</div>`
      );
    }
    if (stats.armorBreakSources.length > 1) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[注意] 破甲重疊：</strong>${Sync.escapeHtml(
          stats.armorBreakSources.map((x) => x.name).join('、')
        )} 防具破壞不重複疊加。</div>`
      );
    }
    if (stats.hasSnowMountain && !stats.hasIceTrigger) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[提示] 雪山缺冰凍源：</strong>建議搭配「結晶／迴盪震怒／凜冽寒冬／調和」常駐 +16% 追擊。</div>`
      );
    }
    if (stats.hasWildfire && !stats.hasFireTrigger) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[提示] 野火缺灼燒源：</strong>建議搭配「烈焰／迴盪震怒／燃燒餘燼／調和」常駐 +14% 暴率。</div>`
      );
    }
    if (stats.hasAwakenArmor && !stats.hasAwakenEmblem) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[提示] 覺醒套未觸發：</strong>請搭配具「覺醒」標籤的徽章以啟動翻倍。</div>`
      );
    }
    if (stats.isBreakAwaken && stats.hasBlindProphet) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[提示] 盲眼預言者無效減 CD：</strong>無情掠食者需等怪物破防（無防備攻擊）才觸發覺醒，受限於破防間隔而非徽章 90s 冷卻，建議改搭「遙遠之光／破碎天空／龜裂之地／山脈君主」等命中觸發徽章。</div>`
      );
    }

    secondaryTips.push(
      `<div class="text-[11px] text-ink-sub"><strong>最易稀釋：${mostDiluted.short}</strong>（目前 ${mostDiluted.mult.toFixed(2)}x，再 +10% 僅提升 +${mostDiluted.gainPer10.toFixed(2)}%）。</div>`
    );
    if (stats.hasDefect && !stats.hasEternity) {
      secondaryTips.push(
        `<div class="text-[11px] text-ink-sub"><strong>缺陷提醒：</strong>搭配 S1 神話「永恆」或 S2「無形」可消除負面副作用。</div>`
      );
    }
    if (stats.erosionCount > 0 && !stats.hasEternalNight) {
      secondaryTips.push(
        `<div class="text-[11px] text-ink-sub"><strong>侵蝕提示：</strong>搭配徽章「永恆之夜」可提高 2 階翻倍覆蓋率。</div>`
      );
    }
    if (stats.hasGemini && stats.geminiBoosts.length === 0) {
      criticalTips.push(
        `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[提示] 雙子星缺疊層符文：</strong>目前只吃到施法／技能速度+7%，建議搭配「劍舞+／黎明+／黃昏／晨星／西沉之月／天體排列／天穹熔爐／黑暗預兆」等疊層符文（雙子不影響計數符文）。</div>`
      );
    }
    if (stats.dynamicNotes.length > 0) {
      const list = stats.dynamicNotes
        .map((d) => `<li><strong>${Sync.escapeHtml(d.name)}</strong>：${Sync.escapeHtml(d.note)}</li>`)
        .join('');
      secondaryTips.push(
        `<div class="text-[11px] text-ink-sub"><strong>動態機制（戰鬥 ${stats.fightSec} 秒、絕招約每 ${Math.round(stats.ultIntervalSec)} 秒）：</strong><ul class="list-disc pl-4 mt-0.5 space-y-0.5">${list}</ul></div>`
      );
    }
    if (stats.hasEmerald) {
      if (stats.emeraldBoosts.length > 0) {
        const list = stats.emeraldBoosts
          .map(
            (b) =>
              b.note
                ? `${Sync.escapeHtml(b.name)} ${b.n}→${b.needed} 次（${Sync.escapeHtml(b.note)}）`
                : `${Sync.escapeHtml(b.name)} ${b.n}→${b.needed} 次（覆蓋率 ${Math.round(b.from * 100)}%→${Math.round(b.to * 100)}%）`
          )
          .join('、');
        secondaryTips.push(
          `<div class="text-[11px] text-ink-sub"><strong>翡翠森林聯動：</strong>計數效果每次多計 1 次，已計入 ${list}。</div>`
        );
      } else {
        criticalTips.push(
          `<div class="p-2 px-badge px-tone-gold block w-full font-normal"><strong>[提示] 翡翠森林缺計數符文：</strong>目前只吃到常駐給傷，建議搭配「岩石監視者／蒼翠巨木／水晶花瓣／木鹿／妖精群」等計數符文（翡翠不影響疊層符文）。</div>`
        );
      }
    }

    document.getElementById('runeDilutionReport').innerHTML = `
      ${criticalTips.join('')}
      <div class="p-2 px-badge px-tone-primary block w-full font-normal">
        <strong>優先補強：${bestNext.short}</strong>（目前 ${bestNext.mult.toFixed(2)}x，每 +10% 實質總傷 <strong>+${bestNext.gainPer10.toFixed(2)}%</strong>）
      </div>
      <details class="px-drawer px-slot">
        <summary class="px-2.5 py-1.5 flex items-center justify-between text-[11px] font-bold text-ink-sub">
          <span>次要稀釋與機制提示 (${secondaryTips.length})</span>
          <span class="px-drawer-chevron text-[10px] text-ink-muted"></span>
        </summary>
        <div class="p-2.5 space-y-1.5">
          ${secondaryTips.join('')}
        </div>
      </details>
    `;
  }

  function updateBaseParam(key, val) {
    const st = getState();
    const char = getActiveChar();
    let num = Math.max(0, Number(val) || 0);
    if (key === 'runeEnhance') num = Math.min(Data.RUNE_MAX_ENHANCE || 20, Math.round(num));
    if (key === 'charAtkFlat') num = Math.min(100000, Math.round(num));
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id][key] = num;
    st.charRuneParams[char.id].formulaMigrated = true;
    st.runeParams[key] = num;
    st.runeParams.formulaMigrated = true;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    renderAll();
  }

  function setCombatMode(mode) {
    const nextMode = mode === 'solo' ? 'solo' : 'party';
    const st = getState();
    const char = getActiveChar();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id].combatMode = nextMode;
    st.runeParams.combatMode = nextMode;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    renderAll();
  }

  function setFightDuration(sec) {
    const next = Math.max(10, Math.min(3600, Number(sec) || DEFAULT_FIGHT_SEC));
    const st = getState();
    const char = getActiveChar();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id].fightDuration = next;
    st.runeParams.fightDuration = next;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    renderAll();
  }

  function toggleRunePrototype(runeId) {
    const r = Data.findRuneById(runeId);
    if (!r || !r.hasPrototype) return;
    const st = getState();
    const char = getActiveChar();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    const cur = { ...(st.charRuneParams[char.id].protoRunes || {}) };
    if (cur[runeId]) delete cur[runeId];
    else cur[runeId] = true;
    st.charRuneParams[char.id].protoRunes = cur;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    renderAll();
    Sync.showToast(`${r.shortName || r.name}：${cur[runeId] ? '已設為原型版本' : '已設為一般版本'}`, 'teal');
  }

  function applyCritStatPreset(critStat) {
    const panel = Data.convertCritStatToPanel(critStat, 2); // +2% minor card/title bonus
    const st = getState();
    const char = getActiveChar();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id].baseCritRate = panel.critRate;
    st.charRuneParams[char.id].baseCritDmg = panel.critDmg;
    st.charRuneParams[char.id].formulaMigrated = true;
    st.runeParams.baseCritRate = panel.critRate;
    st.runeParams.baseCritDmg = panel.critDmg;
    st.runeParams.formulaMigrated = true;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    renderAll();
    Sync.showToast(
      `已套用暴擊能力值 ${panel.critStat} 換算（暴率 ${panel.critRate}%／基礎暴傷 ${panel.critDmg}%）`,
      'teal'
    );
  }

  function clearCurrentCharRunes() {
    const char = getActiveChar();
    const cls = getActiveClass();
    Sync.openConfirmModal(
      '清空符文配置',
      `確定要清空「${char.name}（${cls.name}）」目前的 10 格符文配置嗎？`,
      () => {
        const st = getState();
        st.charRunes[char.id] = {};
        saveCurrentCharSlotsSnapshot(char.id, cls.id, {});
        Sync.saveState();
        renderAll();
        Sync.showToast('已清空目前角色的符文配置', 'slate');
      }
    );
  }

  // ===========================================================================
  // 8. Single-Slot Swap Picker Modal (Sorted by Δ Expected DMG %)
  // ===========================================================================
  function openRunePicker(slotKey) {
    currentPickSlotKey = slotKey;
    const def = Data.SLOT_DEFS.find((d) => d.key === slotKey);
    const cls = getActiveClass();
    const titleEl = document.getElementById('runePickerTitle');
    if (titleEl) {
      titleEl.textContent =
        def?.type === 'accessory'
          ? `替換${cls.name}飾品：${def.label}`
          : `替換符文比較：${def ? def.label : slotKey}`;
    }
    const searchEl = document.getElementById('runePickerSearch');
    if (searchEl) searchEl.value = '';
    const crossEl = document.getElementById('chkPickerCrossSeason');
    if (crossEl) crossEl.checked = pickerCrossSeason;

    renderRunePickerList();
    Sync.openModal('runePickerModal');
  }

  function togglePickerCrossSeason(flag) {
    pickerCrossSeason = Boolean(flag);
    renderRunePickerList();
  }

  function equipRuneToSlot(slotKey, runeId) {
    const char = getActiveChar();
    const cls = getActiveClass();
    const slots = getCharSlots(char.id);
    if (runeId) slots[slotKey] = runeId;
    else delete slots[slotKey];
    saveCurrentCharSlotsSnapshot(char.id, cls.id, slots);
    Sync.saveState();
    Sync.closeModal('runePickerModal');
    renderAll();
  }

  function unequipPickedSlot() {
    if (!currentPickSlotKey) return;
    equipRuneToSlot(currentPickSlotKey, null);
  }

  function renderRunePickerList() {
    const def = Data.SLOT_DEFS.find((d) => d.key === currentPickSlotKey);
    if (!def) return;
    const char = getActiveChar();
    const cls = getActiveClass();
    const kw = (document.getElementById('runePickerSearch')?.value || '').trim().toLowerCase();
    const currentSlots = getCharSlots(char.id);
    const params = getCharParams(char.id);
    const currentTotal = calcBuildStats(currentSlots, { char, classId: cls.id, params }).totalMultiplier;

    const hintEl = document.getElementById('runePickerSeasonHint');
    if (hintEl) {
      const seasonText =
        seasonFilter === 'ALL' || pickerCrossSeason ? '全部賽季 (S0+S1+S2)' : `${seasonFilter} 賽季`;
      hintEl.innerHTML =
        def.type === 'accessory'
          ? `<span class="inline-flex items-center gap-1 flex-wrap">自動篩選：${Data.renderClassIcon(
              cls,
              'w-3.5 h-3.5'
            )}<span>${Sync.escapeHtml(cls.name)}專屬飾品｜${Sync.escapeHtml(seasonText)}（技能變化依社群推薦排序，不計入倍率）</span></span>`
          : Sync.escapeHtml(`目前顯示：通用${def.shortLabel}｜${seasonText}`);
    }

    const otherEquippedIds = new Set(
      Object.entries(currentSlots)
        .filter(([k]) => k !== currentPickSlotKey)
        .map(([, v]) => v)
    );
    const otherEquippedRaidGroups = new Set(
      Array.from(otherEquippedIds)
        .map((id) => Data.findRuneById(id)?.raidExclusiveGroup)
        .filter(Boolean)
    );
    const otherEquippedAccKeys = new Set(
      Array.from(otherEquippedIds)
        .map((id) => Data.findRuneById(id)?.accKey)
        .filter(Boolean)
    );
    const isAccPicker = def.type === 'accessory';

    const candidates = Data.OFFICIAL_RUNES.filter((r) => r.slot === def.type)
      .filter((r) => (isAccPicker ? r.classId === cls.id : true))
      .filter((r) => seasonFilter === 'ALL' || pickerCrossSeason || r.season === seasonFilter)
      .filter(
        (r) =>
          !kw ||
          r.name.toLowerCase().includes(kw) ||
          (r.krName || '').toLowerCase().includes(kw) ||
          (r.desc || '').toLowerCase().includes(kw) ||
          (r.tags || []).some((t) => t.toLowerCase().includes(kw)) ||
          formatRuneStatsBrief(r).toLowerCase().includes(kw)
      )
      .map((r) => {
        const isDup =
          otherEquippedIds.has(r.id) || Boolean(r.accKey && otherEquippedAccKeys.has(r.accKey));
        const candidateStats = isAccPicker
          ? null
          : calcBuildStats({ ...currentSlots, [currentPickSlotKey]: r.id }, { char, classId: cls.id, params });
        const newTotal = isAccPicker ? currentTotal : candidateStats.totalMultiplier;
        const deltaPct = isAccPicker ? 0 : (newTotal / currentTotal - 1) * 100;
        const incompatEntry = candidateStats?.incompatibleRunes?.find(
          (x) => x.slotKey === currentPickSlotKey
        );
        const isIncompat = Boolean(incompatEntry);
        const incompatReason = incompatEntry?.reason || '';
        const isRaidConflict = Boolean(
          r.raidExclusiveGroup &&
            !otherEquippedIds.has(r.id) &&
            otherEquippedRaidGroups.has(r.raidExclusiveGroup)
        );
        return {
          rune: r,
          newTotal,
          deltaPct,
          isCurrent: currentSlots[currentPickSlotKey] === r.id,
          isDup,
          isIncompat,
          incompatReason,
          isRaidConflict,
        };
      })
      .sort((a, b) =>
        isAccPicker
          ? Number(b.isCurrent) - Number(a.isCurrent) ||
            Number(a.isDup) - Number(b.isDup) ||
            compareAccessoriesByCommunity(a.rune, b.rune, seasonFilter)
          : Number(a.isIncompat) - Number(b.isIncompat) || b.deltaPct - a.deltaPct
      );

    const listEl = document.getElementById('runePickerList');
    if (!listEl) return;

    if (candidates.length === 0) {
      listEl.innerHTML = `
        <div class="text-center py-8 text-xs text-ink-muted space-y-2">
          <div>找不到符合條件的符文（可勾選上方「顯示跨賽季符文」檢視其他賽季）</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = candidates
      .map(({ rune, deltaPct, isCurrent, isDup, isIncompat, incompatReason, isRaidConflict }) => {
        const rs = rarityStyle(rune.rarity);
        const deltaCls = isIncompat
          ? 'px-badge px-tone-danger'
          : deltaPct > 0.05
          ? 'px-badge px-tone-primary'
          : deltaPct < -0.05
          ? 'px-badge px-tone-danger'
          : 'px-badge px-tone-neutral';

        const tagsHtml = (rune.tags || [])
          .map(
            (t) =>
              `<span class="text-[10px] px-1.5 py-0.5 ${tagBadgeStyle(t)}">#${Sync.escapeHtml(
                t
              )}</span>`
          )
          .join('');

        return `
          <button type="button" onclick="RunesApp.equipRuneToSlot('${currentPickSlotKey}', '${rune.id}')" class="w-full text-left p-3 px-card ${
            isCurrent ? 'px-card-active' : ''
          } flex items-center justify-between gap-2.5">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] font-mono px-1.5 ${seasonBadgeStyle(
                  rune.season
                )}">${rune.season}★${rune.star}</span>
                <span class="text-[10px] px-1.5 ${rs.badge}">${rs.label}</span>
                <span class="text-xs sm:text-sm font-extrabold">${Sync.escapeHtml(rune.name)}</span>
                <span class="text-[11px] text-ink-muted">${Sync.escapeHtml(rune.krName || '')}</span>
                ${isCurrent ? '<span class="text-[10px] font-extrabold text-mana-ink">（▶ 目前裝備）</span>' : ''}
                ${isIncompat ? '<span class="text-[10px] font-bold px-1.5 py-0.5 px-badge px-tone-danger">[本職無法觸發]</span>' : ''}
                ${isDup ? '<span class="text-[10px] font-bold text-ruby-ink">他格已裝（不疊加）</span>' : ''}
                ${isRaidConflict ? '<span class="text-[10px] font-bold text-gold-ink">團本互斥</span>' : ''}
              </div>
              <div class="text-[11px] font-bold text-ink mt-1">
                ${Sync.escapeHtml(formatRuneStatsBrief(rune))}
                ${
                  isAccPicker
                    ? '<span class="text-[10px] font-normal text-ink-muted ml-1">（技能變化・不計入倍率）</span>'
                    : isIncompat
                    ? `<span class="text-[10px] font-bold text-ruby-ink ml-1">（${Sync.escapeHtml(
                        incompatReason || '本職無法觸發・覆蓋率 0%'
                      )}）</span>`
                    : `<span class="text-[10px] font-normal text-ink-muted ml-1">（覆蓋率 ${Math.round(
                        (rune.uptime || 1) * 100
                      )}%）</span>`
                }
              </div>
              ${rune.desc ? `<div class="text-[11px] text-ink-sub mt-0.5 leading-relaxed">${Sync.escapeHtml(rune.desc)}</div>` : ''}
              ${tagsHtml ? `<div class="flex flex-wrap gap-1 mt-1.5">${tagsHtml}</div>` : ''}
            </div>
            ${
              isAccPicker
                ? `<div class="shrink-0 text-right">
                    <span class="px-2 py-1 text-[11px] font-extrabold ${
                      rune.communityRank === 1
                        ? 'px-badge px-tone-gold'
                        : (rune.communityRank || 99) <= 3
                        ? 'px-badge px-tone-primary'
                        : 'px-badge px-tone-neutral'
                    }">
                      ${(rune.communityRank || 99) <= 3 ? `社群推薦 #${rune.communityRank}` : '流派選配'}
                    </span>
                    <div class="text-[10px] text-ink-muted mt-0.5">技能特化</div>
                  </div>`
                : `<div class="shrink-0 text-right">
                    <span class="px-2.5 py-1 font-mono text-xs font-extrabold ${deltaCls}">
                      ${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(2)}%
                    </span>
                    <div class="text-[10px] text-ink-muted mt-0.5">Δ 期望總傷</div>
                  </div>`
            }
          </button>
        `;
      })
      .join('');
  }

  // ===========================================================================
  // 9A. Sub-Tab B: 1-Click Class Meta Presets (With Per-Char Completion & Diff)
  // ===========================================================================
  function applyPreset(presetId) {
    const preset = Data.RUNE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const st = getState();
    const char = getActiveChar();
    if (preset.classId && char.classId !== preset.classId) {
      char.classId = preset.classId;
    }
    // Equip into simulation panel ONLY; never mutate charOwnedRunes
    st.charRunes[char.id] = { ...preset.slots };
    saveCurrentCharSlotsSnapshot(char.id, char.classId, preset.slots);
    Sync.saveState();
    activeSubTab = 'builder';
    renderAll();
    Sync.showToast(`已套用流派範本「${preset.title}」（未變更角色持有清單）`, 'emerald');
  }

  function setPresetSortMode(mode) {
    presetSortMode = mode === 'owned' || mode === 'mult' ? mode : 'default';
    renderPresetsTab();
  }

  function togglePresetShowAllSeasons(flag) {
    presetShowAllSeasons = Boolean(flag);
    renderPresetsTab();
  }

  function renderPresetsTab() {
    const char = getActiveChar();
    const cls = getActiveClass();
    const params = getCharParams(char.id);
    const ownedSet = getCharOwnedSet(char.id);

    const presetHeaderEl = document.getElementById('presetClassHeader');
    if (presetHeaderEl) {
      presetHeaderEl.innerHTML = `<span class="inline-flex items-center gap-1.5">${Data.renderClassIcon(
        cls,
        'w-4 h-4'
      )}<span>${Sync.escapeHtml(cls.name)} 流派範本</span></span>`;
    }
    const hintEl = document.getElementById('presetCharOwnerHint');
    if (hintEl) {
      hintEl.textContent = `比對：${char.name} (持有 ${ownedSet.size})`;
    }
    const sortSel = document.getElementById('presetSortSelect');
    if (sortSel) sortSel.value = presetSortMode;
    const chkAllSeasons = document.getElementById('chkPresetAllSeasons');
    if (chkAllSeasons) chkAllSeasons.checked = presetShowAllSeasons;

    const classPresets = Data.RUNE_PRESETS.filter(
      (p) =>
        p.classId === cls.id &&
        (presetShowAllSeasons || seasonFilter === 'ALL' || p.season === seasonFilter)
    ).map((p, origIdx) => {
      const stCalc = calcBuildStats(p.slots, { char, classId: cls.id, params });
      const slotEntries = Data.SLOT_DEFS.map((d) => ({
        def: d,
        rune: p.slots[d.key] ? Data.findRuneById(p.slots[d.key]) : null,
      })).filter((e) => e.rune);
      const totalSlots = slotEntries.length || 10;
      const ownedCount = slotEntries.filter((e) => ownedSet.has(e.rune.id)).length;
      const missingNames = slotEntries
        .filter((e) => !ownedSet.has(e.rune.id))
        .map((e) => e.rune.shortName || e.rune.name);
      return { preset: p, origIdx, stCalc, slotEntries, totalSlots, ownedCount, missingNames };
    });

    if (presetSortMode === 'owned') {
      classPresets.sort(
        (a, b) =>
          b.ownedCount - a.ownedCount ||
          b.stCalc.totalMultiplier - a.stCalc.totalMultiplier ||
          a.origIdx - b.origIdx
      );
    } else if (presetSortMode === 'mult') {
      classPresets.sort(
        (a, b) => b.stCalc.totalMultiplier - a.stCalc.totalMultiplier || a.origIdx - b.origIdx
      );
    }

    const presetGrid = document.getElementById('runePresetGrid');
    if (!presetGrid) return;

    if (classPresets.length === 0) {
      presetGrid.innerHTML = `
        <div class="col-span-full p-5 text-center text-xs text-ink-muted px-socket-empty">
          ${Sync.escapeHtml(cls.name)} 在 ${seasonFilter} 無獨立範本（可勾選右上角「跨賽季」檢視全賽季配裝）。
        </div>
      `;
      return;
    }

    presetGrid.innerHTML = classPresets
      .map(({ preset: p, stCalc, slotEntries, totalSlots, ownedCount, missingNames }) => {
        const isComplete = ownedCount >= totalSlots && totalSlots > 0;
        const compBadgeCls = isComplete
          ? 'px-badge px-tone-primary'
          : ownedCount >= 7
          ? 'px-badge px-tone-gold'
          : 'px-badge px-tone-neutral';
        const compLabel = isComplete
          ? `✓ 本角已湊齊 ${ownedCount}/${totalSlots}`
          : `本角已湊齊 ${ownedCount}/${totalSlots}`;

        const slotChipsHtml = slotEntries
          .map(({ rune }) => {
            const hasIt = ownedSet.has(rune.id);
            const name = Sync.escapeHtml(rune.shortName || rune.name);
            return hasIt
              ? `<span class="inline-block px-1.5 py-0.5 text-[11px] font-bold px-badge px-tone-primary">✓ ${name}</span>`
              : `<span class="inline-block px-1.5 py-0.5 text-[11px] text-ink-muted border border-line bg-surface">${name}</span>`;
          })
          .join(' ');

        const missingHtml = isComplete
          ? `<div class="text-[11px] font-bold text-mana-ink">✓ 【${Sync.escapeHtml(
              char.name
            )}】已湊齊全部符文，可直接成型！</div>`
          : `<div class="text-[11px] text-ink-muted leading-snug">缺 ${
              missingNames.length
            } 顆：<span class="text-ruby-ink font-semibold">${Sync.escapeHtml(
              missingNames.join('、')
            )}</span></div>`;

        return `
          <div class="p-3 px-slot flex flex-col justify-between gap-2">
            <div class="space-y-1.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                  <span class="text-[10px] font-mono px-1.5 py-0.5 shrink-0 ${seasonBadgeStyle(
                    p.season
                  )}">${p.season}</span>
                  <h3 class="text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5">${Data.renderClassIcon(
                    p.classId || cls,
                    'w-4 h-4'
                  )}<span>${Sync.escapeHtml(p.title)}</span></h3>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 ${compBadgeCls}">${compLabel}</span>
                  <span class="font-mono text-xs font-extrabold px-2 py-0.5 px-badge px-tone-primary">${stCalc.totalMultiplier.toFixed(
                    2
                  )}x</span>
                </div>
              </div>
              ${missingHtml}
              <details class="px-drawer bg-panel border border-line text-[11px]">
                <summary class="px-2 py-1 flex items-center justify-between font-bold text-ink-sub">
                  <span>10 格符文明細與流派說明</span>
                  <span class="px-drawer-chevron text-[10px] text-ink-muted"></span>
                </summary>
                <div class="p-2 space-y-1.5">
                  <div class="flex flex-wrap gap-1">${slotChipsHtml}</div>
                  <p class="text-ink-sub leading-relaxed">${Sync.escapeHtml(p.desc)}</p>
                </div>
              </details>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-line gap-2">
              <span class="text-[10px] font-mono text-ink-muted truncate">攻+${stCalc.atkSum.toFixed(
                0
              )}%・傷+${stCalc.dmgSum.toFixed(0)}%・暴率${stCalc.effCR.toFixed(
          0
        )}%・追+${stCalc.effPursuitRate.toFixed(0)}%</span>
              <button type="button" onclick="RunesApp.applyPreset('${p.id}')" class="px-btn px-btn-primary px-2.5 py-1 text-xs font-extrabold shrink-0">
                套用試算
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // ===========================================================================
  // 9B. Sub-Tab C: Per-Character Owned Runes, Pinned Must-Equip & Top 3 Solver
  // ===========================================================================
  function applyComputedCombo(idx) {
    const char = getActiveChar();
    const combo =
      top3CacheByChar[char.id]?.results?.[idx]?.slotMap || window.__mabiTop3Combos?.[idx];
    if (!combo) return;
    const st = getState();
    st.charRunes[char.id] = { ...combo };
    saveCurrentCharSlotsSnapshot(char.id, char.classId, combo);
    Sync.saveState();
    activeSubTab = 'builder';
    renderAll();
    Sync.showToast(`已將最佳 TOP ${idx + 1} 組合套用至「${char.name}」！`, 'emerald');
  }

  function toggleTop3CrossSeason(flag) {
    top3IncludeCrossSeason = Boolean(flag);
    const char = getActiveChar();
    if (char) delete top3CacheByChar[char.id];
    renderTop3Tab(false);
  }

  function setOwnedViewFilter(mode) {
    ownedViewFilter =
      mode === 'owned' || mode === 'unowned' || mode === 'pinned' ? mode : 'all';
    renderTop3Tab(false);
  }

  function setOwnedSeasonFilter(seasonMode) {
    const valid = ['ALL', 'S0_S1', 'S0', 'S1', 'S2'];
    ownedSeasonFilter = valid.includes(seasonMode) ? seasonMode : 'ALL';
    renderTop3Tab(false);
  }

  function setOwnedAttrFilter(kind, val) {
    if (kind === 'slot') ownedSlotFilter = val || 'all';
    else if (kind === 'rarity') ownedRarityFilter = val || 'all';
    else if (kind === 'tag') ownedTagFilter = val || 'all';
    renderTop3Tab(false);
  }

  function resetOwnedFilters() {
    ownedSeasonFilter = 'ALL';
    ownedViewFilter = 'all';
    ownedSlotFilter = 'all';
    ownedRarityFilter = 'all';
    ownedTagFilter = 'all';
    const searchEl = document.getElementById('ownedRuneSearch');
    if (searchEl) searchEl.value = '';
    const slotEl = document.getElementById('ownedSlotFilter');
    if (slotEl) slotEl.value = 'all';
    const rarEl = document.getElementById('ownedRarityFilter');
    if (rarEl) rarEl.value = 'all';
    const tagEl = document.getElementById('ownedTagFilter');
    if (tagEl) tagEl.value = 'all';
    renderTop3Tab(false);
  }

  function matchesRuneTagFilter(r, tagFilter) {
    if (!tagFilter || tagFilter === 'all') return true;
    const tags = r.tags || [];
    if (tagFilter === '覺醒系') {
      return tags.includes('覺醒') || tags.includes('覺醒套');
    }
    if (tagFilter === '缺陷永恆') {
      return tags.includes('缺陷') || tags.includes('永恆');
    }
    if (tagFilter === '侵蝕夜祝') {
      return (
        tags.includes('侵蝕套') ||
        tags.includes('侵蝕核心') ||
        tags.includes('夜之祝福')
      );
    }
    if (tagFilter === '團本') {
      return tags.includes('團本');
    }
    if (tagFilter === '追擊連擊') {
      const st = r.stats || {};
      const desc = String(r.desc || '');
      return (
        tags.some((t) => t.includes('追擊') || t.includes('連擊') || t.includes('多段')) ||
        Number(st.addHitRate || 0) > 0 ||
        Number(st.addDmg || 0) > 0 ||
        Number(st.multiDmg || 0) > 0 ||
        desc.includes('追加打擊') ||
        desc.includes('追擊') ||
        desc.includes('連擊')
      );
    }
    return true;
  }

  function getOwnedChecklistSeasonPriority() {
    if (seasonFilter === 'S2') return { S2: 0, S1: 1, S0: 2 };
    if (seasonFilter === 'S0') return { S0: 0, S1: 1, S2: 2 };
    return { S1: 0, S0: 1, S2: 2 };
  }

  function getFilteredOwnedChecklistPool(char, cls) {
    const ownedSet = getCharOwnedSet(char?.id);
    const pinnedSet = getCharPinnedSet(char?.id);
    const kw = (document.getElementById('ownedRuneSearch')?.value || '').trim().toLowerCase();
    const seasonRank = getOwnedChecklistSeasonPriority();
    const rarityRank = { mythic: 0, legendary: 1, unique: 2 };

    // Full cross-season base pool applicable to this character's active class
    const classApplicable = Data.OFFICIAL_RUNES.filter(
      (r) => r.slot !== 'accessory' || r.classId === cls.id
    );

    const filtered = classApplicable.filter((r) => {
      if (ownedSeasonFilter === 'S0_S1') {
        if (r.season !== 'S0' && r.season !== 'S1') return false;
      } else if (ownedSeasonFilter !== 'ALL' && r.season !== ownedSeasonFilter) {
        return false;
      }
      if (ownedSlotFilter !== 'all' && r.slot !== ownedSlotFilter) return false;
      if (ownedRarityFilter !== 'all' && r.rarity !== ownedRarityFilter) return false;
      if (!matchesRuneTagFilter(r, ownedTagFilter)) return false;

      if (ownedViewFilter === 'owned' && !ownedSet.has(r.id)) return false;
      if (ownedViewFilter === 'unowned' && ownedSet.has(r.id)) return false;
      if (ownedViewFilter === 'pinned' && !pinnedSet.has(r.id)) return false;

      if (
        kw &&
        !r.name.toLowerCase().includes(kw) &&
        !(r.shortName || '').toLowerCase().includes(kw) &&
        !(r.krName || '').toLowerCase().includes(kw) &&
        !(r.desc || '').toLowerCase().includes(kw) &&
        !String(r.season || '').toLowerCase().includes(kw) &&
        !(r.tags || []).some((t) => t.toLowerCase().includes(kw)) &&
        !formatRuneStatsBrief(r).toLowerCase().includes(kw)
      ) {
        return false;
      }
      return true;
    });

    const sorted = filtered
      .map((r, idx) => ({ r, idx }))
      .sort(
        (a, b) =>
          (seasonRank[a.r.season] ?? 9) - (seasonRank[b.r.season] ?? 9) ||
          (rarityRank[a.r.rarity] ?? 9) - (rarityRank[b.r.rarity] ?? 9) ||
          a.idx - b.idx
      )
      .map((x) => x.r);

    return { classApplicable, filtered: sorted };
  }

  function updateWeightSlider(kind, val) {
    const st = getState();
    const char = getActiveChar();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    const num = Number(val) || 1.0;
    if (kind === 'multi') st.charRuneParams[char.id].multiWeight = num;
    else st.charRuneParams[char.id].burstWeight = num;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    const mLbl = document.getElementById('weightMultiLabel');
    const bLbl = document.getElementById('weightBurstLabel');
    if (mLbl && kind === 'multi') mLbl.textContent = `${num.toFixed(2)}x`;
    if (bLbl && kind === 'burst') bLbl.textContent = `${num.toFixed(2)}x`;
    const params = getCharParams(char.id);
    const sumEl = document.getElementById('top3SettingsSummary');
    if (sumEl) {
      sumEl.textContent = `${top3IncludeCrossSeason ? '含跨季過渡' : '僅限本季'}・連打 ${params.multiWeight.toFixed(2)}x / 強打 ${params.burstWeight.toFixed(2)}x`;
    }
  }

  function resetWeightsToClassDefault() {
    const st = getState();
    const char = getActiveChar();
    const cls = getActiveClass();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id].multiWeight = cls.defaultWeights.multi;
    st.charRuneParams[char.id].burstWeight = cls.defaultWeights.burst;
    delete top3CacheByChar[char.id];
    Sync.saveState();
    renderTop3Tab(false);
    Sync.showToast(`已套用「${cls.name}」推薦輸出權重`, 'teal');
  }

  function toggleOwnedRune(runeId, rerenderCodex = false) {
    const char = getActiveChar();
    if (!char) return;
    const set = getCharOwnedSet(char.id);
    if (set.has(runeId)) set.delete(runeId);
    else set.add(runeId);
    setCharOwnedSet(char.id, set);
    Sync.saveState();
    renderCharacterAndClassBar();
    if (rerenderCodex) renderCodexTab();
    else renderTop3Tab(false);
  }

  function togglePinnedRune(runeId) {
    const char = getActiveChar();
    const cls = getActiveClass();
    const r = Data.findRuneById(runeId);
    if (!char || !r) return;

    if (r.slot === 'accessory' && r.classId && r.classId !== cls.id) {
      Sync.showToast(`此飾品非「${cls.name}」專屬，無法鎖定為本職必帶`, 'rose');
      return;
    }

    const ownedSet = getCharOwnedSet(char.id);
    if (!ownedSet.has(runeId)) {
      ownedSet.add(runeId);
      setCharOwnedSet(char.id, ownedSet);
    }

    const pinnedSet = getCharPinnedSet(char.id);
    if (pinnedSet.has(runeId)) {
      pinnedSet.delete(runeId);
      setCharPinnedSet(char.id, pinnedSet);
      Sync.saveState();
      renderCharacterAndClassBar();
      renderTop3Tab(false);
      return;
    }

    // Slot-cap & raid-conflict guardrails for active pins on this character/class
    const activePinnedRunes = Array.from(pinnedSet)
      .map((id) => Data.findRuneById(id))
      .filter(
        (pr) =>
          pr &&
          (pr.slot !== 'accessory' || pr.classId === cls.id) &&
          (top3IncludeCrossSeason || seasonFilter === 'ALL' || pr.season === seasonFilter)
      );

    if (r.slot === 'weapon') {
      activePinnedRunes
        .filter((pr) => pr.slot === 'weapon')
        .forEach((pr) => pinnedSet.delete(pr.id));
    } else if (r.slot === 'emblem') {
      activePinnedRunes
        .filter((pr) => pr.slot === 'emblem')
        .forEach((pr) => pinnedSet.delete(pr.id));
    } else if (r.slot === 'armor') {
      if (r.raidExclusiveGroup) {
        activePinnedRunes
          .filter((pr) => pr.slot === 'armor' && pr.raidExclusiveGroup === r.raidExclusiveGroup)
          .forEach((pr) => pinnedSet.delete(pr.id));
      }
      const curArmors = Array.from(pinnedSet)
        .map((id) => Data.findRuneById(id))
        .filter(
          (pr) =>
            pr &&
            pr.slot === 'armor' &&
            (top3IncludeCrossSeason || seasonFilter === 'ALL' || pr.season === seasonFilter)
        );
      if (curArmors.length >= 5) {
        Sync.showToast('防具最多僅能鎖定 5 顆必帶符文，請先取消其中一顆', 'rose');
        return;
      }
    } else if (r.slot === 'accessory') {
      const curAccs = activePinnedRunes.filter((pr) => pr.slot === 'accessory');
      if (curAccs.length >= 3) {
        Sync.showToast('飾品最多僅能鎖定 3 顆必帶符文，請先取消其中一顆', 'rose');
        return;
      }
    }

    pinnedSet.add(runeId);
    setCharPinnedSet(char.id, pinnedSet);
    Sync.saveState();
    renderCharacterAndClassBar();
    renderTop3Tab(false);
    Sync.showToast(`已將「${r.shortName || r.name}」設為 ${char.name} 的必帶符文`, 'teal');
  }

  function clearAllPinnedRunes() {
    const char = getActiveChar();
    if (!char) return;
    setCharPinnedSet(char.id, new Set());
    Sync.saveState();
    renderTop3Tab(false);
    Sync.showToast(`已清空「${char.name}」的必帶鎖定條件`, 'slate');
  }

  function importEquippedToOwned() {
    const char = getActiveChar();
    if (!char) return;
    const slots = getCharSlots(char.id);
    const ownedSet = getCharOwnedSet(char.id);
    let added = 0;
    Object.values(slots).forEach((rid) => {
      if (rid && Data.findRuneById(rid) && !ownedSet.has(rid)) {
        ownedSet.add(rid);
        added++;
      }
    });
    setCharOwnedSet(char.id, ownedSet);
    Sync.saveState();
    renderCharacterAndClassBar();
    renderTop3Tab(false);
    if (added > 0) {
      Sync.showToast(`已將「${char.name}」目前穿戴的 ${added} 顆符文匯入持有清單！`, 'emerald');
    } else {
      Sync.showToast(`「${char.name}」目前穿戴的符文皆已在持有清單中`, 'teal');
    }
  }

  function selectAllVisibleOwnedRunes(flag) {
    const char = getActiveChar();
    const cls = getActiveClass();
    if (!char) return;
    const { filtered } = getFilteredOwnedChecklistPool(char, cls);
    if (filtered.length === 0) {
      Sync.showToast('目前篩選範圍內沒有可操作的符文', 'slate');
      return;
    }
    const set = getCharOwnedSet(char.id);
    if (flag) {
      let added = 0;
      filtered.forEach((r) => {
        if (!set.has(r.id)) {
          set.add(r.id);
          added++;
        }
      });
      setCharOwnedSet(char.id, set);
      Sync.saveState();
      renderCharacterAndClassBar();
      renderTop3Tab(false);
      Sync.showToast(
        `已全選目前篩選範圍共 ${filtered.length} 顆符文（新增 ${added} 顆）`,
        'emerald'
      );
      return;
    }

    const toRemove = filtered.filter((r) => set.has(r.id));
    if (toRemove.length === 0) {
      Sync.showToast('目前篩選範圍內尚無已持有的符文', 'slate');
      return;
    }

    Sync.openConfirmModal(
      '清空篩選持有標記',
      `確定要移除「${char.name}」在目前篩選範圍內的 ${toRemove.length} 顆持有符文標記嗎？`,
      () => {
        const latestSet = getCharOwnedSet(char.id);
        toRemove.forEach((r) => latestSet.delete(r.id));
        setCharOwnedSet(char.id, latestSet);
        Sync.saveState();
        renderCharacterAndClassBar();
        renderTop3Tab(false);
        Sync.showToast(`已移除「${char.name}」在篩選範圍內的 ${toRemove.length} 顆持有標記`, 'slate');
      }
    );
  }

  function runBestCombinationSearch() {
    const char = getActiveChar();
    const cls = getActiveClass();
    const params = getCharParams(char.id);
    const weights = {
      multi: params.multiWeight,
      burst: params.burstWeight,
    };
    const ownedSet = getCharOwnedSet(char.id);
    const pinnedSet = getCharPinnedSet(char.id);

    const pool = Data.OFFICIAL_RUNES.filter((r) => {
      if (!ownedSet.has(r.id)) return false;
      if (r.slot === 'accessory' && r.classId !== cls.id) return false;
      if (!top3IncludeCrossSeason && seasonFilter !== 'ALL' && r.season !== seasonFilter) {
        return false;
      }
      return true;
    });

    const byType = {
      weapon: pool.filter((r) => r.slot === 'weapon'),
      emblem: pool.filter((r) => r.slot === 'emblem'),
      armor: pool.filter((r) => r.slot === 'armor'),
      accessory: pool.filter((r) => r.slot === 'accessory'),
    };

    // Extract active pinned must-equip runes within this character's pool
    const pinnedWeapons = byType.weapon.filter((r) => pinnedSet.has(r.id)).slice(0, 1);
    const pinnedEmblems = byType.emblem.filter((r) => pinnedSet.has(r.id)).slice(0, 1);
    const pinnedArmors = [];
    const seenPinRaidGrp = new Set();
    byType.armor
      .filter((r) => pinnedSet.has(r.id))
      .forEach((r) => {
        if (pinnedArmors.length >= 5) return;
        if (r.raidExclusiveGroup) {
          if (seenPinRaidGrp.has(r.raidExclusiveGroup)) return;
          seenPinRaidGrp.add(r.raidExclusiveGroup);
        }
        pinnedArmors.push(r);
      });
    const pinnedAccs = [];
    const seenPinAccKeys = new Set();
    byType.accessory
      .filter((r) => pinnedSet.has(r.id))
      .sort((a, b) => compareAccessoriesByCommunity(a, b, seasonFilter))
      .forEach((r) => {
        if (pinnedAccs.length >= 3) return;
        const ak = r.accKey || r.id;
        if (seenPinAccKeys.has(ak)) return;
        seenPinAccKeys.add(ak);
        pinnedAccs.push(r);
      });

    // Synergy & class-trait context awareness in candidate pre-scoring so incompatible runes are excluded and partner runes are never pruned
    const traits = getClassTraits(cls.id);
    const chargeScale = Math.min(1, (traits.chargeCastShare ?? 0.35) / 0.75);
    const innate = new Set(traits.innateStatuses || []);
    const poolIdSet = new Set(pool.map((r) => r.id));
    const prof = cls.profile || {
      baseAtkPct: 14,
      heavyRate: 0.6,
      multiHitRate: 0.7,
      basicAtkShare: 0.15,
      cdSensitivity: 0.72,
      castSensitivity: 0.52,
    };
    const fightSec = Math.max(10, Number(params.fightDuration ?? DEFAULT_FIGHT_SEC) || DEFAULT_FIGHT_SEC);
    const combatMode = params.combatMode || 'party';
    const poolTriggers = detectStatusTriggers(poolIdSet, pool, cls.id, traits);
    const poolHasAwakenEmblem = byType.emblem.some((r) => (r.tags || []).includes('覺醒') || r.awakenDur);
    const poolHasHitAwakenEmblem = byType.emblem.some(
      (r) => ((r.tags || []).includes('覺醒') || r.awakenDur) && r.awakenTrigger !== 'break'
    );
    const poolHasDefect = pool.some((r) => (r.tags || []).includes('缺陷') || r.hasDefect);
    const poolHasEternity = poolIdSet.has('s1_a_eternity');
    const poolHasFormless = poolIdSet.has('s2_a_formless');
    const poolHasEmerald = poolIdSet.has('s1_a_emerald');
    const poolAccumCount = pool.filter((r) => (r.tags || []).includes('計數') && r.id !== 's1_a_emerald').length;
    const poolHasGemini = poolIdSet.has('s1_a_gemini');
    const poolStackCount = pool.filter((r) => r.stackRule === 'stack' && r.id !== 's1_a_gemini').length;
    const pMulti = Math.min(1, Math.max(0.05, prof.multiHitRate * (0.5 + 0.5 * weights.multi)));
    const pHeavy = Math.min(1, Math.max(0.05, prof.heavyRate * (0.5 + 0.5 * weights.burst)));
    const poolDynCtx = {
      fightSec,
      ultIntervalSec: BASE_ULT_INTERVAL_SEC,
      hasGemini: poolHasGemini,
      hasEmerald: poolHasEmerald,
      hasEternity: poolHasEternity,
      combatMode,
      classId: cls.id,
      traits,
      prof,
      ...poolTriggers,
      pMulti,
      pHeavy,
      erosionCount: pool.filter((r) => (r.tags || []).includes('侵蝕套')).length,
      hasCurseRune: pool.some((r) => r.id !== 's2_a_formless' && (r.tags || []).includes('詛咒高傷')),
      hasDragonSet: pool.some((r) => (r.tags || []).includes('龍紋章套')),
    };

    const scoreSingle = (r) => {
      const dyn = r.model ? runDynamicModel(r, poolDynCtx) : null;
      if (dyn && (dyn.hardIncompatible || dyn.up === 0)) return -999;

      let src = dyn?.stats ? { ...r, ...dyn.stats } : r;
      let up = dyn?.up !== undefined ? dyn.up : Number(r.uptime ?? 1);
      if (r.model === 'tyrant') {
        const estCr = Math.min(1, Math.max(0, ((params.baseCritRate ?? 28) + 18) / 100));
        const estStacks = poolHasEternity ? 10 : tyrantAvgStacks((1 + 2 * prof.multiHitRate) * estCr);
        src = { ...r, critDmg: 3.5 * estStacks };
        up = 1;
      }
      if (r.id === 's1_a_snowmountain' || r.id === 's0_a_icebreaker') {
        up = poolTriggers.hasIceTrigger ? 0.98 : combatMode === 'party' ? 0.35 : 0;
      } else if (r.id === 's1_a_wildfire' || r.id === 's0_a_torch' || r.id === 's2_a_heatwave') {
        up = poolTriggers.hasFireTrigger ? 0.98 : combatMode === 'party' ? 0.35 : 0;
      } else if (r.id === 's1_a_incision' || r.id === 's0_a_vampiric') {
        up = poolTriggers.hasBleedTrigger ? 0.98 : combatMode === 'party' ? 0.3 : 0;
      }
      if (up <= 0) return -999;

      const canForgiveNeg =
        (poolHasEternity && (r.tags || []).includes('缺陷')) ||
        (poolHasFormless && (r.tags || []).includes('詛咒高傷'));
      const val = (v) => {
        const n = Number(v) || 0;
        return canForgiveNeg && n < 0 ? n * 0.25 : n;
      };

      const ab = r.awakenBonus || {};
      const awEst = r.awakenDur
        ? r.awakenTrigger === 'break'
          ? Math.min(0.25, r.awakenDur / 135)
          : Math.min(0.65, r.awakenDur / (poolIdSet.has('s1_a_blindprophet') ? 54 : 92))
        : 0;
      const hasSpecificAdd =
        src.pursuitRate !== undefined || src.basicPursuitRate !== undefined || src.procDmg !== undefined;
      const hasSpecificSpd =
        src.cdr !== undefined ||
        src.castSpd !== undefined ||
        src.chargeCastSpd !== undefined ||
        src.basicAtkSpd !== undefined;
      const addPart = hasSpecificAdd
        ? val(src.pursuitRate) +
          val(src.basicPursuitRate) * prof.basicAtkShare +
          val(src.procDmg) * 0.85
        : val(src.addDmg);
      const spdPart = hasSpecificSpd
        ? val(src.cdr) * prof.cdSensitivity +
          (val(src.castSpd) + val(src.chargeCastSpd) * chargeScale) * prof.castSensitivity +
          val(src.basicAtkSpd) * prof.basicAtkShare
        : val(src.speed) * 0.65;
      const effArmorBreak =
        r.id === 's1_a_phantom'
          ? val(src.armorBreakDmg) * (poolTriggers.hasMentalTrigger ? 1 : combatMode === 'party' ? 0.25 : 0)
          : val(src.armorBreakDmg);
      let s =
        (val(src.atk) +
          (val(src.dmg) +
            (val(src.skillDmg) + val(src.chargeSkillDmg) * chargeScale) * 1.12 +
            val(src.finalDmg) * 1.35) *
            0.95 +
          (val(src.vulnDmg) + effArmorBreak) * 1.15 +
          val(src.heavyDmg) * prof.heavyRate * weights.burst +
          val(src.multiDmg) * prof.multiHitRate * weights.multi +
          val(src.critRate) * 1.25 +
          val(src.critDmg) * 0.75 +
          addPart * 1.1 +
          spdPart) *
        up;
      if (awEst > 0) {
        s +=
          ((Number(ab.atk) || 0) +
            (Number(ab.dmg) || 0) +
            ((Number(ab.skillDmg) || 0) + (Number(ab.chargeSkillDmg) || 0) * chargeScale) * 1.1 +
            (Number(ab.heavyDmg) || 0) * prof.heavyRate +
            (Number(ab.multiDmg) || 0) * prof.multiHitRate +
            (Number(ab.critRate) || 0) * 1.25 +
            (Number(ab.critDmg) || 0) * 0.75 +
            (Number(ab.pursuitRate) || 0) * 1.15 +
            (Number(ab.basicPursuitRate) || 0) * prof.basicAtkShare * 1.15 +
            (Number(ab.procDmg) || 0) * 0.85 +
            (Number(ab.cdr) || 0) * prof.cdSensitivity +
            ((Number(ab.castSpd) || 0) + (Number(ab.chargeCastSpd) || 0) * chargeScale) * prof.castSensitivity +
            (Number(ab.basicAtkSpd) || 0) * prof.basicAtkShare) *
          awEst;
      }
      if (r.awakenCdReduce) s += poolHasHitAwakenEmblem ? 24 : 2;
      if (r.awakenDouble) s += poolHasAwakenEmblem ? 22 : 8;
      if ((r.id === 's1_a_snowmountain' || r.id === 's0_a_icebreaker') && poolTriggers.hasIceTrigger) s += 6;
      if ((r.id === 's1_a_wildfire' || r.id === 's0_a_torch' || r.id === 's2_a_heatwave') && poolTriggers.hasFireTrigger) s += 6;
      if ((r.id === 's1_a_incision' || r.id === 's0_a_vampiric') && poolTriggers.hasBleedTrigger) s += 6;
      if (r.id === 's1_a_phantom' && poolTriggers.hasMentalTrigger) s += 6;
      if (!innate.has('ice') && (r.id === 's1_w_crystal' || r.id === 's1_w_echoingwrath') && (poolIdSet.has('s1_a_snowmountain') || poolIdSet.has('s0_a_icebreaker'))) s += 7;
      if (!innate.has('fire') && (r.id === 's1_w_flame' || r.id === 's1_w_echoingwrath') && (poolIdSet.has('s1_a_wildfire') || poolIdSet.has('s0_a_torch'))) s += 7;
      if (!innate.has('bleed') && r.id === 's1_w_beast' && (poolIdSet.has('s1_a_incision') || poolIdSet.has('s0_a_vampiric'))) s += 7;
      if (!innate.has('mental') && r.id === 's1_w_night' && poolIdSet.has('s1_a_phantom')) s += 7;
      if ((r.clearsDefects || (r.tags || []).includes('永恆')) && poolHasDefect) s += 18;
      if ((r.id === 's1_w_celestial' || r.id === 's1_a_skyfurnace') && poolHasGemini) s += 8;
      if ((r.tags || []).includes('侵蝕套') || (r.tags || []).includes('侵蝕核心')) s += 9;
      if (r.id === 's1_a_emerald') s += Math.min(3, poolAccumCount) * 5;
      else if (poolHasEmerald && (r.tags || []).includes('計數')) s += 5;
      if (r.id === 's1_a_gemini') s += Math.min(3, poolStackCount) * 5;
      else if (poolHasGemini && r.stackRule === 'stack') s += 5;
      // 武器主屬性（6★ / 原型 / 8★）→ 換算為等效攻擊力% 加分
      if (r.slot === 'weapon') {
        const b = getRuneBaseStatFor(r, params);
        const ref = Data.getReferenceWeaponAtk ? Data.getReferenceWeaponAtk(params.runeEnhance || 0) : 550;
        const flat = Math.max(0, Number(params.charAtkFlat) || 0);
        if (b && flat + ref > 0) s += ((flat + b.value) / (flat + ref) - 1) * 100 * (1 + (prof.baseAtkPct || 0) / 100);
      }
      return s;
    };

    const pickK = (arr, k) => {
      const res = [];
      const n = arr.length;
      const limit = Math.min(k, n);
      if (limit <= 0) return [[]];
      const dfs = (start, path) => {
        if (path.length === limit) {
          res.push([...path]);
          return;
        }
        for (let i = start; i < n; i++) {
          path.push(arr[i].id);
          dfs(i + 1, path);
          path.pop();
          if (res.length > 350) return;
        }
      };
      dfs(0, []);
      return res;
    };

    const validWeapons = byType.weapon.filter((r) => scoreSingle(r) > -900);
    const validEmblems = byType.emblem.filter((r) => scoreSingle(r) > -900);
    const weapons = pinnedWeapons.length
      ? pinnedWeapons
      : validWeapons.length
      ? [...validWeapons].sort((a, b) => scoreSingle(b) - scoreSingle(a)).slice(0, 6)
      : [null];
    const emblems = pinnedEmblems.length
      ? pinnedEmblems
      : validEmblems.length
      ? [...validEmblems].sort((a, b) => scoreSingle(b) - scoreSingle(a)).slice(0, 5)
      : [null];

    const pinnedArmorIds = new Set(pinnedArmors.map((r) => r.id));
    const remArmorsTop = byType.armor
      .filter((r) => !pinnedArmorIds.has(r.id) && scoreSingle(r) > -900)
      .sort((a, b) => scoreSingle(b) - scoreSingle(a))
      .slice(0, 11);
    const armorNeed = Math.max(0, 5 - pinnedArmors.length);
    const armorCombos = pickK(remArmorsTop, armorNeed)
      .map((picked) => [...pinnedArmors.map((r) => r.id), ...picked])
      .filter((list) => {
        const seenRaidGroups = new Set();
        for (const id of list) {
          const grp = Data.findRuneById(id)?.raidExclusiveGroup;
          if (grp) {
            if (seenRaidGroups.has(grp)) return false;
            seenRaidGroups.add(grp);
          }
        }
        return true;
      });

    // 飾品為技能機制變化（不計入倍率公式）：直接依玩家必帶鎖定＋社群推薦順位填滿 3 格（不與同名跨季飾品重複）
    const accNeed = Math.max(0, 3 - pinnedAccs.length);
    const chosenRemAccIds = [];
    const usedAccKeys = new Set(pinnedAccs.map((r) => r.accKey || r.id));
    [...byType.accessory]
      .sort((a, b) => compareAccessoriesByCommunity(a, b, seasonFilter))
      .forEach((r) => {
        if (chosenRemAccIds.length >= accNeed) return;
        const ak = r.accKey || r.id;
        if (usedAccKeys.has(ak)) return;
        usedAccKeys.add(ak);
        chosenRemAccIds.push(r.id);
      });
    const accCombos = [[...pinnedAccs.map((r) => r.id), ...chosenRemAccIds]];

    const topResults = [];
    const seenSigs = new Set();

    for (const w of weapons) {
      for (const e of emblems) {
        for (const aList of armorCombos) {
          for (const cList of accCombos) {
            const slotMap = {};
            if (w) slotMap.weapon = w.id;
            if (e) slotMap.emblem = e.id;
            aList.forEach((id, idx) => (slotMap[`armor${idx + 1}`] = id));
            cList.forEach((id, idx) => (slotMap[`acc${idx + 1}`] = id));

            const sig = Object.values(slotMap).sort().join('|');
            if (!sig || seenSigs.has(sig)) continue;

            const stCalc = calcBuildStats(slotMap, { char, classId: cls.id, params, weights, totalOnly: true });
            if (
              topResults.length < 3 ||
              stCalc.totalMultiplier > topResults[topResults.length - 1].stats.totalMultiplier
            ) {
              seenSigs.add(sig);
              topResults.push({ slotMap, stats: stCalc });
              topResults.sort((x, y) => y.stats.totalMultiplier - x.stats.totalMultiplier);
              if (topResults.length > 3) topResults.pop();
            }
          }
        }
      }
    }

    // Recompute full stats (display fields, split-state breakdown) for the final top 3 only
    topResults.forEach((r) => {
      r.stats = calcBuildStats(r.slotMap, { char, classId: cls.id, params, weights });
    });

    const activePinnedIds = new Set(
      [...pinnedWeapons, ...pinnedEmblems, ...pinnedArmors, ...pinnedAccs].map((r) => r.id)
    );

    if (topResults.length === 0 || topResults[0].stats.equippedCount === 0) {
      top3CacheByChar[char.id] = { emptyError: true, results: [], pinnedIds: activePinnedIds };
      renderTop3ResultsArea();
      return;
    }

    top3CacheByChar[char.id] = {
      emptyError: false,
      results: topResults,
      pinnedIds: activePinnedIds,
    };
    window.__mabiTop3Combos = topResults.map((x) => x.slotMap);
    renderTop3ResultsArea();
    Sync.showToast(`已依「${char.name}」現有符文算出最佳 Top 3 配裝！`, 'emerald');
  }

  function renderTop3ResultsArea() {
    const outEl = document.getElementById('top3ResultsArea');
    if (!outEl) return;
    const char = getActiveChar();
    const cls = getActiveClass();
    const params = getCharParams(char.id);
    const cached = top3CacheByChar[char.id];

    if (!cached) {
      outEl.innerHTML = `<div class="text-center py-5 text-xs text-ink-muted">在下方勾選「<strong class="text-ink">${Sync.escapeHtml(
        char.name
      )}</strong>」目前擁有的符文後，點擊右上角「依本角現有符文推薦 Top 3」即可算出最高倍率組合</div>`;
      return;
    }

    if (cached.emptyError || !cached.results || cached.results.length === 0) {
      outEl.innerHTML = `<div class="text-center py-6 text-xs text-ruby-ink font-bold">請至少在下方為「${Sync.escapeHtml(
        char.name
      )}」勾選幾顆可用符文後再執行計算！</div>`;
      return;
    }

    window.__mabiTop3Combos = cached.results.map((x) => x.slotMap);
    const currentTotal = calcBuildStats(getCharSlots(char.id), {
      char,
      classId: cls.id,
      params,
    }).totalMultiplier;
    const pinnedLookup = cached.pinnedIds || getCharPinnedSet(char.id);

    outEl.innerHTML = cached.results
      .map((res, idx) => {
        const deltaVsCur = (res.stats.totalMultiplier / currentTotal - 1) * 100;
        const deltaBadge =
          Math.abs(deltaVsCur) < 0.05
            ? '<span class="text-[11px] font-mono text-ink-muted">（與目前穿戴相當）</span>'
            : deltaVsCur > 0
            ? `<span class="text-[11px] font-mono font-bold text-mana-ink">較目前 +${deltaVsCur.toFixed(
                1
              )}%</span>`
            : `<span class="text-[11px] font-mono font-bold text-ruby-ink">較目前 ${deltaVsCur.toFixed(
                1
              )}%</span>`;

        const chips = Data.SLOT_DEFS.map((d) => {
          const r = res.slotMap[d.key] ? Data.findRuneById(res.slotMap[d.key]) : null;
          if (!r) return '';
          const rs = rarityStyle(r.rarity);
          const isPin = pinnedLookup.has(r.id);
          const showSeason = seasonFilter === 'ALL' || r.season !== seasonFilter;
          return `<span class="px-2 py-0.5 text-[11px] font-bold ${rs.badge}">${
            isPin ? '[必帶] ' : ''
          }[${d.shortLabel}] ${showSeason ? `${r.season} ` : ''}${Sync.escapeHtml(
            r.shortName || r.name
          )}</span>`;
        }).join('');

        return `
          <div class="p-3.5 ${idx === 0 ? 'px-card px-card-active' : 'px-slot'} space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-mono font-extrabold px-2 py-0.5 border border-line-strong ${
                  idx === 0 ? 'bg-gold-btn text-gold-on' : 'bg-elevated text-ink'
                }">TOP ${idx + 1}</span>
                <span class="font-mono text-base sm:text-lg font-extrabold text-mana-ink">${res.stats.totalMultiplier.toFixed(
                  2
                )}x</span>
                ${deltaBadge}
                <span class="text-[11px] text-ink-sub">
                  (攻+${res.stats.atkSum.toFixed(0)}%・傷+${res.stats.dmgSum.toFixed(
          0
        )}%・暴率${res.stats.effCR.toFixed(0)}%・追+${res.stats.effPursuitRate.toFixed(
          0
        )}%・冷卻${res.stats.cdrSum >= 0 ? '+' : ''}${res.stats.cdrSum.toFixed(0)}%)
                </span>
              </div>
              <button type="button" onclick="RunesApp.applyComputedCombo(${idx})" class="px-btn px-btn-primary px-3 py-1.5 text-xs font-extrabold shrink-0">
                套用此組合
              </button>
            </div>
            <div class="flex flex-wrap gap-1.5">${chips}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderTop3Tab() {
    const char = getActiveChar();
    const cls = getActiveClass();
    const params = getCharParams(char.id);
    const ownedSet = getCharOwnedSet(char.id);
    const pinnedSet = getCharPinnedSet(char.id);

    const usablePool = Data.OFFICIAL_RUNES.filter(
      (r) =>
        ownedSet.has(r.id) &&
        (r.slot !== 'accessory' || r.classId === cls.id) &&
        (top3IncludeCrossSeason || seasonFilter === 'ALL' || r.season === seasonFilter)
    );
    const activePins = usablePool.filter((r) => pinnedSet.has(r.id));

    const headerEl = document.getElementById('top3CharHeader');
    if (headerEl) {
      headerEl.innerHTML = `<span class="inline-flex items-center gap-1.5 flex-wrap"><span>【${Sync.escapeHtml(
        char.name
      )}】持有推薦（</span>${Data.renderClassIcon(cls, 'w-4 h-4')}<span>${Sync.escapeHtml(
        cls.name
      )}）</span></span>`;
    }
    const badgeEl = document.getElementById('top3CharStatsBadge');
    if (badgeEl) {
      badgeEl.textContent = `持有 ${ownedSet.size}・可用 ${usablePool.length}${
        activePins.length > 0 ? `・必帶 ${activePins.length}` : ''
      }`;
    }
    const listTitleEl = document.getElementById('ownedChecklistTitle');
    if (listTitleEl) {
      listTitleEl.textContent = `【${char.name}】持有清單（點右側「必」鎖定必帶）`;
    }

    const chkCross = document.getElementById('chkTop3CrossSeason');
    if (chkCross) chkCross.checked = top3IncludeCrossSeason;

    const settingsSumEl = document.getElementById('top3SettingsSummary');
    if (settingsSumEl) {
      settingsSumEl.textContent = `${top3IncludeCrossSeason ? '含跨季過渡' : '僅限本季'}・連打 ${params.multiWeight.toFixed(2)}x / 強打 ${params.burstWeight.toFixed(2)}x`;
    }

    // Weight Sliders
    const mSlider = document.getElementById('weightMultiSlider');
    const bSlider = document.getElementById('weightBurstSlider');
    const mLabel = document.getElementById('weightMultiLabel');
    const bLabel = document.getElementById('weightBurstLabel');
    if (mSlider) mSlider.value = params.multiWeight;
    if (bSlider) bSlider.value = params.burstWeight;
    if (mLabel) mLabel.textContent = `${params.multiWeight.toFixed(2)}x`;
    if (bLabel) bLabel.textContent = `${params.burstWeight.toFixed(2)}x`;

    // Pinned Runes Status Bar
    const pinBarEl = document.getElementById('pinnedRunesBar');
    if (pinBarEl) {
      if (activePins.length === 0) {
        pinBarEl.classList.add('hidden');
        pinBarEl.innerHTML = '';
      } else {
        const slotShort = { weapon: '武器', emblem: '徽章', armor: '防具', accessory: '飾品' };
        const pinChips = activePins
          .map(
            (r) => `
              <button type="button" onclick="RunesApp.togglePinnedRune('${r.id}')" class="px-2 py-0.5 text-[11px] font-bold px-badge px-tone-gold" title="點擊解除必帶鎖定">
                [必帶] [${slotShort[r.slot] || r.slot}] ${
              r.season !== seasonFilter && seasonFilter !== 'ALL' ? `${r.season} ` : ''
            }${Sync.escapeHtml(r.shortName || r.name)} ✕
              </button>
            `
          )
          .join('');
        pinBarEl.classList.remove('hidden');
        pinBarEl.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-bold text-gold-ink">已鎖定 Top 3 必帶：</span>
            <button type="button" onclick="RunesApp.clearAllPinnedRunes()" class="text-[11px] font-bold text-ruby-ink hover:underline">清空必帶</button>
          </div>
          <div class="flex flex-wrap gap-1.5">${pinChips}</div>
        `;
      }
    }

    // Render cached Top 3 results for this specific character
    renderTop3ResultsArea();

    // Owned season filter buttons (default ALL = full cross-season S0+S1+S2)
    ['ALL', 'S0_S1', 'S0', 'S1', 'S2'].forEach((sMode) => {
      const btn = document.getElementById(`btnOwnedSeason_${sMode}`);
      if (btn) {
        const isAct = ownedSeasonFilter === sMode;
        btn.className = `px-btn ${
          isAct ? 'px-btn-primary' : 'px-btn-neutral'
        } px-2 py-1 text-xs font-bold`;
        btn.setAttribute('aria-pressed', String(isAct));
      }
    });

    const kw = (document.getElementById('ownedRuneSearch')?.value || '').trim();
    const { classApplicable, filtered: filteredPool } = getFilteredOwnedChecklistPool(char, cls);
    const ownedApplicableCount = classApplicable.filter((r) => ownedSet.has(r.id)).length;
    const pinnedApplicableCount = classApplicable.filter(
      (r) => ownedSet.has(r.id) && pinnedSet.has(r.id)
    ).length;

    // Owned status filter buttons with live counts
    const viewLabels = {
      all: '全部',
      owned: `✓ 已持有 (${ownedApplicableCount})`,
      unowned: '未持有',
      pinned: `必帶 (${pinnedApplicableCount})`,
    };
    ['all', 'owned', 'unowned', 'pinned'].forEach((mode) => {
      const btn = document.getElementById(`btnOwnedView_${mode}`);
      if (btn) {
        const isAct = ownedViewFilter === mode;
        btn.className = `px-btn ${
          isAct ? 'px-btn-primary' : 'px-btn-neutral'
        } px-2 py-1 text-xs font-bold`;
        btn.setAttribute('aria-pressed', String(isAct));
        btn.textContent = viewLabels[mode];
      }
    });

    // Sync select dropdown values & reset button visibility
    const slotSel = document.getElementById('ownedSlotFilter');
    if (slotSel && slotSel.value !== ownedSlotFilter) slotSel.value = ownedSlotFilter;
    const rarSel = document.getElementById('ownedRarityFilter');
    if (rarSel && rarSel.value !== ownedRarityFilter) rarSel.value = ownedRarityFilter;
    const tagSel = document.getElementById('ownedTagFilter');
    if (tagSel && tagSel.value !== ownedTagFilter) tagSel.value = ownedTagFilter;

    const isFiltered =
      ownedSeasonFilter !== 'ALL' ||
      ownedViewFilter !== 'all' ||
      ownedSlotFilter !== 'all' ||
      ownedRarityFilter !== 'all' ||
      ownedTagFilter !== 'all' ||
      kw.length > 0;

    const resetBtn = document.getElementById('btnResetOwnedFilters');
    if (resetBtn) {
      resetBtn.classList.toggle('hidden', !isFiltered);
    }

    const filterBadgeEl = document.getElementById('ownedFilterSummaryBadge');
    if (filterBadgeEl) {
      filterBadgeEl.className = `text-[11px] font-mono px-2 py-0.5 px-badge ${
        isFiltered ? 'px-tone-info' : 'px-tone-neutral'
      }`;
      filterBadgeEl.textContent = `顯示 ${filteredPool.length} / 跨季全庫 ${classApplicable.length} 枚`;
    }

    const allGroups = [
      { type: 'weapon', label: '武器符文', iconHtml: '' },
      { type: 'emblem', label: '紋章／徽章符文', iconHtml: '' },
      { type: 'armor', label: '防具符文', iconHtml: '' },
      {
        type: 'accessory',
        label: `${cls.name}專屬飾品符文`,
        iconHtml: Data.renderClassIcon(cls, 'w-3.5 h-3.5'),
      },
    ];
    const visibleGroups =
      ownedSlotFilter === 'all'
        ? allGroups
        : allGroups.filter((g) => g.type === ownedSlotFilter);

    const showMultiSeasonTag =
      ownedSeasonFilter === 'ALL' || ownedSeasonFilter === 'S0_S1';

    const checklistEl = document.getElementById('ownedRuneChecklist');
    if (checklistEl) {
      if (filteredPool.length === 0) {
        checklistEl.innerHTML = `
          <div class="py-6 text-center space-y-2">
            <div class="text-xs text-ink-muted">找不到符合目前篩選條件的符文</div>
            ${
              isFiltered
                ? `<button type="button" onclick="RunesApp.resetOwnedFilters()" class="px-btn px-btn-neutral px-3 py-1 text-xs font-bold text-mana-ink">↺ 重置所有篩選條件</button>`
                : ''
            }
          </div>
        `;
      } else {
        checklistEl.innerHTML = visibleGroups
          .map((g) => {
            const rawItems = filteredPool.filter((r) => r.slot === g.type);
            const items =
              g.type === 'accessory'
                ? [...rawItems].sort((a, b) => compareAccessoriesByCommunity(a, b, ownedSeasonFilter))
                : rawItems;
            const ownedInGroup = items.filter((i) => ownedSet.has(i.id)).length;
            return `
              <div>
                <div class="text-xs font-extrabold text-ink-sub mb-1.5 flex flex-wrap items-center gap-1.5">${
                  g.iconHtml ? `${g.iconHtml}` : ''
                }<span>${Sync.escapeHtml(
              g.label
            )}</span><span class="font-mono text-[11px] text-ink-muted">(本角持有 ${ownedInGroup} / 顯示 ${
              items.length
            })</span></div>
                <div class="flex flex-wrap gap-1.5">
                  ${
                    items.length === 0
                      ? `<span class="text-[11px] text-ink-muted">無符合篩選的項目</span>`
                      : items
                          .map((r) => {
                            const checked = ownedSet.has(r.id);
                            const isPinned = checked && pinnedSet.has(r.id);
                            const rs = rarityStyle(r.rarity);
                            const shortTitle = Sync.escapeHtml(r.shortName || r.name);
                            const seasonTone =
                              r.season === 'S1'
                                ? 'text-mana-ink'
                                : r.season === 'S2'
                                ? 'text-crystal-ink'
                                : 'text-gold-ink';
                            const unownedLabelHtml = showMultiSeasonTag
                              ? `<span class="font-mono text-[10px] font-bold ${seasonTone} mr-0.5">${r.season}</span>${shortTitle}`
                              : shortTitle;
                            const ownedLabelHtml = showMultiSeasonTag
                              ? `✓ [${r.season}] ${shortTitle}`
                              : `✓ ${shortTitle}`;
                            const tipText = Sync.escapeHtml(
                              `[${r.season} ★${r.star}・${rs.label}] ${r.name}${
                                r.krName ? ' (' + r.krName + ')' : ''
                              }｜${formatRuneStatsBrief(r)}`
                            );
                            if (!checked) {
                              return `
                                <button type="button" aria-pressed="false" onclick="RunesApp.toggleOwnedRune('${r.id}')" class="px-2.5 py-1 text-xs px-btn px-btn-neutral text-ink-muted font-normal" title="${tipText}（點擊標記持有）">
                                  ${unownedLabelHtml}
                                </button>
                              `;
                            }
                            return `
                              <span class="inline-flex items-stretch shadow-px-sm">
                                <button type="button" aria-pressed="true" onclick="RunesApp.toggleOwnedRune('${r.id}')" class="px-2 py-1 text-xs font-bold ${rs.badge}" title="${tipText}（已持有，點擊取消）">
                                  ${ownedLabelHtml}
                                </button>
                                <button type="button" aria-pressed="${isPinned}" aria-label="鎖定必帶 ${shortTitle}" onclick="RunesApp.togglePinnedRune('${r.id}')" class="px-1.5 py-1 text-[11px] font-bold border-y-2 border-r-2 border-line-strong ${
                              isPinned
                                ? 'bg-gold-btn text-gold-on'
                                : 'bg-elevated text-ink-muted hover:text-ink'
                            }" title="${
                              isPinned
                                ? '已鎖定為 Top 3 必帶（點擊解除）'
                                : '點擊鎖定為 Top 3 必帶符文'
                            }">
                                  必
                                </button>
                              </span>
                            `;
                          })
                          .join('')
                  }
                </div>
              </div>
            `;
          })
          .join('');
      }
    }
  }

  // ===========================================================================
  // 10. Sub-Tab D: Read-Only Official Bilingual Rune Codex (Per-Char Owned Sync)
  // ===========================================================================
  function setCodexClassFilter(val) {
    codexClassFilter = val;
    renderCodexTab();
  }

  function renderCodexTab() {
    const activeChar = getActiveChar();
    const activeCls = getActiveClass();
    const clsSel = document.getElementById('runeCodexClassFilter');
    if (clsSel) {
      const prev = codexClassFilter;
      clsSel.innerHTML = `
        <option value="current">飾品：目前職業（${Sync.escapeHtml(activeCls.name)}）</option>
        <option value="all">飾品：全部 21 職業</option>
        ${Data.buildClassOptionsHtml()}
      `;
      clsSel.value = prev;
    }

    const kw = (document.getElementById('runeCodexSearch')?.value || '').trim().toLowerCase();
    const slotFilter = document.getElementById('runeCodexSlotFilter')?.value || 'all';
    const rarityFilter = document.getElementById('runeCodexRarityFilter')?.value || 'all';
    const tagFilter = document.getElementById('runeCodexTagFilter')?.value || 'all';
    const ownedFilter = document.getElementById('runeCodexOwnedFilter')?.value || 'all';
    const slotLabelMap = { weapon: '武器', emblem: '徽章', armor: '防具', accessory: '飾品' };
    const ownedSet = getCharOwnedSet(activeChar?.id);

    const targetClassId =
      codexClassFilter === 'current'
        ? activeCls.id
        : codexClassFilter === 'all'
        ? null
        : codexClassFilter;

    const list = Data.OFFICIAL_RUNES.filter((r) => {
      if (seasonFilter !== 'ALL' && r.season !== seasonFilter) return false;
      if (slotFilter !== 'all' && r.slot !== slotFilter) return false;
      if (rarityFilter !== 'all' && r.rarity !== rarityFilter) return false;
      if (r.slot === 'accessory' && targetClassId && r.classId !== targetClassId) return false;
      if (ownedFilter === 'owned' && !ownedSet.has(r.id)) return false;
      if (ownedFilter === 'unowned' && ownedSet.has(r.id)) return false;
      if (tagFilter !== 'all') {
        const tags = r.tags || [];
        if (tagFilter === '覺醒系' && !tags.includes('覺醒') && !tags.includes('覺醒套')) return false;
        else if (tagFilter === '缺陷永恆' && !tags.includes('缺陷') && !tags.includes('永恆')) return false;
        else if (tagFilter === '侵蝕夜祝' && !tags.includes('侵蝕套') && !tags.includes('侵蝕核心') && !tags.includes('夜之祝福')) return false;
        else if (tagFilter === '團本' && !tags.includes('團本')) return false;
      }
      if (
        kw &&
        !r.name.toLowerCase().includes(kw) &&
        !(r.krName || '').toLowerCase().includes(kw) &&
        !(r.desc || '').toLowerCase().includes(kw) &&
        !(r.tags || []).some((t) => t.toLowerCase().includes(kw)) &&
        !formatRuneStatsBrief(r).toLowerCase().includes(kw)
      ) {
        return false;
      }
      return true;
    });

    const badgeEl = document.getElementById('runeCodexCountBadge');
    if (badgeEl) {
      badgeEl.textContent = `顯示 ${list.length} / 全庫 ${Data.OFFICIAL_RUNES.length} 枚（${activeChar.name}已持有 ${ownedSet.size}）`;
    }

    const grid = document.getElementById('runeCodexGrid');
    if (!grid) return;

    if (list.length === 0) {
      grid.innerHTML = `<div class="col-span-full px-window text-center py-10 text-xs text-ink-muted">找不到符合篩選條件的官方符文</div>`;
      return;
    }

    grid.innerHTML = list
      .map((r) => {
        const rs = rarityStyle(r.rarity);
        const isOwned = ownedSet.has(r.id);
        const tagBadges = (r.tags || [])
          .map(
            (t) =>
              `<span class="text-[10px] px-1.5 py-0.5 ${tagBadgeStyle(t)}">#${Sync.escapeHtml(
                t
              )}</span>`
          )
          .join('');
        return `
          <div class="p-3 px-window ${rs.border} flex flex-col justify-between gap-2">
            <div>
              <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1 min-w-0 flex-wrap">
                  <span class="text-[10px] font-mono px-1.5 py-0.5 ${seasonBadgeStyle(
                    r.season
                  )}">${r.season}・★${r.star}</span>
                  <span class="text-[10px] px-1.5 py-0.5 ${rs.badge}">${rs.label}</span>
                  ${
                    r.slot === 'accessory' && r.classId
                      ? `<span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-neutral inline-flex items-center gap-1">${Data.renderClassIcon(
                          r.classId,
                          'w-3 h-3'
                        )}<span>${Sync.escapeHtml(
                          Data.findClassById(r.classId)?.name || '飾品'
                        )}飾品</span></span>`
                      : `<span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-neutral">${
                          slotLabelMap[r.slot] || r.slot
                        }</span>`
                  }
                </div>
                <button type="button" aria-pressed="${isOwned}" onclick="RunesApp.toggleOwnedRune('${r.id}', true)" class="px-btn ${
                  isOwned ? 'px-btn-primary-soft' : 'px-btn-neutral text-ink-muted'
                } text-[10px] px-2 py-0.5 shrink-0" title="標記為【${Sync.escapeHtml(activeChar.name)}】持有（同步連動 Top 3 推薦與流派湊齊度）">
                  ${isOwned ? '✓ 本角已持有' : '＋ 標記本角持有'}
                </button>
              </div>
              <div class="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
                <span class="text-sm font-extrabold">${Sync.escapeHtml(r.name)}</span>
                <span class="text-[11px] text-ink-muted font-medium">${Sync.escapeHtml(r.krName || '')}</span>
              </div>
              <div class="text-xs font-bold text-mana-ink mt-0.5">
                ${Sync.escapeHtml(formatRuneStatsBrief(r))}
                ${
                  r.slot === 'accessory'
                    ? '<span class="text-[10px] font-normal text-ink-muted ml-1">（技能變化・不計倍率）</span>'
                    : `<span class="text-[10px] font-normal text-ink-muted ml-1">覆蓋 ${Math.round(
                        (r.uptime || 1) * 100
                      )}%</span>`
                }
              </div>
              ${r.desc ? `<div class="text-[11px] text-ink-sub mt-1 leading-relaxed">${Sync.escapeHtml(r.desc)}</div>` : ''}
            </div>
            ${tagBadges ? `<div class="flex flex-wrap gap-1 pt-2 border-t-2 border-line">${tagBadges}</div>` : ''}
          </div>
        `;
      })
      .join('');
  }

  // ===========================================================================
  // 11. Shared Character Management Modal on runes.html
  // ===========================================================================
  function openCharModal() {
    renderCharModal();
    const classSel = document.getElementById('newCharClassInput');
    if (classSel && !classSel.options.length) {
      classSel.innerHTML = Data.buildClassOptionsHtml('warrior');
    }
    Sync.openModal('charModal');
  }

  function addCharacter() {
    const st = getState();
    const nameEl = document.getElementById('newCharNameInput');
    const tagEl = document.getElementById('newCharTagInput');
    const clsEl = document.getElementById('newCharClassInput');
    const name = (nameEl?.value || '').trim();
    const tag = (tagEl?.value || '').trim() || '分身';
    const classId = clsEl?.value || 'warrior';
    if (!name) {
      Sync.showToast('請輸入角色名稱', 'rose');
      return;
    }
    const newId = 'c_' + Date.now();
    st.characters.push({ id: newId, name, tag, classId });
    st.selectedCharId = newId;
    st.charRunes[newId] = {};
    if (!st.charOwnedRunes) st.charOwnedRunes = {};
    if (!st.charPinnedRunes) st.charPinnedRunes = {};
    st.charOwnedRunes[newId] = [];
    st.charPinnedRunes[newId] = [];

    const cls = Data.findClassById(classId);
    if (cls?.introSeason === 'S2') {
      seasonFilter = 'S2';
    }

    if (nameEl) nameEl.value = '';
    if (tagEl) tagEl.value = '';
    Sync.saveState();
    renderCharModal();
    renderAll();
    Sync.showToast(`已新增角色「${name}」（擁有獨立符文持有庫與配裝紀錄）`, 'emerald');
  }

  function updateCharacterField(charId, field, val) {
    const st = getState();
    const c = st.characters.find((x) => x.id === charId);
    if (!c) return;
    if (field === 'classId') {
      if (c.id === st.selectedCharId) {
        changeCharacterClass(val);
        renderCharModal();
        return;
      }
      c.classId = val;
      delete top3CacheByChar[charId];
    } else {
      const trimmed = String(val || '').trim();
      if (field === 'name' && !trimmed) return;
      c[field] = trimmed || '分身';
    }
    Sync.saveState();
    if (field === 'classId') {
      renderCharModal();
    }
    renderAll();
  }

  function moveCharacter(idx, dir) {
    const st = getState();
    const target = idx + dir;
    if (target < 0 || target >= st.characters.length) return;
    const tmp = st.characters[idx];
    st.characters[idx] = st.characters[target];
    st.characters[target] = tmp;
    Sync.saveState();
    renderCharModal();
    renderAll();
  }

  function deleteCharacter(charId) {
    const st = getState();
    if (st.characters.length <= 1) {
      Sync.showToast('至少需保留 1 隻角色', 'rose');
      return;
    }
    const c = st.characters.find((x) => x.id === charId);
    if (!c) return;
    Sync.openConfirmModal(
      '刪除角色',
      `確定要刪除角色「${c.name}」及其日常待辦、背包、持有符文與配裝紀錄嗎？`,
      () => {
        st.characters = st.characters.filter((x) => x.id !== charId);
        delete st.checks?.[charId];
        delete st.charIgnoredTasks?.[charId];
        if (st.inventory?.chars) delete st.inventory.chars[charId];
        delete st.charRunes?.[charId];
        delete st.charClassRunes?.[charId];
        delete st.charRuneParams?.[charId];
        delete st.charOwnedRunes?.[charId];
        delete st.charPinnedRunes?.[charId];
        delete top3CacheByChar[charId];
        if (st.selectedCharId === charId) st.selectedCharId = st.characters[0].id;
        Sync.saveState();
        renderCharModal();
        renderAll();
        Sync.showToast(`已刪除角色「${c.name}」`, 'slate');
      }
    );
  }

  function renderCharModal() {
    const st = getState();
    const listEl = document.getElementById('charModalList');
    if (!listEl) return;

    listEl.innerHTML = st.characters
      .map((c, idx) => {
        const cls = Data.findClassById(c.classId || 'warrior');
        const classOpts = Data.buildClassOptionsHtml(c.classId || 'warrior');
        return `
          <div class="p-2.5 px-slot flex flex-wrap items-center gap-2">
            <span class="w-8 h-8 px-card flex items-center justify-center shrink-0" title="${Sync.escapeHtml(
              cls.name
            )}">${Data.renderClassIcon(cls, 'w-5 h-5')}</span>
            <input type="text" aria-label="角色名稱" value="${Sync.escapeHtml(c.name)}" onchange="RunesApp.updateCharacterField('${c.id}', 'name', this.value)" class="flex-1 min-w-[96px] px-2.5 py-1.5 text-xs font-bold px-input" />
            <select aria-label="角色職業" onchange="RunesApp.updateCharacterField('${c.id}', 'classId', this.value)" class="px-2 py-1.5 text-xs font-bold px-input">
              ${classOpts}
            </select>
            <input type="text" aria-label="角色標籤" value="${Sync.escapeHtml(c.tag)}" onchange="RunesApp.updateCharacterField('${c.id}', 'tag', this.value)" class="w-24 px-2 py-1.5 text-xs px-input" />
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" aria-label="上移角色" onclick="RunesApp.moveCharacter(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="px-btn px-btn-neutral px-2 py-1 text-xs">↑</button>
              <button type="button" aria-label="下移角色" onclick="RunesApp.moveCharacter(${idx}, 1)" ${idx === st.characters.length - 1 ? 'disabled' : ''} class="px-btn px-btn-neutral px-2 py-1 text-xs">↓</button>
              <button type="button" onclick="RunesApp.deleteCharacter('${c.id}')" class="px-btn px-btn-danger-soft px-2 py-1 text-xs">刪除</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // ===========================================================================
  // 12. Master Render & Boot
  // ===========================================================================
  function renderAll() {
    if (!getState()) return;
    renderCharacterAndClassBar();
    if (activeSubTab === 'builder') renderBuilderTab();
    else if (activeSubTab === 'presets') renderPresetsTab();
    else if (activeSubTab === 'top3') renderTop3Tab();
    else renderCodexTab();
  }

  function boot() {
    Sync.init({
      normalizeState: normalizeRunesState,
      onStateChange: (_st, source) => {
        if ((source === 'onboarding' || source === 'cloud' || source === 'import') && getActiveClass().introSeason === 'S2') {
          seasonFilter = 'S2';
        }
        Object.keys(top3CacheByChar).forEach((k) => delete top3CacheByChar[k]);
        renderAll();
      },
    });
    if (getActiveClass().introSeason === 'S2') {
      seasonFilter = 'S2';
    }
    renderAll();
  }

  window.RunesApp = {
    selectCharacter,
    changeCharacterClass,
    openClassPickerModal,
    toggleClassGuide,
    setSeasonFilter,
    setSubTab,
    updateBaseParam,
    setCombatMode,
    setFightDuration,
    toggleRunePrototype,
    applyCritStatPreset,
    calcBuildStats,
    clearCurrentCharRunes,
    openRunePicker,
    togglePickerCrossSeason,
    renderRunePickerList,
    equipRuneToSlot,
    unequipPickedSlot,
    applyPreset,
    setPresetSortMode,
    togglePresetShowAllSeasons,
    renderPresetsTab,
    applyComputedCombo,
    toggleTop3CrossSeason,
    setOwnedViewFilter,
    setOwnedSeasonFilter,
    setOwnedAttrFilter,
    resetOwnedFilters,
    updateWeightSlider,
    resetWeightsToClassDefault,
    toggleOwnedRune,
    togglePinnedRune,
    clearAllPinnedRunes,
    importEquippedToOwned,
    selectAllVisibleOwnedRunes,
    runBestCombinationSearch,
    renderTop3Tab,
    setCodexClassFilter,
    renderCodexTab,
    openCharModal,
    addCharacter,
    updateCharacterField,
    moveCharacter,
    deleteCharacter,
  };

  window.openCharModal = openCharModal;

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

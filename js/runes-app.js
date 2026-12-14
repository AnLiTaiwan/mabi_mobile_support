/**
 * Mabinogi Mobile 21-Class Rune Build Calculator Controller (js/runes-app.js)
 * Depends on: js/runes-data.js (window.MabiRunesData) & js/sync.js (window.MabiSync)
 */
(function () {
  'use strict';

  const Data = window.MabiRunesData;
  const Sync = window.MabiSync;

  // UI View State
  let activeSubTab = 'builder'; // 'builder' | 'recommend' | 'codex'
  let seasonFilter = 'S1';      // 'ALL' | 'S0' | 'S1' | 'S2'
  let pickerCrossSeason = false;
  let currentPickSlotKey = null;
  let activeArchetypeFilter = 'all'; // For class switcher modal/drawer or codex
  let codexClassFilter = 'current';  // 'current' | 'all' | classId
  let presetShowAllSeasons = false;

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

    // Ensure every character has a valid classId
    st.characters.forEach((c, idx) => {
      if (!c.classId || !validClassIds.has(c.classId)) {
        c.classId = idx === 0 ? 'fighter' : Data.CLASSES[idx % Data.CLASSES.length].id;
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

    // Ensure default starter preset for main character if completely empty
    const mainChar = st.characters[0];
    if (mainChar) {
      const curSlots = st.charRunes[mainChar.id];
      if (!curSlots || Object.keys(curSlots).length === 0) {
        const defaultPreset =
          Data.RUNE_PRESETS.find((p) => p.classId === mainChar.classId && p.season === 'S1') ||
          Data.RUNE_PRESETS.find((p) => p.classId === mainChar.classId) ||
          Data.RUNE_PRESETS[0];
        if (defaultPreset) {
          st.charRunes[mainChar.id] = { ...defaultPreset.slots };
          if (!st.charClassRunes[mainChar.id]) st.charClassRunes[mainChar.id] = {};
          st.charClassRunes[mainChar.id][mainChar.classId] = { ...defaultPreset.slots };
        }
      }
    }

    // Owned runes: default to all official runes if uninitialized so Top 3 works immediately out of the box
    if (!Array.isArray(st.ownedRunes)) {
      st.ownedRunes = Data.OFFICIAL_RUNES.map((r) => r.id);
    } else {
      const cleaned = st.ownedRunes.filter((id) => validRuneIds.has(id));
      // If user migrated from v5 where only Fighter accessories existed, auto-grant newly added 21-class official runes
      if (!st._migrated21ClassOwned) {
        const existingSet = new Set(cleaned);
        Data.OFFICIAL_RUNES.forEach((r) => {
          if (r.slot === 'accessory' && r.classId !== 'fighter') existingSet.add(r.id);
        });
        st.ownedRunes = Array.from(existingSet);
        st._migrated21ClassOwned = true;
      } else {
        st.ownedRunes = cleaned;
      }
    }

    return st;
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

  function getCharParams(charId) {
    const st = getState();
    const char = st.characters.find((c) => c.id === charId) || getActiveChar();
    const cls = Data.findClassById(char?.classId || 'fighter');
    const baseGlobal = st.runeParams || { baseCritRate: 25, baseCritDmg: 150 };
    const saved = st.charRuneParams?.[charId] || {};
    return {
      baseCritRate: Number(saved.baseCritRate ?? baseGlobal.baseCritRate ?? 25),
      baseCritDmg: Number(saved.baseCritDmg ?? baseGlobal.baseCritDmg ?? 150),
      multiWeight: Number(saved.multiWeight ?? cls.defaultWeights.multi ?? 1.0),
      burstWeight: Number(saved.burstWeight ?? cls.defaultWeights.burst ?? 1.0),
    };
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
  // 2. 5-Bucket Multiplicative Calculation & Synergy/Dilution Engine
  // ===========================================================================
  function calcBuildStats(slotMap, options = {}) {
    const char = options.char || getActiveChar();
    const classId = options.classId || char?.classId || 'fighter';
    const params = options.params || getCharParams(char?.id);
    const weights = options.weights || {
      multi: params.multiWeight,
      burst: params.burstWeight,
    };

    const baseCR = Math.max(0, Number(params.baseCritRate ?? 25));
    const baseCD = Math.max(100, Number(params.baseCritDmg ?? 150));

    let atkSum = 0;
    let dmgSum = 0;
    let crSum = 0;
    let cdSum = 0;
    let addDmgSum = 0;
    let speedSum = 0;
    let equippedCount = 0;

    const seenIds = new Set();
    const duplicateSlotKeys = new Set();
    const duplicates = [];
    const offClassAccessories = [];
    const offClassSlotKeys = new Set();
    const equippedRunes = [];

    // First pass: inspect equipped runes for set synergies & conflicts
    Data.SLOT_DEFS.forEach((def) => {
      const rid = slotMap?.[def.key];
      if (!rid) return;
      const r = Data.findRuneById(rid);
      if (!r) return;
      equippedCount++;
      equippedRunes.push({ slotKey: def.key, slotType: def.type, rune: r });
    });

    const uniqueIds = new Set(equippedRunes.map((x) => x.rune.id));
    const hasRaidConflict = uniqueIds.has('s1_a_paleflash') && uniqueIds.has('s1_a_flickerflame');
    const hasDefect = equippedRunes.some((x) => (x.rune.tags || []).includes('缺陷'));
    const hasEternity = uniqueIds.has('s1_a_eternity');
    const hasAwakenArmor = equippedRunes.some((x) => (x.rune.tags || []).includes('覺醒套'));
    const hasAwakenEmblem = equippedRunes.some(
      (x) => x.rune.slot === 'emblem' && (x.rune.tags || []).includes('覺醒')
    );
    const hasBlindProphet = uniqueIds.has('s1_a_blindprophet');
    const erosionCount = equippedRunes.filter((x) => (x.rune.tags || []).includes('侵蝕套')).length;
    const hasEternalNight = uniqueIds.has('s2_e_eternalnight');

    // Second pass: accumulate effective stats (non-stacking duplicates & off-class accessories excluded from active bonus)
    equippedRunes.forEach(({ slotKey, slotType, rune }) => {
      if (seenIds.has(rune.id)) {
        duplicates.push(rune.name);
        duplicateSlotKeys.add(slotKey);
        return; // In-game duplicate runes do not stack
      }
      seenIds.add(rune.id);

      if (slotType === 'accessory' && rune.classId && rune.classId !== classId) {
        offClassAccessories.push(rune.name);
        offClassSlotKeys.add(slotKey);
        return; // Off-class skill accessories do not activate on another class
      }

      let up = Math.min(1, Math.max(0.1, Number(rune.uptime ?? 1)));
      let synergyMult = 1.0;

      // Awakening Set Synergy: 壓倒性力量 / 細膩手法 double during Emblem Awakening window
      if ((rune.tags || []).includes('覺醒套') && rune.id !== 's1_a_blindprophet') {
        if (hasAwakenEmblem) {
          synergyMult = hasBlindProphet ? 1.32 : 1.22; // 20s / 90s (or 20s / 52s with Blind Prophet) 2x stat window
        }
      }

      // S2 Erosion Set Synergy with Eternal Night emblem
      if ((rune.tags || []).includes('侵蝕套') && hasEternalNight) {
        up = Math.min(1.0, up + 0.08);
        synergyMult = erosionCount >= 2 ? 1.12 : 1.06;
      }

      const factor = up * synergyMult;
      atkSum += (Number(rune.atk) || 0) * factor;
      dmgSum += (Number(rune.dmg) || 0) * factor;
      crSum += (Number(rune.critRate) || 0) * factor;
      cdSum += (Number(rune.critDmg) || 0) * factor;
      addDmgSum += (Number(rune.addDmg) || 0) * factor;
      speedSum += (Number(rune.speed) || 0) * factor;
    });

    const rawCR = baseCR + crSum;
    const critOvercap = Math.max(0, rawCR - 100);
    const effCR = Math.min(100, Math.max(0, rawCR));
    const effCD = Math.max(100, baseCD + cdSum);

    const baseCritExpect = 1 + (Math.min(100, baseCR) / 100) * ((baseCD - 100) / 100);
    const curCritExpect = 1 + (effCR / 100) * ((effCD - 100) / 100);

    // 5 Multiplicative Buckets
    const mAtk = Math.max(0.5, 1 + atkSum / 100);
    const mDmg = Math.max(0.5, 1 + dmgSum / 100);
    const mCritBase = curCritExpect / baseCritExpect;
    const burstFactor = Math.max(0.85, 1 + (cdSum * (weights.burst - 1)) / 250);
    const mCrit = mCritBase * burstFactor;
    const mAdd = Math.max(0.5, 1 + (addDmgSum * weights.multi) / 100);
    const mSpeed = Math.max(0.5, 1 + (speedSum * (0.7 + 0.3 * weights.multi)) / 100);

    const totalMultiplier = mAtk * mDmg * mCrit * mAdd * mSpeed;

    // Marginal gain per +10% stat in each bucket (for dilution diagnostics)
    const marginal = [
      {
        key: 'atk',
        label: '攻擊力乘區 (ATK%)',
        short: '攻擊力 %',
        sum: atkSum,
        mult: mAtk,
        gainPer10: (10 / Math.max(20, 100 + atkSum)) * 100,
      },
      {
        key: 'dmg',
        label: '給予傷害乘區 (DMG%)',
        short: '給予傷害 %',
        sum: dmgSum,
        mult: mDmg,
        gainPer10: (10 / Math.max(20, 100 + dmgSum)) * 100,
      },
      {
        key: 'crit',
        label: '暴擊期望乘區 (Crit)',
        short: '暴擊率／暴傷',
        sum: crSum + cdSum * 0.5,
        mult: mCrit,
        gainPer10:
          ((1 + (Math.min(100, effCR + 5) / 100) * ((effCD + 10 - 100) / 100)) / curCritExpect - 1) * 100,
      },
      {
        key: 'addDmg',
        label: '追加傷害乘區 (Add%)',
        short: '追加傷害 %',
        sum: addDmgSum,
        mult: mAdd,
        gainPer10: ((10 * weights.multi) / Math.max(20, 100 + addDmgSum * weights.multi)) * 100,
      },
      {
        key: 'speed',
        label: '攻速／冷卻乘區 (SPD/CDR)',
        short: '攻速／冷卻 %',
        sum: speedSum,
        mult: mSpeed,
        gainPer10:
          ((10 * (0.7 + 0.3 * weights.multi)) /
            Math.max(20, 100 + speedSum * (0.7 + 0.3 * weights.multi))) *
          100,
      },
    ];

    return {
      equippedCount,
      duplicates: [...new Set(duplicates)],
      duplicateSlotKeys,
      offClassAccessories: [...new Set(offClassAccessories)],
      offClassSlotKeys,
      hasRaidConflict,
      hasDefect,
      hasEternity,
      hasAwakenArmor,
      hasAwakenEmblem,
      hasBlindProphet,
      erosionCount,
      hasEternalNight,
      critOvercap,
      totalMultiplier,
      atkSum,
      dmgSum,
      crSum,
      cdSum,
      rawCR,
      effCR,
      effCD,
      addDmgSum,
      speedSum,
      mAtk,
      mDmg,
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
    if (season === 'S2')
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35';
    if (season === 'S1')
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35';
    return 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30';
  }

  function rarityStyle(rarity) {
    if (rarity === 'mythic')
      return {
        badge: 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/45',
        border: 'border-rose-500/50',
        label: '神話',
      };
    if (rarity === 'legendary')
      return {
        badge: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
        border: 'border-amber-500/40',
        label: '傳說',
      };
    if (rarity === 'unique')
      return {
        badge: 'bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/40',
        border: 'border-teal-500/40',
        label: '獨特',
      };
    return {
      badge: 'bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-500/40',
      border: 'border-slate-500/40',
      label: '史詩',
    };
  }

  function tagBadgeStyle(tag) {
    if (tag === '神話' || tag === 'T0' || tag === 'T0畢業')
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30';
    if (tag === '覺醒' || tag === '覺醒套')
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    if (tag === '缺陷' || tag === '永恆' || tag === '消缺陷')
      return 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30';
    if (tag === '團本' || tag === '侵蝕套' || tag === '侵蝕核心' || tag === '夜之祝福')
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30';
    return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  }

  function formatRuneStatsBrief(r) {
    const parts = [];
    if (r.atk) parts.push(`攻${r.atk > 0 ? '+' : ''}${r.atk}%`);
    if (r.dmg) parts.push(`給傷+${r.dmg}%`);
    if (r.critRate) parts.push(`暴率+${r.critRate}%`);
    if (r.critDmg) parts.push(`暴傷+${r.critDmg}%`);
    if (r.addDmg) parts.push(`追傷+${r.addDmg}%`);
    if (r.speed) parts.push(`速冷${r.speed > 0 ? '+' : ''}${r.speed}%`);
    return parts.join('・') || '特殊機制';
  }

  // ===========================================================================
  // 4. Character & 21-Class Switching Actions
  // ===========================================================================
  function selectCharacter(charId) {
    const st = getState();
    if (!st.characters.some((c) => c.id === charId)) return;
    st.selectedCharId = charId;
    Sync.saveState();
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

    Sync.saveState();
    Sync.closeModal('classPickerModal');
    renderAll();
    Sync.showToast(`已將「${char.name}」切換為 ${cls.icon} ${cls.name}（已自動對應專屬飾品）`, 'emerald');
  }

  function setSeasonFilter(season) {
    seasonFilter = season;
    renderAll();
  }

  function setSubTab(tab) {
    activeSubTab = tab;
    renderAll();
  }

  // ===========================================================================
  // 5. Render Top Character Strip & 21-Class Header Bar
  // ===========================================================================
  function renderCharacterAndClassBar() {
    const st = getState();
    const activeChar = getActiveChar();
    const activeCls = getActiveClass();
    const activeArch = Data.findArchetypeById(activeCls.archetype);

    // 1. Horizontal Character Strip
    const stripEl = document.getElementById('runeCharStrip');
    if (stripEl) {
      stripEl.innerHTML = st.characters
        .map((c) => {
          const isSel = c.id === activeChar.id;
          const cls = Data.findClassById(c.classId);
          const slots = getCharSlots(c.id);
          const stats = calcBuildStats(slots, { char: c, classId: cls.id });
          return `
            <button type="button" onclick="RunesApp.selectCharacter('${c.id}')" class="snap-start shrink-0 min-w-[164px] sm:min-w-[184px] text-left p-2.5 rounded-2xl border transition-all ${
              isSel
                ? 'bg-white dark:bg-slate-900 border-emerald-500 ring-2 ring-emerald-500/25 shadow-md'
                : 'bg-white/75 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }">
              <div class="flex items-center justify-between gap-1.5">
                <span class="text-xs sm:text-sm font-extrabold truncate">${Sync.escapeHtml(c.name)}</span>
                <span class="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">${stats.totalMultiplier.toFixed(2)}x</span>
              </div>
              <div class="mt-1.5 flex items-center justify-between gap-1 text-[11px]">
                <span class="font-bold text-slate-700 dark:text-slate-300 truncate">${cls.icon} ${Sync.escapeHtml(cls.name)}</span>
                <span class="text-[10px] text-slate-400 font-mono shrink-0">${stats.equippedCount}/10</span>
              </div>
            </button>
          `;
        })
        .join('');
    }

    // 2. Active Class Summary & Quick Switcher Trigger
    const clsSummaryEl = document.getElementById('activeClassSummary');
    if (clsSummaryEl) {
      clsSummaryEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xl shrink-0">
              ${activeCls.icon}
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-sm sm:text-base font-extrabold">${Sync.escapeHtml(activeCls.name)}</span>
                <span class="text-xs text-slate-400 font-medium">${Sync.escapeHtml(activeCls.krName)}</span>
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">${Sync.escapeHtml(activeArch.name)}・${Sync.escapeHtml(activeArch.armorType)}</span>
                ${
                  activeCls.seasonBadge
                    ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border ${seasonBadgeStyle(
                        activeCls.introSeason
                      )}">${Sync.escapeHtml(activeCls.seasonBadge)}</span>`
                    : ''
                }
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span>定位：<strong class="text-slate-700 dark:text-slate-200">${Sync.escapeHtml(activeCls.role)}</strong></span>
                <span>推薦改造：<strong class="font-mono text-emerald-600 dark:text-emerald-400">${Sync.escapeHtml(activeCls.skillMod)}</strong></span>
                <span>星光稜晶：<strong class="text-amber-600 dark:text-amber-300">${Sync.escapeHtml(activeCls.gemPriority)}</strong></span>
              </div>
            </div>
          </div>

          <button type="button" onclick="RunesApp.openClassPickerModal()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-sm transition-colors shrink-0">
            🔄 切換 21 職業
          </button>
        </div>
      `;
    }

    // 3. Season Filter Buttons
    document.querySelectorAll('.rune-season-btn').forEach((btn) => {
      const isAct = btn.getAttribute('data-season') === seasonFilter;
      btn.className = `rune-season-btn px-2.5 py-1 text-xs font-bold rounded-xl transition-all ${
        isAct
          ? 'bg-emerald-600 text-white shadow-sm'
          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }`;
    });

    // Season vs Class Intro Hint
    const seasonNoticeEl = document.getElementById('classSeasonNotice');
    if (seasonNoticeEl) {
      if (activeCls.introSeason === 'S2' && (seasonFilter === 'S0' || seasonFilter === 'S1')) {
        seasonNoticeEl.classList.remove('hidden');
        seasonNoticeEl.innerHTML = `
          <span>ℹ️ <strong>${Sync.escapeHtml(activeCls.name)}</strong> 為韓服 S2 新開放職業，目前賽季篩選為 ${seasonFilter}，專屬 ★10 飾品位於 S2 賽季。</span>
          <button type="button" onclick="RunesApp.setSeasonFilter('S2')" class="px-2.5 py-1 rounded-lg bg-sky-600 text-white font-bold shrink-0">切換至 S2</button>
        `;
      } else if (activeCls.introSeason === 'S1' && seasonFilter === 'S0') {
        seasonNoticeEl.classList.remove('hidden');
        seasonNoticeEl.innerHTML = `
          <span>ℹ️ <strong>${Sync.escapeHtml(activeCls.name)}</strong> 為 S1 開放職業，目前篩選為 S0，專屬飾品位於 S1／S2 賽季。</span>
          <button type="button" onclick="RunesApp.setSeasonFilter('S1')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold shrink-0">切換至 S1</button>
        `;
      } else {
        seasonNoticeEl.classList.add('hidden');
      }
    }

    // 4. Sub-Tab Buttons
    const activeTabCls = 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm';
    const inactiveTabCls = 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
    ['builder', 'recommend', 'codex'].forEach((key) => {
      const btn = document.getElementById(`btnSub_${key}`);
      const panel = document.getElementById(`panel_${key}`);
      if (btn) {
        btn.className = `px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all ${
          activeSubTab === key ? activeTabCls : inactiveTabCls
        }`;
      }
      if (panel) panel.classList.toggle('hidden', activeSubTab !== key);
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
          <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1">
            <span class="text-xs font-extrabold text-slate-700 dark:text-slate-200">${arch.icon} ${Sync.escapeHtml(arch.name)} <span class="text-[11px] font-normal text-slate-400">${Sync.escapeHtml(arch.krName)}</span></span>
            <span class="text-[10px] font-semibold text-slate-400">${Sync.escapeHtml(arch.armorType)}</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            ${classes
              .map((cls) => {
                const isCur = cls.id === activeChar.classId;
                const hasSaved =
                  !isCur && savedClassMap[cls.id] && Object.keys(savedClassMap[cls.id]).length > 0;
                return `
                  <button type="button" onclick="RunesApp.changeCharacterClass('${cls.id}')" class="text-left p-2.5 rounded-xl border transition-all ${
                    isCur
                      ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/25'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 hover:border-emerald-500/60'
                  }">
                    <div class="flex items-center justify-between gap-1">
                      <span class="text-base leading-none">${cls.icon}</span>
                      <div class="flex items-center gap-1">
                        ${
                          cls.seasonBadge
                            ? `<span class="text-[9px] font-extrabold px-1 py-0.5 rounded border ${seasonBadgeStyle(
                                cls.introSeason
                              )}">${cls.introSeason}</span>`
                            : ''
                        }
                        ${
                          isCur
                            ? '<span class="text-[9px] font-extrabold px-1 py-0.5 rounded bg-emerald-600 text-white">目前</span>'
                            : hasSaved
                            ? '<span class="text-[9px] font-bold px-1 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-300">有配裝</span>'
                            : ''
                        }
                      </div>
                    </div>
                    <div class="mt-1.5 text-xs sm:text-sm font-extrabold truncate">${Sync.escapeHtml(cls.name)}</div>
                    <div class="text-[10px] text-slate-400 truncate">${Sync.escapeHtml(cls.krName)}</div>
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
  // 7. Sub-Tab A: 10-Slot Builder, 5 Buckets & Dilution Diagnostics
  // ===========================================================================
  function renderSlotCard(def, slotMap, stats, activeCls) {
    const rid = slotMap[def.key];
    const r = rid ? Data.findRuneById(rid) : null;
    if (!r) {
      const hint =
        def.type === 'accessory' ? `＋ 選擇${activeCls.name}飾品` : '＋ 點擊選擇符文';
      return `
        <button type="button" onclick="RunesApp.openRunePicker('${def.key}')" class="w-full text-left p-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 bg-slate-50/50 dark:bg-slate-800/30 transition-all">
          <div class="text-[10px] font-bold text-slate-400">${Sync.escapeHtml(def.label)}</div>
          <div class="text-xs font-semibold text-slate-400 mt-1">${Sync.escapeHtml(hint)}</div>
        </button>
      `;
    }

    const rs = rarityStyle(r.rarity);
    const isDup = stats.duplicateSlotKeys.has(def.key);
    const isOffClass = stats.offClassSlotKeys.has(def.key);
    const borderCls =
      isDup || isOffClass ? 'border-rose-500 ring-1 ring-rose-500/40' : rs.border;

    return `
      <button type="button" onclick="RunesApp.openRunePicker('${def.key}')" class="w-full text-left p-2.5 rounded-xl border ${borderCls} bg-slate-50/90 dark:bg-slate-800/70 hover:ring-2 hover:ring-emerald-500/40 transition-all">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate">${Sync.escapeHtml(def.label)}</span>
          <div class="flex items-center gap-1 shrink-0">
            <span class="text-[9px] font-mono font-bold px-1 rounded border ${seasonBadgeStyle(r.season)}">${r.season}★${r.star}</span>
            <span class="text-[10px] font-bold px-1.5 rounded border ${rs.badge}">${rs.label}</span>
          </div>
        </div>
        <div class="mt-0.5 flex items-baseline justify-between gap-1">
          <span class="text-xs sm:text-sm font-extrabold truncate">${Sync.escapeHtml(r.shortName || r.name)}</span>
          <span class="text-[10px] text-slate-400 truncate shrink-0">${Sync.escapeHtml(r.krName.replace(/\s*\(S\d\)/, ''))}</span>
        </div>
        <div class="text-[10px] text-slate-600 dark:text-slate-300 mt-1 truncate">
          ${
            isDup
              ? '<span class="text-rose-500 font-bold">⚠ 同名重複（不疊加生效）</span>'
              : isOffClass
              ? `<span class="text-rose-500 font-bold">⚠ 非${Sync.escapeHtml(activeCls.name)}專用（不生效）</span>`
              : Sync.escapeHtml(formatRuneStatsBrief(r))
          }
        </div>
      </button>
    `;
  }

  function renderBuilderTab() {
    const char = getActiveChar();
    const cls = getActiveClass();
    const slotMap = getCharSlots(char.id);
    const params = getCharParams(char.id);
    const stats = calcBuildStats(slotMap, { char, classId: cls.id, params });

    // Base param inputs
    const crInput = document.getElementById('baseCritRateInput');
    const cdInput = document.getElementById('baseCritDmgInput');
    if (crInput) crInput.value = params.baseCritRate;
    if (cdInput) cdInput.value = params.baseCritDmg;

    const accHeaderEl = document.getElementById('accSectionHeader');
    if (accHeaderEl) {
      accHeaderEl.textContent = `飾品／${cls.name}專屬技能符文 (3 格・自動篩選 ${cls.name})`;
    }

    // Conflict & Error Alerts
    const alerts = [];
    if (stats.duplicates.length > 0) {
      alerts.push(
        `同名符文重複裝備（${stats.duplicates.join('、')}）：遊戲內同名防具／飾品無法疊加，重複格已自動排除計分。`
      );
    }
    if (stats.hasRaidConflict) {
      alerts.push(
        'S1 塔巴勒塔斯團本符文「蒼白閃光」與「搖曳火焰」遊戲內互斥不可同時裝備，請替換其中一顆。'
      );
    }
    if (stats.offClassAccessories.length > 0) {
      alerts.push(
        `偵測到非「${cls.name}」專屬飾品（${stats.offClassAccessories.join('、')}），請點擊該飾品格替換為${cls.name}飾品。`
      );
    }

    const alertEl = document.getElementById('runeConflictAlert');
    if (alertEl) {
      if (alerts.length > 0) {
        alertEl.innerHTML = alerts.map((a) => `<div>⚠️ ${Sync.escapeHtml(a)}</div>`).join('');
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
    if (stats.hasAwakenArmor && stats.hasAwakenEmblem) {
      synChips.push(
        `<span class="px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-[11px] font-bold text-emerald-100">✨ 覺醒套翻倍聯動中${
          stats.hasBlindProphet ? ' (+盲眼減CD)' : ''
        }</span>`
      );
    }
    if (stats.hasDefect && stats.hasEternity) {
      synChips.push(
        `<span class="px-2 py-0.5 rounded-full bg-teal-400/20 border border-teal-300/40 text-[11px] font-bold text-teal-100">🛡️ 永恆已消除全部缺陷</span>`
      );
    }
    if (stats.erosionCount > 0 && stats.hasEternalNight) {
      synChips.push(
        `<span class="px-2 py-0.5 rounded-full bg-sky-400/20 border border-sky-300/40 text-[11px] font-bold text-sky-100">🌙 永恆之夜＋侵蝕套聯動 (${stats.erosionCount}件)</span>`
      );
    }
    const synBar = document.getElementById('activeSynergyBar');
    if (synBar) {
      synBar.innerHTML = synChips.join('');
      synBar.classList.toggle('hidden', synChips.length === 0);
    }

    // 5 Multiplicative Bucket Bars
    const bars = [
      { label: '1. 攻擊力乘區', sub: `+${stats.atkSum.toFixed(1)}%`, mult: stats.mAtk, color: 'bg-rose-500' },
      { label: '2. 給予傷害乘區', sub: `+${stats.dmgSum.toFixed(1)}%`, mult: stats.mDmg, color: 'bg-amber-500' },
      {
        label: '3. 暴擊期望乘區',
        sub: `率 ${stats.effCR.toFixed(1)}%${stats.critOvercap > 0 ? `(溢${stats.critOvercap.toFixed(0)}%)` : ''} / 傷 ${stats.effCD.toFixed(0)}%`,
        mult: stats.mCrit,
        color: 'bg-teal-500',
      },
      { label: '4. 追加傷害乘區', sub: `+${stats.addDmgSum.toFixed(1)}%`, mult: stats.mAdd, color: 'bg-sky-500' },
      { label: '5. 攻速／冷卻乘區', sub: `+${stats.speedSum.toFixed(1)}%`, mult: stats.mSpeed, color: 'bg-emerald-500' },
    ];

    document.getElementById('runeMultiplierBars').innerHTML = bars
      .map((b) => {
        const pct = Math.min(100, Math.max(6, (b.mult - 1) * 115));
        return `
          <div>
            <div class="flex items-center justify-between text-xs mb-0.5">
              <span class="font-bold">${b.label} <span class="font-normal text-[11px] text-slate-500 dark:text-slate-400">(${b.sub})</span></span>
              <span class="font-mono font-extrabold">${b.mult.toFixed(2)}x</span>
            </div>
            <div class="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div class="h-full ${b.color} rounded-full transition-all duration-300" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // Dilution & Synergy Diagnostics
    const sortedMarginal = [...stats.marginal].sort((a, b) => b.gainPer10 - a.gainPer10);
    const bestNext = sortedMarginal[0];
    const mostDiluted = sortedMarginal[sortedMarginal.length - 1];
    const tips = [];

    if (stats.critOvercap > 0.5) {
      tips.push(
        `<div class="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300"><strong>⚠️ 暴擊率溢出警告：</strong>面板＋符文暴擊率達 <strong>${stats.rawCR.toFixed(1)}%</strong>（溢出 ${stats.critOvercap.toFixed(1)}% 無效），建議將暴率武器／防具換成暴傷（如光彩+／暴君／蛋白石聖杯）或追擊（搖曳火焰）。</div>`
      );
    }
    if (stats.hasAwakenArmor && !stats.hasAwakenEmblem) {
      tips.push(
        `<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300"><strong>💡 覺醒套未觸發：</strong>已裝備覺醒套防具（壓倒性力量／細膩手法），請搭配具「覺醒」標籤的徽章（如遙遠之光、山脈君主、大魔法師、解放）以啟動 20 秒數值翻倍！</div>`
      );
    }
    if (stats.hasDefect && !stats.hasEternity) {
      tips.push(
        `<div class="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300"><strong>💡 缺陷副作用提醒：</strong>目前配裝含有「缺陷」符文（暴君／隱士+／古代守護者／無法者／神殿騎士），若取得 S1 神話防具「永恆」即可完全消除負面缺陷並額外 +15% 傷害。</div>`
      );
    }
    if (stats.erosionCount > 0 && !stats.hasEternalNight) {
      tips.push(
        `<div class="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300"><strong>💡 侵蝕套循環提示：</strong>已裝備 S2 侵蝕套防具，搭配徽章「永恆之夜」可縮短汙染冷卻並大幅提高 2 階翻倍覆蓋率。</div>`
      );
    }

    document.getElementById('runeDilutionReport').innerHTML = `
      <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
        <strong>✅ 邊際收益最高（優先補強）：${bestNext.short}</strong><br />
        目前該乘區為 <strong>${bestNext.mult.toFixed(2)}x</strong>，每再堆 +10% 約可實質提升總期望傷害 <strong>+${bestNext.gainPer10.toFixed(2)}%</strong>。
      </div>
      <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300">
        <strong>📉 較易稀釋乘區：${mostDiluted.short}</strong><br />
        目前該乘區已達 <strong>${mostDiluted.mult.toFixed(2)}x</strong>，再堆 +10% 僅實質提升 <strong>+${mostDiluted.gainPer10.toFixed(2)}%</strong>，建議分配至其他獨立乘區。
      </div>
      ${tips.join('')}
    `;
  }

  function updateBaseParam(key, val) {
    const st = getState();
    const char = getActiveChar();
    const num = Math.max(0, Number(val) || 0);
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id][key] = num;
    st.runeParams[key] = num;
    Sync.saveState();
    renderBuilderTab();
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
      hintEl.textContent =
        def.type === 'accessory'
          ? `自動篩選：${cls.icon} ${cls.name}專屬飾品｜${seasonText}`
          : `目前顯示：通用${def.shortLabel}｜${seasonText}`;
    }

    const otherEquippedIds = new Set(
      Object.entries(currentSlots)
        .filter(([k]) => k !== currentPickSlotKey)
        .map(([, v]) => v)
    );

    const candidates = Data.OFFICIAL_RUNES.filter((r) => r.slot === def.type)
      .filter((r) => (def.type === 'accessory' ? r.classId === cls.id : true))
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
        const testMap = { ...currentSlots, [currentPickSlotKey]: r.id };
        const newTotal = calcBuildStats(testMap, { char, classId: cls.id, params }).totalMultiplier;
        const deltaPct = (newTotal / currentTotal - 1) * 100;
        const isRaidConflict =
          (r.id === 's1_a_paleflash' && otherEquippedIds.has('s1_a_flickerflame')) ||
          (r.id === 's1_a_flickerflame' && otherEquippedIds.has('s1_a_paleflash'));
        return {
          rune: r,
          newTotal,
          deltaPct,
          isCurrent: currentSlots[currentPickSlotKey] === r.id,
          isDup: otherEquippedIds.has(r.id),
          isRaidConflict,
        };
      })
      .sort((a, b) => b.deltaPct - a.deltaPct);

    const listEl = document.getElementById('runePickerList');
    if (!listEl) return;

    if (candidates.length === 0) {
      listEl.innerHTML = `
        <div class="text-center py-8 text-xs text-slate-400 space-y-2">
          <div>找不到符合條件的符文（可勾選上方「顯示跨賽季符文」檢視其他賽季）</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = candidates
      .map(({ rune, deltaPct, isCurrent, isDup, isRaidConflict }) => {
        const rs = rarityStyle(rune.rarity);
        const deltaCls =
          deltaPct > 0.05
            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30'
            : deltaPct < -0.05
            ? 'text-rose-600 dark:text-rose-300 bg-rose-500/15 border border-rose-500/30'
            : 'text-slate-500 bg-slate-200/70 dark:bg-slate-800';

        const tagsHtml = (rune.tags || [])
          .map(
            (t) =>
              `<span class="text-[10px] px-1.5 py-0.5 rounded border ${tagBadgeStyle(t)}">#${Sync.escapeHtml(
                t
              )}</span>`
          )
          .join('');

        return `
          <button type="button" onclick="RunesApp.equipRuneToSlot('${currentPickSlotKey}', '${rune.id}')" class="w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
            isCurrent
              ? 'border-emerald-500 bg-emerald-500/10'
              : 'border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-800/50'
          }">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] font-mono font-bold px-1.5 rounded border ${seasonBadgeStyle(
                  rune.season
                )}">${rune.season}★${rune.star}</span>
                <span class="text-[10px] font-bold px-1.5 rounded border ${rs.badge}">${rs.label}</span>
                <span class="text-xs sm:text-sm font-extrabold">${Sync.escapeHtml(rune.name)}</span>
                <span class="text-[11px] text-slate-400">${Sync.escapeHtml(rune.krName || '')}</span>
                ${isCurrent ? '<span class="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">（目前裝備）</span>' : ''}
                ${isDup ? '<span class="text-[10px] font-bold text-rose-500">⚠ 他格已裝（不疊加）</span>' : ''}
                ${isRaidConflict ? '<span class="text-[10px] font-bold text-amber-500">⚠ 團本互斥</span>' : ''}
              </div>
              <div class="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mt-1">
                ${Sync.escapeHtml(formatRuneStatsBrief(rune))}
                <span class="text-[10px] font-normal text-slate-400 ml-1">（覆蓋率 ${Math.round(
                  (rune.uptime || 1) * 100
                )}%）</span>
              </div>
              ${rune.desc ? `<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">${Sync.escapeHtml(rune.desc)}</div>` : ''}
              ${tagsHtml ? `<div class="flex flex-wrap gap-1 mt-1.5">${tagsHtml}</div>` : ''}
            </div>
            <div class="shrink-0 text-right">
              <span class="inline-block px-2.5 py-1 rounded-xl font-mono text-xs font-extrabold ${deltaCls}">
                ${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(2)}%
              </span>
              <div class="text-[10px] text-slate-400 mt-0.5">Δ 期望總傷</div>
            </div>
          </button>
        `;
      })
      .join('');
  }

  // ===========================================================================
  // 9. Sub-Tab B: 1-Click Class Meta Presets & Owned-Rune Top 3 Solver
  // ===========================================================================
  function applyPreset(presetId) {
    const preset = Data.RUNE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const st = getState();
    const char = getActiveChar();
    if (preset.classId && char.classId !== preset.classId) {
      char.classId = preset.classId;
    }
    st.charRunes[char.id] = { ...preset.slots };
    saveCurrentCharSlotsSnapshot(char.id, char.classId, preset.slots);
    Sync.saveState();
    activeSubTab = 'builder';
    renderAll();
    Sync.showToast(`已套用流派範本「${preset.title}」`, 'emerald');
  }

  function applyComputedCombo(idx) {
    const combo = window.__mabiTop3Combos?.[idx];
    if (!combo) return;
    const st = getState();
    const char = getActiveChar();
    st.charRunes[char.id] = { ...combo };
    saveCurrentCharSlotsSnapshot(char.id, char.classId, combo);
    Sync.saveState();
    activeSubTab = 'builder';
    renderAll();
    Sync.showToast(`已將最佳 TOP ${idx + 1} 組合套用至「${char.name}」！`, 'emerald');
  }

  function togglePresetShowAllSeasons(flag) {
    presetShowAllSeasons = Boolean(flag);
    renderRecommendTab();
  }

  function updateWeightSlider(kind, val) {
    const st = getState();
    const char = getActiveChar();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    const num = Number(val) || 1.0;
    if (kind === 'multi') st.charRuneParams[char.id].multiWeight = num;
    else st.charRuneParams[char.id].burstWeight = num;
    Sync.saveState();
    const mLbl = document.getElementById('weightMultiLabel');
    const bLbl = document.getElementById('weightBurstLabel');
    if (mLbl && kind === 'multi') mLbl.textContent = `${num.toFixed(2)}x`;
    if (bLbl && kind === 'burst') bLbl.textContent = `${num.toFixed(2)}x`;
  }

  function resetWeightsToClassDefault() {
    const st = getState();
    const char = getActiveChar();
    const cls = getActiveClass();
    if (!st.charRuneParams[char.id]) st.charRuneParams[char.id] = {};
    st.charRuneParams[char.id].multiWeight = cls.defaultWeights.multi;
    st.charRuneParams[char.id].burstWeight = cls.defaultWeights.burst;
    Sync.saveState();
    renderRecommendTab();
    Sync.showToast(`已套用「${cls.name}」推薦輸出權重`, 'teal');
  }

  function toggleOwnedRune(runeId, rerenderCodex = false) {
    const st = getState();
    const set = new Set(st.ownedRunes || []);
    if (set.has(runeId)) set.delete(runeId);
    else set.add(runeId);
    st.ownedRunes = Array.from(set);
    Sync.saveState();
    if (rerenderCodex) renderCodexTab();
    else renderRecommendTab();
  }

  function selectAllVisibleOwnedRunes(flag) {
    const st = getState();
    const cls = getActiveClass();
    const set = new Set(st.ownedRunes || []);
    Data.OFFICIAL_RUNES.forEach((r) => {
      if (seasonFilter !== 'ALL' && r.season !== seasonFilter) return;
      if (r.slot === 'accessory' && r.classId !== cls.id) return;
      if (flag) set.add(r.id);
      else set.delete(r.id);
    });
    st.ownedRunes = Array.from(set);
    Sync.saveState();
    renderRecommendTab();
  }

  function runBestCombinationSearch() {
    const st = getState();
    const char = getActiveChar();
    const cls = getActiveClass();
    const params = getCharParams(char.id);
    const weights = {
      multi: params.multiWeight,
      burst: params.burstWeight,
    };
    const ownedSet = new Set(st.ownedRunes || []);
    const currentTotal = calcBuildStats(getCharSlots(char.id), { char, classId: cls.id, params }).totalMultiplier;

    const pool = Data.OFFICIAL_RUNES.filter((r) => {
      if (seasonFilter !== 'ALL' && r.season !== seasonFilter) return false;
      if (r.slot === 'accessory' && r.classId !== cls.id) return false;
      return ownedSet.has(r.id);
    });

    const byType = {
      weapon: pool.filter((r) => r.slot === 'weapon'),
      emblem: pool.filter((r) => r.slot === 'emblem'),
      armor: pool.filter((r) => r.slot === 'armor'),
      accessory: pool.filter((r) => r.slot === 'accessory'),
    };

    const scoreSingle = (r) => {
      let s =
        ((Number(r.atk) || 0) +
          (Number(r.dmg) || 0) * 1.05 +
          (Number(r.critRate) || 0) * 1.15 +
          (Number(r.critDmg) || 0) * 0.58 * weights.burst +
          (Number(r.addDmg) || 0) * 1.05 * weights.multi +
          (Number(r.speed) || 0) * 0.92) *
        (Number(r.uptime) || 1);
      if ((r.tags || []).includes('覺醒套') || (r.tags || []).includes('覺醒')) s += 4.5;
      if ((r.tags || []).includes('侵蝕套') || (r.tags || []).includes('侵蝕核心')) s += 4.5;
      return s;
    };

    const pickK = (arr, k) => {
      const res = [];
      const n = arr.length;
      const limit = Math.min(k, n);
      if (limit === 0) return [[]];
      const dfs = (start, path) => {
        if (path.length === limit) {
          res.push([...path]);
          return;
        }
        for (let i = start; i < n; i++) {
          path.push(arr[i].id);
          dfs(i + 1, path);
          path.pop();
          if (res.length > 300) return;
        }
      };
      dfs(0, []);
      return res;
    };

    const weapons = byType.weapon.length
      ? [...byType.weapon].sort((a, b) => scoreSingle(b) - scoreSingle(a)).slice(0, 6)
      : [null];
    const emblems = byType.emblem.length
      ? [...byType.emblem].sort((a, b) => scoreSingle(b) - scoreSingle(a)).slice(0, 5)
      : [null];
    const armorsTop = [...byType.armor].sort((a, b) => scoreSingle(b) - scoreSingle(a)).slice(0, 11);
    const accsTop = [...byType.accessory].sort((a, b) => scoreSingle(b) - scoreSingle(a)).slice(0, 6);

    const armorCombos = pickK(armorsTop, 5).filter(
      (list) => !(list.includes('s1_a_paleflash') && list.includes('s1_a_flickerflame'))
    );
    const accCombos = pickK(accsTop, 3);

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

            const stCalc = calcBuildStats(slotMap, { char, classId: cls.id, params, weights });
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

    const outEl = document.getElementById('top3ResultsArea');
    if (!outEl) return;

    if (topResults.length === 0 || topResults[0].stats.equippedCount === 0) {
      outEl.innerHTML = `<div class="text-center py-6 text-xs text-rose-500 font-semibold">請至少在上方勾選幾顆已持有的符文後再執行計算！</div>`;
      return;
    }

    window.__mabiTop3Combos = topResults.map((x) => x.slotMap);
    outEl.innerHTML = topResults
      .map((res, idx) => {
        const deltaVsCur = (res.stats.totalMultiplier / currentTotal - 1) * 100;
        const deltaBadge =
          Math.abs(deltaVsCur) < 0.05
            ? '<span class="text-[11px] font-mono text-slate-400">（與目前配裝相當）</span>'
            : deltaVsCur > 0
            ? `<span class="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">較目前 +${deltaVsCur.toFixed(1)}%</span>`
            : `<span class="text-[11px] font-mono font-bold text-rose-500">較目前 ${deltaVsCur.toFixed(1)}%</span>`;

        const chips = Data.SLOT_DEFS.map((d) => {
          const r = res.slotMap[d.key] ? Data.findRuneById(res.slotMap[d.key]) : null;
          if (!r) return '';
          const rs = rarityStyle(r.rarity);
          return `<span class="px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${rs.badge}">[${d.shortLabel}] ${Sync.escapeHtml(
            r.shortName || r.name
          )}</span>`;
        }).join('');

        return `
          <div class="p-3.5 rounded-2xl border ${
            idx === 0
              ? 'border-emerald-500 bg-emerald-500/10'
              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
          } space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-extrabold px-2 py-0.5 rounded-lg ${
                  idx === 0 ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700'
                }">TOP ${idx + 1}</span>
                <span class="font-mono text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-300">${res.stats.totalMultiplier.toFixed(
                  2
                )}x</span>
                ${deltaBadge}
                <span class="text-[11px] text-slate-500 dark:text-slate-400">
                  (攻+${res.stats.atkSum.toFixed(0)}%・傷+${res.stats.dmgSum.toFixed(0)}%・暴率${res.stats.effCR.toFixed(0)}%・追+${res.stats.addDmgSum.toFixed(0)}%・速+${res.stats.speedSum.toFixed(0)}%)
                </span>
              </div>
              <button type="button" onclick="RunesApp.applyComputedCombo(${idx})" class="px-3 py-1.5 text-xs font-extrabold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shrink-0">
                套用此組合
              </button>
            </div>
            <div class="flex flex-wrap gap-1.5">${chips}</div>
          </div>
        `;
      })
      .join('');

    Sync.showToast(`已完成「${cls.name}」最佳 Top 3 配裝計算！`, 'emerald');
  }

  function renderRecommendTab() {
    const char = getActiveChar();
    const cls = getActiveClass();
    const params = getCharParams(char.id);

    // Header & toggles
    const presetHeaderEl = document.getElementById('presetClassHeader');
    if (presetHeaderEl) {
      presetHeaderEl.textContent = `🔥 ${cls.icon} ${cls.name}（${cls.krName}）熱門流派推薦範本`;
    }
    const chkAllSeasons = document.getElementById('chkPresetAllSeasons');
    if (chkAllSeasons) chkAllSeasons.checked = presetShowAllSeasons;

    // 1. Class Presets Grid
    const classPresets = Data.RUNE_PRESETS.filter(
      (p) =>
        p.classId === cls.id &&
        (presetShowAllSeasons || seasonFilter === 'ALL' || p.season === seasonFilter)
    );

    const presetGrid = document.getElementById('runePresetGrid');
    if (presetGrid) {
      if (classPresets.length === 0) {
        presetGrid.innerHTML = `
          <div class="col-span-full p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            ${Sync.escapeHtml(cls.name)} 在 ${seasonFilter} 賽季無獨立範本（可勾選右上角「顯示該職業跨賽季範本」檢視全賽季配裝）。
          </div>
        `;
      } else {
        presetGrid.innerHTML = classPresets
          .map((p) => {
            const stCalc = calcBuildStats(p.slots, { char, classId: cls.id, params });
            const runeNames = Data.SLOT_DEFS.map((d) => {
              const r = p.slots[d.key] ? Data.findRuneById(p.slots[d.key]) : null;
              return r ? r.shortName || r.name : null;
            })
              .filter(Boolean)
              .join('・');
            return `
              <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-2.5">
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${seasonBadgeStyle(
                        p.season
                      )}">${p.season}</span>
                      <h3 class="text-xs sm:text-sm font-extrabold truncate">${Sync.escapeHtml(p.title)}</h3>
                    </div>
                    <span class="font-mono text-xs font-extrabold px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">${stCalc.totalMultiplier.toFixed(
                      2
                    )}x</span>
                  </div>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">${Sync.escapeHtml(
                    p.desc
                  )}</p>
                  <div class="mt-2 text-[11px] text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-900/60 p-2 rounded-xl border border-slate-200/70 dark:border-slate-800 leading-relaxed">
                    ${Sync.escapeHtml(runeNames)}
                  </div>
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700/70">
                  <span class="text-[10px] font-mono text-slate-500">攻+${stCalc.atkSum.toFixed(0)}%・傷+${stCalc.dmgSum.toFixed(0)}%・追+${stCalc.addDmgSum.toFixed(0)}%・速+${stCalc.speedSum.toFixed(0)}%</span>
                  <button type="button" onclick="RunesApp.applyPreset('${p.id}')" class="px-3 py-1.5 text-xs font-extrabold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors">
                    一鍵套用
                  </button>
                </div>
              </div>
            `;
          })
          .join('');
      }
    }

    // 2. Weight Sliders
    const mSlider = document.getElementById('weightMultiSlider');
    const bSlider = document.getElementById('weightBurstSlider');
    const mLabel = document.getElementById('weightMultiLabel');
    const bLabel = document.getElementById('weightBurstLabel');
    if (mSlider) mSlider.value = params.multiWeight;
    if (bSlider) bSlider.value = params.burstWeight;
    if (mLabel) mLabel.textContent = `${params.multiWeight.toFixed(2)}x`;
    if (bLabel) bLabel.textContent = `${params.burstWeight.toFixed(2)}x`;

    // 3. Owned Rune Checklist (Universal + Active Class Accessories)
    const ownedSet = new Set(getState().ownedRunes || []);
    const seasonPool = Data.OFFICIAL_RUNES.filter(
      (r) =>
        (seasonFilter === 'ALL' || r.season === seasonFilter) &&
        (r.slot !== 'accessory' || r.classId === cls.id)
    );

    const groups = [
      { type: 'weapon', label: '武器符文' },
      { type: 'emblem', label: '紋章／徽章符文' },
      { type: 'armor', label: '防具符文' },
      { type: 'accessory', label: `${cls.icon} ${cls.name}專屬飾品符文` },
    ];

    const checklistEl = document.getElementById('ownedRuneChecklist');
    if (checklistEl) {
      checklistEl.innerHTML = groups
        .map((g) => {
          const items = seasonPool.filter((r) => r.slot === g.type);
          return `
            <div>
              <div class="text-xs font-extrabold text-slate-600 dark:text-slate-300 mb-1.5">${Sync.escapeHtml(
                g.label
              )} <span class="font-mono text-[11px] opacity-70">(${items.filter((i) => ownedSet.has(i.id)).length}/${
            items.length
          })</span></div>
              <div class="flex flex-wrap gap-1.5">
                ${
                  items.length === 0
                    ? `<span class="text-[11px] text-slate-400">此賽季無對應項目</span>`
                    : items
                        .map((r) => {
                          const checked = ownedSet.has(r.id);
                          const rs = rarityStyle(r.rarity);
                          return `
                            <button type="button" onclick="RunesApp.toggleOwnedRune('${r.id}')" class="px-2.5 py-1 text-xs rounded-xl border transition-all ${
                              checked
                                ? `${rs.badge} font-bold shadow-sm`
                                : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-400'
                            }">
                              ${checked ? '✓ ' : ''}${seasonFilter === 'ALL' ? `[${r.season}] ` : ''}${Sync.escapeHtml(
                            r.shortName || r.name
                          )}
                            </button>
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

  // ===========================================================================
  // 10. Sub-Tab C: Read-Only Official Bilingual Rune Codex
  // ===========================================================================
  function setCodexClassFilter(val) {
    codexClassFilter = val;
    renderCodexTab();
  }

  function renderCodexTab() {
    const activeCls = getActiveClass();
    const clsSel = document.getElementById('runeCodexClassFilter');
    if (clsSel) {
      const prev = codexClassFilter;
      clsSel.innerHTML = `
        <option value="current">飾品：目前職業（${Sync.escapeHtml(activeCls.name)}）</option>
        <option value="all">飾品：全部 21 職業</option>
        ${Data.ARCHETYPES.map((arch) => {
          const opts = Data.CLASSES.filter((c) => c.archetype === arch.id)
            .map((c) => `<option value="${c.id}">${c.icon} ${Sync.escapeHtml(c.name)} (${Sync.escapeHtml(c.krName)})</option>`)
            .join('');
          return `<optgroup label="${Sync.escapeHtml(arch.name)}">${opts}</optgroup>`;
        }).join('')}
      `;
      clsSel.value = prev;
    }

    const kw = (document.getElementById('runeCodexSearch')?.value || '').trim().toLowerCase();
    const slotFilter = document.getElementById('runeCodexSlotFilter')?.value || 'all';
    const rarityFilter = document.getElementById('runeCodexRarityFilter')?.value || 'all';
    const tagFilter = document.getElementById('runeCodexTagFilter')?.value || 'all';
    const slotLabelMap = { weapon: '武器', emblem: '徽章', armor: '防具', accessory: '飾品' };
    const ownedSet = new Set(getState().ownedRunes || []);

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
      badgeEl.textContent = `顯示 ${list.length} / 全庫 ${Data.OFFICIAL_RUNES.length} 枚官方符文`;
    }

    const grid = document.getElementById('runeCodexGrid');
    if (!grid) return;

    if (list.length === 0) {
      grid.innerHTML = `<div class="col-span-full text-center py-10 text-xs text-slate-400">找不到符合篩選條件的官方符文</div>`;
      return;
    }

    grid.innerHTML = list
      .map((r) => {
        const rs = rarityStyle(r.rarity);
        const isOwned = ownedSet.has(r.id);
        const tagBadges = (r.tags || [])
          .map(
            (t) =>
              `<span class="text-[10px] px-1.5 py-0.5 rounded border ${tagBadgeStyle(t)}">#${Sync.escapeHtml(
                t
              )}</span>`
          )
          .join('');
        return `
          <div class="p-3 rounded-2xl bg-white dark:bg-slate-900 border ${rs.border} shadow-sm flex flex-col justify-between gap-2">
            <div>
              <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1 min-w-0 flex-wrap">
                  <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${seasonBadgeStyle(
                    r.season
                  )}">${r.season}・★${r.star}</span>
                  <span class="text-[10px] font-bold px-1.5 py-0.5 rounded border ${rs.badge}">${rs.label}</span>
                  <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">${
                    slotLabelMap[r.slot] || r.slot
                  }</span>
                </div>
                <button type="button" onclick="RunesApp.toggleOwnedRune('${r.id}', true)" class="text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-colors shrink-0 ${
                  isOwned
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                }" title="切換持有狀態（供智慧推薦 Top 3 計算使用）">
                  ${isOwned ? '✓ 已持有' : '＋ 標記持有'}
                </button>
              </div>
              <div class="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
                <span class="text-sm font-extrabold">${Sync.escapeHtml(r.name)}</span>
                <span class="text-[11px] text-slate-400 font-medium">${Sync.escapeHtml(r.krName || '')}</span>
              </div>
              <div class="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                ${Sync.escapeHtml(formatRuneStatsBrief(r))}
                <span class="text-[10px] font-normal text-slate-400 ml-1">覆蓋 ${Math.round(
                  (r.uptime || 1) * 100
                )}%</span>
              </div>
              ${r.desc ? `<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">${Sync.escapeHtml(r.desc)}</div>` : ''}
            </div>
            ${tagBadges ? `<div class="flex flex-wrap gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">${tagBadges}</div>` : ''}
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
      classSel.innerHTML = Data.ARCHETYPES.map((arch) => {
        const opts = Data.CLASSES.filter((c) => c.archetype === arch.id)
          .map((c) => `<option value="${c.id}">${c.icon} ${Sync.escapeHtml(c.name)}</option>`)
          .join('');
        return `<optgroup label="${Sync.escapeHtml(arch.name)}">${opts}</optgroup>`;
      }).join('');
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
    const classId = clsEl?.value || 'fighter';
    if (!name) {
      Sync.showToast('請輸入角色名稱', 'rose');
      return;
    }
    const newId = 'c_' + Date.now();
    st.characters.push({ id: newId, name, tag, classId });
    st.selectedCharId = newId;

    // Initialize default S1/S2 preset for newly created character
    const preset =
      Data.RUNE_PRESETS.find((p) => p.classId === classId && p.season === 'S1') ||
      Data.RUNE_PRESETS.find((p) => p.classId === classId);
    if (preset) {
      st.charRunes[newId] = { ...preset.slots };
      saveCurrentCharSlotsSnapshot(newId, classId, preset.slots);
    }

    if (nameEl) nameEl.value = '';
    if (tagEl) tagEl.value = '';
    Sync.saveState();
    renderCharModal();
    renderAll();
    Sync.showToast(`已新增角色「${name}」並載入預設配裝`, 'emerald');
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
    } else {
      const trimmed = String(val || '').trim();
      if (field === 'name' && !trimmed) return;
      c[field] = trimmed || '分身';
    }
    Sync.saveState();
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
      `確定要刪除角色「${c.name}」及其日常待辦、背包與符文配裝紀錄嗎？`,
      () => {
        st.characters = st.characters.filter((x) => x.id !== charId);
        delete st.checks?.[charId];
        if (st.inventory?.chars) delete st.inventory.chars[charId];
        delete st.charRunes?.[charId];
        delete st.charClassRunes?.[charId];
        delete st.charRuneParams?.[charId];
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
        const classOpts = Data.CLASSES.map(
          (cls) =>
            `<option value="${cls.id}" ${cls.id === c.classId ? 'selected' : ''}>${cls.icon} ${Sync.escapeHtml(
              cls.name
            )}</option>`
        ).join('');
        return `
          <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center gap-2">
            <input type="text" value="${Sync.escapeHtml(c.name)}" onchange="RunesApp.updateCharacterField('${c.id}', 'name', this.value)" class="flex-1 min-w-[96px] px-2.5 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
            <select onchange="RunesApp.updateCharacterField('${c.id}', 'classId', this.value)" class="px-2 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
              ${classOpts}
            </select>
            <input type="text" value="${Sync.escapeHtml(c.tag)}" onchange="RunesApp.updateCharacterField('${c.id}', 'tag', this.value)" class="w-24 px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" onclick="RunesApp.moveCharacter(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="px-2 py-1 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-30">↑</button>
              <button type="button" onclick="RunesApp.moveCharacter(${idx}, 1)" ${idx === st.characters.length - 1 ? 'disabled' : ''} class="px-2 py-1 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-30">↓</button>
              <button type="button" onclick="RunesApp.deleteCharacter('${c.id}')" class="px-2 py-1 text-xs rounded-lg text-rose-500 hover:bg-rose-500/10">刪除</button>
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
    else if (activeSubTab === 'recommend') renderRecommendTab();
    else renderCodexTab();
  }

  function boot() {
    Sync.init({
      normalizeState: normalizeRunesState,
      onStateChange: () => {
        renderAll();
      },
    });
    renderAll();
  }

  window.RunesApp = {
    selectCharacter,
    changeCharacterClass,
    openClassPickerModal,
    setSeasonFilter,
    setSubTab,
    updateBaseParam,
    clearCurrentCharRunes,
    openRunePicker,
    togglePickerCrossSeason,
    renderRunePickerList,
    equipRuneToSlot,
    unequipPickedSlot,
    applyPreset,
    applyComputedCombo,
    togglePresetShowAllSeasons,
    updateWeightSlider,
    resetWeightsToClassDefault,
    toggleOwnedRune,
    selectAllVisibleOwnedRunes,
    runBestCombinationSearch,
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

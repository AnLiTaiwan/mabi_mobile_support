/**
 * Mabinogi Mobile Official Rune & 21-Class Database (S0 ★6 / S1 ★8 TW / S2 ★10 KR)
 * Read-only official database referencing mine-9woo.com/tools/mabimo/, KR NamuWiki/Inven & TW meta.
 */
(function () {
  'use strict';

  // ===========================================================================
  // 1. 10 Equipment Slot Definitions
  // ===========================================================================
  const SLOT_DEFS = [
    { key: 'weapon', label: '主武器', shortLabel: '武器', type: 'weapon', group: 'primary' },
    { key: 'emblem', label: '紋章／徽章', shortLabel: '徽章', type: 'emblem', group: 'primary' },
    { key: 'armor1', label: '防具 1（頭盔）', shortLabel: '頭盔', type: 'armor', group: 'armor' },
    { key: 'armor2', label: '防具 2（上衣）', shortLabel: '上衣', type: 'armor', group: 'armor' },
    { key: 'armor3', label: '防具 3（下裝）', shortLabel: '下裝', type: 'armor', group: 'armor' },
    { key: 'armor4', label: '防具 4（手套）', shortLabel: '手套', type: 'armor', group: 'armor' },
    { key: 'armor5', label: '防具 5（鞋子）', shortLabel: '鞋子', type: 'armor', group: 'armor' },
    { key: 'acc1', label: '飾品 1（項鍊）', shortLabel: '項鍊', type: 'accessory', group: 'accessory' },
    { key: 'acc2', label: '飾品 2（戒指）', shortLabel: '戒指', type: 'accessory', group: 'accessory' },
    { key: 'acc3', label: '飾品 3（耳環）', shortLabel: '耳環', type: 'accessory', group: 'accessory' },
  ];

  // ===========================================================================
  // 2. 6 Archetypes & All 21 Official Classes
  // ===========================================================================
  const ARCHETYPES = [
    { id: 'warrior_group', name: '戰士系', krName: '전사 계열', icon: '⚔️', armorType: '重甲' },
    { id: 'archer_group', name: '弓手系', krName: '궁수 계열', icon: '🏹', armorType: '輕甲' },
    { id: 'mage_group', name: '魔法師系', krName: '마법사 계열', icon: '🪄', armorType: '布衣' },
    { id: 'healer_group', name: '治癒師系', krName: '힐러 계열', icon: '✨', armorType: '布衣/輕甲' },
    { id: 'bard_group', name: '吟遊詩人系', krName: '음유시인 계열', icon: '🎵', armorType: '輕甲' },
    { id: 'thief_group', name: '盜賊系', krName: '도적 계열', icon: '🗡️', armorType: '輕甲' },
  ];

  const CLASSES = [
    // 1. 戰士系 (4)
    {
      id: 'warrior',
      archetype: 'warrior_group',
      name: '戰士',
      krName: '전사',
      icon: '🛡️',
      introSeason: 'S0',
      role: '輸出型坦克・破防核心',
      skillMod: '2・4・6',
      gemPriority: '強打 > 妨害 > 移動',
      defaultWeights: { multi: 0.95, burst: 1.15 },
    },
    {
      id: 'greatsword',
      archetype: 'warrior_group',
      name: '大劍戰士',
      krName: '대검전사',
      icon: '🗡️',
      introSeason: 'S0',
      role: '蓄力重擊・霸體強打',
      skillMod: '4・5・6 (或 1・5・6)',
      gemPriority: '強打 > 輔助 > 強打冷卻',
      defaultWeights: { multi: 0.9, burst: 1.25 },
    },
    {
      id: 'swordmaster',
      archetype: 'warrior_group',
      name: '劍術士',
      krName: '검술사',
      icon: '⚔️',
      introSeason: 'S0',
      role: '秘劍刷新・一閃爆發',
      skillMod: '4・5・6',
      gemPriority: '強打 > 輔助 > 移動',
      defaultWeights: { multi: 1.05, burst: 1.2 },
    },
    {
      id: 'knight',
      archetype: 'warrior_group',
      name: '騎士',
      krName: '기사',
      icon: '🏇',
      introSeason: 'S2',
      seasonBadge: 'S2 新職',
      role: '長槍大盾・前線突破',
      skillMod: '1・5・6 (或 1・3・5)',
      gemPriority: '強打 > 輔助 > 連打',
      defaultWeights: { multi: 1.0, burst: 1.15 },
    },

    // 2. 弓手系 (3)
    {
      id: 'archer',
      archetype: 'archer_group',
      name: '弓手',
      krName: '궁수',
      icon: '🏹',
      introSeason: 'S0',
      role: '高速連射・機動游擊',
      skillMod: '1・5・6',
      gemPriority: '連打 > 強打 > 妨害',
      defaultWeights: { multi: 1.25, burst: 1.0 },
    },
    {
      id: 'crossbow',
      archetype: 'archer_group',
      name: '弩手',
      krName: '석궁사수',
      icon: '🎯',
      introSeason: 'S0',
      role: '元素爆破・彈匣連弩',
      skillMod: '3・4・6 (或 1・3・4)',
      gemPriority: '元素 > 強打 > 連打',
      defaultWeights: { multi: 1.2, burst: 1.05 },
    },
    {
      id: 'longbow',
      archetype: 'archer_group',
      name: '長弓兵',
      krName: '장궁병',
      icon: '🦅',
      introSeason: 'S0',
      role: '超遠狙擊・蓄力貫穿',
      skillMod: '2・3・6 (或 2・3・4)',
      gemPriority: '強打 > 妨害 > 連打',
      defaultWeights: { multi: 1.0, burst: 1.25 },
    },

    // 3. 魔法師系 (4)
    {
      id: 'mage',
      archetype: 'mage_group',
      name: '魔法師',
      krName: '마법사',
      icon: '🪄',
      introSeason: 'S0',
      role: '三系元素・隕石破防',
      skillMod: '1・2・3',
      gemPriority: '元素 > 妨害 > 強打',
      defaultWeights: { multi: 1.05, burst: 1.15 },
    },
    {
      id: 'firemage',
      archetype: 'mage_group',
      name: '火焰術士',
      krName: '화염술사',
      icon: '🔥',
      introSeason: 'S0',
      role: '灼燒引爆・重砲轟炸',
      skillMod: '1・3・6 (火柱流 1・2・3)',
      gemPriority: '元素 > 強打 > 連打',
      defaultWeights: { multi: 1.0, burst: 1.25 },
    },
    {
      id: 'icemage',
      archetype: 'mage_group',
      name: '冰霜術士',
      krName: '빙결술사',
      icon: '❄️',
      introSeason: 'S0',
      role: '冰凍控場・黑霜追擊',
      skillMod: '4・5・6 (冰劍流 1・4・5)',
      gemPriority: '元素 > 召喚 > 強打',
      defaultWeights: { multi: 1.2, burst: 1.05 },
    },
    {
      id: 'lightningmage',
      archetype: 'mage_group',
      name: '電擊術士',
      krName: '전격술사',
      icon: '⚡',
      introSeason: 'S0',
      role: '過充連鎖・高頻感電',
      skillMod: '2・4・5',
      gemPriority: '元素 > 強打 > 輔助',
      defaultWeights: { multi: 1.25, burst: 1.05 },
    },

    // 4. 治癒師系 (4)
    {
      id: 'healer',
      archetype: 'healer_group',
      name: '治癒師',
      krName: '힐러',
      icon: '💚',
      introSeason: 'S0',
      role: '生命連結・團隊續航',
      skillMod: '3・4・5',
      gemPriority: '輔助 > 連打 > 輔助冷卻',
      defaultWeights: { multi: 1.15, burst: 0.95 },
    },
    {
      id: 'priest',
      archetype: 'healer_group',
      name: '祭司',
      krName: '사제',
      icon: '✝️',
      introSeason: 'S0',
      role: '神聖審判・光矛輸出/護盾',
      skillMod: '2・3・5 (補職 3・4・5)',
      gemPriority: '強打 > 輔助 > 妨害',
      defaultWeights: { multi: 1.1, burst: 1.15 },
    },
    {
      id: 'monk',
      archetype: 'healer_group',
      name: '修道士',
      krName: '수도사',
      icon: '📿',
      introSeason: 'S0',
      role: '近戰武僧・守護陣破防',
      skillMod: '1・2・3',
      gemPriority: '輔助 > 連打 > 移動',
      defaultWeights: { multi: 1.15, burst: 1.05 },
    },
    {
      id: 'darkmage',
      archetype: 'healer_group',
      name: '暗黑術士',
      krName: '암흑술사',
      icon: '🌑',
      introSeason: 'S1',
      seasonBadge: 'S1 新職',
      role: '混沌祭儀・侵蝕持續爆發',
      skillMod: '1・3・5',
      gemPriority: '妨害 > 召喚 > 輔助',
      defaultWeights: { multi: 1.2, burst: 1.15 },
    },

    // 5. 吟遊詩人系 (3)
    {
      id: 'bard',
      archetype: 'bard_group',
      name: '吟遊詩人',
      krName: '음유시인',
      icon: '🎶',
      introSeason: 'S0',
      role: '交響增益・團隊絕招充能',
      skillMod: '3・4・6',
      gemPriority: '妨害 > 輔助 > 強打',
      defaultWeights: { multi: 1.1, burst: 1.0 },
    },
    {
      id: 'dancer',
      archetype: 'bard_group',
      name: '舞者',
      krName: '댄서',
      icon: '💃',
      introSeason: 'S0',
      role: '華麗舞步・高機動連段',
      skillMod: '3・5・6 (或 1・3・5)',
      gemPriority: '移動 > 連打 > 強打',
      defaultWeights: { multi: 1.2, burst: 1.05 },
    },
    {
      id: 'musician',
      archetype: 'bard_group',
      name: '樂師',
      krName: '악사',
      icon: '🎻',
      introSeason: 'S0',
      role: '樂章共鳴・團隊無敵增傷',
      skillMod: '3・4・5 (魅惑流 2・3・5)',
      gemPriority: '妨害 > 強打 > 連打',
      defaultWeights: { multi: 1.15, burst: 1.1 },
    },

    // 6. 盜賊系 (3)
    {
      id: 'thief',
      archetype: 'thief_group',
      name: '盜賊',
      krName: '도적',
      icon: '🗡️',
      introSeason: 'S0',
      role: '毒霧陷阱・隱身背刺奇襲',
      skillMod: '1・3・4 (或 2・3・4)',
      gemPriority: '妨害 > 強打 > 移動',
      defaultWeights: { multi: 1.15, burst: 1.15 },
    },
    {
      id: 'dualblade',
      archetype: 'thief_group',
      name: '雙刀客',
      krName: '듀얼블레이드',
      icon: '⚔️',
      introSeason: 'S0',
      role: '極速雙刃・超高頻連打追擊',
      skillMod: '1・4・5',
      gemPriority: '連打 > 移動 > 輔助',
      defaultWeights: { multi: 1.35, burst: 1.0 },
    },
    {
      id: 'fighter',
      archetype: 'thief_group',
      name: '格鬥家',
      krName: '격투가',
      icon: '🥊',
      introSeason: 'S0',
      role: '拳腳連段・空翻迎擊破防',
      skillMod: '手動 4・5・6 / 自動 1・4・5',
      gemPriority: '強打 > 移動 > 輔助',
      defaultWeights: { multi: 1.15, burst: 1.15 },
    },
  ];

  // ===========================================================================
  // 3. Universal Official Runes (Weapon / Emblem / Armor across S0, S1, S2)
  // ===========================================================================
  const UNIVERSAL_RUNES = [
    // ==================== S0 賽季（★6 傳說 / 獨特） ====================
    // S0 武器
    { id: 's0_w_thousandswords', season: 'S0', star: 6, name: '千把劍', krName: '천 자루 검', slot: 'weapon', rarity: 'legendary', tags: ['劍職疊層'], atk: 24, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '劍類職業達 40 等每職攻+4%（滿 6 層=+24% 攻，S0 泛用最強攻擊武器）' },
    { id: 's0_w_forged', season: 'S0', star: 6, name: '千錘百鍊', krName: '천 번 단련된', slot: 'weapon', rarity: 'legendary', tags: ['強化'], atk: 20, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '裝備強化+10 時攻擊力+12%，強化+15 時額外+8%' },
    { id: 's0_w_marvel', season: 'S0', star: 6, name: '驚異+', krName: '경이+', slot: 'weapon', rarity: 'legendary', tags: ['冷卻'], atk: 8, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 18, uptime: 1.0, desc: '普攻縮短技能冷卻時間，高頻循環職業（修道士/盜賊/格鬥）可沿用至 S1' },
    { id: 's0_w_soulreaper', season: 'S0', star: 6, name: '靈魂收割者', krName: '영혼 수확자', slot: 'weapon', rarity: 'legendary', tags: ['疊層'], atk: 16, dmg: 10, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '戰鬥中持續疊層提升攻擊力與對敵傷害' },
    { id: 's0_w_duel', season: 'S0', star: 6, name: '決鬥+', krName: '결투+', slot: 'weapon', rarity: 'legendary', tags: ['單體'], atk: 16, dmg: 4, critRate: 8, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '單體首領戰穩定提供攻擊力與暴擊率加成' },
    { id: 's0_w_blindrage', season: 'S0', star: 6, name: '盲目憤怒', krName: '눈먼 분노', slot: 'weapon', rarity: 'legendary', tags: ['強擊'], atk: 16, dmg: 12, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '強擊流派高爆發攻傷武器' },
    { id: 's0_w_burst', season: 'S0', star: 6, name: '爆裂', krName: '폭렬', slot: 'weapon', rarity: 'legendary', tags: ['直傷'], atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.9, desc: '觸發範圍爆炸直接傷害並提升給予傷害' },
    { id: 's0_w_forgotten', season: 'S0', star: 6, name: '遺忘時代', krName: '잊혀진 시대', slot: 'weapon', rarity: 'legendary', tags: ['連擊'], atk: 0, dmg: 12, critRate: 0, critDmg: 0, addDmg: 6, speed: 12, uptime: 0.9, desc: '加速技能循環並強化連擊段數輸出' },

    // S0 徽章
    { id: 's0_e_dazzling', season: 'S0', star: 6, name: '絢爛', krName: '현란함', slot: 'emblem', rarity: 'legendary', tags: ['T0常駐'], atk: 0, dmg: 0, critRate: 10, critDmg: 30, addDmg: 0, speed: 0, uptime: 1.0, desc: '常駐暴擊率+10%、暴擊傷害+30%（S0 唯一真神徽章，S1 未出遙遠之光前可續用）' },
    { id: 's0_e_wise', season: 'S0', star: 6, name: '睿智', krName: '지혜로움', slot: 'emblem', rarity: 'legendary', tags: ['冷卻'], atk: 0, dmg: 12, critRate: 0, critDmg: 0, addDmg: 0, speed: 16, uptime: 1.0, desc: '大幅提升技能冷卻恢復速度與技能傷害，法系與輔助依賴職首選' },
    { id: 's0_e_fierce', season: 'S0', star: 6, name: '強烈+', krName: '강렬함+', slot: 'emblem', rarity: 'legendary', tags: ['連擊'], atk: 0, dmg: 16, critRate: 0, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.9, desc: '連擊命中時 5 秒內連擊傷害+18%' },
    { id: 's0_e_nimble', season: 'S0', star: 6, name: '俐落+', krName: '날쌤+', slot: 'emblem', rarity: 'legendary', tags: ['強擊轉連擊'], atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 4, speed: 10, uptime: 0.9, desc: '強擊命中時 5 秒內連擊傷害+18%並提升出手速度' },
    { id: 's0_e_ruthless', season: 'S0', star: 6, name: '冷酷', krName: '냉혹함', slot: 'emblem', rarity: 'legendary', tags: ['暴擊'], atk: 0, dmg: 12, critRate: 8, critDmg: 8, addDmg: 0, speed: 0, uptime: 0.9, desc: '平衡提供暴擊率與給予傷害' },
    { id: 's0_e_berserk', season: 'S0', star: 6, name: '狂暴+', krName: '광폭함+', slot: 'emblem', rarity: 'legendary', tags: ['破防'], atk: 8, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '對敵破防傷害+30%，破防特化徽章' },

    // S0 防具
    { id: 's0_a_berserkmask', season: 'S0', star: 6, name: '狂戰士面甲', krName: '광전사의 가면', slot: 'armor', rarity: 'unique', tags: ['獨特神裝'], atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 15, uptime: 1.0, desc: 'S0 獨特防具：傷害、移速、攻速與技能準備/使用速度+15%（S1 大劍等仍可跨季沿用）' },
    { id: 's0_a_plainswanderer', season: 'S0', star: 6, name: '平原流浪者', krName: '평원 방랑자', slot: 'armor', rarity: 'legendary', tags: ['深淵', '位移'], atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95, desc: '使用位移技能後傷害提升與移速+30%（弓手/舞者高機動職跨季神裝）' },
    { id: 's0_a_crystal', season: 'S0', star: 6, name: '共鳴水晶', krName: '공명하는 수정', slot: 'armor', rarity: 'legendary', tags: ['團本'], atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '格里斯貝恩團本防具：週期疊加 2%~24% 給傷' },
    { id: 's0_a_burningheart', season: 'S0', star: 6, name: '燃燒之心', krName: '타오르는 심장', slot: 'armor', rarity: 'legendary', tags: ['團本'], atk: 0, dmg: 12, critRate: 0, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.95, desc: '格里斯貝恩團本防具：最終傷害+12% 並附加火球追加傷害' },
    { id: 's0_a_giantarm', season: 'S0', star: 6, name: '巨人之臂', krName: '거인의 팔', slot: 'armor', rarity: 'legendary', tags: ['團本'], atk: 10, dmg: 10, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '格里斯貝恩團本防具：賦予敵人受傷+10% 並增加攻擊力' },
    { id: 's0_a_spire', season: 'S0', star: 6, name: '銀色尖塔', krName: '은빛 첨탑', slot: 'armor', rarity: 'legendary', tags: ['深淵', '常駐'], atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '深淵防具：穩定觸發給予傷害+15%' },
    { id: 's0_a_wanderingknight', season: 'S0', star: 6, name: '流浪騎士', krName: '방랑 기사', slot: 'armor', rarity: 'legendary', tags: ['深淵', '嘲諷'], atk: 8, dmg: 12, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '深淵防具：嘲諷敵人時生成護盾並提高對目標傷害（戰士/坦克向）' },
    { id: 's0_a_unstable0', season: 'S0', star: 6, name: '不穩之力 (S0)', krName: '불안정한 힘(S0)', slot: 'armor', rarity: 'legendary', tags: ['爆發'], atk: 0, dmg: 30, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.7, desc: '使用強化消耗品時 20 秒內對敵傷害+30%' },
    { id: 's0_a_silentwind', season: 'S0', star: 6, name: '寂靜之風', krName: '고요한 바람', slot: 'armor', rarity: 'legendary', tags: ['速度'], atk: 6, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 12, uptime: 0.95, desc: '穩定提升攻擊與技能使用速度' },
    { id: 's0_a_gambler', season: 'S0', star: 6, name: '冷酷勝負師', krName: '냉혹한 승부사', slot: 'armor', rarity: 'legendary', tags: ['異常'], atk: 0, dmg: 10, critRate: 8, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '對持有中毒／創傷狀態的敵人提升暴擊與傷害' },

    // ==================== S1 賽季（★8 傳說 / 神話，台服現行） ====================
    // S1 武器
    { id: 's1_w_infinity', season: 'S1', star: 8, name: '無限', krName: '무한', slot: 'weapon', rarity: 'mythic', tags: ['神話', '冷卻'], atk: 20, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 22, uptime: 0.95, desc: '神話武器：普攻減少全技能冷卻 9%、攻擊力+20%、施技 5 秒攻速+12%（格鬥/盜賊/修道士畢業）' },
    { id: 's1_w_waters', season: 'S1', star: 8, name: '萬道水流', krName: '만 갈래 물길', slot: 'weapon', rarity: 'mythic', tags: ['神話', '高攻'], atk: 35, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '神話武器：攻+15%＋每達成職業 50 級額外+1%（最高 20 層=常駐+35% 攻）' },
    { id: 's1_w_whitecrow', season: 'S1', star: 8, name: '白烏鴉', krName: '흰 까마귀', slot: 'weapon', rarity: 'mythic', tags: ['神話', '全速'], atk: 7, dmg: 7, critRate: 0, critDmg: 0, addDmg: 0, speed: 16, uptime: 1.0, desc: '神話武器：全速度與冷卻恢復+10%、+10 給傷+7%、+15 攻+7%' },
    { id: 's1_w_echoingwrath', season: 'S1', star: 8, name: '迴盪震怒', krName: '메아리치는 진노', slot: 'weapon', rarity: 'mythic', tags: ['神話', '直傷'], atk: 11, dmg: 12, critRate: 0, critDmg: 0, addDmg: 14, speed: 0, uptime: 0.95, desc: '神話武器：連擊冰凍 11 倍直傷＋重擊灼燒 11 倍直傷＋滿強攻+11%' },
    { id: 's1_w_tyrant', season: 'S1', star: 8, name: '暴君', krName: '폭군', slot: 'weapon', rarity: 'legendary', tags: ['缺陷', '高上限'], atk: 0, dmg: 8, critRate: 0, critDmg: 35, addDmg: 0, speed: 0, uptime: 0.95, desc: '常駐暴擊傷害+35%（含缺陷效果，搭配神話防具「永恆」為最高上限配置）' },
    { id: 's1_w_hermit', season: 'S1', star: 8, name: '隱士+', krName: '은둔자+', slot: 'weapon', rarity: 'legendary', tags: ['缺陷', '技傷'], atk: 0, dmg: 30, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '常駐技能傷害+30%（含缺陷效果，搭神話防具「永恆」消除副作用極強）' },
    { id: 's1_w_gladiator', season: 'S1', star: 8, name: '角鬥士+', krName: '검투사+', slot: 'weapon', rarity: 'legendary', tags: ['高給傷'], atk: 0, dmg: 30, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '近中距離戰鬥高額給予傷害提升（弩手/戰士/大劍高採用率）' },
    { id: 's1_w_crystal', season: 'S1', star: 8, name: '結晶', krName: '결정', slot: 'weapon', rarity: 'legendary', tags: ['冰凍連擊'], atk: 0, dmg: 8, critRate: 0, critDmg: 0, addDmg: 18, speed: 0, uptime: 0.95, desc: '冰凍觸發連擊＋常駐追加打擊機率+18%（搭防具「雪山」聯動極強）' },
    { id: 's1_w_flame', season: 'S1', star: 8, name: '烈焰', krName: '불길', slot: 'weapon', rarity: 'legendary', tags: ['灼燒連擊'], atk: 0, dmg: 8, critRate: 18, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '灼燒觸發連擊＋常駐暴擊機率+18%' },
    { id: 's1_w_oblivion', season: 'S1', star: 8, name: '遺忘+', krName: '망각+', slot: 'weapon', rarity: 'legendary', tags: ['冷卻'], atk: 14, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 16, uptime: 0.95, desc: '常駐攻擊力＋普攻減少冷卻（格鬥／盜賊／修道士在獲得「無限」前的最佳選擇）' },
    { id: 's1_w_lastmercy', season: 'S1', star: 8, name: '最後慈悲', krName: '마지막 자비', slot: 'weapon', rarity: 'legendary', tags: ['高攻'], atk: 30, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '平均常駐攻擊力+30%（「萬道水流」的下位替代）' },
    { id: 's1_w_celestial', season: 'S1', star: 8, name: '天體排列', krName: '천체 정렬', slot: 'weapon', rarity: 'legendary', tags: ['累積'], atk: 18, dmg: 18, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '累積：戰鬥每 10 秒攻傷+3%，滿層攻擊力+18%、給傷+18%' },
    { id: 's1_w_sworddance', season: 'S1', star: 8, name: '劍舞+', krName: '검무+', slot: 'weapon', rarity: 'legendary', tags: ['疊層'], atk: 20, dmg: 0, critRate: 10, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '滿層攻擊力+20%、暴擊率+10%（劍術士／雙刀客／弓系／暗黑術士泛用首選）' },
    { id: 's1_w_frostwind', season: 'S1', star: 8, name: '霜風+', krName: '서리바람+', slot: 'weapon', rarity: 'legendary', tags: ['施法蓄力'], atk: 20, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 20, uptime: 1.0, desc: '常駐攻擊力+20%、施法／蓄力速度+25%（法師系／長弓／聖矛祭司首選）' },
    { id: 's1_w_thunder', season: 'S1', star: 8, name: '雷響', krName: '뇌명', slot: 'weapon', rarity: 'legendary', tags: ['強擊'], atk: 0, dmg: 20, critRate: 0, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.9, desc: '強擊觸發高額給予傷害與雷電直傷效果' },
    { id: 's1_w_viper', season: 'S1', star: 8, name: '毒蛇+', krName: '독사+', slot: 'weapon', rarity: 'legendary', tags: ['深淵'], atk: 0, dmg: 22, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '巴里深淵武器：持續傷害／中毒狀態下高額給予傷害提升' },
    { id: 's1_w_destroyer', season: 'S1', star: 8, name: '破壞者+', krName: '파괴자+', slot: 'weapon', rarity: 'legendary', tags: ['深淵', '無防備'], atk: 10, dmg: 18, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '巴里深淵武器：破防與無防備增傷特化' },

    // S1 徽章
    { id: 's1_e_distantlight', season: 'S1', star: 8, name: '遙遠之光', krName: '아득한 빛', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', 'T0畢業'], atk: 0, dmg: 5, critRate: 11, critDmg: 25, addDmg: 0, speed: 0, uptime: 1.0, desc: 'S1 全職 T0 畢業徽章：覺醒暴率+20%、暴傷+50%（20s/90s）；常駐暴率+5%、暴傷+10%、給傷+5%' },
    { id: 's1_e_mountainlord', season: 'S1', star: 8, name: '山脈君主', krName: '산맥 군주', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '強擊'], atk: 0, dmg: 24, critRate: 0, critDmg: 0, addDmg: 8, speed: 8, uptime: 0.95, desc: '覺醒 20s 重擊傷+60%+1550% 額外傷害；常駐重擊傷+8%、技能速度+8%' },
    { id: 's1_e_archmage', season: 'S1', star: 8, name: '大魔法師', krName: '대마법사', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '施法'], atk: 14, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 20, uptime: 0.95, desc: '覺醒 20s 攻+45%、速度+25%；常駐技能/施法蓄力速度+14%、施法蓄力傷+14%' },
    { id: 's1_e_crackedearth', season: 'S1', star: 8, name: '龜裂之地', krName: '갈라진 땅', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '追擊'], atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 18, speed: 0, uptime: 0.95, desc: '覺醒持續長達 35 秒，常駐追加打擊+12%、覺醒期間合計+42%' },
    { id: 's1_e_shatteredsky', season: 'S1', star: 8, name: '破碎天空', krName: '부서진 하늘', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '連擊'], atk: 0, dmg: 15, critRate: 10, critDmg: 18, addDmg: 0, speed: 0, uptime: 0.9, desc: '覺醒期間大幅增強連擊與暴擊輸出' },
    { id: 's1_e_guidinglight', season: 'S1', star: 8, name: '引導之光', krName: '인도하는 빛', slot: 'emblem', rarity: 'legendary', tags: ['輔助'], atk: 24, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '絕招賦予隊友攻+8%，恢復隊友時自身攻+20%（治癒/祭司支援向）' },

    // S1 防具
    { id: 's1_a_paleflash', season: 'S1', star: 8, name: '蒼白閃光', krName: '창백한 섬광', slot: 'armor', rarity: 'legendary', tags: ['團本', 'T0'], raidExclusiveGroup: 's1_tabartas', atk: 0, dmg: 0, critRate: 21, critDmg: 32, addDmg: 0, speed: 0, uptime: 0.95, desc: '塔巴勒塔斯團本符文（與搖曳火焰互斥擇一）：15s 暴擊率+20~22%、暴傷+32%（需充電附魔）' },
    { id: 's1_a_flickerflame', season: 'S1', star: 8, name: '搖曳火焰', krName: '일렁이는 불꽃', slot: 'armor', rarity: 'legendary', tags: ['團本', 'T0'], raidExclusiveGroup: 's1_tabartas', atk: 0, dmg: 10, critRate: 0, critDmg: 0, addDmg: 28, speed: 0, uptime: 0.95, desc: '塔巴勒塔斯團本符文（與蒼白閃光互斥擇一）：追加打擊+20~22%＋前一擊 30% 追加攻擊（需充電附魔）' },
    { id: 's1_a_eternity', season: 'S1', star: 8, name: '永恆', krName: '영원', slot: 'armor', rarity: 'mythic', tags: ['神話', '永恆', '消缺陷'], atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '神話防具：移除所有「缺陷」負面效果，技能與基本攻擊傷害+15%（缺陷套核心）' },
    { id: 's1_a_darkhalo', season: 'S1', star: 8, name: '染黑光環', krName: '검게 물든 후광', slot: 'armor', rarity: 'mythic', tags: ['神話', '高給傷'], atk: 0, dmg: 27, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '神話防具：常駐給傷+15%（+10/+15 共+27%），受傷+15%（喝水/補血 15 秒內無效）' },
    { id: 's1_a_shadowcorridor', season: 'S1', star: 8, name: '暗影交織迴廊', krName: '그림자로 엮은 회랑', slot: 'armor', rarity: 'mythic', tags: ['神話', '直傷'], atk: 0, dmg: 10, critRate: 0, critDmg: 0, addDmg: 16, speed: 0, uptime: 1.0, desc: '神話防具：戰鬥中每 2~5 秒發射魔力鎖鏈直傷並可觸發連擊' },
    { id: 's1_a_closedfate', season: 'S1', star: 8, name: '封閉命運', krName: '닫힌 운명', slot: 'armor', rarity: 'mythic', tags: ['神話', '破甲'], atk: 0, dmg: 16, critRate: 0, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.95, desc: '神話防具：生成結界造成 6.8 倍直傷並賦予防具破壞（敵受傷+10%）' },
    { id: 's1_a_worldmalice', season: 'S1', star: 8, name: '吞噬世界惡意', krName: '세상을 삼키는 악의', slot: 'armor', rarity: 'mythic', tags: ['神話', '無防備'], atk: 0, dmg: 22, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '神話防具：對元素持續傷敵人給傷+16%(滿強+22%)＋無防備傷害+16%' },
    { id: 's1_a_shatterlight', season: 'S1', star: 8, name: '碎裂之光', krName: '바스러지는 빛', slot: 'armor', rarity: 'mythic', tags: ['神話', '高攻'], atk: 27.5, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '神話防具：每次施技 8 秒攻+5.5%（最高 5 層=+27.5% 攻）' },
    { id: 's1_a_namelesschaos', season: 'S1', star: 8, name: '無名混沌', krName: '이름 없는 혼돈', slot: 'armor', rarity: 'mythic', tags: ['神話', '高攻'], atk: 25, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '神話防具：每 5 秒攻擊力隨機+10%~40%（+15 均約+25% 攻）' },
    { id: 's1_a_overwhelming', season: 'S1', star: 8, name: '壓倒性力量', krName: '압도적인 힘', slot: 'armor', rarity: 'legendary', tags: ['覺醒套'], atk: 10, dmg: 10, critRate: 0, critDmg: 12, addDmg: 0, speed: 0, uptime: 0.95, desc: '覺醒套核心：強擊/攻/暴傷常駐加成，徽章覺醒啟用時 20 秒內數值翻倍' },
    { id: 's1_a_delicate', season: 'S1', star: 8, name: '細膩手法', krName: '섬세한 손놀림', slot: 'armor', rarity: 'legendary', tags: ['覺醒套'], atk: 0, dmg: 10, critRate: 0, critDmg: 0, addDmg: 12, speed: 8, uptime: 0.95, desc: '覺醒套核心：連擊/追傷/速度常駐加成，徽章覺醒啟用時 20 秒內數值翻倍' },
    { id: 's1_a_blindprophet', season: 'S1', star: 8, name: '盲眼預言者', krName: '눈 먼 예언자', slot: 'armor', rarity: 'legendary', tags: ['覺醒套'], atk: 0, dmg: 8, critRate: 0, critDmg: 10, addDmg: 0, speed: 12, uptime: 1.0, desc: '徽章「覺醒」冷卻時間減少 38 秒，大幅提升覺醒流循環覆蓋率' },
    { id: 's1_a_ancientguard', season: 'S1', star: 8, name: '古代守護者', krName: '고대 수호자', slot: 'armor', rarity: 'legendary', tags: ['缺陷', '高攻'], atk: 23, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '常駐攻擊力+23%（缺陷：移速略降，全職高 CP 必備防具）' },
    { id: 's1_a_outlaw', season: 'S1', star: 8, name: '無法者', krName: '무법자', slot: 'armor', rarity: 'legendary', tags: ['缺陷'], atk: 0, dmg: 16, critRate: 10, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '缺陷套核心：給予傷害+16%、暴擊率+10%（搭配神話「永恆」無副作用）' },
    { id: 's1_a_templar', season: 'S1', star: 8, name: '神殿騎士', krName: '성전 기사', slot: 'armor', rarity: 'legendary', tags: ['缺陷', '連擊'], atk: 0, dmg: 18, critRate: 0, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.95, desc: '缺陷套連擊核心：高額連擊傷害加成（搭配「永恆」消除缺陷）' },
    { id: 's1_a_twilight', season: 'S1', star: 8, name: '黃昏', krName: '황혼', slot: 'armor', rarity: 'legendary', tags: ['累積'], atk: 0, dmg: 22, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '累積：每次攻擊命中疊加給傷，最高給予傷害+22%' },
    { id: 's1_a_immortal', season: 'S1', star: 8, name: '不死', krName: '불사', slot: 'armor', rarity: 'legendary', tags: ['常駐', '保命'], atk: 0, dmg: 18, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '常駐對敵傷害+18%＋每 180 秒抵擋 1 次致死傷害並大幅回血' },
    { id: 's1_a_snowmountain', season: 'S1', star: 8, name: '雪山', krName: '설산', slot: 'armor', rarity: 'legendary', tags: ['冰凍'], atk: 0, dmg: 5, critRate: 0, critDmg: 0, addDmg: 16, speed: 0, uptime: 0.9, desc: '冰凍觸發常駐追加打擊+16%（團本搖曳火焰下位替代）' },
    { id: 's1_a_wildfire', season: 'S1', star: 8, name: '野火', krName: '들불', slot: 'armor', rarity: 'legendary', tags: ['灼燒'], atk: 0, dmg: 8, critRate: 14, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '灼燒觸發高額暴擊率（團本蒼白閃光下位替代）' },
    { id: 's1_a_morningstar', season: 'S1', star: 8, name: '晨星', krName: '새벽별', slot: 'armor', rarity: 'legendary', tags: ['累積', '冷卻'], atk: 0, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 18, uptime: 0.9, desc: '累積：施技 8 秒內冷卻恢復速度+3%（最多 6 層=+18%，技能循環流必搭）' },
    { id: 's1_a_fairyflock', season: 'S1', star: 8, name: '妖精群', krName: '요정 무리', slot: 'armor', rarity: 'legendary', tags: ['冷卻'], atk: 0, dmg: 5, critRate: 0, critDmg: 0, addDmg: 0, speed: 15, uptime: 0.95, desc: '冷卻縮減特化防具，高頻技能循環職常用' },
    { id: 's1_a_phantom', season: 'S1', star: 8, name: '幻影+', krName: '환영+', slot: 'armor', rarity: 'legendary', tags: ['精神易傷'], atk: 18, dmg: 10, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '常駐攻擊力+18%，精神屬性攻擊使目標受傷+10%（吟遊/治癒/祭司/修道士/暗黑神裝）' },
    { id: 's1_a_assaultcaptain', season: 'S1', star: 8, name: '突擊隊長+', krName: '돌격대장+', slot: 'armor', rarity: 'legendary', tags: ['挑釁易傷'], atk: 20, dmg: 10, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '挑釁時使目標受到傷害+10%，自身攻擊力+20%（戰士/騎士坦克首選）' },
    { id: 's1_a_martialartist', season: 'S1', star: 8, name: '武術家+', krName: '무도가+', slot: 'armor', rarity: 'legendary', tags: ['高攻'], atk: 18, dmg: 6, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '格鬥家與絕招連擊職常用攻擊力防具' },
    { id: 's1_a_rockwatcher', season: 'S1', star: 8, name: '岩石監視者', krName: '바위 감시자', slot: 'armor', rarity: 'legendary', tags: ['積累'], atk: 20, dmg: 0, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '積累：重擊命中 7 次後 6 秒內大幅提升攻擊力' },
    { id: 's1_a_fixer', season: 'S1', star: 8, name: '解決者+', krName: '해결사+', slot: 'armor', rarity: 'legendary', tags: ['普攻'], atk: 0, dmg: 0, critRate: 0, critDmg: 0, addDmg: 14, speed: 14, uptime: 0.9, desc: '攻擊速度+30%、普攻追加打擊機率+30%（盜賊／普攻流首選）' },
    { id: 's1_a_gemini', season: 'S1', star: 8, name: '雙子星', krName: '쌍둥이자리', slot: 'armor', rarity: 'legendary', tags: ['計數疊層'], atk: 10, dmg: 12, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '計數與疊層效果觸發兩次（搭天體排列／長弓計數流核心）' },
    { id: 's1_a_emerald', season: 'S1', star: 8, name: '翡翠森林', krName: '에메랄드 숲', slot: 'armor', rarity: 'legendary', tags: ['積累'], atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 6, uptime: 0.95, desc: '積累次數額外+1，常駐對敵給予傷害+10%' },
    { id: 's1_a_elemental', season: 'S1', star: 8, name: '元素調和', krName: '원소 조화', slot: 'armor', rarity: 'legendary', tags: ['直傷'], atk: 0, dmg: 0, critRate: 0, critDmg: 0, addDmg: 15, speed: 0, uptime: 0.95, desc: '每 5 秒向前方發射火/冰/電三屬性各 420% 直傷投射物' },
    { id: 's1_a_sweepingwind', season: 'S1', star: 8, name: '橫掃之風', krName: '휩쓰는 바람', slot: 'armor', rarity: 'legendary', tags: ['聚怪直傷'], atk: 0, dmg: 8, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.9, desc: '強擊觸發旋風直接傷害並兼具聚怪控制效果' },
    { id: 's1_a_claw', season: 'S1', star: 8, name: '鉤爪+', krName: '갈퀴발톱+', slot: 'armor', rarity: 'legendary', tags: ['無防備'], atk: 0, dmg: 18, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '破防技能傷害+24%、破防／無防備傷害+24%' },
    { id: 's1_a_unstable1', season: 'S1', star: 8, name: '不穩之力 (S1)', krName: '불안정한 힘(S1)', slot: 'armor', rarity: 'legendary', tags: ['常駐'], atk: 0, dmg: 22, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.85, desc: '戰鬥開始給傷+22%（被破防時消失 30 秒後重啟）' },

    // ==================== S2 賽季（★10 傳說 / 神話，韓服最新） ====================
    // S2 武器
    { id: 's2_w_rockblade', season: 'S2', star: 10, name: '岩石刀刃', krName: '바위 칼날', slot: 'weapon', rarity: 'legendary', tags: ['T0疊層'], atk: 26, dmg: 0, critRate: 18, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '韓服 S2 採用率第一（57%+）：攻擊命中疊加攻擊力與暴擊率（最高 30 層）' },
    { id: 's2_w_death', season: 'S2', star: 10, name: '死亡', krName: '죽음', slot: 'weapon', rarity: 'mythic', tags: ['神話', '大獎'], atk: 22, dmg: 26, critRate: 0, critDmg: 20, addDmg: 0, speed: 0, uptime: 0.95, desc: '韓服 S2 頂級神話大獎武器，極高綜合輸出倍率' },
    { id: 's2_w_endlessgreed', season: 'S2', star: 10, name: '無盡的貪婪', krName: '무한한 탐욕', slot: 'weapon', rarity: 'mythic', tags: ['神話', '高增傷'], atk: 18, dmg: 28, critRate: 0, critDmg: 0, addDmg: 14, speed: -4, uptime: 0.95, desc: '韓服 S2 神話武器：極高技能與追加增傷（略微降低冷卻恢復速度）' },
    { id: 's2_w_radiance', season: 'S2', star: 10, name: '光彩+', krName: '광채+', slot: 'weapon', rarity: 'legendary', tags: ['元素暴傷'], atk: 0, dmg: 22, critRate: 0, critDmg: 30, addDmg: 0, speed: 0, uptime: 0.95, desc: '對敵給傷提升＋灼傷／冰凍／感電／神聖觸發高額暴擊傷害（修道士/祭司/法系高上限）' },
    { id: 's2_w_burningglory', season: 'S2', star: 10, name: '燃燒的榮耀', krName: '타오르는 영광', slot: 'weapon', rarity: 'legendary', tags: ['均衡'], atk: 20, dmg: 18, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.95, desc: '全面強化攻擊、給傷與追加傷害的穩定 S2 團本主力武器（劍術士/物理職首選）' },
    { id: 's2_w_suppressed', season: 'S2', star: 10, name: '壓抑的衝動', krName: '억눌린 충동', slot: 'weapon', rarity: 'legendary', tags: ['持續爆發'], atk: 18, dmg: 24, critRate: 0, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.95, desc: '韓服 S2 暗黑術士／異常流派深淵刷榜高採用武器' },
    { id: 's2_w_overlord', season: 'S2', star: 10, name: '大君主', krName: '대군주', slot: 'weapon', rarity: 'legendary', tags: ['絕招充能'], atk: 18, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 18, uptime: 0.95, desc: '大幅加速絕招充能與團隊循環（吟遊詩人變奏流核心武器）' },
    { id: 's2_w_palerider', season: 'S2', star: 10, name: '蒼白騎士', krName: '창백한 기수', slot: 'weapon', rarity: 'legendary', tags: ['絕招爆發'], atk: 0, dmg: 25, critRate: 0, critDmg: 22, addDmg: 0, speed: 0, uptime: 0.85, desc: '絕招短期爆發特化武器' },

    // S2 徽章
    { id: 's2_e_eternalnight', season: 'S2', star: 10, name: '永恆之夜', krName: '영원한 밤', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '侵蝕核心'], atk: 12, dmg: 18, critRate: 12, critDmg: 0, addDmg: 14, speed: 0, uptime: 1.0, desc: '常駐攻/強擊/連擊/暴率/追擊全面提升，並縮短汙染持續以加速侵蝕套重啟' },
    { id: 's2_e_liberation', season: 'S2', star: 10, name: '解放', krName: '해방', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '爆發'], atk: 18, dmg: 22, critRate: 0, critDmg: 28, addDmg: 0, speed: 0, uptime: 0.95, desc: '韓服 S2 爆發壓縮首選徽章，單輪破防上限極高' },
    { id: 's2_e_predator', season: 'S2', star: 10, name: '無慈悲的捕食者', krName: '무자비한 포식자', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '重置CD'], atk: 0, dmg: 32, critRate: 0, critDmg: 0, addDmg: 0, speed: 16, uptime: 0.95, desc: '無防備覺醒 20s 技傷+55~65% 並重置全技能冷卻；常駐給傷+21~23%' },
    { id: 's2_e_transcend', season: 'S2', star: 10, name: '超越', krName: '초월', slot: 'emblem', rarity: 'legendary', tags: ['覺醒', '機動'], atk: 14, dmg: 20, critRate: 0, critDmg: 0, addDmg: 10, speed: 16, uptime: 0.95, desc: '強化高頻技能迴轉與連段追擊（盜賊／舞者高適配徽章）' },
    { id: 's2_e_nobility', season: 'S2', star: 10, name: '高潔', krName: '고결함', slot: 'emblem', rarity: 'legendary', tags: ['極速冷卻'], atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 25, uptime: 1.0, desc: '技能使用速度+15%、冷卻時間恢復速度+10%' },
    { id: 's2_e_fadedstar', season: 'S2', star: 10, name: '褪色之星', krName: '빛바랜 별', slot: 'emblem', rarity: 'legendary', tags: ['常駐無腦'], atk: 12, dmg: 26, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '不需控制夜之祝福的高額常駐增傷與無防備增傷徽章' },

    // S2 防具
    { id: 's2_a_dragonslayer', season: 'S2', star: 10, name: '屠龍者', krName: '용 사냥꾼', slot: 'armor', rarity: 'mythic', tags: ['神話', 'T0'], atk: 24, dmg: 22, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: '韓服 S2 神話必帶防具，全模式提供超高額攻擊力與給予傷害' },
    { id: 's2_a_void', season: 'S2', star: 10, name: '虛空', krName: '공허', slot: 'armor', rarity: 'mythic', tags: ['神話', '速冷'], atk: 14, dmg: 20, critRate: 0, critDmg: 0, addDmg: 0, speed: 16, uptime: 0.95, desc: '韓服 S2 神話防具：絕招與高頻技能循環增傷（騎士／舞者極易吃滿）' },
    { id: 's2_a_collapseborder', season: 'S2', star: 10, name: '崩塌的邊界', krName: '무너진 경계', slot: 'armor', rarity: 'legendary', tags: ['侵蝕套'], atk: 0, dmg: 10, critRate: 0, critDmg: 0, addDmg: 26, speed: 0, uptime: 0.9, desc: '侵蝕啟動套：1 階大幅增加追加打擊機率，2 階效果翻倍（搭永恆之夜最強）' },
    { id: 's2_a_crackedseal', season: 'S2', star: 10, name: '龜裂的封印', krName: '금 간 봉인', slot: 'armor', rarity: 'legendary', tags: ['侵蝕套'], atk: 0, dmg: 0, critRate: 24, critDmg: 16, addDmg: 0, speed: 0, uptime: 0.9, desc: '侵蝕啟動套：1 階大幅增加暴擊機率，2 階效果翻倍' },
    { id: 's2_a_grayveil', season: 'S2', star: 10, name: '灰色帷幕', krName: '회색 장막', slot: 'armor', rarity: 'legendary', tags: ['侵蝕套'], atk: 0, dmg: 24, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.9, desc: '侵蝕啟動套：1 階大幅增加連擊傷害，2 階效果翻倍' },
    { id: 's2_a_firstvow', season: 'S2', star: 10, name: '第一個誓約', krName: '첫 번째 서약', slot: 'armor', rarity: 'legendary', tags: ['夜之祝福'], atk: 24, dmg: 10, critRate: 10, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '常駐攻+15%；夜之祝福啟動時強擊、暴率、攻擊力再+11%' },
    { id: 's2_a_crosschain', season: 'S2', star: 10, name: '交錯的鎖鏈', krName: '엇갈린 사슬', slot: 'armor', rarity: 'legendary', tags: ['夜之祝福'], atk: 20, dmg: 10, critRate: 0, critDmg: 0, addDmg: 14, speed: 0, uptime: 0.95, desc: '常駐加攻；夜之祝福啟動時連擊、追加打擊與攻擊力全面強化' },
    { id: 's2_a_opalchalice', season: 'S2', star: 10, name: '蛋白石聖杯', krName: '오팔 성배', slot: 'armor', rarity: 'legendary', tags: ['疊層暴傷'], atk: 16, dmg: 0, critRate: 0, critDmg: 28, addDmg: 0, speed: 0, uptime: 0.95, desc: '全模式萬用：加攻＋施技疊層（最高 5 層）大幅提升暴擊傷害' },
    { id: 's2_a_boneseal', season: 'S2', star: 10, name: '骨之印章', krName: '뼈 인장', slot: 'armor', rarity: 'legendary', tags: ['元素強打'], atk: 12, dmg: 22, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '火焰術士與強打元素職固定核心增傷防具' },
    { id: 's2_a_sealmage', season: 'S2', star: 10, name: '封印術士', krName: '봉인술사', slot: 'armor', rarity: 'legendary', tags: ['施法速度'], atk: 0, dmg: 20, critRate: 0, critDmg: 0, addDmg: 0, speed: 14, uptime: 0.95, desc: '提升詠唱／蓄力速度與技能傷害' },
    { id: 's2_a_successor', season: 'S2', star: 10, name: '繼承者', krName: '계승자', slot: 'armor', rarity: 'legendary', tags: ['疊層技傷'], atk: 0, dmg: 24, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9, desc: '常駐給傷＋施技疊加最高 5 層技能傷害循環' },
    { id: 's2_a_basicplus', season: 'S2', star: 10, name: '基本功+', krName: '기본기+', slot: 'armor', rarity: 'legendary', tags: ['兌換萬用'], atk: 0, dmg: 20, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 1.0, desc: 'S2 兌換無條件常駐對敵給予傷害+20%' },
    { id: 's2_a_dignity', season: 'S2', star: 10, name: '威嚴', krName: '위엄', slot: 'armor', rarity: 'legendary', tags: ['守護熟練'], atk: 16, dmg: 18, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '持有戰鬥熟練：守護時攻+16%、無防備傷+32%、受傷-5%' },
    { id: 's2_a_pride', season: 'S2', star: 10, name: '自豪', krName: '긍지', slot: 'armor', rarity: 'legendary', tags: ['支援熟練'], atk: 25, dmg: 10, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95, desc: '持有戰鬥熟練：支援時攻+25%、回復+10%＋賦予防具破壞（敵受傷+10%）' },
  ];

  // ===========================================================================
  // 4. All 21 Classes Official Skill-Modifying Accessories (S0 ★6 / S1 ★8 / S2 ★10)
  // ===========================================================================
  // Authentic bilingual ZH/KR accessory specs per class.
  // Seasons default to class availability (S0/S1/S2; darkmage: S1/S2; knight: S2 + starter S0/S1 event compatibility).
  const CLASS_ACCESSORY_TEMPLATES = {
    warrior: [
      { key: 'collapse', zh: '崩壞+', kr: '붕괴+', skill: '技能2 烈刃猛擊', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 10, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '強化技能 2 破防與單發重擊倍率，王戰核心必帶' },
      { key: 'charge', zh: '突擊+', kr: '돌격+', skill: '技能4 刺擊', base: { atk: 6, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 6, uptime: 0.95 }, desc: '新增蓄力突進機制，大幅提升爆發傷害與破防槽削減力' },
      { key: 'ambition', zh: '霸氣+', kr: '패기+', skill: '技能5 戰場吶喊', base: { atk: 10, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '施放後下一次技能傷害大幅提升（+70%），對齊破防爆發核心' },
      { key: 'onslaught', zh: '猛攻+', kr: '맹공+', skill: '技能1 連續斬擊', base: { atk: 10, dmg: 10, critRate: 0, critDmg: 0, addDmg: 6, speed: 0, uptime: 0.95 }, desc: '強化技能 1 填充輸出並賦予自身攻擊力增益' },
      { key: 'slash', zh: '斬擊+', kr: '참격+', skill: '技能2 烈刃猛擊', base: { atk: 0, dmg: 13, critRate: 0, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.9 }, desc: '擴大範圍斬擊並附加灼傷狀態，清怪房替換首選' },
    ],
    greatsword: [
      { key: 'elastic', zh: '彈力+', kr: '탄력+', skill: '技能4 劈斬', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '大劍絕對核心：強化蓄力傷害並加速後續蓄力技能準備階段' },
      { key: 'berserker', zh: '狂戰士+', kr: '광전사+', skill: '技能5 大劍術', base: { atk: 10, dmg: 15, critRate: 0, critDmg: 10, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '大幅強化大劍術狂暴狀態下之重擊與爆發輸出' },
      { key: 'sever', zh: '截斷+', kr: '절단+', skill: '技能6 必死一擊', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 14, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '強化終結強打倍率，深淵與首領戰三核心之一' },
      { key: 'critmind', zh: '會心+', kr: '회심+', skill: '技能5 大劍術', base: { atk: 0, dmg: 11, critRate: 12, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '提供高額暴擊率加成，未取得狂戰士+前的最佳核心搭配' },
      { key: 'blockade', zh: '封鎖+', kr: '봉쇄+', skill: '技能3 肩撞', base: { atk: 6, dmg: 12, critRate: 0, critDmg: 0, addDmg: 0, speed: 6, uptime: 0.9 }, desc: '強化技能 3 霸體壓制與破防效率' },
    ],
    swordmaster: [
      { key: 'pierce', zh: '貫通+', kr: '관통+', skill: '技能1 鋼鐵楔子', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 8, speed: 8, uptime: 0.95 }, desc: '劍術士固定必帶核心：用於刷新技能 4「秘劍」冷卻打出高頻爆發' },
      { key: 'calm', zh: '平靜+', kr: '평정+', skill: '技能4 秘劍', base: { atk: 0, dmg: 15, critRate: 6, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '強化秘劍迴轉與穩定度，S1/S2 主流固定配置' },
      { key: 'flash', zh: '一閃+', kr: '일섬+', skill: '技能6 一閃', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 16, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '強化招牌拔刀術爆發倍率，自動與日常泛用首選' },
      { key: 'fierce', zh: '猛烈+', kr: '맹렬+', skill: '技能5 看破', base: { atk: 8, dmg: 16, critRate: 0, critDmg: 10, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '觸發後提供額外爆發增傷，團本與深淵競速高上限選擇' },
      { key: 'fallingpetal', zh: '落花+', kr: '낙화+', skill: '技能4 秘劍', base: { atk: 0, dmg: 17, critRate: 0, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.88 }, desc: '手動落花流核心，連段上限極高' },
    ],
    knight: [
      { key: 'breakthrough', zh: '突破+', kr: '돌파+', skill: '技能1 刺擊', seasons: ['S2'], base: { atk: 6, dmg: 15, critRate: 0, critDmg: 0, addDmg: 10, speed: 6, uptime: 0.95 }, desc: '騎士三神器之一：強化長槍突刺連段與前線推進傷害' },
      { key: 'courage', zh: '勇氣+', kr: '용기+', skill: '技能5 士氣振奮', seasons: ['S2'], base: { atk: 12, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 8, uptime: 0.95 }, desc: '騎士三神器之一：強化士氣增益與隊伍攻勢維持力' },
      { key: 'earthquake', zh: '地震+', kr: '지진+', skill: '技能3 盾牌突擊', seasons: ['S2'], base: { atk: 0, dmg: 16, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.95 }, desc: '騎士三神器之一：盾牌突擊引發範圍震波，深淵與多目標必備' },
      { key: 'clash', zh: '激突+', kr: '격돌+', skill: '技能2 破碎', seasons: ['S2'], base: { atk: 0, dmg: 18, critRate: 0, critDmg: 16, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '1v1 首領戰替換地震+的單體破防重擊特化飾品' },
      { key: 'devotion', zh: '獻身+', kr: '헌신+', skill: '技能6 騎士團召集', seasons: ['S0', 'S1', 'S2'], base: { atk: 10, dmg: 12, critRate: 0, critDmg: 0, addDmg: 0, speed: 8, uptime: 0.95 }, desc: '強化騎士團召集與護衛減傷（含騎士育成活動支援規格）' },
    ],

    archer: [
      { key: 'anchor', zh: '錨+', kr: '닻+', skill: '技能5 逃脫步伐', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 10, speed: 8, uptime: 0.95 }, desc: '位移定錨並強化後續射擊節奏，弓手三核心之一' },
      { key: 'hawk', zh: '隼+', kr: '매+', skill: '技能4 獵鷹射擊', base: { atk: 0, dmg: 15, critRate: 8, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.95 }, desc: '強化獵鷹協同連射與暴擊追加收益' },
      { key: 'storm', zh: '猛襲+ (致命+)', kr: '몰아침+', skill: '技能1 箭矢左輪', base: { atk: 0, dmg: 18, critRate: 0, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.95 }, desc: '改版後壓縮箭矢左輪最終傷害（+20%），團本與深淵手操首選' },
      { key: 'spiral', zh: '螺旋+', kr: '나선+', skill: '技能2 穿心射擊', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 8, speed: 10, uptime: 0.95 }, desc: '簡化循環並提升穿透範圍效率，自動狩獵首選' },
      { key: 'agile', zh: '矯捷+', kr: '재빠른+', skill: '技能3 側步', base: { atk: 0, dmg: 12, critRate: 0, critDmg: 0, addDmg: 8, speed: 12, uptime: 0.95 }, desc: '極致強化移動射擊手感與冷卻流暢度' },
    ],
    crossbow: [
      { key: 'piercebolt', zh: '貫穿+', kr: '꿰뚫음+', skill: '技能3 滑步射擊', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 10, speed: 6, uptime: 0.95 }, desc: '弩手核心骨幹（技 3）：滑步裝填並大幅強化貫穿弩矢傷害' },
      { key: 'gunpowder', zh: '火藥+', kr: '화약+', skill: '技能4 狂風弩矢', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 12, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '弩手元素爆破核心（技 4）：附加火藥引爆高額元素強打' },
      { key: 'buckshot', zh: '散彈+', kr: '산탄+', skill: '技能5 擴散弩矢', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 14, speed: 0, uptime: 0.95 }, desc: '近中距離散彈多段命中，與貫穿+、火藥+組成「貫火散」畢業套' },
      { key: 'chain', zh: '連鎖+', kr: '연쇄+', skill: '技能4 狂風弩矢', base: { atk: 0, dmg: 14, critRate: 6, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.95 }, desc: '台服 S1 熱門電火連弩核心，強化多段連鎖觸發' },
      { key: 'reversal', zh: '反轉+', kr: '반전+', skill: '技能3 滑步射擊', base: { atk: 0, dmg: 13, critRate: 0, critDmg: 0, addDmg: 6, speed: 10, uptime: 0.95 }, desc: '自動戰鬥與裂隙+搭配的高迴轉穩定飾品' },
    ],
    longbow: [
      { key: 'ultrasound', zh: '超音波+', kr: '초음파+', skill: '技能3 尋心箭', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.95 }, desc: '長弓絕對核心：賦予尋心箭音波連打標籤與高頻追加傷害' },
      { key: 'whirlwind', zh: '颶風+', kr: '돌개+', skill: '技能4 爆裂射擊', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 10, addDmg: 0, speed: 6, uptime: 0.95 }, desc: '強化蓄力範圍旋風爆裂與群體壓制力' },
      { key: 'response', zh: '呼應+ (內傷+)', kr: '호응+', skill: '技能1 破甲箭', base: { atk: 8, dmg: 15, critRate: 0, critDmg: 10, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '疊加破甲內傷印記並放大後續重擊狙殺傷害' },
      { key: 'swallow', zh: '飛燕+', kr: '비연+', skill: '技能2 翼串射', base: { atk: 0, dmg: 13, critRate: 0, critDmg: 0, addDmg: 6, speed: 10, uptime: 0.9 }, desc: '改善拉弓機動性與技能銜接速度' },
    ],

    mage: [
      { key: 'meteor', zh: '隕石+', kr: '운석+', skill: '技能2 火球術', base: { atk: 0, dmg: 17, critRate: 0, critDmg: 14, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '魔法師爆發與破防體系核心：將火球升級為高倍率隕石轟擊' },
      { key: 'thunderclap', zh: '雷鳴+', kr: '우레+', skill: '技能1 雷擊術', base: { atk: 0, dmg: 15, critRate: 6, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.95 }, desc: '強化落雷連鎖與元素共鳴覆蓋率' },
      { key: 'icelance', zh: '冰槍+', kr: '빙창+', skill: '技能3 冰刃術', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 10, addDmg: 8, speed: 0, uptime: 0.95 }, desc: '深淵與團本單體高傷首選（一般狩獵可換冰刺+）' },
      { key: 'frostthorn', zh: '冰刺+', kr: '서리가시+', skill: '技能3 冰刃術', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 10, speed: 6, uptime: 0.95 }, desc: '狩獵場與多目標清怪高效率冰系飾品' },
      { key: 'landslide', zh: '山崩+', kr: '산사태+', skill: '技能4 念動力', base: { atk: 6, dmg: 14, critRate: 0, critDmg: 0, addDmg: 0, speed: 6, uptime: 0.95 }, desc: '使敵人易傷並自動增幅雷/火/冰三系元素技能，自動戰鬥神裝' },
    ],
    firemage: [
      { key: 'bombard', zh: '轟炸+', kr: '폭격+', skill: '技能1 急速射擊', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 12, speed: 6, uptime: 0.95 }, desc: '強化火法主力填充技能範圍與連段轟炸頻率' },
      { key: 'eruption', zh: '噴發+', kr: '분출+', skill: '技能3 烈焰加農', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 12, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '熔岩噴發持續灼燒並強化重砲直傷' },
      { key: 'blueflame', zh: '青炎+', kr: '청염+', skill: '技能6 煉獄', base: { atk: 8, dmg: 17, critRate: 0, critDmg: 12, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '高溫青炎大幅提升終結爆發與灼燒穿透傷害' },
      { key: 'firepillar', zh: '火柱+', kr: '불기둥+', skill: '技能2 火焰風暴', base: { atk: 0, dmg: 18, critRate: 0, critDmg: 14, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '尾王單次破防秒殺（1-Break Cut）特化高爆發飾品' },
      { key: 'ash', zh: '灰燼+', kr: '잿더미+', skill: '技能5 爆裂術', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 10, addDmg: 6, speed: 0, uptime: 0.9 }, desc: '將分散引爆改為集中引爆，大幅拉高單體 BOSS 傷害' },
    ],
    icemage: [
      { key: 'glacier', zh: '冰河+', kr: '빙하+', skill: '技能4 冰封領域', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.95 }, desc: '強化領域黑霜與凍結疊層，追加打擊可雙倍疊層' },
      { key: 'snowfield', zh: '雪原+', kr: '설원+', skill: '技能5 冰凍寶珠', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 10, speed: 8, uptime: 0.95 }, desc: '擴大寒霜寶珠覆蓋並穩定觸發冰系追擊聯動' },
      { key: 'northwind', zh: '北風+', kr: '북풍+', skill: '技能2 冰川斬', base: { atk: 0, dmg: 13, critRate: 0, critDmg: 0, addDmg: 6, speed: 12, uptime: 0.95 }, desc: '增加預備使用次數並縮短冷卻，破防與控場極度靈活' },
      { key: 'icesword', zh: '冰劍+', kr: '빙검+', skill: '技能1 水晶之刃', base: { atk: 6, dmg: 18, critRate: 0, critDmg: 14, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '賦予冰法高上限寒冰消耗手段，衝榜頂配替換北風+首選' },
      { key: 'aurora', zh: '極光+', kr: '오로라+', skill: '技能5 冰凍寶珠', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 8, speed: 10, uptime: 0.95 }, desc: '將引導技改為瞬發脫手爆發並附帶短暫群體減傷護盾' },
    ],
    lightningmage: [
      { key: 'flashbolt', zh: '閃光+', kr: '섬광+', skill: '技能2 電磁風暴', base: { atk: 0, dmg: 15, critRate: 6, critDmg: 0, addDmg: 10, speed: 6, uptime: 0.95 }, desc: '電擊術士固定核心：瞬發電磁脈衝並加速過充疊層' },
      { key: 'thunderstorm', zh: '暴風雨+', kr: '폭풍우+', skill: '技能4 電漿斗篷', base: { atk: 0, dmg: 17, critRate: 0, critDmg: 0, addDmg: 16, speed: 0, uptime: 0.95 }, desc: '強化電漿斗篷傷害與電荷充能追加打擊機率（改版上修核心）' },
      { key: 'conduit', zh: '導管+', kr: '도관+', skill: '技能5 過充能', base: { atk: 8, dmg: 15, critRate: 0, critDmg: 0, addDmg: 8, speed: 8, uptime: 0.95 }, desc: '穩定維持過充能高層數與夜之祝福節奏' },
      { key: 'ventilation', zh: '換氣+', kr: '환기+', skill: '技能5 過充能', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 14, addDmg: 0, speed: 8, uptime: 0.9 }, desc: '單輪破防極限壓縮爆發時替換導管+的競速選擇' },
    ],

    healer: [
      { key: 'wave', zh: '波浪+', kr: '물결+', skill: '技能3 生命脈動', base: { atk: 8, dmg: 14, critRate: 0, critDmg: 0, addDmg: 10, speed: 8, uptime: 0.95 }, desc: '治癒師採用率 88%+ 絕對核心：擴散脈動波並連動全技能增益' },
      { key: 'halo', zh: '光輪+', kr: '광륜+', skill: '技能5 召喚光輝', base: { atk: 6, dmg: 15, critRate: 6, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.95 }, desc: '強化光輝召喚體持續輸出與隊伍支援覆蓋' },
      { key: 'blessing', zh: '加護+ (誓約+)', kr: '가호+', skill: '技能4 守護', base: { atk: 10, dmg: 10, critRate: 0, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '強化護盾保護力與輔助冷卻迴轉' },
      { key: 'suppress', zh: '壓抑+', kr: '억압+', skill: '技能2 幻痛', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 8, speed: 6, uptime: 0.9 }, desc: '將恐懼轉為暈眩破防，惡夢鑽頭與單刷破防必備' },
    ],
    priest: [
      { key: 'judgment', zh: '審判+', kr: '심판+', skill: '技能3 凱爾特十字', base: { atk: 0, dmg: 16, critRate: 8, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.95 }, desc: '輸出祭司核心：十字審判持續降下神聖強打與易傷' },
      { key: 'execution', zh: '執行+', kr: '집행+', skill: '技能5 神聖之矛', base: { atk: 0, dmg: 18, critRate: 0, critDmg: 16, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '破防期極限聖矛爆發首選（手操高上限）' },
      { key: 'crusade', zh: '聖戰+', kr: '성전+', skill: '技能4 聖域', base: { atk: 10, dmg: 15, critRate: 0, critDmg: 0, addDmg: 6, speed: 0, uptime: 0.95 }, desc: '將聖域轉化為攻守兼備的神聖增傷領域' },
      { key: 'wing', zh: '羽翼+', kr: '날개+', skill: '技能2 神聖之翼', base: { atk: 6, dmg: 12, critRate: 0, critDmg: 0, addDmg: 6, speed: 10, uptime: 0.95 }, desc: '持續輸出／自動戰鬥與純補祭司（搭犧牲+、連結+）核心' },
      { key: 'bond', zh: '連結+', kr: '결속+', skill: '技能1 召喚連結者', base: { atk: 10, dmg: 11, critRate: 0, critDmg: 0, addDmg: 0, speed: 8, uptime: 0.95 }, desc: '強化神聖連結隊友增幅與聖矛觸發效率' },
    ],
    monk: [
      { key: 'karma', zh: '因果+ (海嘯+)', kr: '인과+', skill: '技能1 殺到', base: { atk: 6, dmg: 15, critRate: 0, critDmg: 0, addDmg: 10, speed: 6, uptime: 0.95 }, desc: '修道士突進連擊與氣功循環起手核心' },
      { key: 'thunderclap_m', zh: '雷震+', kr: '뇌정+', skill: '技能2 霹靂打', base: { atk: 0, dmg: 16, critRate: 6, critDmg: 0, addDmg: 10, speed: 0, uptime: 0.95 }, desc: '強化霹靂打落雷強擊與破防削韌效率' },
      { key: 'lantern', zh: '燈火+ (光輝+)', kr: '등불+', skill: '技能5 化身', base: { atk: 10, dmg: 13, critRate: 0, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '維持化身增益與團隊攻防氣場（毒地板王可換淨化+）' },
      { key: 'purify', zh: '淨化+', kr: '정화+', skill: '技能3 守護陣', base: { atk: 8, dmg: 11, critRate: 0, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '守護陣附帶異常狀態淨化與減傷，高難團本對策首選' },
    ],
    darkmage: [
      { key: 'restraint', zh: '束縛+ (拘束+)', kr: '구속+', skill: '技能2 黑暗之握', seasons: ['S1', 'S2'], base: { atk: 0, dmg: 16, critRate: 0, critDmg: 0, addDmg: 12, speed: 0, uptime: 0.95 }, desc: '暗黑術士必帶神器：範圍黑暗之握，越靠近中心受傷越高' },
      { key: 'temperance', zh: '節制+', kr: '절제+', skill: '技能3 黑槍', seasons: ['S1', 'S2'], base: { atk: 6, dmg: 15, critRate: 0, critDmg: 0, addDmg: 10, speed: 8, uptime: 0.95 }, desc: '精準控管儀式資源並強化黑槍連段追擊效率' },
      { key: 'madness', zh: '狂氣+', kr: '광기+', skill: '技能5 混沌祭儀', seasons: ['S1', 'S2'], base: { atk: 0, dmg: 18, critRate: 0, critDmg: 16, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '施放各儀式技能後解鎖強化混沌祭儀，爆發上限核心' },
      { key: 'corruption', zh: '墮落+', kr: '타락+', skill: '技能4 扭曲聖域', seasons: ['S1', 'S2'], base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 8, speed: 10, uptime: 0.95 }, desc: '引導結束後依引導時長延長扭曲聖域持續時間，S1 主流搭配' },
    ],

    bard: [
      { key: 'ecstasy', zh: '忘我+', kr: '무아+', skill: '技能4 吟遊詩篇', base: { atk: 8, dmg: 15, critRate: 0, critDmg: 0, addDmg: 8, speed: 8, uptime: 0.95 }, desc: '吟遊詩人核心：強化詩篇持續共鳴與自身/隊伍增益節奏' },
      { key: 'ensemble', zh: '合奏+ (和弦+)', kr: '합주+', skill: '技能3 三重奏', base: { atk: 10, dmg: 14, critRate: 0, critDmg: 0, addDmg: 8, speed: 6, uptime: 0.95 }, desc: '強化三重奏和弦擴散與絕招充能效率' },
      { key: 'deception', zh: '欺瞞+ (嘲弄+)', kr: '기만+', skill: '技能5 裝死', base: { atk: 0, dmg: 14, critRate: 6, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '保留裝死無敵脫困機制並轉化為高效率妨害增傷' },
      { key: 'variation', zh: '變奏+', kr: '변주+', skill: '技能6 戰鬥交響曲', base: { atk: 12, dmg: 16, critRate: 0, critDmg: 0, addDmg: 0, speed: 8, uptime: 0.9 }, desc: '搭配武器「大君主」極速刷大招的團隊極限增益流飾品' },
    ],
    dancer: [
      { key: 'footstep', zh: '腳步+', kr: '발걸음+', skill: '技能3 前步', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 10, speed: 12, uptime: 0.95 }, desc: '舞者三神器之一：大幅提升舞步位移流暢度與移動標籤增傷' },
      { key: 'transition', zh: '轉換+', kr: '전환+', skill: '技能1 自然轉身', base: { atk: 6, dmg: 15, critRate: 0, critDmg: 0, addDmg: 12, speed: 6, uptime: 0.95 }, desc: '舞者三神器之一：無縫銜接舞姿轉換並疊加連打段數' },
      { key: 'cheer', zh: '喝采+ (歡呼+)', kr: '환호+', skill: '技能5 即興演出', base: { atk: 8, dmg: 16, critRate: 0, critDmg: 14, addDmg: 0, speed: 0, uptime: 0.95 }, desc: '舞者三神器之一：引爆全場喝采強化終曲爆發與暴傷收益' },
      { key: 'pirouette', zh: '迴旋+', kr: '선회+', skill: '技能4 旋轉舞步', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 12, speed: 6, uptime: 0.9 }, desc: '強化範圍迴旋連擊次數，清怪與深淵替代選' },
    ],
    musician: [
      { key: 'tuning', zh: '調律+', kr: '조율+', skill: '技能1 琶音演奏', base: { atk: 8, dmg: 14, critRate: 0, critDmg: 0, addDmg: 10, speed: 8, uptime: 0.95 }, desc: '樂師起手核心：調律音階並穩定觸發後續樂章增幅' },
      { key: 'finale', zh: '終章+', kr: '종장+', skill: '技能5 高潮技巧', base: { atk: 0, dmg: 17, critRate: 0, critDmg: 14, addDmg: 8, speed: 0, uptime: 0.95 }, desc: '樂師必帶爆發核心：大幅強化樂曲終章高潮傷害（台服可雙疊層）' },
      { key: 'circulation', zh: '循環+ (速奏+)', kr: '순환+', skill: '技能4 漸強技巧', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 8, speed: 12, uptime: 0.95 }, desc: '加速樂章技能冷卻迴轉與絕招（全隊無敵+30%增傷）覆蓋率' },
      { key: 'charm', zh: '魅惑+', kr: '매혹+', skill: '技能2 小夜曲', base: { atk: 6, dmg: 15, critRate: 6, critDmg: 0, addDmg: 6, speed: 0, uptime: 0.9 }, desc: '改走 2・3・5 特化路線時的妨害控場增傷選擇' },
    ],

    thief: [
      { key: 'explosion', zh: '爆炸+', kr: '폭발+', skill: '技能3 奇襲', base: { atk: 0, dmg: 16, critRate: 0, critDmg: 14, addDmg: 6, speed: 0, uptime: 0.95 }, desc: '盜賊核心：奇襲背刺附帶高倍率爆破與無防備增傷' },
      { key: 'trap', zh: '陷阱+ (毒霧+)', kr: '덫+', skill: '技能4 劇毒陷阱', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 12, speed: 6, uptime: 0.95 }, desc: '強化劇毒陷阱毒霧覆蓋與持續妨害異常增傷' },
      { key: 'dusk', zh: '暮色+', kr: '땅거미+', skill: '技能5 隱身', base: { atk: 8, dmg: 14, critRate: 8, critDmg: 0, addDmg: 0, speed: 8, uptime: 0.95 }, desc: '強化隱身暮色奇襲暴擊與技能冷卻銜接' },
      { key: 'throw', zh: '投擲+', kr: '투척+', skill: '技能1 投擲炸彈', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 10, speed: 6, uptime: 0.9 }, desc: '強化炸彈遠程填充與範圍清怪效率' },
    ],
    dualblade: [
      { key: 'thousandneedles', zh: '千針+', kr: '천침+', skill: '技能1 分裂斬', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 16, speed: 6, uptime: 0.95 }, desc: '雙刀客絕對核心：分裂斬化為密集千針連打，極致放大追擊收益' },
      { key: 'intersect', zh: '交叉+ (速行+)', kr: '교차+', skill: '技能4 呼嘯狂風', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 12, speed: 10, uptime: 0.95 }, desc: '強化雙刃交錯斬擊速度與追加打擊觸發率' },
      { key: 'enhance', zh: '強化+ (疾馳+)', kr: '강화+', skill: '技能5 滑翔狂怒', base: { atk: 6, dmg: 16, critRate: 0, critDmg: 12, addDmg: 6, speed: 0, uptime: 0.95 }, desc: '強化疾馳突進連段與終結爆發傷害' },
      { key: 'fullmoon', zh: '滿月+', kr: '만월+', skill: '技能2 雙重新月', base: { atk: 0, dmg: 14, critRate: 8, critDmg: 0, addDmg: 8, speed: 0, uptime: 0.9 }, desc: '強化新月斬範圍與暴擊穩定度' },
    ],
    fighter: [
      { key: 'advance', zh: '前進+', kr: '전진+', skill: '技能2 衝刺踢', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 0, addDmg: 12, speed: 6, uptime: 0.95 }, desc: '格鬥家全賽季必帶核心（技 2）：突進連段並維持連擊計數' },
      { key: 'strike', zh: '強擊+', kr: '강격+', skill: '技能5 空翻踢', base: { atk: 0, dmg: 15, critRate: 0, critDmg: 0, addDmg: 0, speed: 10, uptime: 0.95 }, desc: '手動格鬥核心（技 5）：空翻踢後搖取消＋迎擊大幅縮短冷卻' },
      { key: 'ascension', zh: '昇天+', kr: '승천+', skill: '技能4 爆裂拳', seasons: ['S2'], base: { atk: 6, dmg: 17, critRate: 0, critDmg: 12, addDmg: 10, speed: 0, uptime: 0.95 }, desc: '韓服 S2 格鬥核心：爆裂拳追加攻擊機率提升並強化強打暴傷' },
      { key: 'passion', zh: '熱血+', kr: '열혈+', skill: '技能6 超載驅動', seasons: ['S2'], base: { atk: 8, dmg: 16, critRate: 0, critDmg: 0, addDmg: 10, speed: 10, uptime: 0.95 }, desc: '韓服 S2 自動格鬥首選：木樁實測平均 DPS 較強擊+高出 12.4%' },
      { key: 'weak', zh: '弱點+', kr: '약점+', skill: '技能1 蓄力拳', base: { atk: 0, dmg: 14, critRate: 0, critDmg: 16, addDmg: 0, speed: 0, uptime: 0.9 }, desc: '技能 1 蓄力拳瞬發並賦予弱點暴露（建議搭配冷卻縮減防具）' },
      { key: 'break', zh: '擊破+', kr: '격파+', skill: '技能4 爆裂拳', base: { atk: 8, dmg: 16, critRate: 0, critDmg: 0, addDmg: 0, speed: 0, uptime: 0.9 }, desc: 'S0/S1 技能 4 核心破防與高段爆發強化（可與弱點+擇一）' },
    ],
  };

  // Season stat scaling multipliers relative to S1 (★8) baseline:
  // S0 (★6): ~0.78x | S1 (★8): 1.00x | S2 (★10): ~1.26x
  const SEASON_META = {
    S0: { star: 6, scale: 0.78, suffix: '' },
    S1: { star: 8, scale: 1.0, suffix: '' },
    S2: { star: 10, scale: 1.26, suffix: ' (★10)' },
  };

  function scaleStat(val, mult) {
    if (!val) return 0;
    return Math.round(val * mult);
  }

  function buildClassAccessories() {
    const list = [];
    const classMap = new Map(CLASSES.map((c) => [c.id, c]));

    Object.entries(CLASS_ACCESSORY_TEMPLATES).forEach(([classId, templates]) => {
      const cls = classMap.get(classId);
      if (!cls) return;

      const defaultSeasons =
        cls.introSeason === 'S2'
          ? ['S2']
          : cls.introSeason === 'S1'
          ? ['S1', 'S2']
          : ['S0', 'S1', 'S2'];

      templates.forEach((tpl) => {
        const seasons = tpl.seasons || defaultSeasons;
        seasons.forEach((season) => {
          const sm = SEASON_META[season];
          // Keep legacy IDs for Fighter so existing v5 localStorage saves map 100% cleanly!
          let id = `${season.toLowerCase()}_c_${classId}_${tpl.key}`;
          if (classId === 'fighter') {
            if (season === 'S0' && ['advance', 'strike', 'weak', 'break'].includes(tpl.key)) {
              id = `s0_c_f_${tpl.key}`;
            } else if (season === 'S1' && ['advance', 'strike', 'weak', 'break'].includes(tpl.key)) {
              id = `s1_c_f_${tpl.key}`;
            } else if (season === 'S2' && ['advance', 'strike', 'weak', 'break'].includes(tpl.key)) {
              id = `s2_c_f_${tpl.key}10`;
            }
          }

          list.push({
            id,
            season,
            star: sm.star,
            classId,
            className: cls.name,
            name: `【${cls.name}】${tpl.zh}${sm.suffix}`,
            shortName: `${tpl.zh}${sm.suffix}`,
            krName: `${tpl.kr} (${season})`,
            slot: 'accessory',
            rarity: 'legendary',
            tags: [cls.name, tpl.skill.split(' ')[0]],
            atk: scaleStat(tpl.base.atk, sm.scale),
            dmg: scaleStat(tpl.base.dmg, sm.scale),
            critRate: scaleStat(tpl.base.critRate, sm.scale),
            critDmg: scaleStat(tpl.base.critDmg, sm.scale),
            addDmg: scaleStat(tpl.base.addDmg, sm.scale),
            speed: scaleStat(tpl.base.speed, sm.scale),
            uptime: tpl.base.uptime || 0.95,
            desc: `${cls.name}專用（${tpl.skill}）：${tpl.desc}${season !== 'S0' ? '｜超越刻印每階最終傷害+1.5%' : ''}`,
          });
        });
      });
    });

    return list;
  }

  const CLASS_ACCESSORY_RUNES = buildClassAccessories();
  const OFFICIAL_RUNES = [...UNIVERSAL_RUNES, ...CLASS_ACCESSORY_RUNES];

  // ===========================================================================
  // 5. Per-Class 1-Click Meta Build Presets (S0 / S1 TW / S2 KR for all 21 Classes)
  // ===========================================================================
  // Archetype-tailored core gear templates so every single class gets authentic meta builds
  const CLASS_GEAR_ARCHETYPE_PROFILES = {
    // Cooldown + Awakening melee (Fighter, Thief, Monk)
    cd_melee: {
      S0: { weapon: 's0_w_marvel', emblem: 's0_e_dazzling', armors: ['s0_a_berserkmask', 's0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_spire'] },
      S1: { weapon: 's1_w_infinity', emblem: 's1_e_distantlight', armors: ['s1_a_paleflash', 's1_a_overwhelming', 's1_a_delicate', 's1_a_ancientguard', 's1_a_morningstar'] },
      S1_alt: { weapon: 's1_w_oblivion', emblem: 's1_e_distantlight', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_ancientguard', 's1_a_immortal'], label: '零神話高CP過渡流' },
      S2: { weapon: 's2_w_rockblade', emblem: 's2_e_eternalnight', armors: ['s2_a_dragonslayer', 's2_a_collapseborder', 's2_a_crackedseal', 's2_a_firstvow', 's2_a_opalchalice'] },
    },
    // Heavy Smash / Tank-DPS (Warrior, Greatsword, Knight)
    heavy_smash: {
      S0: { weapon: 's0_w_thousandswords', emblem: 's0_e_dazzling', armors: ['s0_a_berserkmask', 's0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_wanderingknight'] },
      S1: { weapon: 's1_w_tyrant', emblem: 's1_e_distantlight', armors: ['s1_a_eternity', 's1_a_paleflash', 's1_a_overwhelming', 's1_a_delicate', 's1_a_outlaw'] },
      S1_alt: { weapon: 's1_w_gladiator', emblem: 's1_e_mountainlord', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_assaultcaptain', 's1_a_ancientguard', 's1_a_claw'], label: '零神話覺醒破防流' },
      S2: { weapon: 's2_w_burningglory', emblem: 's2_e_liberation', armors: ['s2_a_dragonslayer', 's2_a_void', 's2_a_firstvow', 's2_a_opalchalice', 's2_a_dignity'] },
    },
    // Fast Crit / Multi-Hit Blade & Bow (Swordmaster, Dualblade, Archer, Crossbow, Longbow, Dancer)
    multi_crit: {
      S0: { weapon: 's0_w_thousandswords', emblem: 's0_e_dazzling', armors: ['s0_a_berserkmask', 's0_a_plainswanderer', 's0_a_crystal', 's0_a_burningheart', 's0_a_spire'] },
      S1: { weapon: 's1_w_waters', emblem: 's1_e_distantlight', armors: ['s1_a_flickerflame', 's1_a_overwhelming', 's1_a_delicate', 's1_a_darkhalo', 's1_a_ancientguard'] },
      S1_alt: { weapon: 's1_w_sworddance', emblem: 's1_e_distantlight', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_twilight', 's1_a_ancientguard', 's1_a_snowmountain'], label: '劍舞+覺醒高CP流' },
      S2: { weapon: 's2_w_death', emblem: 's2_e_eternalnight', armors: ['s2_a_dragonslayer', 's2_a_collapseborder', 's2_a_grayveil', 's2_a_crosschain', 's2_a_opalchalice'] },
    },
    // Elemental Caster (Mage, Firemage, Icemage, Lightningmage)
    caster: {
      S0: { weapon: 's0_w_soulreaper', emblem: 's0_e_dazzling', armors: ['s0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_spire', 's0_a_silentwind'] },
      S1: { weapon: 's1_w_echoingwrath', emblem: 's1_e_distantlight', armors: ['s1_a_paleflash', 's1_a_overwhelming', 's1_a_delicate', 's1_a_worldmalice', 's1_a_ancientguard'] },
      S1_alt: { weapon: 's1_w_frostwind', emblem: 's1_e_archmage', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_snowmountain', 's1_a_ancientguard', 's1_a_elemental'], label: '霜風+大魔法師詠唱流' },
      S2: { weapon: 's2_w_radiance', emblem: 's2_e_liberation', armors: ['s2_a_dragonslayer', 's2_a_boneseal', 's2_a_opalchalice', 's2_a_sealmage', 's2_a_successor'] },
    },
    // Spirit / Hybrid Support-DPS (Healer, Priest, Bard, Musician, Darkmage)
    spirit_hybrid: {
      S0: { weapon: 's0_w_forged', emblem: 's0_e_wise', armors: ['s0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_spire', 's0_a_silentwind'] },
      S1: { weapon: 's1_w_tyrant', emblem: 's1_e_distantlight', armors: ['s1_a_eternity', 's1_a_flickerflame', 's1_a_overwhelming', 's1_a_delicate', 's1_a_phantom'] },
      S1_alt: { weapon: 's1_w_sworddance', emblem: 's1_e_crackedearth', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_phantom', 's1_a_ancientguard', 's1_a_morningstar'], label: '幻影+覺醒實戰流' },
      S2: { weapon: 's2_w_suppressed', emblem: 's2_e_eternalnight', armors: ['s2_a_dragonslayer', 's2_a_opalchalice', 's2_a_collapseborder', 's2_a_crackedseal', 's2_a_pride'] },
    },
  };

  const CLASS_PROFILE_ASSIGNMENT = {
    warrior: 'heavy_smash',
    greatsword: 'heavy_smash',
    swordmaster: 'multi_crit',
    knight: 'heavy_smash',
    archer: 'multi_crit',
    crossbow: 'multi_crit',
    longbow: 'multi_crit',
    mage: 'caster',
    firemage: 'caster',
    icemage: 'caster',
    lightningmage: 'caster',
    healer: 'spirit_hybrid',
    priest: 'spirit_hybrid',
    monk: 'cd_melee',
    darkmage: 'spirit_hybrid',
    bard: 'spirit_hybrid',
    dancer: 'multi_crit',
    musician: 'spirit_hybrid',
    thief: 'cd_melee',
    dualblade: 'multi_crit',
    fighter: 'cd_melee',
  };

  function getTop3AccIdsForClassSeason(classId, season, preferAuto = false) {
    const accs = CLASS_ACCESSORY_RUNES.filter((r) => r.classId === classId && r.season === season);
    if (classId === 'fighter' && season === 'S2') {
      if (preferAuto) return ['s2_c_fighter_ascension', 's2_c_f_advance10', 's2_c_fighter_passion'];
      return ['s2_c_fighter_ascension', 's2_c_f_advance10', 's2_c_f_strike10'];
    }
    return accs.slice(0, 3).map((r) => r.id);
  }

  function buildSlotMap(gear, accIds) {
    const slots = {
      weapon: gear.weapon,
      emblem: gear.emblem,
    };
    (gear.armors || []).slice(0, 5).forEach((id, i) => {
      slots[`armor${i + 1}`] = id;
    });
    (accIds || []).slice(0, 3).forEach((id, i) => {
      slots[`acc${i + 1}`] = id;
    });
    return slots;
  }

  // Pre-calculated S1 class-specific community builds (Bahamut & KR Meta: Pursuit / Crit-Pursuit / Counting Combos)
  const CLASS_S1_COMMUNITY_PRESETS = {
    greatsword: [
      {
        suffix: 'pursuit_ice',
        title: '結晶＋雪山・零神話冰凍追擊流',
        desc: '巴哈大劍熱門追擊套：避開復仇高攻擊%基底稀釋，以「結晶」冰凍同時觸發連擊與「雪山」+16%追擊，搭「龜裂之地＋盲眼預言者」達 65% 覺醒高覆蓋（較一般零神話套顯著提升）。',
        gear: {
          weapon: 's1_w_crystal',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_snowmountain', 's1_a_ancientguard'],
        },
      },
      {
        suffix: 'pursuit_raid',
        title: '結晶＋搖曳火焰・團本頂配追擊流',
        desc: '大劍 S1 追擊流團本完全體：將雪山升級為塔巴勒塔斯團本「搖曳火焰」（追擊+21%＋追擊額外增幅＋過載追加攻擊，需配充電附魔），蓄力重斬二段跳傷極高。',
        gear: {
          weapon: 's1_w_crystal',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame', 's1_a_ancientguard'],
        },
      },
    ],
    swordmaster: [
      {
        suffix: 'crit_pursuit',
        title: '烈焰＋野火＋龜裂・暴追雙修一閃流',
        desc: '巴哈劍術士進階實戰配置：平靜滿層劍氣已給足增傷基底，先以「烈焰＋野火」灼燒聯動撐高實效暴率至 70%+，確保「一閃／秘劍」穩定暴擊並觸發「龜裂之地」65% 覆蓋二段追擊。',
        gear: {
          weapon: 's1_w_flame',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_wildfire', 's1_a_ancientguard'],
        },
      },
    ],
    icemage: [
      {
        suffix: 'native_freeze_pursuit',
        title: '天生冰凍・雪山＋搖曳雙追擊黑霜流',
        desc: '冰法專屬紅利配置：天生常駐冰凍無須綁定結晶武器即可 100% 吃滿「雪山」，武器保留「霜風+」攻擊%與施法讀條加速並雙搭「雪山＋搖曳火焰」，配合「冰河+」追擊雙倍疊層。',
        gear: {
          weapon: 's1_w_frostwind',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_snowmountain', 's1_a_flickerflame'],
        },
      },
    ],
    lightningmage: [
      {
        suffix: 'overcharge_pursuit',
        title: '霜風+＋龜裂＋搖曳・22層過充追擊流',
        desc: '雷法過充追擊優化版：保留「霜風+」蓄力引導速度維持疊層循環，徽章採「龜裂之地＋盲眼預言者」65% 高覆蓋搭團本「搖曳火焰」，與飾品「暴風雨+」電荷追擊完美乘算。',
        gear: {
          weapon: 's1_w_frostwind',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame', 's1_a_ancientguard'],
        },
      },
    ],
    firemage: [
      {
        suffix: 'native_burn_crit',
        title: '天生灼燒・野火＋遙遠高暴重砲流',
        desc: '火法專屬紅利配置：天生灼燒免綁烈焰武器即可常駐觸發防具「野火」+14%暴率，搭配「霜風+＋遙遠之光＋覺醒三件套」吃滿乘算暴傷與讀條加速，穩定引爆火球重砲。',
        gear: {
          weapon: 's1_w_frostwind',
          emblem: 's1_e_distantlight',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_wildfire', 's1_a_ancientguard'],
        },
      },
    ],
    archer: [
      {
        suffix: 'pursuit_ice',
        title: '結晶＋雪山＋龜裂・高頻連射追擊流',
        desc: '巴哈弓手 156 錨組合高人氣流派：弓手高連打頻率極度契合獨立 K[追擊] 與 D[連擊] 乘區，以「結晶＋雪山」冰凍聯動搭配「龜裂之地」65% 覺醒覆蓋，零神話零團本即可成型。',
        gear: {
          weapon: 's1_w_crystal',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_snowmountain', 's1_a_ancientguard'],
        },
      },
    ],
    crossbow: [
      {
        suffix: 'bolt_crit_pursuit',
        title: '劍舞+＋野火＋搖曳・爆裂電火追擊流',
        desc: '弩手防稀釋暴追配置：利用爆裂弩箭灼燒常駐觸發「野火」暴率，武器採「劍舞+」補足 B[攻擊%] 與暴率缺口，再疊加「龜裂之地＋搖曳火焰」雙追擊鏈。',
        gear: {
          weapon: 's1_w_sworddance',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_wildfire', 's1_a_flickerflame'],
        },
      },
    ],
    longbow: [
      {
        suffix: 'celestial_gemini',
        title: '天體排列＋雙子星・計數疊層追擊流',
        desc: '巴哈弓系專文推薦套裝：「雙子星」讓「天體排列」計數疊層翻倍加速暖機，搭配「遙遠之光」乘算暴傷、「超音波+」尋心箭音波追擊與團本「搖曳火焰」，六大乘區極度均衡。',
        gear: {
          weapon: 's1_w_celestial',
          emblem: 's1_e_distantlight',
          armors: ['s1_a_gemini', 's1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame'],
        },
      },
    ],
    thief: [
      {
        suffix: 'basic_cdr_pursuit',
        title: '遺忘+＋解決者+＋龜裂・極速突襲追擊流',
        desc: '盜賊 S1 攻速追擊特化：保留「遺忘+」普攻減冷卻維持毒霧突襲高頻循環，防具納入「解決者+」（攻速＋普攻追擊+30%）配「龜裂之地＋搖曳火焰」雙追擊。',
        gear: {
          weapon: 's1_w_oblivion',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_fixer', 's1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame'],
        },
      },
    ],
    dualblade: [
      {
        suffix: 'liberate_pursuit',
        title: '結晶＋解決者+＋雪山・狂風連斬追擊流',
        desc: '雙刀客 S1 大師徽章「解放」（普攻傷+50%）絕配流派：雙刀高普攻與連打佔比能完整兌現「解決者+」普攻追擊與「結晶＋雪山＋龜裂之地」冰凍追擊鏈，零神話零團本高 CP 首選。',
        gear: {
          weapon: 's1_w_crystal',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_fixer', 's1_a_delicate', 's1_a_blindprophet', 's1_a_snowmountain', 's1_a_ancientguard'],
        },
      },
    ],
    fighter: [
      {
        suffix: 'combo_pursuit',
        title: '遺忘+＋龜裂＋搖曳・極速連段追擊流',
        desc: '格鬥家 S1 連段追擊流：「遺忘+」普攻刷技能冷卻搭配「武術家+」補齊 B[攻擊%]，再由「龜裂之地＋盲眼預言者＋搖曳火焰」放大連段三進追擊頻率。',
        gear: {
          weapon: 's1_w_oblivion',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame', 's1_a_martialartist'],
        },
      },
    ],
    priest: [
      {
        suffix: 'spear_ice_pursuit',
        title: '結晶＋雪山＋幻影+・神聖光矛追擊流',
        desc: '巴哈治癒系專文點名輸出祭司零團本配裝：以「結晶＋雪山」建立冰凍追擊鏈，並由神聖精神屬性常駐觸發「幻影+」（攻+18%＋獨立敵受傷+10%）搭「古代守護者」平衡布衣攻擊乘區。',
        gear: {
          weapon: 's1_w_crystal',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_phantom', 's1_a_ancientguard', 's1_a_delicate', 's1_a_blindprophet', 's1_a_snowmountain'],
        },
      },
    ],
    monk: [
      {
        suffix: 'spirit_cdr_pursuit',
        title: '遺忘+＋幻影+＋龜裂・氣功破防追擊流',
        desc: '修道士 S1 輸出最佳解：修道士氣功屬精神攻擊可常駐觸發「幻影+」10%獨立易傷，搭配「遺忘+」普攻減 CD 與「龜裂之地＋搖曳火焰」雙追擊放大三連掌。',
        gear: {
          weapon: 's1_w_oblivion',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_phantom', 's1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame'],
        },
      },
    ],
    darkmage: [
      {
        suffix: 'erosion_spirit_pursuit',
        title: '劍舞+＋幻影+＋龜裂・黑槍侵蝕追擊流',
        desc: '巴哈暗黑術士 S1 專文防稀釋版：布衣高智力使給傷基底偏高，改以「劍舞+＋幻影+」撐滿 B[攻擊%]、暴率與精神 10% 獨立易傷，再疊「龜裂之地＋搖曳火焰」強化黑槍追擊。',
        gear: {
          weapon: 's1_w_sworddance',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_phantom', 's1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_flickerflame'],
        },
      },
    ],
    dancer: [
      {
        suffix: 'encore_ice_pursuit',
        title: '結晶＋雪山＋龜裂・靈感連舞追擊流',
        desc: '舞者 S1 大師徽章「靈感+」（疊層加暴率與追擊）特化流：以「結晶＋雪山」冰凍聯動搭配「龜裂之地＋覺醒三件套」65% 覆蓋，高機動舞步全程吃滿追擊與連擊收益。',
        gear: {
          weapon: 's1_w_crystal',
          emblem: 's1_e_crackedearth',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_snowmountain', 's1_a_ancientguard'],
        },
      },
    ],
  };

  function generateAllClassPresets() {
    const presets = [];

    CLASSES.forEach((cls) => {
      const profKey = CLASS_PROFILE_ASSIGNMENT[cls.id] || 'multi_crit';
      const prof = CLASS_GEAR_ARCHETYPE_PROFILES[profKey];

      // S0 Preset (for 19 S0 classes)
      if (cls.introSeason === 'S0') {
        const acc0 = getTop3AccIdsForClassSeason(cls.id, 'S0');
        presets.push({
          id: `preset_s0_${cls.id}`,
          classId: cls.id,
          season: 'S0',
          title: `${cls.icon} [S0] ${cls.name}：★6 經典團本畢業流`,
          desc: `S0 經典高配（特化 ${cls.skillMod}）：搭配該職三核心傳說飾品與絢爛／格里斯貝恩團本防具。`,
          slots: buildSlotMap(prof.S0, acc0),
        });
      }

      // S1 Presets (TW current: Mythic BiS + Community Pursuit/Specialty Builds + Zero-Mythic practical build)
      if (cls.introSeason === 'S0' || cls.introSeason === 'S1') {
        const acc1 = getTop3AccIdsForClassSeason(cls.id, 'S1');
        presets.push({
          id: `preset_s1_${cls.id}_bis`,
          classId: cls.id,
          season: 'S1',
          title: `${cls.icon} [S1 台服] ${cls.name}：覺醒／神話頂配畢業流`,
          desc: `台服 S1 主流天花板（特化 ${cls.skillMod}｜細工 ${cls.gemPriority}）：結合塔巴勒塔斯團本與覺醒/永恆核心。`,
          slots: buildSlotMap(prof.S1, acc1),
        });

        const communityList = CLASS_S1_COMMUNITY_PRESETS[cls.id] || [];
        communityList.forEach((cp) => {
          presets.push({
            id: `preset_s1_${cls.id}_${cp.suffix}`,
            classId: cls.id,
            season: 'S1',
            title: `${cls.icon} [S1 社群推薦] ${cls.name}：${cp.title}`,
            desc: cp.desc,
            slots: buildSlotMap(cp.gear, acc1),
          });
        });

        presets.push({
          id: `preset_s1_${cls.id}_practical`,
          classId: cls.id,
          season: 'S1',
          title: `${cls.icon} [S1 台服] ${cls.name}：${prof.S1_alt.label}`,
          desc: `無神話高 CP 實戰配裝：使用傳說核心武器與覺醒套防具，兼顧循環手感與無稀釋增傷。`,
          slots: buildSlotMap(prof.S1_alt, acc1),
        });
      }

      // S2 Preset (KR latest ★10 for all 21 classes)
      const acc2 = getTop3AccIdsForClassSeason(cls.id, 'S2', false);
      presets.push({
        id: `preset_s2_${cls.id}_kr`,
        classId: cls.id,
        season: 'S2',
        title: `${cls.icon} [S2 韓服] ${cls.name}：★10 侵蝕／夜之祝福畢業流`,
        desc: `韓服 S2 最新高採用率配置（特化 ${cls.skillMod}｜細工 ${cls.gemPriority}）：搭配屠龍者與 ★10 核心三飾品。`,
        slots: buildSlotMap(prof.S2, acc2),
      });

      // Extra S2 Auto-battle preset for Fighter (since KR meta explicitly distinguishes Manual vs Auto熱血+)
      if (cls.id === 'fighter') {
        const acc2Auto = getTop3AccIdsForClassSeason('fighter', 'S2', true);
        presets.push({
          id: 'preset_s2_fighter_auto',
          classId: 'fighter',
          season: 'S2',
          title: '🥊 [S2 韓服] 格鬥家：昇天+前進+熱血・自動高DPS流',
          desc: '韓服 S2 自動戰鬥特化（特化 1・4・5）：以「熱血+」取代強擊+，木樁實測自動平均 DPS 提升 12.4%。',
          slots: buildSlotMap(prof.S2, acc2Auto),
        });
      }
    });

    return presets;
  }

  // ===========================================================================
  // 4.5 Consolidated KR/TW Formula Metadata: Class Baselines & Sub-Bucket Specs
  // References: KR SNOMET (A~M 13-bucket model), MobiStat, Kakao.gg Pursuit Math,
  //             TW Bahamut 墨想君名 (snA=2136 / snA=2434) Baseline Dilution Analysis.
  // ===========================================================================
  const CLASS_COMBAT_PROFILES = {
    // 戰士系 (重甲・力量主屬)
    warrior:       { baseAtkPct: 16, skillPowerPct: 10, passiveDmgPct: 12, heavyRate: 0.72, multiHitRate: 0.42, pursuitShare: 0.88, basicAtkShare: 0.14, cdSensitivity: 0.68, castSensitivity: 0.45 },
    greatsword:    { baseAtkPct: 55, skillPowerPct: 10, passiveDmgPct: 12, heavyRate: 0.84, multiHitRate: 0.35, pursuitShare: 0.90, basicAtkShare: 0.10, cdSensitivity: 0.62, castSensitivity: 0.72 }, // 復仇疊層高攻擊%基底
    swordmaster:   { baseAtkPct: 15, skillPowerPct: 10, passiveDmgPct: 22, heavyRate: 0.70, multiHitRate: 0.65, pursuitShare: 0.92, basicAtkShare: 0.16, cdSensitivity: 0.74, castSensitivity: 0.48 },
    knight:        { baseAtkPct: 18, skillPowerPct: 10, passiveDmgPct: 14, heavyRate: 0.70, multiHitRate: 0.52, pursuitShare: 0.88, basicAtkShare: 0.14, cdSensitivity: 0.72, castSensitivity: 0.46 },
    // 弓手系 (輕甲・靈巧主屬)
    archer:        { baseAtkPct: 12, skillPowerPct: 10, passiveDmgPct: 14, heavyRate: 0.38, multiHitRate: 0.90, pursuitShare: 0.94, basicAtkShare: 0.18, cdSensitivity: 0.70, castSensitivity: 0.48 },
    crossbow:      { baseAtkPct: 10, skillPowerPct: 11, passiveDmgPct: 18, heavyRate: 0.55, multiHitRate: 0.86, pursuitShare: 0.92, basicAtkShare: 0.15, cdSensitivity: 0.68, castSensitivity: 0.46 },
    longbow:       { baseAtkPct: 14, skillPowerPct: 10, passiveDmgPct: 16, heavyRate: 0.80, multiHitRate: 0.52, pursuitShare: 0.88, basicAtkShare: 0.10, cdSensitivity: 0.64, castSensitivity: 0.70 },
    // 魔法師系 (布衣・智力主屬 -> 天然較高技能威力/8500基底)
    mage:          { baseAtkPct: 14, skillPowerPct: 18, passiveDmgPct: 12, heavyRate: 0.62, multiHitRate: 0.68, pursuitShare: 0.85, basicAtkShare: 0.08, cdSensitivity: 0.70, castSensitivity: 0.66 },
    firemage:      { baseAtkPct: 16, skillPowerPct: 18, passiveDmgPct: 14, heavyRate: 0.80, multiHitRate: 0.48, pursuitShare: 0.84, basicAtkShare: 0.08, cdSensitivity: 0.66, castSensitivity: 0.68 },
    icemage:       { baseAtkPct: 15, skillPowerPct: 16, passiveDmgPct: 10, heavyRate: 0.48, multiHitRate: 0.92, pursuitShare: 0.90, basicAtkShare: 0.10, cdSensitivity: 0.68, castSensitivity: 0.65 }, // 巴哈冰法實測：15攻% / 24給傷%(含技能威力) / 92%+連擊
    lightningmage: { baseAtkPct: 14, skillPowerPct: 18, passiveDmgPct: 14, heavyRate: 0.54, multiHitRate: 0.88, pursuitShare: 0.91, basicAtkShare: 0.10, cdSensitivity: 0.68, castSensitivity: 0.76 },
    // 治癒師系 (布衣/輕甲・智力/意志)
    healer:        { baseAtkPct: 10, skillPowerPct: 18, passiveDmgPct: 22, heavyRate: 0.25, multiHitRate: 0.92, pursuitShare: 0.82, basicAtkShare: 0.10, cdSensitivity: 0.78, castSensitivity: 0.56 },
    priest:        { baseAtkPct: 12, skillPowerPct: 17, passiveDmgPct: 14, heavyRate: 0.74, multiHitRate: 0.58, pursuitShare: 0.88, basicAtkShare: 0.12, cdSensitivity: 0.70, castSensitivity: 0.62 },
    monk:          { baseAtkPct: 14, skillPowerPct: 12, passiveDmgPct: 14, heavyRate: 0.56, multiHitRate: 0.82, pursuitShare: 0.92, basicAtkShare: 0.24, cdSensitivity: 0.86, castSensitivity: 0.46 },
    darkmage:      { baseAtkPct: 12, skillPowerPct: 18, passiveDmgPct: 16, heavyRate: 0.52, multiHitRate: 0.86, pursuitShare: 0.88, basicAtkShare: 0.20, cdSensitivity: 0.70, castSensitivity: 0.56 },
    // 吟遊詩人系 (輕甲)
    bard:          { baseAtkPct: 10, skillPowerPct: 14, passiveDmgPct: 18, heavyRate: 0.36, multiHitRate: 0.76, pursuitShare: 0.84, basicAtkShare: 0.10, cdSensitivity: 0.78, castSensitivity: 0.50 },
    dancer:        { baseAtkPct: 12, skillPowerPct: 11, passiveDmgPct: 14, heavyRate: 0.44, multiHitRate: 0.88, pursuitShare: 0.94, basicAtkShare: 0.20, cdSensitivity: 0.72, castSensitivity: 0.50 },
    musician:      { baseAtkPct: 16, skillPowerPct: 14, passiveDmgPct: 14, heavyRate: 0.52, multiHitRate: 0.78, pursuitShare: 0.86, basicAtkShare: 0.10, cdSensitivity: 0.72, castSensitivity: 0.64 },
    // 盜賊系 (輕甲・靈巧/幸運)
    thief:         { baseAtkPct: 14, skillPowerPct: 10, passiveDmgPct: 14, heavyRate: 0.62, multiHitRate: 0.78, pursuitShare: 0.93, basicAtkShare: 0.28, cdSensitivity: 0.86, castSensitivity: 0.48 },
    dualblade:     { baseAtkPct: 14, skillPowerPct: 10, passiveDmgPct: 14, heavyRate: 0.36, multiHitRate: 0.94, pursuitShare: 0.96, basicAtkShare: 0.34, cdSensitivity: 0.72, castSensitivity: 0.54 },
    fighter:       { baseAtkPct: 14, skillPowerPct: 10, passiveDmgPct: 14, heavyRate: 0.68, multiHitRate: 0.74, pursuitShare: 0.94, basicAtkShare: 0.24, cdSensitivity: 0.86, castSensitivity: 0.48 },
  };

  CLASSES.forEach((cls) => {
    cls.profile = CLASS_COMBAT_PROFILES[cls.id] || CLASS_COMBAT_PROFILES.warrior;
  });

  // Exact sub-bucket routing overrides matching verified KR/TW rune tooltips:
  // - skillDmg: multiplies (1 + skillPower/8500) in C_active
  // - vulnDmg: [協同效應] 敵方受到傷害+% (non-stacking MAX in C_passive)
  // - armorBreakDmg: 防具破壞 敵方受到傷害+% (non-stacking MAX in C_passive)
  // - finalDmg: 獨立 L[最終傷害+%]
  // - heavyDmg / multiDmg: 獨立 D[強化群：強擊傷害% / 連擊傷害%]
  // - pursuitRate / basicPursuitRate / pursuitExtraMult / procDmg: K[追擊率 vs 普攻追擊 vs 固定直傷]
  // - cdr / castSpd: R[冷卻縮減·恢復 vs 施法·蓄力·動作速度]
  // - awakenDur / awakenBonus / awakenDouble / awakenCdReduce: 精確 90s(->52s) 覺醒週期模型
  const RUNE_MECHANIC_SPECS = {
    // S0
    s0_w_marvel:         { atk: 8, cdr: 18, speed: 0 },
    s0_w_burst:          { dmg: 14, procDmg: 10, addDmg: 0 },
    s0_w_forgotten:      { dmg: 12, multiDmg: 6, cdr: 10, addDmg: 0, speed: 0 },
    s0_e_wise:           { skillDmg: 12, dmg: 0, cdr: 16, speed: 0 },
    s0_e_fierce:         { multiDmg: 18, dmg: 6, addDmg: 0 },
    s0_e_nimble:         { multiDmg: 18, dmg: 4, castSpd: 10, addDmg: 0, speed: 0 },
    s0_a_berserkmask:    { dmg: 15, castSpd: 15, speed: 0 },
    s0_a_plainswanderer: { dmg: 15, castSpd: 10, speed: 0 },
    s0_a_burningheart:   { finalDmg: 12, procDmg: 8, dmg: 0, addDmg: 0 },
    s0_a_giantarm:       { atk: 10, vulnDmg: 10, dmg: 0 },
    s0_a_silentwind:     { atk: 6, castSpd: 12, speed: 0 },

    // S1 Weapons
    s1_w_infinity:       { atk: 20, cdr: 20, castSpd: 8, speed: 0 },
    s1_w_whitecrow:      { atk: 7, dmg: 7, cdr: 10, castSpd: 10, speed: 0 },
    s1_w_echoingwrath:   { atk: 11, dmg: 10, procDmg: 14, addDmg: 0 },
    s1_w_hermit:         { skillDmg: 30, dmg: 0 },
    s1_w_crystal:        { pursuitRate: 18, procDmg: 6, dmg: 0, addDmg: 0 },
    s1_w_flame:          { critRate: 18, procDmg: 6, dmg: 0 },
    s1_w_oblivion:       { atk: 14, cdr: 16, speed: 0 },
    s1_w_frostwind:      { atk: 20, castSpd: 25, speed: 0 },
    s1_w_thunder:        { heavyDmg: 20, procDmg: 8, dmg: 0, addDmg: 0 },
    s1_w_viper:          { multiDmg: 20, procDmg: 6, dmg: 0 },

    // S1 Emblems (Exact 90s Awakening Cycle: passive + awakenBonus * awakenUptime)
    s1_e_distantlight:   { dmg: 5, critRate: 5, critDmg: 10, awakenDur: 20, awakenBonus: { critRate: 20, critDmg: 50 } },
    s1_e_mountainlord:   { heavyDmg: 8, castSpd: 8, dmg: 0, addDmg: 0, speed: 0, awakenDur: 20, awakenBonus: { heavyDmg: 60, procDmg: 18 } },
    s1_e_archmage:       { skillDmg: 14, castSpd: 14, atk: 0, dmg: 0, speed: 0, awakenDur: 20, awakenBonus: { atk: 45, castSpd: 25 } },
    s1_e_crackedearth:   { pursuitRate: 12, dmg: 0, addDmg: 0, uptime: 1.0, awakenDur: 35, awakenBonus: { pursuitRate: 30, procDmg: 12 } },
    s1_e_shatteredsky:   { multiDmg: 8, cdr: 8, dmg: 0, critRate: 0, critDmg: 0, uptime: 1.0, awakenDur: 20, awakenBonus: { multiDmg: 60, procDmg: 18 } },

    // S1 Armors
    s1_a_paleflash:      { critRate: 21, critDmg: 32, uptime: 0.92 },
    s1_a_flickerflame:   { pursuitRate: 21, pursuitExtraMult: 18, procDmg: 8, dmg: 0, addDmg: 0, uptime: 0.95 },
    s1_a_eternity:       { skillDmg: 15, dmg: 0 },
    s1_a_shadowcorridor: { dmg: 8, procDmg: 14, addDmg: 0 },
    s1_a_closedfate:     { dmg: 6, armorBreakDmg: 10, procDmg: 10, addDmg: 0 },
    s1_a_overwhelming:   { atk: 6, heavyDmg: 6, critRate: 4, dmg: 0, critDmg: 0, uptime: 1.0, awakenDouble: true },
    s1_a_delicate:       { atk: 6, multiDmg: 6, pursuitRate: 4, dmg: 0, addDmg: 0, speed: 0, uptime: 1.0, awakenDouble: true },
    s1_a_blindprophet:   { awakenCdReduce: 38, dmg: 6, cdr: 8, critDmg: 0, speed: 0, uptime: 1.0 },
    s1_a_templar:        { multiDmg: 22, dmg: 0, addDmg: 0 },
    s1_a_snowmountain:   { pursuitRate: 16, dmg: 4, addDmg: 0 },
    s1_a_wildfire:       { critRate: 14, dmg: 6 },
    s1_a_morningstar:    { cdr: 18, speed: 0 },
    s1_a_fairyflock:     { dmg: 5, cdr: 15, speed: 0 },
    s1_a_phantom:        { atk: 18, vulnDmg: 10, dmg: 0 },
    s1_a_assaultcaptain: { atk: 20, vulnDmg: 10, dmg: 0 },
    s1_a_fixer:          { basicPursuitRate: 30, castSpd: 24, addDmg: 0, speed: 0 },
    s1_a_gemini:         { atk: 8, dmg: 10, castSpd: 7 },
    s1_a_emerald:        { dmg: 10, cdr: 8, speed: 0 },
    s1_a_elemental:      { procDmg: 14, addDmg: 0 },
    s1_a_sweepingwind:   { dmg: 8, procDmg: 10, addDmg: 0 },

    // S2 Weapons / Emblems / Armors
    s2_w_endlessgreed:   { atk: 18, skillDmg: 28, pursuitRate: 14, cdr: -4, dmg: 0, addDmg: 0, speed: 0 },
    s2_w_burningglory:   { atk: 20, dmg: 18, pursuitRate: 12, addDmg: 0 },
    s2_w_suppressed:     { atk: 18, dmg: 24, pursuitRate: 10, addDmg: 0 },
    s2_w_overlord:       { atk: 18, dmg: 14, cdr: 18, speed: 0 },
    s2_e_eternalnight:   { atk: 12, dmg: 10, heavyDmg: 8, multiDmg: 8, critRate: 12, pursuitRate: 14, addDmg: 0, awakenDur: 22, awakenBonus: { atk: 16, dmg: 16 } },
    s2_e_liberation:     { atk: 14, dmg: 16, critDmg: 18, awakenDur: 20, awakenBonus: { atk: 24, dmg: 24, critDmg: 35 } },
    s2_e_predator:       { dmg: 22, speed: 0, awakenDur: 20, awakenBonus: { skillDmg: 60, cdr: 28 } },
    s2_e_transcend:      { atk: 10, dmg: 14, pursuitRate: 8, castSpd: 12, addDmg: 0, speed: 0, awakenDur: 20, awakenBonus: { atk: 20, pursuitRate: 20, cdr: 18 } },
    s2_e_nobility:       { dmg: 14, cdr: 10, castSpd: 15, speed: 0 },
    s2_a_void:           { atk: 14, dmg: 20, cdr: 12, castSpd: 6, speed: 0 },
    s2_a_collapseborder: { dmg: 10, pursuitRate: 26, addDmg: 0 },
    s2_a_grayveil:       { dmg: 8, multiDmg: 26, addDmg: 0 },
    s2_a_firstvow:       { atk: 22, heavyDmg: 11, critRate: 10, dmg: 0 },
    s2_a_crosschain:     { atk: 20, multiDmg: 11, pursuitRate: 14, dmg: 0, addDmg: 0 },
    s2_a_boneseal:       { atk: 12, dmg: 14, heavyDmg: 12 },
    s2_a_sealmage:       { skillDmg: 20, castSpd: 14, dmg: 0, speed: 0 },
    s2_a_successor:      { skillDmg: 24, dmg: 0 },
    s2_a_pride:          { atk: 25, armorBreakDmg: 10, dmg: 0 },
  };

  OFFICIAL_RUNES.forEach((r) => {
    const spec = RUNE_MECHANIC_SPECS[r.id];
    if (spec) {
      Object.assign(r, spec);
    }
  });

  // Verified KR SNOMET Crit Stat -> Panel Crit Rate % & Base Crit Multiplier % converter:
  // CritRate(%) = 50 * (1 - 2 / (2 + CritStat / 1000)) = 50 - 100 / (2 + CritStat / 1000)
  // BaseCritDmg(%) = (1.40 + CritStat / 5000) * 100 = 140 + CritStat / 50
  function convertCritStatToPanel(critStat, bonusCritRatePct = 0) {
    const s = Math.max(0, Number(critStat) || 0);
    const statRate = 50 - 100 / (2 + s / 1000);
    const statMult = 140 + s / 50;
    return {
      critStat: s,
      critRate: Math.min(100, Math.round((statRate + bonusCritRatePct) * 10) / 10),
      critDmg: Math.round(statMult * 10) / 10,
    };
  }

  const RUNE_PRESETS = generateAllClassPresets();

  // Fast lookup maps
  const RUNE_BY_ID = new Map(OFFICIAL_RUNES.map((r) => [r.id, r]));
  const CLASS_BY_ID = new Map(CLASSES.map((c) => [c.id, c]));
  const ARCHETYPE_BY_ID = new Map(ARCHETYPES.map((a) => [a.id, a]));

  function escapeAttr(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildClassOptionsHtml(selectedClassId) {
    return ARCHETYPES.map((arch) => {
      const opts = CLASSES.filter((c) => c.archetype === arch.id)
        .map((c) => {
          const sel = selectedClassId && c.id === selectedClassId ? ' selected' : '';
          return `<option value="${escapeAttr(c.id)}"${sel}>${c.icon} ${escapeAttr(c.name)}</option>`;
        })
        .join('');
      return `<optgroup label="${escapeAttr(arch.name)}">${opts}</optgroup>`;
    }).join('');
  }

  window.MabiRunesData = {
    SLOT_DEFS,
    ARCHETYPES,
    CLASSES,
    CLASS_COMBAT_PROFILES,
    OFFICIAL_RUNES,
    RUNE_PRESETS,
    convertCritStatToPanel,
    findRuneById: (id) => RUNE_BY_ID.get(id) || null,
    findClassById: (id) => CLASS_BY_ID.get(id) || CLASSES[0],
    findArchetypeById: (id) => ARCHETYPE_BY_ID.get(id) || ARCHETYPES[0],
    buildClassOptionsHtml,
  };
})();

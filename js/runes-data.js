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
    { key: 'acc2', label: '飾品 2（戒指 1）', shortLabel: '戒指 1', type: 'accessory', group: 'accessory' },
    { key: 'acc3', label: '飾品 3（戒指 2）', shortLabel: '戒指 2', type: 'accessory', group: 'accessory' },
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
    // ==================== S0 賽季（★6 傳說 / 獨特・完整收錄） ====================
    {"id":"s0_w_thousandswords","season":"S0","star":6,"name":"千把劍","krName":"천 자루 검","slot":"weapon","rarity":"legendary","tags":["劍職疊層"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"劍類職業達 40 等每職攻+4%（滿 6 層=+24% 攻，S0 泛用最強攻擊武器）"},
    {"id":"s0_w_forged","season":"S0","star":6,"name":"千錘百鍊","krName":"무수한 담금질","slot":"weapon","rarity":"legendary","tags":["強化"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"裝備強化+10 時攻擊力+12%，強化+15 時額外+8%（合計+20% 攻）"},
    {"id":"s0_w_marvel","season":"S0","star":6,"name":"驚異+","krName":"경이+","slot":"weapon","rarity":"legendary","tags":["冷卻"],"atk":8,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":1,"desc":"基本攻擊命中時全技能冷卻時間縮短 8%（高頻循環職業可沿用至 S1）"},
    {"id":"s0_w_soulreaper","season":"S0","star":6,"name":"靈魂收割者","krName":"영혼 수확자","slot":"weapon","rarity":"legendary","tags":["精神易傷"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"vulnDmg":10,"desc":"攻擊精神持續傷敵人時 10s 內目標受傷+10%，自身給傷+10%（最多 2 層=+20%）"},
    {"id":"s0_w_duel","season":"S0","star":6,"name":"決鬥+","krName":"결투+","slot":"weapon","rarity":"legendary","tags":["單體","缺陷"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"攻擊力+18%，多段命中傷害-6%"},
    {"id":"s0_w_blindrage","season":"S0","star":6,"name":"盲目憤怒","krName":"눈 먼 분노","slot":"weapon","rarity":"legendary","tags":["連擊疊層"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.8,"desc":"連擊命中時給傷+2%（最高 12 層=+24%，非連擊命中時解除）"},
    {"id":"s0_w_burst","season":"S0","star":6,"name":"爆裂","krName":"폭렬","slot":"weapon","rarity":"legendary","tags":["直傷"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.9,"desc":"觸發範圍爆炸直接傷害並提升給予傷害"},
    {"id":"s0_w_forgotten","season":"S0","star":6,"name":"遺忘時代","krName":"잊힌 시대","slot":"weapon","rarity":"legendary","tags":["深淵","高給傷"],"atk":0,"dmg":25,"critRate":0,"critDmg":0,"addDmg":0,"speed":-6,"uptime":1,"cdr":-6,"desc":"深淵地獄武器：對敵給予傷害+25%，全技能冷卻時間增加 6%"},
    {"id":"s0_w_thornvine","season":"S0","star":6,"name":"荊棘藤蔓","krName":"가시 덩굴","slot":"weapon","rarity":"legendary","tags":["高給傷"],"atk":0,"dmg":25,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"無發動條件常駐對敵給予傷害+25%，自身受到傷害+25%"},
    {"id":"s0_w_risingmist","season":"S0","star":6,"name":"湧起之霧","krName":"차오르는 안개","slot":"weapon","rarity":"legendary","tags":["無傷疊層"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"戰鬥中每 3 秒給傷+6%（最高 4 層=+24%，受擊時重置）"},
    {"id":"s0_w_ragingwind","season":"S0","star":6,"name":"狂風","krName":"몰아치는 바람","slot":"weapon","rarity":"legendary","tags":["普攻疊層"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"基本攻擊時 6 秒內攻擊力+4%（最高 6 層=+24% 攻）"},
    {"id":"s0_w_oldgladiator","season":"S0","star":6,"name":"古角鬥士","krName":"옛 검투사","slot":"weapon","rarity":"legendary","tags":["受擊疊層"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"受到敵人傷害時 6 秒內攻擊力+4%（最高 6 層=+24% 攻）"},
    {"id":"s0_w_fury","season":"S0","star":6,"name":"激怒+","krName":"격노+","slot":"weapon","rarity":"legendary","tags":["週期爆發"],"atk":36,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.35,"desc":"每 10 秒獲得 3 秒攻擊力+36% 爆發增益"},
    {"id":"s0_w_rupture","season":"S0","star":6,"name":"破裂","krName":"파열","slot":"weapon","rarity":"legendary","tags":["出血易傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.95,"vulnDmg":10,"procDmg":6,"desc":"暴擊命中時賦予持續傷害：出血，並使目標 6 秒內受到傷害+10%（CD 3 秒）"},
    {"id":"s0_w_fiercebattle","season":"S0","star":6,"name":"激戰+","krName":"격전+","slot":"weapon","rarity":"legendary","tags":["範圍"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"依周圍 5m 內敵人數量提升對敵給予傷害（最高+20%）"},
    {"id":"s0_w_gale","season":"S0","star":6,"name":"疾風+","krName":"질풍+","slot":"weapon","rarity":"legendary","tags":["直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"procDmg":10,"desc":"對同一目標每攻擊 3 次引發衝擊波對周圍敵人造成額外直傷（CD 1 秒）"},
    {"id":"s0_w_plague","season":"S0","star":6,"name":"瘟疫+","krName":"역병+","slot":"weapon","rarity":"legendary","tags":["中毒"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.85,"procDmg":8,"desc":"攻擊賦予 5 秒腐敗，持有目標死亡時對周圍擴散中毒持續傷害"},
    {"id":"s0_w_harshwinter","season":"S0","star":6,"name":"冷酷寒冬","krName":"냉혹한 겨울","slot":"weapon","rarity":"legendary","tags":["冰凍強擊"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.9,"procDmg":6,"desc":"強擊命中時賦予持續傷害：冰凍，並使目標 10 秒內移速-50%、攻擊力-10%"},
    {"id":"s0_w_livinglightning","season":"S0","star":6,"name":"躍動雷火","krName":"살아있는 번갯불","slot":"weapon","rarity":"legendary","tags":["感電強擊"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.9,"procDmg":8,"desc":"施放強擊技能後 6 秒內，基本攻擊附加持續傷害：感電（CD 10 秒）"},
    {"id":"s0_w_burningember","season":"S0","star":6,"name":"燃燒火種","krName":"타오르는 불씨","slot":"weapon","rarity":"legendary","tags":["灼燒連擊"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.9,"procDmg":8,"desc":"施放連擊技能後 6 秒內，基本攻擊對最多 4 名敵人附加持續傷害：灼燒"},
    {"id":"s0_w_harmony","season":"S0","star":6,"name":"調和","krName":"조화","slot":"weapon","rarity":"legendary","tags":["元素異常"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.9,"procDmg":7,"desc":"攻擊命中時 35% 機率賦予灼燒、冰凍或感電持續傷害（CD 10 秒）"},
    {"id":"s0_w_lightdark","season":"S0","star":6,"name":"明暗","krName":"명암","slot":"weapon","rarity":"legendary","tags":["神聖暗黑"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.9,"procDmg":7,"desc":"攻擊命中時 35% 機率賦予神聖或暗黑持續傷害（CD 10 秒）"},
    {"id":"s0_w_agony","season":"S0","star":6,"name":"苦惱","krName":"고뇌","slot":"weapon","rarity":"legendary","tags":["複合異常"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.9,"procDmg":7,"desc":"攻擊命中時 35% 機率賦予中毒、出血或精神持續傷害（CD 10 秒）"},
    {"id":"s0_w_magicseeker","season":"S0","star":6,"name":"魔法探求者","krName":"마법 탐구가","slot":"weapon","rarity":"legendary","tags":["深淵","輔助"],"atk":0,"dmg":21,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"深淵地獄武器：使用輔助/生存技能時 7s 給傷+7%（最高 3 層=+21%），該類技傷+5%"},
    {"id":"s0_w_twistedblade","season":"S0","star":6,"name":"扭曲之刃","krName":"뒤틀린 칼날","slot":"weapon","rarity":"legendary","tags":["深淵","暗黑"],"atk":0,"dmg":8,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"深淵地獄武器：施放技能後下一次普攻對周圍 3m 所有敵人賦予持續傷害：暗黑"},
    {"id":"s0_e_dazzling","season":"S0","star":6,"name":"絢爛","krName":"현란함","slot":"emblem","rarity":"legendary","tags":["T0常駐"],"atk":0,"dmg":0,"critRate":10,"critDmg":30,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐暴擊率+10%、暴擊傷害+30%（S0 唯一真神徽章，S1 未出遙遠之光前可續用）"},
    {"id":"s0_e_wise","season":"S0","star":6,"name":"睿智","krName":"지혜로움","slot":"emblem","rarity":"legendary","tags":["冷卻"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":1,"desc":"全技能冷卻時間縮短 18%，法系與高冷卻需求職業首選"},
    {"id":"s0_e_fierce","season":"S0","star":6,"name":"強烈+","krName":"강렬함+","slot":"emblem","rarity":"legendary","tags":["連擊轉強擊"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.65,"heavyDmg":18,"desc":"連擊命中時 5 秒內強擊傷害+18%（CD 10 秒）"},
    {"id":"s0_e_nimble","season":"S0","star":6,"name":"俐落+","krName":"날쌤+","slot":"emblem","rarity":"legendary","tags":["強擊轉連擊"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":4,"speed":10,"uptime":0.65,"multiDmg":18,"desc":"強擊命中時 5 秒內連擊傷害+18%（CD 10 秒）"},
    {"id":"s0_e_ruthless","season":"S0","star":6,"name":"冷酷","krName":"냉혹함","slot":"emblem","rarity":"legendary","tags":["保底暴擊"],"atk":0,"dmg":0,"critRate":14,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"每次攻擊未暴擊時暴擊率+12%（暴擊命中後重置）"},
    {"id":"s0_e_berserk","season":"S0","star":6,"name":"狂暴+","krName":"광폭함+","slot":"emblem","rarity":"legendary","tags":["破防無防備"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.65,"desc":"對敵破防傷害+30%，無防備傷害+18%"},
    {"id":"s0_e_steadfast","season":"S0","star":6,"name":"堅固+","krName":"굳건함+","slot":"emblem","rarity":"legendary","tags":["長線疊層"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"戰鬥中每 15 秒攻擊力與防禦力+1%（最高 10 層=+10% 攻防）"},
    {"id":"s0_e_goddesspower","season":"S0","star":6,"name":"女神之權能","krName":"여신의 권능","slot":"emblem","rarity":"legendary","tags":["深淵","支援"],"atk":13,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"深淵地獄徽章：恢復隊友生命時，目標與自身 12 秒內攻擊力+13%（CD 9 秒）"},
    {"id":"s0_e_goddessgrace","season":"S0","star":6,"name":"女神之加護","krName":"여신의 가호","slot":"emblem","rarity":"legendary","tags":["深淵","爆發"],"atk":0,"dmg":25,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.7,"desc":"深淵地獄徽章：戰鬥開始及施放絕招時，30 秒內對敵給予傷害+25%"},
    {"id":"s0_a_berserkmask","season":"S0","star":6,"name":"狂戰士面甲","krName":"광전사의 가면","slot":"armor","rarity":"unique","tags":["獨特神裝"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":15,"uptime":1,"desc":"S0 獨特防具：傷害、移速、攻速與技能準備/使用速度+15%（S1 大劍等仍可跨季沿用）"},
    {"id":"s0_a_plainswanderer","season":"S0","star":6,"name":"平原流浪者","krName":"평원 방랑자","slot":"armor","rarity":"legendary","tags":["深淵","位移"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.95,"desc":"深淵地獄防具：使用移動技能時 10 秒內給予傷害+12%、移動速度+30%"},
    {"id":"s0_a_crystal","season":"S0","star":6,"name":"共鳴水晶","krName":"공명하는 수정","slot":"armor","rarity":"legendary","tags":["團本"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"格里斯貝恩團本防具：週期疊加 2%~24% 給傷"},
    {"id":"s0_a_burningheart","season":"S0","star":6,"name":"燃燒之心","krName":"타오르는 심장","slot":"armor","rarity":"legendary","tags":["團本"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.95,"desc":"格里斯貝恩團本防具：最終傷害+12% 並附加火球追加傷害"},
    {"id":"s0_a_giantarm","season":"S0","star":6,"name":"巨人之臂","krName":"거인의 팔","slot":"armor","rarity":"legendary","tags":["團本"],"atk":10,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"格里斯貝恩團本防具：賦予敵人受傷+10% 並增加攻擊力"},
    {"id":"s0_a_spire","season":"S0","star":6,"name":"銀色尖塔","krName":"은빛 첨탑","slot":"armor","rarity":"legendary","tags":["深淵","支援"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"深淵地獄防具：恢復隊友生命時 15s 給傷+5%（最高 3 層=+15%）"},
    {"id":"s0_a_wanderingknight","season":"S0","star":6,"name":"流浪騎士","krName":"방랑 기사","slot":"armor","rarity":"legendary","tags":["深淵","嘲諷"],"atk":8,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"深淵地獄防具：嘲諷敵人時生成 5% 生命護盾並賦予精神與出血持續傷害"},
    {"id":"s0_a_unstable0","season":"S0","star":6,"name":"不穩之力 (S0)","krName":"불안정한 힘(S0)","slot":"armor","rarity":"legendary","tags":["爆發"],"atk":0,"dmg":30,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.7,"desc":"使用強化消耗品時 20 秒內對敵傷害+30%"},
    {"id":"s0_a_silentwind","season":"S0","star":6,"name":"寂靜之風","krName":"고요한 바람","slot":"armor","rarity":"legendary","tags":["弓系專屬"],"atk":0,"dmg":13,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"弓手系專屬：周圍 3m 內無敵人時，對敵給予傷害+13%"},
    {"id":"s0_a_gambler","season":"S0","star":6,"name":"冷酷勝負師","krName":"냉혹한 승부사","slot":"armor","rarity":"legendary","tags":["異常"],"atk":0,"dmg":10,"critRate":8,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"對持有中毒／出血狀態的敵人提升暴擊與傷害"},
    {"id":"s0_a_manatorrent","season":"S0","star":6,"name":"魔力激流","krName":"마나 격류","slot":"armor","rarity":"legendary","tags":["T1疊層"],"atk":14,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"每次施放技能 5 秒內攻擊力+3.5%（最高 4 層=+14% 攻，S0 泛用 T1 防具）"},
    {"id":"s0_a_rockgiant","season":"S0","star":6,"name":"岩石巨人","krName":"바위 거인","slot":"armor","rarity":"legendary","tags":["T1強擊"],"atk":14,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"強擊命中疊加攻+3%（滿 3 層消耗並於 5 秒內攻擊力+20%）"},
    {"id":"s0_a_sneakstrike","season":"S0","star":6,"name":"陰險一擊","krName":"비열한 일격","slot":"armor","rarity":"legendary","tags":["反擊"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.55,"desc":"反擊（Counter）攻擊命中時，4 秒內攻擊力+24%"},
    {"id":"s0_a_torch","season":"S0","star":6,"name":"火炬","krName":"횃불","slot":"armor","rarity":"legendary","tags":["灼燒暴擊"],"atk":0,"dmg":0,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"攻擊持有持續傷害：灼燒的敵人時，5 秒內暴擊率+10%（CD 3 秒，野火前身）"},
    {"id":"s0_a_icebreaker","season":"S0","star":6,"name":"碎冰","krName":"쇄빙","slot":"armor","rarity":"legendary","tags":["冰凍追擊"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"pursuitRate":10,"desc":"攻擊持有持續傷害：冰凍的敵人時，5 秒內追加打擊率+10%（CD 3 秒，雪山前身）"},
    {"id":"s0_a_enlightenment","season":"S0","star":6,"name":"覺悟","krName":"깨달음","slot":"armor","rarity":"legendary","tags":["常駐"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"職業等級達 40 以上攻+6%，達 65 以上額外+4%（常駐+10% 攻）"},
    {"id":"s0_a_redpact","season":"S0","star":6,"name":"赤紅盟約","krName":"붉은 맹약","slot":"armor","rarity":"legendary","tags":["陣地"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.65,"desc":"攻擊命中於腳下生成 10 秒魔力符文陣，站立其上攻擊力+18%（CD 15 秒）"},
    {"id":"s0_a_blackoath","season":"S0","star":6,"name":"漆黑誓約","krName":"검은 서약","slot":"armor","rarity":"legendary","tags":["減傷陣地"],"atk":0,"dmg":4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.65,"desc":"攻擊命中於腳下生成 10 秒保護符文陣，站立其上受到傷害-18%（CD 15 秒）"},
    {"id":"s0_a_downpour","season":"S0","star":6,"name":"傾盆大雨","krName":"거센 소나기","slot":"armor","rarity":"legendary","tags":["絕招爆發"],"atk":0,"dmg":30,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.4,"desc":"施放絕招時，15 秒內對敵給予傷害+30%"},
    {"id":"s0_a_sacredtraining","season":"S0","star":6,"name":"神聖修養","krName":"신성한 수양","slot":"armor","rarity":"legendary","tags":["治癒系專屬"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"治癒師系專屬：施放輔助技能時 10s 攻擊力與回復力+4%（最高 3 層=+12%）"},
    {"id":"s0_a_thrillingmotif","season":"S0","star":6,"name":"戰慄樂想","krName":"전율하는 악상","slot":"armor","rarity":"legendary","tags":["吟遊系專屬"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"吟遊詩人系專屬：組隊遊玩時常駐攻擊力+12%"},
    {"id":"s0_a_condensedmana","season":"S0","star":6,"name":"凝縮魔力","krName":"응축된 마력","slot":"armor","rarity":"legendary","tags":["法師系專屬"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"魔法師系專屬：持有資源低於 50% 時，對敵給予傷害+15%"},
    {"id":"s0_a_bladebastion","season":"S0","star":6,"name":"刀刃堡壘","krName":"칼날 보루","slot":"armor","rarity":"legendary","tags":["戰士系專屬"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"戰士系專屬：強擊命中時附加該技能威力 20% 的持續傷害：出血"},
    {"id":"s0_a_loomingshadow","season":"S0","star":6,"name":"襲來暗影","krName":"엄습하는 그림자","slot":"armor","rarity":"legendary","tags":["深淵","連擊"],"atk":0,"dmg":9,"critRate":0,"critDmg":0,"addDmg":5,"speed":0,"uptime":0.95,"procDmg":5,"desc":"深淵地獄防具：連擊命中賦予暗黑持續傷，10s 給傷+3%（最高 3 層=+9%）"},
    {"id":"s0_a_permafrost","season":"S0","star":6,"name":"永久凍土","krName":"영구 동토","slot":"armor","rarity":"legendary","tags":["深淵","寒氣"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":1,"procDmg":8,"desc":"深淵地獄防具：戰鬥中每秒對周圍 4m 內敵人賦予持續傷害：寒氣"},
    {"id":"s0_a_barrenland","season":"S0","star":6,"name":"乾涸之地","krName":"메마른 땅","slot":"armor","rarity":"legendary","tags":["深淵","追擊"],"atk":0,"dmg":9,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.75,"pursuitRate":6,"desc":"深淵地獄防具：資源低於 50% 時對敵給傷+9%、追加打擊率+6%"},
    {"id":"s0_a_fiercewill","season":"S0","star":6,"name":"兇暴意志","krName":"흉포한 의지","slot":"armor","rarity":"legendary","tags":["深淵","絕招"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.8,"desc":"深淵地獄防具：受擊時 35% 機率獲得絕招計量 9（CD 3 秒）"},
    {"id":"s0_a_stormcloud","season":"S0","star":6,"name":"暴風雲","krName":"폭풍 구름","slot":"armor","rarity":"legendary","tags":["深淵","落雷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"procDmg":10,"desc":"深淵地獄防具：戰鬥中每 15 秒對周圍 8m 最多 6 名敵人降下落雷範圍直傷"},
    {"id":"s0_a_mercenaryking","season":"S0","star":6,"name":"傭兵王","krName":"용병 왕","slot":"armor","rarity":"legendary","tags":["深淵","群戰"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.8,"desc":"深淵地獄防具：依周圍 5m 敵人數提升給傷（最高+12%）並減傷（最高-6%）"},
    {"id":"s0_a_stable","season":"S0","star":6,"name":"穩定+","krName":"안정+","slot":"armor","rarity":"legendary","tags":["常駐"],"atk":11,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"生命值 75% 以上時，攻擊力+11%（黃金原野前身）"},
    {"id":"s0_a_snipe","season":"S0","star":6,"name":"狙擊+","krName":"저격+","slot":"armor","rarity":"legendary","tags":["站樁"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"3 秒內未移動時，攻擊力+15%（沉默之山前身）"},
    {"id":"s0_a_initial","season":"S0","star":6,"name":"初期+","krName":"초기+","slot":"armor","rarity":"legendary","tags":["開場"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.5,"desc":"戰鬥開始時 30 秒內對敵給予傷害+20%"},
    {"id":"s0_a_supernatural","season":"S0","star":6,"name":"超自然+","krName":"초자연+","slot":"armor","rarity":"legendary","tags":["讀條加速"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.85,"castSpd":20,"desc":"施技或普攻時 55% 機率於 5 秒內提升詠唱與蓄力速度+25%"},
    {"id":"s0_a_stormplus","season":"S0","star":6,"name":"暴風+","krName":"폭풍+","slot":"armor","rarity":"legendary","tags":["無防備加速"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":16,"uptime":0.55,"castSpd":20,"desc":"無防備攻擊命中時，5 秒內技能使用速度與攻擊速度+40%"},
    {"id":"s0_a_vampiric","season":"S0","star":6,"name":"吸血+","krName":"흡혈+","slot":"armor","rarity":"legendary","tags":["出血加攻"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"攻擊持有持續傷害：出血的敵人時，8 秒內攻擊力+15%（CD 12 秒，切割+前身）"},
    {"id":"s0_a_erosion0","season":"S0","star":6,"name":"侵蝕+","krName":"침식+","slot":"armor","rarity":"legendary","tags":["暗黑直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.85,"procDmg":8,"desc":"攻擊暗黑持續傷敵人時，依自身賦予弱化數造成額外追加直傷（CD 5 秒）"},
    {"id":"s0_a_frozenplus","season":"S0","star":6,"name":"凍結+","krName":"얼어붙음+","slot":"armor","rarity":"legendary","tags":["冰凍直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊冰凍持續傷敵人時，5 秒後觸發額外追加直傷（CD 5 秒）"},
    {"id":"s0_a_agonyplus","season":"S0","star":6,"name":"劇痛+","krName":"격통+","slot":"armor","rarity":"legendary","tags":["精神擴散"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊精神持續傷敵人時，對周圍 6m 敵人擴散精神持續傷害（CD 5 秒）"},
    {"id":"s0_a_weakenplus","season":"S0","star":6,"name":"衰弱+","krName":"쇠약+","slot":"armor","rarity":"legendary","tags":["中毒直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊中毒持續傷敵人時，造成額外追加直傷（CD 5 秒）"},
    {"id":"s0_a_offeringplus","season":"S0","star":6,"name":"祭品+","krName":"제물+","slot":"armor","rarity":"legendary","tags":["神聖回復"],"atk":0,"dmg":4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"攻擊神聖持續傷敵人時恢復自身生命值（CD 5 秒）"},
    {"id":"s0_a_protectionplus","season":"S0","star":6,"name":"防護+","krName":"방호+","slot":"armor","rarity":"legendary","tags":["減傷"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"受到的持續傷害減少 20%"},
    {"id":"s0_a_lifeplus","season":"S0","star":6,"name":"生命+","krName":"생명+","slot":"armor","rarity":"legendary","tags":["生存"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"受擊時疊加防禦力與持續生命恢復（最高 10 層）"},
    {"id":"s0_a_citadelplus","season":"S0","star":6,"name":"城砦+","krName":"성채+","slot":"armor","rarity":"legendary","tags":["減傷"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"生命值 75% 以上時，受到敵人傷害減少 10%"},
    {"id":"s0_a_brawlplus","season":"S0","star":6,"name":"亂鬥+","krName":"난투+","slot":"armor","rarity":"legendary","tags":["群戰減傷"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"周圍 5m 敵人越多，受到敵人傷害最多減少 15%"},
    {"id":"s0_a_elementalist","season":"S0","star":6,"name":"元素術士","krName":"원소술사","slot":"armor","rarity":"legendary","tags":["元素疊層"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"攻擊灼燒／冰凍／感電敵人時各於 9 秒內攻擊力+4%（三系最高+12% 攻）"},
    {"id":"s0_a_polarnight","season":"S0","star":6,"name":"極夜","krName":"극야","slot":"armor","rarity":"legendary","tags":["光暗聯動"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊持有神聖持續傷的敵人時，額外附加持續傷害：暗黑（CD 3 秒）"},
    {"id":"s0_a_survivalinstinct","season":"S0","star":6,"name":"生存本能","krName":"생존 본능","slot":"armor","rarity":"legendary","tags":["保命"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"遭到敵人破防（Break）時，6 秒內受到傷害減少 30%"},
    {"id":"s0_a_endlessvitality","season":"S0","star":6,"name":"無盡活力","krName":"끝없는 활력","slot":"armor","rarity":"legendary","tags":["追擊回血"],"atk":0,"dmg":4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"追加打擊命中時恢復自身 1.3% 生命值（CD 0.5 秒）"},
    {"id":"s0_a_reaction","season":"S0","star":6,"name":"反作用","krName":"반작용","slot":"armor","rarity":"legendary","tags":["反傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":5,"speed":0,"uptime":0.8,"procDmg":5,"desc":"受擊時 50% 機率對周圍 4m 釋放衝擊波直傷（CD 0.5 秒）"},
    {"id":"s0_a_blackflame","season":"S0","star":6,"name":"漆黑烈焰","krName":"검은 불길","slot":"armor","rarity":"legendary","tags":["反擊異常"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.75,"procDmg":7,"desc":"交錯攻擊附加範圍灼燒，反擊命中附加高額精神持續傷害"},
    {"id":"s0_a_winstreak","season":"S0","star":6,"name":"連勝","krName":"연승","slot":"armor","rarity":"legendary","tags":["終結出血"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.7,"procDmg":7,"desc":"終結攻擊命中後下一次攻擊對周圍 3m 附加 30% 傷害量之出血持續傷"},
    {"id":"s0_a_overcharge0","season":"S0","star":6,"name":"過充能","krName":"과충전","slot":"armor","rarity":"legendary","tags":["絕招感電"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.65,"procDmg":8,"desc":"施放絕招時 10 秒內每秒對周圍敵人賦予持續傷害：感電"},
    {"id":"s0_a_poisonmist0","season":"S0","star":6,"name":"毒霧","krName":"독 안개","slot":"armor","rarity":"legendary","tags":["中毒領域"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.95,"procDmg":7,"desc":"攻擊命中於目標處生成 4 秒毒霧，每秒對 3m 內敵人造成中毒持續傷害"},
    {"id":"s0_a_frozenflame","season":"S0","star":6,"name":"冰凍之焰","krName":"얼어붙은 불꽃","slot":"armor","rarity":"legendary","tags":["部位雙效"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.9,"procDmg":8,"desc":"刻印於上衣時普攻機率賦予灼燒；刻印於下裝時技能機率賦予冰凍"},

    // ==================== S1 賽季（★8 傳說 / 神話・台版實機截圖 100% 對齊） ====================
    {"id":"s1_w_infinity","season":"S1","star":8,"name":"無限","krName":"무한","slot":"weapon","rarity":"mythic","tags":["神話","冷卻"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":22,"uptime":0.95,"desc":"神話武器：普攻減少全技能冷卻 9%、攻擊力+20%、施技 5 秒攻速+12%（格鬥/盜賊/修道士畢業）"},
    {"id":"s1_w_waters","season":"S1","star":8,"name":"萬道水流","krName":"만 갈래 물길","slot":"weapon","rarity":"mythic","tags":["神話","高攻"],"atk":35,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"神話武器：攻+15%＋每達成職業 50 級額外+1%（最高 20 層=常駐+35% 攻）"},
    {"id":"s1_w_whitecrow","season":"S1","star":8,"name":"白烏鴉","krName":"흰 까마귀","slot":"weapon","rarity":"mythic","tags":["神話","全速"],"atk":7,"dmg":7,"critRate":0,"critDmg":0,"addDmg":0,"speed":16,"uptime":1,"desc":"神話武器：全速度與冷卻恢復+10%、+10 給傷+7%、+15 攻+7%"},
    {"id":"s1_w_echoingwrath","season":"S1","star":8,"name":"迴盪震怒","krName":"메아리치는 진노","slot":"weapon","rarity":"mythic","tags":["神話","直傷"],"atk":11,"dmg":12,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.95,"desc":"神話武器：連擊冰凍直傷＋強擊灼燒直傷＋滿強常駐攻擊力+11%"},
    {"id":"s1_w_flame","season":"S1","star":8,"name":"烈焰","krName":"불길","slot":"weapon","rarity":"legendary","tags":["灼燒暴擊"],"atk":0,"dmg":8,"critRate":18,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐暴擊率+18%，攻擊命中賦予持續傷害：灼燒（CD 10 秒，搭防具「野火」常駐觸發）"},
    {"id":"s1_w_crystal","season":"S1","star":8,"name":"結晶","krName":"결정","slot":"weapon","rarity":"legendary","tags":["冰凍追擊"],"atk":0,"dmg":8,"critRate":0,"critDmg":0,"addDmg":18,"speed":0,"uptime":0.95,"desc":"常駐追加打擊機率+18%，攻擊命中賦予持續傷害：冰凍（CD 10 秒，搭防具「雪山」聯動極強）"},
    {"id":"s1_w_thunder","season":"S1","star":8,"name":"雷響","krName":"뇌명","slot":"weapon","rarity":"legendary","tags":["感電強擊"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.95,"desc":"常駐強擊傷害+20%，攻擊命中賦予持續傷害：感電（CD 10 秒）"},
    {"id":"s1_w_viper","season":"S1","star":8,"name":"毒蛇+","krName":"독사+","slot":"weapon","rarity":"legendary","tags":["中毒連擊"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.95,"desc":"常駐連擊傷害+20%，攻擊命中賦予持續傷害：中毒（CD 10 秒）"},
    {"id":"s1_w_fear","season":"S1","star":8,"name":"恐怖","krName":"공포","slot":"weapon","rarity":"legendary","tags":["暗黑暴傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":18,"addDmg":6,"speed":0,"uptime":0.95,"procDmg":6,"desc":"常駐暴擊傷害+18%，攻擊命中賦予持續傷害：暗黑（CD 10 秒）"},
    {"id":"s1_w_executor","season":"S1","star":8,"name":"執行者","krName":"집행자","slot":"weapon","rarity":"legendary","tags":["神聖治癒"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.95,"procDmg":6,"desc":"治癒量+20%、對敵給予傷害+10%，攻擊命中賦予持續傷害：神聖（CD 10 秒）"},
    {"id":"s1_w_beast","season":"S1","star":8,"name":"野獸+","krName":"야수+","slot":"weapon","rarity":"legendary","tags":["創傷給傷"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.95,"procDmg":6,"desc":"常駐對敵給予傷害+20%，攻擊命中時造成持續傷害：創傷／出血（CD 10 秒，可常駐觸發防具「切割+」）"},
    {"id":"s1_w_night","season":"S1","star":8,"name":"夜晚+","krName":"밤+","slot":"weapon","rarity":"legendary","tags":["精神加攻"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.95,"procDmg":6,"desc":"常駐攻擊力+20%，攻擊命中時造成持續傷害：精神（CD 10 秒，可跨職觸發防具「幻影+」破甲易傷）"},
    {"id":"s1_w_gladiator","season":"S1","star":8,"name":"角鬥士+","krName":"투사+","slot":"weapon","rarity":"legendary","tags":["缺陷","高給傷"],"atk":0,"dmg":33,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐對敵給予傷害+33%（缺陷：多段攻擊傷害-10%，搭配神話「永恆」消除副作用極強）"},
    {"id":"s1_w_hermit","season":"S1","star":8,"name":"隱士+","krName":"은둔자+","slot":"weapon","rarity":"legendary","tags":["缺陷","高攻"],"atk":33,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":-9,"uptime":0.95,"cdr":-9,"desc":"常駐攻擊力+33%（缺陷：冷卻恢復速度-9%，搭神話防具「永恆」消除副作用極強）"},
    {"id":"s1_w_oblivion","season":"S1","star":8,"name":"遺忘+","krName":"망각+","slot":"weapon","rarity":"legendary","tags":["冷卻"],"atk":19,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":16,"uptime":0.95,"desc":"常駐攻擊力+19%，基本攻擊命中時全技能冷卻時間縮短 9%（「無限」前的最佳選擇）"},
    {"id":"s1_w_frostwind","season":"S1","star":8,"name":"霜風+","krName":"서리바람+","slot":"weapon","rarity":"legendary","tags":["施法蓄力"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":20,"uptime":1,"desc":"常駐攻擊力+20%、詠唱與蓄力速度+25%（法師系／長弓／大劍／聖矛祭司首選）"},
    {"id":"s1_w_ancientmage","season":"S1","star":8,"name":"古代魔法師","krName":"옛 마법사","slot":"weapon","rarity":"legendary","tags":["缺陷","極速冷卻"],"atk":0,"dmg":-10,"critRate":0,"critDmg":0,"addDmg":0,"speed":29,"uptime":1,"cdr":29,"desc":"冷卻時間恢復速度+29%（缺陷：對敵給予傷害-10%，搭「永恆」可消除減傷缺陷）"},
    {"id":"s1_w_ripplingblade","season":"S1","star":8,"name":"波動之刃","krName":"물결치는 날","slot":"weapon","rarity":"legendary","tags":["普攻直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":15,"speed":10,"uptime":0.95,"procDmg":15,"castSpd":10,"desc":"施放技能後下一次基本攻擊附加高係數劍氣直傷，並使下一次普攻速度+10%"},
    {"id":"s1_w_destroyer","season":"S1","star":8,"name":"破壞者+","krName":"파괴자+","slot":"weapon","rarity":"legendary","tags":["無防備"],"atk":18,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"常駐攻擊力+18%，對無防備（破防倒地）目標傷害+48%"},
    {"id":"s1_w_sworddance","season":"S1","star":8,"name":"劍舞+","krName":"검무+","slot":"weapon","rarity":"legendary","tags":["累積"],"atk":20,"dmg":0,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"累積：攻擊命中 10s 攻+2%、暴率+1%（滿 10 層=攻+20%、暴率+10%，泛用首選）"},
    {"id":"s1_w_countlesstraces","season":"S1","star":8,"name":"無數軌跡","krName":"무수한 궤적","slot":"weapon","rarity":"legendary","tags":["普攻追擊"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":14,"uptime":0.95,"basicPursuitRate":30,"castSpd":24,"desc":"常駐攻擊力+10%、基本攻擊速度+30%、基本攻擊追加打擊率+30%（雙刀/盜賊普攻流）"},
    {"id":"s1_w_lastmercy","season":"S1","star":8,"name":"最後慈悲","krName":"마지막 자비","slot":"weapon","rarity":"legendary","tags":["斬殺高攻"],"atk":30,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐攻+20%，攻擊生命 50% 以下敵人時 10s 額外攻+20%（全程平均+30% 攻）"},
    {"id":"s1_w_endlesscycle","season":"S1","star":8,"name":"無盡循環","krName":"끝없는 순환","slot":"weapon","rarity":"legendary","tags":["積累","攻補雙修"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.85,"procDmg":12,"desc":"積累：恢復隊友 20 次展開 9m 暗黑傷害陣；攻擊敵人 20 次展開 9m 群體治療陣"},
    {"id":"s1_w_demise","season":"S1","star":8,"name":"終焉+","krName":"종언+","slot":"weapon","rarity":"legendary","tags":["高攻疊層"],"atk":28,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐攻擊力+24%；累積：交戰敵人陣亡時 20s 攻+2%（最高 10 層，清怪深淵極強）"},
    {"id":"s1_w_hero","season":"S1","star":8,"name":"英雄","krName":"영웅","slot":"weapon","rarity":"legendary","tags":["全乘區"],"atk":4.3,"dmg":4.3,"critRate":0,"critDmg":4.3,"addDmg":4.3,"speed":0,"uptime":1,"skillDmg":4.3,"heavyDmg":4.3,"multiDmg":4.3,"desc":"攻擊力、連擊、強擊、連段、技能、暴擊傷害與多段傷害全面各+4.3%（多乘區複合增幅）"},
    {"id":"s1_w_tyrant","season":"S1","star":8,"name":"暴君","krName":"폭군","slot":"weapon","rarity":"legendary","tags":["缺陷","高上限"],"atk":0,"dmg":8,"critRate":0,"critDmg":35,"addDmg":0,"speed":0,"uptime":0.95,"desc":"每秒疊加暴擊傷害最高+35%（缺陷：暴擊時失去層數，搭神話「永恆」常駐鎖滿上限）"},
    {"id":"s1_w_celestial","season":"S1","star":8,"name":"天體排列","krName":"천체 정렬","slot":"weapon","rarity":"legendary","tags":["累積"],"atk":18,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"累積：開戰即獲 3 層，隨戰鬥時間疊滿 6 層達攻+18%、給傷+18% 並觸發追加攻擊"},
    {"id":"s1_w_goldenemblem","season":"S1","star":8,"name":"金色紋章","krName":"금빛 문장","slot":"weapon","rarity":"legendary","tags":["暴擊疊層"],"atk":18,"dmg":8,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"S1 後期新增傳說武器：穩定提供攻擊力、給予傷害與暴擊增益（與劍舞+並列高採用泛用武器）"},
    {"id":"s1_e_distantlight","season":"S1","star":8,"name":"遙遠之光","krName":"아득한 빛","slot":"emblem","rarity":"legendary","tags":["覺醒","T0畢業"],"atk":0,"dmg":5,"critRate":11,"critDmg":25,"addDmg":0,"speed":0,"uptime":1,"desc":"S1 全職 T0 畢業徽章：覺醒 20s 暴率+20%、暴傷+50%（CD 90s）；常駐暴率+5%、暴傷+10%、給傷+5%"},
    {"id":"s1_e_mountainlord","season":"S1","star":8,"name":"山脈君主","krName":"산맥 군주","slot":"emblem","rarity":"legendary","tags":["覺醒","強擊"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":8,"speed":8,"uptime":1,"desc":"覺醒 20s 強擊傷害+60% 並每 3s 附加額外直傷（CD 90s）；常駐強擊傷+8%、技能速度+8%"},
    {"id":"s1_e_archmage","season":"S1","star":8,"name":"大魔法師","krName":"대마법사","slot":"emblem","rarity":"legendary","tags":["覺醒","施法"],"atk":14,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":20,"uptime":1,"desc":"覺醒 20s 攻+45%、施法速度+25%（CD 90s）；常駐技能/詠唱蓄力速度+14%、蓄力技傷+14%"},
    {"id":"s1_e_crackedearth","season":"S1","star":8,"name":"龜裂之地","krName":"갈라진 땅","slot":"emblem","rarity":"legendary","tags":["覺醒","追擊"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":18,"speed":0,"uptime":1,"desc":"覺醒長達 35s 追加打擊率+30% 且追擊後附帶 18% 先行傷害追擊；常駐追加打擊率+12%"},
    {"id":"s1_e_shatteredsky","season":"S1","star":8,"name":"破碎天空","krName":"부서진 하늘","slot":"emblem","rarity":"legendary","tags":["覺醒","連擊"],"atk":0,"dmg":15,"critRate":10,"critDmg":18,"addDmg":0,"speed":0,"uptime":1,"desc":"覺醒 20s 連擊傷害+60% 並每 0.5s 觸發追加直傷（CD 90s）；常駐連擊傷+8%、冷卻恢復+8%"},
    {"id":"s1_e_guidinglight","season":"S1","star":8,"name":"引導之光","krName":"인도하는 빛","slot":"emblem","rarity":"legendary","tags":["支援"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"施放絕招賦予 15m 隊友 15s 攻+8%；恢復隊友時自身 15s 攻擊力+20%（治癒/祭司支援向）"},
    {"id":"s1_e_predator","season":"S1","star":8,"name":"無慈悲的捕食者","krName":"무자비한 포식자","slot":"emblem","rarity":"legendary","tags":["覺醒","重置CD"],"atk":0,"dmg":21,"critRate":0,"critDmg":0,"addDmg":0,"speed":12,"uptime":1,"awakenDur":20,"awakenBonus":{"skillDmg":55,"cdr":25},"desc":"無防備攻擊時覺醒 20s 技能傷害+55% 並重置全技能冷卻（CD 90s）；常駐給予傷害+21%"},
    {"id":"s1_e_purepower","season":"S1","star":8,"name":"純粹之力","krName":"순수한 힘","slot":"emblem","rarity":"legendary","tags":["絕招爆發"],"atk":0,"dmg":27,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.65,"cdr":10,"desc":"施放絕招時 30 秒內對敵給予傷害+27%，常駐絕招計量獲得量+20%"},
    {"id":"s1_e_scatteringblade","season":"S1","star":8,"name":"飛散之劍","krName":"흩날리는 검","slot":"emblem","rarity":"legendary","tags":["覺醒","普攻追擊"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":14,"uptime":1,"basicPursuitRate":24,"castSpd":20,"awakenDur":35,"awakenBonus":{"atk":35,"castSpd":16},"desc":"覺醒 35s 攻+35%、普攻速+20%、普攻追擊+20%；常駐普攻速度+24%、普攻追擊率+24%"},
    {"id":"s1_e_moltenearth","season":"S1","star":8,"name":"熔融大地","krName":"녹아내린 대지","slot":"emblem","rarity":"legendary","tags":["覺醒","直傷"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":1,"procDmg":10,"awakenDur":20,"awakenBonus":{"dmg":20,"procDmg":22},"desc":"S1 新增覺醒徽章：攻擊機率覺醒觸發高頻熔岩範圍直傷與增傷（直傷流特化）"},
    {"id":"s1_a_eternity","season":"S1","star":8,"name":"永恆","krName":"영원","slot":"armor","rarity":"mythic","tags":["神話","永恆","消缺陷"],"atk":10,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"神話防具：移除所有「缺陷」負面效果，並提升攻擊力與技能/普攻傷害（缺陷套核心）"},
    {"id":"s1_a_darkhalo","season":"S1","star":8,"name":"染黑光環","krName":"검게 물든 후광","slot":"armor","rarity":"mythic","tags":["神話","高給傷"],"atk":0,"dmg":27,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"神話防具：常駐給傷+15%（+10/+15 共+27%），受傷+15%（喝水/補血 15 秒內無效）"},
    {"id":"s1_a_shadowcorridor","season":"S1","star":8,"name":"暗影交織迴廊","krName":"그림자로 엮은 회랑","slot":"armor","rarity":"mythic","tags":["神話","直傷"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":16,"speed":0,"uptime":1,"desc":"神話防具：戰鬥中每 2/3/4 秒（+15 增 5 秒）發射魔力鎖鏈直傷並可觸發連擊"},
    {"id":"s1_a_closedfate","season":"S1","star":8,"name":"封閉命運","krName":"닫힌 운명","slot":"armor","rarity":"mythic","tags":["神話","破甲"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"desc":"神話防具：每 5 秒生成 1/2/4 重結界直傷並賦予防具破壞（敵受傷+10%，不疊加）"},
    {"id":"s1_a_worldmalice","season":"S1","star":8,"name":"吞噬世界惡意","krName":"세상을 삼키는 악의","slot":"armor","rarity":"mythic","tags":["神話","無防備"],"atk":0,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"神話防具：對元素持續傷敵人給傷+16%（滿強+22%）＋無防備傷害+16%"},
    {"id":"s1_a_shatterlight","season":"S1","star":8,"name":"碎裂之光","krName":"바스러지는 빛","slot":"armor","rarity":"mythic","tags":["神話","高攻"],"atk":27.5,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"神話防具：每次施技 8 秒攻+5.5%（最高 5 層=+27.5% 攻，+15 時 50% 機率雙重疊層）"},
    {"id":"s1_a_namelesschaos","season":"S1","star":8,"name":"無名混沌","krName":"이름 없는 혼돈","slot":"armor","rarity":"mythic","tags":["神話","高攻"],"atk":25,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"神話防具：每 5 秒攻擊力隨機+10%~30%（+15 上限升至 40%，均約+25% 攻）"},
    {"id":"s1_a_pouringstar","season":"S1","star":8,"name":"傾瀉之星","krName":"쏟아지는 별","slot":"armor","rarity":"mythic","tags":["神話","無需強化"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":16,"speed":0,"uptime":1,"procDmg":16,"desc":"神話防具：每 15s 降下星光閃擊直傷；施放絕招時對周圍 15m 全體敵人降下星光轟擊"},
    {"id":"s1_a_paleflash","season":"S1","star":8,"name":"蒼白閃光","krName":"창백한 섬광","slot":"armor","rarity":"legendary","tags":["團本","T0"],"raidExclusiveGroup":"s1_tabartas","atk":0,"dmg":0,"critRate":21,"critDmg":32,"addDmg":0,"speed":0,"uptime":0.95,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：充能滿觸發 15s 暴擊率+20~22%、暴傷+32%"},
    {"id":"s1_a_flickerflame","season":"S1","star":8,"name":"搖曳火焰","krName":"일렁이는 불꽃","slot":"armor","rarity":"legendary","tags":["團本","T0"],"raidExclusiveGroup":"s1_tabartas","atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":28,"speed":0,"uptime":0.95,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：充能滿觸發追加打擊+20~22%＋前一擊 30% 追加攻擊"},
    {"id":"s1_a_meteor","season":"S1","star":8,"name":"流星","krName":"유성","slot":"armor","rarity":"legendary","tags":["團本","直傷"],"raidExclusiveGroup":"s1_tabartas","atk":0,"dmg":8,"critRate":0,"critDmg":0,"addDmg":16,"speed":0,"uptime":0.9,"procDmg":16,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：充能滿召喚流星墜落造成高倍率範圍直傷"},
    {"id":"s1_a_supernova","season":"S1","star":8,"name":"超新星","krName":"초신성","slot":"armor","rarity":"legendary","tags":["團本","爆發"],"raidExclusiveGroup":"s1_tabartas","atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.9,"procDmg":12,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：充能滿引爆超新星範圍傷害並賦予高額攻擊力增益"},
    {"id":"s1_a_resoundingthunder","season":"S1","star":8,"name":"迴響雷鳴","krName":"울려퍼지는 천둥","slot":"armor","rarity":"legendary","tags":["團本","連鎖"],"raidExclusiveGroup":"s1_tabartas","atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.9,"procDmg":14,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：充能滿釋放迴響雷鳴連鎖轟擊周圍敵人"},
    {"id":"s1_a_lightningwhip","season":"S1","star":8,"name":"閃電鞭","krName":"번개 채찍","slot":"armor","rarity":"legendary","tags":["團本","感電"],"raidExclusiveGroup":"s1_tabartas","atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":15,"speed":6,"uptime":0.9,"procDmg":15,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：充能滿揮擊閃電鞭造成高頻感電連段直傷"},
    {"id":"s1_a_dawn","season":"S1","star":8,"name":"黎明+","krName":"여명+","slot":"armor","rarity":"legendary","tags":["累積","高攻"],"atk":21,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"累積：每次施放技能 10 秒內攻擊力+3.5%（最高 6 層=+21% 攻，各層獨立計時）"},
    {"id":"s1_a_twilight","season":"S1","star":8,"name":"黃昏","krName":"황혼","slot":"armor","rarity":"legendary","tags":["累積"],"atk":0,"dmg":22.4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"累積：每次攻擊命中 8 秒內給傷+1.4%（最高 16 層=+22.4% 給傷）"},
    {"id":"s1_a_rockwatcher","season":"S1","star":8,"name":"岩石監視者","krName":"바위 감시자","slot":"armor","rarity":"legendary","tags":["積累","強擊"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.82,"desc":"積累：強擊命中 7 次後，6 秒內攻擊力+22%"},
    {"id":"s1_a_rush","season":"S1","star":8,"name":"奔流+","krName":"쇄도+","slot":"armor","rarity":"legendary","tags":["讀條加速"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":16,"uptime":0.8,"castSpd":20,"desc":"施放技能時 25% 機率於 5 秒內使詠唱／蓄力速度與技能使用速度+20%"},
    {"id":"s1_a_martialartist","season":"S1","star":8,"name":"武術家+","krName":"무도가+","slot":"armor","rarity":"legendary","tags":["絕招充能"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":1,"cdr":6,"desc":"常駐攻擊力+12%，絕招計量獲得量+20%"},
    {"id":"s1_a_fixer","season":"S1","star":8,"name":"解決者+","krName":"해결사+","slot":"armor","rarity":"legendary","tags":["普攻追擊"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":14,"uptime":0.95,"desc":"常駐攻擊速度+30%、基本攻擊追加打擊機率+30%（盜賊／雙刀普攻流首選）"},
    {"id":"s1_a_wildfire","season":"S1","star":8,"name":"野火","krName":"들불","slot":"armor","rarity":"legendary","tags":["灼燒"],"atk":0,"dmg":8,"critRate":14,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"攻擊持有持續傷害：灼燒的敵人時，5 秒內暴擊率+14%（CD 3 秒）"},
    {"id":"s1_a_snowmountain","season":"S1","star":8,"name":"雪山","krName":"설산","slot":"armor","rarity":"legendary","tags":["冰凍"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":16,"speed":0,"uptime":0.9,"desc":"攻擊持有持續傷害：冰凍的敵人時，5 秒內追加打擊機率+16%（CD 3 秒）"},
    {"id":"s1_a_incision","season":"S1","star":8,"name":"切割+","krName":"절개+","slot":"armor","rarity":"legendary","tags":["創傷加攻"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"攻擊持有持續傷害：創傷／出血的敵人時，5 秒內攻擊力+20%（CD 3 秒，搭「野獸+」常駐滿載）"},
    {"id":"s1_a_phantom","season":"S1","star":8,"name":"幻影+","krName":"환영+","slot":"armor","rarity":"legendary","tags":["精神破甲"],"atk":18,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐攻+18%；攻擊精神持續傷敵人賦予防具破壞 10s 敵受傷+10%（精神職或搭「夜晚+」觸發）"},
    {"id":"s1_a_goldenfield","season":"S1","star":8,"name":"黃金原野","krName":"황금 들판","slot":"armor","rarity":"legendary","tags":["高血加攻"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"生命值維持於 75% 以上時，常駐攻擊力+20%"},
    {"id":"s1_a_sandstorm","season":"S1","star":8,"name":"沙塵暴","krName":"모래 폭풍","slot":"armor","rarity":"legendary","tags":["攻速"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.95,"castSpd":18,"desc":"常駐技能速度與攻速+10%；無防備攻擊命中時 10 秒內額外+24%"},
    {"id":"s1_a_desolation","season":"S1","star":8,"name":"荒蕪+","krName":"황폐+","slot":"armor","rarity":"legendary","tags":["低資源"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.75,"pursuitRate":7,"desc":"持有資源低於 50% 時，對敵給予傷害+12%、追加打擊率+7%"},
    {"id":"s1_a_sacreddecree","season":"S1","star":8,"name":"神聖敕令","krName":"신성한 칙령","slot":"armor","rarity":"legendary","tags":["支援"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"恢復隊友生命值時，5 秒內自身攻擊力+15% 且恢復量+9%"},
    {"id":"s1_a_prepared","season":"S1","star":8,"name":"準備萬全者","krName":"준비된 자","slot":"armor","rarity":"legendary","tags":["道具爆發"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"使用快捷欄道具時 15 秒內對敵給傷+20%，藥水與繃帶攜帶上限各+2"},
    {"id":"s1_a_settingmoon","season":"S1","star":8,"name":"西沉之月","krName":"저무는 달","slot":"armor","rarity":"legendary","tags":["累積","長線"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"累積：常駐攻防+6%，開戰後每 30 秒攻防再+2%（最高 10 層=共+26% 攻防）"},
    {"id":"s1_a_earthrumble","season":"S1","star":8,"name":"地鳴","krName":"땅울림","slot":"armor","rarity":"legendary","tags":["速刷爆發"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"常駐攻+8%；開戰額外攻+30%（每 3 秒遞減 2%，短戰速刷極強）"},
    {"id":"s1_a_templar","season":"S1","star":8,"name":"神殿騎士","krName":"신전 기사","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":-8,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐攻擊力+23%（缺陷：暴擊率-8%，搭配神話「永恆」可完全消除缺陷）"},
    {"id":"s1_a_royalguard","season":"S1","star":8,"name":"近衛兵+","krName":"근위병+","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":-7,"uptime":1,"cdr":-7,"desc":"常駐攻擊力+23%（缺陷：冷卻恢復速度-7%，搭配神話「永恆」可消除缺陷）"},
    {"id":"s1_a_silentmountain","season":"S1","star":8,"name":"沉默之山","krName":"침묵하는 산","slot":"armor","rarity":"legendary","tags":["站樁"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.78,"desc":"5 秒內未移動時，攻擊力+22%（遠程站樁輸出向）"},
    {"id":"s1_a_desperate","season":"S1","star":8,"name":"拚死+","krName":"필사+","slot":"armor","rarity":"legendary","tags":["背水"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.8,"desc":"常駐攻+10%；生命降至 50% 以下時 20 秒內額外攻+20%（CD 15 秒）"},
    {"id":"s1_a_ruin","season":"S1","star":8,"name":"毀滅+","krName":"파멸+","slot":"armor","rarity":"legendary","tags":["絕招爆發"],"atk":25,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.6,"desc":"施放絕招時，20 秒內攻擊力+25%"},
    {"id":"s1_a_archon","season":"S1","star":8,"name":"執政官","krName":"집정관","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":-8,"uptime":1,"castSpd":-8,"desc":"常駐攻擊力+23%（缺陷：技能速度與詠唱蓄力速度-8%，搭「永恆」可消除缺陷）"},
    {"id":"s1_a_morningstar","season":"S1","star":8,"name":"晨星","krName":"새벽별","slot":"armor","rarity":"legendary","tags":["累積","冷卻"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.9,"desc":"累積：施技 8 秒內冷卻恢復速度+3%（最多 6 層=+18%，技能循環流必搭）"},
    {"id":"s1_a_blindprophet","season":"S1","star":8,"name":"盲眼預言者","krName":"눈 먼 예언자","slot":"armor","rarity":"legendary","tags":["覺醒套"],"atk":0,"dmg":8,"critRate":0,"critDmg":10,"addDmg":0,"speed":12,"uptime":1,"desc":"徽章「覺醒」冷卻時間減少 38 秒（90s→52s），大幅提升覺醒流循環覆蓋率"},
    {"id":"s1_a_overwhelming","season":"S1","star":8,"name":"壓倒性力量","krName":"압도적인 힘","slot":"armor","rarity":"legendary","tags":["覺醒套"],"atk":10,"dmg":10,"critRate":0,"critDmg":12,"addDmg":0,"speed":0,"uptime":0.95,"desc":"覺醒套核心：強擊+6%、攻+6%、暴率+4%，徽章覺醒啟用時 20 秒內數值翻倍"},
    {"id":"s1_a_delicate","season":"S1","star":8,"name":"細膩手法","krName":"섬세한 손놀림","slot":"armor","rarity":"legendary","tags":["覺醒套"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":12,"speed":8,"uptime":0.95,"desc":"覺醒套核心：連擊+6%、攻+6%、追擊+4%，徽章覺醒啟用時 20 秒內數值翻倍"},
    {"id":"s1_a_sanctuary","season":"S1","star":8,"name":"聖域+","krName":"성역+","slot":"armor","rarity":"legendary","tags":["護盾加攻"],"atk":17,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"持有護盾期間攻擊力+17%；喝藥水或每 30 秒自動生成吸收傷害護盾"},
    {"id":"s1_a_unstable1","season":"S1","star":8,"name":"不穩之力","krName":"불안정한 힘","slot":"armor","rarity":"legendary","tags":["常駐"],"atk":0,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.88,"desc":"戰鬥開始給傷+22%（被敵人破防時消失，30 秒後重新啟動）"},
    {"id":"s1_a_ancientguard","season":"S1","star":8,"name":"古代守護者","krName":"고대 수호자","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐攻擊力+23%（缺陷：移速-8%，不扣輸出屬性之全職高 CP 必備防具）"},
    {"id":"s1_a_claw","season":"S1","star":8,"name":"鉤爪+","krName":"갈퀴발톱+","slot":"armor","rarity":"legendary","tags":["無防備"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"破防技能傷害+24%、削韌破防量+24%、無防備傷害+24%"},
    {"id":"s1_a_sun","season":"S1","star":8,"name":"太陽","krName":"태양","slot":"armor","rarity":"legendary","tags":["近戰直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":11,"speed":0,"uptime":0.95,"procDmg":11,"desc":"每 3.5 秒對自身周圍 3m 範圍內敵人造成太陽灼熱直傷"},
    {"id":"s1_a_sweepingwind","season":"S1","star":8,"name":"橫掃之風","krName":"싹쓸바람","slot":"armor","rarity":"legendary","tags":["聚怪直傷"],"atk":0,"dmg":8,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.9,"desc":"攻擊命中時將目標周圍 5m 敵人聚攏 3 秒並每 0.5 秒造成旋風直傷（CD 10 秒）"},
    {"id":"s1_a_chaos","season":"S1","star":8,"name":"混沌","krName":"혼돈","slot":"armor","rarity":"legendary","tags":["異常引爆"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":13,"speed":0,"uptime":0.9,"procDmg":13,"desc":"目標每次承受自身持續傷害疊層，滿 3 層引爆高額混沌直傷（每目標 CD 4 秒）"},
    {"id":"s1_a_collapsingstar","season":"S1","star":8,"name":"坍縮之星","krName":"붕괴하는 별","slot":"armor","rarity":"legendary","tags":["直傷加攻"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"procDmg":10,"desc":"攻擊命中滿 3 次觸發星爆直傷，並使自身 10 秒內攻擊力+10%（CD 3 秒）"},
    {"id":"s1_a_assaultcaptain","season":"S1","star":8,"name":"突擊隊長+","krName":"돌격대장+","slot":"armor","rarity":"legendary","tags":["挑釁破甲"],"atk":20,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"挑釁敵人時賦予防具破壞（10s 敵受傷+10%，不疊加），自身 15s 攻擊力+20%"},
    {"id":"s1_a_commander","season":"S1","star":8,"name":"指揮官","krName":"지휘관","slot":"armor","rarity":"legendary","tags":["多判疊層"],"atk":22.5,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"強擊／連擊／無防備／暴擊／追擊命中各給 8s 攻+4.5%（最高 5 層=+22.5% 攻）"},
    {"id":"s1_a_punishment","season":"S1","star":8,"name":"懲戒+","krName":"응징+","slot":"armor","rarity":"legendary","tags":["續航加攻"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐攻擊力+12%，交戰中敵人陣亡時恢復自身生命值"},
    {"id":"s1_a_obsession","season":"S1","star":8,"name":"執念+","krName":"집념+","slot":"armor","rarity":"legendary","tags":["詠唱蓄力"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":20,"uptime":1,"castSpd":25,"desc":"常駐詠唱與蓄力速度+25%、對敵給予傷害+10%（蓄力／法系高適配防具）"},
    {"id":"s1_a_pulverize","season":"S1","star":8,"name":"粉碎+","krName":"분쇄+","slot":"armor","rarity":"legendary","tags":["無防備爆發"],"atk":6,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"常駐攻+6%；無防備攻擊命中時 10 秒內對敵給予傷害+28%"},
    {"id":"s1_a_gemini","season":"S1","star":8,"name":"雙子星","krName":"쌍둥이 별","slot":"armor","rarity":"legendary","tags":["計數疊層"],"atk":10,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":7,"uptime":0.95,"desc":"「累積」疊層效果觸發時額外+1 次，常駐詠唱／蓄力與技能使用速度+7%"},
    {"id":"s1_a_verdantholtree","season":"S1","star":8,"name":"蒼翠巨木","krName":"푸른 거목","slot":"armor","rarity":"legendary","tags":["積累","技傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.88,"skillDmg":22,"desc":"積累：每施放技能 5 次至戰鬥結束技能傷害+2.2%（最高 10 層=+22% 技傷）"},
    {"id":"s1_a_darkomen","season":"S1","star":8,"name":"黑暗預兆","krName":"어두운 징조","slot":"armor","rarity":"legendary","tags":["累積","長線"],"atk":9,"dmg":9,"critRate":9,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"累積：每次施放絕招永久提升攻／暴率／給傷+0.6%（最高 30 層，搭雙子星加速）"},
    {"id":"s1_a_fairyflock","season":"S1","star":8,"name":"妖精群","krName":"요정 무리","slot":"armor","rarity":"legendary","tags":["積累","冷卻"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":0,"speed":15,"uptime":0.95,"desc":"積累：每施放技能 7 次，全技能冷卻時間直接減少 2.1 秒（CD 3 秒）"},
    {"id":"s1_a_crystalpetal","season":"S1","star":8,"name":"水晶花瓣","krName":"수정 꽃잎","slot":"armor","rarity":"legendary","tags":["積累","暴擊"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"desc":"積累：暴擊命中 6 次後下一擊附加直傷，並使自身 10 秒內攻擊力+12%（CD 3 秒）"},
    {"id":"s1_a_wooddeer","season":"S1","star":8,"name":"木鹿","krName":"나무 사슴","slot":"armor","rarity":"legendary","tags":["積累","追擊"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"desc":"積累：追加打擊 6 次後下一擊附加直傷，並使自身 10 秒內攻擊力+12%（CD 4 秒）"},
    {"id":"s1_a_emerald","season":"S1","star":8,"name":"翡翠森林","krName":"에메랄드 숲","slot":"armor","rarity":"legendary","tags":["積累"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":6,"uptime":0.95,"desc":"「積累」所需次數額外+1 次（加速妖精群／花瓣／木鹿／巨木），常駐給傷+10%"},
    {"id":"s1_a_immortal","season":"S1","star":8,"name":"不死","krName":"불사","slot":"armor","rarity":"legendary","tags":["常駐","保命"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐對敵傷害+18%＋每 180 秒抵擋 1 次致死攻擊、大量回血並 3 秒減傷 80%"},
    {"id":"s1_a_brawler","season":"S1","star":8,"name":"鬥士","krName":"싸움꾼","slot":"armor","rarity":"legendary","tags":["近戰常駐"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"周圍 6m 內有敵人時對敵給傷+12%~16%、減傷 8%~12%（3 名敵人達上限）"},
    {"id":"s1_a_plunderer","season":"S1","star":8,"name":"掠奪者","krName":"약탈자","slot":"armor","rarity":"legendary","tags":["追擊回血"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":1,"pursuitRate":10,"desc":"常駐追加打擊率+10%，追加打擊命中時恢復自身生命（CD 1 秒）"},
    {"id":"s1_a_elemental","season":"S1","star":8,"name":"元素調和","krName":"원소 조화","slot":"armor","rarity":"legendary","tags":["三系直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":15,"speed":0,"uptime":0.95,"desc":"每 5 秒向前方 10m 發射火／冰／電三屬性投射物造成直傷"},
    {"id":"s1_a_approachingdeath","season":"S1","star":8,"name":"迫近的死亡","krName":"다가오는 죽음","slot":"armor","rarity":"legendary","tags":["遠程直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":13,"speed":0,"uptime":0.9,"procDmg":13,"desc":"每 10 秒發射緩速暗黑球體，依飛行距離成比例放大直傷（18m 達最大倍率）"},
    {"id":"s1_a_forgottensanctum","season":"S1","star":8,"name":"被遺忘的聖所","krName":"잊힌 성소","slot":"armor","rarity":"legendary","tags":["積累","彈幕"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.85,"procDmg":14,"desc":"積累：施技或普攻滿 60 次時，5 秒內每 0.1 秒向周圍亂射元素箭矢彈幕"},
    {"id":"s1_a_windcage","season":"S1","star":8,"name":"風之籠","krName":"바람 화살","slot":"armor","rarity":"legendary","tags":["移動直傷"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":8,"speed":8,"uptime":0.9,"procDmg":8,"desc":"依移動距離累積風壓觸發追加傷害並提升移動速度（與平原流浪者/高機動職契合）"},
    {"id":"s1_a_outlaw","season":"S1","star":8,"name":"無法者","krName":"무법자","slot":"armor","rarity":"legendary","tags":["缺陷"],"atk":0,"dmg":16,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"每 5 秒提升給予傷害+16%、暴擊率+10%（缺陷：機率下降，搭神話「永恆」穩定滿收益）"},
    {"id":"s1_a_skyfurnace","season":"S1","star":8,"name":"天穹熔爐","krName":"천공의 화로","slot":"armor","rarity":"legendary","tags":["累積","絕招"],"atk":10,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.78,"desc":"常駐攻+10%；累積戰鬥層數（滿 8 層）施放絕招時獲得最高+28% 給予傷害爆發"},
    {"id":"s1_a_hunter","season":"S1","star":8,"name":"獵人","krName":"사냥꾼","slot":"armor","rarity":"legendary","tags":["單體狩獵"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.82,"desc":"鎖定目標持續交戰時提供給予傷害加成（S1 巴里深淵追加防具）"},
    {"id":"s1_a_wedge","season":"S1","star":8,"name":"楔子","krName":"쐐기","slot":"armor","rarity":"legendary","tags":["無防備破甲"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"armorBreakDmg":10,"desc":"無防備攻擊命中時提升給予傷害，並賦予防具破壞（敵受傷+10%，不疊加）"},
    {"id":"s1_a_breeze","season":"S1","star":8,"name":"微風","krName":"산들바람","slot":"armor","rarity":"legendary","tags":["輕快循環"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.92,"castSpd":10,"desc":"S1 後期新增防具：提升攻擊力與技能施放流暢度（符文之語「平息之風」組件）"},
    {"id":"s1_a_treebark","season":"S1","star":8,"name":"樹皮","krName":"나무 껍질","slot":"armor","rarity":"legendary","tags":["攻防常駐"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"S1 後期新增高評價防具：兼具穩定給予傷害提升與減傷韌性（無負面副作用）"},
    {"id":"s1_a_pouringflame","season":"S1","star":8,"name":"傾瀉烈焰","krName":"쏟아진 불길","slot":"armor","rarity":"legendary","tags":["累積","火傷"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"S1 後期新增防具：累積觸發傾瀉烈焰追加火系傷害與增傷（可與雙子星聯動）"},
    {"id":"s1_a_spelltangle","season":"S1","star":8,"name":"咒文纏結","krName":"주문 매듭","slot":"armor","rarity":"legendary","tags":["法系技傷"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.92,"skillDmg":12,"desc":"S1 後期新增防具：施放技能交織咒文提升技能傷害與循環效率"},
    {"id":"s1_a_forgedlight","season":"S1","star":8,"name":"鍛造之光","krName":"단조된 빛","slot":"armor","rarity":"legendary","tags":["強化增幅"],"atk":18,"dmg":6,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"S1 後期新增防具：隨裝備刻印強化階段穩定放大攻擊力與給予傷害"},
    {"id":"s1_a_basic","season":"S1","star":8,"name":"基本技","krName":"기본기","slot":"armor","rarity":"legendary","tags":["兌換萬用"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"S1 兌換保底防具：無任何條件常駐攻擊力+15%（非唯一效果，新手過渡萬用）"},

    // ==================== S2 賽季（★10 傳說 / 神話・韓服 278 種完整對齊） ====================
    {"id":"s2_w_flamecrest","season":"S2","star":10,"name":"火焰刻印紋章","krName":"불꽃으로 새긴 문장","slot":"weapon","rarity":"mythic","tags":["神話","火之印章"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":14,"speed":15,"uptime":1,"cdr":15,"procDmg":14,"desc":"神話武器：開戰啟動火之印章提升給予傷害與冷卻恢復；夜之痕跡達標時永久強化並噴發火浪直傷"},
    {"id":"s2_w_death","season":"S2","star":10,"name":"死亡","krName":"죽음","slot":"weapon","rarity":"mythic","tags":["神話","大獎"],"atk":24,"dmg":22,"critRate":0,"critDmg":24,"addDmg":0,"speed":0,"uptime":0.95,"desc":"神話大獎武器：大幅提升攻擊力與暴擊傷害（無法受免死符文保護，倒地復活後短暫降攻）"},
    {"id":"s2_w_rockblade","season":"S2","star":10,"name":"岩石刀刃","krName":"바위 칼날","slot":"weapon","rarity":"legendary","tags":["T0疊層"],"atk":26,"dmg":0,"critRate":18,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"韓服 S2 泛用採用率第一：攻擊命中疊加攻擊力與暴擊率（S2 版劍舞+，最高 30 層獨立計時）"},
    {"id":"s2_w_giantrage","season":"S2","star":10,"name":"巨大憤怒","krName":"거대한 분노","slot":"weapon","rarity":"legendary","tags":["強擊疊層"],"atk":0,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"skillDmg":24,"desc":"大劍首選武器：常駐對敵給傷提升，強擊命中疊加最高 4 層技能傷害（非強擊命中重置）"},
    {"id":"s2_w_revelation","season":"S2","star":10,"name":"啟示+","krName":"계시+","slot":"weapon","rarity":"legendary","tags":["施法蓄力"],"atk":25,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":24,"uptime":1,"castSpd":28,"desc":"法師／祭司／電法首選：常駐大幅提升攻擊力與詠唱／蓄力速度（S2 版霜風+）"},
    {"id":"s2_w_radiance","season":"S2","star":10,"name":"光彩+","krName":"광채+","slot":"weapon","rarity":"legendary","tags":["元素暴傷"],"atk":0,"dmg":22,"critRate":0,"critDmg":30,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐給傷提升；攻擊灼燒／冰凍／感電／審判目標時獲得高額暴擊傷害（法系／神聖職高上限）"},
    {"id":"s2_w_dazzlingafterimage","season":"S2","star":10,"name":"耀眼殘影","krName":"눈부신 잔영","slot":"weapon","rarity":"legendary","tags":["普攻範圍"],"atk":16,"dmg":14,"critRate":0,"critDmg":0,"addDmg":18,"speed":12,"uptime":0.95,"procDmg":18,"castSpd":14,"desc":"騎士採用率 78%+ 專武級首選：施技後下一次普攻對 3m 範圍造成高係數追加直傷並提升攻速"},
    {"id":"s2_w_overlord","season":"S2","star":10,"name":"大君主+","krName":"대군주+","slot":"weapon","rarity":"legendary","tags":["絕招充能"],"atk":18,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.95,"desc":"常駐攻擊力提升，並大幅增加絕招傷害與絕招計量回復速度（吟遊詩人變奏流核心）"},
    {"id":"s2_w_forkedhorn","season":"S2","star":10,"name":"雙叉之角","krName":"두 갈래 뿔","slot":"weapon","rarity":"legendary","tags":["技普雙速"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.95,"castSpd":22,"desc":"常駐加攻；普攻後提升技能使用速度、施技後提升攻擊速度（盜賊／雙刀／騎士交錯連段向）"},
    {"id":"s2_w_decay","season":"S2","star":10,"name":"腐敗+","krName":"부패+","slot":"weapon","rarity":"legendary","tags":["猛毒範圍"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":16,"speed":0,"uptime":0.95,"procDmg":16,"desc":"常駐加攻；週期充能猛毒精華，攻擊消耗精華對 4m 範圍造成爆破直傷與中毒（盜賊/雙刀高配）"},
    {"id":"s2_w_darkcloud","season":"S2","star":10,"name":"暗雲+","krName":"암운+","slot":"weapon","rarity":"legendary","tags":["異常強擊"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.92,"heavyDmg":22,"skillDmg":16,"procDmg":10,"desc":"常駐強擊傷害提升；攻擊中毒／創傷／恐懼／絕望目標觸發 3m 範圍直傷並提升技能傷害"},
    {"id":"s2_w_suppressed","season":"S2","star":10,"name":"壓抑的衝動","krName":"억눌린 충동","slot":"weapon","rarity":"legendary","tags":["高攻暴傷"],"atk":22,"dmg":14,"critRate":0,"critDmg":26,"addDmg":0,"speed":0,"uptime":0.95,"desc":"大幅提升攻擊力與暴擊傷害（缺陷：移動速度略降，站樁與持續輸出職高上限選擇）"},
    {"id":"s2_w_ancientmadness","season":"S2","star":10,"name":"古老狂氣","krName":"오랜 광기","slot":"weapon","rarity":"legendary","tags":["狂暴全速"],"atk":0,"dmg":26,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.95,"castSpd":20,"desc":"大幅提升給予傷害、攻速、詠唱蓄力與技能速度（戰鬥中週期扣除 10% 最大生命）"},
    {"id":"s2_w_palerider","season":"S2","star":10,"name":"蒼白騎士","krName":"창백한 기수","slot":"weapon","rarity":"legendary","tags":["短戰高傷"],"atk":20,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":-4,"uptime":0.92,"desc":"大幅提升攻擊力、給予傷害與絕招傷害（代價：絕招充能略降，深淵短戰速刷強勢）"},
    {"id":"s2_w_tracker","season":"S2","star":10,"name":"追蹤者","krName":"추적자","slot":"weapon","rarity":"legendary","tags":["強擊脈衝"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.88,"heavyDmg":24,"procDmg":14,"desc":"常駐強擊傷害大幅提升；每施技 8 次對 10m 範圍釋放衝擊直傷（隨後短暫降低強擊增幅）"},
    {"id":"s2_w_burningglory","season":"S2","star":10,"name":"燃燒的榮耀","krName":"타오르는 영광","slot":"weapon","rarity":"legendary","tags":["火種爆發"],"atk":22,"dmg":18,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.95,"desc":"劍術士／戰士／弓手團本主力：常駐加攻並週期累積火種，施放絕招消耗全層數爆發巨額攻擊力"},
    {"id":"s2_w_sunlight","season":"S2","star":10,"name":"陽光+","krName":"햇살+","slot":"weapon","rarity":"legendary","tags":["攻冷均衡"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":20,"uptime":1,"cdr":20,"desc":"無副作用常駐提升高額攻擊力與冷卻時間恢復速度（高頻技能循環與輔助輸出兼顧）"},
    {"id":"s2_e_eternalnight","season":"S2","star":10,"name":"永恆之夜","krName":"영원한 밤","slot":"emblem","rarity":"legendary","tags":["覺醒","侵蝕核心"],"atk":12,"dmg":18,"critRate":12,"critDmg":0,"addDmg":14,"speed":0,"uptime":1,"desc":"常駐攻／強擊／連擊／暴率／追擊各+7%，並縮短「汙染」持續時間 33%（2 侵蝕套核心徽章）"},
    {"id":"s2_e_liberation","season":"S2","star":10,"name":"解放","krName":"해방","slot":"emblem","rarity":"legendary","tags":["覺醒","連擊爆發"],"atk":18,"dmg":22,"critRate":0,"critDmg":28,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐連擊傷害+25% 並附帶固定直傷；夜之祝福（60s 週期）啟動 15s 內連擊傷害再+40%（共+65%）"},
    {"id":"s2_e_greatness","season":"S2","star":10,"name":"偉大","krName":"위대함","slot":"emblem","rarity":"legendary","tags":["覺醒","強擊爆發"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":1,"heavyDmg":25,"procDmg":8,"awakenDur":15,"awakenBonus":{"heavyDmg":40,"procDmg":14},"desc":"大劍／戰士採用率第一：常駐強擊傷害+25% 並附範圍直傷；夜之祝福 15s 內強擊傷害再+40%"},
    {"id":"s2_e_platinumscale","season":"S2","star":10,"name":"白金天秤","krName":"백금 천칭","slot":"emblem","rarity":"legendary","tags":["技普聯動"],"atk":0,"dmg":28,"critRate":0,"critDmg":0,"addDmg":24,"speed":0,"uptime":0.95,"basicPursuitRate":31,"desc":"騎士／修道士採用率第一：施技賦予普攻追擊+21%，普攻賦予給傷+21%，雙效並存時增幅放大 1.5 倍"},
    {"id":"s2_e_transcend","season":"S2","star":10,"name":"超越","krName":"초월","slot":"emblem","rarity":"legendary","tags":["覺醒","暴追高頻"],"atk":14,"dmg":20,"critRate":0,"critDmg":15,"addDmg":10,"speed":16,"uptime":0.95,"desc":"每命中 5 次追擊或暴擊觸發固定直傷，並於 10s 內提升給傷與暴擊傷害+15%（CD 4s 可常駐）"},
    {"id":"s2_e_nobility","season":"S2","star":10,"name":"高潔","krName":"고결함","slot":"emblem","rarity":"legendary","tags":["覺醒","極速冷卻"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":25,"uptime":1,"awakenDur":15,"awakenBonus":{"dmg":48},"desc":"常駐技能速度+15%、冷卻恢復+10%；夜之祝福（60s）啟動 15s 內對敵給予傷害+48%"},
    {"id":"s2_e_fadedstar","season":"S2","star":10,"name":"褪色之星","krName":"빛바랜 별","slot":"emblem","rarity":"legendary","tags":["常駐破防"],"atk":0,"dmg":31,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"不需對齊夜之祝福：無條件常駐對敵給予傷害+31%，且無防備狀態傷害再+31%（競速破防神裝）"},
    {"id":"s2_e_silence","season":"S2","star":10,"name":"沉默","krName":"침묵","slot":"emblem","rarity":"legendary","tags":["常駐高傷"],"atk":0,"dmg":33,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":1,"procDmg":6,"desc":"無條件常駐對敵給予傷害+33%，夜之祝福啟動時對周圍範圍敵人造成高額固定直傷"},
    {"id":"s2_e_primordial","season":"S2","star":10,"name":"太初","krName":"태초","slot":"emblem","rarity":"legendary","tags":["覺醒","重置CD"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":1,"skillDmg":20,"cdr":18,"desc":"常駐技能傷害+20%；每 60 秒啟動夜之祝福時立即重置全技能冷卻時間"},
    {"id":"s2_e_expedition","season":"S2","star":10,"name":"遠征隊","krName":"원정대","slot":"emblem","rarity":"legendary","tags":["團本兌換"],"atk":34,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"卡布拉克團本商店 1 證書保底兌換：無任何條件常駐攻擊力+34%（S2 新手與分身即戰力徽章）"},
    {"id":"s2_a_dragonslayer","season":"S2","star":10,"name":"屠龍者","krName":"용 사냥꾼","slot":"armor","rarity":"mythic","tags":["神話","T0"],"atk":24,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"韓服 S2 採用率第一神話防具：全模式無副作用提供超高額攻擊力與給予傷害"},
    {"id":"s2_a_goddess","season":"S2","star":10,"name":"女神","krName":"여신","slot":"armor","rarity":"mythic","tags":["神話","不死高傷"],"atk":0,"dmg":29,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"神話防具：常駐給予傷害+29%；五色聖騎士聖物齊備時減傷 10%，並附 180s 免死回血護盾"},
    {"id":"s2_a_formless","season":"S2","star":10,"name":"無形","krName":"무형","slot":"armor","rarity":"mythic","tags":["神話","百搭高傷"],"atk":30,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"神話防具：搭詛咒符文給傷+30%消減速／搭侵蝕每5s直傷／搭龍紋章技傷+27%／單穿常駐攻+30%"},
    {"id":"s2_a_confineddark","season":"S2","star":10,"name":"幽閉暗影","krName":"유폐된 어둠","slot":"armor","rarity":"mythic","tags":["神話","破甲直傷"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":1,"armorBreakDmg":10,"procDmg":14,"desc":"神話防具：常駐給傷+10%，每 3s 發射暗影箭直傷並賦予防具破壞（敵受傷+10%，夜之祝福翻倍）"},
    {"id":"s2_a_chainedcodex","season":"S2","star":10,"name":"鎖鏈法典","krName":"사슬로 묶은 법전","slot":"armor","rarity":"mythic","tags":["神話","技傷冷卻"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":14,"uptime":0.95,"skillDmg":18,"cdr":14,"desc":"神話防具：大幅強化技能威力與技能冷卻迴轉（騎士／法師／技能流高適配神話）"},
    {"id":"s2_a_sunkenkingdom","season":"S2","star":10,"name":"沉沒王國","krName":"가라앉은 왕국","slot":"armor","rarity":"mythic","tags":["神話","領域高攻"],"atk":22,"dmg":16,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"procDmg":10,"desc":"神話防具：展開深海王國氣場提供高額攻擊力、給予傷害與週期潮汐直傷"},
    {"id":"s2_a_collapseborder","season":"S2","star":10,"name":"崩塌的邊界","krName":"무너진 경계","slot":"armor","rarity":"legendary","tags":["侵蝕套","T0"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":26,"speed":0,"uptime":0.9,"desc":"侵蝕套採用率第一：侵蝕期間大幅提升追加打擊機率，2 侵蝕翻倍（搭永恆之夜減汙染最強）"},
    {"id":"s2_a_crackedseal","season":"S2","star":10,"name":"龜裂的封印","krName":"금 간 봉인","slot":"armor","rarity":"legendary","tags":["侵蝕套","T0"],"atk":0,"dmg":0,"critRate":24,"critDmg":16,"addDmg":0,"speed":0,"uptime":0.9,"desc":"侵蝕套暴擊核心：侵蝕期間大幅提升暴擊率（最高+33%），輕鬆補足百暴門檻"},
    {"id":"s2_a_grayveil","season":"S2","star":10,"name":"灰色帷幕","krName":"잿빛 장막","slot":"armor","rarity":"legendary","tags":["侵蝕套"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.9,"desc":"侵蝕套連擊核心：侵蝕啟動時大幅增加連擊與給予傷害，2 階效果翻倍"},
    {"id":"s2_a_firstvow","season":"S2","star":10,"name":"第一個誓約","krName":"첫 번째 서약","slot":"armor","rarity":"legendary","tags":["夜之祝福","T0"],"atk":24,"dmg":10,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"夜之祝福擇一核心：常駐攻+15%；夜之祝福啟動時強擊、暴率、攻擊力再+11%"},
    {"id":"s2_a_crosschain","season":"S2","star":10,"name":"交錯的鎖鏈","krName":"교차하는 사슬","slot":"armor","rarity":"legendary","tags":["夜之祝福","T0"],"atk":20,"dmg":10,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.95,"desc":"夜之祝福連擊核心：常駐加攻；夜之祝福啟動時連擊、追加打擊與攻擊力全面強化"},
    {"id":"s2_a_void","season":"S2","star":10,"name":"虛空","krName":"공허","slot":"armor","rarity":"legendary","tags":["速冷循環"],"atk":14,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":16,"uptime":0.95,"desc":"絕招與高頻技能循環增傷防具（騎士／舞者／法系高採用率）"},
    {"id":"s2_a_scorching","season":"S2","star":10,"name":"灼熱","krName":"작열","slot":"armor","rarity":"legendary","tags":["T0高傷"],"atk":22,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"騎士／修道士採用率 80%+ 主力防具：高覆蓋攻擊力與灼熱增傷（優先 2 超越熱門部位）"},
    {"id":"s2_a_zeal","season":"S2","star":10,"name":"熱意+","krName":"열의+","slot":"armor","rarity":"legendary","tags":["高頻疊層"],"atk":18,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.95,"castSpd":10,"desc":"高頻主技能連發職（騎士／修道士／格鬥）核心防具：持續施技維持高攻速與增傷"},
    {"id":"s2_a_boilingblood","season":"S2","star":10,"name":"沸騰之血","krName":"끓는 피","slot":"armor","rarity":"legendary","tags":["強擊核心"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"heavyDmg":22,"desc":"大劍採用率 85%+ 固定核心：大幅強化強擊傷害與近戰狂暴攻擊力"},
    {"id":"s2_a_razorwind","season":"S2","star":10,"name":"凜冽寒風","krName":"칼바람","slot":"armor","rarity":"legendary","tags":["破防無防備"],"atk":16,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"戰士採用率 84%+ 固定核心：強化破防效率與無防備爆發傷害"},
    {"id":"s2_a_hungryghost","season":"S2","star":10,"name":"餓鬼","krName":"아귀","slot":"armor","rarity":"legendary","tags":["近戰高攻"],"atk":24,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"劍術士／戰士採用率 70%+ 主力防具：高穩定攻擊力與近身撕裂增傷"},
    {"id":"s2_a_stargazer","season":"S2","star":10,"name":"仰望星辰","krName":"별바라기","slot":"armor","rarity":"legendary","tags":["龍紋章套"],"atk":12,"dmg":12,"critRate":12,"critDmg":18,"addDmg":0,"speed":0,"uptime":0.95,"desc":"龍之紋章套裝核心：補強暴擊率與暴擊傷害（與「不滅之火」／「冰爪」成套聯動）"},
    {"id":"s2_a_undyingfire","season":"S2","star":10,"name":"不滅之火","krName":"잠들지 않는 불","slot":"armor","rarity":"legendary","tags":["龍紋章套"],"atk":18,"dmg":16,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.95,"procDmg":8,"desc":"龍之紋章套裝搭檔：與「仰望星辰」成套啟用時大幅提升持續火系增傷與攻擊力"},
    {"id":"s2_a_iceclaw","season":"S2","star":10,"name":"冰爪","krName":"얼음 발톱","slot":"armor","rarity":"legendary","tags":["龍紋章套"],"atk":14,"dmg":16,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.95,"pursuitRate":12,"desc":"龍之紋章冰系搭檔：與「仰望星辰」搭配強化寒霜追擊與技能增傷"},
    {"id":"s2_a_lightray","season":"S2","star":10,"name":"光芒+","krName":"빛살+","slot":"armor","rarity":"legendary","tags":["遠程連射"],"atk":16,"dmg":18,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"pursuitRate":10,"desc":"弓手固定高採用防具：同時強化一般狩獵與破防王戰之連射追擊輸出"},
    {"id":"s2_a_victory","season":"S2","star":10,"name":"勝戰","krName":"승전","slot":"armor","rarity":"legendary","tags":["擊殺疊層"],"atk":20,"dmg":10,"critRate":0,"critDmg":12,"addDmg":0,"speed":0,"uptime":0.9,"desc":"擊殺與多段交戰累積攻擊力與最高+12% 暴擊傷害（持續 30 分鐘，深淵衝榜神裝）"},
    {"id":"s2_a_dawnlight","season":"S2","star":10,"name":"曙光","krName":"서광","slot":"armor","rarity":"legendary","tags":["均衡常駐"],"atk":18,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.95,"cdr":8,"desc":"穩定提供攻擊力、給予傷害與技能冷卻流暢度的泛用 ★10 防具"},
    {"id":"s2_a_endlessgreed","season":"S2","star":10,"name":"無盡的貪婪","krName":"무한한 탐욕","slot":"armor","rarity":"legendary","tags":["詛咒高傷"],"atk":18,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":-4,"uptime":0.95,"cdr":-4,"desc":"S2 高增傷詛咒系防具：提供極高技能與給予傷害（搭神話「無形」可消除減速副作用）"},
    {"id":"s2_a_opalchalice","season":"S2","star":10,"name":"蛋白石聖杯","krName":"오팔 성배","slot":"armor","rarity":"legendary","tags":["疊層暴傷"],"atk":16,"dmg":0,"critRate":0,"critDmg":28,"addDmg":0,"speed":0,"uptime":0.95,"desc":"全模式萬用：加攻＋施技疊層（最高 5 層）大幅提升暴擊傷害"},
    {"id":"s2_a_boneseal","season":"S2","star":10,"name":"骨之印章","krName":"뼈 인장","slot":"armor","rarity":"legendary","tags":["元素強打"],"atk":12,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"火焰術士與強打元素職固定核心增傷防具"},
    {"id":"s2_a_sealmage","season":"S2","star":10,"name":"封印術士","krName":"봉인술사","slot":"armor","rarity":"legendary","tags":["蓄力詠唱"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":14,"uptime":0.95,"desc":"大劍（74% 採用率）與法系必帶：大幅提升詠唱／蓄力速度與技能傷害"},
    {"id":"s2_a_successor","season":"S2","star":10,"name":"繼承者","krName":"계승자","slot":"armor","rarity":"legendary","tags":["疊層技傷"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐給傷＋施技疊加最高 5 層技能傷害循環（劍術士／法系主力）"},
    {"id":"s2_a_basicplus","season":"S2","star":10,"name":"基本技+","krName":"기본기+","slot":"armor","rarity":"legendary","tags":["兌換萬用"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"S2 兌換無條件常駐對敵給予傷害+20%（高星級保底過渡極佳）"},
    {"id":"s2_a_dignity","season":"S2","star":10,"name":"威嚴","krName":"위엄","slot":"armor","rarity":"legendary","tags":["守護熟練"],"atk":16,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"持有戰鬥熟練：守護（戰士／騎士／冰法）時攻+16%、無防備傷+32%、受傷-5%"},
    {"id":"s2_a_pride","season":"S2","star":10,"name":"自豪","krName":"긍지","slot":"armor","rarity":"legendary","tags":["支援熟練"],"atk":25,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"持有戰鬥熟練：支援（修道士／治癒／祭司／詩人）時攻+25%、回復+10%＋防具破壞 10%"},
    {"id":"s2_a_guardian","season":"S2","star":10,"name":"守護者","krName":"수호자","slot":"armor","rarity":"legendary","tags":["護盾穩傷"],"atk":20,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"提供穩定護盾與高額攻擊／破防期輸出加成（劍術士／近戰鑽頭高配）"},
    {"id":"s2_a_lighthouse","season":"S2","star":10,"name":"燈塔看守者","krName":"등대지기","slot":"armor","rarity":"legendary","tags":["單體競速"],"atk":18,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"惡夢鑽頭與單體王戰高採用增傷防具"},
    {"id":"s2_a_swallowingsand","season":"S2","star":10,"name":"吞噬之沙","krName":"삼키는 모래","slot":"armor","rarity":"legendary","tags":["持續壓制"],"atk":16,"dmg":16,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"desc":"提供穩定攻擊、給傷與流沙範圍追加傷害"},
    {"id":"s2_a_rustyshield","season":"S2","star":10,"name":"生鏽盾牌","krName":"녹슨 방패","slot":"armor","rarity":"legendary","tags":["暴率補強"],"atk":12,"dmg":0,"critRate":18,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"大幅補強暴擊率與基礎攻擊力（未滿百暴配裝時的熱門調整位）"},
    {"id":"s2_a_blurryform","season":"S2","star":10,"name":"模糊形體","krName":"흐릿한 형상","slot":"armor","rarity":"legendary","tags":["閃避機動"],"atk":16,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.9,"desc":"閃避與位移交戰時提供穩定攻傷與急所迴避韌性"},
    {"id":"s2_a_reapinghand","season":"S2","star":10,"name":"收割之手","krName":"거두는 손길","slot":"armor","rarity":"legendary","tags":["斬殺收割"],"atk":22,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.88,"desc":"對低血量與群體目標放大收割攻擊力與給予傷害"},
    {"id":"s2_a_offensive","season":"S2","star":10,"name":"攻勢+","krName":"공세+","slot":"armor","rarity":"legendary","tags":["進攻疊層"],"atk":24,"dmg":8,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"持續命中維持猛烈攻勢，疊加高額攻擊力加成"},
    {"id":"s2_a_waningmoon","season":"S2","star":10,"name":"殘月","krName":"그믐달","slot":"armor","rarity":"legendary","tags":["暗影循環"],"atk":16,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.9,"cdr":8,"desc":"夜戰循環防具：兼顧攻擊力、給傷與冷卻縮減"},
    {"id":"s2_a_knightcaptain","season":"S2","star":10,"name":"騎士團長","krName":"기사단장","slot":"armor","rarity":"legendary","tags":["指揮強擊"],"atk":20,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"heavyDmg":10,"desc":"前線指揮防具：提升攻擊力、強擊與隊伍推進穩定度"},
    {"id":"s2_a_sharphostility","season":"S2","star":10,"name":"鋒利敵意","krName":"날 선 적의","slot":"armor","rarity":"legendary","tags":["暴傷特化"],"atk":12,"dmg":0,"critRate":8,"critDmg":22,"addDmg":0,"speed":0,"uptime":0.9,"desc":"強化對首領敵意鎖定時的暴擊率與暴擊傷害"},
    {"id":"s2_a_stoneheart","season":"S2","star":10,"name":"石之心","krName":"돌 심장","slot":"armor","rarity":"legendary","tags":["霸體重甲"],"atk":20,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"強化生命護甲韌性並常駐提升攻擊力與給予傷害"},
    {"id":"s2_a_twoheroes","season":"S2","star":10,"name":"雙英雄","krName":"두 영웅","slot":"armor","rarity":"legendary","tags":["雙判均衡"],"atk":14,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"heavyDmg":12,"multiDmg":12,"desc":"同時強化強擊傷害與連擊傷害的複合輸出防具"},
    {"id":"s2_a_oathplus","season":"S2","star":10,"name":"誓言+","krName":"맹세+","slot":"armor","rarity":"legendary","tags":["護盾加攻"],"atk":24,"dmg":6,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"S2 高階聖域系防具：護盾與增益維持期間提供高額攻擊力"},
    {"id":"s2_a_gravekeeper","season":"S2","star":10,"name":"守墓人+","krName":"무덤지기+","slot":"armor","rarity":"legendary","tags":["異常持續"],"atk":14,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"對持有暗黑／侵蝕／異常狀態目標提高給予傷害與壓制力"},
    {"id":"s2_a_seaserpent","season":"S2","star":10,"name":"海蛇+","krName":"바다뱀+","slot":"armor","rarity":"legendary","tags":["中毒連擊"],"atk":12,"dmg":12,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.92,"multiDmg":16,"desc":"強化連擊傷害與猛毒追擊（盜賊／雙刀／連擊職適配）"},
    {"id":"s2_a_lightningbreath","season":"S2","star":10,"name":"閃電吐息","krName":"번개 숨결","slot":"armor","rarity":"legendary","tags":["感電直傷"],"atk":12,"dmg":12,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.92,"procDmg":14,"desc":"龍息系防具：週期釋放閃電吐息造成範圍感電直傷並提升元素輸出"},
    {"id":"s2_a_revenge","season":"S2","star":10,"name":"復仇+","krName":"복수+","slot":"armor","rarity":"legendary","tags":["反擊重擊"],"atk":24,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"受擊或霸體迎擊時爆發高額復仇攻擊力加成"},
    {"id":"s2_a_brokencrown","season":"S2","star":10,"name":"破碎王冠","krName":"부서진 왕관","slot":"armor","rarity":"legendary","tags":["絕招增幅"],"atk":16,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":6,"uptime":0.88,"desc":"強化絕招週期爆發與王戰給予傷害"},
    {"id":"s2_a_scaledsage","season":"S2","star":10,"name":"覆鱗賢者","krName":"비늘 덮인 현자","slot":"armor","rarity":"legendary","tags":["法系詠唱"],"atk":14,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":12,"uptime":0.95,"skillDmg":16,"castSpd":12,"desc":"龍鱗法系防具：提升技能傷害、詠唱速度與魔法抗性"},
    {"id":"s2_a_forestguide","season":"S2","star":10,"name":"森林嚮導","krName":"숲 길잡이","slot":"armor","rarity":"legendary","tags":["遠程機動"],"atk":14,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.92,"desc":"遠程游擊防具：保持距離與位移後提升給予傷害與行動速度"},
    {"id":"s2_a_mirage","season":"S2","star":10,"name":"海市蜃樓","krName":"신기루","slot":"armor","rarity":"legendary","tags":["幻影追擊"],"atk":12,"dmg":12,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.92,"pursuitRate":14,"desc":"攻擊時機率觸發幻影追加打擊並提升閃避生存力"},
    {"id":"s2_a_keystone","season":"S2","star":10,"name":"楔石","krName":"쐐기돌","slot":"armor","rarity":"legendary","tags":["無防備破甲"],"atk":10,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"armorBreakDmg":10,"desc":"S2 進階版楔子：強化破防無防備傷害並賦予防具破壞（敵受傷+10%）"},
    {"id":"s2_a_nightmare","season":"S2","star":10,"name":"惡夢","krName":"악몽","slot":"armor","rarity":"legendary","tags":["暗黑暴傷"],"atk":14,"dmg":14,"critRate":0,"critDmg":18,"addDmg":0,"speed":0,"uptime":0.9,"desc":"暗黑與侵蝕環境下放大暴擊傷害與對敵壓制力"},
    {"id":"s2_a_lavascale","season":"S2","star":10,"name":"熔岩鱗片","krName":"용암 비늘","slot":"armor","rarity":"legendary","tags":["火系反傷"],"atk":18,"dmg":14,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"desc":"龍鱗重裝防具：提供穩定攻擊、火系直傷與減傷護甲"},
    {"id":"s2_a_silverhymn","season":"S2","star":10,"name":"銀色讚歌","krName":"은빛 찬가","slot":"armor","rarity":"legendary","tags":["支援增傷"],"atk":18,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.92,"cdr":8,"desc":"S2 進階版銀色尖塔：治療與增益隊友時疊加高額給傷與冷卻恢復"},
    {"id":"s2_a_forgottenpact","season":"S2","star":10,"name":"遺忘盟約","krName":"잊힌 맹약","slot":"armor","rarity":"legendary","tags":["冷卻加攻"],"atk":18,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":14,"uptime":0.92,"cdr":14,"desc":"兼顧攻擊力與全技能冷卻恢復速度的循環型防具"},
    {"id":"s2_a_sleepingearth","season":"S2","star":10,"name":"沉睡大地","krName":"잠든 땅","slot":"armor","rarity":"legendary","tags":["蓄力地脈"],"atk":22,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.88,"desc":"站樁與蓄力施法時汲取地脈獲得高額攻擊力與減傷"},
    {"id":"s2_a_conqueror","season":"S2","star":10,"name":"征服者+","krName":"정복자+","slot":"armor","rarity":"legendary","tags":["首領壓制"],"atk":22,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"首領與菁英交戰特化：穩定提供高額攻擊力與對敵給予傷害"},
    {"id":"s2_a_heatwave","season":"S2","star":10,"name":"暴炎+","krName":"폭염+","slot":"armor","rarity":"legendary","tags":["灼燒暴擊"],"atk":10,"dmg":12,"critRate":18,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"S2 進階版野火：攻擊灼燒目標時大幅提升暴擊率與火系傷害"},
    {"id":"s2_a_brasswing","season":"S2","star":10,"name":"黃銅之翼","krName":"황동 날개","slot":"armor","rarity":"legendary","tags":["攻速迅捷"],"atk":14,"dmg":10,"critRate":0,"critDmg":0,"addDmg":8,"speed":16,"uptime":0.95,"castSpd":18,"desc":"大幅提升攻擊速度、技能出手速度與追擊流暢度"},
    {"id":"s2_a_twilightbreath","season":"S2","star":10,"name":"黃昏吐息","krName":"황혼 숨결","slot":"armor","rarity":"legendary","tags":["累積給傷"],"atk":10,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"S2 進階版黃昏：持續命中疊加高額給予傷害與吐息直傷"},
  ];

  // ===========================================================================
  // 4. All 21 Classes Official Skill-Modifying Accessories (S0 ★6 / S1 ★8 TW / S2 ★10 KR)
  // ===========================================================================
  const CLASS_ACCESSORY_TEMPLATES = {
    "warrior": [
      {
        "key": "collapse",
        "zh": "崩壞+",
        "kr": "붕괴+",
        "skill": "技能2 烈刃猛擊",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化技能 2 破防與低血量斬殺重擊倍率，王戰核心必帶"
      },
      {
        "key": "charge",
        "zh": "突擊+",
        "kr": "돌격+",
        "skill": "技能4 刺擊",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "將刺擊升級為蓄力突進貫穿，大幅提升爆發與破防槽削減力"
      },
      {
        "key": "ambition",
        "zh": "霸氣+",
        "kr": "패기+",
        "skill": "技能5 戰場吶喊",
        "base": {
          "atk": 10,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "施放吶喊後下一次技能傷害大幅提升（+70%），對齊破防爆發核心"
      },
      {
        "key": "onslaught",
        "zh": "猛攻+",
        "kr": "맹공+",
        "skill": "技能1 連續斬擊",
        "base": {
          "atk": 10,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "防禦姿態施放時轉為猛烈壓制連斬並賦予自身攻擊力增益"
      },
      {
        "key": "slash",
        "zh": "斬擊+",
        "kr": "참격+",
        "skill": "技能2 烈刃猛擊",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "改為快速圓形範圍斬擊並附加灼燒狀態，多目標清怪首選"
      },
      {
        "key": "roar",
        "zh": "咆哮+",
        "kr": "포효+",
        "skill": "技能5 戰場吶喊",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "鬥志滿溢時引發強力範圍擊倒震波，強化群控與群傷壓制"
      },
      {
        "key": "apex",
        "zh": "極點+",
        "kr": "극점+",
        "skill": "技能6 烈刃衝擊",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.88
        },
        "desc": "強化終結大招極點爆發威力與範圍無防備打擊"
      },
      {
        "key": "rush",
        "zh": "突進+",
        "kr": "돌진+",
        "skill": "技能3 盾牌猛擊",
        "base": {
          "atk": 6,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "賦予短距盾擊突進並可於自身被破防狀態下強制施放脫困"
      },
      {
        "key": "gladiator_acc",
        "zh": "角鬥士+",
        "kr": "검투사+",
        "skill": "技能3 盾牌猛擊",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "S2 新增飾品：強化盾擊聚怪與範圍連段傷害，深淵清怪房首選"
      }
    ],
    "greatsword": [
      {
        "key": "elastic",
        "zh": "彈力+",
        "kr": "탄력+",
        "skill": "技能4 劈斬",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "大劍絕對核心：劈斬可蓄力並賦予彈力，直接提升後續蓄力技階段"
      },
      {
        "key": "berserker",
        "zh": "狂戰士+",
        "kr": "광전사+",
        "skill": "技能5 大劍術",
        "base": {
          "atk": 10,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "大幅強化大劍術狂暴狀態下之重擊與旋風斬爆發輸出"
      },
      {
        "key": "sever",
        "zh": "截斷+",
        "kr": "절단+",
        "skill": "技能1 迴旋斬",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "強化斬擊終段傷害並附加持續傷害：創傷／出血，首領戰三核心之一"
      },
      {
        "key": "critmind",
        "zh": "會心+",
        "kr": "회심+",
        "skill": "技能5 大劍術",
        "base": {
          "atk": 0,
          "dmg": 11,
          "critRate": 12,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "依蓄力階段提升暴擊率（低血敵翻倍），過渡期高暴率核心"
      },
      {
        "key": "blockade",
        "zh": "封鎖+",
        "kr": "봉쇄+",
        "skill": "技能3 肩撞",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "強化技能 3 霸體壓制、衝擊範圍與破防效率"
      },
      {
        "key": "rage",
        "zh": "憤怒+",
        "kr": "분노+",
        "skill": "技能3 肩撞／踏地",
        "base": {
          "atk": 8,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "肩撞提升戰鬥節奏，踏地追加額外破防削韌傷害"
      },
      {
        "key": "counter",
        "zh": "反擊+",
        "kr": "반격+",
        "skill": "技能2 昇龍猛擊",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.88
        },
        "desc": "昇龍猛擊可蓄力，蓄力受擊直接滿階反擊並獲得雙倍不屈護體"
      },
      {
        "key": "spin",
        "zh": "旋轉+",
        "kr": "회전+",
        "skill": "技能1 迴旋斬",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "大幅壓縮迴旋斬圈數與施放時間並縮短冷卻，手感極佳"
      },
      {
        "key": "merciless",
        "zh": "無慈悲+",
        "kr": "무자비+",
        "skill": "技能5 大劍術",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "S2 新增飾品：一般與深層地城長線清怪疊層高速推進首選"
      }
    ],
    "swordmaster": [
      {
        "key": "pierce",
        "zh": "貫通+",
        "kr": "관통+",
        "skill": "技能1 鋼鐵楔子",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "劍術士固定必帶核心：鋼鐵楔子後解鎖快劍並刷新「秘劍」冷卻"
      },
      {
        "key": "calm",
        "zh": "平靜+",
        "kr": "평정+",
        "skill": "技能4 秘劍",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "強化秘劍劍氣疊層迴轉與穩定度，S0~S2 全賽季固定核心"
      },
      {
        "key": "flash",
        "zh": "一閃+",
        "kr": "일섬+",
        "skill": "技能6 一閃",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化招牌拔刀術爆發倍率，自動與日常泛用首選"
      },
      {
        "key": "fierce",
        "zh": "猛烈+",
        "kr": "맹렬+",
        "skill": "技能5 看破",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "看破成功後一定時間內附加高額追加傷害，團本與競速高上限選擇"
      },
      {
        "key": "fallingpetal",
        "zh": "落花+",
        "kr": "낙화+",
        "skill": "技能4 秘劍",
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.88
        },
        "desc": "施放完各類秘劍後解鎖高倍率「秘劍：落花」，手動連段上限極高"
      },
      {
        "key": "pressure",
        "zh": "壓迫+",
        "kr": "압박+",
        "skill": "技能2 刀鞘打擊",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "將刀鞘打擊與秘劍刀鞘強化為範圍衝擊並提升削韌效率"
      },
      {
        "key": "bladedancer",
        "zh": "舞者+",
        "kr": "무희+",
        "skill": "技能3 疾風斬",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "施放疾風斬時依集中狀態持續加速技能出手速度"
      },
      {
        "key": "bloodwind",
        "zh": "血風+",
        "kr": "피바람+",
        "skill": "技能3 疾風斬",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "疾風斬命中時額外附加持續傷害：創傷／出血（可連動切割+）"
      },
      {
        "key": "heavysword",
        "zh": "重劍+",
        "kr": "중검+",
        "skill": "技能2 刀鞘打擊",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "S2 新增飾品：犧牲破防削韌換取極高純輸出倍率（無需破防王戰競速向）"
      }
    ],
    "knight": [
      {
        "key": "breakthrough",
        "zh": "突破+",
        "kr": "돌파+",
        "skill": "技能1 刺擊",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "騎士三神器之一（96% 採用）：強化長槍突刺連段與前線推進傷害"
      },
      {
        "key": "courage",
        "zh": "勇氣+",
        "kr": "용기+",
        "skill": "技能5 士氣振奮",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 12,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "騎士三神器之一（96% 採用）：強化士氣增益與隊伍攻勢維持力"
      },
      {
        "key": "earthquake",
        "zh": "地震+",
        "kr": "지진+",
        "skill": "技能3 盾牌突擊",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "騎士三神器之一（96% 採用）：盾牌突擊引發範圍震波聚怪，深淵必備"
      },
      {
        "key": "clash",
        "zh": "激突+",
        "kr": "격돌+",
        "skill": "技能2 破碎",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "1v1 首領戰與惡夢鑽頭替換地震+的單體破防重擊特化飾品"
      },
      {
        "key": "devotion",
        "zh": "獻身+",
        "kr": "헌신+",
        "skill": "技能6 騎士團召集",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "強化騎士團召集與團隊護衛減傷增益"
      },
      {
        "key": "resolve",
        "zh": "決意+",
        "kr": "결의+",
        "skill": "技能4 橫掃",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "強化長槍橫掃反擊判定與騎士團誓約疊層穩定度"
      },
      {
        "key": "depletion",
        "zh": "枯竭+",
        "kr": "고갈+",
        "skill": "技能2 破碎",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "削減目標氣力並附加持續壓制傷害"
      },
      {
        "key": "oath_k",
        "zh": "盟約+",
        "kr": "맹약+",
        "skill": "技能5 士氣振奮",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 12,
          "dmg": 10,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "強化騎士盟約隊伍護盾與攻防協同增益"
      },
      {
        "key": "honor",
        "zh": "名譽+",
        "kr": "명예+",
        "skill": "技能6 騎士團召集",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化召集期間個人與騎士團突擊榮耀傷害"
      }
    ],
    "archer": [
      {
        "key": "anchor",
        "zh": "錨+",
        "kr": "닻+",
        "skill": "技能5 逃脫步伐",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "位移定錨並強化後續射擊節奏，弓手三核心之一（98% 採用）"
      },
      {
        "key": "hawk",
        "zh": "隼+",
        "kr": "매+",
        "skill": "技能4 獵鷹射擊",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "單體無其他敵人時彈射箭矢折返二次打擊目標，首領戰必帶（90% 採用）"
      },
      {
        "key": "storm",
        "zh": "鷹獵+",
        "kr": "몰아침+",
        "skill": "技能2 穿心射擊",
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "消耗全部風層大幅放大穿心射擊最終威力，團本與深淵主力（82% 採用）"
      },
      {
        "key": "lethal",
        "zh": "致命性+",
        "kr": "치명적+",
        "skill": "技能1 箭矢左輪",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 10,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "疾風狀態下施放箭矢左輪時解鎖高暴擊「致命射擊」派生技"
      },
      {
        "key": "agile",
        "zh": "敏捷+",
        "kr": "재빠름+",
        "skill": "技能2 穿心射擊",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "穿心射擊無條件縮短蓄力時間、使用次數+1 並減少冷卻時間"
      },
      {
        "key": "nimble_a",
        "zh": "靈巧+",
        "kr": "날렵함+",
        "skill": "技能3 側步",
        "base": {
          "atk": 0,
          "dmg": 11,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "施放側步時獲得急所迴避與移動速度大幅提升，連動平原流浪者"
      },
      {
        "key": "pursuit_a",
        "zh": "追蹤+",
        "kr": "추적+",
        "skill": "技能4 獵鷹射擊",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "強化獵鷹印記追蹤追擊頻率與遠程鎖定穩定度"
      },
      {
        "key": "escape",
        "zh": "脫身+",
        "kr": "탈출+",
        "skill": "技能5 逃脫步伐",
        "base": {
          "atk": 0,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.9
        },
        "desc": "被破防狀態下仍可強制施放逃脫步伐並立即解除自身破防狀態"
      },
      {
        "key": "spiral",
        "zh": "螺旋+",
        "kr": "나선+",
        "skill": "技能2 穿心射擊",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "S2 新增飾品：簡化循環並強化螺旋穿透範圍效率，自動狩獵首選"
      }
    ],
    "crossbow": [
      {
        "key": "gunpowder",
        "zh": "火藥+",
        "kr": "화약+",
        "skill": "技能2 爆破射擊",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "弩手元素爆破核心：賦予最多 5 名敵人粉塵弱化，受火屬性攻擊引爆範圍重傷"
      },
      {
        "key": "buckshot",
        "zh": "散彈+",
        "kr": "산탄+",
        "skill": "技能5 擴散弩矢",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "近中距離散彈多段集中命中，全賽季主力輸出飾品之一"
      },
      {
        "key": "chain",
        "zh": "連鎖+",
        "kr": "연쇄+",
        "skill": "技能4 狂風弩矢",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "台服 S1 電火連弩核心：狂風弩矢轉為雷屬性，暴擊時釋放連鎖閃電"
      },
      {
        "key": "reversal",
        "zh": "反轉+",
        "kr": "반전+",
        "skill": "技能3 滑步射擊",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "向前滑步並一次裝填 2 個強化弩矢彈匣，自動戰鬥高迴轉首選"
      },
      {
        "key": "crack",
        "zh": "裂隙+",
        "kr": "균열+",
        "skill": "技能1 連射弩矢",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "撕裂目標護甲裂隙，與反轉+搭配構成穩定持續輸出循環"
      },
      {
        "key": "shock",
        "zh": "觸電+",
        "kr": "감전+",
        "skill": "技能6 電擊爆破",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 10,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "注入雷電弩矢賦予持續傷害：感電，並於一定時間內提升暴擊率"
      },
      {
        "key": "jamming",
        "zh": "干擾+",
        "kr": "방해+",
        "skill": "技能3 滑步射擊",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "滑步時向前方廣域扇形散射弩矢，大幅提升多目標清怪傷害"
      },
      {
        "key": "current",
        "zh": "電流+",
        "kr": "전류+",
        "skill": "技能5 擴散弩矢",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "機率過充能不消耗強化彈匣即可施放雷電擴散弩矢並附加感電"
      },
      {
        "key": "piercebolt",
        "zh": "貫穿+",
        "kr": "꿰뚫음+",
        "skill": "技能4 狂風弩矢",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：將狂風弩矢替換為高倍率貫穿射擊，與火藥+、散彈+組成「貫火散」畢業套"
      }
    ],
    "longbow": [
      {
        "key": "ultrasound",
        "zh": "超音波+",
        "kr": "초음파+",
        "skill": "技能3 尋心箭",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "長弓絕對核心：蓄力每階段發射半月形音波衝擊，賦予高頻連打與追擊"
      },
      {
        "key": "whirlwind",
        "zh": "颶風+",
        "kr": "돌개+",
        "skill": "技能4 爆裂射擊",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "強化蓄力範圍旋風爆裂與群體壓制力，S1/S2 主力核心"
      },
      {
        "key": "internalinjury",
        "zh": "內傷+",
        "kr": "내상+",
        "skill": "技能1 破甲箭",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "破甲箭附加造成持續傷害：出血之「內傷」弱化印記（可連動切割+）"
      },
      {
        "key": "focus",
        "zh": "集中+",
        "kr": "집중+",
        "skill": "技能5 烈焰箭",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 6,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "將烈焰箭改為蓄力聚焦轟擊，單點集中爆發大幅提升"
      },
      {
        "key": "shatter_lb",
        "zh": "破碎+",
        "kr": "파쇄+",
        "skill": "技能1 破甲箭",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "破甲箭命中引發周圍衝擊波並提高受波及敵人所受傷害"
      },
      {
        "key": "swallow",
        "zh": "飛燕+",
        "kr": "비연+",
        "skill": "技能2 翼串射",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.9
        },
        "desc": "改善拉弓機動性與翼串射技能銜接速度"
      },
      {
        "key": "collapse_lb",
        "zh": "崩落+",
        "kr": "무너짐+",
        "skill": "技能4 爆裂射擊",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "延長衰弱持續時間並提升技傷，反擊命中時直接使目標破防"
      },
      {
        "key": "tenacious",
        "zh": "頑強+",
        "kr": "끈질김+",
        "skill": "技能2 翼串射",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": -4,
          "uptime": 0.9
        },
        "desc": "投槍支援攻擊分 3 波集中墜落，大幅提高單次技能總傷害"
      },
      {
        "key": "response",
        "zh": "呼應+",
        "kr": "호응+",
        "skill": "技能1 破甲箭",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S2 新增飾品：強化破甲共鳴與後續蓄力重擊狙殺倍率"
      }
    ],
    "mage": [
      {
        "key": "meteor",
        "zh": "隕石+",
        "kr": "운석+",
        "skill": "技能2 火球術",
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "魔法師爆發與破防體系核心：將火球術替換為高倍率「隕石轟擊」"
      },
      {
        "key": "thunderclap",
        "zh": "雷鳴+",
        "kr": "우레+",
        "skill": "技能1 雷擊術",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化雷擊連鎖威力與元素共鳴覆蓋率，全賽季主力"
      },
      {
        "key": "frostthorn",
        "zh": "霜刺+",
        "kr": "서리가시+",
        "skill": "技能3 冰刃術",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "召喚 12 枚旋轉冰片橫掃並分兩波連續射擊目標，S1 單群兼顧核心"
      },
      {
        "key": "landslide",
        "zh": "山崩+",
        "kr": "산사태+",
        "skill": "技能4 念動力",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "發射岩石碎片轟擊並於一定時間內提升對敵元素傷害，自動戰鬥神裝"
      },
      {
        "key": "amplify",
        "zh": "增幅+",
        "kr": "증폭+",
        "skill": "技能5 魔力風暴",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "施放魔力風暴時啟動元素調和並大幅提升元素持續傷害"
      },
      {
        "key": "lightningstrike",
        "zh": "落雷+",
        "kr": "낙뢰+",
        "skill": "技能1 雷擊術",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "連鎖閃電命中處降下重複落雷範圍傷並附加感電（密集怪群極強）"
      },
      {
        "key": "blink",
        "zh": "閃爍+",
        "kr": "깜빡임+",
        "skill": "技能5 魔力風暴",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.9
        },
        "desc": "瞬移至目標處爆發魔力風暴回魔並獲護盾，再施放可引爆護盾後撤"
      },
      {
        "key": "rock",
        "zh": "岩石+",
        "kr": "암석+",
        "skill": "技能4 念動力",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化念動力巨岩重擊破防削韌與單發強擊傷害"
      },
      {
        "key": "icelance",
        "zh": "冰槍+",
        "kr": "빙창+",
        "skill": "技能3 冰刃術",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：將冰刃凝聚為高貫穿冰槍，S2 深淵與團本單體首選"
      }
    ],
    "firemage": [
      {
        "key": "eruption",
        "zh": "噴發+",
        "kr": "분출+",
        "skill": "技能3 閃燃／加農",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "觸發熔岩火波持續噴發灼燒並強化重砲直傷，全賽季固定核心"
      },
      {
        "key": "ash",
        "zh": "灰燼+",
        "kr": "잿더미+",
        "skill": "技能5 爆裂術",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將分散引爆改為集中引爆，大幅拉高單體 BOSS 爆發傷害"
      },
      {
        "key": "blueflame",
        "zh": "青焰+",
        "kr": "청염+",
        "skill": "技能6 煉獄",
        "base": {
          "atk": 8,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "高溫青焰大幅提升終結爆發與灼燒穿透傷害"
      },
      {
        "key": "firepillar",
        "zh": "火柱+",
        "kr": "불기둥+",
        "skill": "技能2 火焰風暴",
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "瞬發爆破火柱、增加連續使用次數並減 CD，單次破防秒王特化"
      },
      {
        "key": "firepower",
        "zh": "火力+",
        "kr": "화력+",
        "skill": "技能3 烈焰加農",
        "base": {
          "atk": 10,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "熱氣 50 以上時僅消耗 5 熱氣即可施放強化型烈焰加農重砲"
      },
      {
        "key": "ignition",
        "zh": "點火+",
        "kr": "발화+",
        "skill": "技能1 急速射擊",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化填充火球點火頻率與灼燒疊層效率"
      },
      {
        "key": "hotwind",
        "zh": "熱風+",
        "kr": "열풍+",
        "skill": "技能2 火焰風暴",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "擴大熱風席捲範圍並提升施法走位流暢度"
      },
      {
        "key": "ember",
        "zh": "火種+",
        "kr": "불씨+",
        "skill": "技能4 火焰護盾",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "維持熱氣火種回復並強化近身反制灼燒傷害"
      },
      {
        "key": "bombard",
        "zh": "轟炸+",
        "kr": "폭격+",
        "skill": "技能1 急速射擊",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：強化主力填充技範圍與連段轟炸頻率"
      }
    ],
    "icemage": [
      {
        "key": "glacier",
        "zh": "冰川+",
        "kr": "빙하+",
        "skill": "技能4 冰封領域",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化領域黑霜與凍結疊層，追加打擊可雙倍疊層（全賽季必帶核心）"
      },
      {
        "key": "icesword",
        "zh": "冰劍+",
        "kr": "빙검+",
        "skill": "技能1 水晶之刃",
        "base": {
          "atk": 6,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "賦予冰法高上限寒冰消耗斬擊手段，S1/S2 衝榜頂配核心"
      },
      {
        "key": "aurora",
        "zh": "極光+",
        "kr": "오로라+",
        "skill": "技能5 冰凍寶珠",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "將引導技改為瞬發脫手爆發並附帶群體減傷護盾"
      },
      {
        "key": "northwind",
        "zh": "北風+",
        "kr": "북풍+",
        "skill": "技能2 冰川斬",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "增加預備使用次數並縮短冷卻，破防與控場極度靈活"
      },
      {
        "key": "crystal_im",
        "zh": "水晶+",
        "kr": "수정+",
        "skill": "技能1 水晶之刃",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化水晶之刃暴擊與寒冰碎片連段觸發"
      },
      {
        "key": "winter",
        "zh": "冬+",
        "kr": "겨울+",
        "skill": "技能6 絕對零度",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化寒冬領域持續壓制與大招凍結爆發傷害"
      },
      {
        "key": "icicle",
        "zh": "冰柱+",
        "kr": "고드름+",
        "skill": "技能3 冰刺襲擊",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "召喚密集冰柱連續墜落，提升多段連擊與破防效率"
      },
      {
        "key": "shard",
        "zh": "碎片+",
        "kr": "파편+",
        "skill": "技能3 冰刺襲擊",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "冰刺碎裂飛濺強化群體寒霜覆蓋與追擊觸發"
      },
      {
        "key": "snowfield",
        "zh": "雪原+",
        "kr": "설원+",
        "skill": "技能5 冰凍寶珠",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：擴大雪原寶珠覆蓋並極致放大冰系追擊聯動"
      }
    ],
    "lightningmage": [
      {
        "key": "flashbolt",
        "zh": "閃光+",
        "kr": "섬광+",
        "skill": "技能2 電磁風暴",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "電擊術士固定核心：瞬發電磁脈衝並加速過充疊層"
      },
      {
        "key": "conduit",
        "zh": "導管+",
        "kr": "도관+",
        "skill": "技能5 過充能",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "穩定維持 22 層過充能高層數與放電節奏，S1/S2 主力核心"
      },
      {
        "key": "ventilation",
        "zh": "喚起+",
        "kr": "환기+",
        "skill": "技能5 過充能",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "單輪破防極限壓縮爆發時的高暴傷競速核心"
      },
      {
        "key": "thunder_lm",
        "zh": "雷霆+",
        "kr": "천둥+",
        "skill": "技能3 雷神之怒",
        "base": {
          "atk": 6,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "強化轟雷重擊倍率與範圍感電震懾傷害"
      },
      {
        "key": "thunderbolt_lm",
        "zh": "霹靂+",
        "kr": "벼락+",
        "skill": "技能1 連鎖閃電",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化連鎖閃電跳躍段數與單點落雷追擊"
      },
      {
        "key": "discharge",
        "zh": "放電+",
        "kr": "방전+",
        "skill": "技能4 電漿斗篷",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "強化電漿斗篷周身持續高頻放電段數（S1 追擊流優選）"
      },
      {
        "key": "forcefield",
        "zh": "力場+",
        "kr": "역장+",
        "skill": "技能4 電漿斗篷",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "展開電磁力場兼顧近身護盾減傷與穩定感電輸出"
      },
      {
        "key": "curtain",
        "zh": "帷幕+",
        "kr": "장막+",
        "skill": "技能6 雷暴降臨",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化雷雲帷幕領域持續時間與範圍感電壓制"
      },
      {
        "key": "thunderstorm",
        "zh": "暴風雨+",
        "kr": "폭풍우+",
        "skill": "技能4 電漿斗篷",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 16,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：大幅強化電漿斗篷傷害與電荷追加打擊機率"
      }
    ],
    "healer": [
      {
        "key": "wave",
        "zh": "波浪+",
        "kr": "물결+",
        "skill": "技能3 生命脈動",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "治癒師採用率 88%+ 絕對核心：擴散脈動波並連動全技能攻補增益"
      },
      {
        "key": "halo",
        "zh": "光輪+",
        "kr": "광륜+",
        "skill": "技能5 召喚光輝",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化光輝召喚體持續輸出與隊伍支援覆蓋"
      },
      {
        "key": "vow_h",
        "zh": "誓約+",
        "kr": "서약+",
        "skill": "技能4 守護",
        "base": {
          "atk": 10,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "強化守護誓約護盾與隊友攻擊增益覆蓋率"
      },
      {
        "key": "suppress",
        "zh": "壓抑+",
        "kr": "억압+",
        "skill": "技能2 幻痛",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "將恐懼轉為暈眩破防，惡夢鑽頭與單刷破防必備"
      },
      {
        "key": "bloom",
        "zh": "開花+",
        "kr": "개화+",
        "skill": "技能1 治癒之光",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "生命之花綻放強化群體瞬補與連擊追傷"
      },
      {
        "key": "throb",
        "zh": "悸動+",
        "kr": "고동침+",
        "skill": "技能3 生命脈動",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "強化生命脈動跳動頻率與精神屬性連段傷害"
      },
      {
        "key": "embrace",
        "zh": "包覆+",
        "kr": "감쌈+",
        "skill": "技能4 守護",
        "base": {
          "atk": 8,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "溫柔光幕包覆隊友提供高額減傷與持續恢復"
      },
      {
        "key": "corona",
        "zh": "光暈+",
        "kr": "빛무리+",
        "skill": "技能5 召喚光輝",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "擴大光暈折射範圍，兼顧團補與神聖範圍傷害"
      },
      {
        "key": "blessing",
        "zh": "加護+",
        "kr": "가호+",
        "skill": "技能4 守護",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 12,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：大幅強化護盾保護力、隊伍增傷與輔助冷卻迴轉"
      }
    ],
    "priest": [
      {
        "key": "judgment",
        "zh": "審判+",
        "kr": "심판+",
        "skill": "技能3 凱爾特十字",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "輸出祭司核心：十字審判持續降下神聖強打與易傷"
      },
      {
        "key": "crusade",
        "zh": "聖戰+",
        "kr": "성전+",
        "skill": "技能4 聖域",
        "base": {
          "atk": 10,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將聖域轉化為攻守兼備的神聖增傷領域"
      },
      {
        "key": "wing",
        "zh": "羽翼+",
        "kr": "날개+",
        "skill": "技能2 神聖之翼",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "持續輸出／自動戰鬥與補職祭司（搭犧牲+、連結+）核心"
      },
      {
        "key": "bond",
        "zh": "連結+",
        "kr": "결속+",
        "skill": "技能1 召喚連結者",
        "base": {
          "atk": 10,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "強化神聖連結隊友增幅與敵方連結 10% 易傷覆蓋"
      },
      {
        "key": "lightbeam",
        "zh": "光束+",
        "kr": "빛줄기+",
        "skill": "技能5 神聖之矛",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "S1 聖矛輸出主力：凝聚貫穿光束大幅提升神聖之矛單發與連段傷害"
      },
      {
        "key": "wheel",
        "zh": "車輪+",
        "kr": "수레바퀴+",
        "skill": "技能3 凱爾特十字",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "轉動神聖光輪擴大十字領域範圍與持續打擊次數"
      },
      {
        "key": "sacrifice",
        "zh": "犧牲+",
        "kr": "희생+",
        "skill": "技能4 聖域",
        "base": {
          "atk": 10,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "純補支援祭司核心：分擔並減免隊友傷害，大幅提升團隊容錯率"
      },
      {
        "key": "benediction",
        "zh": "祝福+",
        "kr": "축복+",
        "skill": "技能6 救贖之光",
        "base": {
          "atk": 12,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "強化救贖祝福隊伍攻防增益與甦生恢復量"
      },
      {
        "key": "execution",
        "zh": "執行+",
        "kr": "집행+",
        "skill": "技能5 神聖之矛",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "S2 新增核心：破防期極限聖矛處決爆發首選（手操最高上限）"
      }
    ],
    "monk": [
      {
        "key": "karma",
        "zh": "因果+",
        "kr": "인과+",
        "skill": "技能1 奔襲",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "修道士突進連擊與真言氣功循環起手必帶核心"
      },
      {
        "key": "thunderclap_m",
        "zh": "雷震+",
        "kr": "뇌정+",
        "skill": "技能2 霹靂打",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "施放霹靂打時必定觸發「頓悟」強化技能，破防與爆發核心"
      },
      {
        "key": "radiance_m",
        "zh": "光輝+",
        "kr": "광휘+",
        "skill": "技能5 化身",
        "base": {
          "atk": 10,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "強化化身期間內在光輝攻擊力增幅與氣場覆蓋（S1 主力核心）"
      },
      {
        "key": "purify",
        "zh": "淨化+",
        "kr": "정화+",
        "skill": "技能3 守護陣",
        "base": {
          "atk": 8,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "守護陣附帶異常狀態淨化與減傷，毒地板高難團本對策首選"
      },
      {
        "key": "retribution",
        "zh": "報應+",
        "kr": "응보+",
        "skill": "技能2 霹靂打",
        "base": {
          "atk": 6,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "消耗力／光／淨化真言解鎖高威力強化技「霹靂掌」（化身翻倍）"
      },
      {
        "key": "tsunami",
        "zh": "海嘯+",
        "kr": "해일+",
        "skill": "技能1 奔襲",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "奔襲掀動神聖氣浪擴大聚怪範圍與多段連打傷害"
      },
      {
        "key": "karmicfire",
        "zh": "業火+",
        "kr": "업화+",
        "skill": "技能4 氣功波",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "將氣功波轉為灼熱業火衝擊，強化中距離持續壓制傷害"
      },
      {
        "key": "consecrate",
        "zh": "祝聖+",
        "kr": "축성+",
        "skill": "技能3 守護陣",
        "base": {
          "atk": 10,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "祝聖守護陣地提升隊伍神聖力回復與攻防增益"
      },
      {
        "key": "lantern",
        "zh": "燈火+",
        "kr": "등불+",
        "skill": "技能5 化身",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 12,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：極致強化信念之燈團隊給傷、攻速與施法加速光環"
      }
    ],
    "darkmage": [
      {
        "key": "restraint",
        "zh": "束縛+",
        "kr": "속박+",
        "skill": "技能2 黑暗之握",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "暗黑術士 S1 核心：強化黑暗之握禁錮範圍與持續侵蝕傷害"
      },
      {
        "key": "temperance",
        "zh": "節制+",
        "kr": "절제+",
        "skill": "技能3 黑槍",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "精準控管憑依儀式資源並強化黑槍連段追擊效率"
      },
      {
        "key": "madness",
        "zh": "狂氣+",
        "kr": "광기+",
        "skill": "技能5 混沌祭儀",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "施放各儀式技能後解鎖強化混沌祭儀，爆發上限核心"
      },
      {
        "key": "corruption",
        "zh": "墮落+",
        "kr": "타락+",
        "skill": "技能4 扭曲聖域",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "引導結束後依引導時長延長扭曲聖域持續時間，S1 主流搭配"
      },
      {
        "key": "naraka",
        "zh": "奈落+",
        "kr": "나락+",
        "skill": "技能4 扭曲聖域",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將扭曲聖域轉為「扭曲誓約」疊層弱化，重施可無損刷新滿層持續時間"
      },
      {
        "key": "abyss_dm",
        "zh": "深淵+",
        "kr": "심연+",
        "skill": "技能1 暗影彈",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化深淵暗影侵蝕擴散與多段連擊填充效率"
      },
      {
        "key": "exploit",
        "zh": "剝削+",
        "kr": "착취+",
        "skill": "技能2 黑暗之握",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "汲取受侵蝕敵人生命力並補回憑依消耗，大幅改善高難續航"
      },
      {
        "key": "highpriest",
        "zh": "祭司長+",
        "kr": "제사장+",
        "skill": "技能6 暗黑降臨",
        "seasons": [
          "S1",
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化暗黑祭司長終極儀式威力與憑依期間全傷增幅"
      },
      {
        "key": "shackle",
        "zh": "拘束+",
        "kr": "구속+",
        "skill": "技能2 黑暗之握",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S2 新增神器：廣域黑暗之握聚敵，越靠近中心承受傷害越高"
      }
    ],
    "bard": [
      {
        "key": "ecstasy",
        "zh": "忘我+",
        "kr": "무아+",
        "skill": "技能4 吟遊詩篇",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "吟遊詩人核心：強化詩篇持續共鳴與自身／隊伍增益節奏"
      },
      {
        "key": "chord",
        "zh": "和弦+",
        "kr": "화음+",
        "skill": "技能3 三重奏",
        "base": {
          "atk": 10,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "強化三重奏和弦共鳴擴散與絕招充能效率（S0/S1 主力核心）"
      },
      {
        "key": "variation",
        "zh": "變奏+",
        "kr": "변주+",
        "skill": "技能6 戰鬥交響曲",
        "base": {
          "atk": 12,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "極速刷大招交響曲的團隊極限增益與爆發核心"
      },
      {
        "key": "deception",
        "zh": "欺瞞+",
        "kr": "기만+",
        "skill": "技能5 裝死",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "保留裝死無敵脫困機制並轉化為高效率妨害增傷"
      },
      {
        "key": "improv",
        "zh": "即興+",
        "kr": "즉흥+",
        "skill": "技能1 旋律衝擊",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "即興變換音符連段，提升填充技能出手速度與追擊率"
      },
      {
        "key": "wit",
        "zh": "機智+",
        "kr": "재치+",
        "skill": "技能2 不諧和音",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "強化不諧和音妨害弱化效果與技能冷卻流暢度"
      },
      {
        "key": "mockery",
        "zh": "嘲弄+",
        "kr": "조롱+",
        "skill": "技能2 不諧和音",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "擴大音波嘲弄妨害範圍並放大目標所受精神傷害"
      },
      {
        "key": "raid_b",
        "zh": "急襲+",
        "kr": "급습+",
        "skill": "技能1 旋律衝擊",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化突襲音刃單發爆發與破防期連段收尾傷害"
      },
      {
        "key": "ensemble",
        "zh": "合奏+",
        "kr": "합주+",
        "skill": "技能3 三重奏",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 12,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：全面升級三重奏團隊合奏增益與音波多段追擊"
      }
    ],
    "dancer": [
      {
        "key": "footstep",
        "zh": "腳步+",
        "kr": "발걸음+",
        "skill": "技能3 前步",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "舞者三神器之一：大幅提升舞步位移流暢度與移動標籤增傷"
      },
      {
        "key": "transition",
        "zh": "轉換+",
        "kr": "전환+",
        "skill": "技能1 自然轉身",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "舞者三神器之一：無縫銜接舞姿轉換並疊加連打段數"
      },
      {
        "key": "applause",
        "zh": "喝采+",
        "kr": "갈채+",
        "skill": "技能5 即興演出",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S0/S1 舞者終曲核心：引爆全場喝采強化即興演出爆發與暴傷"
      },
      {
        "key": "butterfly",
        "zh": "蝴蝶+",
        "kr": "나비+",
        "skill": "技能4 旋轉舞步",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "如蝶翩翩擴展旋轉舞步追擊段數與靈動閃避"
      },
      {
        "key": "passion_d",
        "zh": "熱情+",
        "kr": "정열+",
        "skill": "技能6 終曲華爾滋",
        "base": {
          "atk": 10,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "點燃熱情大幅強化大招終曲爆發與連舞攻擊力"
      },
      {
        "key": "approach",
        "zh": "來臨+",
        "kr": "다가옴+",
        "skill": "技能3 前步",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.92
        },
        "desc": "強化突進貼身舞步距離與起手連段銜接速度"
      },
      {
        "key": "refreshing",
        "zh": "清爽+",
        "kr": "산뜻함+",
        "skill": "技能2 輕快跳躍",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "輕快跳躍解除遲緩並提升自身攻速與技能迴轉"
      },
      {
        "key": "concise",
        "zh": "簡潔+",
        "kr": "간결함+",
        "skill": "技能1 自然轉身",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "精簡舞步前後搖動作，極致提升單位時間連打頻率"
      },
      {
        "key": "cheer",
        "zh": "歡呼+",
        "kr": "환호+",
        "skill": "技能5 即興演出",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 10,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：全面強化即興演出歡呼共鳴與爆發上限"
      }
    ],
    "musician": [
      {
        "key": "tuning",
        "zh": "調律+",
        "kr": "조율+",
        "skill": "技能1 琶音演奏",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "樂師起手核心：調律音階並穩定觸發後續樂章增幅"
      },
      {
        "key": "finale",
        "zh": "終章+",
        "kr": "종장+",
        "skill": "技能5 高潮技巧",
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "樂師必帶爆發核心：大幅強化樂曲終章高潮傷害（可雙疊層）"
      },
      {
        "key": "allegro",
        "zh": "速奏+",
        "kr": "속주+",
        "skill": "技能4 漸強技巧",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "S0/S1 核心：大幅加快演奏讀條與樂章冷卻迴轉速度"
      },
      {
        "key": "charm",
        "zh": "魅惑+",
        "kr": "매혹+",
        "skill": "技能2 小夜曲",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "改走 2・3・5 特化路線時的妨害控場與易傷增幅核心"
      },
      {
        "key": "resonance",
        "zh": "共鳴+",
        "kr": "공명+",
        "skill": "技能3 共鳴樂章",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "擴大音波共鳴範圍與多目標連鎖震盪傷害"
      },
      {
        "key": "duet",
        "zh": "二重奏+",
        "kr": "이중주+",
        "skill": "技能3 共鳴樂章",
        "base": {
          "atk": 10,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "與隊友形成二重奏殘響，同步提升雙人攻擊與追擊表現"
      },
      {
        "key": "philanthropy",
        "zh": "博愛+",
        "kr": "박애+",
        "skill": "技能6 鎮魂交響樂",
        "base": {
          "atk": 10,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.92
        },
        "desc": "強化絕招團隊無敵護盾與全隊增傷支援覆蓋率"
      },
      {
        "key": "omenstar",
        "zh": "凶星+",
        "kr": "흉성+",
        "skill": "技能5 高潮技巧",
        "base": {
          "atk": 6,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "降下凶星音律重擊，強化單體首領破防爆發傷害"
      },
      {
        "key": "circulation",
        "zh": "循環+",
        "kr": "순환+",
        "skill": "技能4 漸強技巧",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：無縫循環樂章技能冷卻並極大化絕招覆蓋率"
      }
    ],
    "thief": [
      {
        "key": "explosion",
        "zh": "爆炸+",
        "kr": "폭발+",
        "skill": "技能3 奇襲",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "盜賊核心：奇襲背刺附帶高倍率爆破與無防備增傷"
      },
      {
        "key": "poisonmist",
        "zh": "毒霧+",
        "kr": "독무+",
        "skill": "技能4 劇毒陷阱",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "S0/S1 核心：擴大劇毒毒霧持續覆蓋並穩定觸發中毒妨害增傷"
      },
      {
        "key": "dusk",
        "zh": "暮色+",
        "kr": "땅거미+",
        "skill": "技能5 隱身",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "強化隱身暮色奇襲暴擊與技能冷卻刷新銜接"
      },
      {
        "key": "throw",
        "zh": "投擲+",
        "kr": "투척+",
        "skill": "技能1 投擲炸彈",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "強化炸彈遠程填充段數與範圍清怪效率"
      },
      {
        "key": "meticulous",
        "zh": "縝密+",
        "kr": "치밀함+",
        "skill": "技能2 毒刃連刺",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "精準刺擊弱點提升暴擊穩定度與連刺傷害"
      },
      {
        "key": "infusion",
        "zh": "注入+",
        "kr": "주입+",
        "skill": "技能2 毒刃連刺",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將高濃度猛毒注入武器，大幅放大中毒持續傷與追擊傷害"
      },
      {
        "key": "cunning",
        "zh": "狡猾+",
        "kr": "교활함+",
        "skill": "技能5 隱身",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "靈活欺敵走位並提升背刺脫戰再切入之爆發傷害"
      },
      {
        "key": "toxicity",
        "zh": "毒性+",
        "kr": "독성+",
        "skill": "技能6 致命毒牙",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "強化終極毒牙侵蝕倍率與目標中毒易傷疊加"
      },
      {
        "key": "trap",
        "zh": "陷阱+",
        "kr": "덫+",
        "skill": "技能4 劇毒陷阱",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：升級連鎖劇毒機關陷阱，單群壓制與異常覆蓋頂配"
      }
    ],
    "dualblade": [
      {
        "key": "thousandneedles",
        "zh": "千針+",
        "kr": "천침+",
        "skill": "技能1 分裂斬",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 16,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "雙刀客絕對核心：分裂斬化為密集千針連打，極致放大追擊收益"
      },
      {
        "key": "whirlwind_db",
        "zh": "旋風+",
        "kr": "회오리+",
        "skill": "技能4 呼嘯狂風",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "強化狂風雙刃迴旋連打判定與聚怪追擊效率（S1/S2 高人氣核心）"
      },
      {
        "key": "fullmoon",
        "zh": "滿月+",
        "kr": "보름달+",
        "skill": "技能2 雙重新月",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將雙重新月升級為滿月圓斬，大幅提升範圍與暴擊穩定度"
      },
      {
        "key": "sprint_db",
        "zh": "疾馳+",
        "kr": "질주+",
        "skill": "技能5 滑翔狂怒",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 6,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "強化高速突進滑翔連斬與機動貼身追擊手感"
      },
      {
        "key": "enhance",
        "zh": "強化+",
        "kr": "강화+",
        "skill": "技能5 滑翔狂怒",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "強化雙刃鬥氣灌注，拉高終結連段爆發傷害"
      },
      {
        "key": "swiftmarch",
        "zh": "速行+",
        "kr": "속행+",
        "skill": "技能3 迅捷步伐",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "極限壓縮技能銜接間隔並提升普攻與移動追擊速度"
      },
      {
        "key": "laceration",
        "zh": "裂傷+",
        "kr": "열상+",
        "skill": "技能2 雙重新月",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "雙刃斬擊撕裂傷口附加持續傷害：創傷／出血（可連動切割+）"
      },
      {
        "key": "basic_db",
        "zh": "基本+",
        "kr": "기본+",
        "skill": "技能3 雙刃連斬",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "特化基本攻擊與雙刀普攻追擊流（搭大師徽章「解放」與解決者+極強）"
      },
      {
        "key": "intersect",
        "zh": "交叉+",
        "kr": "교차+",
        "skill": "技能4 呼嘯狂風",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：強化雙刃交錯十字斬擊速度與追加打擊觸發率"
      }
    ],
    "fighter": [
      {
        "key": "advance",
        "zh": "前進+",
        "kr": "전진+",
        "skill": "技能2 衝刺踢",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "格鬥家全賽季必帶核心（技 2）：突進連段並維持連擊計數"
      },
      {
        "key": "strike",
        "zh": "強擊+",
        "kr": "강격+",
        "skill": "技能5 空翻踢",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "手動格鬥核心（技 5）：空翻踢後搖取消＋迎擊大幅縮短冷卻"
      },
      {
        "key": "passion",
        "zh": "熱血+",
        "kr": "열혈+",
        "skill": "技能6 超載驅動",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "強化超載熱血鬥氣循環，自動戰鬥實測平均 DPS 極高之主力飾品"
      },
      {
        "key": "break",
        "zh": "擊破+",
        "kr": "격파+",
        "skill": "技能4 爆裂拳",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "S0/S1 技能 4 核心破防與高段重拳爆發強化"
      },
      {
        "key": "weak",
        "zh": "弱點+",
        "kr": "약점+",
        "skill": "技能1 蓄力拳",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "技能 1 蓄力拳瞬發並賦予弱點暴露（建議搭配冷卻縮減防具）"
      },
      {
        "key": "leap",
        "zh": "跳躍+",
        "kr": "도약+",
        "skill": "技能3 旋風腿",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "強化騰空躍擊範圍與空中連段銜接流暢度"
      },
      {
        "key": "agility_f",
        "zh": "爆發力+",
        "kr": "순발력+",
        "skill": "技能3 旋風腿",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "瞬間爆發拳腳出手速度並提升閃避反擊機動性"
      },
      {
        "key": "collision",
        "zh": "衝撞+",
        "kr": "충돌+",
        "skill": "技能2 衝刺踢",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "衝刺踢附帶霸體猛烈撞擊與額外破防削韌效果"
      },
      {
        "key": "ascension",
        "zh": "昇天+",
        "kr": "승천+",
        "skill": "技能4 爆裂拳",
        "seasons": [
          "S2"
        ],
        "base": {
          "atk": 6,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "S2 新增核心：爆裂拳追加昇天連擊機率並大幅強化強打暴傷"
      }
    ]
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

  const S2_META_ACC_KEYS = {
    crossbow: ['piercebolt', 'gunpowder', 'buckshot'],
    longbow: ['ultrasound', 'whirlwind', 'response'],
    mage: ['meteor', 'thunderclap', 'icelance'],
    firemage: ['bombard', 'eruption', 'blueflame'],
    icemage: ['glacier', 'snowfield', 'icesword'],
    lightningmage: ['flashbolt', 'thunderstorm', 'conduit'],
    healer: ['wave', 'halo', 'blessing'],
    priest: ['judgment', 'execution', 'crusade'],
    monk: ['lantern', 'thunderclap_m', 'karma'],
    darkmage: ['shackle', 'temperance', 'madness'],
    bard: ['ecstasy', 'ensemble', 'deception'],
    dancer: ['footstep', 'transition', 'cheer'],
    musician: ['tuning', 'finale', 'circulation'],
    thief: ['explosion', 'trap', 'dusk'],
    dualblade: ['thousandneedles', 'intersect', 'whirlwind_db'],
  };

  function getTop3AccIdsForClassSeason(classId, season, preferAuto = false) {
    const accs = CLASS_ACCESSORY_RUNES.filter((r) => r.classId === classId && r.season === season);
    if (classId === 'fighter' && season === 'S2') {
      if (preferAuto) return ['s2_c_fighter_ascension', 's2_c_f_advance10', 's2_c_fighter_passion'];
      return ['s2_c_fighter_ascension', 's2_c_f_advance10', 's2_c_f_strike10'];
    }
    if (season === 'S2' && S2_META_ACC_KEYS[classId]) {
      const wanted = S2_META_ACC_KEYS[classId].map((k) => `s2_c_${classId}_${k}`);
      const valid = wanted.filter((id) => accs.some((r) => r.id === id));
      if (valid.length === 3) return valid;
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
        desc: '雷法過充追擊優化版：保留「霜風+」蓄力引導速度維持疊層循環，徽章採「龜裂之地＋盲眼預言者」65% 高覆蓋搭團本「搖曳火焰」，與飾品「閃光+／放電+」高頻感電追擊完美乘算。',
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
    s1_w_hermit:         { atk: 33, cdr: -9, dmg: 0, speed: 0 },
    s1_w_gladiator:      { dmg: 33, multiDmg: -10 },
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
    s1_a_eternity:       { atk: 10, skillDmg: 15, dmg: 0 },
    s1_a_shadowcorridor: { dmg: 8, procDmg: 14, addDmg: 0 },
    s1_a_closedfate:     { dmg: 6, armorBreakDmg: 10, procDmg: 10, addDmg: 0 },
    s1_a_overwhelming:   { atk: 6, heavyDmg: 6, critRate: 4, dmg: 0, critDmg: 0, uptime: 1.0, awakenDouble: true },
    s1_a_delicate:       { atk: 6, multiDmg: 6, pursuitRate: 4, dmg: 0, addDmg: 0, speed: 0, uptime: 1.0, awakenDouble: true },
    s1_a_blindprophet:   { awakenCdReduce: 38, dmg: 6, cdr: 8, critDmg: 0, speed: 0, uptime: 1.0 },
    s1_a_templar:        { atk: 23, critRate: -8, dmg: 0, addDmg: 0 },
    s1_a_snowmountain:   { pursuitRate: 16, dmg: 4, addDmg: 0 },
    s1_a_wildfire:       { critRate: 14, dmg: 6 },
    s1_a_morningstar:    { cdr: 18, speed: 0 },
    s1_a_fairyflock:     { dmg: 5, cdr: 15, speed: 0 },
    s1_a_phantom:        { atk: 18, armorBreakDmg: 10, dmg: 0 },
    s1_a_assaultcaptain: { atk: 20, armorBreakDmg: 10, dmg: 0 },
    s1_a_fixer:          { basicPursuitRate: 30, castSpd: 24, addDmg: 0, speed: 0 },
    s1_a_gemini:         { atk: 8, dmg: 10, castSpd: 7 },
    s1_a_emerald:        { dmg: 10, cdr: 8, speed: 0 },
    s1_a_elemental:      { procDmg: 14, addDmg: 0 },
    s1_a_sweepingwind:   { dmg: 8, procDmg: 10, addDmg: 0 },

    // S2 Weapons / Emblems / Armors
    s2_w_burningglory:   { atk: 20, dmg: 18, pursuitRate: 12, addDmg: 0 },
    s2_w_suppressed:     { atk: 18, dmg: 24, pursuitRate: 10, addDmg: 0 },
    s2_w_overlord:       { atk: 18, dmg: 14, cdr: 18, speed: 0 },
    s2_e_eternalnight:   { atk: 12, dmg: 10, heavyDmg: 8, multiDmg: 8, critRate: 12, pursuitRate: 14, addDmg: 0, awakenDur: 22, awakenBonus: { atk: 16, dmg: 16 } },
    s2_e_liberation:     { atk: 14, dmg: 16, critDmg: 18, awakenDur: 20, awakenBonus: { atk: 24, dmg: 24, critDmg: 35 } },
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

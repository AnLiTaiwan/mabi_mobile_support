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
    { id: 'warrior_group', name: '戰士系', krName: '전사 계열', icon: '', armorType: '重甲' },
    { id: 'archer_group', name: '弓手系', krName: '궁수 계열', icon: '', armorType: '輕甲' },
    { id: 'mage_group', name: '魔法師系', krName: '마법사 계열', icon: '', armorType: '布衣' },
    { id: 'healer_group', name: '治癒師系', krName: '힐러 계열', icon: '', armorType: '布衣/輕甲' },
    { id: 'bard_group', name: '吟遊詩人系', krName: '음유시인 계열', icon: '', armorType: '輕甲' },
    { id: 'thief_group', name: '盜賊系', krName: '도적 계열', icon: '', armorType: '輕甲' },
  ];

  const CLASSES = [
    // 1. 戰士系 (4)
    {
      id: 'warrior',
      archetype: 'warrior_group',
      name: '戰士',
      krName: '전사',
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
      introSeason: 'S1',
      seasonBadge: 'S1 新職',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
      icon: '',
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
    {"id":"s0_w_thousandswords","season":"S0","star":6,"name":"千把劍","krName":"천 자루 검","slot":"weapon","rarity":"legendary","tags":["劍職層數"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"劍類職業達 40 等每職攻+4%（滿 6 層=+24% 攻，S0 泛用最強攻擊武器）"},
    {"id":"s0_w_forged","season":"S0","star":6,"name":"千錘百鍊","krName":"무수한 담금질","slot":"weapon","rarity":"legendary","tags":["強化"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"裝備強化+10 時攻擊力+12%，強化+15 時額外+8%（合計+20% 攻）"},
    {"id":"s0_w_marvel","season":"S0","star":6,"name":"驚異+","krName":"경이+","slot":"weapon","rarity":"legendary","tags":["冷卻"],"atk":8,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":1,"desc":"基本攻擊命中時全技能冷卻時間縮短 8%（高頻循環職業可沿用至 S1）"},
    {"id":"s0_w_soulreaper","season":"S0","star":6,"name":"靈魂收割者","krName":"영혼 수확자","slot":"weapon","rarity":"legendary","tags":["精神易傷"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"vulnDmg":10,"desc":"攻擊精神持續傷敵人時 10s 內目標受傷+10%，自身給傷+10%（最多 2 層=+20%）"},
    {"id":"s0_w_duel","season":"S0","star":6,"name":"決鬥+","krName":"결투+","slot":"weapon","rarity":"legendary","tags":["單體","缺陷"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"攻擊力+18%，多段命中傷害-6%"},
    {"id":"s0_w_blindrage","season":"S0","star":6,"name":"盲目憤怒","krName":"눈 먼 분노","slot":"weapon","rarity":"legendary","tags":["連擊層數"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.8,"desc":"連擊命中時給傷+2%（最高 12 層=+24%，非連擊命中時解除）"},
    {"id":"s0_w_burst","season":"S0","star":6,"name":"爆裂","krName":"폭렬","slot":"weapon","rarity":"legendary","tags":["直傷"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.9,"desc":"觸發範圍爆炸直接傷害並提升給予傷害"},
    {"id":"s0_w_forgotten","season":"S0","star":6,"name":"遺忘時代","krName":"잊힌 시대","slot":"weapon","rarity":"legendary","tags":["深淵","高給傷"],"atk":0,"dmg":25,"critRate":0,"critDmg":0,"addDmg":0,"speed":-6,"uptime":1,"cdr":-6,"desc":"深淵地獄武器：對敵給予傷害+25%，全技能冷卻時間增加 6%"},
    {"id":"s0_w_thornvine","season":"S0","star":6,"name":"荊棘藤蔓","krName":"가시 덩굴","slot":"weapon","rarity":"legendary","tags":["高給傷"],"atk":0,"dmg":25,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"無發動條件常駐對敵給予傷害+25%，自身受到傷害+25%"},
    {"id":"s0_w_risingmist","season":"S0","star":6,"name":"翻湧迷霧","krName":"차오르는 안개","slot":"weapon","rarity":"legendary","tags":["無傷層數"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"戰鬥中每 2 秒攻擊力+6%（最高 4 層=+24% 攻，受擊時重置）"},
    {"id":"s0_w_ragingwind","season":"S0","star":6,"name":"席捲狂風","krName":"몰아치는 바람","slot":"weapon","rarity":"legendary","tags":["普攻層數"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"基本攻擊時 6 秒內攻擊力+4%（最高 6 層=+24% 攻）"},
    {"id":"s0_w_oldgladiator","season":"S0","star":6,"name":"古劍鬥士","krName":"옛 검투사","slot":"weapon","rarity":"legendary","tags":["受擊層數"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"受到敵人傷害時 6 秒內攻擊力+4%（最高 6 層=+24% 攻）"},
    {"id":"s0_w_fury","season":"S0","star":6,"name":"激怒+","krName":"격노+","slot":"weapon","rarity":"legendary","tags":["週期爆發"],"atk":36,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.35,"desc":"每 10 秒獲得 3 秒攻擊力+36% 爆發增益"},
    {"id":"s0_w_rupture","season":"S0","star":6,"name":"破裂","krName":"파열","slot":"weapon","rarity":"legendary","tags":["出血易傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.95,"vulnDmg":10,"procDmg":6,"desc":"暴擊命中時賦予持續傷害：出血，並使目標 6 秒內受到傷害+10%（CD 3 秒）"},
    {"id":"s0_w_fiercebattle","season":"S0","star":6,"name":"激戰+","krName":"격전+","slot":"weapon","rarity":"legendary","tags":["範圍"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"依周圍 5m 內敵人數量提升對敵給予傷害（最高+20%）"},
    {"id":"s0_w_gale","season":"S0","star":6,"name":"疾風+","krName":"질풍+","slot":"weapon","rarity":"legendary","tags":["直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"procDmg":10,"desc":"對同一目標每攻擊 3 次引發衝擊波對周圍敵人造成額外直傷（CD 1 秒）"},
    {"id":"s0_w_plague","season":"S0","star":6,"name":"疫病+","krName":"역병+","slot":"weapon","rarity":"legendary","tags":["中毒"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.85,"procDmg":8,"desc":"攻擊賦予 5 秒腐敗，持有目標死亡時對周圍擴散中毒持續傷害"},
    {"id":"s0_w_harshwinter","season":"S0","star":6,"name":"凜冽寒冬","krName":"냉혹한 겨울","slot":"weapon","rarity":"legendary","tags":["冰凍強擊"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.9,"procDmg":6,"desc":"強擊命中時賦予持續傷害：冰凍，並使目標 10 秒內移速-50%、攻擊力-10%"},
    {"id":"s0_w_livinglightning","season":"S0","star":6,"name":"活體雷霆","krName":"살아있는 번갯불","slot":"weapon","rarity":"legendary","tags":["感電強擊"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.9,"procDmg":8,"desc":"施放強擊技能後 6 秒內，基本攻擊附加持續傷害：觸電（CD 10 秒）"},
    {"id":"s0_w_burningember","season":"S0","star":6,"name":"燃燒餘燼","krName":"타오르는 불씨","slot":"weapon","rarity":"legendary","tags":["灼燒連擊"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.9,"procDmg":8,"desc":"施放連擊技能後 6 秒內，基本攻擊對最多 4 名敵人附加持續傷害：灼傷"},
    {"id":"s0_w_harmony","season":"S0","star":6,"name":"調和","krName":"조화","slot":"weapon","rarity":"legendary","tags":["元素異常"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.9,"procDmg":7,"desc":"攻擊命中時 35% 機率賦予灼燒、冰凍或感電持續傷害（CD 10 秒）"},
    {"id":"s0_w_lightdark","season":"S0","star":6,"name":"明暗","krName":"명암","slot":"weapon","rarity":"legendary","tags":["神聖暗黑"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.9,"procDmg":7,"desc":"攻擊命中時 35% 機率賦予神聖或暗黑持續傷害（CD 10 秒）"},
    {"id":"s0_w_agony","season":"S0","star":6,"name":"苦惱","krName":"고뇌","slot":"weapon","rarity":"legendary","tags":["複合異常"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.9,"procDmg":7,"desc":"攻擊命中時 35% 機率賦予中毒、出血或精神持續傷害（CD 10 秒）"},
    {"id":"s0_w_magicseeker","season":"S0","star":6,"name":"魔法探究者","krName":"마법 탐구가","slot":"weapon","rarity":"legendary","tags":["深淵","輔助"],"atk":0,"dmg":21,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"深淵地獄武器：使用輔助/生存技能時 7s 給傷+7%（最高 3 層=+21%），該類技傷+5%"},
    {"id":"s0_w_twistedblade","season":"S0","star":6,"name":"扭曲之刃","krName":"뒤틀린 칼날","slot":"weapon","rarity":"legendary","tags":["深淵","暗黑"],"atk":0,"dmg":8,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"深淵地獄武器：施放技能後下一次普攻對周圍 3m 所有敵人賦予持續傷害：暗黑"},
    {"id":"s0_e_dazzling","season":"S0","star":6,"name":"絢爛","krName":"현란함","slot":"emblem","rarity":"legendary","tags":["T0常駐"],"atk":0,"dmg":0,"critRate":10,"critDmg":30,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐暴擊率+10%、暴擊傷害+30%（S0 唯一真神徽章，S1 未出遙遠之光前可續用）"},
    {"id":"s0_e_wise","season":"S0","star":6,"name":"睿智","krName":"지혜로움","slot":"emblem","rarity":"legendary","tags":["冷卻"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":1,"desc":"全技能冷卻時間縮短 18%，法系與高冷卻需求職業首選"},
    {"id":"s0_e_fierce","season":"S0","star":6,"name":"強烈+","krName":"강렬함+","slot":"emblem","rarity":"legendary","tags":["連擊轉強擊"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.65,"heavyDmg":18,"desc":"連擊命中時 5 秒內強擊傷害+18%（CD 10 秒）"},
    {"id":"s0_e_nimble","season":"S0","star":6,"name":"俐落+","krName":"날쌤+","slot":"emblem","rarity":"legendary","tags":["強擊轉連擊"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":4,"speed":10,"uptime":0.65,"multiDmg":18,"desc":"強擊命中時 5 秒內連擊傷害+18%（CD 10 秒）"},
    {"id":"s0_e_ruthless","season":"S0","star":6,"name":"冷酷","krName":"냉혹함","slot":"emblem","rarity":"legendary","tags":["保底暴擊"],"atk":0,"dmg":0,"critRate":14,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"每次攻擊未暴擊時暴擊率+12%（暴擊命中後重置）"},
    {"id":"s0_e_berserk","season":"S0","star":6,"name":"狂暴+","krName":"광폭함+","slot":"emblem","rarity":"legendary","tags":["破防無防備"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.65,"desc":"對敵破防傷害+30%，無防備傷害+18%"},
    {"id":"s0_e_steadfast","season":"S0","star":6,"name":"堅實+","krName":"굳건함+","slot":"emblem","rarity":"legendary","tags":["長線層數"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"攻擊命中後每 15 秒攻擊力與防禦力+1%（最高 10 層=+10% 攻防）"},
    {"id":"s0_e_goddesspower","season":"S0","star":6,"name":"權能","krName":"여신의 권능","slot":"emblem","rarity":"legendary","tags":["深淵","支援"],"atk":13,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"深淵地獄徽章：恢復隊友生命時，目標與自身 12 秒內攻擊力+13%（CD 9 秒）"},
    {"id":"s0_e_goddessgrace","season":"S0","star":6,"name":"加護","krName":"여신의 가호","slot":"emblem","rarity":"legendary","tags":["深淵","爆發"],"atk":0,"dmg":25,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.7,"desc":"深淵地獄徽章：戰鬥開始及施放絕招時，30 秒內對敵給予傷害+25%"},
    {"id":"s0_a_berserkmask","season":"S0","star":6,"name":"狂戰士的面甲","krName":"광전사의 가면","slot":"armor","rarity":"unique","tags":["獨特神裝"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":15,"uptime":1,"desc":"S0 獨特防具：體力 50% 以上時傷害、移速、攻速與技能準備/使用速度+15%（S1 大劍等仍可跨季沿用）"},
    {"id":"s0_a_plainswanderer","season":"S0","star":6,"name":"平原流浪者","krName":"평원 방랑자","slot":"armor","rarity":"legendary","tags":["深淵","位移"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.95,"desc":"深淵地獄防具：使用移動技能時 10 秒內給予傷害+12%、移動速度+30%"},
    {"id":"s0_a_crystal","season":"S0","star":6,"name":"共鳴水晶","krName":"공명하는 수정","slot":"armor","rarity":"legendary","tags":["團本"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"格里斯貝恩團本防具：週期疊加 2%~24% 給傷"},
    {"id":"s0_a_burningheart","season":"S0","star":6,"name":"燃燒之心","krName":"타오르는 심장","slot":"armor","rarity":"legendary","tags":["團本"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.95,"desc":"格里斯貝恩團本防具：最終傷害+12% 並附加火球追加傷害"},
    {"id":"s0_a_giantarm","season":"S0","star":6,"name":"巨人之臂","krName":"거인의 팔","slot":"armor","rarity":"legendary","tags":["團本"],"atk":10,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"格里斯貝恩團本防具：賦予敵人受傷+10% 並增加攻擊力"},
    {"id":"s0_a_spire","season":"S0","star":6,"name":"銀色尖塔","krName":"은빛 첨탑","slot":"armor","rarity":"legendary","tags":["深淵","支援"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"深淵地獄防具：恢復隊友生命時 15s 給傷+5%（最高 3 層=+15%）"},
    {"id":"s0_a_wanderingknight","season":"S0","star":6,"name":"流浪騎士","krName":"방랑 기사","slot":"armor","rarity":"legendary","tags":["深淵","嘲諷"],"atk":8,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"深淵地獄防具：嘲諷敵人時生成 5% 生命護盾並賦予精神與出血持續傷害"},
    {"id":"s0_a_unstable0","season":"S0","star":6,"name":"不穩之力","krName":"불안정한 힘(S0)","slot":"armor","rarity":"legendary","tags":["爆發"],"atk":0,"dmg":30,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.7,"desc":"使用強化消耗品時 20 秒內對敵傷害+30%"},
    {"id":"s0_a_silentwind","season":"S0","star":6,"name":"寂靜之風","krName":"고요한 바람","slot":"armor","rarity":"legendary","tags":["弓系專屬"],"atk":0,"dmg":13,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"弓手系專屬：周圍 3m 內無敵人時，對敵給予傷害+13%"},
    {"id":"s0_a_gambler","season":"S0","star":6,"name":"冷酷勝負師","krName":"냉혹한 승부사","slot":"armor","rarity":"legendary","tags":["異常"],"atk":0,"dmg":10,"critRate":8,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"對持有中毒／出血狀態的敵人提升暴擊與傷害"},
    {"id":"s0_a_manatorrent","season":"S0","star":6,"name":"魔力激流","krName":"마나 격류","slot":"armor","rarity":"legendary","tags":["T1層數"],"atk":14,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"每次施放技能 5 秒內攻擊力+3.5%（最高 4 層=+14% 攻，S0 泛用 T1 防具）"},
    {"id":"s0_a_rockgiant","season":"S0","star":6,"name":"岩石巨人","krName":"바위 거인","slot":"armor","rarity":"legendary","tags":["T1強擊"],"atk":14,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"強擊命中疊加攻+3%（滿 3 層消耗並於 5 秒內攻擊力+20%）"},
    {"id":"s0_a_sneakstrike","season":"S0","star":6,"name":"陰險一擊","krName":"비열한 일격","slot":"armor","rarity":"legendary","tags":["反擊"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.55,"desc":"反擊（Counter）攻擊命中時，4 秒內攻擊力+24%"},
    {"id":"s0_a_torch","season":"S0","star":6,"name":"火炬","krName":"횃불","slot":"armor","rarity":"legendary","tags":["灼燒暴擊"],"atk":0,"dmg":0,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"攻擊持有持續傷害：灼燒的敵人時，5 秒內暴擊率+10%（CD 3 秒，野火前身）"},
    {"id":"s0_a_icebreaker","season":"S0","star":6,"name":"碎冰","krName":"쇄빙","slot":"armor","rarity":"legendary","tags":["冰凍追擊"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"pursuitRate":10,"desc":"攻擊持有持續傷害：冰凍的敵人時，5 秒內追加打擊率+10%（CD 3 秒，雪山前身）"},
    {"id":"s0_a_enlightenment","season":"S0","star":6,"name":"領悟","krName":"깨달음","slot":"armor","rarity":"legendary","tags":["常駐"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"職業等級達 40 以上攻+6%，達 65 以上額外+4%（常駐+10% 攻）"},
    {"id":"s0_a_redpact","season":"S0","star":6,"name":"紅色盟約","krName":"붉은 맹약","slot":"armor","rarity":"legendary","tags":["陣地"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.65,"desc":"攻擊命中於腳下生成 10 秒魔力符文陣，站立其上攻擊力+18%（CD 15 秒）"},
    {"id":"s0_a_blackoath","season":"S0","star":6,"name":"黑色誓約","krName":"검은 서약","slot":"armor","rarity":"legendary","tags":["減傷陣地"],"atk":0,"dmg":4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.65,"desc":"攻擊命中於腳下生成 10 秒保護符文陣，站立其上受到傷害-18%（CD 15 秒）"},
    {"id":"s0_a_downpour","season":"S0","star":6,"name":"猛烈驟雨","krName":"거센 소나기","slot":"armor","rarity":"legendary","tags":["絕招爆發"],"atk":0,"dmg":30,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.4,"desc":"施放絕招時，15 秒內對敵給予傷害+30%"},
    {"id":"s0_a_sacredtraining","season":"S0","star":6,"name":"神聖修養","krName":"신성한 수양","slot":"armor","rarity":"legendary","tags":["治癒系專屬"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"治癒師系專屬：施放輔助技能時 10s 攻擊力與回復力+4%（最高 3 層=+12%）"},
    {"id":"s0_a_thrillingmotif","season":"S0","star":6,"name":"戰慄樂想","krName":"전율하는 악상","slot":"armor","rarity":"legendary","tags":["吟遊系專屬"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"吟遊詩人系專屬：組隊遊玩時常駐攻擊力+12%"},
    {"id":"s0_a_condensedmana","season":"S0","star":6,"name":"濃縮魔力","krName":"응축된 마력","slot":"armor","rarity":"legendary","tags":["法師系專屬"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"魔法師系專屬：持有資源低於 50% 時，攻擊力+15%"},
    {"id":"s0_a_bladebastion","season":"S0","star":6,"name":"刀刃堡壘","krName":"칼날 보루","slot":"armor","rarity":"legendary","tags":["戰士系專屬"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"戰士系專屬：強擊命中時附加該技能威力 20% 的持續傷害：出血"},
    {"id":"s0_a_loomingshadow","season":"S0","star":6,"name":"陰影逼近","krName":"엄습하는 그림자","slot":"armor","rarity":"legendary","tags":["深淵","連擊"],"atk":0,"dmg":9,"critRate":0,"critDmg":0,"addDmg":5,"speed":0,"uptime":0.95,"procDmg":5,"desc":"深淵地獄防具：連擊命中賦予持續傷害：絕望，10s 給傷+3%（最高 3 層=+9%）"},
    {"id":"s0_a_permafrost","season":"S0","star":6,"name":"永久凍土","krName":"영구 동토","slot":"armor","rarity":"legendary","tags":["深淵","寒氣"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":1,"procDmg":8,"desc":"深淵地獄防具：戰鬥中每秒對周圍 4m 內敵人賦予持續傷害：寒氣"},
    {"id":"s0_a_barrenland","season":"S0","star":6,"name":"乾涸之地","krName":"메마른 땅","slot":"armor","rarity":"legendary","tags":["深淵","追擊"],"atk":0,"dmg":9,"critRate":0,"critDmg":0,"addDmg":6,"speed":0,"uptime":0.75,"pursuitRate":6,"desc":"深淵地獄防具：資源低於 50% 時對敵給傷+9%、追加打擊率+6%"},
    {"id":"s0_a_fiercewill","season":"S0","star":6,"name":"兇暴意志","krName":"흉포한 의지","slot":"armor","rarity":"legendary","tags":["深淵","絕招"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.8,"desc":"深淵地獄防具：受擊時 35% 機率獲得絕招計量 9（CD 3 秒）"},
    {"id":"s0_a_stormcloud","season":"S0","star":6,"name":"暴風雲","krName":"폭풍 구름","slot":"armor","rarity":"legendary","tags":["深淵","落雷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"procDmg":10,"desc":"深淵地獄防具：戰鬥中每 15 秒對周圍 8m 最多 6 名敵人降下落雷範圍直傷"},
    {"id":"s0_a_mercenaryking","season":"S0","star":6,"name":"傭兵王","krName":"용병 왕","slot":"armor","rarity":"legendary","tags":["深淵","群戰"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.8,"desc":"深淵地獄防具：依周圍 5m 敵人數提升給傷（最高+12%）並減傷（最高-6%）"},
    {"id":"s0_a_stable","season":"S0","star":6,"name":"穩定+","krName":"안정+","slot":"armor","rarity":"legendary","tags":["常駐"],"atk":11,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"生命值 75% 以上時，攻擊力+11%（黃金原野前身）"},
    {"id":"s0_a_snipe","season":"S0","star":6,"name":"狙擊+","krName":"저격+","slot":"armor","rarity":"legendary","tags":["站樁"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"3 秒內未移動時，攻擊力+15%（沉默之山前身）"},
    {"id":"s0_a_initial","season":"S0","star":6,"name":"初期+","krName":"초기+","slot":"armor","rarity":"legendary","tags":["開場"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.5,"desc":"戰鬥開始時 30 秒內對敵給予傷害+20%"},
    {"id":"s0_a_supernatural","season":"S0","star":6,"name":"超自然+","krName":"초자연+","slot":"armor","rarity":"legendary","tags":["讀條加速"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.85,"castSpd":20,"desc":"施技或普攻時 55% 機率於 5 秒內提升詠唱與蓄力速度+25%"},
    {"id":"s0_a_stormplus","season":"S0","star":6,"name":"風暴+","krName":"폭풍+","slot":"armor","rarity":"legendary","tags":["無防備加速"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":16,"uptime":0.55,"castSpd":20,"desc":"無防備攻擊命中時，5 秒內技能施放速度與攻擊速度+40%"},
    {"id":"s0_a_vampiric","season":"S0","star":6,"name":"吸血+","krName":"흡혈+","slot":"armor","rarity":"legendary","tags":["出血加攻"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"攻擊持有持續傷害：出血的敵人時，8 秒內攻擊力+15%（CD 12 秒，切割+前身）"},
    {"id":"s0_a_erosion0","season":"S0","star":6,"name":"侵蝕+","krName":"침식+","slot":"armor","rarity":"legendary","tags":["暗黑直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.85,"procDmg":8,"desc":"攻擊暗黑持續傷敵人時，依自身賦予弱化數造成額外追加直傷（CD 5 秒）"},
    {"id":"s0_a_frozenplus","season":"S0","star":6,"name":"冰封+","krName":"얼어붙음+","slot":"armor","rarity":"legendary","tags":["冰凍直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊冰凍持續傷敵人時，5 秒後造成 5.2 倍基準傷害的追加傷害（CD 5 秒）"},
    {"id":"s0_a_agonyplus","season":"S0","star":6,"name":"劇痛+","krName":"격통+","slot":"armor","rarity":"legendary","tags":["精神擴散"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊精神持續傷敵人時，對周圍 6m 敵人擴散精神持續傷害（CD 5 秒）"},
    {"id":"s0_a_weakenplus","season":"S0","star":6,"name":"衰弱+","krName":"쇠약+","slot":"armor","rarity":"legendary","tags":["中毒直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊中毒持續傷敵人時，造成額外追加直傷（CD 5 秒）"},
    {"id":"s0_a_offeringplus","season":"S0","star":6,"name":"祭品+","krName":"제물+","slot":"armor","rarity":"legendary","tags":["神聖回復"],"atk":0,"dmg":4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"攻擊神聖持續傷敵人時恢復自身生命值（CD 5 秒）"},
    {"id":"s0_a_protectionplus","season":"S0","star":6,"name":"防護+","krName":"방호+","slot":"armor","rarity":"legendary","tags":["減傷"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"受到的持續傷害減少 20%"},
    {"id":"s0_a_lifeplus","season":"S0","star":6,"name":"生命+","krName":"생명+","slot":"armor","rarity":"legendary","tags":["生存"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"受擊時疊加防禦力與持續生命恢復（最高 10 層）"},
    {"id":"s0_a_citadelplus","season":"S0","star":6,"name":"要塞+","krName":"성채+","slot":"armor","rarity":"legendary","tags":["減傷"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"體力 75% 以上時，受到敵人傷害減少 10%"},
    {"id":"s0_a_brawlplus","season":"S0","star":6,"name":"亂鬥+","krName":"난투+","slot":"armor","rarity":"legendary","tags":["群戰減傷"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"周圍 5m 敵人越多，受到敵人傷害最多減少 15%"},
    {"id":"s0_a_elementalist","season":"S0","star":6,"name":"元素術士","krName":"원소술사","slot":"armor","rarity":"legendary","tags":["元素層數"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"攻擊灼燒／冰凍／感電敵人時各於 9 秒內攻擊力+4%（三系最高+12% 攻）"},
    {"id":"s0_a_polarnight","season":"S0","star":6,"name":"極夜","krName":"극야","slot":"armor","rarity":"legendary","tags":["光暗聯動"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.85,"procDmg":7,"desc":"攻擊持有神聖持續傷的敵人時，額外附加持續傷害：暗黑（CD 3 秒）"},
    {"id":"s0_a_survivalinstinct","season":"S0","star":6,"name":"生存本能","krName":"생존 본능","slot":"armor","rarity":"legendary","tags":["保命"],"atk":0,"dmg":3,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"遭到敵人破防（Break）時，6 秒內受到傷害減少 30%"},
    {"id":"s0_a_endlessvitality","season":"S0","star":6,"name":"無盡活力","krName":"끝없는 활력","slot":"armor","rarity":"legendary","tags":["追擊回血"],"atk":0,"dmg":4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"追加打擊命中時恢復自身 1.3% 生命值（CD 0.5 秒）"},
    {"id":"s0_a_reaction","season":"S0","star":6,"name":"反作用","krName":"반작용","slot":"armor","rarity":"legendary","tags":["反傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":5,"speed":0,"uptime":0.8,"procDmg":5,"desc":"受擊時 50% 機率對周圍 4m 釋放衝擊波直傷（CD 0.5 秒）"},
    {"id":"s0_a_blackflame","season":"S0","star":6,"name":"黑色火焰","krName":"검은 불길","slot":"armor","rarity":"legendary","tags":["反擊異常"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.75,"procDmg":7,"desc":"交叉迎擊附加範圍灼傷，迎擊攻擊附加恐懼持續傷害（CD 各 3 秒）"},
    {"id":"s0_a_winstreak","season":"S0","star":6,"name":"連勝","krName":"연승","slot":"armor","rarity":"legendary","tags":["終結出血"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.7,"procDmg":7,"desc":"終結攻擊命中後下一次攻擊對周圍 3m 附加 30% 傷害量之出血持續傷"},
    {"id":"s0_a_overcharge0","season":"S0","star":6,"name":"過載","krName":"과충전","slot":"armor","rarity":"legendary","tags":["絕招感電"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.65,"procDmg":8,"desc":"使用絕招時 10 秒內每秒對周圍敵人造成 4.8 倍基準傷害的持續傷害：觸電"},
    {"id":"s0_a_poisonmist0","season":"S0","star":6,"name":"毒瘴","krName":"독 안개","slot":"armor","rarity":"legendary","tags":["中毒領域"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":7,"speed":0,"uptime":0.95,"procDmg":7,"desc":"攻擊命中於目標處製造 4 秒毒霧，每秒對 3m 內敵人造成中毒持續傷害（CD 4 秒）"},
    {"id":"s0_a_frozenflame","season":"S0","star":6,"name":"冰封火苗","krName":"얼어붙은 불꽃","slot":"armor","rarity":"legendary","tags":["部位雙效"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.9,"procDmg":8,"desc":"刻印於上衣時普攻 30% 機率賦予灼傷；刻印於下著時技能 30% 機率賦予冰凍（CD 10 秒）"},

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
    {"id":"s1_w_sworddance","season":"S1","star":8,"name":"劍舞+","krName":"검무+","slot":"weapon","rarity":"legendary","tags":["疊層"],"atk":20,"dmg":0,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"疊層：攻擊命中 10s 攻+2%、暴率+1%（滿 10 層=攻+20%、暴率+10%，泛用首選）"},
    {"id":"s1_w_countlesstraces","season":"S1","star":8,"name":"無數軌跡","krName":"무수한 궤적","slot":"weapon","rarity":"legendary","tags":["普攻追擊"],"atk":10,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":14,"uptime":0.95,"basicPursuitRate":30,"castSpd":24,"desc":"常駐攻擊力+10%、基本攻擊速度+30%、基本攻擊追加打擊率+30%（雙刀/盜賊普攻流）"},
    {"id":"s1_w_lastmercy","season":"S1","star":8,"name":"最後慈悲","krName":"마지막 자비","slot":"weapon","rarity":"legendary","tags":["斬殺高攻"],"atk":30,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐攻+20%，攻擊生命 50% 以下敵人時 10s 額外攻+20%（全程平均+30% 攻）"},
    {"id":"s1_w_endlesscycle","season":"S1","star":8,"name":"無盡循環","krName":"끝없는 순환","slot":"weapon","rarity":"legendary","tags":["計數","攻補雙修"],"atk":0,"dmg":6,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.85,"procDmg":12,"accumCount":20,"desc":"計數：恢復隊友 20 次展開 9m 暗黑傷害陣；攻擊敵人 20 次展開 9m 群體治療陣"},
    {"id":"s1_w_demise","season":"S1","star":8,"name":"終焉+","krName":"종언+","slot":"weapon","rarity":"legendary","tags":["高攻層數"],"atk":28,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐攻擊力+24%；疊層：交戰敵人陣亡時 20s 攻+2%（最高 10 層，清怪深淵極強）"},
    {"id":"s1_w_hero","season":"S1","star":8,"name":"英雄","krName":"영웅","slot":"weapon","rarity":"legendary","tags":["全乘區"],"atk":4.3,"dmg":4.3,"critRate":0,"critDmg":4.3,"addDmg":4.3,"speed":0,"uptime":1,"skillDmg":4.3,"heavyDmg":4.3,"multiDmg":4.3,"desc":"攻擊力、連擊、強擊、連段、技能、暴擊傷害與多段傷害全面各+4.3%（多乘區複合增幅）"},
    {"id":"s1_w_tyrant","season":"S1","star":8,"name":"暴君","krName":"폭군","slot":"weapon","rarity":"legendary","tags":["缺陷","高上限"],"atk":0,"dmg":8,"critRate":0,"critDmg":35,"addDmg":0,"speed":0,"uptime":0.95,"desc":"每秒疊加暴擊傷害最高+35%（缺陷：暴擊時失去層數，搭神話「永恆」常駐鎖滿上限）"},
    {"id":"s1_w_celestial","season":"S1","star":8,"name":"天體排列","krName":"천체 정렬","slot":"weapon","rarity":"legendary","tags":["疊層"],"atk":18,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"疊層：開戰即獲 3 層，隨戰鬥時間疊滿 6 層達攻+18%、給傷+18% 並觸發追加攻擊"},
    {"id":"s1_w_goldenemblem","season":"S1","star":8,"name":"金色紋章","krName":"금빛 문장","slot":"weapon","rarity":"legendary","tags":["暴擊層數"],"atk":18,"dmg":8,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"S1 後期新增傳說武器：穩定提供攻擊力、給予傷害與暴擊增益（與劍舞+並列高採用泛用武器）"},
    {"id":"s1_e_distantlight","season":"S1","star":8,"name":"遙遠之光","krName":"아득한 빛","slot":"emblem","rarity":"legendary","tags":["覺醒","T0畢業"],"atk":0,"dmg":5,"critRate":11,"critDmg":25,"addDmg":0,"speed":0,"uptime":1,"desc":"S1 全職 T0 畢業徽章：覺醒 20s 暴率+20%、暴傷+50%（CD 90s）；常駐暴率+5%、暴傷+10%、給傷+5%"},
    {"id":"s1_e_mountainlord","season":"S1","star":8,"name":"山脈君主","krName":"산맥 군주","slot":"emblem","rarity":"legendary","tags":["覺醒","強擊"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":8,"speed":8,"uptime":1,"desc":"覺醒 20s 強擊傷害+60% 並每 3s 附加額外直傷（CD 90s）；常駐強擊傷+8%、技能速度+8%"},
    {"id":"s1_e_archmage","season":"S1","star":8,"name":"大魔法師","krName":"대마법사","slot":"emblem","rarity":"legendary","tags":["覺醒","施法"],"atk":14,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":20,"uptime":1,"desc":"覺醒 20s 攻+45%、施法速度+25%（CD 90s）；常駐技能/詠唱蓄力速度+14%、蓄力技傷+14%"},
    {"id":"s1_e_crackedearth","season":"S1","star":8,"name":"龜裂之地","krName":"갈라진 땅","slot":"emblem","rarity":"legendary","tags":["覺醒","追擊"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":18,"speed":0,"uptime":1,"desc":"覺醒長達 35s 追加打擊率+30% 且追擊後附帶 18% 先行傷害追擊；常駐追加打擊率+12%"},
    {"id":"s1_e_shatteredsky","season":"S1","star":8,"name":"破碎天空","krName":"부서진 하늘","slot":"emblem","rarity":"legendary","tags":["覺醒","連擊"],"atk":0,"dmg":15,"critRate":10,"critDmg":18,"addDmg":0,"speed":0,"uptime":1,"desc":"覺醒 20s 連擊傷害+60% 並每 0.5s 觸發追加直傷（CD 90s）；常駐連擊傷+8%、冷卻恢復+8%"},
    {"id":"s1_e_guidinglight","season":"S1","star":8,"name":"引導之光","krName":"인도하는 빛","slot":"emblem","rarity":"legendary","tags":["支援"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"施放絕招賦予 15m 隊友 15s 攻+8%；恢復隊友時自身 15s 攻擊力+20%（治癒/祭司支援向）"},
    {"id":"s1_e_predator","season":"S1","star":8,"name":"無情掠食者","krName":"무자비한 포식자","slot":"emblem","rarity":"legendary","tags":["覺醒","重置CD"],"atk":0,"dmg":21,"critRate":0,"critDmg":0,"addDmg":0,"speed":12,"uptime":1,"awakenDur":20,"awakenBonus":{"skillDmg":55,"cdr":25},"desc":"無防備攻擊時覺醒 20s 技能傷害+55% 並重置全技能冷卻（CD 90s）；常駐給予傷害+21%"},
    {"id":"s1_e_purepower","season":"S1","star":8,"name":"純粹之力","krName":"순수한 힘","slot":"emblem","rarity":"legendary","tags":["絕招爆發"],"atk":0,"dmg":27,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.65,"cdr":10,"desc":"施放絕招時 30 秒內對敵給予傷害+27%，常駐絕招計量獲得量+20%"},
    {"id":"s1_e_scatteringblade","season":"S1","star":8,"name":"飛舞之劍","krName":"흩날리는 검","slot":"emblem","rarity":"legendary","tags":["覺醒","普攻追擊"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":14,"uptime":1,"basicPursuitRate":24,"castSpd":20,"awakenDur":35,"awakenBonus":{"atk":55,"castSpd":16,"basicPursuitRate":20},"desc":"覺醒 35s 攻+55%、普攻速+20%、普攻追擊+20%（CD 90s）；常駐普攻速度+24%、普攻追擊率+24%"},
    {"id":"s1_e_moltenearth","season":"S1","star":8,"name":"熔化大地","krName":"녹아내린 대지","slot":"emblem","rarity":"legendary","tags":["覺醒","直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":1,"procDmg":10,"awakenDur":20,"awakenBonus":{"procDmg":28},"desc":"常駐每 5 秒對 5m 內最近目標造成 11.8 倍基準傷害；攻擊 50% 機率覺醒 20s 發動週期變為 1 秒範圍直傷（CD 90s）"},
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
    {"id":"s1_a_lightningwhip","season":"S1","star":8,"name":"雷電之鞭","krName":"번개 채찍","slot":"armor","rarity":"legendary","tags":["團本","感電"],"raidExclusiveGroup":"s1_tabartas","atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":15,"speed":6,"uptime":0.9,"procDmg":15,"desc":"塔巴勒塔斯團本符文（巨神碎片唯一互斥）：攻擊時 15s 給傷+9% 並依充電額外增傷；電力≥100 施放覺醒或絕招時揮舞鎖鏈直傷"},
    {"id":"s1_a_dawn","season":"S1","star":8,"name":"黎明+","krName":"여명+","slot":"armor","rarity":"legendary","tags":["疊層","高攻"],"atk":21,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"疊層：每次施放技能 10 秒內攻擊力+3.5%（最高 6 層=+21% 攻，各層獨立計時）"},
    {"id":"s1_a_twilight","season":"S1","star":8,"name":"黃昏","krName":"황혼","slot":"armor","rarity":"legendary","tags":["疊層"],"atk":0,"dmg":22.4,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"疊層：每次攻擊命中 8 秒內給傷+1.4%（最高 16 層=+22.4% 給傷）"},
    {"id":"s1_a_rockwatcher","season":"S1","star":8,"name":"岩石監視者","krName":"바위 감시자","slot":"armor","rarity":"legendary","tags":["計數","強擊"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.82,"accumCount":7,"desc":"計數：強擊命中 7 次後，6 秒內攻擊力+22%"},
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
    {"id":"s1_a_settingmoon","season":"S1","star":8,"name":"西沉之月","krName":"저무는 달","slot":"armor","rarity":"legendary","tags":["疊層","長線"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"疊層：常駐攻防+6%，開戰後每 30 秒攻防再+2%（最高 10 層=共+26% 攻防）"},
    {"id":"s1_a_earthrumble","season":"S1","star":8,"name":"地鳴","krName":"땅울림","slot":"armor","rarity":"legendary","tags":["速刷爆發"],"atk":20,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"常駐攻+8%；開戰額外攻+30%（每 3 秒遞減 2%，短戰速刷極強）"},
    {"id":"s1_a_templar","season":"S1","star":8,"name":"神殿騎士","krName":"신전 기사","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":-8,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐攻擊力+23%（缺陷：暴擊率-8%，搭配神話「永恆」可完全消除缺陷）"},
    {"id":"s1_a_royalguard","season":"S1","star":8,"name":"近衛兵+","krName":"근위병+","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":-7,"uptime":1,"cdr":-7,"desc":"常駐攻擊力+23%（缺陷：冷卻恢復速度-7%，搭配神話「永恆」可消除缺陷）"},
    {"id":"s1_a_silentmountain","season":"S1","star":8,"name":"沉默之山","krName":"침묵하는 산","slot":"armor","rarity":"legendary","tags":["站樁"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.78,"desc":"5 秒內未移動時，攻擊力+22%（遠程站樁輸出向）"},
    {"id":"s1_a_desperate","season":"S1","star":8,"name":"拚死+","krName":"필사+","slot":"armor","rarity":"legendary","tags":["背水"],"atk":22,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.8,"desc":"常駐攻+10%；生命降至 50% 以下時 20 秒內額外攻+20%（CD 15 秒）"},
    {"id":"s1_a_ruin","season":"S1","star":8,"name":"毀滅+","krName":"파멸+","slot":"armor","rarity":"legendary","tags":["絕招爆發"],"atk":25,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.6,"desc":"施放絕招時，20 秒內攻擊力+25%"},
    {"id":"s1_a_archon","season":"S1","star":8,"name":"執政官","krName":"집정관","slot":"armor","rarity":"legendary","tags":["缺陷","高攻"],"atk":23,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":-8,"uptime":1,"castSpd":-8,"desc":"常駐攻擊力+23%（缺陷：技能速度與詠唱蓄力速度-8%，搭「永恆」可消除缺陷）"},
    {"id":"s1_a_morningstar","season":"S1","star":8,"name":"晨星","krName":"새벽별","slot":"armor","rarity":"legendary","tags":["疊層","冷卻"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":18,"uptime":0.9,"desc":"疊層：施技 8 秒內冷卻恢復速度+3%（最多 6 層=+18%，技能循環流必搭）"},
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
    {"id":"s1_a_commander","season":"S1","star":8,"name":"指揮官","krName":"지휘관","slot":"armor","rarity":"legendary","tags":["多判層數"],"atk":22.5,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"強擊／連擊／無防備／暴擊／追擊命中各給 8s 攻+4.5%（最高 5 層=+22.5% 攻）"},
    {"id":"s1_a_punishment","season":"S1","star":8,"name":"懲戒+","krName":"응징+","slot":"armor","rarity":"legendary","tags":["續航加攻"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐攻擊力+12%，交戰中敵人陣亡時恢復自身生命值"},
    {"id":"s1_a_obsession","season":"S1","star":8,"name":"執念+","krName":"집념+","slot":"armor","rarity":"legendary","tags":["詠唱蓄力"],"atk":0,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":20,"uptime":1,"castSpd":25,"desc":"常駐詠唱與蓄力速度+25%、對敵給予傷害+10%（蓄力／法系高適配防具）"},
    {"id":"s1_a_pulverize","season":"S1","star":8,"name":"粉碎+","krName":"분쇄+","slot":"armor","rarity":"legendary","tags":["無防備爆發"],"atk":6,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.85,"desc":"常駐攻+6%；無防備攻擊命中時 10 秒內對敵給予傷害+28%"},
    {"id":"s1_a_gemini","season":"S1","star":8,"name":"雙子星","krName":"쌍둥이 별","slot":"armor","rarity":"legendary","tags":["疊層"],"atk":10,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":7,"uptime":0.95,"desc":"「疊層」疊層效果觸發時額外+1 次，常駐詠唱／蓄力與技能使用速度+7%"},
    {"id":"s1_a_verdantholtree","season":"S1","star":8,"name":"蒼翠巨木","krName":"푸른 거목","slot":"armor","rarity":"legendary","tags":["計數","技傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.88,"skillDmg":22,"accumCount":5,"desc":"計數：每施放技能 5 次至戰鬥結束技能傷害+2.2%（最高 10 層=+22% 技傷）"},
    {"id":"s1_a_darkomen","season":"S1","star":8,"name":"黑暗預兆","krName":"어두운 징조","slot":"armor","rarity":"legendary","tags":["疊層","長線"],"atk":9,"dmg":9,"critRate":9,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"desc":"疊層：每次施放絕招永久提升攻／暴率／給傷+0.6%（最高 30 層，搭雙子星加速）"},
    {"id":"s1_a_fairyflock","season":"S1","star":8,"name":"妖精群","krName":"요정 무리","slot":"armor","rarity":"legendary","tags":["計數","冷卻"],"atk":0,"dmg":5,"critRate":0,"critDmg":0,"addDmg":0,"speed":15,"uptime":0.95,"accumCount":7,"desc":"計數：每施放技能 7 次，全技能冷卻時間直接減少 2.1 秒（CD 3 秒）"},
    {"id":"s1_a_crystalpetal","season":"S1","star":8,"name":"水晶花瓣","krName":"수정 꽃잎","slot":"armor","rarity":"legendary","tags":["計數","暴擊"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"accumCount":6,"desc":"計數：暴擊命中 6 次後下一擊附加直傷，並使自身 10 秒內攻擊力+12%（CD 3 秒）"},
    {"id":"s1_a_wooddeer","season":"S1","star":8,"name":"木鹿","krName":"나무 사슴","slot":"armor","rarity":"legendary","tags":["計數","追擊"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"accumCount":6,"desc":"計數：追加打擊 6 次後下一擊附加直傷，並使自身 10 秒內攻擊力+12%（CD 4 秒）"},
    {"id":"s1_a_emerald","season":"S1","star":8,"name":"翡翠森林","krName":"에메랄드 숲","slot":"armor","rarity":"legendary","tags":["計數"],"atk":0,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":6,"uptime":0.95,"desc":"「計數」條件每次達成時視為 2 次（需 N 次→只需 ⌈N/2⌉ 次，加速岩石監視者／巨木／妖精群／花瓣／木鹿／聖所／無盡循環），常駐給傷+10%"},
    {"id":"s1_a_immortal","season":"S1","star":8,"name":"不死","krName":"불사","slot":"armor","rarity":"legendary","tags":["常駐","保命"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"常駐對敵傷害+18%＋每 180 秒抵擋 1 次致死攻擊、大量回血並 3 秒減傷 80%"},
    {"id":"s1_a_brawler","season":"S1","star":8,"name":"鬥士","krName":"싸움꾼","slot":"armor","rarity":"legendary","tags":["近戰常駐"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"周圍 6m 內有敵人時對敵給傷+12%~16%、減傷 8%~12%（3 名敵人達上限）"},
    {"id":"s1_a_plunderer","season":"S1","star":8,"name":"掠奪者","krName":"약탈자","slot":"armor","rarity":"legendary","tags":["追擊回血"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":1,"pursuitRate":10,"desc":"常駐追加打擊率+10%，追加打擊命中時恢復自身生命（CD 1 秒）"},
    {"id":"s1_a_elemental","season":"S1","star":8,"name":"元素調和","krName":"원소 조화","slot":"armor","rarity":"legendary","tags":["三系直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":15,"speed":0,"uptime":0.95,"desc":"每 5 秒向前方 10m 發射火／冰／電三屬性投射物造成直傷"},
    {"id":"s1_a_approachingdeath","season":"S1","star":8,"name":"迫近的死亡","krName":"다가오는 죽음","slot":"armor","rarity":"legendary","tags":["遠程直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":13,"speed":0,"uptime":0.9,"procDmg":13,"desc":"每 10 秒發射緩速暗黑球體，依飛行距離成比例放大直傷（18m 達最大倍率）"},
    {"id":"s1_a_forgottensanctum","season":"S1","star":8,"name":"被遺忘的聖所","krName":"잊힌 성소","slot":"armor","rarity":"legendary","tags":["計數","彈幕"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":14,"speed":0,"uptime":0.85,"procDmg":14,"accumCount":60,"desc":"計數：施技或普攻滿 60 次時，5 秒內每 0.1 秒向周圍亂射元素箭矢彈幕"},
    {"id":"s1_a_windcage","season":"S1","star":8,"name":"風之箭","krName":"바람 화살","slot":"armor","rarity":"legendary","tags":["移動直傷"],"atk":0,"dmg":0,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"移動 10m 後，下次攻擊發射風之箭造成 12.7 倍基準傷害，並使 10 秒內移動速度+20%（每 10 秒最多 2 次）"},
    {"id":"s1_a_outlaw","season":"S1","star":8,"name":"無法者","krName":"무법자","slot":"armor","rarity":"legendary","tags":["缺陷"],"atk":0,"dmg":16,"critRate":10,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"每 5 秒提升給予傷害+16%、暴擊率+10%（缺陷：機率下降，搭神話「永恆」穩定滿收益）"},
    {"id":"s1_a_skyfurnace","season":"S1","star":8,"name":"天穹熔爐","krName":"천공의 화로","slot":"armor","rarity":"legendary","tags":["疊層","絕招"],"atk":10,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.78,"desc":"常駐攻+10%；累積戰鬥層數（滿 8 層）施放絕招時獲得最高+28% 給予傷害爆發"},
    {"id":"s1_a_hunter","season":"S1","star":8,"name":"獵人","krName":"사냥꾼","slot":"armor","rarity":"legendary","tags":["單體狩獵"],"atk":0,"dmg":15,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.82,"desc":"鎖定目標持續交戰時提供給予傷害加成（S1 巴里深淵追加防具）"},
    {"id":"s1_a_wedge","season":"S1","star":8,"name":"楔子","krName":"쐐기","slot":"armor","rarity":"legendary","tags":["無防備破甲"],"atk":0,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.75,"armorBreakDmg":10,"desc":"無防備攻擊命中時提升給予傷害，並賦予防具破壞（敵受傷+10%，不疊加）"},
    {"id":"s1_a_breeze","season":"S1","star":8,"name":"微風","krName":"산들바람","slot":"armor","rarity":"legendary","tags":["輕快循環"],"atk":12,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.92,"castSpd":10,"desc":"S1 後期新增防具：提升攻擊力與技能施放流暢度（符文之語「平息之風」組件）"},
    {"id":"s1_a_treebark","season":"S1","star":8,"name":"樹皮","krName":"나무 껍질","slot":"armor","rarity":"legendary","tags":["攻防常駐"],"atk":0,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"S1 後期新增高評價防具：兼具穩定給予傷害提升與減傷韌性（無負面副作用）"},
    {"id":"s1_a_pouringflame","season":"S1","star":8,"name":"傾瀉烈焰","krName":"쏟아진 불길","slot":"armor","rarity":"legendary","tags":["強擊","火傷"],"atk":0,"dmg":12,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.9,"procDmg":10,"desc":"S1 後期新增防具：累積觸發傾瀉烈焰追加火系傷害與增傷（可與雙子星聯動）"},
    {"id":"s1_a_spelltangle","season":"S1","star":8,"name":"咒文繩結","krName":"주문 매듭","slot":"armor","rarity":"legendary","tags":["高攻"],"atk":24,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"ultGauge":-15,"desc":"攻擊力+24%，絕招量條獲得量減少 15%"},
    {"id":"s1_a_forgedlight","season":"S1","star":8,"name":"鍛造之光","krName":"단조된 빛","slot":"armor","rarity":"legendary","tags":["強化增幅"],"atk":18,"dmg":6,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"S1 後期新增防具：隨裝備刻印強化階段穩定放大攻擊力與給予傷害"},
    {"id":"s1_a_basic","season":"S1","star":8,"name":"基本技","krName":"기본기","slot":"armor","rarity":"legendary","tags":["兌換萬用"],"atk":15,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"S1 兌換保底防具：無任何條件常駐攻擊力+15%（非唯一效果，新手過渡萬用）"},

    // ==================== S2 賽季（★10 傳說 / 神話・韓服 278 種完整對齊） ====================
    {"id":"s2_w_flamecrest","season":"S2","star":10,"name":"火焰刻印紋章","krName":"불꽃으로 새긴 문장","slot":"weapon","rarity":"mythic","tags":["神話","火之印章"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":14,"speed":15,"uptime":1,"cdr":15,"procDmg":14,"desc":"神話武器：開戰啟動火之印章提升給予傷害與冷卻恢復；夜之痕跡達標時永久強化並噴發火浪直傷"},
    {"id":"s2_w_death","season":"S2","star":10,"name":"死亡","krName":"죽음","slot":"weapon","rarity":"mythic","tags":["神話","大獎"],"atk":24,"dmg":22,"critRate":0,"critDmg":24,"addDmg":0,"speed":0,"uptime":0.95,"desc":"神話大獎武器：大幅提升攻擊力與暴擊傷害（無法受免死符文保護，倒地復活後短暫降攻）"},
    {"id":"s2_w_rockblade","season":"S2","star":10,"name":"岩石刀刃","krName":"바위 칼날","slot":"weapon","rarity":"legendary","tags":["T0層數"],"atk":26,"dmg":0,"critRate":18,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"韓服 S2 泛用採用率第一：攻擊命中疊加攻擊力與暴擊率（S2 版劍舞+，最高 30 層獨立計時）"},
    {"id":"s2_w_giantrage","season":"S2","star":10,"name":"巨大憤怒","krName":"거대한 분노","slot":"weapon","rarity":"legendary","tags":["強擊層數"],"atk":0,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"skillDmg":24,"desc":"大劍首選武器：常駐對敵給傷提升，強擊命中疊加最高 4 層技能傷害（非強擊命中重置）"},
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
    {"id":"s2_a_zeal","season":"S2","star":10,"name":"熱意+","krName":"열의+","slot":"armor","rarity":"legendary","tags":["高頻層數"],"atk":18,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":10,"uptime":0.95,"castSpd":10,"desc":"高頻主技能連發職（騎士／修道士／格鬥）核心防具：持續施技維持高攻速與增傷"},
    {"id":"s2_a_boilingblood","season":"S2","star":10,"name":"沸騰之血","krName":"끓는 피","slot":"armor","rarity":"legendary","tags":["強擊核心"],"atk":18,"dmg":0,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"heavyDmg":22,"desc":"大劍採用率 85%+ 固定核心：大幅強化強擊傷害與近戰狂暴攻擊力"},
    {"id":"s2_a_razorwind","season":"S2","star":10,"name":"凜冽寒風","krName":"칼바람","slot":"armor","rarity":"legendary","tags":["破防無防備"],"atk":16,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"戰士採用率 84%+ 固定核心：強化破防效率與無防備爆發傷害"},
    {"id":"s2_a_hungryghost","season":"S2","star":10,"name":"餓鬼","krName":"아귀","slot":"armor","rarity":"legendary","tags":["近戰高攻"],"atk":24,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"劍術士／戰士採用率 70%+ 主力防具：高穩定攻擊力與近身撕裂增傷"},
    {"id":"s2_a_stargazer","season":"S2","star":10,"name":"仰望星辰","krName":"별바라기","slot":"armor","rarity":"legendary","tags":["龍紋章套"],"atk":12,"dmg":12,"critRate":12,"critDmg":18,"addDmg":0,"speed":0,"uptime":0.95,"desc":"龍之紋章套裝核心：補強暴擊率與暴擊傷害（與「不滅之火」／「冰爪」成套聯動）"},
    {"id":"s2_a_undyingfire","season":"S2","star":10,"name":"不滅之火","krName":"잠들지 않는 불","slot":"armor","rarity":"legendary","tags":["龍紋章套"],"atk":18,"dmg":16,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.95,"procDmg":8,"desc":"龍之紋章套裝搭檔：與「仰望星辰」成套啟用時大幅提升持續火系增傷與攻擊力"},
    {"id":"s2_a_iceclaw","season":"S2","star":10,"name":"冰爪","krName":"얼음 발톱","slot":"armor","rarity":"legendary","tags":["龍紋章套"],"atk":14,"dmg":16,"critRate":0,"critDmg":0,"addDmg":12,"speed":0,"uptime":0.95,"pursuitRate":12,"desc":"龍之紋章冰系搭檔：與「仰望星辰」搭配強化寒霜追擊與技能增傷"},
    {"id":"s2_a_lightray","season":"S2","star":10,"name":"光芒+","krName":"빛살+","slot":"armor","rarity":"legendary","tags":["遠程連射"],"atk":16,"dmg":18,"critRate":0,"critDmg":0,"addDmg":10,"speed":0,"uptime":0.95,"pursuitRate":10,"desc":"弓手固定高採用防具：同時強化一般狩獵與破防王戰之連射追擊輸出"},
    {"id":"s2_a_victory","season":"S2","star":10,"name":"勝戰","krName":"승전","slot":"armor","rarity":"legendary","tags":["擊殺層數"],"atk":20,"dmg":10,"critRate":0,"critDmg":12,"addDmg":0,"speed":0,"uptime":0.9,"desc":"擊殺與多段交戰累積攻擊力與最高+12% 暴擊傷害（持續 30 分鐘，深淵衝榜神裝）"},
    {"id":"s2_a_dawnlight","season":"S2","star":10,"name":"曙光","krName":"서광","slot":"armor","rarity":"legendary","tags":["均衡常駐"],"atk":18,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.95,"cdr":8,"desc":"穩定提供攻擊力、給予傷害與技能冷卻流暢度的泛用 ★10 防具"},
    {"id":"s2_a_endlessgreed","season":"S2","star":10,"name":"無盡的貪婪","krName":"무한한 탐욕","slot":"armor","rarity":"legendary","tags":["詛咒高傷"],"atk":18,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":-4,"uptime":0.95,"cdr":-4,"desc":"S2 高增傷詛咒系防具：提供極高技能與給予傷害（搭神話「無形」可消除減速副作用）"},
    {"id":"s2_a_opalchalice","season":"S2","star":10,"name":"蛋白石聖杯","krName":"오팔 성배","slot":"armor","rarity":"legendary","tags":["層數暴傷"],"atk":16,"dmg":0,"critRate":0,"critDmg":28,"addDmg":0,"speed":0,"uptime":0.95,"desc":"全模式萬用：加攻＋施技疊層（最高 5 層）大幅提升暴擊傷害"},
    {"id":"s2_a_boneseal","season":"S2","star":10,"name":"骨之印章","krName":"뼈 인장","slot":"armor","rarity":"legendary","tags":["元素強打"],"atk":12,"dmg":22,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"火焰術士與強打元素職固定核心增傷防具"},
    {"id":"s2_a_sealmage","season":"S2","star":10,"name":"封印術士","krName":"봉인술사","slot":"armor","rarity":"legendary","tags":["蓄力詠唱"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":14,"uptime":0.95,"desc":"大劍（74% 採用率）與法系必帶：大幅提升詠唱／蓄力速度與技能傷害"},
    {"id":"s2_a_successor","season":"S2","star":10,"name":"繼承者","krName":"계승자","slot":"armor","rarity":"legendary","tags":["層數技傷"],"atk":0,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"常駐給傷＋施技疊加最高 5 層技能傷害循環（劍術士／法系主力）"},
    {"id":"s2_a_basicplus","season":"S2","star":10,"name":"基本技+","krName":"기본기+","slot":"armor","rarity":"legendary","tags":["兌換萬用"],"atk":0,"dmg":20,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":1,"desc":"S2 兌換無條件常駐對敵給予傷害+20%（高星級保底過渡極佳）"},
    {"id":"s2_a_dignity","season":"S2","star":10,"name":"威嚴","krName":"위엄","slot":"armor","rarity":"legendary","tags":["守護熟練"],"atk":16,"dmg":18,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"持有戰鬥熟練：守護（戰士／騎士／冰法）時攻+16%、無防備傷+32%、受傷-5%"},
    {"id":"s2_a_pride","season":"S2","star":10,"name":"自豪","krName":"긍지","slot":"armor","rarity":"legendary","tags":["支援熟練"],"atk":25,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"持有戰鬥熟練：支援（修道士／治癒／祭司／詩人）時攻+25%、回復+10%＋防具破壞 10%"},
    {"id":"s2_a_guardian","season":"S2","star":10,"name":"守護者","krName":"수호자","slot":"armor","rarity":"legendary","tags":["護盾穩傷"],"atk":20,"dmg":12,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"提供穩定護盾與高額攻擊／破防期輸出加成（劍術士／近戰鑽頭高配）"},
    {"id":"s2_a_lighthouse","season":"S2","star":10,"name":"燈塔看守者","krName":"등대지기","slot":"armor","rarity":"legendary","tags":["單體競速"],"atk":18,"dmg":16,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"惡夢鑽頭與單體王戰高採用增傷防具"},
    {"id":"s2_a_swallowingsand","season":"S2","star":10,"name":"吞噬之沙","krName":"삼키는 모래","slot":"armor","rarity":"legendary","tags":["持續壓制"],"atk":16,"dmg":16,"critRate":0,"critDmg":0,"addDmg":8,"speed":0,"uptime":0.92,"procDmg":8,"desc":"提供穩定攻擊、給傷與流沙範圍追加傷害"},
    {"id":"s2_a_rustyshield","season":"S2","star":10,"name":"生鏽盾牌","krName":"녹슨 방패","slot":"armor","rarity":"legendary","tags":["暴率補強"],"atk":12,"dmg":0,"critRate":18,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.95,"desc":"大幅補強暴擊率與基礎攻擊力（未滿百暴配裝時的熱門調整位）"},
    {"id":"s2_a_blurryform","season":"S2","star":10,"name":"模糊形體","krName":"흐릿한 형상","slot":"armor","rarity":"legendary","tags":["閃避機動"],"atk":16,"dmg":14,"critRate":0,"critDmg":0,"addDmg":0,"speed":8,"uptime":0.9,"desc":"閃避與位移交戰時提供穩定攻傷與急所迴避韌性"},
    {"id":"s2_a_reapinghand","season":"S2","star":10,"name":"收割之手","krName":"거두는 손길","slot":"armor","rarity":"legendary","tags":["斬殺收割"],"atk":22,"dmg":10,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.88,"desc":"對低血量與群體目標放大收割攻擊力與給予傷害"},
    {"id":"s2_a_offensive","season":"S2","star":10,"name":"攻勢+","krName":"공세+","slot":"armor","rarity":"legendary","tags":["進攻層數"],"atk":24,"dmg":8,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.92,"desc":"持續命中維持猛烈攻勢，疊加高額攻擊力加成"},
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
    {"id":"s2_a_twilightbreath","season":"S2","star":10,"name":"黃昏吐息","krName":"황혼 숨결","slot":"armor","rarity":"legendary","tags":["層數給傷"],"atk":10,"dmg":24,"critRate":0,"critDmg":0,"addDmg":0,"speed":0,"uptime":0.9,"desc":"S2 進階版黃昏：持續命中疊加高額給予傷害與吐息直傷"},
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
        "skill": "技能2 劍刃重擊",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更戰士的劍刃重擊技能。 攻擊範圍縮小但威力大幅增加，對體力低於一定值的敵人使用時，獲得強化效果：壓制，短暫提升對敵人造成的最終傷害量。 鬥志達到最高峰時傷害量增加，目標體力越低獲得的鬥志越多。"
      },
      {
        "key": "charge",
        "zh": "突擊+",
        "kr": "돌격+",
        "skill": "技能4 突刺",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "將戰士的突刺技能替換為貫穿。 將全力集中於劍尖，對目標發動強力突進攻擊。"
      },
      {
        "key": "ambition",
        "zh": "霸氣+",
        "kr": "패기+",
        "skill": "技能5 戰場怒吼",
        "base": {
          "atk": 10,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更戰士的戰場怒吼技能。 怒吼傷害大幅增加，下一次使用的技能傷害量僅限1次大幅增強。使用技能時，鬥志提升效果會消失。"
      },
      {
        "key": "onslaught",
        "zh": "猛攻+",
        "kr": "맹공+",
        "skill": "技能1 連續斬",
        "base": {
          "atk": 10,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更戰士的連續斬技能。 在格擋狀態下，技能將轉化為制壓，對敵人發動猛烈的連續攻擊，並短暫增加攻擊力。"
      },
      {
        "key": "slash",
        "zh": "斬擊+",
        "kr": "참격+",
        "skill": "技能2 劍刃重擊",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更戰士的劍刃重擊技能。 總是快速攻擊周圍圓形範圍內的敵人，並額外使其陷入持續傷害：灼傷狀態。 依命中的敵人數量，傷害量會增加。"
      },
      {
        "key": "roar",
        "zh": "咆哮+",
        "kr": "포효+",
        "skill": "技能5 戰場怒吼",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更戰士的戰場怒吼技能。 鬥志達到最高峰時，賦予我方的傷害增加效果會強化，並引發極為強力的衝擊波擊倒周圍所有敵人。"
      },
      {
        "key": "apex",
        "zh": "極點+",
        "kr": "극점+",
        "skill": "技能4 突刺",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.88
        },
        "desc": "變更戰士的突刺技能。 變更為單一目標技能，持有把握時機效果期間威力大幅增加。 鬥志達到最高峰時，額外造成持續傷害：創傷，並減少其他技能的剩餘冷卻時間。"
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
        "desc": "變更戰士的盾牌猛擊技能。 短距離突進攻擊敵人，若敵人正在準備技能，則造成2倍傷害。 被破防狀態下也可以使用。"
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
        "desc": "變更大劍戰士的劈斬技能。 可以進行技能蓄力造成更大傷害。 使用劈斬時，根據蓄力階段獲得彈力效果。 使用劈斬以外的蓄力技能時，消耗彈力效果來增加蓄力階段。"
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
        "desc": "變更大劍戰士的大劍術技能。 當戰鬥節奏為0時，可使用生機爆發，獲得多項能力值加成、恢復戰鬥節奏，並獲得強化效果：猛攻。"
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
        "desc": "變更大劍戰士的迴旋斬技能。 技能的冷卻時間與傷害量增加，且最大疊層數增加。"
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
        "desc": "變更大劍戰士的大劍術技能。 使用大劍術時，根據蓄力階段獲得增加的暴擊機率，敵人體力低於一定比例時，暴擊機率加倍。"
      },
      {
        "key": "blockade",
        "zh": "封鎖+",
        "kr": "봉쇄+",
        "skill": "技能3 跺腳",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "變更大劍戰士的跺腳和肩撞技能。 無論姿勢如何都能使用肩撞。施放肩撞時，提高戰鬥節奏；突進期間防禦力增加，不會倒地並產生護盾。 此外，肩撞技能冷卻時間減少。"
      },
      {
        "key": "rage",
        "zh": "憤怒+",
        "kr": "분노+",
        "skill": "技能3 跺腳",
        "base": {
          "atk": 8,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更大劍戰士的跺腳和肩撞技能。 使用肩撞時，戰鬥節奏上升。 跺腳的話會追加破防傷害。"
      },
      {
        "key": "counter",
        "zh": "反擊+",
        "kr": "반격+",
        "skill": "技能2 上升重擊",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.88
        },
        "desc": "變更大劍戰士的上升重擊技能。 可以進行技能蓄力造成更大傷害。 蓄力中若受到傷害，蓄力階段會立刻達到最大。若受到破防傷害，則以更強的破防傷害反擊。 此外，獲得雙倍的強化效果：不屈。"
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
        "desc": "變更大劍戰士的迴旋斬技能。 增加旋轉次數，斬擊更多敵人。 使用時間和冷卻時間大幅增加。"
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
        "skill": "技能1 鋼楔",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更劍術士的鋼楔技能。 使用鋼楔或秘劍：鋼楔1次後，可以使用造成範圍傷害的快劍。"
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
        "desc": "變更劍術士的秘劍技能。 使用秘劍時，消耗集中，使自己造成的傷害在一定時間內增加。"
      },
      {
        "key": "flash",
        "zh": "一閃+",
        "kr": "일섬+",
        "skill": "技能5 看破",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更劍術士的看破技能。 使用看破時，不再受對手行動影響，立即攻擊對手。 此外，進入集中狀態時，看破的冷卻時間立即重置。"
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
        "desc": "變更劍術士的看破技能。 看破成功時，一定時間內劍術士對敵人造成追加傷害。"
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
        "desc": "變更劍術士的秘劍技能。 使用所有不同的秘劍技能後，可以使用傷害量高的秘劍：落花。"
      },
      {
        "key": "pressure",
        "zh": "壓迫+",
        "kr": "압박+",
        "skill": "技能2 鞘擊",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "變更劍術士的鞘擊技能。 鞘擊或秘劍：鞘擊技能的攻擊強化為影響敵人周圍的範圍傷害。"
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
        "desc": "變更劍術士的疾風斬技能。 每次使用疾風斬與秘劍：疾風斬時，根據是否處於集中狀態，技能使用速度會更快。"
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
        "desc": "變更劍術士的疾風斬技能。 使用技能時，額外造成持續傷害：創傷。"
      },
      {
        "key": "heavysword",
        "zh": "重劍+",
        "kr": "중검+",
        "skill": "技能2 鞘擊",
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
        "skill": "技能1 突刺",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更騎士的突刺技能。 突刺技能的總傷害量與攻擊次數增加。"
      },
      {
        "key": "courage",
        "zh": "勇氣+",
        "kr": "용기+",
        "skill": "技能5 振奮士氣",
        "base": {
          "atk": 12,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更騎士的振奮士氣技能。 使用振奮士氣技能時，下一次基本攻擊強化為盾牌打擊。"
      },
      {
        "key": "oath_k",
        "zh": "盟約+",
        "kr": "맹약+",
        "skill": "技能3 盾牌突擊",
        "base": {
          "atk": 12,
          "dmg": 10,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "變更騎士的盾牌突擊技能。 使用盾牌突擊技能時，依自身被賦予的所有誓約進行強化。"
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
        "zh": "激烈+",
        "kr": "격돌+",
        "skill": "技能4 橫掃",
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 16,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更騎士的橫掃技能。 可以進行技能蓄力，造成更大傷害。強化的橫掃一律視為以最大值蓄力。"
      },
      {
        "key": "resolve",
        "zh": "決意+",
        "kr": "결의+",
        "skill": "技能4 橫掃",
        "base": {
          "atk": 10,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更騎士的橫掃技能。 使用強化的橫掃技能時，賦予持續傷害：創傷並將周圍敵人拉近。"
      },
      {
        "key": "devotion",
        "zh": "奉獻+",
        "kr": "헌신+",
        "skill": "技能2 破碎",
        "base": {
          "atk": 10,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更騎士的破碎技能。 使用強化的破碎技能時，在地面設置紋章，持續治癒自己與隊友。"
      },
      {
        "key": "depletion",
        "zh": "枯竭+",
        "kr": "고갈+",
        "skill": "技能2 破碎",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "變更騎士的破碎技能。 將百合印記變更為凋零的百合印記。 凋零的百合印記不再恢復隊友，但在到期時造成傷害。重複賦予時，持續時間會減少。"
      },
      {
        "key": "honor",
        "zh": "榮譽+",
        "kr": "명예+",
        "skill": "技能5 振奮士氣",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更騎士的振奮士氣技能。 使用振奮士氣技能時，重置下一個使用的非振奮士氣技能的冷卻時間。"
      }
    ],
    "archer": [
      {
        "key": "anchor",
        "zh": "錨+",
        "kr": "닻+",
        "skill": "技能5 脫離步",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "將弓手的脫離步技能替換為錨射擊技能。 使用錨射擊時，不再造成傷害，但在一定時間內自己造成的傷害和射程增加。 之後可使用回到原位並攻擊敵人的鋼絲射擊技能。"
      },
      {
        "key": "hawk",
        "zh": "隼+",
        "kr": "매+",
        "skill": "技能4 鷹式射擊",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更弓手的鷹式射擊技能。 若對帶有鷹式射擊弱化效果的目標觸發風勢的跳彈效果，但附近沒有其他敵人，跳彈的箭矢將折返並再次攻擊該目標。"
      },
      {
        "key": "storm",
        "zh": "席捲+",
        "kr": "몰아침+",
        "skill": "技能2 強力射擊",
        "base": {
          "atk": 0,
          "dmg": 18,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更弓手的強力射擊技能。 將風生成至最大值，並在短時間內增加對敵人造成的傷害。 冷卻時間增加。"
      },
      {
        "key": "lethal",
        "zh": "致命性+",
        "kr": "치명적+",
        "skill": "技能1 連珠箭",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 10,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更弓手的連珠箭技能。 在疾馳之風狀態下運用時，可以使用致命射擊技能。"
      },
      {
        "key": "agile",
        "zh": "矯捷+",
        "kr": "재빠름+",
        "skill": "技能2 強力射擊",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "變更弓手的強力射擊技能。 立即躍起，發射使目標周圍敵人昏厥的強力箭矢。強力射擊的最大疊層數增加。"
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
        "desc": "變更弓手的側步技能。 使用側步技能時，獲得要害迴避和移動速度增加效果。"
      },
      {
        "key": "pursuit_a",
        "zh": "追蹤+",
        "kr": "추적+",
        "skill": "技能4 鷹式射擊",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更弓手的鷹式射擊技能。 受鷹式射擊影響的敵人死亡時，鷹式射擊的冷卻時間將重置。"
      },
      {
        "key": "escape",
        "zh": "脫身+",
        "kr": "탈출+",
        "skill": "技能5 脫離步",
        "base": {
          "atk": 0,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.9
        },
        "desc": "變更弓手的脫離步技能。 即使在破防狀態下也能使用脫離步，並解除自身的破防狀態。"
      },
      {
        "key": "spiral",
        "zh": "螺旋+",
        "kr": "나선+",
        "skill": "技能2 強力射擊",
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
        "skill": "技能1 爆裂射擊",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更弩手的爆裂射擊技能。 使用技能時，於一定時間內自身造成的火焰屬性傷害增加。"
      },
      {
        "key": "buckshot",
        "zh": "散彈+",
        "kr": "산탄+",
        "skill": "技能5 擴散弩箭",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更弩手的擴散弩箭技能。 獲得大量絕招量條並造成強力傷害，但技能會進入冷卻。"
      },
      {
        "key": "chain",
        "zh": "連鎖+",
        "kr": "연쇄+",
        "skill": "技能4 狂風弩箭",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更弩手的狂風弩箭技能。 狂風弩箭附加電氣屬性，暴擊命中時釋放連鎖閃電，對目標和鄰近敵人也造成傷害。"
      },
      {
        "key": "reversal",
        "zh": "反轉+",
        "kr": "반전+",
        "skill": "技能3 滑步",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "變更弩手的滑步技能。 向前滑行並一次裝填2個強化弩箭彈匣。"
      },
      {
        "key": "crack",
        "zh": "裂隙+",
        "kr": "균열+",
        "skill": "技能2 震撼爆裂",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "將弩手的震撼爆裂技能替換為空尖射擊。 發動額外行動時，額外發射更強力的爆炸型弩箭。 不再裝填強化弩箭彈匣。"
      },
      {
        "key": "shock",
        "zh": "觸電+",
        "kr": "감전+",
        "skill": "技能2 震撼爆裂",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 10,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更弩手的震撼爆裂技能。 使用注入電氣屬性的弩箭對敵人造成持續傷害：觸電，一定時間內暴擊機率增加。"
      },
      {
        "key": "jamming",
        "zh": "干擾+",
        "kr": "방해+",
        "skill": "技能3 滑步",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.9
        },
        "desc": "變更弩手的滑步技能。 向前方廣範圍發射擴散弩箭，對多數敵人造成更大傷害。"
      },
      {
        "key": "current",
        "zh": "電流+",
        "kr": "전류+",
        "skill": "技能5 擴散弩箭",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更弩手的擴散弩箭技能。 34% 機率過載，可以在不消耗強化弩箭彈匣的情況下對周圍敵人造成持續傷害：觸電的雷霆擴散弩箭。"
      },
      {
        "key": "piercebolt",
        "zh": "貫穿+",
        "kr": "꿰뚫음+",
        "skill": "技能4 狂風弩箭",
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
        "skill": "技能3 尋心者",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更長弓兵的尋心者技能。 每個蓄力階段向目標方向發射半月形衝擊波。 半月形衝擊波造成傷害並向後擊退。"
      },
      {
        "key": "whirlwind",
        "zh": "颶風+",
        "kr": "돌개+",
        "skill": "技能4 震盪射擊",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "將長弓兵的震盪射擊技能替換為龍捲射擊。 發射製造旋風的特殊箭矢，將目標周圍的敵人吸向中心並造成傷害。"
      },
      {
        "key": "internalinjury",
        "zh": "內傷+",
        "kr": "내상+",
        "skill": "技能1 破殼者",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更長弓兵的破殼者技能。 技能攻擊時追加造成持續傷害：創傷的弱化效果：內傷效果。"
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
        "desc": "變更長弓兵的烈焰箭技能。 可以進行技能蓄力，根據蓄力階段攻擊範圍向目標集中。"
      },
      {
        "key": "shatter_lb",
        "zh": "破碎+",
        "kr": "파쇄+",
        "skill": "技能1 破殼者",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更長弓兵的破殼者技能。 破殼者命中目標時，在其周圍產生衝擊波造成範圍傷害。 被範圍傷害命中的敵人，所受到傷害增加。"
      },
      {
        "key": "swallow",
        "zh": "飛燕+",
        "kr": "비연+",
        "skill": "技能3 尋心者",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.9
        },
        "desc": "變更長弓兵的尋心者技能。 蓄力動作消失使技能快速使用，命中時造成持續傷害：創傷。 使用技能時發動狙擊術。"
      },
      {
        "key": "collapse_lb",
        "zh": "崩落+",
        "kr": "무너짐+",
        "skill": "技能4 震盪射擊",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更長弓兵的震盪射擊技能。 技能傷害量增加，以迎擊命中時，使目標進入破防狀態。"
      },
      {
        "key": "tenacious",
        "zh": "頑強+",
        "kr": "끈질김+",
        "skill": "技能2 翼之穿刺",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": -4,
          "uptime": 0.9
        },
        "desc": "變更長弓兵的翼之穿刺技能。 投槍支援攻擊以目標為中心落下3次，總傷害量小幅增加。"
      },
      {
        "key": "response",
        "zh": "呼應+",
        "kr": "호응+",
        "skill": "技能1 破殼者",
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
        "skill": "技能2 火焰球",
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將魔法師的火焰球技能替換為流星打擊。"
      },
      {
        "key": "thunderclap",
        "zh": "雷鳴+",
        "kr": "우레+",
        "skill": "技能1 雷電",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將魔法師的雷電技能替換為雷霆。 召喚雷雲，在一定時間內持續對範圍內的敵人降下雷擊。 變更為過載技能，傷害量和攻擊次數增加。"
      },
      {
        "key": "frostthorn",
        "zh": "霜刺+",
        "kr": "서리가시+",
        "skill": "技能3 冰晶匕首",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更魔法師的冰晶匕首技能。 召喚的冰之碎片數量增加到十二個，召喚後立即向目標連續發射冰之碎片。"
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
        "desc": "變更魔法師的念動力技能。 將大量岩石碎片連續射向目標造成傷害，並在一定時間內提高對敵人造成的元素傷害。"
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
        "desc": "變更魔法師的魔力風暴技能。 元素和諧在一定時間內發動，元素持續傷害量增加。"
      },
      {
        "key": "lightningstrike",
        "zh": "落雷+",
        "kr": "낙뢰+",
        "skill": "技能1 雷電",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更魔法師的雷電技能。 對被連鎖雷擊命中的敵人頭頂降下落雷，對周圍敵人造成範圍傷害，並施加持續傷害：觸電。 落雷可對同一敵人重複造成傷害。"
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
        "desc": "變更魔法師的魔力風暴技能。 瞬間移動到目標位置，以猛烈的魔力風暴對周圍敵人造成範圍傷害，同時立即恢復一定量的魔力並獲得魔力護甲。 再次施放技能時，引發魔力護甲爆炸，對周圍敵人造成範圍傷害，並立即向後方移動。"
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
        "desc": "變更魔法師的念動力技能。 生成的岩石環繞身體並向目標飛去造成範圍傷害。"
      },
      {
        "key": "icelance",
        "zh": "冰槍+",
        "kr": "빙창+",
        "skill": "技能3 冰晶匕首",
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
        "skill": "技能4 閃燃",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更火焰術士的閃燃技能。 技能啟動期間，每消耗30點熱氣，技能持續時間增加1秒。 持續時間增加時會額外釋放火焰波動，且追加火焰波動不受持續時間增加量影響，只會發生1次。"
      },
      {
        "key": "ash",
        "zh": "灰燼+",
        "kr": "잿더미+",
        "skill": "技能5 爆炸",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "將火焰術士的爆炸技能替換為交叉火力。 不立即引爆周圍的火焰，而是將其凝聚成火球形態向目標發射。"
      },
      {
        "key": "blueflame",
        "zh": "青焰+",
        "kr": "청염+",
        "skill": "技能3 烈焰火炮",
        "base": {
          "atk": 8,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更火焰術士的烈焰火炮技能。 消耗所有熱氣，向目標發射爆炸的火球。 火球會對目標周圍的敵人造成與消耗熱氣量成比例的傷害。"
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
        "desc": "變更火焰術士的火焰風暴技能。 技能啟動時立即造成爆炸傷害，正在施放技能的敵人會被高高拋向空中。 威力減少，但技能連續使用次數增加且冷卻時間減少。"
      },
      {
        "key": "firepower",
        "zh": "火力+",
        "kr": "화력+",
        "skill": "技能3 烈焰火炮",
        "base": {
          "atk": 10,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更火焰術士的烈焰火炮技能。 熱氣在50以上時，消耗5點熱氣，以強化形態施放。"
      },
      {
        "key": "ignition",
        "zh": "點火+",
        "kr": "발화+",
        "skill": "技能5 爆炸",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更火焰術士的爆炸技能。 使用技能時，將依引爆的敵人與火焰數量成正比生成熱氣一段時間。"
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
        "desc": "變更火焰術士的火焰風暴技能。 火焰漩渦持續時間和傷害大幅增加，並依造成傷害的敵人數量生成熱氣。"
      },
      {
        "key": "ember",
        "zh": "火種+",
        "kr": "불씨+",
        "skill": "技能1 疾火連彈",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "變更火焰術士的疾火連彈技能。 同時發射多顆火球，對前方所有敵人造成傷害。 冷卻時間增加，但攻擊範圍與熱氣生成量增加。"
      },
      {
        "key": "bombard",
        "zh": "轟炸+",
        "kr": "폭격+",
        "skill": "技能1 疾火連彈",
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
        "desc": "變更冰霜術士的冰封領域技能。 對受冰封領域影響的目標，命中冰霜術士的技能達到一定次數，或施加持續傷害：冰凍時，造成追加傷害並使其冰凍。"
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
        "desc": "變更冰霜術士的水晶之刃技能。 每生成一定量的霜氣就獲得霜劍，霜劍累積到一定數量以上時強化為水晶之劍。"
      },
      {
        "key": "aurora",
        "zh": "極光+",
        "kr": "오로라+",
        "skill": "技能5 霜凍法球",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "將冰霜術士的霜凍法球技能替換為霜凍天球。 引爆霜凍球體造成範圍傷害，並製造冰幕保護隊友。"
      },
      {
        "key": "northwind",
        "zh": "北風+",
        "kr": "북풍+",
        "skill": "技能2 冰川裂刃",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "變更冰霜術士的冰川裂刃技能。 冰川裂刃的技能施放速度和可使用次數增加，冷卻時間減少。"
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
        "desc": "變更冰霜術士的水晶之刃技能。 使用水晶之刃時，命中受持續傷害：冰凍影響的對象時暴擊機率增加，暴擊命中時對其套用持續傷害：冰凍。"
      },
      {
        "key": "winter",
        "zh": "冬+",
        "kr": "겨울+",
        "skill": "技能4 冰封領域",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更冰霜術士的冰封領域技能。 在一定時間內每秒傷害量增加。"
      },
      {
        "key": "icicle",
        "zh": "冰柱+",
        "kr": "고드름+",
        "skill": "技能3 冰棘",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更冰霜術士的冰棘技能。 體力降至一定以下時，自動發動冰棘且不消耗資源和冷卻時間。"
      },
      {
        "key": "shard",
        "zh": "碎片+",
        "kr": "파편+",
        "skill": "技能3 冰棘",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "變更冰霜術士的冰棘技能。 冰棘啟動狀態下，每次受到攻擊時，反擊傷害與效果結束時的爆炸傷害增加。"
      },
      {
        "key": "snowfield",
        "zh": "雪原+",
        "kr": "설원+",
        "skill": "技能5 霜凍法球",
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
        "desc": "變更電擊術士的電磁風暴技能。 超越狀態的電磁風暴於平時也可使用，但需要少量的精神集中。 電磁風暴的最大疊層數增加1。"
      },
      {
        "key": "conduit",
        "zh": "導管+",
        "kr": "도관+",
        "skill": "技能3 分岔閃電",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "將電擊術士的分岔閃電技能替換為閃電導管。 對單一目標造成傷害並施加弱化效果：閃電導管。 攻擊被施加閃電導管的敵人時，造成額外範圍傷害並少量恢復魔力。"
      },
      {
        "key": "ventilation",
        "zh": "喚起+",
        "kr": "환기+",
        "skill": "技能5 過載",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更電擊術士的過載技能。 引導過載期間，將獲得過載效果疊加，每次使用技能時將失去一層疊加。"
      },
      {
        "key": "thunder_lm",
        "zh": "雷霆+",
        "kr": "천둥+",
        "skill": "技能1 落雷",
        "base": {
          "atk": 6,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更電擊術士的落雷技能。 蓄力階段減少，雷電的數量增加。此外，雷電集中於單一目標時的威力小幅減少。"
      },
      {
        "key": "thunderbolt_lm",
        "zh": "霹靂+",
        "kr": "벼락+",
        "skill": "技能1 落雷",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更電擊術士的落雷技能。 蓄力時間與魔力消耗量增加，攻擊集中於單一目標時的威力大幅增加。"
      },
      {
        "key": "discharge",
        "zh": "放電+",
        "kr": "방전+",
        "skill": "技能5 過載",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "使電擊術士的過載技能產生變化。 過載持續期間，會向周圍敵人放出閃電束造成週期性傷害。依過載效果的疊加數，閃電束的數量與威力會增加，但作為交換，增加其他技能傷害量的效果將會消失。 此外，將破壞的閃光技能替換為可對周圍造成範圍傷害的閃電風暴。"
      },
      {
        "key": "forcefield",
        "zh": "力場+",
        "kr": "역장+",
        "skill": "技能2 電磁風暴",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "變更電擊術士的電磁風暴技能。 發動魔力爆發攻擊時，電磁風暴消失之處會短暫生成一個造成傷害並吸引敵人的力場。"
      },
      {
        "key": "curtain",
        "zh": "帷幕+",
        "kr": "장막+",
        "skill": "技能4 電漿披風",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更電擊術士的電漿披風技能。 效果持續期間，技能追擊機率與要害迴避機率增加，要害迴避時會釋放閃電波，對周圍敵人造成傷害。"
      },
      {
        "key": "thunderstorm",
        "zh": "暴風雨+",
        "kr": "폭풍우+",
        "skill": "技能4 電漿披風",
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
        "desc": "變更治癒師的生命脈動技能。 最大疊層數增加，對更多隊友和敵人目標分別給予治療或傷害。 此外，透過生命脈動傳遞生命連結效果時，賦予周圍隊友的強化效果威力提升。"
      },
      {
        "key": "halo",
        "zh": "光輪+",
        "kr": "광륜+",
        "skill": "技能4 防護",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更治癒師的防護技能。 使用技能時，將擴散圓形波動，對周圍廣大範圍的對象造成傷害或進行恢復，並賦予護盾與弱化效果：衰弱。"
      },
      {
        "key": "vow_h",
        "zh": "誓約+",
        "kr": "서약+",
        "skill": "技能1 生命連結",
        "base": {
          "atk": 10,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "變更治癒師的生命連結技能。 根據連結對象是敵人還是隊友，給予持續恢復效果並增加移動速度，或造成持續傷害並減少移動速度。 此外，與隊友連結時產生的光之波動威力增加。"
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
        "desc": "變更治癒師的幻痛技能。 凝聚生命力的魔力球體在敵人和隊友之間移動，引發多次爆炸。"
      },
      {
        "key": "bloom",
        "zh": "開花+",
        "kr": "개화+",
        "skill": "技能1 召喚光靈",
        "base": {
          "atk": 8,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更治癒師的召喚光靈技能。 使用技能時，將依指定機率重置生命脈動技能的冷卻時間，並使生命脈動與防護的威力短暫增加。"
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
        "desc": "變更治癒師的生命脈動技能。 冷卻時間減少，且即使對未處於破防狀態的敵人，也會始終造成增加後的傷害。"
      },
      {
        "key": "embrace",
        "zh": "包覆+",
        "kr": "감쌈+",
        "skill": "技能4 防護",
        "base": {
          "atk": 8,
          "dmg": 10,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "變更治癒師的防護技能。 短暫時間內受到傷害額外減少。"
      },
      {
        "key": "corona",
        "zh": "光暈+",
        "kr": "빛무리+",
        "skill": "技能5 召喚輝光",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更治癒師的召喚輝光技能。 在治癒師和以生命連結連結的目標位置召喚支援戰鬥的光之結晶，持續一定時間。"
      },
      {
        "key": "blessing",
        "zh": "加護+",
        "kr": "가호+",
        "skill": "技能4 防護",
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
        "desc": "變更祭司的凱爾特十字技能。 以巨大符號痛擊敵人，對目標周圍狹小範圍的敵人造成傷害，並使隊友恢復。 對被破防的敵人造成追加傷害。"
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
        "desc": "變更祭司的聖域技能。 在聖域內時，祭司所有消耗神聖力技能的傷害量增加。"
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
        "desc": "將祭司的神聖之翼技能替換為天堂之門。 召喚週期性散發鳥形光團的魔法陣。 根據對象給予恢復或傷害，消耗神聖力時恢復量增加。"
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
        "desc": "變更祭司的召喚連結者技能。 連結者根據連結對象進行恢復和傷害時，部分恢復神聖力。 使用召喚連結者以外的其他技能時，20%機率重新發動連結者。"
      },
      {
        "key": "lightbeam",
        "zh": "光束+",
        "kr": "빛줄기+",
        "skill": "技能5 聖矛",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "將祭司的聖矛技能替換為穿刺之光。 發射小型光之矛，貫穿直線路徑上的所有敵人。"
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
        "desc": "變更祭司的凱爾特十字技能。 凱爾特十字攻擊成功時，符號的移動速度變慢，持續時間增加。"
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
        "desc": "變更祭司的聖域技能。 消耗雙倍體力，製造提供雙倍神聖力持續恢復效果和更強力恢復效果的強化聖域。"
      },
      {
        "key": "benediction",
        "zh": "祝福+",
        "kr": "축복+",
        "skill": "技能1 召喚連結者",
        "base": {
          "atk": 12,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更祭司的召喚連結者技能。 當連結者連接到隊友目標時，自己與連結對象對敵人造成的傷害會大幅增加。 此外，追加攻擊效果變更為造成範圍傷害，且發動機率增加為100%，但發動週期增加。"
      },
      {
        "key": "execution",
        "zh": "執行+",
        "kr": "집행+",
        "skill": "技能5 聖矛",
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
        "desc": "變更修道士的奔襲技能。 啟動的真言越多，連擊次數越多。 此外，奔襲會改為也視為基本攻擊，並受到攻擊速度影響。"
      },
      {
        "key": "thunderclap_m",
        "zh": "雷震+",
        "kr": "뇌정+",
        "skill": "技能2 霹靂擊",
        "base": {
          "atk": 0,
          "dmg": 16,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更修道士的霹靂擊技能。 使用霹靂擊時，將立即發動覺悟效果。"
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
        "desc": "變更修道士的化身技能。 冷卻時間與持續時間大幅減少，化身啟動時，修道士身上會迸發強烈的光芒，對周圍所有敵人造成傷害。"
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
        "desc": "變更修道士的守護陣技能。 製造護盾時，解除隊友的所有屬性持續傷害。"
      },
      {
        "key": "retribution",
        "zh": "報應+",
        "kr": "응보+",
        "skill": "技能2 霹靂擊",
        "base": {
          "atk": 6,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更修道士的霹靂擊技能。 同時啟動力量、光、淨化真言時，可在10秒內使用一次霹靂掌。"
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
        "desc": "變更修道士的奔襲技能。 施加覺悟效果時，奔襲的威力大幅強化。"
      },
      {
        "key": "karmicfire",
        "zh": "業火+",
        "kr": "업화+",
        "skill": "技能4 治癒",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "將修道士的治癒技能替換為業火。 消耗所有神聖力對目標造成傷害並恢復周圍隊友。"
      },
      {
        "key": "consecrate",
        "zh": "祝聖+",
        "kr": "축성+",
        "skill": "技能5 化身",
        "base": {
          "atk": 10,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更修道士的化身技能。 化身效果持續期間恢復力增加。"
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
        "desc": "變更暗黑術士的黑暗之握技能。 對一定範圍內的所有敵人套用效果，越接近中心位置造成的傷害越大。"
      },
      {
        "key": "temperance",
        "zh": "節制+",
        "kr": "절제+",
        "skill": "技能1 生命力吸收",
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
        "desc": "變更暗黑術士的生命力吸收技能。 冷卻時間與傷害量大幅增加，侵蝕減少效果消失。 處於附身狀態下施放時，體力恢復量不再增加，但傷害量大幅增加。"
      },
      {
        "key": "madness",
        "zh": "狂氣+",
        "kr": "광기+",
        "skill": "技能5 混沌的祭禮",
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
        "desc": "變更暗黑術士的混沌的祭禮技能。 所有儀式技能各使用一次後，可使用一次儀式：黃昏時刻。 立即進入附身狀態並使攻擊力增加，被侵蝕至極限後數值固定。在被破防或施放黑暗之前，黃昏時刻將無限持續。"
      },
      {
        "key": "corruption",
        "zh": "墮落+",
        "kr": "타락+",
        "skill": "技能4 扭曲的聖域",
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
        "desc": "變更暗黑術士的扭曲的聖域技能。 引導結束時，聖域將依引導時間成正比，額外維持一段時間。"
      },
      {
        "key": "naraka",
        "zh": "地獄+",
        "kr": "나락+",
        "skill": "技能4 扭曲的聖域",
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
        "desc": "將暗黑術士的扭曲的聖域技能替換為扭曲的誓約。 對敵人刻下不祥紋章，造成強力的持續傷害。施放時暗黑術士被侵蝕至極限，依此時生成的侵蝕值成正比增加威力。 攻擊被刻上紋章的敵人時，持續傷害量會逐漸增加。"
      },
      {
        "key": "abyss_dm",
        "zh": "深淵+",
        "kr": "심연+",
        "skill": "技能3 黑色長槍",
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
        "desc": "變更暗黑術士的黑色長槍技能。 於附身狀態下，將消耗部分剩餘體力，變化為造成龐大傷害的深淵之槍。"
      },
      {
        "key": "exploit",
        "zh": "榨取+",
        "kr": "착취+",
        "skill": "技能1 生命力吸收",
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
        "desc": "變更暗黑術士的生命力吸收技能。 暗黑術士剩餘體力越少，威力越增加。"
      },
      {
        "key": "highpriest",
        "zh": "祭司長+",
        "kr": "제사장+",
        "skill": "技能5 混沌的祭禮",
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
        "desc": "變更暗黑術士的混沌的祭禮技能。 使用儀式技能時，短暫期間內攻擊力、技能使用速度、施法速度增加。"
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
        "skill": "技能4 吟遊詩歌",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更吟遊詩人的吟遊詩歌技能。 使用戰鬥交響曲或想起樂想時，有低機率獲得終極樂想。 獲得終極樂想時，可演奏一次傳說的舞曲。"
      },
      {
        "key": "chord",
        "zh": "和弦+",
        "kr": "화음+",
        "skill": "技能3 三連音",
        "base": {
          "atk": 10,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更吟遊詩人的三連音技能。 根據想起的樂想演奏三首曲子之一來獲得額外效果。"
      },
      {
        "key": "variation",
        "zh": "變奏+",
        "kr": "변주+",
        "skill": "技能1 弦音射擊",
        "base": {
          "atk": 12,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更吟遊詩人的弦音射擊技能。 若有啟動的樂想，傷害量將會增加，且弦音射擊將被視為演奏與打擊技能。"
      },
      {
        "key": "deception",
        "zh": "欺瞞+",
        "kr": "기만+",
        "skill": "技能5 上升風車",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "將吟遊詩人的上升風車技能替換為驚喜射擊。 倒地狀態時，立即起身並向周圍敵人發射特殊彈進行攻擊和弱化。 此外，微調技能的傷害量與絕招量條獲得量增加。"
      },
      {
        "key": "improv",
        "zh": "即興+",
        "kr": "즉흥+",
        "skill": "技能4 吟遊詩歌",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更吟遊詩人的吟遊詩歌技能。 沒有想起的樂想時，以不協調的變奏演奏對周圍所有敵人造成強力傷害。"
      },
      {
        "key": "wit",
        "zh": "機智+",
        "kr": "재치+",
        "skill": "技能5 裝死",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 6,
          "uptime": 0.92
        },
        "desc": "將吟遊詩人的裝死技能替換為假裝被打。 向後退開並奇襲敵人，並想起樂想：反擊。"
      },
      {
        "key": "mockery",
        "zh": "嘲弄+",
        "kr": "조롱+",
        "skill": "技能2 旋律衝擊",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更吟遊詩人的旋律衝擊技能。 使用旋律衝擊時，可以使用一次進行勝利演奏的凱旋表演技能。"
      },
      {
        "key": "raid_b",
        "zh": "急襲+",
        "kr": "급습+",
        "skill": "技能1 弦音射擊",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更吟遊詩人的弦音射擊技能。 使用弦音射擊時，短時間內技能施放速度增加；接續演奏技能使用時，弦音射擊的冷卻時間會依狂熱效果階段額外減少。"
      },
      {
        "key": "ensemble",
        "zh": "合奏+",
        "kr": "합주+",
        "skill": "技能3 三連音",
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
        "skill": "技能3 前進步",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "變更舞者的前進步技能。 進入熱情狀態時，可使用1次造成更強範圍傷害的強化：前進步。"
      },
      {
        "key": "transition",
        "zh": "轉換+",
        "kr": "전환+",
        "skill": "技能1 右轉步",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更舞者的右轉步技能。 使用右轉步技能時，依目前靈感狀態套用持續傷害：灼傷或持續傷害：冰凍，並切換狀態。"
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
        "desc": "變更舞者的即興演出技能。 對一定範圍內的隊友賦予技能攻擊時的追加攻擊效果。"
      },
      {
        "key": "butterfly",
        "zh": "蝴蝶+",
        "kr": "나비+",
        "skill": "技能1 右轉步",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更舞者的右轉步技能。 使用右轉步時，出現3隻追蹤敵人的蝴蝶飛出。 此外，技能會始終以朝目標突進的形式使用。"
      },
      {
        "key": "passion_d",
        "zh": "熱情+",
        "kr": "정열+",
        "skill": "技能2 風車",
        "base": {
          "atk": 10,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更舞者的風車技能。 使用風車時對敵人造成持續傷害，該效果可透過熱情類型的技能延長持續時間。"
      },
      {
        "key": "approach",
        "zh": "來臨+",
        "kr": "다가옴+",
        "skill": "技能3 前進步",
        "base": {
          "atk": 6,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.92
        },
        "desc": "變更舞者的前進步技能。 根據前進步移動的距離按比例減少冷卻時間。"
      },
      {
        "key": "refreshing",
        "zh": "清爽+",
        "kr": "산뜻함+",
        "skill": "技能4 旋轉步",
        "base": {
          "atk": 0,
          "dmg": 12,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "變更舞者的旋轉步技能。 以旋轉步強化的遠程攻擊傷害量在一定次數內增加，持有該效果期間攻擊速度加快。此外，被強化的基本攻擊命中的敵人在一定時間內受到自身更大傷害。"
      },
      {
        "key": "concise",
        "zh": "簡潔+",
        "kr": "간결함+",
        "skill": "技能4 旋轉步",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "變更舞者的旋轉步技能。 使用旋轉步後，下一個技能造成的傷害增加。"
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
        "skill": "技能1 演奏：琶音",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更樂師的演奏：琶音技能。 使用技能時，氛圍依指定機率增加，依氛圍增加的量，於一定時間內強化技巧技能的威力。"
      },
      {
        "key": "finale",
        "zh": "終章+",
        "kr": "종장+",
        "skill": "技能5 技巧：高潮",
        "base": {
          "atk": 0,
          "dmg": 17,
          "critRate": 0,
          "critDmg": 14,
          "addDmg": 8,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更樂師的技巧：高潮技能。 變更為單一目標技能，目標身上的弱化效果越多傷害量越高。"
      },
      {
        "key": "allegro",
        "zh": "速奏+",
        "kr": "속주+",
        "skill": "技能4 技巧：漸強",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "變更樂師的技巧：漸強技能。 使用技巧：漸強時，演奏技能的冷卻時間減少。"
      },
      {
        "key": "charm",
        "zh": "魅惑+",
        "kr": "매혹+",
        "skill": "技能2 演奏：小夜曲",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更樂師的演奏：小夜曲技能。 變更為單一目標技能，將為對象賦予弱化效果：餘韻，使其每次受到樂師攻擊時都受到追加傷害。"
      },
      {
        "key": "resonance",
        "zh": "共鳴+",
        "kr": "공명+",
        "skill": "技能1 演奏：琶音",
        "base": {
          "atk": 8,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更樂師的演奏：琶音技能。 弱化效果：迷惑的持續傷害最多可疊加8次。"
      },
      {
        "key": "duet",
        "zh": "二重奏+",
        "kr": "이중주+",
        "skill": "技能4 技巧：漸強",
        "base": {
          "atk": 10,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 8,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更樂師的技巧：漸強技能。 冷卻時間小幅增加，但最大疊層數增加 1。"
      },
      {
        "key": "philanthropy",
        "zh": "博愛+",
        "kr": "박애+",
        "skill": "技能2 演奏：小夜曲",
        "base": {
          "atk": 10,
          "dmg": 11,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 0,
          "speed": 10,
          "uptime": 0.92
        },
        "desc": "變更樂師的演奏：小夜曲技能。 魅惑前方所有敵人。以漸強強化時威力大幅增加。"
      },
      {
        "key": "omenstar",
        "zh": "兇星+",
        "kr": "흉성+",
        "skill": "技能3 演奏：星之奏鳴曲",
        "base": {
          "atk": 6,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 0,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "將樂師的演奏：星之奏鳴曲技能替換為演奏：混沌夜曲。"
      },
      {
        "key": "circulation",
        "zh": "循環+",
        "kr": "순환+",
        "skill": "技能4 技巧：漸強",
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
        "desc": "變更盜賊的奇襲技能。 透過奇襲發動毒爆時，對目標施加持續傷害：中毒後引發毒性爆炸，對周圍大範圍的敵人也造成傷害。"
      },
      {
        "key": "poisonmist",
        "zh": "毒霧+",
        "kr": "독무+",
        "skill": "技能4 毒陷阱",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "變更盜賊的毒陷阱技能。 毒霧在一定時間內跟隨自身移動，對範圍內的敵人造成持續傷害：中毒。 在毒霧範圍內時，自身的要害迴避增加。"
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
        "desc": "變更盜賊的隱身技能。 使用隱身技能時，除隱身技能以外的其他技能冷卻時間減少。"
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
        "desc": "變更盜賊的投擲炸彈技能。 盜賊技能造成暴擊時，投擲炸彈的冷卻時間減少。"
      },
      {
        "key": "meticulous",
        "zh": "縝密+",
        "kr": "치밀함+",
        "skill": "技能3 奇襲",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 8,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更盜賊的奇襲技能。 根據過載階段，奇襲技能的暴擊機率增加。"
      },
      {
        "key": "infusion",
        "zh": "注入+",
        "kr": "주입+",
        "skill": "技能5 隱身",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更盜賊的隱身技能。 一定時間內，毒爆造成的傷害增加。"
      },
      {
        "key": "cunning",
        "zh": "狡猾+",
        "kr": "교활함+",
        "skill": "技能2 螺旋匕首",
        "base": {
          "atk": 8,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 0,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更盜賊的螺旋匕首技能。 攻擊範圍增加，且過載階段上限提升至3階段。"
      },
      {
        "key": "toxicity",
        "zh": "毒性+",
        "kr": "독성+",
        "skill": "技能1 投擲炸彈",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更盜賊的投擲炸彈技能。 爆炸屬性變更為毒屬性，並造成持續傷害：中毒。"
      },
      {
        "key": "trap",
        "zh": "陷阱+",
        "kr": "덫+",
        "skill": "技能4 毒陷阱",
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
        "desc": "將雙刀客的分裂斬、分裂下劈技能替換為千針。 快速連續攻擊前方敵人造成範圍傷害，施放期間，千針的傷害量逐漸增加。"
      },
      {
        "key": "whirlwind_db",
        "zh": "漩渦+",
        "kr": "회오리+",
        "skill": "技能3 螺旋突襲",
        "base": {
          "atk": 0,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "將雙刀客的螺旋突襲技能替換為3960颶風。"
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
        "desc": "變更雙刀客的雙重新月、新月昇技能。 對被破防的敵人使用時，雙重新月冷卻時間完全減少。 冷卻時間減少效果每隔一定時間只能發動一次。"
      },
      {
        "key": "sprint_db",
        "zh": "疾馳+",
        "kr": "질주+",
        "skill": "技能5 滑行狂怒",
        "base": {
          "atk": 6,
          "dmg": 15,
          "critRate": 0,
          "critDmg": 10,
          "addDmg": 6,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更雙刀客的滑行狂怒、雷電狂怒技能。 使用雷電狂怒時重置滑行狂怒的冷卻時間，34% 機率額外獲得1個疾風資源。"
      },
      {
        "key": "enhance",
        "zh": "強化+",
        "kr": "강화+",
        "skill": "技能4 怒號疾風",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 12,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.95
        },
        "desc": "變更雙刀客的怒號疾風、狂嘯風暴技能。 使用強化技能時，怒號疾風、狂嘯風暴技能傷害量增加。"
      },
      {
        "key": "swiftmarch",
        "zh": "速行+",
        "kr": "속행+",
        "skill": "技能4 怒號疾風",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 12,
          "uptime": 0.95
        },
        "desc": "變更雙刀客的怒號疾風、狂嘯風暴技能。 使用技能期間，除絕招外的主動冷卻時間恢復速度加快。"
      },
      {
        "key": "laceration",
        "zh": "裂傷+",
        "kr": "열상+",
        "skill": "技能1 分裂斬",
        "base": {
          "atk": 6,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 0,
          "uptime": 0.92
        },
        "desc": "變更雙刀客的分裂斬、分裂下劈技能。 攻擊時釋放劍氣，對前方造成範圍傷害。 冷卻時間減少。"
      },
      {
        "key": "basic_db",
        "zh": "基本+",
        "kr": "기본+",
        "skill": "技能3 旋轉突襲",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 14,
          "speed": 8,
          "uptime": 0.95
        },
        "desc": "變更雙刀客的旋轉突襲、螺旋突襲技能。 移動效果消失，旋轉突襲、螺旋突襲傷害判定視為基本攻擊。 旋轉突襲冷卻時間增加。"
      },
      {
        "key": "intersect",
        "zh": "交叉+",
        "kr": "교차+",
        "skill": "技能4 怒號疾風",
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
        "skill": "技能2 推進踢",
        "base": {
          "atk": 0,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 12,
          "speed": 6,
          "uptime": 0.95
        },
        "desc": "對格鬥家的推進踢技能進行變化。 變更為突進技能，最後的連段技能、連段技能傷害量增加。"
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
        "desc": "變更格鬥家的空翻踢技能。 連續技動作取消，空翻踢以迎擊命中時，冷卻時間減少。（手動流首選；與熱血+同為技能5互斥）"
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
        "desc": "變更格鬥家的爆裂拳技能。 爆裂拳命中時，如果周圍沒有其他敵人，則對目標發動追加攻擊。"
      },
      {
        "key": "passion",
        "zh": "熱血+",
        "kr": "열혈+",
        "skill": "技能5 空翻踢",
        "base": {
          "atk": 8,
          "dmg": 16,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "變更格鬥家的空翻踢技能。 將腳上蓄積的火焰之力以劍刃形態釋放，對前方敵人造成範圍傷害。（自動／範圍流首選；與強擊+同為技能5互斥）"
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
        "desc": "對格鬥家的蓄力拳技能進行變化。 蓄力動作消失，迎擊時留下弱化效果：弱點暴露。 對被賦予弱點暴露的敵人造成的下一次1回連段技能會無視部分防禦力並增加暴擊率。"
      },
      {
        "key": "leap",
        "zh": "跳躍+",
        "kr": "도약+",
        "skill": "技能2 重踏踢",
        "base": {
          "atk": 0,
          "dmg": 13,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 10,
          "speed": 8,
          "uptime": 0.92
        },
        "desc": "變更格鬥家的重踏踢技能。 著地時攻擊範圍變大，根據技能的移動距離，距離越遠對敵人造成越大傷害。"
      },
      {
        "key": "agility_f",
        "zh": "爆發力+",
        "kr": "순발력+",
        "skill": "技能3 後退步",
        "base": {
          "atk": 6,
          "dmg": 12,
          "critRate": 6,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 10,
          "uptime": 0.95
        },
        "desc": "變更格鬥家的後退步技能。 以後退步對敵人造成傷害時，敵人的移動速度減慢。"
      },
      {
        "key": "collision",
        "zh": "衝撞+",
        "kr": "충돌+",
        "skill": "技能1 蓄力拳",
        "base": {
          "atk": 8,
          "dmg": 14,
          "critRate": 0,
          "critDmg": 0,
          "addDmg": 6,
          "speed": 0,
          "uptime": 0.9
        },
        "desc": "變更格鬥家的蓄力拳技能。 將擊中的敵人擊飛遠處，被擊飛的敵人撞擊地點周圍的敵人受到範圍傷害。"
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
  const SEASON_META = {
    S0: { star: 6, suffix: '' },
    S1: { star: 8, suffix: '' },
    S2: { star: 10, suffix: ' (★10)' },
  };

  // S2 韓服各職業社群主流 Top 3 飾品 key（S0／S1 主流順位即為 CLASS_ACCESSORY_TEMPLATES 前 3 項，且 3 顆必為不同技能槽）
  const S2_META_ACC_KEYS = {
    warrior: ['gladiator_acc', 'collapse', 'charge'],
    greatsword: ['merciless', 'elastic', 'sever'],
    swordmaster: ['heavysword', 'pierce', 'flash'],
    knight: ['breakthrough', 'courage', 'earthquake'],
    archer: ['spiral', 'anchor', 'hawk'],
    crossbow: ['piercebolt', 'gunpowder', 'buckshot'],
    longbow: ['ultrasound', 'whirlwind', 'response'],
    mage: ['meteor', 'thunderclap', 'icelance'],
    firemage: ['bombard', 'eruption', 'blueflame'],
    icemage: ['glacier', 'snowfield', 'icesword'],
    lightningmage: ['flashbolt', 'thunderstorm', 'conduit'],
    healer: ['wave', 'blessing', 'vow_h'],
    priest: ['judgment', 'execution', 'crusade'],
    monk: ['lantern', 'thunderclap_m', 'karma'],
    darkmage: ['shackle', 'temperance', 'madness'],
    bard: ['ecstasy', 'ensemble', 'deception'],
    dancer: ['footstep', 'transition', 'cheer'],
    musician: ['tuning', 'finale', 'circulation'],
    thief: ['explosion', 'trap', 'dusk'],
    dualblade: ['thousandneedles', 'intersect', 'whirlwind_db'],
    fighter: ['ascension', 'advance', 'strike'],
  };

  // 職業專屬飾品皆為「技能機制變化」（無面板攻%／傷%／暴擊%數值，無法以公式量化）：
  // 數值欄位一律設為 0（不計入六大乘區倍率），僅標記社群推薦順位 communityRank 與所屬技能槽 skillSlot 供排序、互斥防呆與自動配裝填格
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

      const tplByKey = new Map(templates.map((t) => [t.key, t]));
      const getTplSlot = (t) => {
        const m = String(t?.skill || '').match(/^(技能[1-6]|被動)/);
        return m ? m[1] : String(t?.skill || '').split(' ')[0];
      };

      const rankMapBySeason = {};
      const recSetBySeason = {};
      ['S0', 'S1', 'S2'].forEach((season) => {
        const availKeys = templates
          .filter((t) => (t.seasons || defaultSeasons).includes(season))
          .map((t) => t.key);
        const ordered = [];
        if (season === 'S2' && S2_META_ACC_KEYS[classId]) {
          S2_META_ACC_KEYS[classId].forEach((k) => {
            if (availKeys.includes(k) && !ordered.includes(k)) ordered.push(k);
          });
        }
        availKeys.forEach((k) => {
          if (!ordered.includes(k)) ordered.push(k);
        });
        const map = {};
        const recSet = new Set();
        const recSlots = new Set();
        ordered.forEach((k, idx) => {
          map[k] = idx + 1;
          const sk = getTplSlot(tplByKey.get(k));
          if (recSet.size < 3 && (!sk || sk === '被動' || !recSlots.has(sk))) {
            recSet.add(k);
            if (sk) recSlots.add(sk);
          }
        });
        rankMapBySeason[season] = map;
        recSetBySeason[season] = recSet;
      });

      templates.forEach((tpl) => {
        const seasons = tpl.seasons || defaultSeasons;
        const skillSlot = getTplSlot(tpl);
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

          const communityRank = rankMapBySeason[season]?.[tpl.key] || 99;
          const isCommunityRecommended = Boolean(recSetBySeason[season]?.has(tpl.key));
          const skillTag = skillSlot;

          list.push({
            id,
            season,
            star: sm.star,
            classId,
            className: cls.name,
            accKey: tpl.key,
            skillSlot,
            skillName: tpl.skill,
            communityRank,
            isCommunityRecommended,
            name: `【${cls.name}】${tpl.zh}${sm.suffix}`,
            shortName: `${tpl.zh}${sm.suffix}`,
            krName: `${tpl.kr} (${season})`,
            slot: 'accessory',
            rarity: 'legendary',
            tags: isCommunityRecommended ? ['社群推薦', cls.name, skillTag] : [cls.name, skillTag],
            atk: 0,
            dmg: 0,
            critRate: 0,
            critDmg: 0,
            addDmg: 0,
            speed: 0,
            uptime: 1,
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
      S0: { weapon: 's0_w_marvel', emblem: 's0_e_dazzling', armors: ['s0_a_berserkmask', 's0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_manatorrent'] },
      S1: { weapon: 's1_w_infinity', emblem: 's1_e_distantlight', armors: ['s1_a_paleflash', 's1_a_overwhelming', 's1_a_delicate', 's1_a_ancientguard', 's1_a_morningstar'] },
      S1_alt: { weapon: 's1_w_oblivion', emblem: 's1_e_distantlight', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_ancientguard', 's1_a_immortal'], label: '零神話高CP過渡流' },
      S2: { weapon: 's2_w_rockblade', emblem: 's2_e_eternalnight', armors: ['s2_a_dragonslayer', 's2_a_collapseborder', 's2_a_crackedseal', 's2_a_firstvow', 's2_a_opalchalice'] },
    },
    // Heavy Smash / Tank-DPS (Warrior, Greatsword, Knight)
    heavy_smash: {
      S0: { weapon: 's0_w_thousandswords', emblem: 's0_e_dazzling', armors: ['s0_a_berserkmask', 's0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_rockgiant'] },
      S1: { weapon: 's1_w_tyrant', emblem: 's1_e_distantlight', armors: ['s1_a_eternity', 's1_a_paleflash', 's1_a_overwhelming', 's1_a_delicate', 's1_a_outlaw'] },
      S1_alt: { weapon: 's1_w_gladiator', emblem: 's1_e_mountainlord', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_rockwatcher', 's1_a_ancientguard', 's1_a_claw'], label: '零神話覺醒破防流' },
      S2: { weapon: 's2_w_burningglory', emblem: 's2_e_liberation', armors: ['s2_a_dragonslayer', 's2_a_void', 's2_a_firstvow', 's2_a_opalchalice', 's2_a_boilingblood'] },
    },
    // Fast Crit / Multi-Hit Blade & Bow (Swordmaster, Dualblade, Archer, Crossbow, Longbow, Dancer)
    multi_crit: {
      S0: { weapon: 's0_w_thousandswords', emblem: 's0_e_dazzling', armors: ['s0_a_berserkmask', 's0_a_manatorrent', 's0_a_crystal', 's0_a_burningheart', 's0_a_rockgiant'] },
      S1: { weapon: 's1_w_waters', emblem: 's1_e_distantlight', armors: ['s1_a_flickerflame', 's1_a_overwhelming', 's1_a_delicate', 's1_a_darkhalo', 's1_a_ancientguard'] },
      S1_alt: { weapon: 's1_w_sworddance', emblem: 's1_e_distantlight', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_twilight', 's1_a_ancientguard', 's1_a_dawn'], label: '劍舞+覺醒高CP流' },
      S2: { weapon: 's2_w_death', emblem: 's2_e_eternalnight', armors: ['s2_a_dragonslayer', 's2_a_collapseborder', 's2_a_grayveil', 's2_a_crosschain', 's2_a_opalchalice'] },
    },
    // Elemental Caster (Mage, Firemage, Icemage, Lightningmage)
    caster: {
      S0: { weapon: 's0_w_forged', emblem: 's0_e_dazzling', armors: ['s0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_manatorrent', 's0_a_condensedmana'] },
      S1: { weapon: 's1_w_echoingwrath', emblem: 's1_e_distantlight', armors: ['s1_a_paleflash', 's1_a_overwhelming', 's1_a_delicate', 's1_a_worldmalice', 's1_a_ancientguard'] },
      S1_alt: { weapon: 's1_w_frostwind', emblem: 's1_e_archmage', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_blindprophet', 's1_a_ancientguard', 's1_a_obsession'], label: '霜風+大魔法師詠唱流' },
      S2: { weapon: 's2_w_radiance', emblem: 's2_e_liberation', armors: ['s2_a_dragonslayer', 's2_a_boneseal', 's2_a_opalchalice', 's2_a_sealmage', 's2_a_successor'] },
    },
    // Spirit / Hybrid Support-DPS (Healer, Priest, Bard, Musician, Darkmage)
    spirit_hybrid: {
      S0: { weapon: 's0_w_forged', emblem: 's0_e_wise', armors: ['s0_a_crystal', 's0_a_burningheart', 's0_a_giantarm', 's0_a_manatorrent', 's0_a_enlightenment'] },
      S1: { weapon: 's1_w_tyrant', emblem: 's1_e_distantlight', armors: ['s1_a_eternity', 's1_a_flickerflame', 's1_a_overwhelming', 's1_a_delicate', 's1_a_phantom'] },
      S1_alt: { weapon: 's1_w_sworddance', emblem: 's1_e_crackedearth', armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_phantom', 's1_a_ancientguard', 's1_a_morningstar'], label: '幻影+覺醒實戰流' },
      S2: { weapon: 's2_w_suppressed', emblem: 's2_e_eternalnight', armors: ['s2_a_dragonslayer', 's2_a_opalchalice', 's2_a_collapseborder', 's2_a_crackedseal', 's2_a_void'] },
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
    if (classId === 'fighter' && preferAuto) {
      if (season === 'S2') return ['s2_c_fighter_ascension', 's2_c_f_advance10', 's2_c_fighter_passion'];
      if (season === 'S1') return ['s1_c_f_advance', 's1_c_f_break', 's1_c_fighter_passion'];
      if (season === 'S0') return ['s0_c_f_advance', 's0_c_f_break', 's0_c_fighter_passion'];
    }
    const sorted = CLASS_ACCESSORY_RUNES.filter((r) => r.classId === classId && r.season === season).sort(
      (a, b) => (a.communityRank || 99) - (b.communityRank || 99)
    );
    const picked = [];
    const usedSkillSlots = new Set();
    for (const r of sorted) {
      const sk = r.skillSlot || '';
      if (sk && sk !== '被動' && usedSkillSlots.has(sk)) continue;
      if (sk) usedSkillSlots.add(sk);
      picked.push(r.id);
      if (picked.length >= 3) break;
    }
    return picked;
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
    warrior: [
      {
        suffix: 'taunt_armorbreak',
        title: '突擊隊長+＋鉤爪+・挑釁破甲前線流',
        desc: '戰士（守護熟練・自帶挑釁技能）專屬紅利配裝：施放挑釁常駐觸發「突擊隊長+」攻+20% 與 10% 防具破壞易傷，搭配高破防技能占比放大「鉤爪+」+24% 破防技傷。',
        gear: {
          weapon: 's1_w_gladiator',
          emblem: 's1_e_mountainlord',
          armors: ['s1_a_overwhelming', 's1_a_delicate', 's1_a_assaultcaptain', 's1_a_ancientguard', 's1_a_claw'],
        },
      },
    ],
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
        title: '天體排列＋雙子星・疊層追擊流',
        desc: '巴哈弓系專文推薦套裝：「雙子星」讓「天體排列」疊層翻倍加速暖機，搭配「遙遠之光」乘算暴傷、「超音波+」尋心箭音波追擊與團本「搖曳火焰」，六大乘區極度均衡。',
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
          title: `[S0] ${cls.name}：★6 經典團本畢業流`,
          desc: `S0 經典高配（技能改造 ${cls.skillMod}）：搭配該職三核心傳說飾品與絢爛／格里斯貝恩團本防具。`,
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
          title: `[S1 台服] ${cls.name}：覺醒／神話頂配畢業流`,
          desc: `台服 S1 主流天花板（技能改造 ${cls.skillMod}｜細工 ${cls.gemPriority}）：結合塔巴勒塔斯團本與覺醒/永恆核心。`,
          slots: buildSlotMap(prof.S1, acc1),
        });

        const communityList = CLASS_S1_COMMUNITY_PRESETS[cls.id] || [];
        communityList.forEach((cp) => {
          presets.push({
            id: `preset_s1_${cls.id}_${cp.suffix}`,
            classId: cls.id,
            season: 'S1',
            title: `[S1 社群推薦] ${cls.name}：${cp.title}`,
            desc: cp.desc,
            slots: buildSlotMap(cp.gear, acc1),
          });
        });

        presets.push({
          id: `preset_s1_${cls.id}_practical`,
          classId: cls.id,
          season: 'S1',
          title: `[S1 台服] ${cls.name}：${prof.S1_alt.label}`,
          desc: `無神話高 CP 實戰配裝：使用傳說核心武器與覺醒套防具，兼顧循環手感與無稀釋增傷。`,
          slots: buildSlotMap(prof.S1_alt, acc1),
        });

        // Extra S1 Auto-battle preset for Fighter (distinguishes Manual 強擊+ vs Auto 熱血+, both Skill 5 空翻踢)
        if (cls.id === 'fighter') {
          const acc1Auto = getTop3AccIdsForClassSeason('fighter', 'S1', true);
          presets.push({
            id: 'preset_s1_fighter_auto',
            classId: 'fighter',
            season: 'S1',
            title: '[S1 台服] 格鬥家：前進+擊破+熱血・自動高DPS流',
            desc: '台服 S1 自動／範圍特化（飾品 2・4・5｜技能改造 1・4・5）：以「熱血+」替換同為技能 5 的「強擊+」，搭配「前進+＋擊破+」三技不衝突。',
            slots: buildSlotMap(prof.S1, acc1Auto),
          });
        }
      }

      // S2 Preset (KR latest ★10 for all 21 classes)
      const acc2 = getTop3AccIdsForClassSeason(cls.id, 'S2', false);
      presets.push({
        id: `preset_s2_${cls.id}_kr`,
        classId: cls.id,
        season: 'S2',
        title: `[S2 韓服] ${cls.name}：★10 侵蝕／夜之祝福畢業流`,
        desc: `韓服 S2 最新高採用率配置（技能改造 ${cls.skillMod}｜細工 ${cls.gemPriority}）：搭配屠龍者與 ★10 核心三飾品。`,
        slots: buildSlotMap(prof.S2, acc2),
      });

      // Extra S2 Auto-battle preset for Fighter (since KR meta explicitly distinguishes Manual vs Auto熱血+)
      if (cls.id === 'fighter') {
        const acc2Auto = getTop3AccIdsForClassSeason('fighter', 'S2', true);
        presets.push({
          id: 'preset_s2_fighter_auto',
          classId: 'fighter',
          season: 'S2',
          title: '[S2 韓服] 格鬥家：昇天+前進+熱血・自動高DPS流',
          desc: '韓服 S2 自動戰鬥特化（技能改造 1・4・5）：以「熱血+」取代強擊+，木樁實測自動平均 DPS 提升 12.4%。',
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

  // ===========================================================================
  // 4.6 Per-Class Skill Traits, Role Passives & Positioning (21 Classes)
  // Verified against official 전투 숙련 passives, KR Arca.live empirical mechanics, and TW DB:
  //   - hasTaunt: ONLY 戰士 (warrior), 冰霜術士 (icemage 2技挑釁), 騎士 (knight) possess 挑釁/嘲諷 skills
  //   - mastery: 'guard' (守護: warrior/icemage/knight) | 'support' (支援: healer/priest/monk/bard) | 'dps'
  //   - canHealAlly: 'full' (healer/priest/monk/bard) | 'minor' (knight 百合印記) | false
  //   - range: 'melee' | 'mid' | 'ranged' (gates 2.5m~6m melee auras vs 18m ranged projectiles)
  //   - moveSkillFreq: 'high' | 'mid' | 'none' (gates 移動技能 runes vs 站樁未移動 runes)
  //   - chargeCastShare: fraction of kit using 施法/蓄力 (scales 霜風+/執念+/大魔法師/超自然+/啟示+/封印術士)
  //   - breakSkillShare: fraction of kit with 破防技能 tag (scales 鉤爪+)
  //   - counterRate: 'high' | 'low' | 'none' (gates 迎擊/反擊 runes)
  //   - auxSkillRate: 'high' | 'mid' | 'low' (gates 輔助/生存技能 runes)
  //   - lowResourceUptime: average fraction of combat below 50% resource
  //   - innateStatuses: class native DoT triggers ('fire'|'ice'|'lightning'|'poison'|'bleed'|'mental'|'dark'|'holy')
  // ===========================================================================
  const CLASS_SKILL_TRAITS = {
    // 1. 戰士系
    warrior:       { family: 'warrior', mastery: 'guard',   hasTaunt: true,  canHealAlly: false,   range: 'melee',  moveSkillFreq: 'mid',  chargeCastShare: 0.20, breakSkillShare: 0.42, counterRate: 'high', auxSkillRate: 'mid',  lowResourceUptime: 0.35, innateStatuses: [] },
    greatsword:    { family: 'warrior', mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'melee',  moveSkillFreq: 'none', chargeCastShare: 0.75, breakSkillShare: 0.32, counterRate: 'high', auxSkillRate: 'mid',  lowResourceUptime: 0.25, innateStatuses: [] },
    swordmaster:   { family: 'warrior', mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.25, breakSkillShare: 0.18, counterRate: 'high', auxSkillRate: 'mid',  lowResourceUptime: 0.30, innateStatuses: ['bleed'] },
    knight:        { family: 'warrior', mastery: 'guard',   hasTaunt: true,  canHealAlly: 'minor', range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.20, breakSkillShare: 0.35, counterRate: 'high', auxSkillRate: 'mid',  lowResourceUptime: 0.35, innateStatuses: [] },
    // 2. 弓手系
    archer:        { family: 'archer',  mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'ranged', moveSkillFreq: 'high', chargeCastShare: 0.22, breakSkillShare: 0.10, counterRate: 'none', auxSkillRate: 'low',  lowResourceUptime: 0.55, innateStatuses: [] },
    crossbow:      { family: 'archer',  mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'mid',    moveSkillFreq: 'mid',  chargeCastShare: 0.15, breakSkillShare: 0.12, counterRate: 'none', auxSkillRate: 'low',  lowResourceUptime: 0.65, innateStatuses: ['fire', 'lightning'] },
    longbow:       { family: 'archer',  mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.75, breakSkillShare: 0.15, counterRate: 'none', auxSkillRate: 'low',  lowResourceUptime: 0.55, innateStatuses: [] },
    // 3. 魔法師系
    mage:          { family: 'mage',    mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.72, breakSkillShare: 0.22, counterRate: 'none', auxSkillRate: 'mid',  lowResourceUptime: 0.65, innateStatuses: ['fire', 'ice', 'lightning'] },
    firemage:      { family: 'mage',    mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.80, breakSkillShare: 0.12, counterRate: 'none', auxSkillRate: 'low',  lowResourceUptime: 0.65, innateStatuses: ['fire'] },
    icemage:       { family: 'mage',    mastery: 'guard',   hasTaunt: true,  canHealAlly: false,   range: 'mid',    moveSkillFreq: 'mid',  chargeCastShare: 0.58, breakSkillShare: 0.20, counterRate: 'low',  auxSkillRate: 'mid',  lowResourceUptime: 0.55, innateStatuses: ['ice'] },
    lightningmage: { family: 'mage',    mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.78, breakSkillShare: 0.12, counterRate: 'none', auxSkillRate: 'mid',  lowResourceUptime: 0.65, innateStatuses: ['lightning'] },
    // 4. 治癒師系
    healer:        { family: 'healer',  mastery: 'support', hasTaunt: false, canHealAlly: 'full',  range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.40, breakSkillShare: 0.15, counterRate: 'none', auxSkillRate: 'high', lowResourceUptime: 0.50, innateStatuses: ['mental', 'holy'] },
    priest:        { family: 'healer',  mastery: 'support', hasTaunt: false, canHealAlly: 'full',  range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.55, breakSkillShare: 0.15, counterRate: 'none', auxSkillRate: 'high', lowResourceUptime: 0.55, innateStatuses: ['mental', 'holy'] },
    monk:          { family: 'healer',  mastery: 'support', hasTaunt: false, canHealAlly: 'full',  range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.10, breakSkillShare: 0.35, counterRate: 'high', auxSkillRate: 'high', lowResourceUptime: 0.35, innateStatuses: ['mental', 'holy'] },
    darkmage:      { family: 'healer',  mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'mid',    moveSkillFreq: 'mid',  chargeCastShare: 0.45, breakSkillShare: 0.15, counterRate: 'none', auxSkillRate: 'mid',  lowResourceUptime: 0.55, innateStatuses: ['mental', 'dark'] },
    // 5. 吟遊詩人系
    bard:          { family: 'bard',    mastery: 'support', hasTaunt: false, canHealAlly: 'full',  range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.35, breakSkillShare: 0.12, counterRate: 'none', auxSkillRate: 'high', lowResourceUptime: 0.50, innateStatuses: ['mental'] },
    dancer:        { family: 'bard',    mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.05, breakSkillShare: 0.12, counterRate: 'low',  auxSkillRate: 'low',  lowResourceUptime: 0.30, innateStatuses: [] },
    musician:      { family: 'bard',    mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'ranged', moveSkillFreq: 'none', chargeCastShare: 0.50, breakSkillShare: 0.12, counterRate: 'none', auxSkillRate: 'high', lowResourceUptime: 0.50, innateStatuses: ['mental'] },
    // 6. 盜賊系
    thief:         { family: 'thief',   mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.05, breakSkillShare: 0.18, counterRate: 'low',  auxSkillRate: 'low',  lowResourceUptime: 0.35, innateStatuses: ['poison'] },
    dualblade:     { family: 'thief',   mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.05, breakSkillShare: 0.28, counterRate: 'low',  auxSkillRate: 'mid',  lowResourceUptime: 0.30, innateStatuses: ['bleed'] },
    fighter:       { family: 'thief',   mastery: 'dps',     hasTaunt: false, canHealAlly: false,   range: 'melee',  moveSkillFreq: 'high', chargeCastShare: 0.18, breakSkillShare: 0.38, counterRate: 'high', auxSkillRate: 'mid',  lowResourceUptime: 0.30, innateStatuses: [] },
  };

  CLASSES.forEach((cls) => {
    cls.profile = CLASS_COMBAT_PROFILES[cls.id] || CLASS_COMBAT_PROFILES.warrior;
    cls.traits = CLASS_SKILL_TRAITS[cls.id] || CLASS_SKILL_TRAITS.warrior;
    cls.innateStatuses = cls.traits.innateStatuses;
  });

  // Exact sub-bucket routing overrides matching verified KR/TW rune tooltips:
  // - skillDmg: multiplies (1 + skillPower/8500) in C_active
  // - vulnDmg: [協同效應] 敵方受到傷害+% (non-stacking MAX in C_passive)
  // - armorBreakDmg: 防具破壞 敵方受到傷害+% (non-stacking MAX in C_passive)
  // - finalDmg: 獨立 L[最終傷害+%]
  // - heavyDmg / multiDmg: 獨立 D[強化群：強擊傷害% / 連擊傷害%]
  // - pursuitRate / basicPursuitRate / pursuitExtraMult / procDmg: K[追擊率 vs 普攻追擊 vs 固定直傷]
  // - cdr / castSpd / chargeCastSpd / basicAtkSpd: R[冷卻縮減·恢復 vs 技能速度 vs 詠唱蓄力速度 vs 普攻速]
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

  // ---------------------------------------------------------------------------
  // 台版 (TW) 實機文字校正與職業條件動態模型：以 starmoon.game-db.tw 收錄的 S0/S1 台版刻印說明為準。
  // 每筆會先把所有數值欄位歸零，再套用台版數值（避免舊估值殘留）。
  // 遊戲關鍵字：
  //   「計數」(舊稱積累)：需要達成 N 次條件才觸發 → 翡翠森林使每次多計 1 次
  //   「疊層」(舊稱累積)：每次觸發獲得層數        → 雙子星使每次多疊 1 層
  //   兩者互不影響（翡翠不加速疊層、雙子不加速計數）。
  // model：交給 runes-app.js 的動態模型（戰鬥時長、職業技能特性與定位、永恆消缺陷）計算實際期望值。
  // ---------------------------------------------------------------------------
  const RUNE_STAT_KEYS = [
    'atk', 'dmg', 'skillDmg', 'chargeSkillDmg', 'finalDmg', 'heavyDmg', 'multiDmg', 'critRate', 'critDmg', 'addDmg',
    'procDmg', 'pursuitRate', 'basicPursuitRate', 'pursuitExtraMult', 'vulnDmg', 'armorBreakDmg',
    'cdr', 'castSpd', 'chargeCastSpd', 'basicAtkSpd', 'speed', 'ultGauge',
  ];
  const TW_RUNE_OVERRIDES = {
    // ---- 缺陷與負面代價 ----
    s0_w_duel: { atk: 18, multiDmg: -6, uptime: 1, tags: ['單體'],
      desc: '攻擊力+18%，多重打擊傷害-6%（台版未標示「缺陷」，永恆無法消除此減益）' },
    s1_w_tyrant: { critDmg: 35, uptime: 1, model: 'tyrant', tags: ['缺陷', '高上限'],
      desc: '戰鬥中每秒暴擊傷害+3.5%（最多 10 層=+35%），開戰立即 10 層。缺陷：暴擊命中時失去 1 層（依職業命中頻率與暴擊率估算平均層數；搭「永恆」鎖滿 35%）' },
    s1_a_outlaw: { dmg: 20, critRate: 10, uptime: 1, model: 'outlaw', tags: ['缺陷'],
      desc: '戰鬥中每 5 秒有 75% 機率 5 秒內給傷+20%、暴擊率+10%。缺陷：未觸發時改為減少相同數值（期望值 給傷+10%／暴率+5%；搭「永恆」為 +15%／+7.5%）' },
    s1_w_gladiator: { dmg: 33, multiDmg: -10, uptime: 1, tags: ['缺陷', '高給傷'],
      desc: '對敵人造成的傷害+33%。缺陷：多段攻擊傷害-10%（搭「永恆」消除）' },
    s1_w_hermit: { skillDmg: 30, cdr: -9, uptime: 1, tags: ['缺陷', '技傷'],
      desc: '技能傷害+30%。缺陷：冷卻時間恢復速度-9%（搭「永恆」消除）' },
    s1_w_ancientmage: { cdr: 29, dmg: -10, uptime: 1, tags: ['缺陷', '極速冷卻'],
      desc: '冷卻時間恢復速度+29%。缺陷：對敵人造成的傷害-10%（搭「永恆」消除）' },
    s1_a_templar: { multiDmg: 23, critRate: -8, uptime: 1, tags: ['缺陷', '連擊'],
      desc: '連擊傷害+23%。缺陷：暴擊率-8%（搭「永恆」消除）' },
    s1_a_royalguard: { atk: 23, cdr: -7, uptime: 1, tags: ['缺陷', '高攻'],
      desc: '攻擊力+23%。缺陷：冷卻時間恢復速度-7%（搭「永恆」消除）' },
    s1_a_archon: { dmg: 23, castSpd: -8, uptime: 1, tags: ['缺陷', '給傷'],
      desc: '對敵人造成的傷害+23%。缺陷：技能使用速度與施法／蓄力速度-8%（搭「永恆」消除）' },
    s1_a_ancientguard: { atk: 23, uptime: 1, tags: ['缺陷', '高攻'],
      desc: '攻擊力+23%。缺陷：移動速度-8%（不扣輸出屬性之全職高 CP 防具）' },
    s1_a_eternity: { skillDmg: 15, uptime: 1,
      desc: '神話防具：移除所有「缺陷」效果；技能傷害與基本攻擊傷害+15%' },
    s1_a_spelltangle: { name: '咒文繩結', atk: 24, ultGauge: -15, uptime: 1, tags: ['高攻'],
      desc: '攻擊力+24%；絕招量條獲得量-15%（舊譯：咒文纏結；台版未標示「缺陷」，永恆不消除）' },

    // ---- 挑釁／嘲諷技能限定 (僅戰士、冰霜術士、騎士可觸發) ----
    s1_a_assaultcaptain: { atk: 20, armorBreakDmg: 10, uptime: 0.9, model: 'tauntOnly',
      desc: '挑釁（嘲諷）敵人時賦予防具破壞（10 秒敵受傷+10%，不重複），並在 15 秒內使自身攻擊力+20%（僅具挑釁技能職業可觸發：戰士／冰霜術士／騎士）' },
    s0_a_wanderingknight: { procDmg: 8, uptime: 0.9, model: 'tauntOnly',
      desc: '嘲諷敵人時製造吸收 5% 體力護盾，並對被嘲諷敵人造成各 3.8 倍基準傷害的持續傷害：恐懼與創傷（僅具挑釁技能職業可觸發：戰士／冰霜術士／騎士）' },

    // ---- 恢復隊友技能限定 (治癒師／祭司／修道士／吟遊詩人常駐，騎士微幅，其餘職業無法觸發) ----
    s0_e_goddesspower: { name: '權能', atk: 13, uptime: 0.95, model: 'allyHealOnly',
      desc: '恢復隊友體力時，目標與自身 12 秒內攻擊力+13%（冷卻 9 秒；舊譯：女神之權能，僅具恢復隊友技能職業可觸發）' },
    s0_a_spire: { dmg: 15, uptime: 0.9, model: 'allyHealOnly',
      desc: '恢復隊友體力時 15 秒內對敵人造成的傷害+5%（最多 3 層=+15%，冷卻 5 秒；僅具恢復隊友技能職業可觸發）' },
    s1_a_sacreddecree: { atk: 15, uptime: 0.9, model: 'allyHealOnly',
      desc: '恢復隊友體力時 5 秒內攻擊力+15%、恢復量+9%（僅具恢復隊友技能職業可觸發）' },
    s1_w_endlesscycle: { procDmg: 14, uptime: 0.85, stackRule: 'count', model: 'allyHealOnly',
      desc: '計數：恢復我方 20 次後下次攻擊展開 9m 黑暗傷害魔法陣（4.5 秒內每 0.5 秒造成 2.1 倍基準傷害）；攻擊敵人 20 次後下次恢復展開治療陣（每 0.5 秒最多計數 1 次；需具恢復隊友技能方可觸發）' },
    s1_e_guidinglight: {
      atk: 28,
      uptime: 1,
      model: 'guidinglight',
      tags: ['支援'],
      desc: '施放絕招時自身與周圍 15m 隊友 15 秒內攻擊力+8%；恢復隊友時自身 15 秒內攻擊力+20%（無恢復隊友技能職業僅能觸發絕招+8%）',
    },

    // ---- 職業系別專用 (XX系職業專用) ----
    s0_a_bladebastion: { procDmg: 10, uptime: 0.9, model: 'familyOnly', reqFamily: 'warrior',
      desc: '強擊命中時造成該技能威力 20% 的持續傷害：創傷（戰士系職業專用：戰士／大劍戰士／劍術士／騎士）' },
    s0_a_silentwind: { dmg: 13, uptime: 0.9, model: 'familyOnly', reqFamily: 'archer',
      desc: '周圍 3m 範圍內沒有敵人時，對敵人造成的傷害+13%（弓手系職業專用：弓手／弩手／長弓兵）' },
    s0_a_condensedmana: { name: '濃縮魔力', atk: 15, uptime: 1, model: 'familyOnly', reqFamily: 'mage', lowRes: true,
      desc: '持有資源低於 50% 時，攻擊力+15%（魔法師系職業專用；舊譯：凝縮魔力）' },
    s0_a_sacredtraining: { atk: 12, uptime: 0.9, model: 'familyOnly', reqFamily: 'healer', auxScale: true,
      desc: '使用輔助技能時 10 秒內攻擊力與對隊友治療量各+4%（最多 3 層=+12%；治癒師系職業專用）' },
    s0_a_thrillingmotif: { atk: 12, uptime: 1, model: 'familyOnly', reqFamily: 'bard', partyOnly: true,
      desc: '組隊遊戲時攻擊力+12%（吟遊詩人系職業專用；單人模式不生效）' },
    s0_a_gambler: { dmg: 12, uptime: 1, model: 'thiefOnly',
      desc: '對持有中毒／創傷的敵人給傷+12%，對無防備敵人給傷+5%（盜賊系職業專用；無中毒／創傷來源時僅吃無防備+5%）' },

    // ---- 疊層 (雙子星可加倍) ----
    s1_a_gemini: { castSpd: 7, uptime: 1, stackRule: 'stack', tags: ['疊層', '施法'],
      desc: '疊層：發生疊層效果時，會額外再發生一次。施法與蓄力速度、技能使用速度+7%（不影響「計數」符文）' },
    s1_w_sworddance: { atk: 20, critRate: 10, uptime: 0.95, stackRule: 'stack',
      desc: '疊層：每次攻擊命中 10 秒內攻+2%、暴率+1%（最多 10 層=攻+20%、暴率+10%，各層獨立計時）' },
    s1_a_dawn: { atk: 21, uptime: 0.95, stackRule: 'stack',
      desc: '疊層：每次使用技能 10 秒內攻擊力+3.5%（最多 6 層=+21%，各層獨立計時）' },
    s1_a_twilight: { dmg: 22.4, uptime: 0.9, stackRule: 'stack',
      desc: '疊層：每次攻擊命中 8 秒內給傷+1.4%（最多 16 層=+22.4%，各層獨立計時）' },
    s1_a_morningstar: { cdr: 18, uptime: 0.9, stackRule: 'stack',
      desc: '疊層：每次使用技能 8 秒內冷卻恢復速度+3%（最多 6 層=+18%，各層獨立計時）' },
    s1_w_demise: { atk: 44, uptime: 1, model: 'demise', stackRule: 'stack', tags: ['疊層', '高攻'],
      desc: '攻擊力+24%；疊層：與自己交戰的敵人被擊殺時 20 秒內攻+2%（最多 10 層；單王戰幾乎吃不到擊殺層）' },
    s1_w_celestial: { atk: 18, dmg: 18, uptime: 1, model: 'celestial', stackRule: 'stack',
      desc: '疊層：戰鬥中每 10 秒攻擊力與給傷+3%（最多 6 層=+18%／+18%），開戰立即 2 層；滿層時每次攻擊追加 20% 傷害，20 秒後失去全部層數' },
    s1_a_skyfurnace: { atk: 10, dmg: 28, uptime: 1, model: 'skyfurnace', stackRule: 'stack', tags: ['疊層', '絕招'],
      desc: '攻擊力+10%；疊層：戰鬥中每 5 秒獲得 1 層天空烈焰（最多 8 層，開戰 2 層）；施放絕招時消耗全部層數，15 秒內每層給傷+3.5%（最高+28%）' },
    s1_a_settingmoon: { atk: 26, uptime: 1, model: 'settingmoon', stackRule: 'stack',
      desc: '疊層：攻防+6%；開戰後直到戰鬥結束每 30 秒攻防再+2%（最多 10 層=共+26%，需約 5 分鐘疊滿）' },
    s1_a_darkomen: { atk: 18, dmg: 18, critRate: 18, uptime: 1, model: 'darkomen', stackRule: 'stack',
      desc: '疊層：每次施放絕招，直到戰鬥結束攻擊力／暴擊率／給傷各+0.6%（最多 30 層=各+18%，長線才有感）' },

    // ---- 計數 (翡翠森林可加速) ----
    s1_a_emerald: { dmg: 10, uptime: 1, stackRule: 'count', tags: ['計數'],
      desc: '計數：計數效果所需的次數額外多計 1 次（需 N 次→⌈N/2⌉ 次）。對敵人造成的傷害+10%（不影響「疊層」符文）' },
    s1_a_rockwatcher: { atk: 22, uptime: 0.82, stackRule: 'count',
      desc: '計數：強擊命中 7 次時，6 秒內攻擊力+22%' },
    s1_a_verdantholtree: { skillDmg: 22, uptime: 1, model: 'verdant', stackRule: 'count',
      desc: '計數：技能使用 5 次時，直到戰鬥結束技能傷害+2.2%（最多 10 層=+22%，需 50 次施放）' },
    s1_a_fairyflock: { cdr: 15, uptime: 0.95, stackRule: 'count',
      desc: '計數：技能使用 7 次時，所有技能冷卻時間減少 2.1 秒（冷卻 3 秒）' },
    s1_a_crystalpetal: { atk: 12, procDmg: 8, uptime: 0.92, stackRule: 'count',
      desc: '計數：暴擊命中 6 次時，下次攻擊造成 4.5 倍基準傷害，並使自身 10 秒內攻擊力+12%（冷卻 3 秒）' },
    s1_a_wooddeer: { atk: 12, procDmg: 8, uptime: 0.92, stackRule: 'count',
      desc: '計數：追加打擊命中 6 次時，下次攻擊造成 5.6 倍基準傷害，並使自身 10 秒內攻擊力+12%（冷卻 4 秒）' },
    s1_a_forgottensanctum: { procDmg: 14, uptime: 0.85, stackRule: 'count', model: 'meleeRange',
      desc: '計數：技能或基本攻擊使用 60 次時，5 秒內每 0.1 秒對自身周圍 2.5m 範圍亂射元素箭矢（1.5 倍基準傷害；近戰貼身向）' },

    // ---- 僅施法與蓄力加速 (依職業詠唱／蓄力技能占比折算) ----
    s1_w_frostwind: { atk: 20, chargeCastSpd: 25, uptime: 1,
      desc: '攻擊力+20%，施法與蓄力速度+25%（依職業詠唱／蓄力技能占比折算循環收益）' },
    s1_a_obsession: { dmg: 10, chargeCastSpd: 25, uptime: 1,
      desc: '施法與蓄力速度+25%，對敵人造成的傷害+10%（依職業詠唱／蓄力技能占比折算循環收益）' },
    s0_a_supernatural: { chargeCastSpd: 25, uptime: 0.75,
      desc: '使用技能或基本攻擊時，55% 機率 5 秒內施法及蓄力速度+25%（依職業詠唱／蓄力技能占比折算）' },
    s1_e_archmage: {
      chargeSkillDmg: 14,
      castSpd: 14,
      uptime: 1,
      awakenDur: 20,
      awakenBonus: { atk: 45, castSpd: 25 },
      desc: '攻擊時 50% 機率覺醒 20 秒，攻擊力+45%、技能使用速度與施法蓄力速度+25%（CD 90s）；常駐技能使用與施法蓄力速度+14%、施法及蓄力技能傷害+14%',
    },
    s2_w_revelation: { atk: 25, chargeCastSpd: 28, uptime: 1,
      desc: '法師／祭司／電法／大劍／長弓首選：常駐大幅提升攻擊力+25% 與施法／蓄力速度+28%（S2 版霜風+）' },
    s2_a_sealmage: { skillDmg: 20, chargeCastSpd: 14, uptime: 0.95,
      desc: '大劍（74% 採用率）與法系必帶：提升技能傷害+20% 與施法／蓄力速度+14%' },
    s2_a_scaledsage: { atk: 14, skillDmg: 16, chargeCastSpd: 12, uptime: 0.95,
      desc: '龍鱗法系防具：提升攻擊力+14%、技能傷害+16% 與施法／蓄力速度+12%' },

    // ---- 站樁／位移技能／交戰距離定位連動 ----
    s1_a_silentmountain: { atk: 22, uptime: 1, model: 'stationary',
      desc: '4 秒期間若未移動，攻擊力+22%（遠程站樁向；高頻位移職業覆蓋率低）' },
    s0_a_snipe: { atk: 15, uptime: 1, model: 'stationary',
      desc: '3 秒期間若未移動，攻擊力+15%（遠程站樁向；高頻位移職業覆蓋率低）' },
    s0_a_redpact: { name: '紅色盟約', atk: 18, uptime: 1, model: 'redpact',
      desc: '攻擊命中時於自身位置製造持續 10 秒魔力符文陣，站在符文上時攻擊力+18%（冷卻 15 秒；舊譯：赤紅盟約，依站樁率估算）' },
    s0_a_plainswanderer: { dmg: 12, uptime: 1, model: 'moveSkill',
      desc: '使用移動技能時，10 秒期間對敵人造成的傷害+12%、移動速度+30%（無位移技能職業無法觸發）' },
    s1_a_breeze: { multiDmg: 22, uptime: 1, model: 'breeze',
      desc: '戰鬥開始或使用移動技能時獲得 4 層持續 16 秒的加速（每層連擊傷害+5.5%，最高+22%），每 4 秒失去 1 層（依職業位移技能頻率估算）' },
    s1_a_windcage: { name: '風之箭', procDmg: 12, uptime: 1, model: 'windarrow',
      desc: '移動 10m 後下次攻擊向目標發射風之箭造成 12.7 倍基準傷害，並於 10 秒內使移動速度+20%（每 10 秒最多 2 次；舊譯：風之籠）' },
    s1_a_sun: { procDmg: 11, uptime: 0.95, model: 'meleeRange',
      desc: '每 3.5 秒對自身周圍 3m 範圍內的敵人造成 8.9 倍基準傷害（近戰貼身向，遠程職業覆蓋極低）' },
    s0_a_permafrost: { procDmg: 8, uptime: 1, model: 'meleeRange',
      desc: '戰鬥中每秒對周圍 4m 半徑內的敵人造成 1.2 倍基準傷害的持續傷害：冰凍（近戰／中距向）' },
    s0_w_fiercebattle: { dmg: 18, uptime: 1, model: 'crowd',
      desc: '自身周圍 5m 範圍內敵人越多，對敵人造成的傷害最多+18%（近戰群戰向，單王與遠程折減）' },
    s0_a_mercenaryking: { dmg: 12, uptime: 1, model: 'crowd',
      desc: '自身周圍 5m 範圍內敵人越多，對敵人造成的傷害最多+12%、受傷最多-6%（近戰群戰向，單王與遠程折減）' },
    s1_a_brawler: { dmg: 16, uptime: 1, model: 'brawler',
      desc: '自身周圍 6m 範圍內有敵人時給傷+12%~16%、減傷 8%~12%（3 名敵人達上限；近戰單王保底+12%，遠程職業難覆蓋）' },
    s1_a_approachingdeath: { procDmg: 14, uptime: 1, model: 'rangedDist',
      desc: '每 10 秒發射緩速黑暗球體，依飛行距離造成 14.4~31.2 倍基準傷害（18m 達最大倍率；遠程職業收益更高）' },

    // ---- 普攻減CD／迎擊／輔助技／破防技／低資源／絕招窗口連動 ----
    s1_w_infinity: { atk: 20, cdr: 20, basicAtkSpd: 12, uptime: 0.95, model: 'basicCdr',
      desc: '神話武器：攻擊力+20%；使用基本攻擊時所有技能冷卻時間減少 9%；使用技能時 5 秒內攻擊速度+12%（依職業普攻穿插頻率折算減 CD）' },
    s1_w_oblivion: { atk: 19, cdr: 16, uptime: 1, model: 'basicCdr',
      desc: '攻擊力+19%；基本攻擊命中時所有技能冷卻時間減少 9%（依職業普攻穿插頻率折算減 CD）' },
    s0_w_marvel: { cdr: 18, uptime: 1, model: 'basicCdr',
      desc: '基本攻擊命中時，所有技能冷卻時間減少 8%（依職業普攻穿插頻率折算減 CD）' },
    s0_w_ragingwind: { name: '席捲狂風', atk: 24, uptime: 1, model: 'basicStack',
      desc: '基本攻擊時 6 秒內攻擊力每次+4%（最多 6 層=+24% 攻；舊譯：狂風，依職業普攻頻率估算維持率）' },
    s0_a_sneakstrike: { atk: 24, uptime: 1, model: 'counterHit',
      desc: '迎擊（反擊）攻擊命中時，4 秒內攻擊力+24%（依職業迎擊頻率估算覆蓋率）' },
    s0_a_blackflame: { name: '黑色火焰', procDmg: 8, uptime: 1, model: 'counterHit',
      desc: '交叉迎擊命中對 3m 敵人造成 6.8 倍灼傷持續傷；迎擊攻擊對目標造成 8.7 倍恐懼持續傷（冷卻各 3 秒；舊譯：漆黑烈焰）' },
    s0_w_magicseeker: { name: '魔法探究者', dmg: 21, uptime: 1, model: 'auxSkill',
      desc: '使用輔助／生存技能時 7 秒內對敵造成的傷害+7%（最多 3 層=+21%），輔助／生存技能傷害+5%（舊譯：魔法探求者，依職業輔助技能頻率估算）' },
    s1_a_claw: { dmg: 24, uptime: 1, model: 'breakSkill',
      desc: '破防技能造成的傷害+24%，破防削韌量+24%，無防備傷害+24%（依職業破防技能占比與無防備窗口計算）' },
    s0_a_barrenland: { dmg: 9, pursuitRate: 6, uptime: 1, model: 'lowResource',
      desc: '持有資源低於 50% 時，對敵人造成的傷害+9%、追加攻擊機率+6%（依職業低資源時間占比估算）' },
    s1_a_desolation: { dmg: 12, pursuitRate: 7, uptime: 1, model: 'lowResource',
      desc: '持有資源低於 50% 時，對敵人造成的傷害+12%、追擊機率+7%（依職業低資源時間占比估算）' },
    s1_a_ruin: { atk: 25, uptime: 1, model: 'ult20',
      desc: '使用絕招時，20 秒期間攻擊力+25%（依絕招充能週期計算覆蓋率）' },
    s0_a_downpour: { name: '猛烈驟雨', dmg: 30, uptime: 1, model: 'ult15',
      desc: '使用絕招時，15 秒期間對敵人造成的傷害+30%（舊譯：傾盆大雨，依絕招充能週期計算覆蓋率）' },
    s0_a_overcharge0: { name: '過載', procDmg: 14, uptime: 1, model: 'ult10',
      desc: '使用絕招時，10 秒期間每秒對周圍敵人造成 4.8 倍基準傷害的持續傷害：觸電（舊譯：過充能）' },
    s0_e_goddessgrace: { name: '加護', dmg: 25, uptime: 1, model: 'grace30',
      desc: '戰鬥開始時及使用絕招時，30 秒期間對敵人造成的傷害+25%（舊譯：女神之加護，依戰鬥時長與絕招週期計算覆蓋率）' },
    s0_e_fierce: { heavyDmg: 18, uptime: 1, model: 'fierceHit',
      desc: '連擊命中時，5 秒期間對敵人造成的強擊傷害+18%（冷卻 10 秒，最高 50% 覆蓋率）' },
    s0_e_nimble: { multiDmg: 18, uptime: 1, model: 'nimbleHit',
      desc: '強擊命中時，5 秒期間對敵人造成的連擊傷害+18%（冷卻 10 秒，最高 50% 覆蓋率）' },

    // ---- 台版實機數值校正與幽靈屬性清除 ----
    s1_a_blindprophet: { awakenCdReduce: 38, uptime: 1,
      desc: '徽章「覺醒」的冷卻時間減少 38 秒（90s→52s）' },
    s1_a_meteor: { procDmg: 20, uptime: 0.92,
      desc: '塔巴勒塔斯團本符文（唯一互斥）：攻擊造成基準直傷並將充能轉為電力追加直傷（CD 15s）；電力≥100 覺醒／絕招進入超載，每秒向目標周圍 3.5m 發射 7.6 倍基準傷害魔力砲' },
    s1_a_supernova: { atk: 12, procDmg: 15, uptime: 0.92,
      desc: '塔巴勒塔斯團本符文（唯一互斥）：攻擊造成直傷並於 15 秒內攻+5%＋每點電力額外直傷與+0.04%攻（CD 15s）；覺醒／絕招消耗全電力對周圍 10m 釋放爆發直傷' },
    s1_a_resoundingthunder: { castSpd: 14, basicAtkSpd: 14, procDmg: 12, uptime: 0.92,
      desc: '塔巴勒塔斯團本符文（唯一互斥）：攻擊時 15 秒內技能使用速度、攻擊速度、施法蓄力速度+6%＋電力×0.06%（CD 15s）；電力≥100 覺醒／絕招超載命中釋放 7.6 倍電力直傷' },
    s1_a_lightningwhip: { name: '雷電之鞭', dmg: 18, procDmg: 10, uptime: 0.92,
      desc: '塔巴勒塔斯團本符文（唯一互斥）：攻擊時 15 秒內對敵人造成的傷害+9%＋電力×0.09%（CD 15s）；電力≥100 覺醒／絕招超載命中揮舞鎖鏈造成 7.6 倍直傷（舊譯：閃電鞭）' },
    s1_w_echoingwrath: { atk: 11, procDmg: 18, uptime: 0.95,
      desc: '神話武器：連擊命中造成前方 11 倍直傷＋3.5 倍冰凍持續傷；重擊命中造成前方 11 倍直傷＋3.5 倍灼燒持續傷（各 CD 8s）；常駐攻+5%（強化+10／+15 共+11% 攻）' },
    s1_a_shadowcorridor: { procDmg: 22, uptime: 1,
      desc: '神話防具：戰鬥中分別每 2／3／4 秒（+15 追加每 5 秒）發射魔力鎖鏈對前方造成 2.5 倍基準傷害' },
    s1_a_closedfate: { procDmg: 15, armorBreakDmg: 10, uptime: 0.95,
      desc: '神話防具：攻擊命中生成 1／2／4 重結界對目標及周圍造成 6.8 倍基準傷害，並賦予防具破壞（10 秒敵受傷+10%，不重複；CD 5s）' },
    s1_a_worldmalice: { dmg: 22, uptime: 1, model: 'worldMalice',
      desc: '神話防具：對持有元素持續傷害的敵人給傷+16%，無防備傷害+16%；強化 +10／+15 時給傷各額外+3%（無元素持續傷來源時無法穩定吃滿+16%）' },
    s1_a_wildfire: { critRate: 14, uptime: 0.9,
      desc: '攻擊擁有持續傷害：灼燒的敵人時，暴擊率在 5 秒內+14%（冷卻 3 秒）' },
    s1_a_snowmountain: { pursuitRate: 16, uptime: 0.9,
      desc: '攻擊擁有持續傷害：冰凍的敵人時，追擊機率在 5 秒內+16%（冷卻 3 秒）' },
    s1_a_sweepingwind: { procDmg: 15, uptime: 0.9,
      desc: '攻擊命中時於目標位置召喚龍捲風拉拽周圍 5m 敵人 3 秒，每 0.5 秒造成 3.8 倍基準傷害（冷卻 10 秒）' },
    s1_a_elemental: { procDmg: 14, uptime: 0.95,
      desc: '攻擊命中時向前方 10m 發射火／冰／電 3 種屬性投射物，分別造成 4.2 倍基準屬性直傷（冷卻 5 秒；屬直接屬性傷害非持續傷害）' },
    s1_w_ripplingblade: { procDmg: 15, basicAtkSpd: 10, uptime: 0.95,
      desc: '使用技能後下次基本攻擊命中額外造成 15.2 倍基準傷害，並使下 1 次攻擊的攻擊速度+10%' },
    s1_a_rush: { castSpd: 20, uptime: 0.5,
      desc: '使用技能時，25% 機率 5 秒期間施法與蓄力速度及技能使用速度+20%' },
    s1_a_sandstorm: { castSpd: 13, basicAtkSpd: 13, uptime: 1,
      desc: '常駐技能使用速度與攻擊速度+10%；命中無防備狀態敵人時 10 秒內額外+24%' },
    s1_w_destroyer: { atk: 18, dmg: 7, uptime: 1,
      desc: '常駐攻擊力+18%，無防備傷害+48%（無防備期折算約常駐給傷+7%）' },
    s1_a_pulverize: { atk: 6, dmg: 6, uptime: 1,
      desc: '常駐攻擊力+6%；命中無防備狀態敵人時 10 秒內給傷+28%（折算約常駐給傷+6%）' },
    s0_e_berserk: { dmg: 18, uptime: 0.15,
      desc: '對敵人造成的破防傷害+30%，無防備傷害+18%（僅於破防無防備窗口增傷）' },
    s0_a_stormplus: { name: '風暴+', castSpd: 40, basicAtkSpd: 40, uptime: 0.14,
      desc: '命中無防備狀態敵人時，5 秒期間技能施放速度與攻擊速度+40%（舊譯：暴風+）' },
    s1_w_goldenemblem: { dmg: 20, uptime: 1, tags: ['給傷'],
      desc: '對敵人造成的傷害+20%；裝備金色聖騎士神器時攻擊力額外+10%（神器加成未計入）' },
    s1_a_fixer: { dmg: 7, basicAtkSpd: 30, basicPursuitRate: 30, uptime: 1,
      desc: '對敵人造成的傷害+7%；攻擊速度+30%、基本攻擊追擊機率+30%（盜賊／雙刀普攻流）' },
    s1_w_countlesstraces: { atk: 17, basicAtkSpd: 30, basicPursuitRate: 30, uptime: 1,
      desc: '攻擊力+17%；攻擊速度+30%、基本攻擊追擊機率+30%' },
    s1_a_martialartist: { atk: 15, ultGauge: 20, uptime: 1,
      desc: '攻擊力+15%；絕招量條獲得量+20%' },
    s1_e_purepower: { dmg: 30, ultGauge: 20, uptime: 1, model: 'purepower',
      desc: '施放絕招時 30 秒內給傷+30%；絕招量條獲得量+20%（依絕招頻率估算覆蓋率）' },
    s1_e_predator: {
      name: '無情掠食者',
      dmg: 21,
      uptime: 1,
      awakenDur: 20,
      awakenTrigger: 'break',
      awakenBonus: { skillDmg: 55, cdr: 25 },
      tags: ['覺醒', '破防覺醒', '重置CD'],
      desc: '無防備攻擊（怪物破防）時覺醒，20 秒內技能傷害+55% 並重置所有技能冷卻（CD 90s）；常駐給予傷害+21%（舊譯：無慈悲的捕食者；需破防才觸發覺醒，木樁／無破防王不發動）',
    },
    s1_e_moltenearth: {
      name: '熔化大地',
      procDmg: 10,
      uptime: 1,
      awakenDur: 20,
      awakenBonus: { procDmg: 28 },
      tags: ['覺醒', '直傷'],
      desc: '攻擊時 50% 機率覺醒 20 秒，常駐直傷週期縮短為每 1 秒並改為範圍傷害（CD 90s）；常駐每 5 秒對 5m 內最近目標造成 11.8 倍基準傷害（舊譯：熔融大地）',
    },
    s1_e_scatteringblade: {
      name: '飛舞之劍',
      basicPursuitRate: 24,
      basicAtkSpd: 24,
      uptime: 1,
      awakenDur: 35,
      awakenBonus: { atk: 55, basicAtkSpd: 20, basicPursuitRate: 20 },
      tags: ['覺醒', '普攻追擊'],
      desc: '攻擊時 50% 機率覺醒 35 秒，攻擊力+55%、攻擊速度+20%、基本攻擊追擊率+20%（CD 90s）；常駐攻擊速度+24%、基本攻擊追擊率+24%（舊譯：飛散之劍）',
    },
    s0_a_initial: { atk: 20, uptime: 1, model: 'opener',
      desc: '戰鬥開始時 30 秒內攻擊力+20%（戰鬥越長平均越低）' },
    s0_a_elementalist: { atk: 10.5, uptime: 1, model: 'elementalist',
      desc: '攻擊持有灼傷／冰凍／觸電的敵人時，各 9 秒內攻擊力+3.5%（各冷卻 10 秒，三系最高+10.5%；依自身元素來源計算）' },
    s0_w_soulreaper: { atk: 20, armorBreakDmg: 10, uptime: 1, model: 'mental',
      desc: '攻擊持有恐懼持續傷害的敵人時，賦予防具破壞（10 秒受傷+10%，不重複），並使自身 10 秒內攻擊力+10%（最多 2 層=+20%）' },
    s0_w_burst: { procDmg: 10, armorBreakDmg: 10, uptime: 0.9,
      desc: '暴擊命中時造成 5.6 倍基準傷害的創傷持續傷害，並賦予防具破壞（10 秒受傷+10%，不重複；冷卻 3 秒）' },
    s0_w_forgotten: { dmg: 25, cdr: -6, uptime: 1,
      desc: '深淵地獄武器：對敵人造成的傷害+25%，所有技能冷卻時間增加 6%' },
    s0_e_wise: { cdr: 18, uptime: 1,
      desc: '所有技能冷卻時間減少 18%' },
    s0_a_crystal: { dmg: 12, uptime: 1,
      desc: '格里斯貝恩團本防具：戰鬥中每秒獲得共鳴，給傷+2%（最多 12 層=+24%），疊滿後層數逐漸歸零再重疊（平均約+12%）' },
    s0_a_burningheart: { dmg: 12, uptime: 1, model: 'timeramp', ramp: { interval: 5, max: 10, start: 0, stat: 'dmg', per: 1.2 },
      desc: '格里斯貝恩團本防具：戰鬥中每 5 秒給傷+1.2%、受傷+0.4%（最多 10 層=+12%；持有傾盆烈焰時受傷改為減傷）' },
    s0_e_steadfast: { name: '堅實+', atk: 10, uptime: 1, model: 'timeramp', ramp: { interval: 15, max: 10, start: 0, stat: 'atk', per: 1 },
      desc: '攻擊命中時直到戰鬥結束每 15 秒攻擊力與防禦力各+1%（最多 10 層=+10%，需 150 秒疊滿；舊譯：堅固+）' },
    s0_a_enlightenment: { name: '領悟', atk: 10, uptime: 1,
      desc: '職業等級達 40 以上時攻擊力+6%，達 65 以上時額外+4%（常駐+10% 攻；舊譯：覺悟）' },
    s0_a_giantarm: { procDmg: 8, armorBreakDmg: 10, uptime: 0.9,
      desc: '格里斯貝恩團本防具：攻擊命中時對目標與周圍 2.5m 造成 10881 傷害，並賦予護甲破壞（10 秒受傷+10%，不重複；冷卻 10 秒）' },
    s1_a_hunter: { dmg: 17.5, uptime: 1,
      desc: '對敵人造成的傷害+10%；攻擊體力 80% 以上或 30% 以下的目標時 10 秒內給傷再+15%（約半場觸發）' },
    s1_a_wedge: { procDmg: 10, armorBreakDmg: 10, uptime: 0.75,
      desc: '攻擊時造成 25.4 倍基準傷害；目標無防備時賦予防具破壞（10 秒受傷+10%，不重複；冷卻 10 秒）' },
    s1_a_treebark: { dmg: 20, uptime: 1,
      desc: '對敵人造成的傷害+20%；使用快捷欄道具時 10 秒內受傷-10%；受到持續傷害時自動使用繃帶（冷卻 20 秒）' },
    s1_a_pouringflame: { heavyDmg: 5, procDmg: 10, uptime: 0.9, tags: ['強擊', '火傷'],
      desc: '強擊傷害+5%；攻擊命中時召喚火焰，8 秒內每秒對 3m 敵人造成 1.9 倍基準傷害（冷卻 8 秒；非疊層符文）' },
    s1_a_forgedlight: { dmg: 21, uptime: 1,
      desc: '對敵人造成的傷害+24%，無防備傷害-15%（已折算為約+21% 給傷）' },
    s1_a_earthrumble: { atk: 8, uptime: 1, model: 'earthrumble',
      desc: '攻擊力+8%；戰鬥開始時額外攻擊力+30%，每 3 秒減少 2%（約 45 秒歸零，短戰速刷極強）' },

    // ---- S0 異常直傷武器（清除幽靈常駐給傷%） ----
    s0_w_plague: { name: '疫病+', procDmg: 8, uptime: 0.85,
      desc: '攻擊命中賦予 5 秒腐敗；持有目標死亡時對周圍所有敵人造成 11.6 倍基準傷害的持續傷害：中毒（舊譯：瘟疫+）' },
    s0_w_harshwinter: { name: '凜冽寒冬', procDmg: 8, uptime: 0.9,
      desc: '強擊命中造成 4.2 倍基準傷害的持續傷害：冰凍，並使目標 10 秒內移速-50%、攻擊力-10%（冷卻 3 秒；舊譯：冷酷寒冬）' },
    s0_w_livinglightning: { name: '活體雷霆', procDmg: 8, uptime: 0.9,
      desc: '使用強擊技能時，6 秒內基本攻擊額外造成 1.7 倍基準傷害的持續傷害：觸電（冷卻 10 秒；舊譯：躍動雷火）' },
    s0_w_burningember: { name: '燃燒餘燼', procDmg: 8, uptime: 0.9,
      desc: '使用連擊技能時，6 秒內基本攻擊對周圍最多 4 名敵人造成 1.3 倍基準傷害的持續傷害：灼傷（冷卻 10 秒；舊譯：燃燒火種）' },
    s0_w_harmony: { procDmg: 9, uptime: 0.9,
      desc: '攻擊命中時 35% 機率造成 6.3 倍基準傷害的持續傷害：灼傷、冰凍或觸電（冷卻各 10 秒）' },
    s0_w_lightdark: { procDmg: 9, uptime: 0.9,
      desc: '攻擊命中時 35% 機率造成 9.4 倍基準傷害的持續傷害：審判或絕望（冷卻各 10 秒）' },
    s0_w_agony: { procDmg: 9, uptime: 0.9,
      desc: '攻擊命中時 35% 機率造成 6.3 倍基準傷害的持續傷害：中毒、創傷或恐懼（冷卻各 10 秒）' },
    s0_w_twistedblade: { procDmg: 11, uptime: 0.9,
      desc: '深淵地獄武器：使用技能後下次基本攻擊對敵人周圍 3m 所有敵人造成 7.6 倍基準傷害的持續傷害：絕望' },
    s0_a_loomingshadow: { name: '陰影逼近', dmg: 9, procDmg: 5, uptime: 0.95,
      desc: '深淵地獄防具：連擊命中造成 0.55 倍絕望持續傷，10 秒內給傷+3%（最多 3 層=+9%，CD 0.5s；舊譯：襲來暗影）' },
    s0_a_poisonmist0: { name: '毒瘴', procDmg: 7, uptime: 0.95,
      desc: '攻擊命中於目標位置製造 4 秒毒霧，每秒對 3m 內敵人造成 1 倍中毒持續傷（冷卻 4 秒；舊譯：毒霧）' },
    s0_a_frozenflame: { name: '冰封火苗', procDmg: 8, uptime: 0.9,
      desc: '刻印於上衣時普攻 30% 機率造成 12.5 倍灼傷；刻印於下裝時技能 30% 機率造成 12.5 倍冰凍（冷卻 10 秒；舊譯：冰凍之焰）' },

    // ---- 特定持續傷害觸發防具（需對應異常來源） ----
    s0_a_frozenplus: { name: '冰封+', procDmg: 8, uptime: 1, model: 'dotGate', reqDot: 'ice',
      desc: '攻擊持有持續傷害：冰凍的敵人時，5 秒後造成 5.2 倍基準追加傷害（冷卻 5 秒；舊譯：凍結+，需冰凍來源）' },
    s0_a_agonyplus: { procDmg: 8, uptime: 1, model: 'dotGate', reqDot: 'mental',
      desc: '攻擊持有持續傷害：恐懼的敵人時，對周圍 6m 敵人造成 4 倍基準恐懼持續傷（冷卻 5 秒；需精神恐懼來源）' },
    s0_a_weakenplus: { procDmg: 8, uptime: 1, model: 'dotGate', reqDot: 'poison',
      desc: '攻擊持有持續傷害：中毒的敵人時，造成 5.2 倍基準追加傷害（冷卻 5 秒；需中毒來源）' },
    s0_a_erosion0: { procDmg: 9, uptime: 1, model: 'dotGate', reqDot: 'dark',
      desc: '攻擊持有持續傷害：絕望的敵人時，依自身賦予弱化數造成 4.16／5.2／7.8 倍基準傷害（冷卻 5 秒；需暗黑絕望來源）' },
    s0_a_polarnight: { procDmg: 8, uptime: 1, model: 'dotGate', reqDot: 'holy',
      desc: '攻擊持有持續傷害：審判的敵人時，額外造成 3.1 倍基準傷害的持續傷害：絕望（冷卻 3 秒；需神聖審判來源）' },

    // ---- 純防禦／回血／充能符文（清除虛構輸出給傷%） ----
    s0_a_blackoath: { name: '黑色誓約', uptime: 1,
      desc: '攻擊命中時於自身位置製造 10 秒保護符文陣，站在符文上時受到傷害-18%（冷卻 15 秒；舊譯：漆黑誓約，純防禦效果）' },
    s0_a_offeringplus: { uptime: 1,
      desc: '攻擊持有持續傷害：審判的敵人時恢復 1.8% 體力（冷卻 5 秒，純續航效果）' },
    s0_a_protectionplus: { uptime: 1,
      desc: '受到的持續傷害減少 20%（純防禦效果）' },
    s0_a_lifeplus: { uptime: 1,
      desc: '受到敵人傷害時 10 秒內防禦力+0.5% 並總共恢復 0.4% 體力（最多 10 層，純防禦續航效果）' },
    s0_a_citadelplus: { name: '要塞+', uptime: 1,
      desc: '體力在 75% 以上時，受到敵人的傷害減少 10%（舊譯：城砦+，純防禦效果）' },
    s0_a_brawlplus: { uptime: 1,
      desc: '自身周圍 5m 範圍內敵人越多，受到敵人的傷害最多減少 15%（純防禦效果）' },
    s0_a_survivalinstinct: { uptime: 1,
      desc: '被敵人攻擊破防時，6 秒期間受到傷害減少 30%（純防禦效果）' },
    s0_a_endlessvitality: { uptime: 1,
      desc: '追加攻擊命中時恢復自身 1.3% 體力（冷卻 0.5 秒，純續航效果）' },
    s0_a_fiercewill: { ultGauge: 12, uptime: 1, model: 'beHit',
      desc: '受到敵人傷害時 35% 機率獲得 9 點絕招量條（冷卻 3 秒；純絕招充能效果）' },

    // ---- 會被重置／有觸發條件的層數：連動職業參數 ----
    s0_w_blindrage: { dmg: 24, uptime: 1, model: 'resetMulti',
      desc: '連擊命中時給傷+2%（最多 12 層=+24%），非連擊命中立即解除（依職業連擊比例估算平均層數）' },
    s0_w_risingmist: { name: '翻湧迷霧', atk: 24, uptime: 1, model: 'hitReset',
      desc: '戰鬥中每 2 秒攻擊力每次+6%（最多 4 層=+24% 攻），受到傷害時效果重置（舊譯：湧起之霧，依職業距離與組隊估算維持率）' },
    s0_w_oldgladiator: { name: '古劍鬥士', atk: 24, uptime: 1, model: 'beHit',
      desc: '受到敵人傷害時 6 秒內攻擊力每次+4%（最多 6 層=+24% 攻；舊譯：古角鬥士，依職業距離與單人／組隊受擊率估算）' },
    s1_a_chaos: { model: 'dotNeeded' },
    s2_w_giantrage: { model: 'resetHeavy' },
    s2_w_radiance: { model: 'radianceDot' },
    s2_w_darkcloud: { model: 'darkcloudDot' },
    s2_a_dignity: { model: 'mastery' },
    s2_a_pride: { model: 'supportMastery' },
    s2_a_silverhymn: { model: 'allyHealOnly' },
    s2_a_sleepingearth: { model: 'stationary' },
    s2_a_blurryform: { model: 'moveSkill' },
    s2_a_forestguide: { model: 'rangedDist' },
    s2_a_revenge: { model: 'counterHit' },
    s2_a_gravekeeper: { model: 'gravekeeperDot' },
    s2_a_seaserpent: { model: 'seaserpentDot' },
    s2_a_formless: { model: 'formless' },
  };
  // model-only entries (no TW text override, e.g. S2) keep their base stats and attach dynamic class/trigger model.
  const TW_MODEL_ONLY = new Set([
    's1_a_chaos',
    's2_w_giantrage',
    's2_w_radiance',
    's2_w_darkcloud',
    's2_a_dignity',
    's2_a_pride',
    's2_a_silverhymn',
    's2_a_sleepingearth',
    's2_a_blurryform',
    's2_a_forestguide',
    's2_a_revenge',
    's2_a_gravekeeper',
    's2_a_seaserpent',
    's2_a_formless',
  ]);
  OFFICIAL_RUNES.forEach((r) => {
    const ov = TW_RUNE_OVERRIDES[r.id];
    if (!ov) return;
    if (!TW_MODEL_ONLY.has(r.id)) {
      RUNE_STAT_KEYS.forEach((k) => {
        if (r[k] !== undefined) r[k] = 0;
      });
      r.twVerified = true;
    }
    Object.assign(r, ov);
  });

  // ---------------------------------------------------------------------------
  // 符文基本能力值（主屬性）— 依星等／原型而異（台版 DB：starmoon.game-db.tw）
  // 每個陣列索引 = 強化等級 +0 ~ +20（DB 原始表第 0 格為占位，已移除）
  //   武器：攻擊力（唯一影響輸出的主屬性）
  //   防具：防禦力；徽章／飾品：追加生命（不影響輸出，僅供顯示）
  // 6★ = Tier7、6★原型 = Tier7_Original、8★（含神話）= Tier9；S2 10★ 台版尚無資料，暫以 8★ 數值估算
  // ---------------------------------------------------------------------------
  const RUNE_BASE_STAT_TABLES = {
    weapon: {
      key: 'atk',
      label: '攻擊力',
      t6: [550, 707, 785, 825, 864, 903, 982, 1060, 1139, 1217, 1335, 1649, 1963, 2277, 2591, 2906, 3220, 3534, 3848, 4162, 4476],
      t6proto: [597, 768, 853, 895, 938, 981, 1066, 1151, 1237, 1322, 1450, 1791, 2132, 2473, 2814, 3155, 3496, 3838, 4179, 4520, 4861],
      t8: [723, 930, 1033, 1084, 1136, 1188, 1291, 1394, 1498, 1601, 1756, 2169, 2582, 2995, 3408, 3821, 4234, 4648, 5061, 5474, 5887],
    },
    armor: {
      key: 'def',
      label: '防禦力',
      t6: [236, 267, 283, 291, 298, 306, 322, 338, 353, 369, 393, 455, 518, 581, 644, 707, 770, 832, 895, 958, 1021],
      t6proto: [256, 290, 307, 316, 324, 333, 350, 367, 384, 401, 426, 495, 563, 631, 699, 768, 836, 904, 972, 1040, 1109],
      t8: [310, 351, 372, 382, 392, 403, 423, 444, 465, 485, 516, 599, 682, 764, 847, 930, 1012, 1095, 1177, 1260, 1343],
    },
    hp: {
      key: 'hp',
      label: '追加生命',
      t6: [508, 712, 813, 864, 915, 966, 1068, 1169, 1271, 1373, 1525, 1932, 2339, 2745, 3152, 3559, 3966, 4372, 4779, 5186, 5593],
      t6proto: null,
      t8: [756, 1059, 1210, 1286, 1361, 1437, 1588, 1739, 1891, 2042, 2269, 2874, 3479, 4084, 4689, 5294, 5899, 6504, 7109, 7714, 8319],
    },
  };
  const RUNE_MAX_ENHANCE = 20;
  // 台版「原型：」刻印（S0 6★，與一般版並存，主屬性約 +8.5%）
  const PROTOTYPE_RUNE_IDS = new Set([
    // 武器 9 款
    's0_w_ragingwind', 's0_w_blindrage', 's0_w_thornvine', 's0_w_burst', 's0_w_magicseeker',
    's0_w_twistedblade', 's0_w_marvel', 's0_w_forgotten', 's0_w_forged',
    // 防具 17 款
    's0_a_icebreaker', 's0_a_mercenaryking', 's0_a_stable', 's0_a_enlightenment', 's0_a_supernatural',
    's0_a_torch', 's0_a_silentwind', 's0_a_gambler', 's0_a_snipe', 's0_a_loomingshadow',
    's0_a_bladebastion', 's0_a_sneakstrike', 's0_a_sacredtraining', 's0_a_condensedmana',
    's0_a_wanderingknight', 's0_a_thrillingmotif', 's0_a_elementalist',
  ]);
  OFFICIAL_RUNES.forEach((r) => {
    if (PROTOTYPE_RUNE_IDS.has(r.id)) r.hasPrototype = true;
  });

  // Returns { key, label, value, tierLabel, verified } for a rune's main stat, or null.
  function getRuneBaseStat(rune, opts = {}) {
    if (!rune) return null;
    const group = rune.slot === 'weapon' ? 'weapon' : rune.slot === 'armor' ? 'armor' : 'hp';
    const tbl = RUNE_BASE_STAT_TABLES[group];
    const lv = Math.max(0, Math.min(RUNE_MAX_ENHANCE, Math.round(Number(opts.level) || 0)));
    const star = Number(rune.star) || 6;
    const proto = Boolean(opts.proto && rune.hasPrototype && tbl.t6proto);
    let arr = tbl.t6;
    let tierLabel = '6★';
    if (star >= 8) {
      arr = tbl.t8;
      tierLabel = star >= 10 ? '10★' : '8★';
    } else if (proto) {
      arr = tbl.t6proto;
      tierLabel = '6★原型';
    }
    return { key: tbl.key, label: tbl.label, value: arr[lv], tierLabel, verified: star < 10, level: lv };
  }

  // 6★ 一般版武器攻擊力 = 計算基準（裝 6★ 武器時倍率 1.00）
  function getReferenceWeaponAtk(level) {
    const lv = Math.max(0, Math.min(RUNE_MAX_ENHANCE, Math.round(Number(level) || 0)));
    return RUNE_BASE_STAT_TABLES.weapon.t6[lv];
  }

  // Verified KR SNOMET Crit Stat -> Panel Crit Rate % & Base Crit Multiplier % converter:
  // CritRate(%) = 50 * (1 - 2 / (2 + CritStat / 1000)) = 50 - 100 / (2 + CritStat / 1000)
  // BaseCritDmg(%) = (1.40 + CritStat / 5000) * 100 = 140 + CritStat / 50
  function convertCritStatToPanel(critStat, bonusCritRatePct = 0) {
    const s = Math.max(0, Number(critStat) || 0);
    const statRate = 50 - 100 / (2 + s / 1000);
    const statMult = 140 + s / 50;
    return {
      critStat: s,
      statCritRate: Math.round(statRate * 10) / 10,
      critRate: Math.min(100, Math.round((statRate + bonusCritRatePct) * 10) / 10),
      critDmg: Math.round(statMult * 10) / 10,
    };
  }

  // ---------------------------------------------------------------------------
  // 角色面板全 25 項能力值結構（100% 對齊台版遊戲能力值畫面排版與韓服 공식/나무위키）
  //   - scores (3): 戰鬥力、生活力、魅力
  //   - five   (5): 力量、技巧、智力、意志、幸運
  //   - base   (2): 攻擊力、防禦力
  //   - sub   (15): 左欄 8 項（破防、強擊強化、連段強化、技能威力、廣域強化、恢復力、要害迴避、追擊）
  //                 右欄 7 項（傷害減少、快速攻擊、連擊強化、快速技能、追加體力、絕招、暴擊）
  // ---------------------------------------------------------------------------
  const CHAR_STAT_FIELDS = [
    // 頂部評分
    { key: 'combatPower', label: '戰鬥力', kr: '전투력', group: 'score', max: 999999, aliases: ['戰力', '戰鬥力', '전투력'] },
    { key: 'lifePower', label: '生活力', kr: '생활력', group: 'score', max: 999999, aliases: ['生活力', '생활력'] },
    { key: 'charmPower', label: '魅力', kr: '매력', group: 'score', max: 999999, aliases: ['魅力', '매력'] },
    // 五維主屬
    { key: 'str', label: '力量', kr: '힘', group: 'five', max: 50000, subHint: '破防・減傷・強擊強化', aliases: ['力量', '힘'] },
    { key: 'dex', label: '技巧', kr: '솜씨', group: 'five', max: 50000, subHint: '快速攻擊・連段・連擊強化', aliases: ['技巧', '靈巧', '솜씨'] },
    { key: 'int', label: '智力', kr: '지력', group: 'five', max: 50000, subHint: '技能威力・快速技能・廣域', aliases: ['智力', '智慧', '지력'] },
    { key: 'will', label: '意志', kr: '의지', group: 'five', max: 50000, subHint: '追加體力・恢復力・絕招', aliases: ['意志', '의지'] },
    { key: 'luck', label: '幸運', kr: '행운', group: 'five', max: 50000, subHint: '要害迴避・暴擊・追擊', aliases: ['幸運', '행운'] },
    // 基礎攻防
    { key: 'atk', label: '攻擊力', kr: '공격력', group: 'base', max: 999999, aliases: ['攻擊力', '공격력'] },
    { key: 'def', label: '防禦力', kr: '방어력', group: 'base', max: 999999, aliases: ['防禦力', '방어력'] },
    // 左欄 8 項副屬性（依實機由上至下順序）
    { key: 'breakStat', label: '破防', kr: '브레이크', group: 'subLeft', row: 0, max: 50000, reforgePool: 'offense', desc: '提升削韌效率與無防備狀態傷害（約 +數值/8500）', aliases: ['破防', '브레이크'] },
    { key: 'heavyStat', label: '強擊強化', kr: '강타 강화', group: 'subLeft', row: 1, max: 50000, reforgePool: 'offense', desc: '強擊觸發時獨立放大 (1 + 數值/8500) × (1 + 符文強擊傷%)', aliases: ['強擊強化', '強擊', '강타강화', '강타 강화'] },
    { key: 'comboStat', label: '連段強化', kr: '콤보 강화', group: 'subLeft', row: 2, max: 50000, reforgePool: 'offense', desc: '連段暖機疊滿時增傷（與強擊/連擊同區相加，暖機慢不建議刻意洗鍊）', aliases: ['連段強化', '連段', '콤보강화', '콤보 강화'] },
    { key: 'skillPower', label: '技能威力', kr: '스킬 위력', group: 'subLeft', row: 3, max: 50000, reforgePool: 'offense', desc: '放大技能傷害基底 (1 + 數值/8500) × (1 + 符文技能傷害%)', aliases: ['技能威力', '威力', '스킬위력', '스킬 위력'] },
    { key: 'aoeStat', label: '廣域強化', kr: '광역 강화', group: 'subLeft', row: 4, max: 50000, reforgePool: 'offense', desc: '多目標命中時增傷（單體團本／深淵首領戰效益極低，優先洗掉）', aliases: ['廣域強化', '廣域', '광역강화', '광역 강화'] },
    { key: 'recovery', label: '恢復力', kr: '회복력', group: 'subLeft', row: 5, max: 50000, reforgePool: 'defense', desc: '提升治療技能、吸血與藥水恢復量（防具第 1 詞條池）', aliases: ['恢復力', '回復力', '회복력'] },
    { key: 'evasion', label: '要害迴避', kr: '급소 회피', group: 'subLeft', row: 6, max: 50000, reforgePool: 'defense', desc: '受擊時機率迴避致命傷害（防具第 1 詞條池）', aliases: ['要害迴避', '急所迴避', '급소회피', '급소 회피'] },
    { key: 'pursuit', label: '追擊', kr: '추가타', group: 'subLeft', row: 7, max: 50000, reforgePool: 'offense', desc: '提升面板基礎追加打擊率（約 +數值/13000，與符文追擊率相加）', aliases: ['追擊', '追加打擊', '추가타'] },
    // 右欄 7 項副屬性（依實機由上至下順序）
    { key: 'dmgReduce', label: '傷害減少', kr: '피해 감소', group: 'subRight', row: 0, max: 50000, reforgePool: 'defense', desc: '直接降低承受傷害（防具第 1 詞條池首選）', aliases: ['傷害減少', '減傷', '피해감소', '피해 감소'] },
    { key: 'fastAtk', label: '快速攻擊', kr: '빠른 공격', group: 'subRight', row: 1, max: 50000, reforgePool: 'offense', desc: '提升普攻出手速度（普攻減 CD 流或雙刀／盜賊普攻追擊流較有感）', aliases: ['快速攻擊', '빠른공격', '빠른 공격'] },
    { key: 'multiStat', label: '連擊強化', kr: '연타 강화', group: 'subRight', row: 2, max: 50000, reforgePool: 'offense', desc: '連擊觸發時獨立放大 (1 + 數值/8500) × (1 + 符文連擊傷%)，追擊/持續傷亦可維持', aliases: ['連擊強化', '連擊', '연타강화', '연타 강화'] },
    { key: 'fastSkill', label: '快速技能', kr: '빠른 스킬', group: 'subRight', row: 3, max: 50000, reforgePool: 'offense', desc: '加快技能施放／蓄力動作與冷卻循環效率', aliases: ['快速技能', '빠른스킬', '빠른 스킬'] },
    { key: 'hp', label: '追加體力', kr: '추가 체력', group: 'subRight', row: 4, max: 999999, reforgePool: 'fixed', desc: '提升角色最大生命值上限', aliases: ['追加體力', '追加生命', '추가체력', '추가 체력'] },
    { key: 'ultStat', label: '絕招', kr: '궁극기', group: 'subRight', row: 5, max: 50000, reforgePool: 'offense', desc: '提升絕招威力與絕招量條獲得速度（連動純粹之力／天穹熔爐／黑暗預兆覆蓋率）', aliases: ['絕招', '終極技', '궁극기'] },
    { key: 'critStat', label: '暴擊', kr: '치명타', group: 'subRight', row: 6, max: 50000, reforgePool: 'offense', desc: '同時提升基礎暴率 [50% - 100%/(2+數值/1000)] 與基礎暴傷 [140% + 數值/50]，並與符文暴傷獨立乘算', aliases: ['暴擊', '爆擊', '치명타'] },
  ];

  const CHAR_STAT_FIELD_BY_KEY = new Map(CHAR_STAT_FIELDS.map((f) => [f.key, f]));

  // 全 21 職業主屬／副屬與推薦副屬性養成方向
  const CLASS_PRIMARY_STATS = {
    warrior:       { primary: 'str',  secondary: 'will', coreSubs: ['critStat', 'heavyStat', 'breakStat', 'skillPower'] },
    greatsword:    { primary: 'str',  secondary: 'will', coreSubs: ['heavyStat', 'critStat', 'skillPower', 'fastSkill'] },
    swordmaster:   { primary: 'str',  secondary: 'dex',  coreSubs: ['critStat', 'heavyStat', 'multiStat', 'skillPower'] },
    knight:        { primary: 'str',  secondary: 'will', coreSubs: ['critStat', 'heavyStat', 'skillPower', 'pursuit'] },
    archer:        { primary: 'dex',  secondary: 'luck', coreSubs: ['critStat', 'multiStat', 'pursuit', 'skillPower'] },
    crossbow:      { primary: 'dex',  secondary: 'will', coreSubs: ['critStat', 'multiStat', 'pursuit', 'heavyStat'] },
    longbow:       { primary: 'dex',  secondary: 'will', coreSubs: ['critStat', 'heavyStat', 'fastSkill', 'skillPower'] },
    mage:          { primary: 'int',  secondary: 'luck', coreSubs: ['critStat', 'skillPower', 'multiStat', 'fastSkill'] },
    firemage:      { primary: 'int',  secondary: 'will', coreSubs: ['critStat', 'heavyStat', 'skillPower', 'fastSkill'] },
    icemage:       { primary: 'int',  secondary: 'will', coreSubs: ['critStat', 'multiStat', 'pursuit', 'skillPower'] },
    lightningmage: { primary: 'int',  secondary: 'luck', coreSubs: ['critStat', 'multiStat', 'fastSkill', 'pursuit'] },
    healer:        { primary: 'int',  secondary: 'will', coreSubs: ['fastSkill', 'multiStat', 'skillPower', 'recovery'] },
    priest:        { primary: 'int',  secondary: 'will', coreSubs: ['critStat', 'heavyStat', 'skillPower', 'fastSkill'] },
    monk:          { primary: 'will', secondary: 'str',  coreSubs: ['critStat', 'multiStat', 'fastSkill', 'pursuit'] },
    darkmage:      { primary: 'int',  secondary: 'will', coreSubs: ['critStat', 'multiStat', 'skillPower', 'pursuit'] },
    bard:          { primary: 'dex',  secondary: 'int',  coreSubs: ['fastSkill', 'multiStat', 'ultStat', 'critStat'] },
    dancer:        { primary: 'dex',  secondary: 'luck', coreSubs: ['critStat', 'multiStat', 'pursuit', 'fastSkill'] },
    musician:      { primary: 'int',  secondary: 'dex',  coreSubs: ['critStat', 'multiStat', 'fastSkill', 'skillPower'] },
    thief:         { primary: 'dex',  secondary: 'luck', coreSubs: ['critStat', 'multiStat', 'heavyStat', 'pursuit'] },
    dualblade:     { primary: 'dex',  secondary: 'luck', coreSubs: ['critStat', 'multiStat', 'pursuit', 'fastAtk'] },
    fighter:       { primary: 'dex',  secondary: 'will', coreSubs: ['critStat', 'multiStat', 'heavyStat', 'fastSkill'] },
  };

  function sanitizeCharStats(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const out = {};
    let hasAny = false;
    CHAR_STAT_FIELDS.forEach((f) => {
      const v = raw[f.key];
      if (v === undefined || v === null || v === '') return;
      const cleaned = Number(String(v).replace(/,/g, '').trim());
      if (Number.isFinite(cleaned) && cleaned >= 0) {
        out[f.key] = Math.min(f.max, Math.round(cleaned));
        if (out[f.key] > 0) hasAny = true;
      }
    });
    if (!hasAny) return null;
    if (raw.updatedAt) out.updatedAt = String(raw.updatedAt);
    if (raw.source) out.source = String(raw.source);
    if (raw.glowStat && ['str', 'dex', 'int', 'will', 'luck'].includes(raw.glowStat)) {
      out.glowStat = raw.glowStat;
    }
    return out;
  }

  // 將角色原始能力值換算為六大乘區實戰百分比基底
  function convertCharStatsToCombat(rawStats, bonusCritRatePct = 2) {
    const s = sanitizeCharStats(rawStats) || {};
    const crit = convertCritStatToPanel(s.critStat || 0, bonusCritRatePct);
    const heavyPct = (s.heavyStat || 0) / 85;        // s / 8500 * 100
    const multiPct = (s.multiStat || 0) / 85;        // s / 8500 * 100
    const comboPct = (s.comboStat || 0) / 85;        // s / 8500 * 100
    const aoePct = (s.aoeStat || 0) / 85;            // s / 8500 * 100
    const skillPowerPct = (s.skillPower || 0) / 85;  // s / 8500 * 100
    const pursuitPct = (s.pursuit || 0) / 130;       // s / 13000 * 100
    const fastSkillPct = (s.fastSkill || 0) / 85;    // s / 8500 * 100
    const fastAtkPct = (s.fastAtk || 0) / 85;        // s / 8500 * 100
    const ultPct = (s.ultStat || 0) / 85;            // s / 8500 * 100
    const breakPct = (s.breakStat || 0) / 85;        // s / 8500 * 100
    const dmgReducePct = 50 - 100 / (2 + (s.dmgReduce || 0) / 2500);
    const evasionPct = 35 - 70 / (2 + (s.evasion || 0) / 2500);
    return {
      raw: s,
      critStat: crit.critStat,
      statCritRate: crit.statCritRate,
      baseCritRate: crit.critRate,
      baseCritDmg: crit.critDmg,
      heavyPct,
      multiPct,
      comboPct,
      aoePct,
      skillPowerPct,
      pursuitPct,
      fastSkillPct,
      fastAtkPct,
      ultPct,
      breakPct,
      dmgReducePct,
      evasionPct,
    };
  }

  const RUNE_PRESETS = generateAllClassPresets();

  // Official Mabinogi Mobile Class & Archetype 64x64 Silhouette PNGs
  // Pre-bundled as inline base64 data URIs (~33KB raw PNGs, canonical files in ./img/classes/*.png)
  // for 0ms instant modal/codex rendering and 100% offline file:/// reliability.
  const CLASS_ICON_DATA_URLS = {
    "archer": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEdElEQVR4nO2bMYwcNRSGvzuQQIpApAvo0nCzKKlCJApoKaK9REIhUhTKREigFLuhjVLSUnAXmrR0NEmVvVOkFFQRSZOKSLsJQUoCogSEEErxKGwrPp8947E9M6C9X7K857Hn+f1jP79n+1awICIsG1bNj2VUHjQBy6o8wOoyKw/WFFhW7BMwdAeGxtIT8PLQHQBWgDFQARvAS8BPwCPgGvBnp9JFZMhUichM6rHZZR9WBlwGJ8BWZN0FcBJ4WLoTQxEwBrZbtumEhCGM4JvUK78IlI+Ab1G2ohiGIODLQPkWyiC+g1LWR9IHwIwwCevApq4z07/r0bPRez1g6OaB+psNxrHytJlYdSZNfeqbgM8DytR19EoNCSIiz0XkgU7P2yg/BAFjUV/bYC4iJyLbxeIvEbkY26dSilXiH46hZIZ2mzaV1E8J0c/X2/S95JcVUU7NuOa57dS0Ud73volFSMiG9EYAsndo23Owcp75SEpNhvik9iWXwavW7xHK0/PBLHGh521wROch36ERJQlw123bY4t1edvCEJDsHZaMBh+iFN3Qf2+gnJFtqwzr2U4BmUeaqzSg4Fysswk2kuerJ32l35lsU7p0haeesifApwVlHNV58hToioAJfl/+E+DXgnJMTDA4AWNgjlJ8TtjofVFIno3kFQDyCXhV5yOdtnRu4wlwDrgDnAVuZMq0MSJ3fyDBcKyKyEl5sZVlPDrf1tZcRNb08zURuVvQEBrn6ruc97Rt4AYztjKVU+6Lxtas9rkkGPf6674IsONsFxOnTtOyVIIEI+t8HwTUhaOubx8b5BgSbiR23gRCWXFFTKWDIvKohoDDicJzbYIh4FjXBFyrUT5q16WBhNTpYIzua10T4Pv6of241JRCgmmTJTvmC7ko6cv7FLoeWV8kYyPEpCZH6JCnrO2BRiw+BO4BH6OiyDpku8AGTQT8niugBZ4CZ1CurQmlm5DlBkMzAb95ykrs5ITwFHUw0kRCbyPgD+CmUzYi5sQlDzYJvtjBxBudjwCAbzxlU7onwdiE0+wdCeXOByOtZegMP9cPiFmFfEuk8Uyzl+KUZcrF+x2TYMt2Sch+d5vKVYCEOz0QECKhVwIQFRf4SCh50NErCSk3RCqUUbJ3fraAS6XskpZRaRkV6tDFLHlzXb5gt1Nm14lG6hUZ937PArV0xaCy8pGTw94tNaxyl4S6OlHIuSPkdmJF5+s6HUQp9YZVtg4cqHnnghcKmN8mtxWbsfewxeA4cD9OhbyToW12ExD6KjYWwM/AM51+AX5EeYDPgL8z+mNwG3gPeBxTOYcA31Bzv5r9RUve7jJeolt2FXgL+Ay4HPWmDAtqb5N1FSLHyBa9OiT1IedcwF0F+sQOu0fAFHWHsDVSCBjr3Fjtx5Q56W2LHeAU8A/wdupLUm2AbfAupAovgBnwERnBUSoBRvkp8H2q8EK4pVMScmzAlN3XYv6XSHGEXgHeBX4o3psBMOR1+f8Elv5fZvYJGLoDQ2OfgKE7MDSWnoB/AT1bOHDPWEiEAAAAAElFTkSuQmCC",
    "archer_group": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAD8klEQVR4nO2bPW8TMRjHfwEmFtaCoBJSipAQDAiEQEyoQxOlEkLiG/CyNLDD0M+QtAMBurAwdENV0g/ABGwwtRFFIHYQElsxg+/o9Wr7bJ/vHCA/yUpz8T22/357Ht+1IYTgf+ZQ7ArEZipA7ArEZipA7ArEZipA7ArE5kjsClTAPHATuAx8BW6ZMv8LAjSBViZleVN0s60ATaCrKABgnPl7O/mefo4V+UOwwF6D5wz53hZaEkIUpabwZ0sIsS6EeCSEmLEoqygtO5Y/X2SzIYpjgRVgybZrCngHvABG+I0O18ClUZTBZhdoOhZq4hLQR06RoaNt13qMbDLZCLDpWLAtLdyEiCbAKtWJAPZCqBZgE1YC2KwBKVeBc8j99V7m+kryeQqYBS7aGlTwA3icsZlliL0I28AZq5weK/FibqW9psjTFEJ0hRBDx1U7ZZjYyNp0oaep+4FUlSs8RvZiG7lPP8BySCa0kD2+kHyvZP4DlY0Ak0+x5tib3aRHXbBuj48AnVxhNzxsNIUQG0KIXceG2bDsUpdYscAY6CCHdh/3FT5lhFzwUsfK2bmKHQyNketED7lO2NBHri9B4oxJOQ94yJ4/YGItyRssyJoUAUA6W23gu+b3PnAndKGTJADIkPuY4nof2fNZgsQosdeALLp1QNX4YfLZLl2qxxYWYhvMJ90+P1DkzXqXC2XLngQBBprGq9zZvGv9pawAsdeAHvsDqxTdsM/7CycTG/5EHAG6Ya/q+a4mb0o+cJr4KeAy59O0ZRBg6CtAjCnwBP1qf99wXxv4pfmthee2WLcAPdSNVM35PGmIraPrVaMap4DLnDelb4apMLFTQOfkDCju+TwvDb85jwKXM8GUReBV5vsVYAfpp58GjgKfgdfJ5xL+w15FE33Q9B644GTNY9jkT4SeGoakDtdhn0+ms8bjdU+Bu475fXs+b0NHx8VQ3buAz5xXYXpOsehiqG4BVgPa0p38nnUx4iOA0xDLMVvi3jw6AeZwcIpcBdAFL7ZcL3FvHtPZfyUCuBxc6gg5AkzngqaXJvZhI0ADueqWbTzAzwA2snzUXA86Apbw9bMPshPITsonzfWgI8D3oYWK5wFtgV4Aa2wORVcII8IzpKt8vqSd3QB1+YNtLDDD3ltZt0NWoCKs3w/wCYZAPrbu4zDXasZaAF9PcJMwu0J0yjwYKXpvaABslLBvQwfzMVohZZ8MraNeE0JEfDacKGugbDCkckfrajzAB831Sl+RyaaZ3GFEv6Q9nzRSHIpYPyfw3QWytJCe4ggZ7tb9f3iHkd7qAjI+6OHw/kAIAf5qYj8bjM5UgNgViM1UgNgViM1UgNgViM1vjdGpuhQsKxkAAAAASUVORK5CYII=",
    "bard": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFQElEQVR4nOWbT2hcVRTGf9FCF65jVv6BzhQEF0FQXLY1wqQo6MqKUBBdadON0j/uzEYDLpLoSrqwEmNWBl2koaa0LgKiUBVc1ExqgoVatWBFdKHVz8W919x5fTPvvJn35iXTDy7vvjvnvbnnu+eee+49M0OSGDQMDQ2ZZe8osR+VIc+gDiQBYCdhYAkAGwkDTQBkkzDwBEBnEoZyrgK1lPvlLvpUCVJXB0mWMqP2uOpl9kuakzRsfGclpVsCkLTmFV6L6pJ0WlItum9UrWQeErJ8wIy/LgF1Xz8I7AWa/v4z4JSvTwJHgbUsc6wSLSRksBVGPMaapKXofsOXmreGIFP5SFssoZMFBIdXT7TXo+sZ4H7gReA+4LBv29vjIPUFkkzLYBOnbDNqGwEe91eAd4EV4DXcFNkx6LQM1nBKN3EjuuTbR4CHfP0UTvEFf3838EspPS0JuwwydZxTq/vyILAYfb7hr+eK7Vp/0MkCGrj5HKMJ/A5cxFlBsIRzwLPA58AqzhfsDGR4ymuS3pP0vPf0AcOSnvH105LqksYkTfq2mao9vHklMAjtkXTBE3BA0uWorHjlAzlj2ooal6pWrggCDmgLexL3K3KWMKZWNHYSCVkCH3hFXpebCpJ00is+LGcFkxkkLFatZC8EjHhlQuSXHNE53z7h5WLsk3TM19fkIsXKFc5LQChhA5T2WRjpdiTEO8mJqhXuloCsEpOwL0FCPB3kiZzRNrGIvAcinTCD2wkeB74AzkefjftyNPFME7gMfAlc9W1XcMHVJvBnUZ1rhyIJAPgIeBqnaJPWQGo/8AgwleN9PwDfAd8Dn+LC7t8K6WlACWYVts9ZjrFbLKnAQ5cyCIhPh9J8QhEkSI6Inv1IWc5lIurosRJJkKTDvfS1LALiqSBJJ9QaRUrFktD18lpmXiB2gG/gHOBjUdt53GpxvIDvmgUmunqyhJFP8wUBJ1TudMjtHIteBpMIBykx0uKEbpbINDSBB4B/rA+UnRr7NqVtCniUW6fDGvBqj99XB17K80DZBFxs057mExZxUeFsj9+ZyxeUPQVeYCtpkoaTwCVazxjHcSNZA9b9NbRZMY41Z9mFc8tTDhoc1yuSnvL1uwzvvG54p/lIruwp8LNB5i3gHtyo/WGQ/9sgY7aWsgn4ySg3i73T1wwyyTR+W5RNwBXgL6OstdOWub1tLADcltaCdaPcN912JA39IGDTKGe1gFGDTDNbxKEfBFhTZuNGOYtFWa2pLwRsZIsA9nm7ylbIPA88kSJjtgBLcrRXFJ00/QR42dc/BP5NkUnmNNui7EgwYAmbiV8HbuKWumWcwxvFrSarwMfAvV42RHvvsEUIuI3QLlxyt4ELu9svxyVHgqEkzwa7wZuSnvT1kGipSfo1ITftv++SpCOS3u/Ut35ZANitoBOmgAs4J7fOrdvtG8DDwHTUtgDMtX1jnyyg3QFJHsxLGo3elfzxliRt+tG/6S2h8r1AjHXguR6enwcEvI1LpKStGrtxDvAs22Q3mFbiE+MicUjSj75uPhqrgoAySDgk6StJZ5QzV9BPJ5hEg3y7wCRu4NJku/391/6dTdxP9WzRYEUWEMqd3hrSHFo7BAdXU+vyGjtGc55gKJCwDdCg9TgsWEYTN5oh2brsZY/461mcJS2zdXw2jvEHm///gH6bkGBBA7fOh1hgmR7+s9DyD4IdQsI0TvEG6RuhXGiJA/L8365ChCP1hSxBC1I13iGWUAhSI8EdYgmFoG0ofLuQ0HEvcDuQkLkZGnQSTLvBQSbBvB0eVBL+Awa+1YknZhf8AAAAAElFTkSuQmCC",
    "bard_group": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADcklEQVR4nO2au24TQRSGvwCiSUGFKBAFygbxBnQgUUQbkHgFGkSFTY2UDokW7LQIKnqQwAk0tDyDHTqgQAgpHRWHYj2w2axn58zO7HiDP2lk2Ts7Puef25nLmojwP3MqtQGpWQmQ2oDUrARIbUBAMp+XTooAI2AGTIApIPM0AXLbiydFAMM2sFn5/haLCGdiWxSZEfAL+GrJcxrYoxDmoPqwzwLkwFCRfxvYrf7Y1y6QA/sU/d6V7bof+9gCJhTOzDja35uoFauPLcD0d43zUIwDx+ijADue79UK1kcBLnu+Vxso9XEMuKnI+xG4TzFm1HaBtZ7tBwyAsfKd88CPRQ/71AJGuM/7Y4paPwB+2jL2RQCN81A4fsUl47ILsAY8w+78IfAJ+AJsAZfQrAxFZJnTSJq5Vsp/TkTuiMi6638s8yBoIr5FzIBb1CxwNKToAtk8Gec2qW+ytkgviPMQX4CzwA2Kvrkx/1xvWWYw5yGOABvAdeAuhfMhCeo8hBPANOkB+kWKK8Gdh/YCbFBMUZo52ocozkM7AZ4CD1qWoSG48+Bn/BbwArgY2JYkaJfDA+A9J8R50LUAbTxeZsy/JmwGTM1gGaX5A86hsEtIWsdzS5m5opyRa2irTS5dYAe/mh8D9yzP94GrHuWGpUEhTS2VmSpqweU/8lQtQLv7Yjh2AGHBZX8/2hhgE6BNVFe7/9YifzIBfNEabMv/oYUdjSwSIKNdTO91Vr+A1wHLOoZNgDbYNjK0+d+0MaSJWAcjmu5T3hyp8hn41t6cxcQSYBN3EZ5Ynr0LYIudBfNj5jjX5yIysOQZNMzDTRFmFmv+N8n2cOoggMlrE2E6f26cyebfNeUnEWDSYKDI0Rq2ieBDU+uJLoBrGBxLhOjOS4MALt3AUBbBd+VYJtrqr5qaMmicCSlC9MHPpKYMmYgcKgwvr9pcW0+VzmpfxO1oTHMm/xt4BHwHXnrOzLX3+WLhejY4Jd5+f5kx8LCD//mLqwAZujt5vnRa++AeCh8Q//DD3OjoFM1aYBd4HMmOMcXOUOf43A/I0e/42NijOPZKgs9qcJ+ir4YYE5I6D/7LYXMJaYjlCloDQ+C257vhCBRQuKzuDK9E5EKXwU7bQEiD2d2p7inOKFrNHglGehvLfEmqE/p4WTooKwFSG5CalQCpDUjNH1pmu0mIhfAPAAAAAElFTkSuQmCC",
    "crossbow": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEqElEQVR4nO2avYskRRjGf6vnB4qCoYE6Bz2GJoIIIsiCOLt/gojeH3DjxQYbuYiIyay5aKLGnkzLJaKRYHh4eDMLKyKcgdEFgsjda1DV9ju11dVdXd1TdzgPFDNdXV3v2089b332nojwf8YDuR3IjR0BuR3IjR0BuR3IjR0BuR3IjR0BuR3IjQsRZQvgAFgDpzbd99iLmAoXmJevUBHxNfAFcHtY17aDGAIA7gJ7DfdK4AT4NtWpSMxSbMb2AeuGvDVGISXwJ/BBX4ciUABLa7PoW0lMHwCG6eedvEP69weFTVN1jarP19/MbPkTlXdi/YhGLAFaAf9gFFQQR0ABzKlfpCmkYnBA31AQkZg0kRqFyi9E5LKT56ZCRJYyHtYi8mDk+0Qr4FeMCqbUra7j7yZGFaUtd8Xmz9mUbIVSldUqqurUoXFgr0uVN3WeuQwsIt4nWgGIyNwyrlv7F6lVoLGU862+EpFZD7tL+6zOm9mW1yp4KqbePgQUDQRUJFQE+TDvYS9EAGJkXyobR2MTgIh8JZutuLDGV2L6iXc8L9+n1XUqReRG4P5K+dC53r5rgc+AP9R1Fb9T4Dvge+CS88y7PW1VeK7lfjUMTjEjQjcktoobFhXOGpSwTLBxo0UBVZiIGEWOqgAXp5heusKEWgm65Q+AHway6UM1QkyDpRSGXA67Ep8A14CrbIbDq8CK+OnrHZtC+Nn+dq57KALm1ArQs8WmPmFqy81JmMd7cBb9xAjxX4jp8bv0CbpvWEh4JnndppAv+7a+ziPBEAToiY4e55tI6DtPCBFwUUSOReSWInQrBOjW97H+svOCoXmCiMjHAVsrEbkWuK+xtVFgrv77xvkf2RwdQvMEgLcSfCkb/oeRqICbivVQuYVs4iyghKbWa1OADrnO75Aq/7vWYJeYcxEiwdcXtBFQ2egsf0kMgYJ6M6OL5NwyE0wo+MLhhPPT2TvA3y02joH3OvjyH1II0LMt316hCx9Jz9LcJ5TEzOkNjoC/Yh4YcirchiaVTAiT8EZvrzogNQRicIoJmReAD4Hf1L0J/rUDwDeMSEKOo7HrmDh9BfhJ5U/wrx0uYDY7nxnDmRQCfHt4MfgdeInN0AjNEx7vYaMV98Lh6CGbJEwIT5YGRQoB7qovBU0kXEqstxVDhcAQOAS+VNcT4DWnzIsMu3zO2gf48CbwaeD+0/jPF3oj9nTYRfWwDgd3tvaIc/1oh/tPttgt6XkW6GIoAqAmwSXglnPtvvDDbO7kPOSxMQOecPKHISFhMaRXXym7vV0XXis5j89T6x5qLTA2TjGt7a453sZ8I9AfCS2iEXUak6iEM48SeiuwryO+Y+7Uo69UElY23RaR18ckwN3srNDrfD6BBF+foMkYVQFNHzuULc9d3CIJoS32ZAK0GvT5vFinmowf2zJLGSZkmrbYt7YtjhjZX/EQsbQO7otp+X2p9+013k+w7W62Vuj8HcJQckTMlxlHEpali4WIPJZg86NAvZ3qSJ0JNmFG/U2PXiecYsbykuE+qJxhdpHWwCeOrVaMRcB9g3thQyQrdgTkdiA3dgTkdiA3dgTkdiA3dgTkdiA3/gXcPSnZQnAI7wAAAABJRU5ErkJggg==",
    "dancer": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAGvElEQVR4nO2aXYhVVRTHf6ORVKRWakoiOXNv9kEY0pe+BKU4k2RkSBFBkpmVjh9ID+ZT9NQnzQcpFlgUURBEaTN+JNhDEkNBhUXN3EktYQyGQtCXXv497H04++57zj7nfnUdmj9s9jlr77P32muvvdba6942SfyfMaXVDLQakwJoNQOtxqQAWs1AqzEpgFYz0Go0WwC3AVc3eY66cEkTxpwLrAPOAgeBv5owR8PQaAHsAO4AtmEEcNGjUUdgKTAE/AE8ygRZPDRGA94ElgFrgDMNGM9HJ1AE+lLaC0Cp5tEl1VM+kjRU5xhI6pbUk0AvSBqWQWdC+4Btr3nuepgesmV+AwQwYBc5YBft0yOktXX/1wIYkjQuaWEDFl9QJQoyO+5jIEUwNWtBLUawB2PpHwdOVvntANDt0R5M6NeV8v1lti549GICLR+qlFi3txPVFhfRmd8R2Gkfn6bQVasG1KqqhWonUrKq90i6PIEeqfSwR9+XIgB/Q3JvUDVHoNepa3E7SSoaqfpuj160tT/PuZRxep3nTjtuZx6m8gogGhRgX47+BSoZTRJaEXgKE0v4WAL87tEuAFd5tH8wIXeEVbbuI0eck1cAkYQHge9z9O8GRgABwxjDWQK2JPTdbNsGPfpy4DePdhaY79EOeu+bbV0ANmUxmkcAUSQGlUymwd3tImbhPZhdOeL1Ldo5+j16O/BljrkOOc8rvbbsY5DDULg+N6/xS/LhsvSZkkoJRm+KZ/RKtq+LtZK2eLQOZ97nEua8LsRrlgYsJD77I+Q3fmn9BoHZVPr5IrAYeNuhdQDnKY81zli6O96o8/5VwpxrQoxmCeBeb7K8SDvvAF+ktL8M7PVoHYSDLZ+nn4BjHi0tqAKqE0DarhYw53sAY/Aio9dnJz/l9S9ihNBP+Q1vBebcu7agQLkAThHbI0jelHe996AAss7ymHd+0/r5AYsUX2yKkk4mtHdLalO5PdgjaZHz3ifpMed9nmKblBb/X58wV6rtytKAuRntoZ3owiRJihhV9vv0AvcBqx3aRmCM2FMsojylNkYcX6QdyVMYe+Ui/Z4Q2FXfkoc8QFKY62KLjJX3LfhJSTdLesCh7Za0xj6XVB76utoW0kj/tph6XQ4JoNsbJMsF9gQEIMvUFEnLPfqIpGmS+h3adMVHw+Ujes66/vq8pAqgUTnBArAVo+6vAX8n9OkCfgFOAzcQG8cC8BkmoRoZ2k+c73oTnrM8Uu67SjUC8M9RARPynsCcuROYSGwXxnZsT2CkiPESq4FbgMOWvhJ4AXjGvq9wvnndluPA3ZZWjUsOI6BG/hFwz1zWme+XdJOkS+04SV7iLZmr8IspY6yRsQcfS9om6WtJd9m2aiPRhhwB1/+WKFdNH5uAnzGqXcJY8/sp37lngR+B94H1Dv1hYA/wiq2XYtLtYC5CeXa/6L37XiFGFVJMytr61jYNw4r9/q2SDnntJ526JOlK28fvF9xNp/jam9o3NIiv5kmW101b58GIpJ2SZku6U9Jep+2wpBmS9kv6NjDGjNCCVOkFTof6Zg3kI+QKO2Uk32cXmoW9MkKQYpd3WNLqwDfHM/hNEsCxUN+sgdzdTVK9yMAN2Ek7ZULZqbYskgly+iUNKl0we2R29vnA4iVpV04BuHyvC/Vtk4J/k+shTmi4Lq2AMYKhi0bJllFM0iJ6noG5ZLVj0mHttv8oJgGyMTDmG3acc8CHgX7uohZSeSFzeoYlOSuBluUCs/CdpAOSXrLPo5KukXS7pCM5xwhlfTtz9kNSZtJwPIFWwux8rcHIEluvcmjjVOb/aoWrlSFXDZB5BEIoYHIAvs+NEPneNuLjU8L8ujNmy3pgJrATI4ANwNPOGIPAjRg1dtFFZTI0wrDlaQQTcgdRz8/jJUxwM8u+R4mLPxPmiNJYBWAaJlSeZ2ntmIVHz4O2RMmS/ZQLYJD0xbsJ3LSMVAVz9aAE3APMAR6x9XRM3m+OLVdkjDFuyzvA0YT2qbYewQjFT5u5iBYdElI5soxERskbCfoYVuw2s+aoJROd+6e7ehafdf9PW3QtvytW4/vzCLVuAeRd/FGZYKlZi45KFPsn3VeaIoB2Sa9KOp+w6M8lbZBJYDZz0VHpkHRB8U/nVZV63CAYq721asPTOCwADmCiyIdqGaBeAbQSCzAC/5UaFw8T97/C0eI/oI7FQ3P+KttsbAfWAk8C39Q72ETSgMXEN8BlNGDxMDFswLXAE/b5PSpD7bpwsQvgKsx5/6FZE1zsAmg6JpINaAomBdBqBlqNSQG0moFWY1IArWag1fgX7ru6beKHmScAAAAASUVORK5CYII=",
    "darkmage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAE0klEQVR4nO1awYodRRQ9owtJhIhuAiMEjD0jAbPJMoKQIOSNKG40kJ1xlQE7+QHBjYhKMDPjIj+QRRYGVz7nA5KdSMjyzSNu8gMhOJKFOVlUlX1Tr7r7VnX1q4HMgWLedN2quvfU7aq6t2uFJF5mvFJagdI4JKC0AqVxSEBpBUrjIBBQA5gCoChTANVSRifZVb4jeb5HJrVcJvmI7ZiRrEYa+//SJ7BqFZlkHnhbGLpP8jrJTfvXx6gkaIRqq0idadCpMK4m+a5XX3kyo5KgFZxlImHL9qNx76WQoBWcCEW+SRysIvmfNT7FW0YhIUZYKrOdMNgdkk9IrkW0OTI2CbEzKNFHgq/oE5JXEhWVJGTdHWIbyNWbVrHaPp/aMhP1cs34aaCyo5CQ0kga2IdcO8doJKScBH+JkD2W0H8XvgDwh/29hgwnxlQC9oYMOgD/APgYGUlIjQWupg6YCdlISCVgF8CKHfwMgM8A3AvIvZXYvwZZSFghs+UEt7HoGbsAfgawCuBt+/ckjKJrAF4F8GzAmMcA3AawYf/fgyFmru4h4wrtb5EarJfeHQ5CPiAHkl+H0gSkrt5XAHzgPUsioTQBb0bK1wBmAG4CuBiov4Rmi1aRUJqA40q5CYzhOzCGAc1sSzwGsI4YEiIXm4pNVOef7VMWwfs9C9aEi9GgW+hijuytC2OM8Vs08XxbVJdCgFRwWygZygpJaMPxWV+b2G1mxvata5MmvzcUc4VMTI7SkRD0mpj9Xbu/VmxC5JjIUQttRsn3omlIrq+Ty6KDIaFnlztLwzTQJGJCr2PQa/oUd3n7oXG9zClKPA30/X0PAV0TcYqLRHam9buUdunwfS6mrlNKaIZrq5yvoJzBxyR/JPkryb86+vdTdq7/17r00rjt9QzG+0Y5+N7hvEEa85Gi74rKbS+GAIfNTAT4r4FczNqeaRe83sVuCAG5PED26eCe12xmsOKLHnCyp89ayEan67XK5kpD/+71e8Orr0i+T/KWkJlZI9t0cMRFzbyGgGS36ihfcxH+CfBWQKZNh3VBUtIkdVX6C0sOEnwPiEFo/C9tXfLX665ocA4TYzts2MjqiCZ8C6BCk7oKISXT/J5tt5ukEfrD4Tma8BMwBtxJHGsHJpHq418AF2DC2BW0E7EB4EPv2VEAPyTqY6B0Ff+QEfs6tJ0ESfK3CFky88dRbUIk5AnTCJ5jviPMYZIdO7b87dXvwSRI8iCSsZAnvD5g9knyAbuP2idIPgy0y3JtJ6VR7O4QigFcAkRrhD+mw9kSBMSQ8Imn8DTCaC0JgzxhCHsaEs6xuUMw2F3tmFlfh6GfxiqYxVBmaj8HsD9waVoHcBZmnz8K4JqoWwVwF8A7XpsNpJwHMs1KrhNjzcWw9ivFmA7fxnpDDgJykODn7zSXM9tIICOiwlwEDCEh1E572KlI/hkgQD0BOQloM+aNDvlTnuIp1+8+PUgEhEhoy+rkWjtCuUA1kTkvSEj4u8MezMouIS9UhOpjMEETac4RcZFrLAKAbhIqvBj1rSHmVkdGjPl12OUT5Jfamf29I+SuopDxwLge4BDyBPn7NICnYyvRhmUQACyS4JB2esuIZREAGBJqGKPnMK9BUeOB5RJwIFH6ikxxHBJQWoHSeOkJeA60dy2YktogIwAAAABJRU5ErkJggg==",
    "dualblade": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEy0lEQVR4nO1bPYsUQRAtz8APVBANBBODBeEQPxAVE8FE9hQRVkwuNxyXA8Xc0Gw8/QtmmrnenSb+BMHE3fUyU0M18hlMNVdb2z3T3TO9feI9aG63Z7rr1avqj+md2weA/mcs5SaQG3sC5CaQG3sC5CaQG74CnEjKIg28OPsKcKkFkVzw4uwrwMV4Htlw0ecmXwEuxPPIBi/OIZPg+UgiOeDN1VeAz0R0iz8fD6azOBhut6ji3AhfAb4Q0UP+fDOQ1CJhuD2kinMj9gU8DP0hottEdJi/vw2ilh4D/vuTiEbkG1wAvuUrgHf8+ROA0wFtU5fTzImY41fftiGT4AYRrRDRNSIqieh1QNvUeE0Vp2tUcdzwbhmgcg8VRvx9DKDcBdEvmQsxNzBXr/ahxsbCQJ8/5xShZA59EaBxSB+hBgs2YrJgJL57q95B6SnbkkuRUgCjslbdoABwJKHjR0QQDHqqLigQbdLOpNpLRegHgI8AnnPpt3C4L/r5yH1LvOT7zNAMHo6x6WdQAjgAYAI3TIrGlJGlP4MJ2y5FXfAwjCUmjd4FsFxDNIoY5oeXxjLbNoiajGMF0OSWAazVkI0hV1p7qrCGedGjJuFYAQizE88EwH4A6zWkQwjWRX+dbclhFzTzdyUAYWfykcS2HMRD5gLX2N/CvNBB637XAuhIDQEcAzB1OOATKb3MGUy576Gqb7X/aCsAWQg9aRDhak1fVxucf6Lqh235dyGALWVXAZwCsG1xZgx71HqYHVIG29zXqqpvs7x2LgBZyF9n4rZMsI1bm/NT7uO6R/vsAtgiuAr3cJARtE16Ju115F0ZlF0AI4JO+wE7olcHs0W2Ob/FbQaqfrtL51MI4MqEIWaXrztw7xvMcjpU9Z1GPqUALhGMY2drnH/quJbE+ZQCmKLT2+X8NwAPABwH8F5d62S2zyUAoTntP7Djl1kIifXU/BYhAGEnfXVGvOJ62+4ven+/GwWwOX8PwCHMP/UlG+85BZDOTwCc46IPUuRjc5uTpCwCXAFwQ9XtV86PUEX9nnJ8LByWK8gIwJLq8wbb2jUC9LCTxjp1pfMv2Bmd8jrqS3yvFE3bM+1aD5U2jQvMrvU6ZaXzj9gxWdcU9Uc1IvTFtTEyHIjoKGoCTc7bjshknz4i6JVjYWeCtuMqGX3paKGcH6N+cutjPhOkoyN1r8ZCToVthjcAHES1rhsMABwVzvv+eqR/9TkK4LHo9xXb2rDwCF45YgUo+K9MW7mkPWbim/y9zanwpkUEaatUnJILoIvtOHwTO2cAbXZ0Jv2nQkyJtbb8Q94QceEgEf1yXLtP7d8kGRDRG8e1Q0T0u03nXbwq63JwpeZaaP8rgbb90TKF6n67kzN27E9joXaCS5fOm4eYQtUFv7WB2bdR5GargP2wJVqErp2vi1ioDQ2dUZ2I4DsH9MTnEc2Oye9UvZg4FXUT1f5F+OCcayP7nLLN76JuhbkZSM5uBES8dET+jLpX7xS7fD9AD6MzjkwwXDsbArYfLWwHF5KQ2aDEOm+K3HC5BHfxSyaA69TmGdIeZRVsQ9fbROhUAP3k5Uqvkwmdb7Khh4tXIEIMy31/01Pdoot8igQCnj262Ar/09j7r7HcBHJjT4DcBHLjvxfgL7KYeZEG9otsAAAAAElFTkSuQmCC",
    "fighter": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAF8ElEQVR4nO2bz4scRRTHP7tGlEgCEYI/4yE7SUREgoIokYAXnQQRJOYPUAl6yO4iSq76H5jdHETQkxcDC7kks5vkIiieDAFvzkwCogdFLxFFUfTroauc2pqq6qqenoyy+UIx093V9V59671Xr2pq5iSxlTE/awVmjVsEzFqBWWPLE7Btyu13gX1Ax3xivg+BgbkeAuvm86ZjruVZoAMccUoJBlRErAMbbSqVhKQ2SkfSaUl/qR30JXVb0i1ZJrWADrAILCXq/MHIvIfAn8Bec70A7Ey8OzBtT80iJiGgS2WuIVhTHlCvvOs2bqxwsQosN1OzBg1NZzFiuiuq3GESs+waF/DRa6HtsVL6wh2mk9PoeA4RfUlPzpKAXkChZ1vuuFu2B2RKLQbIksq+2fc1BZPMlK22ZOdW7HrCey12rKfKhUp1aGUAcip1piFY46OaQ2rICndMmwDfBw8VCtkl6QNJlyUdd+6HIv2nGe35QTjHehoT4I/+YgMh1yJthAiQ8izBf7eJXlkE+KNfKuBYpJOLGvfpEhJC7zZyy9RyuMvmBU0q3bXYDrwCHDPXP0fqrVJlfEeA3wLPjxj5MWwwnoUuZug3jgQ7vq/luItrmhdVzePvJ0b6RGQ0pXqzDr13X6kF5PpZjl+GMsSLknbWkBBzhxyT9mPBh20R0CT4hTI2SbqUQULXyOyZYjO9nqQ9CZk+6dfbIsCfb3NGIxXU6kgIWZht70qhzKJpOhYEO873IeHtqi7QB0QV1C6xeck6MNcvAF8DZ02gii2hrdxDwHtOvceBlUj9L73rAfBEov1xRJhxzfly4LnvIpK0Kmle0pJ5f96UA5K2mc8zCpuuNfkUYlZo44BNiA6XWEBOcAkFllDAc0mYl7TfaWfdkLCsUTzpmu+2Y7E2LWIZn5XRaIXYdFs8toO7yMh9zjPa3ekCz5v37PMN4Iz53qM+z4htsg5rnicRI8DdlroReH6GsC8vAdeAC4xvbe2ligWWBFHFkAF5yu8D5gL3b3Nk35XRzibECBhE7rs4ymYSVqmIOU08ixuaOrbDof2/Uiw4398ofjsjBpyt8SN3PR/bKwz5aFfx3CGGuYD8oVfngRzftyVnFvgis7FU5/sazR4rptgA+PEEBOwM1PksU98kAW5E7mc0lEqCpNHo+6nrL5LekvRjzfsWvtynI/Wyl8e5o1mXCaZM2bpH3TSXA1+PEwV1i6ZBP8I3mWKuAsepssG6X49ykVryrlPpuZpR91/ECLC/2FrUEeDPGlep5vaDVFPdqv9CQywBDzrX7hRtf4VaNvLyBi1hHiVuUBcD2oS/cLJxxY9Va5LuTeicjAE2Yruo23wsndImgTuldiP3azuvGgJCgStlBf6O0DThj/ZK5P7EBJRaQUfju8DTgj/VWQt8tUbHIgJCVlA3x9qdnZuBg57s85JuSNpbo2MRAWjctHN3iKbtEqGsb82UrL7lLoePetc9Nu8ahbAB7DfTUWoXqCk+Bx4C3vXuv2w+X89ppOSEiH8iZEBFTMnpri6wG7gH+MHc+x34DngKeBPYU9Dei1QdfQe44j1bA04B15Mt5JqKKacCZtjmYaY7VZYyf6vKHWM6vF0ns4mSsRMibZFgA2lu/Kj7zeLhtglA8aVv4x8pC+W0JncS5WLp76+Szkl6TtJCRju7VO3kHpb0aOD5Y5K+ySChkStOek5wgSowpra2BowC5QC4G9gB3A8cYPyc4DrVoscPriuMVpTrjB+paxKUWzsp6scFu002SR4QGlE3t7C7Sy5aT4VLXaIfUKLJ3p9FyLdtpmnl+AlX0fmlNgmwJRaQUgFtoOoM4iOmntuhVHvu7ONaQ/asNA0CUmW3wtYQMt3XJH0v6W9JJyPtHdbmvP8Zh7ysmeFmE2BLaJ0QG7WVGhJi70gZM8OsCLDFN/cYCR1JFwpJsLEiuTJs+w8TTWFPjHeAr4CPIvVOAj8BnxS0/RJwLvbwv0JACfYAt1O3yMnE/5GAVrHl/zV2i4BZKzBr3CJg1grMGluegH8A+QdnMKvaUlcAAAAASUVORK5CYII=",
    "firemage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFU0lEQVR4nOWbz4scRRTHP2OETfASESJKWEfTu4EFPQTx4g8iyDIr6FWvelHBXfDiyT/Bg7tRIYgegrkJepoZkrMnkaAgyOwa0F0ICLJsiKKH8DxUV7qmpn7OTPdMdr5QTHfVqx/9rVfvVb3uaYkIxxmtVitY/kBD45gZYhN87AmAMAkLQQD4SVgYAsBNwkIRAKMkLBwBMExCCgGngSeB88BDGf18mDWqhqFJiBHQBg6Bm8CvwB1gAGwDnUC9DnBxwjHWDhGhFfGT51EP7sMusAX0gc3yvo8iCWB1CuOsFTECngF+Kq9Xyt8C9dAbhtxuWb5i3FPK9Kcy0rogIqH0iFQorLJCRLoyDJ2vMRCRC2X+UqSvmaSYDfjLuC6ssj3gVZQ2aNgb7xXgR0CAf4Evx5ijWpHiBXrl71ZQSqFAEePD28C7Ce00hhQCdsrfDUa1wIYu76HswAbwlSXzXvLomkDiWhmUa3rbUbZprPkdww50yuuzRvlNEbnj6WN1FjYg5gU0Nqk04QMj/3Ngmcrqg1r39jIQo2wZ5SYPLJkBs3CbGWxpLTDxaVm2beR1rXq6bBBoW3uOzaY1IFXQVHMbWtVN6KVikhYioGPIPN4kATmHoRWUm1sC1oDXgc+ovMOOJV9QbYywrkN9NOsqMxkrxL0hsrVEa4CNC+Jv26VBc6EBHaCLMmS7ZZIyz/T7piHccOQBvBHop2dcb6GMou12izI/dBDLQ4Shj8p16TKAA6nWv8tOFDJsHEVEfg/01RE3tsuyjjUOs+/ajaAeYGgA9rmg63moFwN92G3EYC/HWglARC4anV8WdVhCRmda4xMR+drKs92kmdoyTHJXlGb5iLnaNAGnPAMJ4QdHXmjmTK1J0Y4zmc8wlHJjgqc8+do4uvCsI892mSb6KHfYY9gI+uq8GWgrjjFYu2yw/5tjNl8Spfr7Qb1I2/XZbbvwxSQaMG7Fd0TkhojcFpHnAnIbEjZsz2f2e+Ro45tZEGCm5QQZ24No7EueJZ86AdN4L/BHgkwfddKzgypnqTZU4+LWBHUbfzFyCXiB4aPwCpORcGOSAc3izdD3wMuMxhD6qJcwIdx25NlxhSykBkRiKKhmMDUMXqBm3jwlXgfWA3X2UcvGRPgLiBgmNICrHuOmt8Gx+oWI7Dnq+uSvWLKHZf45EflZRP6RcNyhFi+AKJ/uI6IdqXs6g4S3LLm/DQLOicjHZX7yQWlaBCAqktNzkGCfGn3JJrAnIicccva+wrVZSo4nTJMAnXwHoxR/bz/cJYdMYcl0HWUzJcA1m/ZAQ8nWItfDFDIab+waecnB1boIMGepa+SlaMGJDBJc2pYVWa6LAIzBjRvqtpeDr50lEVkTFW/MfgFbJwH6XJ+q+iESYySMnZogQJMwbgzPJuH9+4EA20iZOLLSfpmuiPLzMRLuTkBmYwT4Hj4FXXEbSzvq3HhUOCf5Qtw5aISEugiYBgmDRBJemVcCKB/gauIDH4ra25vw7ehMco9E5Klxxzit43AMZ1DR26eBh8u8W6hgxgFwzZAtUBFg/XrtJPCfo8114DtUpHoX9b1S6PMcN2rWgJykT3T6XhvStUCddUMTfEsmmObpW+FvrXs9mycDda5RaYoOrT2R0+k8EVBQfUBlRph+idTTL1L0x5rXySFhDlTfVnkTOVvftogc5C6HpoxgKjpUKr2HiiLnoI1aFlojoh9dzRsB04AZbO0BrwF3fcLHkQAYJuFR4E+fYAvify27T/Eg8BgqlO7FvZj6MSUhintuMPYPy+OKoX3AIpIwshFaNBKcO8FFIsG7FV4UEoJngUUg4X950TXqgWvKRgAAAABJRU5ErkJggg==",
    "greatsword": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEM0lEQVR4nO2bv2sUQRTHvxERI1rYCAqKmI0ICqYQbLSyuVj6D1ilsDgEq6CNnXUigvYKtjZ3aWwkBOxU0MhdoiRghIiFCGL3tdgdMpmb2Z03M3ej5r4wZNmbH28+8+btzM5mgiT2svblNiC3xgByG5BbYwC5DcitMYDcBuTW/sztvwUwWV2vAegD6FbXa0beAkAbwO2UBkxkXgidBPASwLTlt66WZgEsVvcnAfxOZYAUwBsAh7AzWmqU1LU5aj4qAHRgh2DTFIBPAe1YJQXwE8DhhjzbKA38XKUtAE8B/Ggo10IJYbZKLl0FsOxjrJdIStIHhqkjbAck50h+d9RVBNRnTVIP6KIcKXXdRenC09VfwO3KXQDXhePzAMC85X6/qitkyu2WkNhjbSRaNfmK6veFSE+Yc7mUhw1eSboO2NSu64LWGoAllI8sfT7PAlgRtKeC3R0ABwGcRzn6Sl0AM4L6BiUkdlOjvyAo1wr0hAMkTxj3CpI9ra4eI2KCtMC1gE7EQnClXoq6pEHwHIDV6roP4KzQ4Voo3VYpJDAqFdg9Hcx1id+KUUjsiOF6IdRNT1iJ8AIzyIo9IqTRvtbQpCNPURnnitKppkOPg/pFcmpUAC448ugj0x4ShLal8yR5S1JPyHZ4XbuecuTRFyiLKHdxppYw+IjsCG3pYnccqLPJrgAPeKTR7pO86MjXMUbG1xNCYoLuDe8kZUMASJ7DzwMhhMQEXd7rghAAUgihniCFoLfjaiMZgL8Rgj4NvFepMQBcEGYSQ/CNCUUIuFgAUk8YdkzY0sqMDIAUwjCnw2nNjmQA1KruX4Gg7EgKQNq4DmEmMYSYvUMQAGiNp/aEUa4TkgAgyaOJIcRMB9VOMBDfjLqRlzzLjAKCXn/Q+0HfjPru7p6ggWHFhB4Ht8Leq78QAPoqS+puqWPCMZLrtOuZ1D5JR3RJX0LGTAc98BY1nXeVSQZAN6zD0hUlIGIgqPy2N0C2fEPZDZoBSGk7EsKMAEKTvkg6LwXgegV1Q9KgA4LNaH1z46Og8wGJ0TZ9lDYohDDUzksAuNzxWyAAHwi+HjCSkyF12NkiOW8YIDki84Vg3nfpa0znJQDMZAbEoEWIA8IGyfcenVeKOiEOLsjBoGh6gvIYKYQNQeejIcQAAO3n/23uxAyJZ6glbqiGuheQQNDlGx985/wmyTMk76eCkAKAGj2bNugXpHwAmNHeBV4EIRWAOgjkztSog6GeNK5lsK1sNISUAFADwFTT1NAhND3n647IG0GkBqC78ROSyzUQ6ratqh7fRY4LQuPL0dQAXrE8nLyi3TtF8i7JJZKrnhCOk3xR/fVt2wahMQin/lb4MoDXHvmKKoV+XutSD7u/XptFeQzvVO6PpVOrXSX1xfnDpgL/GwCx9vw/TIwB5DYgt8YAchuQW2MAuQ3IrT0P4A8Kq4cU3WTNwAAAAABJRU5ErkJggg==",
    "healer": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADdklEQVR4nN2au6sTQRSHv72IcG0tgyC4EQTBxk7FR3UTK7Gzs1FEcgstLW0tTAKKjY2Fgv2N2Am29x/IprLT0spuLGaXTCb7mNc+f7AkmczMznwzc2bO2Y2EEPRdURQ5lz0I2I7W5DOIgwAA7hAGAwDcIAwKANhDGBwAsIMwSABgDsEEwKFfU9qTCQQTACPgBJj5NqgNVUEwAbBJPxfAGpgDsV+zmlUZhMhwrRwBKy1tBUzdm9W88k6MpgBAjv5YSxuznSG9kA7BZhdY5qTlLYW4IL0T0gfcZgbEQKKlZctikv6nz5BVeuXBa1XZTLABANIWTJAdjdnvcJFWwDEdWy5RFFkDUJVnE8qUII1mpyC4ngRn2HWeNP9Hx/vVJlcAui0w1S3grmPZWuQKwHb0VT3OSZshl1Tju8cZx3I+Db2nfL8IfEcCTWjBPrQxA0bK96zzIHeJxtW0DVClGtIE+BagTmu5AnCdqhu2Iz0JUJ+3fM4BtgXfAS+BfznlW3OsfCJCC4u8E+A5svMPgVPt//Z8ByGEz7UW1Zop+ecl+WLPtjhdvhXEQoikpFNflbwnZZTELqjGLt+g6Aa4Crwg35C9TT/n7Bq9zsjHCOo6BG4AV5S0JXAB+GVQ/pgW3OaQAHTFyFF/gNn5f8HuLGoERl0A5vif7BoJt4V+MHIe6dSEONY2EoYPDeATfn6CqvvAuUB1FSokgGzNg1zPWehskv5Ww+orqv2JS8CbgO3LV8A9NU73etMDTdW5INOoznNAnbtAlUxjij+AO3U1og9Ph29To0FsE8AUc4dqgQzJB1ebS0DVjGoYtYTVuwIA5C6S7R5FSoDrwN9QN+2SDdggRzh7zJanMfAl5E27NANUxciXMop2iWARpC7NAFUb4DL77yRkmiABeaurADJNgdcF/2UQzvrcoKtLQFfZLuG1HLo+AzItKfYwvZZDXwBATRD6sgRUPUM+Y8hTAtwE/phWduDzrn1Lek/xTBgDP3E5Njcdjg5wzSrc6LlJPUOHsBZCHJXVsTf/96h0Xx+AJxV5CgOse7tAD23CU6rDa4XPHnO3wR5CCH8Q6hkE9b0DXStKXr6o7GXPbIIeZ/wMPCorYDTMPYJwjW388DfwqqqA8TzvEQQrGfsCPbMJxrJyhoYIwdobHBoEJ3d4SBCc4wFDgeAVEBkChP9FKqyVunDYAAAAAABJRU5ErkJggg==",
    "healer_group": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADF0lEQVR4nN2asa7TMBSGv1RswBOwMLSIF0CIDTGg9ko8yr28ABLP0N6JhYWRAcFwUyHxBAg2ljYMIDEwsF1WzOAb6TZ1HNs5jp38UqS2ce3k8zk5x8cplFKMVUVR9O5jJnAdySQxeaMGAP0hjB4A9IMwCQAQDmEyACAMwqQAgD+EyQEAPwiTBADuECYLANwgFAEPjjmwuvZ9D1RXn6vj5ullyxh9ATwE3gCLlvN74AuwvTp++3QeU20QfAHsaL95k74Br4CSDKzDBMEHwBw9w6EqgQ3aMpKpCcHnITjvOfYKDeFCoK9gNSc8RRRYoS1pmWBs4BCCDwBpHy6Be8J9OquGkDoPeJF4fO8oIF0++gHcFe7TWUVReFtAGeVKEsoXwGvh8d8L9+ctXwBb4Lvg+MktyhfAJfDRcv4cnSku0OFuY2m7J3FSBOhw4HncUkpV6lg7pdTM0P6BUuqnof06YGyxo1ZIGLxEJzHNtLgE/hnafwbeGX5PvjaA8DygAk5wXxuYfL3PukJMfRKhCp3J1altyP+TqXaDGwJ9bQlLaedkAGGoVNhUQzgbaGyrhgJgWv6ugPVA47cqpQWAtoIdukZwSoI6QUhRNESupbQ9cB9zOI2iISxgjnsdcQE8jXgtRxrKBXzC5IYBXWEoF6j3Eur9hJWlLWhgJwwQJocCYNISPdu2PYboEFICALgJvKXdIn4Bj4kIIXVN8C96ltvqAneIXEZPDaCWDcKCiBBSu0BTXfnCAmF3yMUCaj3CHjK/IryhkhuAP9jrDLfRriIGITcA4FZsEYMwk3jdNIIGgzADmXduI6gCnmGH8IGeEA7uPLOIUMvlvYQzdEneWwfPgIwtoWs1uUHXE7x19BDMGELXAioIQuvdZuoOT4BPHW02wHOR0VLu3FiOpWGXqalT1/6seUCm7rCl2x2c1ZkIZQxBpKzulAlmCuEceNlyLs62Wwb+bzrWDf+/8Pm/99SqPKNDsLwXQ5m6Q7CCVoNTghC8HJ4KBLG7GOuzQawgMlaLEK0IjRGCeElsbBCi1ATHBCFaUXQsEP4DsEPUN8tjHmMAAAAASUVORK5CYII=",
    "icemage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFTUlEQVR4nO2bu6tjRRzHP1lsRLCxWvW6C3siCNtpuY0obrKFrdiIbCG+cu+yCIJ/gJWouVlhC8VaEC6IJlcFFSxEtlS2SKJyFYQtLMVC8WcxMzdzJvM6Jycv4heGJOf85szM9/xe80hLRNhlnFl3B9aN/wlYdwfWjZ0n4K51dyCAAujqTxtTYKQ/G8EmEVAAPdTA2wnZCYqIAQuS0dqQMNgH9j3XR6jBtlEE+Yh5E3gb+KNWyyKyzlKIyFjK6OvrPvkHRWQo8xhH6kTLOgff8QzcvR+q2xeRni6GkFokbMqbdwePHpzvuq/0LBL2toEAe/DDgIzRkKuZzzTyt6r0ZR15QJ+yM7sdkDvWnx8wHw59aKMc5mOoaJKHFb/5h2Qeb2VoSsy+e/r+2KmzkSbwhjXwkOrbZRiRNwM3ME7TmEJvEwm4bXU4x2P3pQwzSF/odDVnLBl9WqUPKIBH9PfcdNaWmTDzCzZ+Aw6cayNmyVMUsVS4px8wCjRcFXZnRpl1BpQzQfc5AM956hniChJEpzRgH9VZAYYoD95J1Akhld/b6On2QJE/YEbCIXBF/+4C33jqT7LbjNhHIXEMRTmaRzPt37ZnX5b3pIh86GmjI+WML8d3mL4nE6mYBkyB3yP3u/ptXEqyPA/7zfSAMfAl8LwjV+gy0TKf6TY7+voQv0YaM0n6mZQJfJV6APBxhgyEOzNCmdohs9mfwQC4wcwHXUOpf1fLdXUdl4R8c0uoyNWEGYiIPJBpAvbkJyfHd1X908CzDGyz6nuu1coDzmcQ8G0mCbZPyYrRurwrIv/o8qr1LDcXsAecnQ3mdGCSQcIdERmIyIu6EyFH9b2ns6nizv/PWvcKEXlJRI5E5E9dzMwwJ9PMIuC9DAJchBq/niETIyBV54LM3n5jqfDTNQiIqXhqHcAtdvhMhcCnMtovlZxU+AvgOnC3Lu9n1Gl7PLPBwPq+D/wCfA2cSzwzlT5fAI48bcSRy1TkLYYwFZF7AvV963ohn/COiPwtSr1D/bGd4lGVsdQlwDiaFD6PPMMlMaS2r2gSQs/pSHndoNJY6hLgi8MhmNAVe2s2Ca6dXxb/2y+k7B9qLYrW3Rcw6WkO/kVNV28E7g9RGZ0tb2agU6edAnhYy9t1RqgMsTpqasBZEbkpIp9U0IRYWHJXd3IxFpFna45hIRNwVdHn1HxIhT171heDmYku3P8mt8Z6qAlNCrnqasKomdgYU2hiceYUTe8NdoCPgHsTchMUCY3t8tZF02uCx8AzGXJt4Dvg9Ybbr4xl7Q53yF/3m6AywkZVOxfLWhU+phymYmijyBqTXm/cW6RTPixzWfwY/55/CGaR08Ue8BpwC7Uo2yyaCCWJkhsiRUSuWfXcTE8kfw0hu6xiY+QK+VnjHet7wbwGNe4nVrUzlGsKl63vrjnk5BiVscozQm7OH4KJHrbs0vKGVRJQoDx9q0KdE9TAQ2cIFsYqN0fNGb8qeJklDh5Wf07wgDIRbcq2fR9wP/CD/v3rsju0agKmlLeyj4GLwAv69xMoEgwuAT8us0ObcFAy5RzbLHHStK7D0gUq7e2TjgxD8g5J1cMKMkFfcTO8sZTP+MS2vRot6yLAhbuYGdr764lIa9sJcJfU/wrInRORnz0kDD2E1S7r8AHG5ieoEHgxIHcCPB6oP6Ehv7BqAs7rzy5qefsA+Ckif0LYSeauN0SxCWEwB77/E9TfC7CwLQSAmke4R1+qzCu82KY/TZkdoUNm6wt1j+ydYps0wEX2SbAYWqBC4a7iDECrtbApbS1OfcCuklBygrtIwlwU2DUS/gMpeH2JaN5X7gAAAABJRU5ErkJggg==",
    "knight": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAE4ElEQVR4nO2av4skRRTHPyOGF2vkD9xZ5VAjEwPBRVBn9B/QQ+HyY2cRjIxMxcSdVQNNTDwRNBGZGQThwEA01UBn53DRVBNPhFO8Z1DddM3r6q4f/WvO9QuP6emuqq7+1qv3Xr2qkYhwnnHH0B0YGv8TMHQHhsadAWWuAZeBs8R33JtYrwoXrOvrwM1GrYmITw5E5ExE7g8om8tYRBbSDxbZ+0L7tiUjCfMCHwAHmZwFlF8D+4ljkoIl8FxKxVACoPjwx4DfasodAnPr/0/x3arFP9b12LqeAqvo1iLUZU9EborI2lPuLUs9X01VzUB533rXYUobMV7gOvAKRrUX0UzvKGLd4LuY+TYlnoQxMImso9G0fgkpccAs+50CAnwHPGE9/9RRZ4whbAl8nfBOMIZ1CfyYWN+JFAI2FCQAPAK8Zv3/ynqe++gxhVd4POGddv0HKYzfnwltbaGtSHCKsf45Ttj2BCvgNLu274digxl9st9NQhtuJFrfSeYNNCaqnA5QQgKWe0TkxYpnuv5xn17AxgoTeJx6yumRqhu5RzEB1+fAR4HtNUbIWqAKG+Al4Jvsf1ogYqbONBOAixF1GyczmhAA8C2FcdpQWPsN26HpBGMYbY3Zp/joHDPgh4Z9ikOLUdlE2YNj9dxlM2z4Ikxf1NmrDXDBNZq2Z/DN35nneSdok4Aj4Ht1b05Y9LYkzX40RtsZoeeBX9W9JXBMWUN0mUEQSsAx2+pchZ+BNxz3fep9EtiP1hGjAXOMhd+rKXMJeDOyD75YolOEEpAbsClFWPoQ2270GPgwsL05hdr/EVinE4TGAXqUJhT++pS49NccYzDBxA1HNWU7R6wGuBCb+5tReIYNYbalM8QQ0OZcnbOdzxsMMUawzYXIPsbvX/AV7BqxXqAJtAbt4c4e9YoYAuykRiyWmEyOJvEZjPcYDLGRYErAMqdYGR4BX6jntlHsHbEEvENc2HqVspu7QlmTlgxkFGMJuEXcqu2q457OFeRYMAAJbWSF6/BLTRt6cTTIhkvqavCE5uv3laONfcLD6VbQZDl8ArzsKXPgef42ZZtyifDo8FZguWp0kAqzcS2wDVe6LKTeZ1Z5nZLvLSW2wqiuK1B6ErNz5INOsYdOL9topkWqLWiALWMR+USN5HsRmrRWIzkRkY9rRvevSI0pSdsE5HKXiLyQffxaRO5LaONQEal3heypt9g1ApqKveWVY61IGEthO5JS4rtKQJ1R1XsHednkQ1JdnhN8KpNY+JIvdrC0okjTJaFLAh4GvsTs360j6vkiTb0V32w/oWN1tv177Dx12QEbSX5fS9cE+Cy5T3yHLZPnfl8EaC1YiMgoou5YzCnVKqxF5O5dJ2CsOl01FSZi1P5ZT32N5BigLwKQ8lRwHaXJ8XcFOXXQW/E7RwBSns86qKkjwEWiRlIw1CcByLY90JHdYUbSlQgSNaI9Q98EXFQd1iTYkoe6T0eQ8HtNeztBAFKez66jMXacf0NEHqh45kIdqTtBgI8E/YE3pKwFrXmGoQioIsE1uvrjq+prBHmGIQlARC57PsJn1F6vqRt06qyP9YBPqtxbqEWvMopB9ftaFPnEPnus02IhUudea2WkV4a3KewTqjMi8gMjfeM2JiEJpYTIaFTi5D8NZ0boPJFQmRI7LyT8C/UN6ClZ0G6SAAAAAElFTkSuQmCC",
    "lightningmage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFGUlEQVR4nOWbv6scVRTHP/uwieCPwiqRmKf7RCJYiIhFgkQt9qWxkIAQNAQhvKgTK/8AsbDeRNROCFZWFrovCHYK2tiq++IvFCuLlArqsZh72LNn7vyeebPZ/cLd2blz7t17vufcX2fujkSETcFoNMrkbQ3QjsEQM3ZfBDzcU72t4UnwBNwH7HbwOxc7qKM3WBI8AX8C3wHXaafEnUDSonzvUBJiXeAX4GXgDPAbzRTZb1juUCEi6UdBektSzEUkKZG1aRzKTWuUGSRVEZrIAnMReVNE7q1Qbh7KbA+tZFsC1KKqkBJR5hHTIDsbWskuCNA0kyyKiFD5eSBxcIV9qrsOOAtcdXn+XpGwPKWOa/7W4aAhc4nzAvtsIsvdZbaq1hcRRiKN9gJj4MDc7wA3lVOTfwV41+WtFJouhW+yTIDCzv1XgGussPLQbi+wb77vuqt/vrLokoAxCwIOWHSJlUYbAm4Af4Xvu8CeedaH9Sc91Nl4EFR8AjwfyVdP2CH1DL1eC6kOxsAs1GEH227Qchq5LNXRZEU4bVm+t2lQ8RDwsbm/BfwdvqvlIR0TzlJsvW3gBeCZSHnow/pQ2wPGwRKTmtYrkp9IfIlt0duu0t48WUOhKmt7uw8oItNilkNGbytJe3NMRL4IDUjMjyayvLS1jfUVJrKwllXE7x7HBc882dKX8p6AvB8vgnVNq/BY4hZWeSUgbydp9xp5HtQbAb4BCu37PjYQ8xBLjN0cqTL3i8hTBQ2zxN0YggDb8Klk+6AnQZWzVvf1qfzdFRpmcXkoAsqSJcEOiurefoyYBrkiy8e87+iqEmBJ8B6i44gd4FT2lYL6tp3yfvo7KiLHuySg7UKoLn4C/iFdDh+Q7icsZizvKP3iZwp8DnzWWYv6dK9IuiDZmSHP9f0MoV3rxS7b1Jei6u5zEXkgR0bHBGQ59C4SX2Not7otCFArF0WMlQC7KBKJjylW5vFVJ0CtWbZ7UwL8dHoqImtljqw6AdrYsg1T1XcMftncaXu7Vv7Zig31fT5PeWR5cKwSE3gwpEpt7vqAxPlwzQuJHSGdyvxzjSDHUCfQ+hrwLfBcidwCHXuAun/Mmv6FieJiTl26obKIDY4TWd6P/FynzV0ToLCumhfwmEt8nIjtM3ydKvdvRO7CKhBQhrzXZcdylBfJkjURkdclvtschIAqcYQ8q1sCEsl6TJli04pyvRHg+6rFfyLyQ4niZfWVnUVQwmpHjrsiIBb5SWQRQGlTX5lVLVl1SO6MADun14nenqlQXxWlyoKvh0JALGpUlK6LyO+R/G3Jni0oqudSDaKi6bDjAYo56V7fH97VfEjjBf7EaQLcA3wInAC+DPn7pC9e6qMDD2iS/H4hNvfHpr0YWp0/GooAP8h5xNw5b33Q6qXJUKfF7Zp+xz3bJRsqg7Q7+ANZp2j7vnAgD4i5c9lhKh8ys15yQkS+atKWoQio857Rv3iJyf/RlIA7WrlPc1R5bT4hu/29CrzRaUsG8oAyy3t3L+seHwUvuG084FfgElnLnwPeDs9fCnmfkh68KMI3pMGYGalX7RMfSLMYyANi6ZyIfC0ipxuUzVsjlC7Nh1oJ9oFZuOoBzh3SKfVV4P28QutEQAwz4GngMeDHmMC6E7AFvAecBh6NCaw7AYoPwnXPP9iUP06q4uf9g63Y30nXFHvAceCkzdyC+H9q1xTvAE8Ad2nGkuYbMh4APAJ8D9mIzCaRAEQGwQ3qDgD8D1QzibvaN8PZAAAAAElFTkSuQmCC",
    "longbow": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEdElEQVR4nO2bMYwcNRSGvzuQQIpApAvo0nCzKKlCJApoKaK9REIhUhTKREigFLuhjVLSUnAXmrR0NEmVvVOkFFQRSZOKSLsJQUoCogSEEErxKGwrPp8947E9M6C9X7K857Hn+f1jP79n+1awICIsG1bNj2VUHjQBy6o8wOoyKw/WFFhW7BMwdAeGxtIT8PLQHQBWgDFQARvAS8BPwCPgGvBnp9JFZMhUichM6rHZZR9WBlwGJ8BWZN0FcBJ4WLoTQxEwBrZbtumEhCGM4JvUK78IlI+Ab1G2ohiGIODLQPkWyiC+g1LWR9IHwIwwCevApq4z07/r0bPRez1g6OaB+psNxrHytJlYdSZNfeqbgM8DytR19EoNCSIiz0XkgU7P2yg/BAFjUV/bYC4iJyLbxeIvEbkY26dSilXiH46hZIZ2mzaV1E8J0c/X2/S95JcVUU7NuOa57dS0Ud73volFSMiG9EYAsndo23Owcp75SEpNhvik9iWXwavW7xHK0/PBLHGh521wROch36ERJQlw123bY4t1edvCEJDsHZaMBh+iFN3Qf2+gnJFtqwzr2U4BmUeaqzSg4Fysswk2kuerJ32l35lsU7p0haeesifApwVlHNV58hToioAJfl/+E+DXgnJMTDA4AWNgjlJ8TtjofVFIno3kFQDyCXhV5yOdtnRu4wlwDrgDnAVuZMq0MSJ3fyDBcKyKyEl5sZVlPDrf1tZcRNb08zURuVvQEBrn6ruc97Rt4AYztjKVU+6Lxtas9rkkGPf6674IsONsFxOnTtOyVIIEI+t8HwTUhaOubx8b5BgSbiR23gRCWXFFTKWDIvKohoDDicJzbYIh4FjXBFyrUT5q16WBhNTpYIzua10T4Pv6of241JRCgmmTJTvmC7ko6cv7FLoeWV8kYyPEpCZH6JCnrO2BRiw+BO4BH6OiyDpku8AGTQT8niugBZ4CZ1CurQmlm5DlBkMzAb95ykrs5ITwFHUw0kRCbyPgD+CmUzYi5sQlDzYJvtjBxBudjwCAbzxlU7onwdiE0+wdCeXOByOtZegMP9cPiFmFfEuk8Uyzl+KUZcrF+x2TYMt2Sch+d5vKVYCEOz0QECKhVwIQFRf4SCh50NErCSk3RCqUUbJ3fraAS6XskpZRaRkV6tDFLHlzXb5gt1Nm14lG6hUZ937PArV0xaCy8pGTw94tNaxyl4S6OlHIuSPkdmJF5+s6HUQp9YZVtg4cqHnnghcKmN8mtxWbsfewxeA4cD9OhbyToW12ExD6KjYWwM/AM51+AX5EeYDPgL8z+mNwG3gPeBxTOYcA31Bzv5r9RUve7jJeolt2FXgL+Ay4HPWmDAtqb5N1FSLHyBa9OiT1IedcwF0F+sQOu0fAFHWHsDVSCBjr3Fjtx5Q56W2LHeAU8A/wdupLUm2AbfAupAovgBnwERnBUSoBRvkp8H2q8EK4pVMScmzAlN3XYv6XSHGEXgHeBX4o3psBMOR1+f8Elv5fZvYJGLoDQ2OfgKE7MDSWnoB/AT1bOHDPWEiEAAAAAElFTkSuQmCC",
    "mage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEQ0lEQVR4nO2bz4sURxiGn9mYg6AoBIIHiSTuroGAkIOghFxcD7N7CzkJuXlQCbMJ+SM8GYi7IYhBDwmCB/UgZHZBN5fcvQW1d00WD7mY5JRbiK+H6s721PSvqu7q7Rl9oZjZ3v6+6n7qq6qvqnt6kphW9Xq90nNmWriOXVOVxp1qAFAOYeoBQDGEVwIA5EN4ZQBANoS2AZxsub4x2RDaBHASuAy82WKdmUpDaBPACeAj4EiLdeYqgdAmgMX4c7bFOgslqTUAfXZufJkOQegFToUvAF8Bc9bxTWANWAW2Ql5AmUJHwB+YG9xMHXsBRPGxXb15wPQDh/KGpIGkoaS+g92spEhG3zjWGbS4GuxP3YhiGFVtr8Q2LuCCF9cu8A+m3yZaAb6saLtlfXZDnuSS1nSJhA8l3ZG0Z7dbPV3qGNsQrlSwOeRYR/DuUtfB0AOCy81Hkg6HBFB3GlzCzOeJloG7wKGafsHkDnPAfAO+ctVEHrDM6Dz/CXCD+tleYv9BTT/FaiiU0vN8omF83NdnlPLT2TGgDEIk6R0PPwPLz6AmzFYA5EF4JOnjCrafSvpF+YpkBtn9TV5z02uBLcbHhPeB65gVYZGeAI8sW9v3FvBfzWscVYiwkpnCslqw6rw+8LRrrQuc9oQgSRcr1tHKIOjbBW4C50rOWcd0B1tfAxcr1LFmfQaRD4A+JtE5XuHcVcYh7AW+AwYltpuAgIeuF+giHwBz1meZVjGrRlsrFENYx0D4rfqlecixz/Q0mv+7zM324ilR0fohyNyfLq4GezU6z7uOzj4QOgNgNuMGNuTWSvs0voJMFLy1fQAc1M4eYJGGcktXs/ztShSUnTCv8dQ2T5EDgNkMCIn9Z3JfPwQDkL7gQQaMP2VazjdT61sg+jGAx21BcDU4agFw2RUuKu9KuiRpQSbqFMOeDw1gj+Os+QyTmSXP+ZrK0haAjbjMAMca8lsqVwD/YpKTRZp9svM7cAuT9Jxi9FmiMKDXG6prVJ79Vmp+kbIg6Xkc9lmzRBQfP9BkvT6p8CYmEn5quC02MIukFzn/n8NE3qkmK/UB8BT4ljAheZvibiV2xp9mFHqU9Sz2nqCtxpKm0O8H1FFE8YpzBfiibiWT/JrcMnC1rpMuA1jC9PeiXOM8MKxTSZe7QFpDige/NUxEOOclXY6AtOxnkLYWMWOC8+O4SYkAgMOYB68nCs7ZBu7h8PLVJAEAA+FnyvcjK88QkwYATJgPGYewDfwA/Bj/PZURkMiGsA2cib8n2/DVFlAdyPp8yxlJf8eZYbIdZ2/YXCjzMymzQJYexAVMaw8Y7xafA28VOXHdD+iargH74u9ZA+PbwAHgrzwHkxwBYCJgCTPgZeUJv2J2sXI1qYNgnr4Hzsbfn2LeVyp8tDZtAADeA44C96ucPI0AnDTpY0BtvQZQ5QfG06wZqPYr62nV/10gFISuw30Jl1ZHMd5UGaEAAAAASUVORK5CYII=",
    "mage_group": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADSUlEQVR4nNWaMW/TQBzFf67KzMpa0SDgK8CChFCThU+SFrGyMXRP8kEQS1pVnfsRkIgDgpWVscOf4Tg1sc/22b67/+VJUSs78d/3/O7uvTsXIkJOKIoiab2jpNU8kPqBZEcApCUhSwIgHQnZEgBpSMiaAIhPQvYEQFwSDoIAMCTEIMKHgDNg/f+vOoKTYJlt+WzkAXOP7yf5hIKPArY7/y+BebDqIxCMBE/Gd1UgIrLQVkAwJXgWOnWQsBSRI20CxpJQ9LjAKWYwnOwcuwJmo+4gEIaGqD7T4BbT2HLn2BRDijqGKqGPAiyeAd8rx7JRAvRTwxAjtME8+V1MgZ/AkwHXC44+D3WoE7ymTsIJcIcZK9ThS8IYK3wNnFeOnWDGhMMhIcA09EncONOeHr2myUBFFg0kvNVufCcJAYs0kZC3EgIXWTeQkG2ICr0eMAO+OI7nG6IiMd2khEttBVSVMMQJ+mLDfm6wWAIXsYr2QVEUUQlwhSeLbKxzzDVBG55+OM5lE6JiKsCiTQl3wKvYN9CGFASAIaFsOFdilLJtOB8VqZbFt9TDk8UExfyQcl/AlSAt1EhIvTHiSpBgFPIR+J32dnR2hlbsk7AFXmKe/jdASLkJo+jGbHh6LiIfHK4xSYjStqRzEXnkaLxF9BBVWBUo4gzjDJtwjuk2UZDD7vA17QQsgUWs4keQ/s0sB2Z0qyAKCXstV+4K0JwgLa6A98B9qIJ7XSADJbym2TKDMVJfQxasjQHKJPyhvv1WRdAk6RwElUlw7UFWMcV0l9HWubWlymNCW4K0KIF3wK+hRVqnwQyU8KbjOxPghhFK8Gph5kbJYsKANQUvI6SshKYEWUWJWXp/2ufivVqmrIQ5xhV24R54gXstsoZeVlhZCSvgc8d3SuCWdjM1HsoJ0rUHuZGB8TmHMNQXF9QHxXPMALjGLKgIEQMUoK4C5GH7zb6zWH2NT8RjPWGwAjLIDVYFW4wPcPX7zi2445B3lBgrHtziYCM0ioCiKLSnxt0nXFJXwW2Su8hgPEDqr/PeiMjjrt8F68jKSrA4xpigv3gGpKAjWSYk9EJQH5DBzNAbwY3QoZEQxQkeEgnRrPChkBA1CxwCCdHDUO4k/APTIFVe5DvfOwAAAABJRU5ErkJggg==",
    "monk": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFgElEQVR4nO2bTYgcRRTHfxs9iHFVjEaiF8FZD0p2g0YRPXkQx0QwURDEQw6ih8CskN1FAoKgHoR42QR3vYkieFAEg8zqHiSCF+/xMjvBJAdPfkAQ1Hz9PVQVU1vdPd1VvTMt7PyhmP6oevXqX69eVb2umZLEdsaOphVoGhMCmlagaUwIaFqBpjEhoGkFmsa2J+DGButuBff9JpQYFwF7gIPAc8CDwExBvg0MEWs2jZyUqYSl8AFgl5e+AX4qKXMQeBh4BHg+oq4N4FPgQ+DPWEWrIIWAS8C0d38SOAvstve7Mb33bUH5PcDrGDIArtnf+226uaDcSeCNWGXLEEvADcBlqjnPGdJMuAU86yUfG8A8xeTGQ1JMuk3V0Y2UnZdakpZHJBtJ0QTcK+lfSddKGt621x2v7C5J70s6LentLSCia5+PlQAk7RjSeIdZSSv2ep+kWyX1cxoQW/ergYxeXRK2ioB5SYe9++8k3WIbvS5pyT5fl7GOnr1vJ9Tf8so7Ehon4KKk/QEJizKW4GPJynDm7A+ROiQk+4SUQg/kEFBEwqyk1SBf17uuY76tQG4SmXUrXtZgrDvsl3RI0nVJP0raqez4l0wPOoeZSsLLgcxoQlMr7niNmLXJNfJCQMKCpL323YrX4NCrpxLhy4keCqkEOEtw5rwo4/RWbKN9ElzDJeMci0y4ztzu46FxEeDSote4WdvwCzYdUtb8/Z7uBe9SfYJvBavjJiDPGqaVdX55BIQLnDqzgo/KZWMCIveQv5NrYTYqbt1+AvgSOFdBZh+zwZkiu+6PQd/q4NCuXDKCraOS3gue3aSsGVdBHc9flNqe/OVRWMCjwGPBs32YXd8Gphfn7fOPgBeBdXv/RVBuLaqXqsHfIVa2phgCngSexgwFh6sFeS8DXwHPYIh5iQE5DmUkdGwKQ2fD8LP9LYo4ZRFhYg7vBM/zhkCRiXci8vom3VM1B+k73kozSgoB4XztzwA977pboHQMCSHKdDxeQWYSAf40U7ZgCaekvN1aVRJiV4vRBKR8F7hS8r6PcYoOM2TH8Smq+YRTgax5K6uTkxfgeoluWSRYwNcV8oc9XDQtVbWEqqGxN2MtIMUHnI0gbVlmCAwLWqT4BCdXttHu/REvz5Y7QVfhPxFlXCrrjSIS2l5ZNyt0g/vPPTl3e+Ur6RbTCD+QMYqVXB4JDn1tjjssyGy+pGyA9V1Jv46CAF/B1E1LHRKKiLkjkPGUpM+q1hkzC6x513U2Lm2gByyTPzuczimzCswy2GCdAxbtsz+CvL8A31fWJrKH/FVfnXjesKhuCGfqCzLhNT+4srdA/n1VdYlV/JinWJ0ITjil+UNqPXgXxhjDEFyt4Rhb4PZAuVQraAdyfDJfsM+WZNb2YYxR2hyCc+WTdKnbe3WsoKPszNLVYEOzLvNFyYXX/BijNAjBtQMZIycAbR7DdWcEfzMVYsk23A+0Hg7y+GUrB0LqEhCacN11gSO0o+xUOKfN29w8Ehzcl6eRExAOhbofKR3C+66MqU9r4PTyvkA1QgDabH49pVuCH09w1uAcm2Sc3pxX10VJJ3IIODJuAnzzdXgtQUbeF19nUe67w5yKQ+0OH0h6fNwEhJYgJTgjm56QOU+QJ9+PNg3DW00QkEeCI6L2KQ5lo0zDcDRG9laeFD2AidiEEZwNzLq/TVyE10efbASJoC6HcG8wFCnH5MrgQlZ5CoPZyPwAnLf3O+3vb8DHwO8lsmHz6bOrDE6vXQJeYfA9ohSjIMDhTuA4cCyy3CfAGZvOV8h/F/AX8HdkPcBoCfDRZnDur+yjxQUGBJyhGgnJGBcBIVrkH5Ye+4Hppgj432Db/19gQkDTCjSNCQFNK9A0JgQ0rUDT2PYE/AfDKLSa4/docwAAAABJRU5ErkJggg==",
    "musician": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEt0lEQVR4nO2bzYscRRjGn1mzeFjNX5BgVnuO5hAMhEUwaMBZd4XoxWsuCWFh1kiIF8GAIBgPwqzH5OJFWTz5wcxGWLyEXPYihJAwOwuSDySwRAjkkNPjoaqYd2qru6s/qnpw94GiZ7qn633r12+9Xd1V0yKJ/apWq4WZpp1oUiT3NwAAUQGcjmjLW7EAdAF8HslWIcUEMJU6FMFGAqAdwU4pxYgAc/WnEkIMAG+lfJ4KxQBwVHz+JIK9QmpFGAlKAw8BLAB4FNqor2IPhI4C+BnAKQDf6W2jihEBfQCLKceeA3gltANZihEBg4xjc1B3iSSCH07FiIAEKgp8boMG1ra1f6SPjWr0S4lkjNJjffqB5PG6fIsRAUsAfg9Q7waAzwDcr1JJ6BzQwd7GZ+WEonX/prelFTICOtjb2KsAvoLKC4uYTH4jqL4/Et+NEnHOB9ibNBehIqK4AvX5jqPvfknysT5Wpe5Zkpcc9ZeqN0TjlxzO9QWYf0meqcHOGV2XVNI0ANeV75IcUt0JpON1QZAaNgnA1fgtfSwJCKFr2fy2TgAvkXyX5Kckb+jyNcllj8YvkfyF4/A3EL4JAKEv7D4j+XpVAAnV1Ro6Gmb0hOR5kh9Z+1/o8oau60eSt6mSV5vkDlVCBMl3aoKQWD70fM917aw6anuf5ArJuxrCrAXhNQtCXZEgu4J3LsgimlCFdpeTIZalB7rxEBDaFgQEhCDldVssGmZZIFZJnqQKfwnhHwvCpgWhzpwgo9erG5QxcjMFgEl275HcpcoP0NtdkvP6e8iccEL449UNyhgZpQCg+E0WhJA54eUUf6JEADk5EkuDEDonyDtX7siwDIBXSX5MdyTYiccFIXROkHkqNxGWAWCK63bpMhg7J2wKfy6EBGAPQcn0kIuZE+4If74ICcAefTHn9zFywmHLn6gAfG47oXPCxZgAYBnre55TNSeQ6mHMvBiR3c5+drk8jQDyIOTlhGVtb2DZdo1Sz8YE4P0ElgMhLyfMWo23JW/Pb4YGIEOuKIA0CHk5YTuj8UOqsDeaCw3gL2GsSBfw7Q6gutoD5l95Uo1DzPgk2LOALL8K44Xfx3lC8Gk4OY5Akwu8LkjVNUK3AHyoP1dZArMJtXhiXX+/rrdbAN72ON/MJfYwnom25xedqgrgJwDXxPcOyk5QpEO453FuG+OJFSO/idSKXUCGXNVuYIp5eer7JuoB1YQpSJ4T+73eCNUxN7hmXYmqawJHAFZ1vWkLK4xWAfypCwDMW/Xkqg4AG5icA1xDdQh5DQdU478H8DfGDT9d2FINIWuKPQztVqgrL/R7IsSP6W4AvTXyslUngGNUk59SfZaYr6P7SVNqyDHwdao5ihXrN9EBGAiuyZQy0WDLjPftEeeKBmADagSAuXquEDaZPe/8jgOiOY/cO2dxlSoKbHn5G3KBRA8qUdl6DuAPADu6PNX7F3Q5KX470HWYBddrUPd6n0FXy8fJ0GuEjgC4AjcIH/k21qWpAGBklreYUkVmGY1cTmMPe9tQt8hcxQJgqwPlZCK2UrJhZn1g/WsE0RyAqdHBv8aadqBpHQBo2oGmdQCgaQea1kyr5TVg+t9qBlB/I9+v+g9ZgQt9ARVrGAAAAABJRU5ErkJggg==",
    "novice": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADx0lEQVR4nO2av2/TQBTHP2lZkSrBAEggkBwYGBALZWJiaJkR/wADA006sTMgMaeRGFj6NzCQdOEP4IeExJhEIECIBYkRsfAYzk5c584+n30+N+1HOjl27Lvnr+/evXd2R0Q4zqyFNiA0JwKENiA0JwKENiA0JwKENiA0p3L+i4Bt4DZwHrgGnAbWgT9xmQGf4u043h4pOplAKAJ6QN+xvilKiCFHRIy0ACPUE6+LMUrIVguRFsBXTDwAngG/PNVfiSYEADU0+sCBxzacaEqAhD7KP1Qhcc5RvN+Nt9N4O4t/24ktIkmZSDMMUm3ali0RGTm0NRKRnohEprrTOy4NuNIzGZQqZ0TkudT3YEaiESK9M6ipIVvyROh5avOfqPucC5GOBMcVx2ZZ9liM4yym41XpoPzQXnIgLUCI+XpkOF7VURaROMwlAabL53qlC+xojs9IPSUPzB92Nhl66bFRE6awe4i/qXn+oLO5wAbw21OjeZjig9fAPcM1Uxa9tovyG13DuVk6818aD7zvyQPnMdHYgYjsZM4ZiIoJdPO67cwxEsM0mJTL1e7FGd1NRaIM3tL8lw2UbDlUl6nCpmMCEbcIEVHBki1LPS3rA9JMSoypOpgCV0ucH6Gm0TI2bpPJEfKWxEzOxxdlbmTAwvnZMkaTIOUJMMN9ZciVogjwAapnutilv8ZijDXpD+4YbHDNBhOMeYeto2lKhCeG9quQ61xtl8V3HbtdWTYNx11D9CHKdiNl3gsMUV70p6MxTVN481D+xcgBcAF/icqPGur4CzxG9djCXML1zdAuagqqew2han1T4DrwwvqKPAdhWSJRXraOpStTG0V1T8RumW2p5EWCLkTADeAmcA71Su0sKsLbKLh2jDn4MkWlH4F9Kiyg1C1AHhvAQ+AR+pvpol+ViljMAlPgM/AKeA98qGpUkwIkmGL4jubcdeBKar/2ZbsQAgBscdjhlU2EaiOUALA8Rel6gHfa9IGEr6XwXNokQJ2v5q0JKUA2vu+FMCKkAFmP3kU5x0ZpUw8AeNq0ESEF0MX9mzQ8FEJOg2DO1pYWL30RehYwpdVjGpoWQ/eAS8BXw3/fgfvAO58GhO4B3zD3govAWzz7hNA9IKHoJYy3bw7bIkA65TWRt17gzFqnEyQHyTID7pL/MaUXp7gG0BIR3gC3MPcEL5/NzJ1gS0T4gloXyDrG5APs2lm665b4BFBdPkIND28fcGkfe4tE8I42DmjJcGgEYyB0XETIjQSPgwiFofCqi2CVC6yyCNbJ0KqKUCobXEUR/gMQPNzevBia6QAAAABJRU5ErkJggg==",
    "priest": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAE5klEQVR4nO2bv6tcRRTHPxvT2YjFk0TUoPsMqJBUEgtFg8Rdk9JCRYuUovvifxA7G4XsSyAgKE8FtbIQvPtiK+nsFAn7ghIikVgLFiJfi5lxZ2fnzv29T3bfF4bHnTl3fnznnDNnzt3Xk8Q6otfrAXBon+exb3Abv7YEgCFhrQmANdcAOCDggIC1J+BwQfsA2G04xpPAU7ZsAPd5bb8Ad4AJcLPhOLXQSwRCfWAP2AIuV+z3CHAUOA78A/xk6zcwWvci8Kj9e79t28OQsE1z0stDUl4ZaIZBQq5pGUjKNI+ppFGHY/5XUo39YFJdkuDGGwdjZpJO/F8IkKTXOibBacQ0GLczbSgSCCfS6WQC8kOzGO8HAaFKdjqZSAlJyJZNQF/S7zkkZLZ92STsLJMAZFQ+hXHHRPTVoU8oK5hnCj6mVq6L08I/kh1aIb3qJGJOMY+Mtp1lLFZo3G8qEszDKVseAp6xJQ8T4Dxwt1aUNg8XmfqoE6XOI8HOGUmPtaAZU7XnI74J+v65aZ+pxg8l/aVyTi4WNIUktEHAuUjfp5v0WWQCP2JucTC7rOSp52aBsm0DFyqpZxx/Avd6z18Cr9ftrIiAM8C1up1HsEnza+8u8JL3/AfwQN3OihIi3wHDup17cNfqNu7814PnDYwG1kKZjNAuhoTQA2PrJjltvszjLHrr54FbwJhqC7gTqau/SRWdxkDmfB8FjjHlBFPxwHuBoywTOwwjY9S+m7ThmVE6XPYjw8wu+lhQ5+OHZRJQJyl62JbjGK8+xXj4PPinwx5wEfiVmdp/FMifJG0S9xSMUQlVCLiBye/9bcsN4FKJwX379P3AKEf+CmlneaRgvEqoQsA5jMOLYYJZ6BDYCdqGmOwymIVtYjTGEXfWk/0WeLdgHkcjdSknnEYNuzkr6bKkif0b3v5ejdjoNCLnnKqPt0qMH4bDjXxAW06wjDOUpK8lvWnLZ5H2MhmfGGrfPMsIPZxoe9oOPlb8QpRJ+i3NyQJSd48Xct6pfdkqK/hsTv3FnAn5N8BPSy4803ziJbarD2qR7EYXrbKC7yTawg8b/g6mTOKajCm4d50d+ymwqcyux8bt27EbZaDKCp6ypaz8SIsm4T+HTsvtvCMuzAN2loCtIvxVSblY/tDtkgujY7vpSOoHdT4yLYbhSyPgFUkflJQdWCKqTNaZi09C0akylXS1CQFVc4LXgU+Aj2sHHmlMmQVIW8xum664qLLv1TX7klyRsROW+a4+lOYdc7ckvS3pZNtj1nnJqWVX3wj9EyWzi/fR6rh1X3SOrotvhL7zG8nsvI+2EqyNCPB36rak8y2T4PrOZNQ+RGvEN+1gJ9iZOurpfhjhv+vMLPOew7iiFRLaYDF2VLnzemAX6J/tLoIba97efdXuR+rQYozRmIS2VDb2BbcO/Jghb4GtktAWAb42NCHCP17zcgitktA2Aa6clvSFpLsVFh8uuCjCa4WEOl+Hq6KPieBcotNFei6NdZP6P5QcYyJGh21M3rF0X8sgoGuEJEyAl8u+vAq/Fb7AfFp+iCGlFFaBADBq72est4DPgSeKXlwFE/ARmsP3wHOpF1aNADA7/4b33EsJr4oJ+Hgfs/MOj6SEV1EDfBwDbmM+6UWx6gQUYhVNoBIOCNjvCew3Dghw/0W9rjgEs38lX0f8CyDnoCjLvtEGAAAAAElFTkSuQmCC",
    "swordmaster": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADcklEQVR4nN2bPYsUMRjHfyM2IliIlVoo3HgW2oudILi7IFqp30GWq0TxC1gecwiC30Cu3zuwELQV7Pf2trP0I8hjkYybzc5bsjOZzP4hTDZ7efslz5PMJpeICDEpSZKg9V0IWlsDhR6Q6ABAWAhRAoBwEKIFAGEgRA0AuofgAuBBZ62okQ1BRDaCr5oCuAkcetfSoso66wuhKYB7qBkw8qqlBTUZaR8Irj7gyLmGwHKF4AogBV475gkuFwhNASyM+CHwxKVBfagphMSBlvmHZ8Adxzb1orp3CxcTODPiKTD1aVBo1Q2wC4CF9XnPuTU9qQqCC4CTkvQ3Tq3pSWUQXAH8NT6n+vkImPk1K6yKILiawKnxOTeBE2DMQCG47gM+GvEUtTPMTWOYEIpeLGrCTFaa6bTMSDv2KLOX4AtgJOt6LiKXRWRRACb64JvRHPGFiNwfKoRtMs9LIJjp0UPYJvNeCQQ7PWqfsG0BqdXZuYjc0GFppEc7E9ooxB7x5ZAgtFVQFYSofUKbhZVBiNontF3gvgzMJ3RR6KB8QlcFD8YndFn4IHxC1xVE7xNCVBK1TwhVUbQ+IWRlUfqEoLQlQp8QGkDVTHCBkOkyZiIyHRqAOghNfIL5s5xoIF5t6euGyAKYsDptug380HEzfQwcF+QvO6NwVp9XZBbAU9YhfNPxHMIZ8L0gr30qZZ9auaknMygzh7lOM7/PbT4rmP7zbeqPFcJUp9mdtWXD8gcQGQRk/ZfnTjq/ASACCPuy8ui5zkXkrX7mam2fEKNPQJQJ5PoqIlcNAN5LXlG4WNT5CGR6+cfAHx1/AfxCnUFO2qhobRmMpPOwOno39Q5Yojo/1mntXdKIYNqPRDm197KpTDZXCkT5gq0cYWIC6FHmMbutE9R0H7EaeYADYK7jEzw3Qxs+oCcVTXlQUz639VMd7NuqKcoUvADEfFt8CTwsSE8pni0Z21zljcAH2G+BVbZ9oJ/PROSliFwTkc86r9Pr8X8TSJKkbz8wYTWV66Zzpp+3gEvWd0coX9FomVwzgdD/sWUpv4TlassfUG+SpsY0vMi54QN6huCqDHhV8t0RapW4W1VA4SoQgTm46It+XkH15zrwG/gJfKrLXDncA4LgrcplcGDm4KXafcCuQ2i0EdplCI13grsKwWkrvIsQnN8Fdg3CP9j2bzR1Ch68AAAAAElFTkSuQmCC",
    "thief": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEJklEQVR4nN2bMW/UMBiG31RFSAgWxFCkbr1DArHAhMQGA9eyIBASI2IBhFqp3MTAT0DielUZ2JgqtlJ01wKCifID2K7XX4LEy+CYc9PYtR3XTu6VolxjJ7Yf+/s+20kzkqijsiyLUs5MlFI8FKtjsrqOAKksy0phhBohtR0BUroOCtVxLgDmgpQYUCEg2AK4BuBi5dJOQFUh2AK4i5oCAKpBsAVw3buESPKFYAvgKoAFrxIiygeCLYA2gJbz0xPIFYJLFJAQLjuVkEAuEGwAtJTzGMBTjzpFly0EGwDj/NzOzwtogD8A7CC4zgQ7AHYAvPWoTxIdB8EWwH5+XoQA0AFwx79acWWCYAtAmsEKgAMICJ/REFMA9BBsAQyV3y8BvAIwCwGiMSqD4APgOcQo2IWIDIPKNYuoIgSX/YARJpGgC+ALgN/530MASwHqF01yP8ElCvSV32/yczc/L0IAasRsEVBGAknbo8XDGpKcJflVuXZAsuPwzOSH6w2DAoQ+yfN5w1UNcmDJGxgaQHEUkORDDQSS7JFcSN3IkABA0esuEP6Q3Cb5InVjQwEAyVFJQ++TPMejZlLUgORy6oZXBdDRNO6dkl4GSWqUuuHy8N0W38HhyZHUM4hwCACXIOYNnzzLiKIq7wVWNNfbEHAkiD1NnlrMGaoAGANYN6S3ASxDP1XuAzhVofwwqmhDVwx2LnWG5K4mbcjEE6cQD1G9/ohHnV83hzA+BtSgqQCkx1d7slUAcy+HsHEMhOjhMcRDZkhe0KTtKY3bIHmW5GkK09GZT1QIJ/16/AaAX4VruxAOtAtgC+Vba/sQkaSf51UjhtydHpfc564IlHW2v2oYBeTEJyyXpAVbaKUEwBzA45LrPUPjg84iZ4MMI7P+GtK2IUxAzhnGAD7mad8A3C6550PQ2kUYAbInTWsDGUFaJN8b8pGBl9exvxEaQGyfFbUI0fv7JWmqfgC4FbRGkUaAemwVelTadM/Q699JviY5H7o+qb4SU3eYlyB6f1TIM1QOGQrDhD5VCUYAONlP6JHMeHQTRYbAVp5H+o/gk6RUAOSQB8tD3TLL9x9HJOemBYCu8eSk58u0OS0AynqYnAx/U9gMZgp1/FJ0COHw2oY8axCv6CurbgDkImgMseVmmhesIcS2WkITkJFgxInTK8u3aTAFkrxZpR4pAcxRLIZs8uqcpZS3T0gJwGfEmBxjT3Of8cikGTRELYj1wLwmfR/AA0y+WzhWM0C8f08JoDGAR4b0NoBVlwf+jwINgvAT+pcy6wCeAOjBN0zWwNZtj+JMsU/xwYa8buUTmg5BOkXZePXVvT+ABkHoaBpPWr5xmlZzsA6Jxk1R3b+s1VDDwm/rDzitXH9DIHjJajHUoBDpLOvV4LRCcFoOTyME5/2AaYPgtSEyTRD+Ae3vICTptejhAAAAAElFTkSuQmCC",
    "thief_group": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADCUlEQVR4nOWaTW4TQRBGnyMkxBokJCSEhOxrIHYEg4Q4SMKGBWtu4GSRPRdgA7ZJFnAALoBtzhEhFs2ibTJx5qeru3qmGp40ipKM3dPfVH3TU9Uj5xxWGY1G2cc4yD5CAn3cHNMCQH4RzAsAeUUoQgDIJ0IxAkAeEYoSAPRFCBHgkeqICmiKECLABTAHDtVGVUBNBOdc13Hkrlg552bOuXHA53o5UhkFfkndSSfAKbBJvopEUlaMoSZ4UvO3Y2ANfADuR1+BAimREBoBY/xk23gOLKOvRIGYSAiNgA2w6DhnAczEV6BITCRI1gF1abDPMbDCR8wgSEWQCLCkOwoAJgz82JSIEOoBO54CXwXnPwPOJQNoEuIJ0qXwN8JSYccXjEeCNAJ2rPChHsqgT4i2SIh9GZoKz19gNBJiBdjgHV/CAngROV4yTSKkvA6fIvMDgE8Yi4RYD6iyxLu9BDOeoFEQeYV3ewlmPEFDgF/4yYQskqqY8ASNFKgyx4e3hEHTQbsmOKWwdMhRFH1NQSJop0CVmHR4CXzOcC2N5CyLT5EbY+/rhNx9AfOe0EdjxLQn9CHAJXHrBMnbZjR9tsZiPCE7OZ8CTTS9O5wDZ8DD7e8Leug5DCHAHeAjN0U4A94CT/b+fnf78wfwXftibml/YQA7T9hfJ/wGHtCeJuqbhoZsj0s9oasxE8UQEVBlSngPIYsfHPSxFa2DTeVoY0yGhssB9LMfL5DLlv9N8CmjKsJfDzAkQhtjvHmqiXBj1gPvHL2Nf0TC1d2uqz6v8f6RZ50w9K6PveO9q2elsVOlFBFmDSKsU0UoKRKaREiKhNLSQV2E/94TgjEw8ZBI+CkVIfhdwNg64Q31fcnHwFHWkQ3c/bZIuNhGwNwFpsS/IMK7yuTvbSe+Y9X1+ei4jlYvD4f4VeGc67XECR2rxeh6gDFPWOJzXzR5SCyIGBOhOtmgyYNSiclQOswQbuBWu4WGRBChVhM0lg7BqBZFSxRBvSpcmghZyuIliZCtL1CKCFkbIyWIkL0zZF2EP2MqqNnr9eqRAAAAAElFTkSuQmCC",
    "warrior": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEtUlEQVR4nO1bPYhVRxT+XiKoAVmRpDCKonnPJlWKRLCwEZK3FgZBbASbELDZxTpNqkDKPDcBEcHGRhCbwNtNSAhBJaSO1XurhRKCRCsxTUg+i3sv77xx5s45c+fuLfZ9cNi7d+fMOfPNmb9zZ3sksV3R6/XwRtdOdAmS25sAAAsCFgR07UDXWBDQtQNdY0FA1w50jW1PwA5D2U8A3AXwTwa7g1L2ANhbvnsM4AmApwD+zmBDhZ7hLDAGsAxgXcimUrdf6laiwQ+lfG+wYwdJrazwdYzL9/2AzpDkxKNnxbisy+KvSiyF+xEnJyzIqMqPm7bag+xEWBU0vVk56EZM5fzuUr7z6F4juauUM4EyVV2hqGuVgC8UBEyEc2PxzlffBZIvSrkUKNNnQaZLvrSzZQQcVRDAsuGV8xOSo0idR5X2Rx5bjYZEitKmkoRqPhhyfm5oKr6JNZmEFKWvlARIx7KMVyFVZDUmIdW4Fs9aaLyU+8JW0pyQatg3FkPIMlkF5CDnIyE02WYnALRtcsyOGcSNyM/aJqDP+fF2Q0lCtTK0IXLP8bRtAq6Xhn4mud/jQB1utkiCjMa6ZbcRAQecBj3iLBqGShLUzhnFtd8KAb6elmeAfklKVyTIKFDtPawGfhEGrnM2BKS82yEJsoNUc46lcne2jZXXnAZvZSZgj1P/zpiOJSXWF8/rivKnFeXOA5g4dTfBCxRJlAofxxQsBAzE81SpcxrAt4p6pwCGBl/qILNHUWItBCwHnmO4DGBDUW4dRdrtfUPdLnajyF1WeC+mkJoVHgAYKcv+h1kuMYZlAA9QEJEyLL529N6JahgmGN+213rMtabJLGcI3xL9a85J0IcVAD1D+VUAfxrKW6JgxfNuf0zJQoAvNb0KwHLHZhPARUP51Zq/HUaxgtSV/StqoUH4NsnyaI/T/9Of6JAJkX3i/ZeOfnSfkep0jpOdBZJsNxv0kVOvTJJECUgdAtp9QB3qwtvFFRThvoJihZB7kn1O2d8Cz34YekyetnIlOJpiwvkhAJKPxd+Px3ywOvxMVJ4jzXWO6V+QfKk263nFvAz+JJ4tu8EQbqPYLg9gGxLTUs9dmaRPmo2XOQJOOT2QYxiEhlkdQpOwnBxVafIUJ81GjHInkYCkOSplJ7gmnq8k6MfwjaKM3CEuAfgA86fONWiR2EtJCUilHFJEgOzlJc5/rjMNzVxjNddQOExdOk02dskhweRLE2fd5avpsuhr/COSb5fyIcmHHhJ+FCRctdpt2mMPhCNNPoH5Pnb66jtCcuohIXlFslyS8uEQir1BtTUNrc8xDFGs4XKLuxqoZxeAP/D6UXkK4JjRbuMIAP1rd877AFI+5+wKTSgSDlrqzOWYL4S193iG1E1cR0g+J7kRIeF3Cwk5e+cAixSUi1ENEfKIvUbyzQC57oTrXsFxoT6utxGmoWRHdVdoGGgUSa5z9vV5FGgcWZ8fqKCakNsgoHLKcolCi9Cw8pGg2qC1RYBLRNPbonXDKES6ioCmy6AFJwB8CuBs+fsgUO5fFMvfBorPXPcAvDTYeQvASeg+xmwpAT70MVvPN52fW4KuCegc2/4fJhYEdO1A11gQ0LUDXeMVirxmpSVOyp0AAAAASUVORK5CYII=",
    "warrior_group": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEHUlEQVR4nN1bv2sUQRh9e/gLCzujCDaySSUqiqVWEi8R7LTyH4h6Z2upIAipvEvE0sbKNFY5EUVF/wE7uVwgKAQtLSQgxmexe7KXzI9vZndu53wwbMjsfDPv3TfffDNzl8ACkrZXJhoNU+X/Th4AEl3FBJBP8zKdP7Hj7wGAdv7UQilApOSnADwEcAEZUSkuAvigq9wlQKTkAaAPN+JDrAGY0VWOxICIya/Cjzzydk1d5T8BIibfBDBX0oZWvAYQNfkjALohO2hETB4AnsLf9YtIdRXGPKBmtCBz/bUyncQqQAq7668h846Z/GkSwhwDIoRk3heTnAGAJZ+OYhRgAXbXbwN46WBTGwNAMqaSkvxOMzqadn1Dm76uz7oJ7yyrFvKvPdtxEgRoWQisk5xStOsIyEfvAamARKpoZxNtiFbsApjmr46ARDRSHTOiEsD2KfoEvSG6tv7rJn/GQuCNpp0k6HVJNmIXwLZ0qeb9YwH5VekY6iRvi96+QU9Mvk4BmhYSTY82JPnKdSx1CWByfd+gNyB5aBIEeGQgoXLffSR7FvK6eBGdACY31mVry6HI1yGAyY1VJG5ZyG+UIe8rwHFmS9GnvCyTPCxoZ4r6qqB3meQvC/mZMuR9BGiS3HIgIXH9+4r3JUGv1CfvI4Ak99bl3ToyujXbRt4kdjABJNtOFSldO13Qs/VTGXlXAST5d5FcSrPrq1y4bbE7X4asquxxOFdzwTSAdwD2K+r+ALiC3be2TQAdg805uJ0DyuCglvTwoQhVwLytsG0LetoDjbLFtYFkD67CRv585mE3GHkfAVKSnxWD3BaKcFJh0xRb7oYk7yPAsFwluZiX2fx/C9TnCEN84WgUN00r41FW3QLoyixl06RF8woxFvIkkZCV3w6nKPeFhi6AO9UNx4wQV2MDZBeWPcG7Oy80VzBG8kDYu8F5AIuWd4q3uj0A1wOOR40K55NucyLJH0rt6cuUKo3183JCUdekPTjWIkJVhopr+Q+SlxTvSC8z5iZNgHsaIroMTrKpCpr9VSmA7ahat9+XbK2jT4Skl5O6uS0JjsE9oUxjl41RGU84H1IAnzzgLICPkGd6mwBuauoOCtoHzQ1cDkQ6yL6c5IobADY0dccE7Y969CmGRIAyuX0bwFtD/abAxjePfuWwzJG9jnO9CEkUP2ex8ZvkqZAxwPbCgid5lytqUyCsfRV44UHeJ6VtcdTT+uMgT9rPA7YAHHCcVWVOb4u/9xkLQhyLlxn82IgPYcsDvnrY3PIZSF2wCfDew2bYZati2AR44GjvCYBtz7HUAsmh6DUAzwW21gGcBvCz7KDGCcleYAX2FLiHLIJPFPkkScSboSVkqXAXoye5PWTL3nzFYwuOJMl+MxriXiB6DMkDcf5kJiiK5AHgLzvwOqgBxhZ8AAAAAElFTkSuQmCC",
  };
  const NOVICE_ICON_URL = CLASS_ICON_DATA_URLS.novice || "./img/classes/novice.png";
  ARCHETYPES.forEach((a) => {
    a.iconPath = `./img/classes/${a.id}.png`;
    a.iconUrl = CLASS_ICON_DATA_URLS[a.id] || a.iconPath;
  });
  CLASSES.forEach((c) => {
    c.iconPath = `./img/classes/${c.id}.png`;
    c.iconUrl = CLASS_ICON_DATA_URLS[c.id] || c.iconPath;
  });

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

  function getClassIconUrl(classOrId) {
    if (!classOrId) return NOVICE_ICON_URL;
    if (typeof classOrId === 'object' && classOrId.iconUrl) return classOrId.iconUrl;
    const id = typeof classOrId === 'object' ? classOrId.id : classOrId;
    const cls = CLASS_BY_ID.get(id);
    return cls ? cls.iconUrl : NOVICE_ICON_URL;
  }

  function getArchetypeIconUrl(archOrId) {
    if (!archOrId) return ARCHETYPES[0].iconUrl;
    if (typeof archOrId === 'object' && archOrId.iconUrl) return archOrId.iconUrl;
    const id = typeof archOrId === 'object' ? archOrId.id : archOrId;
    const arch = ARCHETYPE_BY_ID.get(id);
    return arch ? arch.iconUrl : ARCHETYPES[0].iconUrl;
  }

  function renderClassIcon(classOrId, sizeClass = 'w-4 h-4', extraClass = '') {
    const cls =
      typeof classOrId === 'object' && classOrId
        ? classOrId
        : CLASS_BY_ID.get(classOrId) || null;
    const url = cls ? cls.iconUrl : NOVICE_ICON_URL;
    const extra = extraClass ? ` ${extraClass}` : '';
    return `<img src="${escapeAttr(url)}" alt="" aria-hidden="true" decoding="async" class="px-class-icon ${sizeClass}${extra}" />`;
  }

  function renderArchetypeIcon(archOrId, sizeClass = 'w-4 h-4', extraClass = '') {
    const arch =
      typeof archOrId === 'object' && archOrId
        ? archOrId
        : ARCHETYPE_BY_ID.get(archOrId) || ARCHETYPES[0];
    const url = arch ? arch.iconUrl : ARCHETYPES[0].iconUrl;
    const extra = extraClass ? ` ${extraClass}` : '';
    return `<img src="${escapeAttr(url)}" alt="" aria-hidden="true" decoding="async" class="px-class-icon ${sizeClass}${extra}" />`;
  }

  function buildClassOptionsHtml(selectedClassId) {
    return ARCHETYPES.map((arch) => {
      const opts = CLASSES.filter((c) => c.archetype === arch.id)
        .map((c) => {
          const sel = selectedClassId && c.id === selectedClassId ? ' selected' : '';
          return `<option value="${escapeAttr(c.id)}"${sel}>${escapeAttr(c.name)}</option>`;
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
    CLASS_SKILL_TRAITS,
    CLASS_PRIMARY_STATS,
    CHAR_STAT_FIELDS,
    CHAR_STAT_FIELD_BY_KEY,
    OFFICIAL_RUNES,
    RUNE_PRESETS,
    NOVICE_ICON_URL,
    convertCritStatToPanel,
    sanitizeCharStats,
    convertCharStatsToCombat,
    RUNE_BASE_STAT_TABLES,
    RUNE_MAX_ENHANCE,
    PROTOTYPE_RUNE_IDS,
    getRuneBaseStat,
    getReferenceWeaponAtk,
    findRuneById: (id) => RUNE_BY_ID.get(id) || null,
    findClassById: (id) => CLASS_BY_ID.get(id) || CLASSES[0],
    findArchetypeById: (id) => ARCHETYPE_BY_ID.get(id) || ARCHETYPES[0],
    getClassIconUrl,
    getArchetypeIconUrl,
    renderClassIcon,
    renderArchetypeIcon,
    buildClassOptionsHtml,
  };
})();

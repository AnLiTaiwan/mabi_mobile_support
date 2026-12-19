/**
 * Mabinogi Mobile Hub — Dashboard Static Datasets (js/dashboard-data.js)
 * Default daily/weekly tasks & 9-category 180+ TW official materials catalog.
 * Loaded via classic <script> for zero-build file:/// and GitHub Pages compatibility.
 */
(function () {
  'use strict';

  const DEFAULT_TASKS = [
    // ==================== 每日任務（依愛爾琳地區由北至南排序 → 選單／野外活動） ====================
    {
      id: 't_d4_tir_caitin',
      type: 'daily',
      title: '堤爾克那 凱琳 買滿糖與料理食材',
      npc: '堤爾克那/凱琳',
      content: '於食品店買滿每日限購：糖、高麗菜、鹽、食用油（各 30 個）',
      note: '囤入公用保管箱，供應料理 20～30 級衝等',
    },
    {
      id: 't_d1',
      type: 'daily',
      title: '杜加德走廊 艾爾文 以炒蔬菜換高級木材 (×2)',
      npc: '杜加德走廊/艾爾文',
      content: '交付炒蔬菜 ×1 兌換高級木材 ×4（每日限換 2 次）',
      note: '本尊先煮好放公用保管箱，分身領出直接兌換',
    },
    {
      id: 't_d2',
      type: 'daily',
      title: '杜巴頓 潔米 以蘋果鮮奶油蛋糕換高級布料+ (×1)',
      npc: '杜巴頓/潔米',
      content: '交付蘋果鮮奶油蛋糕 ×1 兌換高級布料+ ×4（每日限換 1 次）',
      note: '料理 Lv.20 解鎖配方後每日必換',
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
      id: 't_d3',
      type: 'daily',
      title: '萊爾特丘陵 休馬斯 以沙威瑪換卓越繃帶',
      npc: '萊爾特丘陵/休馬斯',
      content: '交付沙威瑪兌換卓越繃帶（每日限換）',
      note: '大幅節省高難度副本與深淵補品開銷',
    },
    {
      id: 't_d4_ban_jennifer',
      type: 'daily',
      title: '班克爾 珍妮佛 買滿辣椒粉與白蘿蔔',
      npc: '班克爾/珍妮佛',
      content: '於酒館商店買滿每日限購：辣椒粉、白蘿蔔、大蒜、檸檬',
      note: '製作鱸魚辣魚湯（每週換銀合金錠）必備食材',
    },
    {
      id: 't_d5',
      type: 'daily',
      title: '基礎地下城 通關日常副本並分解裝備',
      npc: '選單 → 地下城／每日任務',
      content: '清完每日副本並分解汰換裝備，收集裝備零件與鍊金術碎屑',
      note: '供應本尊製作卓越自動恢復藥水與魔法榴彈',
    },
    {
      id: 't_d_weekday',
      type: 'daily',
      iconKey: 'parttime',
      title: '兼職選單 挑戰今日週幾地下城',
      npc: '選單 → 兼職 → 週幾地下城（Lv.32+）',
      content: '一四：閃耀洞穴(金幣)｜二五：璀璨宅邸(寶石)｜三六：燦爛遺跡(再燃燒催化劑)｜日：三選一',
      note: '每日限入場 1 次（06:00 換日），可用金幣額外領取最多 3 次戰利品',
    },
    {
      id: 't_d_blackhole',
      type: 'daily',
      iconKey: 'blackhole',
      title: '野外狩獵場 通關每日免費黑色坑洞 (1次)',
      npc: '各狩獵場隨機出現（除狼之森林外）',
      content: '清掉每日免費 1 次黑色坑洞探險（優先扣除，未打隔日 06:00 自動消失）',
      note: '亦可開啟無主的黑色坑洞戰利品扣次；用完當日 1 次後再進才會扣每週超額',
    },

    // ==================== 每週任務（依愛爾琳地區由北至南排序 → 選單／野外活動） ====================
    {
      id: 't_w4',
      type: 'weekly',
      iconKey: 'bulletin',
      title: '堤爾克那 任務佈告欄 完成每週手工藝卷軸',
      npc: '堤爾克那/任務佈告欄',
      content: '購買並完成「專業營火套組(×3)」或「魔法榴彈部件(×3)」佈告欄卷軸',
      note: '單角每週穩拿 1,710+ 手工藝經驗與改良箱',
    },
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
      id: 't_w12_tir_malcolm',
      type: 'weekly',
      title: '堤爾克那 麥爾坎 買滿每週生皮 (30張)',
      npc: '堤爾克那/麥爾坎',
      content: '於雜貨店買滿每週限購生皮 ×30（可加工製成 9 張皮革+）',
      note: '生皮放入公用保管箱集中加工，供應輕甲與鍛造衝等',
    },
    {
      id: 't_w14',
      type: 'weekly',
      iconKey: 'bulletin',
      title: '杜巴頓 任務佈告欄 完成每週鍛造技術卷軸',
      npc: '杜巴頓/任務佈告欄',
      content: '購買並完成「新月佩劍 ×2」佈告欄卷軸（每週限購 3 張）',
      note: '單角 6 把共耗鋼錠×12、皮革+×12；須由接卷軸的分身親自製作回報',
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
    {
      id: 't_w12_dun_walter',
      type: 'weekly',
      title: '杜巴頓 瓦爾特 買滿每週生皮 (30張)',
      npc: '杜巴頓/瓦爾特',
      content: '於雜貨店買滿每週限購生皮 ×30（可加工製成 9 張皮革+）',
      note: '生皮放入公用保管箱集中加工，供應輕甲與鍛造衝等',
    },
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
      id: 't_w1',
      type: 'weekly',
      title: '庫漢 基利安 買滿淨淨蘑菇汁液 (30次)',
      npc: '庫漢/基利安',
      content: '於藥水商店買滿每週限購淨淨蘑菇汁液 ×30（750 金幣／瓶）',
      note: '省下 2 小時煮汁液時間，供應紫水製作全分身必買',
    },
    {
      id: 't_w3',
      type: 'weekly',
      title: '班克爾 艾頓 以鱸魚辣魚湯換銀合金錠 (×1)',
      npc: '班克爾/艾頓',
      content: '交付鱸魚辣魚湯 ×1 兌換銀合金錠 ×10（每週限換 1 次）',
      note: '料理 Lv.20+ 可製作鱸魚辣魚湯，大幅補充高階金屬缺口',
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
    {
      id: 't_w2',
      type: 'weekly',
      title: '艾明馬夏 安格妮絲 買滿柔柔蘑菇汁液',
      npc: '艾明馬夏/安格妮絲',
      content: '於醫療所商店買滿每週限購柔柔蘑菇汁液等藥水耗材',
      note: '主線推進至艾明馬夏後每週必清',
    },
    {
      id: 't_w12_ema_delia',
      type: 'weekly',
      title: '艾明馬夏 黛蓮 買滿每週生皮 (30張)',
      npc: '艾明馬夏/黛蓮',
      content: '於雜貨店買滿每週限購生皮 ×30（可加工製成 9 張皮革+）',
      note: '生皮放入公用保管箱集中加工，供應輕甲與鍛造衝等',
    },
    {
      id: 't_w6',
      type: 'weekly',
      iconKey: 'abyss',
      title: '深淵選單 挑戰每週深淵地下城',
      npc: '選單 → 深淵（Lv.65+）',
      content: '通關領取每週 3 次深淵戰利品與結算獎勵（化石袋／特殊貨幣）',
      note: '每週一 06:00 重置，依各分身戰力挑戰最高難度',
    },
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
    {
      id: 't_w15',
      type: 'weekly',
      iconKey: 'fieldboss',
      title: '野外首領 討伐每週野外首領',
      npc: '選單 → 野外首領（每日 12:00／18:00／20:00／22:00）',
      content: '討伐佩里／腐化根獸／克拉瑪／索爾蒙哥等領取每週首通討伐戰利品',
      note: '出現後維持 30 分鐘，每週一 06:00 重置；魔物討伐證明可兌換附魔與物資',
    },
    {
      id: 't_w8',
      type: 'weekly',
      iconKey: 'parttime',
      title: '兼職選單 完成每週生活會員兼職 (1次)',
      npc: '選單 → 兼職（生活會員專屬）',
      content: '完成每角色每週 1 次會員兼職，領取會員兼職謝禮箱（金塊／金幣）',
      note: '謝禮箱可存入公用保管箱集中給本尊，每週一 06:00 重置',
    },
    {
      id: 't_w9',
      type: 'weekly',
      iconKey: 'blackhole',
      title: '野外狩獵場 通關每週超額黑色坑洞 (7次)',
      maxCount: 7,
      npc: '各狩獵場隨機出現（當日免費 1 次用完後扣除）',
      content: '累積完成每週 7 次超額黑色坑洞探險獎勵（整週任意時間皆可消化）',
      note: '每週一 06:00 重置；通往深淵的黑色坑洞（紫洞）不扣探險次數',
    },
    {
      id: 't_w10',
      type: 'weekly',
      iconKey: 'barrier',
      title: '野外狩獵場 討伐每週不祥召喚結界 (7次)',
      maxCount: 7,
      npc: '各狩獵場每整點出現（不祥的召喚結界）',
      content: '累積完成每週 7 次召喚結界首領戰利品（符文／寶石等）',
      note: '亦可開啟無主的召喚結界戰利品扣次，每週一 06:00 重置',
    },
  ];

  // 《瑪奇Mobile》台服實際 9 大材料總類（含艾明馬夏 S1 版本與保管箱實物）
  const ITEM_CATEGORIES = [
    { key: '金屬與礦石', icon: '', label: '金屬與礦石' },
    { key: '木材與原木', icon: '', label: '木材與原木' },
    { key: '皮革與生皮', icon: '', label: '皮革與生皮' },
    { key: '布料與絲綢', icon: '', label: '布料與絲綢' },
    { key: '藥草與蘑菇', icon: '', label: '藥草與蘑菇' },
    { key: '藥品加工與昆蟲', icon: '', label: '藥品加工與昆蟲' },
    { key: '農漁食材與調味', icon: '', label: '農漁食材與調味' },
    { key: '常用換物料理', icon: '', label: '常用換物料理' },
    { key: '魔力石與副本耗材', icon: '', label: '魔力石與副本耗材' },
    { key: '其他', icon: '', label: '其他' },
  ];

  const DEFAULT_ITEMS = [
    // ==================== 1. 金屬與礦石（對照截圖一、二排 + 採礦冶煉全系列） ====================
    { id: 'i_ingot_iron', icon: '', name: '鐵錠', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ingot_steel', icon: '', name: '鋼錠', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ingot_alloy', icon: '', name: '合金鋼錠', category: '金屬與礦石', lowStockAlert: 10, bound: false },
    { id: 'i_ingot_special', icon: '', name: '特殊鋼錠', category: '金屬與礦石', lowStockAlert: 10, bound: false },
    { id: 'i_silver', icon: '', name: '銀合金錠', category: '金屬與礦石', lowStockAlert: 10, bound: false },
    { id: 'i_ingot_meteor', icon: '', name: '隕鐵錠', category: '金屬與礦石', lowStockAlert: 5, bound: false },
    { id: 'i_ore_raw', icon: '', name: '礦石', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ore_iron', icon: '', name: '鐵礦石', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ore_coal', icon: '', name: '煤炭', category: '金屬與礦石', lowStockAlert: 30, bound: false },
    { id: 'i_ore_copper', icon: '', name: '銅礦石', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ore_cupronickel', icon: '', name: '白銅礦石', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ore_silver', icon: '', name: '銀礦石', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_ore_meteor', icon: '', name: '隕鐵礦石', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_magic_stone_ore', icon: '', name: '蘊含魔力的石頭', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_stone', icon: '', name: '石頭', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_clay', icon: '', name: '黏土', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_tar', icon: '', name: '焦油', category: '金屬與礦石', lowStockAlert: 0, bound: false },
    { id: 'i_nail', icon: '', name: '釘子', category: '金屬與礦石', lowStockAlert: 0, bound: false },

    // ==================== 2. 木材與原木（伐木 + 木材加工全系列） ====================
    { id: 'i_wood_base', icon: '', name: '木材', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_wood_plus', icon: '', name: '木材+', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_wood', icon: '', name: '高級木材', category: '木材與原木', lowStockAlert: 20, bound: false },
    { id: 'i_wood_high_plus', icon: '', name: '高級木材+', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_wood_soft', icon: '', name: '柔軟木材', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_wood_hard', icon: '', name: '堅硬木材', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_wood_top', icon: '', name: '最高級木材', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_wood_top_plus', icon: '', name: '最高級木材+', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_base', icon: '', name: '原木', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_high', icon: '', name: '高級原木', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_high_plus', icon: '', name: '高級原木+', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_top', icon: '', name: '最高級原木', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_top_plus', icon: '', name: '最高級原木+', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_soft', icon: '', name: '柔軟原木', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_log_hard', icon: '', name: '堅硬原木', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_sap', icon: '', name: '樹液', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_branch', icon: '', name: '樹枝', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_thunder_branch', icon: '', name: '遭雷擊的樹枝', category: '木材與原木', lowStockAlert: 0, bound: false },
    { id: 'i_gold_branch', icon: '', name: '黃金樹枝', category: '木材與原木', lowStockAlert: 1, bound: false },

    // ==================== 3. 皮革與生皮（對照截圖三、四排 + 皮革加工全系列） ====================
    { id: 'i_leather_base', icon: '', name: '皮革', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_leather_plus', icon: '', name: '皮革+', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_leather_high', icon: '', name: '高級皮革', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_leather_high_plus', icon: '', name: '高級皮革+', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_leather_top', icon: '', name: '最高級皮革', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_leather_top_plus', icon: '', name: '最高級皮革+', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_pelt_base', icon: '', name: '生皮', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_pelt_high', icon: '', name: '高級生皮', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_pelt_high_plus', icon: '', name: '高級生皮+', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_pelt_top', icon: '', name: '最高級生皮', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_pelt_top_plus', icon: '', name: '最高級生皮+', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_tannin', icon: '', name: '單寧粉末', category: '皮革與生皮', lowStockAlert: 0, bound: false },
    { id: 'i_glue', icon: '', name: '膠', category: '皮革與生皮', lowStockAlert: 0, bound: false },

    // ==================== 4. 布料與絲綢（剪羊毛、蜘蛛網 + 布料加工全系列） ====================
    { id: 'i_cloth_base', icon: '', name: '布料', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cloth_plus', icon: '', name: '布料+', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cloth_high', icon: '', name: '高級布料', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cloth', icon: '', name: '高級布料+', category: '布料與絲綢', lowStockAlert: 10, bound: false },
    { id: 'i_cloth_thick', icon: '', name: '厚布料', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cloth_top', icon: '', name: '最高級布料', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cloth_top_plus', icon: '', name: '最高級布料+', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_silk_base', icon: '', name: '絲綢', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_silk_high', icon: '', name: '高級絲綢', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_silk_top', icon: '', name: '最高級絲綢', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_wool_base', icon: '', name: '羊毛', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_wool_high', icon: '', name: '高級羊毛', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_wool_high_plus', icon: '', name: '高級羊毛+', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_wool_thick', icon: '', name: '厚實羊毛', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_wool_top', icon: '', name: '最高級羊毛', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_wool_top_plus', icon: '', name: '最高級羊毛+', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cobweb', icon: '', name: '蜘蛛網', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_cobweb_top', icon: '', name: '最高級蜘蛛網', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_long_stem', icon: '', name: '長莖稈', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_plant_fiber', icon: '', name: '植物纖維', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_beeswax', icon: '', name: '蜂蠟', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_rope', icon: '', name: '繩索', category: '布料與絲綢', lowStockAlert: 0, bound: false },
    { id: 'i_rope_strong', icon: '', name: '堅固繩索', category: '布料與絲綢', lowStockAlert: 0, bound: false },

    // ==================== 5. 藥草與蘑菇（採藥全系列 + 茶葉加工） ====================
    { id: 'i_herb_base', icon: '', name: '藥草', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_redherb', icon: '', name: '血紅藥草', category: '藥草與蘑菇', lowStockAlert: 100, bound: false },
    { id: 'i_herb_arrow', icon: '', name: '箭花', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_herb_mana', icon: '', name: '魔力藥草', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_herb_grit', icon: '', name: '毅力草', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_flower_hide', icon: '', name: '躲躲花', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_flower_scar', icon: '', name: '傷痕花', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_herb_calm', icon: '', name: '鎮靜草', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_clover', icon: '', name: '四葉草', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_gold_clover', icon: '', name: '黃金四葉草', category: '藥草與蘑菇', lowStockAlert: 1, bound: false },
    { id: 'i_bellflower', icon: '', name: '風鈴草', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_mush_sprout', icon: '', name: '新芽蘑菇', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_mush_strong', icon: '', name: '壯壯蘑菇', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_mush_whoosh', icon: '', name: '咻咻蘑菇', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_mush_clean', icon: '', name: '淨淨蘑菇', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_mush_amp', icon: '', name: '增幅蘑菇', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_mush_soft', icon: '', name: '柔柔蘑菇', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_moss_shiny', icon: '', name: '閃閃發亮的苔蘚', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_moss_gold', icon: '', name: '黃金苔蘚', category: '藥草與蘑菇', lowStockAlert: 1, bound: false },
    { id: 'i_tea', icon: '', name: '茶葉', category: '藥草與蘑菇', lowStockAlert: 20, bound: false },
    { id: 'i_tea_dry', icon: '', name: '乾燥茶葉', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },
    { id: 'i_tea_ferment', icon: '', name: '發酵茶葉', category: '藥草與蘑菇', lowStockAlert: 0, bound: false },

    // ==================== 6. 藥品加工與昆蟲（孢子、汁液、粉末、元素結晶、捕蟲） ====================
    { id: 'i_spore_sprout', icon: '', name: '新芽蘑菇孢子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_spore_strong', icon: '', name: '壯壯蘑菇孢子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_spore_whoosh', icon: '', name: '咻咻蘑菇孢子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_spore_clean', icon: '', name: '淨淨蘑菇孢子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_spore_amp', icon: '', name: '增幅蘑菇孢子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_spore_soft', icon: '', name: '柔柔蘑菇孢子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_juice_sprout', icon: '', name: '新芽蘑菇汁液', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_juice_strong', icon: '', name: '壯壯蘑菇汁液', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_juice_whoosh', icon: '', name: '咻咻蘑菇汁液', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_juice', icon: '', name: '淨淨蘑菇汁液', category: '藥品加工與昆蟲', lowStockAlert: 20, bound: false },
    { id: 'i_juice_amp', icon: '', name: '增幅蘑菇汁液', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_softjuice', icon: '', name: '柔柔蘑菇汁液', category: '藥品加工與昆蟲', lowStockAlert: 10, bound: false },
    { id: 'i_pwd_strong', icon: '', name: '壯壯蘑菇粉末', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_pwd_hide', icon: '', name: '躲躲花粉末', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_pwd_scar', icon: '', name: '傷痕花粉末', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_pwd_calm', icon: '', name: '鎮靜草粉末', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_pwd_phantom', icon: '', name: '幻影粉末', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_crys_light', icon: '', name: '光輝結晶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_crys_fire', icon: '', name: '火苗結晶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_crys_ice', icon: '', name: '冰霜結晶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_crys_elec', icon: '', name: '電氣結晶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_crys_seal', icon: '', name: '封印結晶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_detonator', icon: '', name: '魔力起爆劑', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_wind_cond', icon: '', name: '凝聚的風', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_poison_sac', icon: '', name: '毒囊', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_butterfly', icon: '', name: '白花蝶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_ladybug', icon: '', name: '錢幣瓢蟲', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_firefly', icon: '', name: '滴答螢火蟲', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_beetle', icon: '', name: '獨角仙', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_larva', icon: '', name: '幼蟲', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_ghost', icon: '', name: '幽靈螢火蟲', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_sunset', icon: '', name: '夕陽蝴蝶', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_frost', icon: '', name: '白霜金龜子', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_moth', icon: '', name: '落葉蛾', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_dusk', icon: '', name: '黃昏蜻蜓', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },
    { id: 'i_bug_dragonfly', icon: '', name: '蝴蝶蜻蜓', category: '藥品加工與昆蟲', lowStockAlert: 0, bound: false },

    // ==================== 7. 農漁食材與調味（收割、鋤地、畜牧、釣魚、食材加工、商店限購） ====================
    { id: 'i_crop_potato', icon: '', name: '馬鈴薯', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_onion', icon: '', name: '洋蔥', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_cabbage', icon: '', name: '高麗菜', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_parsnip', icon: '', name: '防風草', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_pumpkin', icon: '', name: '南瓜', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_wheat', icon: '', name: '小麥', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_corn', icon: '', name: '玉米', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_soy', icon: '', name: '黃豆', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_rice', icon: '', name: '稻米', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_apple', icon: '', name: '蘋果', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_ing_egg', icon: '', name: '雞蛋', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_ing_milk', icon: '', name: '牛奶', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_ing_meat', icon: '', name: '肉', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_ing_leanmeat', icon: '', name: '清淡的肉', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_ing_water', icon: '', name: '裝水的瓶子', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_ing_ice', icon: '', name: '冰', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_shell', icon: '', name: '貝類', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_bass', icon: '', name: '鱸魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_crucian', icon: '', name: '銀鯽魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_trout', icon: '', name: '彩虹鱒魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_salmon', icon: '', name: '鮭魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_mackerel', icon: '', name: '鯖魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_catfish', icon: '', name: '鯰魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_fish_goldscale', icon: '', name: '金鱗魚', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_mayo', icon: '', name: '美乃滋', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_flour', icon: '', name: '麵粉', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_cheese', icon: '', name: '起司', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_noodle', icon: '', name: '麵', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_cream', icon: '', name: '鮮奶油', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_tofu', icon: '', name: '豆腐', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_soymilk', icon: '', name: '豆乳', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_proc_rice', icon: '', name: '白飯', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_sugar', icon: '', name: '糖', category: '農漁食材與調味', lowStockAlert: 30, bound: false },
    { id: 'i_spice_salt', icon: '', name: '鹽', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_pepper', icon: '', name: '胡椒', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_oil', icon: '', name: '食用油', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_garlic', icon: '', name: '大蒜', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_radish', icon: '', name: '白蘿蔔', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_chili', icon: '', name: '辣椒粉', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_lemon', icon: '', name: '檸檬', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_tomato', icon: '', name: '番茄', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_strawberry', icon: '', name: '草莓', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_carrot', icon: '', name: '胡蘿蔔', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_asparagus', icon: '', name: '蘆筍', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_crop_pea', icon: '', name: '豌豆', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_ginger', icon: '', name: '生薑', category: '農漁食材與調味', lowStockAlert: 0, bound: false },
    { id: 'i_spice_curry', icon: '', name: '咖哩粉', category: '農漁食材與調味', lowStockAlert: 0, bound: false },

    // ==================== 8. 常用換物料理與補品成品 ====================
    { id: 'i_veggie', icon: '', name: '炒蔬菜', category: '常用換物料理', lowStockAlert: 16, bound: false },
    { id: 'i_cake', icon: '', name: '蘋果鮮奶油蛋糕', category: '常用換物料理', lowStockAlert: 8, bound: false },
    { id: 'i_shawarma', icon: '', name: '沙威瑪', category: '常用換物料理', lowStockAlert: 4, bound: false },
    { id: 'i_soup', icon: '', name: '鱸魚辣魚湯', category: '常用換物料理', lowStockAlert: 4, bound: false },
    { id: 'i_curry', icon: '', name: '咖哩飯', category: '常用換物料理', lowStockAlert: 4, bound: false },
    { id: 'i_mayo_meat', icon: '', name: '美乃滋炒肉', category: '常用換物料理', lowStockAlert: 0, bound: false },
    { id: 'i_tea_corn', icon: '', name: '玉米茶 (+1%生活經)', category: '常用換物料理', lowStockAlert: 0, bound: false },
    { id: 'i_tea_green', icon: '', name: '綠茶 (+2%生活經)', category: '常用換物料理', lowStockAlert: 0, bound: false },
    { id: 'i_tea_black', icon: '', name: '紅茶 (+3%生活經)', category: '常用換物料理', lowStockAlert: 0, bound: false },
    { id: 'i_pot_ex', icon: '', name: '卓越恢復藥水', category: '常用換物料理', lowStockAlert: 0, bound: false },
    { id: 'i_pot_ex_auto', icon: '', name: '卓越自動恢復藥水', category: '常用換物料理', lowStockAlert: 0, bound: false },
    { id: 'i_bandage_ex', icon: '', name: '卓越繃帶', category: '常用換物料理', lowStockAlert: 0, bound: false },

    // ==================== 9. 魔力石與副本手工藝耗材 ====================
    { id: 'i_parts', icon: '', name: '分解的裝備零件', category: '魔力石與副本耗材', lowStockAlert: 200, bound: false },
    { id: 'i_alch', icon: '', name: '鍊金術碎屑', category: '魔力石與副本耗材', lowStockAlert: 100, bound: false },
    { id: 'i_paper', icon: '', name: '紙', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_antimagic_pwd', icon: '', name: '抗魔石粉末', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_antimagic_pwd_p', icon: '', name: '抗魔石粉末+', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_antimagic_pwd_h', icon: '', name: '高級抗魔石粉末', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_antimagic_pwd_hp', icon: '', name: '高級抗魔石粉末+', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_emulsifier', icon: '', name: '強化秘藥乳化劑', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_deco_parts', icon: '', name: '裝飾製作零件', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_lifestone', icon: '', name: '生命的魔力石', category: '魔力石與副本耗材', lowStockAlert: 0, bound: true },
    { id: 'i_stone_ruin', icon: '', name: '廢墟的魔力石', category: '魔力石與副本耗材', lowStockAlert: 0, bound: true },
    { id: 'i_stone_canyon', icon: '', name: '峽谷的魔力石', category: '魔力石與副本耗材', lowStockAlert: 0, bound: true },
    { id: 'i_stone_mine', icon: '', name: '礦山的魔力石', category: '魔力石與副本耗材', lowStockAlert: 0, bound: true },
    { id: 'i_stone_morph', icon: '', name: '變形的魔力石', category: '魔力石與副本耗材', lowStockAlert: 0, bound: true },
    { id: 'i_frag_rage', icon: '', name: '憤怒的碎片', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_frag_oblivion', icon: '', name: '遺忘的碎片', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_frag_wild', icon: '', name: '野性的碎片', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_bp_dom_wpn_hp', icon: '', name: '高級支配的圖紙(武器)+', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_bp_dom_arm_hp', icon: '', name: '高級支配的圖紙(防具)+', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
    { id: 'i_bp_res_pet', icon: '', name: '共鳴的圖紙(寵物裝備)', category: '魔力石與副本耗材', lowStockAlert: 0, bound: false },
  ];

  // Official Mabinogi Mobile Task & Activity 64x64 Silhouette PNGs (~12.5KB raw PNGs in ./img/tasks/*.png)
  // Pre-bundled as inline base64 data URIs for 0ms instant rendering & 100% offline file:/// compatibility.
  const TASK_ICON_DATA_URLS = {
    "bulletin": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADW0lEQVR4AeyavXITMRSFbTKTKgU9M9AkgQJegyHJmzAT8gC0vABOQUnFGzBxeA8yAyQFfy0VPeY7nt3MblY/a1m7Xq2VuSfySrq65x7JtrTre5Mt/8sCbPkCmOQVkFfAliuQ3wKuBbBYLE7AN5CqifuJK0ffCviI8wFI1cRdOVj5WwVgyk+tXok1uHKxCkCOoxHAlYtRABTbx0nLh2IUdlDk1EjGKAC9xjT7pLM0Y042AY6WLuP6Z8zJJsC4UndkYxPgGJ85uAZXBf5QpmJ/IVryVg7KRTlNqK+ZUYDpdHoDjsEheCrg9QGkYu/FuYByUC43JvJGAUwdqTMOQL3smmC9GkE1sxRGc3GtOawiQM1xLBdZgC5mkk3HaQWveV3Fsq2LuCFjdrUCZpAp8YbXVajeuCmhX+/WlQC9JxIaMAsQqlxsPz4nLoBuYPymrEJ1JaJPWPQB1xRGJ9AHjFGF6krQFNeGJkDc7FqMlgVoIdJgurDX/hebTF4BsRUNHY/Z1YmNwm6hY7v8Rr8CXMmrrSsBdFR14buCDwGdCMAi1k0IF54PIXlx6EQADZwKsgCRZmqX/fvjPgHvXbC2rbIC9LTIFvARDV96hmIS0mjGZwCmnk4BmNE9oFPaAudXIBU7grdM3PdcpJ0C4PgCtFaTvkMzcVcOVl4+Ae5bPdNpcObgEyCdNAOZZgE8wv3ytKfQ7MzBuQLY0n4iQ93GLvf1XDZMZ3ThKy3CZ8ouoRiCYgqEa1jJd1bk0OhQVjgFUCcGOAOHvD4HJpvTvgOeFHhG2SXKODuQ0VNfioadw0FnkbNGy50KrwB3+o/uMooA7Dj2K3jI6y5xG8s0G6vWxRBAP0Qs33Mqf0CiSyhGCcUmXLjFECA8+gA8swARJuEnY7zbEBSb0OEWYwVc8ZXzchMgbf0QiiLcYggQHn0Anq0E4GtNR0odLU2U9bXU+w8e4KSYtps0uh8gzia+tTqvAAR6i4d2XDYB9OR2Rr8L+vViRSxt0RXbFFNc5/QTd1P7bZ1XAHragtBUM9ts1DpFumgby8u9jQBSWhsPH3fbWcHnF9LeJpY4i7tzfK8AfLpfAh0sKJzWhpSTTNtGWOiwQ+E0cb70jekVwDdA6u1ZgNRncF3+eQWsq+Cm/deN/x8AAP//udeWSQAAAAZJREFUAwBqIbOfdC4jcAAAAABJRU5ErkJggg==",
    "parttime": "data:image/png;base64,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",
    "blackhole": "data:image/png;base64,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",
    "barrier": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAADdUlEQVR42u1aPWgUQRT+JlgJFhZGwSQIThoLUbEQfwpRwt4h2IidtYVcsBaxtbJYBGuLdDaCcJdgShuxNFjsHgbxB0REsBFsPpsJLOdMZmdndja72Q8Wcrmb3ffezLz3vW8H6NGjR48GQfIsyXsk35D8RFLuB6cTkinJjP8j7bLjpwxOF5F1OQBPWQ6yqwEoi2jbYC6i8yOHnw+6OPsZ3SA7swJIJgCWHYcNurQFViuMiRIAEWH2JYC8knFCiC6sgJHn1ml14jtKP6RtD0DqGYDvbd8CvolsnuTlVgZAEZ/lALe6sl+IjwlbbW13Q0K2bQus7rFc0nwz1Aeg7QFQSW3cFDtrlBVqCM14t8Skvg+NcZm+o6A3hpksdVOjUSTnIwWAFapOFiIANmeexwqAadVZOMftuut5pmOBNTifGWwc+G6dEGxOOmyboJ0hyXc+RGouEJcfzAgZUwCTwLl4orHxHIDztWgSjlx+XDcdNtj40mf72HjA1IeoCCHWAfyucfYlgJslx0+dAyCEGLosY0PNfV1XAByX9apPItyomqRIXq+j/DkmWT9ZjeShkkEwlak8NAN0kNrWogocpmriGYD7FRP0GKFhe3AFKl0GJyqsgPDOF5z56PpQD2r8tgJDdeL/TnqAIjgXAWxrvs4ds3gZrBvsWDf8PgcwjNEeS812GFnGBNUCNasqi3qwQhOExFFTqMzeNMk1rvO6INSgFKcOOkVzR2qUITJEFZlBUjKo7TlPRPKRr/oTGgdqdngBwEkAR9Q1X3JorpJqDuAXgC9CiK912CgCOruinL0KYFH9+zOALQAfAPxQ15JqTgaW5iVXesQSgAV1AcA3AJsANoUQ200u50WSd1VP/ofke5JPSF5wkNsyR/HzOMlrJB+T/KmuNZJ3Yie9Yg1eI3m64r0OanqFVw7jhzO2pLUmRU0tTwIGdefeNyqMH7mQslDy+J46v6OZnDTkzZO9fp63qo1lm6HlIEprvdDJXjJk4jO9GpMNz7w0VJMs1oN2sm/SwJI36Qz1NUeWri4j+YLkA5JnSB4L9MzDJFdIPrSIK5lrBRAVDVoAcEtdl2y0tqDL57C/b5CFvCNhfzv1Vwknz4QQG9GpsFpqUlHbAcIcjbNhooI52UUditsLGIIyO4vSUlmKstq08Hnn76mS5Xr06NGjRwj8A4cAQDd7q2EQAAAAAElFTkSuQmCC",
    "abyss": "data:image/png;base64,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",
    "raid": "data:image/png;base64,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",
    "fieldboss": "data:image/png;base64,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",
  };

  const TASK_ICONS = [
    { key: "bulletin", label: "布告欄", iconPath: "./img/tasks/bulletin.png", iconUrl: TASK_ICON_DATA_URLS.bulletin },
    { key: "parttime", label: "兼職", iconPath: "./img/tasks/parttime.png", iconUrl: TASK_ICON_DATA_URLS.parttime },
    { key: "blackhole", label: "黑色坑洞", iconPath: "./img/tasks/blackhole.png", iconUrl: TASK_ICON_DATA_URLS.blackhole },
    { key: "barrier", label: "召喚結界", iconPath: "./img/tasks/barrier.png", iconUrl: TASK_ICON_DATA_URLS.barrier },
    { key: "abyss", label: "深淵", iconPath: "./img/tasks/abyss.png", iconUrl: TASK_ICON_DATA_URLS.abyss },
    { key: "raid", label: "團隊副本", iconPath: "./img/tasks/raid.png", iconUrl: TASK_ICON_DATA_URLS.raid },
    { key: "fieldboss", label: "野外首領", iconPath: "./img/tasks/fieldboss.png", iconUrl: TASK_ICON_DATA_URLS.fieldboss },
  ];

  const TASK_ICON_BY_KEY = new Map(TASK_ICONS.map((t) => [t.key, t]));

  function escapeAttr(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveTaskIconKey(taskOrKey) {
    if (!taskOrKey) return null;
    if (typeof taskOrKey === "string") {
      return TASK_ICON_BY_KEY.has(taskOrKey) ? taskOrKey : null;
    }
    if (taskOrKey.iconKey === "none") return null;
    if (taskOrKey.iconKey && TASK_ICON_BY_KEY.has(taskOrKey.iconKey)) {
      return taskOrKey.iconKey;
    }
    const id = String(taskOrKey.id || "");
    const title = String(taskOrKey.title || "");
    const npc = String(taskOrKey.npc || "");
    const combined = `${title} ${npc}`;

    if (id === "t_w15" || /野外首領/.test(combined)) return "fieldboss";
    if (id === "t_w7" || id.startsWith("t_w7_") || /團隊副本|格里斯貝恩|白魅魔/.test(combined)) return "raid";
    if (id === "t_w6" || /深淵/.test(combined)) return "abyss";
    if (id === "t_d_blackhole" || id === "t_w9" || /黑色坑洞|黑洞/.test(combined)) return "blackhole";
    if (id === "t_w10" || /召喚結界|招喚結界|結界/.test(combined)) return "barrier";
    if (id === "t_w4" || id.startsWith("t_w13") || id === "t_w14" || /布告欄|佈告欄/.test(combined)) return "bulletin";
    if (id === "t_w8" || id === "t_d_weekday" || /兼職/.test(combined)) return "parttime";
    return null;
  }

  function getTaskIconUrl(taskOrKey) {
    const key = resolveTaskIconKey(taskOrKey);
    if (!key) return null;
    return TASK_ICON_BY_KEY.get(key)?.iconUrl || null;
  }

  function renderTaskIcon(taskOrKey, sizeClass = "w-4 h-4", extraClass = "") {
    const key = resolveTaskIconKey(taskOrKey);
    if (!key) return "";
    const def = TASK_ICON_BY_KEY.get(key);
    if (!def) return "";
    const extra = extraClass ? ` ${extraClass}` : "";
    return `<img src="${escapeAttr(def.iconUrl)}" alt="" aria-hidden="true" title="${escapeAttr(def.label)}" decoding="async" class="px-task-icon ${sizeClass}${extra}" />`;
  }

  function buildTaskIconOptionsHtml(selectedKey = "auto") {
    const cur = selectedKey || "auto";
    const opts = [
      { value: "auto", label: "圖示：自動偵測" },
      ...TASK_ICONS.map((d) => ({ value: d.key, label: `圖示：${d.label}` })),
      { value: "none", label: "圖示：無圖示" },
    ];
    return opts
      .map((o) => {
        const sel = o.value === cur ? " selected" : "";
        return `<option value="${escapeAttr(o.value)}"${sel}>${escapeAttr(o.label)}</option>`;
      })
      .join("");
  }


  const ITEM_ID_BY_NAME = new Map(DEFAULT_ITEMS.map((it) => [it.name, it.id]));
  const EMOJI_CHAR_RE = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2300-\u23FF\u2B50]/u;

  const PIXEL_CRATE_SVG =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true" shape-rendering="crispEdges" class="inline-block shrink-0 %CLS%">' +
    '<rect x="2" y="3" width="12" height="11" fill="currentColor" fill-opacity="0.18"/>' +
    '<path d="M2 3h12v11H2V3zm1 1v3h10V4H3zm0 4v5h10V8H3zm3 1h4v2H6V9z" fill="currentColor"/>' +
    '</svg>';

  function getItemIconUrl(itemOrId) {
    const bundle = window.MabiItemIcons?.ITEM_ICON_DATA_URLS;
    if (!bundle || !itemOrId) return null;
    if (typeof itemOrId === "string") {
      if (bundle[itemOrId]) return bundle[itemOrId];
      const mappedId = ITEM_ID_BY_NAME.get(itemOrId.trim());
      return mappedId ? bundle[mappedId] || null : null;
    }
    const id = String(itemOrId.id || "");
    if (id && bundle[id]) return bundle[id];
    const name = String(itemOrId.name || "").trim();
    const mappedId = name ? ITEM_ID_BY_NAME.get(name) : null;
    return mappedId ? bundle[mappedId] || null : null;
  }

  function renderItemIcon(itemOrId, sizeClass = "w-6 h-6", extraClass = "") {
    const extra = extraClass ? ` ${extraClass}` : "";
    const url = getItemIconUrl(itemOrId);
    if (url) {
      const label = typeof itemOrId === "object" && itemOrId?.name ? itemOrId.name : "";
      return `<img src="${escapeAttr(url)}" alt="" aria-hidden="true" title="${escapeAttr(label)}" decoding="async" class="px-item-icon ${sizeClass}${extra}" />`;
    }
    const customTag =
      typeof itemOrId === "object" && itemOrId?.icon ? String(itemOrId.icon).trim() : "";
    if (customTag && !EMOJI_CHAR_RE.test(customTag)) {
      return `<span class="inline-flex items-center justify-center font-mono font-extrabold text-[11px] px-slot shrink-0 ${sizeClass}${extra}" aria-hidden="true">${escapeAttr(customTag.slice(0, 2))}</span>`;
    }
    return PIXEL_CRATE_SVG.replace("%CLS%", `${sizeClass}${extra}`);
  }

  function renderCategoryIcon(catKey, sizeClass = "w-4 h-4", extraClass = "") {
    if (!catKey || catKey === "all") return "";
    const repId = window.MabiItemIcons?.CATEGORY_ICON_ITEM_IDS?.[catKey];
    if (!repId) return "";
    return renderItemIcon(repId, sizeClass, extraClass);
  }

  window.MabiDashboardData = {
    getItemIconUrl,
    renderItemIcon,
    renderCategoryIcon,
    DEFAULT_TASKS,
    ITEM_CATEGORIES,
    DEFAULT_ITEMS,
    TASK_ICONS,
    resolveTaskIconKey,
    getTaskIconUrl,
    renderTaskIcon,
    buildTaskIconOptionsHtml,
  };
})();

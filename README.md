# 瑪奇Mobile 分身管家 & 21職符文配裝計算機

專為《瑪奇Mobile》(Mabinogi Mobile) 玩家打造的 **8-Bit / 16-Bit 復古像素 RPG 風格** 多分身日常管家、180+ 項台服材料公用倉庫管理與全 21 職業符文配裝計算工具。

🔗 **線上版網址**：https://an-li.tw/mabi_mobile_support/

## ✨ 核心特色
- **8-Bit / 16-Bit 復古像素語意設計系統 (`css/theme.css` + `js/theme-config.js` + `fonts/Cubic_11.woff2`)**：
  - 採用台灣開源點陣字體 **俐方體 11 號 (`Cubic 11`)** 作為標題與主導覽點陣視覺，搭配高易讀 `Chakra Petch` + `Noto Sans TC` 內文與 `JetBrains Mono` 等寬數值，消除小字號繁體中文筆畫沾黏並拉開舒適字距。
  - 支援 **深色模式（16-Bit 午夜地城 HUD，預設）** 與 **淺色模式（16-Bit 羊皮紙卡匣護眼模式）** 一鍵切換，全站採用統一語意色彩與銳利像素邊框代幣，通過 WCAG AA/AAA 對比度與鍵盤焦點無障礙驗證。
- **零建置、隨開即用**：
  - 純 Vanilla HTML5 + Tailwind CSS + Vanilla JS 模組化架構，支援直接雙擊 `index.html` / `runes.html` (`file:///`) 本機離線使用，亦可直接部署至 GitHub Pages。
- **乾淨空白開局 & 首次新手引導 (`js/sync.js`)**：
  - 初次開啟提供乾淨空白開局（0 預設假資料、0/10 空白符文槽），並引導選擇本尊所屬的 21 職業後自動導向符文配裝頁；隨時可於「雲端同步與備份」視窗一鍵重置回全新開局。
- **多分身日常／週常管家 (`index.html` + `js/dashboard-data.js` + `js/dashboard-app.js`)**：
  - 單角專注清單與全角色總覽矩陣、一鍵全勾、每日 06:00／每週一 06:00 自動重置即時倒數。
  - 收錄台服 9 大分類 199 項實際材料，支援公用保管箱與單角背包對照、遊戲格狀檢視、全帳號總覽、快速轉移與低庫存警示。
- **6 大系全 21 職業符文配裝計算機 (`runes.html` + `js/runes-data.js` + `js/runes-app.js`)**：
  - 完整支援戰士系（含 S2 騎士）、弓手系、魔法師系、治癒師系（含 S1 暗黑術士）、吟遊詩人系、盜賊系全 21 職，切換職業自動對應專屬技能飾品並獨立保存配裝快照。
  - 收錄 S0 (★6)／S1 (★8 台服現行)／S2 (★10 韓服最新) 共 379 枚官方中韓雙語符文與 97 套職業流派範本（含台韓社群實測驗算之 S1 追擊流／暴追雙修／計數疊層流）。
  - **台韓實測統合六大獨立乘區公式**（`B[攻擊力] × C[給傷×敵易傷×最終傷] × D[強擊/連擊強化] × F[暴擊期望(乘算暴傷)] × K[追擊期望/直傷] × R[冷卻/讀條循環]`）：納入各職業自帶攻擊%／技能威力／組隊給傷基底稀釋、韓服實測乘算暴傷 `(1.40 + 暴擊值/5000) × (1 + Σ符文暴傷%)`、90s(→52s) 覺醒精確週期覆蓋率、同類敵方易傷取最高不疊加防呆，以及組隊／單人情境與暴擊能力值一鍵換算。
  - 單槽替換 `Δ 期望總傷 %` 即時排序比較，以及「持有符文 Top 3 最佳組合計算機」。
- **本機 + 自備 Firebase 雙模同步 (`js/sync.js`)**：
  - 跨分頁即時共用 `localStorage` (`mabi_mobile_hub_v1`) 與 JSON 匯出／匯入備份。
  - 支援填入個人免費 Firebase 設定（Cloud Firestore 或 Realtime Database），透過專屬 `Sync ID` 跨手機與電腦同步（金鑰僅儲存於使用者本機瀏覽器）。

## 📁 檔案結構
```text
├── index.html             # 分身日常/週常清單 & 公用保管箱語意 HTML 視圖
├── runes.html             # 全 21 職業符文配裝計算機語意 HTML 視圖
├── .nojekyll              # GitHub Pages 靜態直出設定
├── fonts/
│   ├── Cubic_11.woff2     # 台灣開源繁體中文點陣字體「俐方體11號」(ACh-K/Cubic-11)
│   └── Cubic_11_OFL.txt   # SIL Open Font License 1.1 授權聲明
├── css/
│   └── theme.css          # 8-Bit / 16-Bit 復古像素深淺色語意代幣與 RPG 視窗/按鈕/計量條元件樣式
└── js/
    ├── theme-config.js    # Tailwind 執行期語意色票、字體與像素陰影對應設定
    ├── sync.js            # 共用狀態管理 (mabi_mobile_hub_v1)、首次職業引導、自備 Firebase 同步與 JSON 備份
    ├── dashboard-data.js  # 台服預設日常/週常任務與 9 大分類 199 項實際材料靜態資料表
    ├── dashboard-app.js   # 分身待辦、自動重置倒數與多視圖倉庫管理控制器
    ├── runes-data.js      # 6 大系 21 職基底參數與 S0/S1/S2 台韓官方雙語符文唯讀資料庫
    └── runes-app.js       # 台韓統合六大乘區計算引擎、稀釋/聯動診斷、Δ% 單槽比較與 Top 3 最佳組合演算法
```

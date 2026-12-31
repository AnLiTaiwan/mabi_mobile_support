# Workspace Guidelines (`mabi_mobile_support`)

## 1. Mandatory Version Number Update Rule (語意化版本號規範)

頁首標題旁（`瑪奇M 符文配裝` 與 `瑪奇M 管家`）皆顯示目前版本號副標題（格式為 `vMAJOR.MINOR.PATCH`，例如 `v1.0.0`）。

**每次有任何程式碼、資料或介面更新時，都必須同步調整版本號**，並依照以下優先級規則進位（**大改版 > 新功能 > Bug 修復**）：

1. **大改版 (`MAJOR`：`vX.0.0`)**
   - 跨賽季架構重製、整體介面／資料結構大翻新、或不相容重大改版。
   - 調整方式：`X + 1`，並將後兩位歸零（例如 `v1.4.2` -> `v2.0.0`）。
2. **新功能 (`MINOR`：`vx.Y.0`)**
   - 新增功能、新子分頁、新計算／篩選／排序機制、新增工具或互動流程。
   - 調整方式：`Y + 1`，並將末位歸零（例如 `v1.0.3` -> `v1.1.0`）。
3. **Bug 修復／資料校正 (`PATCH`：`vx.y.Z`)**
   - 修復錯誤、修正符文／任務數值與文字描述、調整範本衝突、UI 細節微調。
   - 調整方式：`Z + 1`（例如 `v1.0.0` -> `v1.0.1`）。
4. **複合更新優先順序（大改版 > 新功能 > Bug 修復）**
   - 同一批更新若同時包含多個層級（例如「新增功能＋順便修 Bug」），一律取**最高層級**進位一次（例如以「新功能」進位 `MINOR`，低位歸零）。

### 更新版本號時必須同步修改的位置
1. `js/sync.js` 頂端的 `APP_VERSION` 常數（單一真實來源，`MabiSync.init()` 會自動同步至所有 `[data-app-version]` 元素）。
2. `runes.html` 與 `index.html` 頁首 `<span data-app-version ...>vX.Y.Z</span>` 的靜態預設文字（確保首屏零閃爍）。
3. `runes.html` 與 `index.html` 內所有 CSS／JS 靜態資源的快取查詢參數 `?v=N`（每次部署遞增 `+1`，避免瀏覽器讀到舊快取）。

## 2. UI & Tech Constraints
- 純靜態 Vanilla HTML + Tailwind CDN + Vanilla JS（無建置步驟），須同時相容 `file:///` 離線開啟與 GitHub Pages。
- 介面全面使用繁體中文與 8-Bit／16-Bit 復古像素風格，禁止在 UI 放入 AI Emoji（僅允許幾何／狀態字元 `★ ✕ ✓ △ ▲ ▼ ▶ ◀ ✎` 與點陣／實機圖示）。

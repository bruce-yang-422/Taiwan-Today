<p align="center">
  <img src="public/icons/taiwan-today.png" alt="台灣今日曆 Logo" width="120" height="120">
</p>

<h1 align="center">台灣今日曆 Taiwan Today</h1>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp"><img src="https://img.shields.io/chrome-web-store/v/adgohcafbfdmkkllmphehaeainhbeigp?label=Chrome%20Web%20Store" alt="Chrome 線上應用程式商店版本"></a>
  <a href="https://github.com/bruce-yang-422/Taiwan-Today/releases/latest"><img src="https://img.shields.io/github/v/release/bruce-yang-422/Taiwan-Today" alt="GitHub 最新版本"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-4285F4" alt="Manifest V3">
  <img src="https://img.shields.io/badge/TypeScript-Vite-3178C6" alt="TypeScript 與 Vite">
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/License-ISC-green" alt="ISC License"></a>
</p>

<p align="center">
  <strong>繁體中文</strong> · <a href="README-en.md">English</a>
</p>

**台灣今日曆**是給 Google Chrome 與 Microsoft Edge 使用的 Manifest V3 新分頁擴充功能，把臺灣傳統的撕頁日曆搬進瀏覽器。每次開新分頁，就能看到國曆、農曆、二十四節氣、臺灣放假、國際節慶與「歷史上的今天」，同時提供時鐘、天氣、待辦、網頁搜尋與常用網站捷徑。

[官方網站](https://today.stack-base.com/) · [Chrome 線上應用程式商店](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) · [下載最新版本](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) · [隱私權政策](https://today.stack-base.com/privacy.html) · [v1.3.0 更新說明](V1.3.0.md)

## 為什麼要用台灣今日曆

一般日曆告訴你今天幾號，行事曆提醒你今天要做什麼；**台灣今日曆回答的是「今天是什麼日子」**。它不改變新分頁原本的搜尋與開網站習慣，並且：

- **打開就看得到**：國曆、民國年、農曆、節氣倒數、臺灣放假與連假，以及國際節慶與重要投票日。
- **離線可用、資料留在本機**：日曆與內建資料可以離線瀏覽。不需要帳號，沒有廣告與行為追蹤，個人設定和紀事都存在目前這台裝置。
- **放進自己的故事**：除了內建歷史，也能把生日、畢業、旅行等紀念日匯入「歷史上的今天」，每年同一天再看一次。

## 主要功能

### 臺灣日曆與國際節慶

- 國曆、民國年、農曆（含干支與閏月）、星期、二十四節氣進度與倒數，以及傳統民俗節日。
- 內建 2026、2027 年臺灣政府行政機關辦公日曆的放假與連假資料。
- 收錄國際節慶與臺灣選舉、公投事件（見 [observances.json](data/observances.json)），只適用特定國家的項目會標示國名。

### 七種版面樣式

每種樣式都支援跟隨系統、亮色、暗色三種外觀，以及標準與大字級，並針對不同螢幕尺寸排版。

| 樣式 | 特色 |
| --- | --- |
| **留白日常** | 日期與時鐘置中，背景是晨光或月夜山景；天氣與待辦卡片可以拖曳到喜歡的位置。 |
| **日常方格** | 細格背景與圓角卡片，整齊收納日期、時鐘、天氣、待辦、語錄與紀事。 |
| **歲月紙曆** | 紙色、朱紅框線與明體字，延續撕頁紙曆的質感。 |
| **月序手帖** | 整月國曆與農曆月曆，可以切換月份，點任一天查看當天的日曆與歷史紀事。 |
| **澄窗月曆** | 半透明選單列、日期小工具與毛玻璃 Dock；月曆旁顯示即時天氣與逐時氣溫走勢，另有紫外線、空氣品質與明日預報。 |
| **時光讀本** | 日期側欄搭配每日一句與歷史時間軸，適合專心閱讀。 |
| **素箋閒日** | 侘寂風格的亞麻底紋與大量留白；節氣與農曆直書在日期兩側，「把今天，留一點給自己。」化為直書標語與印章。 |

### 時鐘、跨時區與天氣

- **指針與數字時鐘**：秒針可以開關。雙擊時鐘（或聚焦後按 `Enter`、空白鍵）進入全螢幕時鐘，按 `Esc` 離開。
- **三種日曆情境**：
  - 國內使用：臺灣日曆。
  - 短期出差：保留臺灣日曆，時鐘可選臺灣時間或天氣地點的時間。
  - 長期海外：依裝置或指定時區顯示當地西曆與時鐘。
- **今日與明日天氣**：七種樣式都有對應風格的天氣區塊，顯示目前溫度、天氣狀況、明日高低溫與降雨機率，每 10 分鐘檢查一次。天氣可以在設定裡關閉。
- **天氣地點**：可選臺灣 22 縣市、368 鄉鎮市區，或手動輸入國內外 GPS 座標。不會要求瀏覽器定位權限。

### 歷史上的今天與每日一句

- **公共歷史**：內建臺灣 129 筆、國際 64 筆紀事，另有預設關閉的科技（51 筆）與影音娛樂（28 筆）主題。來源可以開關、調整順序；預設顯示三則，可展開全部。
- **個人與家族紀事**：可在本機匯入 `CSV`、`XLSX`、`ODS` 或 `JSON`（單檔上限 5 MB，每張工作表最多 10,000 筆），也能隨時匯出備份。範本與欄位說明見 [templates/README.md](templates/README.md)，也可以用[官網的本機轉檔工具](https://today.stack-base.com/#templates)。
- **每日一句**：8 種分類，依日期每天輪替。分類有每日提醒、佛家智慧、負能量（幽默）、四書五經、名人語錄、文學短句、聖經、影視佳句。

### 搜尋、捷徑與日常工具

- **今日待辦**：新增、勾選、刪除並統計進度，自動存在本機，跨日保留。
- **使用瀏覽器的預設搜尋引擎**：搜尋列與紀事的「深入了解」都透過 Chrome Search API 執行，不會更改你的搜尋引擎設定。
- **網站捷徑與 Google 應用程式**：
  - 網站捷徑可以拖曳或用 `Alt + 左右方向鍵` 排序，圖示會自動快取，也能上傳自訂 PNG、ICO。
  - 「常用網站」收錄 9 類共 88 個網站。
  - 右上角的 Google 應用程式選單有 41 項，可以自訂開關與排序；前三個啟用的項目會顯示成快速捷徑。
- **多語系介面**：繁體中文、English、日本語，預設依瀏覽器語言，也可以手動切換。

## 安裝

1. **從商店安裝（建議）**
   到 [Chrome 線上應用程式商店](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) 安裝後，開新分頁就能使用。Google Chrome 與 Microsoft Edge 都適用。
2. **手動安裝**
   1. 從 [GitHub 最新版本](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) 下載 `taiwan-daily-chrome-*.zip` 並解壓縮。
   2. 開啟 `chrome://extensions`（Edge 為 `edge://extensions`），打開右上角的「開發人員模式」。
   3. 點「載入未封裝項目」，選擇直接包含 `manifest.json` 的資料夾。

## 使用方式

- **設定**：點新分頁右上角的「設定」，會開啟獨立的設定頁（`options.html`），分成「外觀」「內容」「Google 應用程式」「資料管理」「關於」五個分頁。修改會立即儲存，並同步到已開啟的新分頁。
- **匯入個人紀事**：
  1. 填好[個人紀事範本](templates/README.md)。
  2. 到「設定 → 資料管理 → 匯入個人歷史」選擇檔案，確認預覽。
  3. 按「匯入並取代」，會取代現有的全部個人紀事，公共歷史不受影響。

  換裝置或移除擴充功能前，請先在同一頁按「匯出目前紀事備份」。
- **個人化設定備份與移轉**：到「設定 → 資料管理 → 個人化設定備份」按「匯出設定備份」，把外觀、語言、日曆情境、天氣地點、顯示內容、紀事來源、Google 應用程式、捷徑與卡片位置存成一個 JSON。可以勾選是否一併包含今日待辦與私人紀事。換電腦或重新安裝後，選擇這個檔案、確認預覽，再按「匯入並套用」即可還原。
- **更新公共資料**：在「設定 → 資料管理」可以按「立即更新」，或開啟每日檢查（預設關閉）。第一次更新時會請你授權存取 `raw.githubusercontent.com`。

### 公共資料如何更新

擴充功能本身就帶有完整的內建資料。線上更新只會下載資料，不會下載程式碼，而且每個檔案都要通過驗證才會套用：

```mermaid
flowchart LR
  A[按「立即更新」<br/>或每日自動檢查] --> B{已授權<br/>raw.githubusercontent.com?}
  B -- 否 --> Z[繼續使用內建或已快取的資料]
  B -- 是 --> C[下載 update-manifest.json]
  C --> D[逐檔下載公共 JSON]
  D --> E{大小、SHA-256、<br/>格式都正確?}
  E -- 否 --> Z
  E -- 是 --> F[存入本機快取<br/>並更新所有已開啟的新分頁]
```

國定假日與連假資料一律使用擴充功能內建的版本，不會被線上資料取代。

## 資料與隱私

本擴充功能採本機優先（local-first）設計：不需要帳號，沒有廣告與行為追蹤。個人紀事、待辦、捷徑與偏好設定都存在瀏覽器的 `chrome.storage.local`，目前沒有跨裝置的雲端同步。

只申請必要的權限：

| 權限 | 用途 |
| --- | --- |
| `storage` | 保存設定、待辦、捷徑、個人紀事與快取，並在同一個瀏覽器的分頁之間同步。 |
| `search` | 用瀏覽器的預設搜尋引擎執行搜尋。 |
| `favicon` | 透過 Chrome 內建機制顯示網站捷徑圖示。 |
| `https://api.open-meteo.com/*` | 查詢所選地點的天氣預報與時區；使用行政區中心點或手動輸入的座標，不讀取裝置定位。 |
| `https://air-quality-api.open-meteo.com/*` | 在澄窗月曆查詢同一地點的紫外線指數與美國空氣品質指數（US AQI）。 |
| `https://raw.githubusercontent.com/*`（選用） | 只有在你手動更新或開啟每日檢查並授權後，才下載本專案公開的 JSON 資料。 |

完整的資料處理與連線說明，請見[隱私權政策](https://today.stack-base.com/privacy.html)（原始檔：[privacy.html](privacy.html)）。

## 開發

技術組成：TypeScript、Vite、Tailwind CSS、Chrome Manifest V3；農曆計算使用 `lunar-typescript`，試算表解析使用隨附的 SheetJS。需要 **Node.js 20、22 或 24 以上**（依 Vitest 4 與 Playwright 的 `engines` 要求）。

```sh
npm ci
npm run dev        # 本機預覽 newtab.html
npm run build      # 型別檢查並建置到 browser-extension/dist/
```

要在瀏覽器實際測試擴充功能，先執行 `npm run build`，再到 `chrome://extensions` 用「載入未封裝項目」載入 `browser-extension/dist/`。

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動本機開發伺服器並開啟 `newtab.html`。 |
| `npm run build` | 先更新資料清單，再做型別檢查，最後建置擴充功能到 `browser-extension/dist/`。 |
| `npm test` | Vitest 單元測試（核心日曆、多語系、天氣、設定備份）。 |
| `npm run test:e2e` | Playwright 端對端測試（請先執行 `npm run build`）。 |
| `npm run data:check-history` | 檢查公共與個人歷史 JSON 的格式、摘要長度與日期。 |
| `npm run data:prepare-update` | 重新計算公共 JSON 與語錄的雜湊，產生 `data/update-manifest.json`。 |
| `npm run data:localize` | 由中文資料產生 `data/en/`、`data/ja/` 的日曆資料；`npm run data:check-locales` 只做檢查。 |
| `npm run data:import -- --year 2027` | 匯入並驗證指定年度的臺灣政府行政機關日曆，可加 `--csv`。 |
| `npm run build:site` | 編譯官網使用的靜態 CSS。 |

語錄在 [`data/quotes/`](data/quotes/) 依主題分檔，整批語錄的版本記在 [`data/quotes/manifest.json`](data/quotes/manifest.json)。常用網站清單是 [`data/websites.yaml`](data/websites.yaml)，建置時會轉成程式內的資料。

### 新分頁啟動流程

```mermaid
flowchart LR
  A[newtab.html] --> B[bootstrap.ts<br/>讀取語言設定並翻譯頁面]
  B --> C[newtab.ts<br/>先以預設值畫面，再讀取儲存的設定]
  C --> D[concepts.ts<br/>依樣式搬移各區塊]
  C --> E[天氣、待辦、個人紀事、<br/>公共資料各自初始化]
  F[(chrome.storage.local)] <--> C
  F -. 其他分頁或設定頁的變更 .-> C
```

### 專案結構

```text
.
├─ manifest.json            # MV3 設定：權限、CSP、新分頁與設定頁入口
├─ newtab.html, options.html
├─ src/
│  ├─ newtab/               # 新分頁 UI、各樣式 CSS、天氣、待辦、時鐘
│  ├─ options/              # 設定頁與設定備份
│  ├─ calendar/             # 國曆、農曆、節氣、節日、歷史紀事、個人紀事匯入
│  ├─ data/                 # 公共資料載入、線上更新驗證、設定備份格式
│  ├─ shortcuts/            # 捷徑、網站圖示、本機儲存抽象層
│  ├─ weather/              # Open-Meteo 查詢與臺灣行政區座標
│  ├─ search/               # Chrome Search API
│  └─ i18n/                 # 繁中、英文、日文翻譯
├─ data/                    # 公共 JSON、語錄、常用網站 YAML、更新清單
├─ public/                  # 打包進擴充功能的圖示、背景圖、字型
├─ scripts/                 # 日曆匯入、資料驗證、更新清單、商店素材
├─ templates/               # 個人紀事 CSV、XLSX、ODS 範本
├─ tests/                   # Vitest 單元測試與 Playwright E2E
├─ index.html, privacy.html, copyright.html, docs/site/   # GitHub Pages 官網
├─ docs/project/            # 技術架構文件與產品規劃
└─ browser-extension/       # 商店素材；dist/、release/ 為建置產物
```

修改程式前，建議先讀 [docs/project/ARCHITECTURE.md](docs/project/ARCHITECTURE.md)，裡面整理了模組職責、擴充方式與容易出錯的地方。

## 取得協助

- **常見問題**：見[官網 FAQ](https://today.stack-base.com/#faq) 與[個人紀事範本說明](templates/README.md)。
- **回報問題或建議功能**：到 [GitHub Issues](https://github.com/bruce-yang-422/Taiwan-Today/issues) 建立回報，請附上瀏覽器版本、擴充功能版本與重現步驟。
- **隱私相關問題**：寄信到 [yang20110103@gmail.com](mailto:yang20110103@gmail.com)。請不要在信中附上私人紀事備份或敏感資料。

## 維護與貢獻

本專案由 [Bruce Yang](https://github.com/bruce-yang-422) 開發與維護。歡迎透過 Issue 回報錯誤、協助校正歷史與節慶資料，或送出 Pull Request。送出變更前，請先確認 `npm test`、`npm run data:check-history` 與 `npm run build` 都通過。

## 授權

本專案以 [ISC License](LICENSE.md) 釋出。第三方資源依各自的授權條款使用：

- **SheetJS Community Edition**：[Apache-2.0](vendor/sheetjs/LICENSE.sheetjs.txt)，用於本機解析試算表。
- **Open-Meteo**：[CC BY 4.0](https://open-meteo.com/en/licence)，天氣預報資料來源。
- **網站與 Google 服務圖示**：商標與圖像權利屬於各權利人。完整的圖片版權與來源見 [COPYRIGHT.md](COPYRIGHT.md)（網頁版：[copyright.html](https://today.stack-base.com/copyright.html)）。
- **字型與典籍資料**：見 `public/fonts/anton/OFL.txt`、`docs/site/fonts/` 與 `licenses/cbeta/`。

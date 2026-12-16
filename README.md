# 台灣今日曆 Taiwan Today

**繁體中文** · [English](README.en.md)

**台灣今日曆（Taiwan Today）** 是一款為 Google Chrome 與 Microsoft Edge 打造的 Manifest V3 新分頁擴充功能，將傳統臺灣每日撕頁日曆搬進瀏覽器。每次開啟新分頁，即可一眼查看國曆、農曆、二十四節氣、臺灣假期、國際節慶與歷史上的今天，同時整合時鐘、天氣、待辦清單、網頁搜尋與常用網站捷徑。

[官方網站](https://today.stack-base.com/) · [Chrome 線上應用程式商店](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) · [最新版本下載](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) · [隱私權政策](https://today.stack-base.com/privacy.html)

[v1.2.2 更新說明](V1.2.2.md)

## 為什麼使用台灣今日曆

一般日曆告訴你今天幾號，行事曆提醒你今天要做什麼，而**台灣今日曆回答的是「今天是什麼日子？」**。在不干擾新分頁原本搜尋與開啟網站體驗的前提下，它提供：

- **開分頁即見日常脈絡**：直接呈現國曆、民國年、農曆、節氣倒數、臺灣放假與連假資訊，以及跨文化節慶與重要投票日。
- **離線可用與本機優先**：日曆與內建資料完全可離線瀏覽；免註冊帳號、無廣告、無行為追蹤，所有個人設定與紀事皆留在目前裝置。
- **可融入個人與家族故事**：除了內建歷史，也能將生日、畢業、旅行等重要回憶匯入「歷史上的今天」，每年同日重溫。

## 主要功能

### 臺灣日曆與國際節慶

- 顯示國曆、民國年、農曆（含干支與閏月）、星期、二十四節氣進度與倒數，以及傳統民俗節日。
- 內建 2026～2027 年臺灣政府行政機關辦公日曆放假與連假資料。
- 收錄國際節慶與臺灣選舉／公投事件（詳見 [observances.json](data/observances.json)），特定國家項目會標示國名。

### 七種版面樣式與閱讀設定

七種樣式皆支援**跟隨系統／亮色／暗色**主題、**標準／大字級**與多尺寸螢幕排版：

| 樣式 | 特色 |
| --- | --- |
| **留白日常** | 置中日期與時鐘，搭配晨光或月夜山景，保留清爽留白。 |
| **日常方格** | 細格與圓角卡片，整齊收納日期、時鐘、待辦、語錄與紀事。 |
| **歲月紙曆** | 紙色、朱紅框線與明體字，延續傳統撕頁紙曆質感，並顯示今日與明日天氣。 |
| **月序手帖** | 整月國曆與農曆月曆，可切換月份並點選任一日期查看日曆與歷史紀事。 |
| **澄窗月曆** | 半透明選單列、日期小工具與毛玻璃 Dock。月曆旁顯示今日即時天氣，下方並排紫外線與空氣品質、明日預報。窄螢幕把天氣區移至月曆下方。 |
| **時光讀本** | 日期側欄搭配每日一句與歷史時間軸，適合專注閱讀。 |
| **素箋閒日** | 侘寂風格：亞麻與砂岩質地、大量留白，節氣與農曆以直書點綴在日期兩側，「把今天，留一點給自己。」化為左側直書標語與印章；天氣收斂為一行細線，時鐘化為一筆圓相。 |

### 時鐘、跨時區情境與天氣

- **指針與數字時鐘**：可開關秒針；**雙擊時鐘**（或聚焦後按 `Enter`／空白鍵）可切換全螢幕時鐘展示模式，按 `Esc` 離開。
- **三種日曆使用情境**：支援「國內使用（臺灣日曆）」、「短期出差（保留臺灣日曆，時鐘可選臺灣時間或天氣 GPS 地點時間）」與「長期海外（改依裝置或指定時區顯示當地西曆與時鐘）」。
- **今日與明日天氣**：七種版面樣式皆內建專屬風格的天氣模組，提供目前溫度、天氣狀況、明日高低溫與降水機率（每 10 分鐘檢查更新）；「澄窗月曆」另整合今日逐時氣溫走勢、紫外線指數與空氣品質（US AQI）。支援臺灣 22 縣市、368 鄉鎮市區或手動輸入國內外 GPS 座標，不請求瀏覽器定位權限。

### 歷史上的今天與每日一句

- **公共歷史**：內建臺灣（129 筆）與國際（64 筆）歷史紀事，並提供預設關閉的科技（51 筆）、影音娛樂（28 筆）主題，可自訂開關與顯示順序；預設顯示三則並可展開全部。
- **個人／家族紀事**：支援在本機直接匯入 `CSV`、`XLSX`、`ODS` 或 `JSON`（單檔上限 5 MB、每張工作表最多 10,000 筆），並可隨時匯出備份。範本與欄位說明見 [templates/README.md](templates/README.md)，亦可使用[官網本機轉檔工具](https://today.stack-base.com/#templates)。
- **每日一句**：內建 8 種分類（每日提醒、佛家智慧、負能量（幽默）、四書五經、名人語錄、文學短句、聖經、影視佳句），依日期每日輪替。

### 搜尋、捷徑與日常工具

- **今日待辦**：新增、勾選完成、刪除並統計進度，自動儲存在本機並跨日保留。
- **預設搜尋引擎整合**：搜尋列與紀事「深入了解」透過 Chrome Search API 執行，完全遵循瀏覽器目前的預設搜尋引擎，不會變更設定。
- **網站捷徑與 Google 快速入口**：支援拖曳或鍵盤（`Alt + 左右方向鍵`）排序、自動快取圖示與上傳自訂 PNG／ICO；內建 9 大分類、88 個常用網站，以及右上角可自訂開關與排序的 41 項 Google 應用程式選單（前三個啟用項目自動顯示為快速捷徑）。
- **多語系介面**：擴充功能提供繁體中文、English、日本語（自動依瀏覽器語言或手動切換）。

## 開始使用

### 安裝方式

1. **從商店安裝（推薦）**  
   前往 [Chrome 線上應用程式商店](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) 安裝，接著開啟新分頁即可使用（適用 Google Chrome 與 Microsoft Edge）。

2. **手動安裝發布包**  
   從 [GitHub 最新公開版本](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) 下載 `taiwan-daily-chrome-*.zip` 安裝包並解壓縮。
   在瀏覽器開啟 `chrome://extensions`（Edge 為 `edge://extensions`），啟用右上角「開發人員模式」，點選「載入未封裝項目」，再選取解壓縮後直接包含 `manifest.json` 的資料夾。

### 基本操作

- **外觀與顯示設定**：點選新分頁右上角的「設定」開啟獨立後台設定頁（`options.html`），透過「外觀」、「內容」、「Google 應用程式」、「資料管理」、「關於」五個分頁調整版面、深淺色、語言、日曆情境、天氣地點、顯示開關、Google 服務順序與歷史來源；所有變更即時儲存並同步至已開啟的新分頁。
- **匯入與備份個人紀事**：填寫 [個人紀事範本](templates/README.md) 後，前往「設定 → 資料管理 → 匯入個人歷史」選擇檔案並確認預覽。按「匯入並取代」會替換現有的全部個人紀事（不影響公共歷史）；更換裝置或移除擴充功能前，請先於同一畫面點選「匯出目前紀事備份」。
- **個人化設定備份與移轉**：在「設定 → 資料管理 → 個人化設定備份」按「匯出設定備份」，可將外觀、語言、日曆情境、天氣地點、顯示內容、紀事來源、Google 應用程式與捷徑存成 JSON（可勾選同時包含今日待辦與私人紀事）。換電腦或重新安裝後選擇該檔案，確認預覽再按「匯入並套用」即可還原。
- **公共資料更新**：在「設定 → 資料管理」可手動點選「立即更新」或開啟每日檢查（預設關閉）。首次更新會請求授權存取 `raw.githubusercontent.com`，下載檔案會通過大小、SHA-256 雜湊與格式驗證後才套用，失敗時保留原資料。

## 資料與隱私

本擴充功能採用本機優先（Local-first）設計，不設帳號、無廣告與行為追蹤；個人紀事、待辦、捷徑與偏好設定皆儲存在瀏覽器本機的 `chrome.storage.local`（目前無跨裝置雲端同步）。

擴充功能僅申請必要權限：

- `storage`：保存本機設定、待辦、捷徑、個人紀事與快取，並同步同瀏覽器內的擴充功能分頁。
- `search`：呼叫瀏覽器預設搜尋引擎執行搜尋。
- `favicon`：透過 Chrome 內建機制顯示網站捷徑圖示。
- `https://api.open-meteo.com/*`：查詢使用者所選地點的天氣預報與時區（使用行政區中心點或手動輸入座標，不存取裝置定位）。
- `https://air-quality-api.open-meteo.com/*`：在澄窗月曆用同一地點查詢即時紫外線指數與美國空氣品質指數（US AQI）。
- `https://raw.githubusercontent.com/*`（選用權限）：僅於手動更新或啟用每日檢查並經授權時，下載本專案公開 JSON 資料。

完整資料處理與連線說明請見[隱私權政策](https://today.stack-base.com/privacy.html)（或本專案 [privacy.html](privacy.html)）。

## 本機開發與測試

本專案使用 TypeScript、Vite、Tailwind CSS 與 Chrome Manifest V3，需要 **Node.js 22.16 以上版本**。

```sh
npm ci
npm run dev
```

常用開發與驗證指令：

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動本機開發伺服器並預覽 `newtab.html` |
| `npm run build` | 執行型別檢查並建置擴充功能至 `browser-extension/dist/`（建置前自動更新資料清單） |
| `npm test` | 執行 Vitest 單元測試（核心日曆、多語系、天氣） |
| `npm run test:e2e` | 執行 Playwright 端對端測試（請先執行 `npm run build`） |
| `npm run data:check-history` | 驗證公共與個人歷史 JSON 格式、摘要長度與日期完整性 |
| `npm run data:prepare-update` | 重新計算公共 JSON 與各主題語錄的雜湊，產生 `data/update-manifest.json` |
| `npm run data:localize` | 依中文資料產生 `data/en/` 與 `data/ja/` 在地化日曆資料（加 `-- --check` 僅檢查） |
| `npm run data:import -- --year 2027` | 匯入並驗證指定年度臺灣政府行政機關日曆資料（可搭配 `--csv`） |
| `npm run build:site` | 編譯官網（`index.html`、`privacy.html`）使用的靜態 CSS |

若要在瀏覽器實測擴充功能，請執行 `npm run build`，再到 `chrome://extensions` 以「載入未封裝項目」載入產生的 `browser-extension/dist/` 資料夾。

語錄請在 [`data/quotes/`](data/quotes/) 依主題編輯。新分頁內建資料與遠端更新皆直接讀取主題檔。整批語錄的版本位於 [`data/quotes/manifest.json`](data/quotes/manifest.json)。

### 專案架構概覽

- `src/`：擴充功能原始碼，包含日曆與農曆計算（`calendar/`）、公共資料載入與驗證（`data/`）、多語系（`i18n/`）、新分頁 UI（`newtab/`）、搜尋（`search/`）、捷徑（`shortcuts/`）與天氣（`weather/`）。
- `data/`：公共 JSON（年度日曆、節日、假期、國際節慶、歷史紀事與語錄）、英日文日曆資料，以及[常用網站清單](data/websites.yaml)。儲存 YAML 後，開發預覽會自動載入最新清單，擴充功能每次建置也會採用同一份資料。
- `public/`：打包進擴充功能的靜態圖片、背景、字型與網站／Google 服務圖示。
- `browser-extension/`：`dist/` 放測試用外掛，`release/` 放 GitHub Releases 安裝 ZIP，[Chrome 線上應用程式商店素材](browser-extension/store-assets/) 放在 `store-assets/`。
- `scripts/`：日曆匯入、歷史驗證、更新清單產生、多語系同步與範例檔產生腳本。
- `templates/`：個人紀事 CSV、XLSX、ODS 範本與[欄位說明](templates/README.md)。
- `docs/site/`、`index.html`、`privacy.html`：託管於 GitHub Pages 的介紹官網、隱私權政策頁與瀏覽器本機轉檔工具。
- `tests/`：Vitest 單元測試與 Playwright E2E／官網測試。

## 取得協助

- **常見問題**：參閱[官網常見問題（FAQ）](https://today.stack-base.com/#faq)與[個人紀事範本說明](templates/README.md)。
- **問題回報與功能建議**：歡迎在 [GitHub Issues](https://github.com/bruce-yang-422/Taiwan-Today/issues) 建立回報單，附上瀏覽器版本、擴充功能版本與重現步驟。
- **隱私相關聯繫**：如有隱私權或資料處理疑問，請寄信至 [yang20110103@gmail.com](mailto:yang20110103@gmail.com)（請勿於信件附上私人紀事備份或敏感資訊）。

## 維護者、貢獻與授權

本專案由 [Bruce Yang](https://github.com/bruce-yang-422) 開發與維護。歡迎透過 Issue 回報錯誤、協助勘誤歷史與節慶資料，或提交 Pull Request 參與改進；提交變更前請先執行 `npm test`、`npm run data:check-history` 與 `npm run build` 確認所有檢查通過。

本專案採用 [ISC License](LICENSE.md) 授權釋出。第三方資源依其各自授權條款使用，包含：

- **SheetJS Community Edition**：[Apache-2.0 License](vendor/sheetjs/LICENSE.sheetjs.txt)（本機試算表解析）。
- **Open-Meteo**：[CC BY 4.0](https://open-meteo.com/en/licence)（天氣預報資料）。
- **網站與 Google 服務圖示**：商標與圖像權利歸各原權利人所有，完整 SVG 與圖片版權及來源清單見 [COPYRIGHT.md](COPYRIGHT.md)（網頁版：[copyright.html](https://today.stack-base.com/copyright.html)）。
- **字型與典籍資料**：詳見 `public/fonts/anton/OFL.txt`、`docs/site/fonts/` 與 `licenses/cbeta/`。

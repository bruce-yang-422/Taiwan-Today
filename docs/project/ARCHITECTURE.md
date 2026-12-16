# 台灣今日曆 技術架構與維護指南（ARCHITECTURE.md）

> 對象：接手維護的工程師與未來的 AI Agent。
> 本文內容皆依據 1.3.0 版（`manifest.json` / `package.json`）時的原始碼與設定檔整理。尚未實作的項目統一收在[第 6 節](#6-尚未實作與未來規劃另行標註)，不和現況混寫。
> 若本文與程式碼不一致，以程式碼為準，並請順手更新本文。

---

## 目錄

1. [系統架構與設計思路](#1-系統架構與設計思路)
2. [核心資料流與模組職責](#2-核心資料流與模組職責)
3. [擴充與修改指南（How to Extend）](#3-擴充與修改指南how-to-extend)
4. [潛在雷區與維護約束](#4-潛在雷區與維護約束)
5. [建置、測試與發布](#5-建置測試與發布)
6. [尚未實作與未來規劃（另行標註）](#6-尚未實作與未來規劃另行標註)

---

## 1. 系統架構與設計思路

### 1.1 產品形態

本專案是 **Chrome Manifest V3 新分頁擴充功能**，另附一個 GitHub Pages 官網。兩者放在同一個 repo。

| 產出 | 入口 | 部署位置 |
| --- | --- | --- |
| 擴充功能 | `newtab.html`（覆寫新分頁）、`options.html`（設定頁，`open_in_tab`） | `browser-extension/dist` 打包成 zip，上架 Chrome Web Store／GitHub Releases |
| 官網 | 根目錄的 `index.html`、`copyright.html`、`privacy.html` 與 `docs/site/*` | GitHub Pages（`CNAME`、`.nojekyll`、`robots.txt`、`sitemap.xml`） |
| 公共資料 | `data/*.json` 與 `data/update-manifest.json` | 由擴充功能從 `raw.githubusercontent.com/.../main/data/` 線上更新 |

### 1.2 架構分層

```mermaid
flowchart TB
  subgraph UI["呈現層（src/newtab、src/options、*.css）"]
    NT[newtab.ts<br/>主畫面組裝]
    CON[concepts.ts<br/>樣式版面搬移]
    OPT[options.ts<br/>設定頁]
    WID[weather / todos / clock / googleApps / websiteCatalog / classicFloat ...]
  end
  subgraph DOMAIN["領域邏輯層"]
    CAL[src/calendar<br/>日期、農曆、節氣、節日、歷史]
    SHO[src/shortcuts<br/>捷徑、網站目錄、圖示]
    WEA[src/weather<br/>Open-Meteo 解析]
    SEA[src/search]
    I18N[src/i18n<br/>zh-TW 原文為鍵]
  end
  subgraph DATA["資料層"]
    PD[src/data/publicData.ts<br/>內建 + 線上更新的公共資料]
    UPD[src/data/updates.ts<br/>雜湊驗證下載]
    BAK[src/data/settingsBackup.ts]
    STO[src/shortcuts/storage.ts<br/>唯一儲存抽象]
  end
  subgraph EXT["外部"]
    CS[(chrome.storage.local<br/>或 localStorage)]
    OM[(Open-Meteo API)]
    GH[(raw.githubusercontent.com)]
    CR[(chrome.search / _favicon)]
  end
  UI --> DOMAIN --> DATA
  STO --> CS
  UPD --> GH
  WEA --> OM
  SEA --> CR
  SHO --> CR
```

各層的界線如下：

- **呈現層** 只負責 DOM 與事件，資料一律透過領域函式或 `storage.ts` 取得。
- **領域層** 是純函式為主的 TS 模組，例如 `dailyCalendar()`、`parseShortcuts()`、`parseWeather()`。這些函式大多能直接在 vitest 中測試。
- **資料層** 將「內建 JSON」與「線上更新 JSON」統一成 `PublicData`，並提供唯一的儲存抽象。

### 1.3 技術選型與原因

| 選型 | 依據（檔案） | 為什麼 |
| --- | --- | --- |
| **Vite 6 多頁建置** | `vite.config.ts` 的 `rollupOptions.input = { newtab, options }`，`base: './'` | MV3 擴充頁面是靜態 HTML，以相對路徑載入，不需要 SPA router。兩個入口分別打包。 |
| **TypeScript strict、`noEmit`** | `tsconfig.json`；`build` 會先跑 `tsc --noEmit` | 型別檢查和打包分開，打包交給 Vite／esbuild。 |
| **原生 DOM，不用框架** | `src/newtab/*.ts` 直接操作 `document` | 新分頁需要極快開啟，元件數量有限，不值得引入框架執行環境。代價是 DOM 結構和 CSS 選擇器高度耦合（見 [4.4](#44-dom-與-css-耦合樣式系統)）。 |
| **Tailwind 3** | `tailwind.config.ts`（擴充功能）、`tailwind.site.config.ts`（官網，`npm run build:site`） | 官網預先產生靜態 CSS（`docs/site/style.css`），不依賴線上 Tailwind 執行器。擴充功能大部分樣式則是手寫 CSS。 |
| **唯一執行期相依 `lunar-typescript`** | `package.json` 的 `dependencies` | 農曆、節氣、干支計算。其餘套件（`csv-parse`、`yaml` 等）都在 devDependencies，或在建置時轉成靜態資料。 |
| **SheetJS 以 vendor 隨附** | `vendor/sheetjs`、`src/calendar/spreadsheet.worker.ts` | `.xlsx` / `.ods` 解析放在 classic Worker（`?url` 加 `importScripts`），不阻塞主執行緒。授權檔由 Vite plugin 一併輸出。 |
| **`websites.yaml` 建置期轉成 JS** | `vite.config.ts` 的 `website-catalog` plugin | 網站目錄方便人工維護（YAML），執行期不帶 YAML parser。plugin 要求 `schemaVersion: 1`。 |
| **manifest 由 plugin 輸出** | `vite.config.ts` 的 `extension-manifest` plugin | 輸出 `manifest.json`、`_locales/*/messages.json`、`licenses/SheetJS.txt`、`licenses/COPYRIGHT.md` 到 dist。 |

### 1.4 關鍵設計取捨（Trade-offs）

1. **本機優先，無帳號、無後端**
   - 所有個人資料（捷徑、待辦、個人紀事、設定）只存在 `chrome.storage.local`。
   - 跨裝置搬移靠 1.2.2 新增的 JSON 匯出入（`src/data/settingsBackup.ts`），不使用 Chrome Sync。
   - 代價：使用者換電腦時要手動備份。
2. **公共資料採「內建 + 可驗證的線上更新」**
   - 內建版本隨擴充功能打包，離線也能完整運作。
   - 線上更新需要使用者授予 **optional** host permission（`raw.githubusercontent.com`），並且：
     - 清單（manifest）上限 32 KB；
     - 每個檔案 ≤ 2 MB，總計 ≤ 5 MB；
     - 逐檔比對 SHA-256 與 bytes；
     - `credentials: 'omit'`、`redirect: 'error'`、15 秒逾時。
   - 取捨：只更新「資料」，**永遠不更新程式碼**，符合 MV3 不得遠端載入程式的規範。
3. **國定假日資料只採用內建版本**
   - `BUNDLED_HOLIDAY_FILES = ['holidays.json', 'long-holidays.json']` 會在 `parseManifest` 與 `parseCache` 中被濾掉，避免線上資料竄改放假日。
   - 代價：假日資料更新要發新版擴充功能。
4. **i18n 以繁中原文為鍵**
   - 呼叫 `t("繁中原文", values)`，`src/i18n/en.json` 與 `ja.json` 以原文對應譯文。
   - 好處：原始碼可讀、zh-TW 不需要查表。代價：改動中文字串時，**en/ja 兩份的鍵也要同步改**，否則會退回顯示中文（`tests/i18n.test.ts` 會攔下）。
5. **樣式切換＝搬移 DOM＋`data-style` 範圍 CSS**
   - `newtab.html` 只有一份 DOM。
   - `concepts.ts` 依樣式把小工具搬進對應容器，CSS 以 `html[data-style=…]` 限定範圍。
   - 好處：不重複渲染，狀態（待辦輸入、焦點）不會遺失。代價：CSS 選擇器和搬移邏輯緊密耦合。
6. **天氣不使用瀏覽器定位權限**
   - 位置來自 `src/weather/taiwan-locations.json`（22 縣市、368 鄉鎮）或使用者手動輸入的座標。
   - `manifest.json` 沒有 `geolocation`。
7. **搜尋只用 `chrome.search.query`**
   - 尊重使用者在瀏覽器設定的預設搜尋引擎，不硬寫任何搜尋網址（`search` 權限）。
8. **自動網站圖示只走 Chrome `/_favicon/`**
   - 需要 `favicon` 權限，不向第三方 favicon 服務送出網址，以保護隱私。

---

## 2. 核心資料流與模組職責

### 2.1 新分頁啟動流程

```mermaid
sequenceDiagram
  participant H as newtab.html
  participant B as newtab/bootstrap.ts
  participant S as storage.ts
  participant I as i18n
  participant N as newtab.ts
  participant C as concepts.ts
  H->>B: 載入（html[data-loading]）
  B->>S: readStorage('language')
  B->>I: setLocale(resolveLocale(...)) / localizeDocument()
  B->>B: 監聽 language 變更 → location.reload()
  B->>N: await import('./newtab')（動態載入）
  N->>N: 模組頂層：initializeWeatherDisplay()、initializeClassicFloatingWidgets() 等
  N->>N: initialize()：先用預設值渲染，再讀 shortcuts / preferences
  N->>C: createConceptLayouts() → setStyle(preferences.style)
  N->>N: initializeTodos / PersonalHistorySync / PublicDataSync / CalendarContextSync
  B->>H: finally 移除 data-loading
```

重點：

- `bootstrap.ts` **必須先** `setLocale`，再動態 `import('./newtab')`。原因是 `googleServices.ts`、`concepts.ts` 等模組在**模組評估階段**就呼叫 `t()`；如果改成靜態 import，畫面會固定顯示 zh-TW。
- `initialize()` 採「先畫預設、再讀儲存」的策略：
  - 讀取失敗時保留預設捷徑；
  - `shortcutsReady = false` 時停用編輯，避免把預設值寫回去、蓋掉使用者資料。
- 日期重繪的觸發點：
  - `setInterval(renderCalendar, 30_000)`；
  - `visibilitychange`；
  - `focus`；
  - `calendarcontextchange` 自訂事件。

### 2.2 偏好設定與跨分頁同步

```mermaid
flowchart LR
  OPT[options.html<br/>options.ts] -- writeStorage('preferences') --> ST[(chrome.storage.local)]
  BAK[設定備份匯入] -- chrome.storage.local.set --> ST
  ST -- chrome.storage.onChanged --> NT1[新分頁 A]
  ST -- chrome.storage.onChanged --> NT2[新分頁 B]
  NT1 --> PP[parsePreferences 正規化] --> AP[applyPreferences]
  AP --> HTML["html: .dark / data-style / data-text-size /<br/>data-show-weather / data-show-second-hand"]
  AP --> C2[concepts.setStyle / setWeekStart / setQuoteCategory]
  AP --> W[weather.setVisible / classicFloat.sync]
```

- 每個需要同步的模組**各自**註冊 `chrome.storage.onChanged`（擴充功能環境），或 `window` 的 `storage` 事件（`vite dev` / `preview` 時的 localStorage 降級）。目前註冊這些監聽的檔案：
  - `newtab.ts`
  - `bootstrap.ts`
  - `todos.ts`
  - `weather.ts`
  - `calendarContext.ts`
  - `personalHistory.ts`
  - `dataUpdates.ts`
  - `classicFloat.ts`
- 共用狀態以 `navigator.locks` 避免多分頁同時寫入：

  | 鎖名稱 | 用途 |
  | --- | --- |
  | `taiwan-today-todos` | 待辦 |
  | `taiwan-today-public-data`（`ifAvailable`） | 公共資料自動更新 |
  | `taiwan-today-weather:<key>` | 天氣快取 |
  | `taiwan-today-air-quality:<key>` | 空品快取 |
  | `taiwan-today-shortcut-upgrade` | 一次性 ChatGPT 捷徑升級 |
  | `automaticShortcutIcons`、`automatic-icon:<origin>` | 自動圖示快取 |

### 2.3 公共資料更新流程

```mermaid
flowchart TD
  A[頁面可見／每小時] --> B{autoDataUpdate 開啟<br/>且距上次 ≥ 1 天?}
  B -- 否 --> Z[使用快取或內建資料]
  B -- 是 --> C[取得 navigator.locks<br/>taiwan-today-public-data]
  C --> D{有 optional host permission?}
  D -- 否 --> Z
  D -- 是 --> E[GET update-manifest.json<br/>≤32KB, 15s timeout]
  E --> F[parseManifest：檔名白名單 allowedFile、<br/>SHA-256 格式、單檔≤2MB、總計≤5MB；<br/>濾掉 BUNDLED_HOLIDAY_FILES]
  F --> G[逐檔下載並驗證 bytes + SHA-256]
  G --> H[parsePublicData 全量驗證]
  H --> I[寫入 publicDataCache]
  I --> J[applyPublicData → onPublicDataChange 通知<br/>renderCalendar / concepts.refreshData]
```

- `src/data/publicData.ts` 維護一份可變的 `current`；`getPublicData()` 是所有讀取端的唯一入口。
  - `history.ts` 的 `historyDatasets` 透過 **getter** 延遲讀取，資料替換後會自動取得新資料。
- `unwrapData()`（`src/data/document.ts`）接受 `{version, updatedAt, data}` 的版本化文件；語錄檔例外，是裸陣列。

### 2.4 天氣流程

1. `weatherLocation` 決定 `locationKey`。
2. 讀取 `weatherCache` / `airQualityCache`。
3. 用 `freshWeather()` 判斷快取是否過期（`WEATHER_INTERVAL = 10 分鐘`，並檢查日期與時區）。
4. 過期時取得 `taiwan-today-weather:<key>` 鎖，再呼叫 `fetchWeather()` / `fetchAirQuality()`（Open-Meteo）。
5. 寫回快取，所有分頁經 `onChanged` 一起更新。
6. 主題外觀（晴、雨、夜間等）由 `weatherThemes.css` 呈現。

### 2.5 檔案樹（略去 `node_modules`、`.git`、`browser-extension/dist`、`release`、`test-results`）

```text
.
├─ manifest.json            # MV3 定義：權限、CSP、host permissions（由 Vite plugin 複製到 dist）
├─ newtab.html / options.html  # 擴充功能兩個入口；文字為 zh-TW 原文，執行期由 localizeDocument() 翻譯
├─ index.html / copyright.html / privacy.html  # 官網頁面（與擴充功能無關的 GitHub Pages）
├─ vite.config.ts           # 多頁建置 + website-catalog / extension-manifest 兩個 plugin
├─ tsconfig.json, tailwind*.config.ts, postcss.config.js, playwright.config.ts
├─ _locales/{zh_TW,en,ja}/  # Chrome 商店名稱、描述（__MSG_extName__）
├─ data/                    # 公共資料（同時被打包與線上更新）
│  ├─ history-{taiwan,world,tech,entertainment}.json  # 歷史上的今天
│  ├─ history-personal.json # 個人紀事範本（內建，不在更新清單中）
│  ├─ quotes/manifest.json + quotes/*.json            # 每日一句，分類即檔名
│  ├─ festivals.json, holidays.json, long-holidays.json, calendar-YYYY.json
│  ├─ observances.json      # 紀念日標籤（i18n/observances.ts 直接 import）
│  ├─ en/, ja/              # data:localize 產生的日曆資料譯本（src 目前未 import）
│  ├─ websites.yaml         # 常用網站目錄（建置期轉 JS）
│  └─ update-manifest.json  # prebuild 自動產生：版本、SHA-256、bytes
├─ src/
│  ├─ newtab/
│  │  ├─ bootstrap.ts       # 語系初始化 → 動態載入 newtab.ts
│  │  ├─ newtab.ts          # 主畫面組裝：日期、捷徑、偏好套用、跨分頁同步
│  │  ├─ concepts.ts        # 樣式版面：搬移 widget、月曆、每日一句、frosted overview
│  │  ├─ preferences.ts     # Preferences 型別、預設值、parsePreferences 正規化
│  │  ├─ clock.ts, paperMonth.ts, todos.ts, weather.ts, airQuality.ts
│  │  ├─ classicFloat.ts    # 經典樣式可拖曳的天氣／待辦卡（classicWidgetPositions）
│  │  ├─ googleApps.ts / googleAppsConfig.ts / googleServices.ts  # Google 應用程式選單
│  │  ├─ websiteCatalog.ts / websiteIcon.ts  # 常用網站面板
│  │  ├─ dataUpdates.ts     # 公共資料自動更新排程（newtab）+ 設定 UI（options）
│  │  ├─ personalHistory.ts # 個人紀事同步（newtab）+ 匯入 UI（options）
│  │  ├─ calendarContext.ts # 日曆模式同步（newtab）+ 設定 UI（options）
│  │  ├─ historySources.ts, settingsTabs.ts, about.ts
│  │  └─ *.css              # 依樣式分檔：traditional / modern / concepts / frosted / linen ...
│  ├─ options/
│  │  ├─ bootstrap.ts, options.ts  # 設定頁：分頁導覽、顯示選項、呼叫各 initialize*Settings
│  │  └─ settingsBackup.ts  # 匯出／匯入 UI
│  ├─ calendar/
│  │  ├─ context.ts         # taiwan / travel / international 模式、時區、calendarcontextchange 事件
│  │  ├─ dailyCalendar.ts   # 組合某日的農曆、節氣、節日、假日、連假、歷史
│  │  ├─ lunar.ts, solarTerms.ts, gregorian.ts
│  │  ├─ history.ts         # historyDatasets 註冊表與來源設定正規化
│  │  ├─ personalHistory.ts, personalHistoryFile.ts  # 個人紀事解析（CSV / JSON / 試算表）
│  │  ├─ historyRows.js     # convertRows：與官網 docs/site/app.js 共用（純 JS）
│  │  └─ spreadsheet.ts / spreadsheet.worker.ts  # SheetJS Worker
│  ├─ data/
│  │  ├─ publicData.ts      # 內建資料、parsePublicData、current / applyPublicData
│  │  ├─ updates.ts         # 線上更新：manifest 解析、下載、雜湊驗證、快取格式
│  │  ├─ document.ts        # unwrapData
│  │  └─ settingsBackup.ts  # 備份格式、settingKeys / personalKeys、驗證
│  ├─ shortcuts/
│  │  ├─ storage.ts         # ★唯一儲存抽象：chrome.storage.local ↔ localStorage 降級
│  │  ├─ shortcuts.ts       # 預設捷徑、parseShortcuts、一次性升級
│  │  ├─ websiteCatalog.ts  # websiteKey 正規化（matchPaths / matchHosts）
│  │  ├─ automaticIcon.ts   # /_favicon/ 快取（7 天、失敗 1 天重試、上限 100 筆）
│  │  └─ importIcon.ts, iconContrast.ts
│  ├─ weather/weather.ts + taiwan-locations.json  # Open-Meteo URL、解析、快取新鮮度
│  ├─ search/search.ts      # normalizeUrl、chrome.search.query
│  └─ i18n/
│     ├─ index.ts           # t()、setLocale、localizeDocument、星期／月份名稱
│     ├─ en.json, ja.json   # 鍵＝zh-TW 原文
│     ├─ errors.ts + errorPatterns.json  # 驗證錯誤訊息（含參數）翻譯
│     ├─ calendar.ts        # localizedCalendar：只翻譯呈現，不改資料
│     └─ observances.ts
├─ public/                  # 原樣複製到 dist 根目錄：icons/、art/、fonts/
├─ vendor/sheetjs/          # 隨附的 SheetJS
├─ scripts/*.mjs            # 資料匯入、驗證、更新清單、在地化、範本、商店截圖
├─ templates/               # 個人紀事 CSV / XLSX / ODS 範本
├─ docs/
│  ├─ site/                 # 官網 JS / CSS / 翻譯 / 圖片
│  └─ project/              # 本文件（ARCHITECTURE.md）與產品規劃 taiwan_daily_chrome_newtab_plan.md
├─ tests/
│  ├─ core.test.ts, i18n.test.ts, weather.test.ts, settingsBackup.test.ts  # vitest
│  ├─ e2e/*.spec.ts         # Playwright（vite preview :4173，locale zh-TW）
│  └─ pages/                # 官網測試（python http.server :8087）
└─ V*.md, README*.md, COPYRIGHT.md
```

**模組相依的方向：** `newtab` / `options` → `calendar` / `shortcuts` / `weather` / `search` / `i18n` → `data` → `storage`。

有一個例外：`options.ts` 直接 import 多個 `src/newtab/*.ts` 的 `initialize*Settings`。這些檔案同時包含「新分頁端的同步」和「設定頁端的 UI」，修改時兩端都要測。

---

## 3. 擴充與修改指南（How to Extend）

### 3.1 新增一種樣式主題（以 1.3.0 的 `linen` 為範本）

| 步驟 | 檔案 | 說明 |
| --- | --- | --- |
| 1 | `src/newtab/preferences.ts` | 把 id 加入 `CalendarStyle` 型別與 `STYLES` 陣列，否則 `parsePreferences` 會把它正規化回預設樣式。 |
| 2 | `options.html` | 在樣式 `<select>` 加入 `<option value="id">中文名稱</option>`。 |
| 3 | `src/newtab/concepts.ts` | 在 `setStyle` 中決定 widget 要搬去哪裡。<br>• `workspace` / `frosted` 用月曆（`isMonthStyle`）。<br>• `reading` 用 masthead。<br>• `linen` 只是把 weather、todos 搬進 `.calendar-clock-group`。 |
| 4 | `src/newtab/<id>.css` + `newtab.ts` | 新增 CSS 並在 `newtab.ts` 頂端 `import`。所有規則都以 `html[data-style="<id>"]` 限定範圍，亮暗主題用 `html.dark[data-style="<id>"]`。 |
| 5 | `public/art/` | 圖片素材（相對 dist 根目錄，以 `url('/art/...')` 引用），並在 `COPYRIGHT.md` 登錄來源與檔案計數。 |
| 6 | `src/i18n/en.json`、`ja.json` | 樣式名稱與新文字的譯文。 |
| 7 | `tests/e2e/*.spec.ts` | 共 12 支 spec 有寫死的樣式陣列：contrast、desktop-layout、display、readability、i18n、search、history-expansion、clock-presentation、weather 等。用 `grep -rn "'frosted'" tests/e2e` 找出來，全部補上新樣式。 |
| 8 | 文件 | `README.md` / `README-en.md` 的樣式表與「N 種樣式」字樣、`docs/project/taiwan_daily_chrome_newtab_plan.md`、官網樣式區（`index.html`、`docs/site/images/<id>-{light,dark}.jpg`、`docs/site/home-translations.js`）。 |

### 3.2 新增一個偏好設定（布林開關或列舉）

1. `preferences.ts`：在 `Preferences` 介面、`defaultPreferences` 和 `parsePreferences` 中加入。parse 必須**寬鬆**，遇到未知值時退回預設值，舊版備份才能匯入。
2. `options.html` 加入控制項，並在 `options.ts` 的顯示選項邏輯中讀寫。
3. `newtab.ts` 的 `applyPreferences()` 套用設定。若 CSS 需要知道這個設定，用 `document.documentElement.dataset.xxx` 暴露給 CSS，參考 `showWeather`、`showSecondHand` 的做法。
4. 不需要改 `settingsBackup.ts`，因為整個 `preferences` 物件已在 `settingKeys` 內，由 `parsePreferences` 驗證。
5. 在 en/ja 補上 UI 文字譯文。

### 3.3 新增一個 storage key

- 一律透過 `readStorage` / `writeStorage`（`src/shortcuts/storage.ts`），**不要**直接呼叫 `chrome.storage` 或 `localStorage`。
- 撰寫 `parseXxx(value: unknown)` 驗證函式，因為讀到的資料可能來自舊版、其他分頁或備份匯入。
- 若多個分頁可能同時寫入，要用 `navigator.locks` 包住讀、改、寫。
- **判斷要不要納入備份：**
  - 屬於使用者的個人化設定 → 加入 `src/data/settingsBackup.ts` 的 `settingKeys`；屬於個人內容 → 加入 `personalKeys`。
  - 兩種情況都要在 validators 對應表中加入 parse 函式，並在 `src/options/settingsBackup.ts` 的標籤表加入中文名稱，再補上 i18n。
  - 快取和內部狀態（例如 `weatherCache`、`publicDataCache`、`automaticShortcutIcons`、`dataUpdateLastAttempt`、`chatgptShortcutAdded`）**刻意不納入**備份。
- 需要跨分頁即時反應時，在對應模組加入 `chrome.storage.onChanged`，並寫好 `storage` 事件的降級分支。

### 3.4 新增或修改介面文字（語系）

1. 在程式中寫 `t("繁中原文")`，或直接寫進 HTML（`localizeDocument()` 會處理文字節點，以及 `aria-label`、`title`、`placeholder`、`alt` 屬性）。
2. 在 `src/i18n/en.json` 與 `ja.json` 加入**完全相同的鍵**；參數 `{0}`、`{1}` 必須一致。
3. 拋出的驗證錯誤若含變動內容，在 `src/i18n/errorPatterns.json` 加入比對規則，並由 `errorMessage()` 顯示。
4. 修改既有中文字串時，en/ja 的**鍵**也要一起改名。
5. 執行 `npm test`：`tests/i18n.test.ts` 會檢查兩份目錄的鍵是否一致，以及 HTML 文字是否都已翻譯。
6. 商店名稱與描述在 `_locales/*/messages.json`。

**新增第四種語系**需要修改這些地方：

- `src/i18n/index.ts` 的 `Language`、`resolveLocale`、目錄載入；
- `bootstrap.ts` 的語系判斷；
- `settingsBackup.ts` 的語系列舉驗證；
- `options.html` 的選單；
- `_locales/`；
- 視需要執行 `scripts/localize-calendar-data.mjs`。

### 3.5 新增公共資料檔

1. 在 `data/` 放入 `{ "version": "x.y.z", "data": ... }` 格式的檔案。語錄是例外：分類加入 `data/quotes/manifest.json` 的 `categories`，檔案為裸陣列，`id` 不可重複。
2. `src/data/publicData.ts`：
   - import 並加入 `bundledFiles`；
   - 必要時加入 `requiredFiles`；
   - 在 `parsePublicData` 中驗證與轉換；
   - 擴充 `PublicData` 型別。
3. 確認 `allowedFile()` 接受新檔名，否則線上清單會被拒絕。
4. `scripts/prepare-data-update.mjs` 會把檔案納入 `update-manifest.json`。若檔名不符合它的掃描規則（`required` 陣列，或 `calendar-YYYY.json` 樣式），要加進 `required`。清單限制最多 40 個檔案、總計 5 MB。
5. 執行 `npm run data:prepare-update`（`build` 時也會自動執行），把資料與 `update-manifest.json` **一起** commit、push 到 `main`，已安裝的使用者才會取得更新。

### 3.6 新增歷史來源

- 在 `src/calendar/history.ts` 的 `historyDatasets` 中註冊。陣列順序就是顯示優先序。
- `kind: 'topic'` 的新來源預設停用；需要預設開啟時設 `defaultEnabled`。
- 資料檔依 3.5 的流程處理，`entries` 用 getter 指向 `getPublicData()`。
- 設定頁的來源開關由 `historySources.ts` 依註冊表自動產生。

### 3.7 新增常用網站或 Google 服務

- **常用網站：**
  - 修改 `data/websites.yaml`（`schemaVersion: 1`）；
  - `matchHosts` / `matchPaths` 決定 `websiteKey` 的比對；
  - 圖示用 `node scripts/prepare-website-icons.mjs` 下載到 `public/icons/websites/`，並更新 `public/icons/SOURCES.md` 與 `COPYRIGHT.md`。
- **Google 應用程式：**
  - 修改 `src/newtab/googleServices.ts`，圖示放在 `public/icons/google/`；
  - 預設清單與設定格式在 `googleAppsConfig.ts`。

### 3.8 新增需要連線的外部 API

以下三處要**同時**修改，否則請求會被 CSP 擋下：

1. `manifest.json` 的 `content_security_policy.extension_pages` → `connect-src`；
2. `host_permissions`，或 `optional_host_permissions` 並配合 `chrome.permissions.request`；
3. `privacy.html` 與 `docs/site/privacy-translations.js`，揭露新的連線對象。

另外，`newtab.spec.ts` 中有「打包版離線」測試會檢查對外請求，新 API 也要納入考量。

### 3.9 新增頁面

本專案目前只有 `newtab` 和 `options` 兩個擴充功能頁面。若要新增：

- 在 `vite.config.ts` 的 `rollupOptions.input` 加入入口；
- 若頁面需要翻譯，比照 `src/options/bootstrap.ts` 的模式：先設定語系，再動態載入主模組；
- 若頁面要從擴充功能直接開啟，用 `chrome.runtime.getURL()`，參考 `newtab.ts` 開啟設定頁的寫法。

---

## 4. 潛在雷區與維護約束

### 4.1 初始化順序

- 會在頂層呼叫 `t()` 的模組，**不可**被 `bootstrap.ts` 靜態 import，否則語系會錯。
- `language` 變更時，`bootstrap.ts` 會直接 `location.reload()`；其他設定則是即時套用。

### 4.2 儲存與狀態

- `storage.ts` 降級到 `localStorage` 時會存 **JSON 字串**；從 `chrome.storage` 讀到的則是原生物件。不要繞過抽象層直接讀 localStorage。
- `newtab.ts` 在 `localStorage` 模式下，`storage` 事件會觸發完整的 `initialize()`；擴充功能模式只做增量更新。兩條路徑都要測。
- `shortcutsReady` 防止讀取失敗時把預設值寫回去。新增任何可寫入的資料，都要比照這個「讀取成功才允許寫入」的原則。
- 匯入捷徑備份時，`src/options/settingsBackup.ts` 會一併寫入 `chatgptShortcutAdded: true`，避免一次性升級再次插入 ChatGPT 捷徑。
- 備份匯入採**全有或全無**：只要有一個 key 驗證失敗，整份備份都拒絕。匯出時則略過已損壞的值。

### 4.3 公共資料與雜湊

- `prebuild` 會**改寫** `data/update-manifest.json`，也可能正規化 `data/*.json`。建置後 `git status` 出現資料檔變更是正常的，要和資料一起 commit。
- `.gitattributes` 強制 `data/*.json` 使用 LF，`prepare-data-update.mjs` 計算雜湊前也會把 CRLF 轉成 LF。**不要**讓編輯器以 CRLF 存檔後繞過腳本手動改清單，否則線上雜湊驗證會失敗，使用者會停在舊資料。
- 假日檔（`holidays.json`、`long-holidays.json`）不會經由線上更新生效。修改後要發新版擴充功能。
- `about.ts` 直接 import `update-manifest.json`，用來顯示內建資料版本。

### 4.4 DOM 與 CSS 耦合（樣式系統）

- `concepts.ts` 在每個 widget 前插入註解錨點（`<!-- home: selector -->`），切回不需要搬移的樣式時，會把 widget 放回錨點。修改 `newtab.html` 結構時要保留這 6 個 widget 選擇器：
  - `.calendar-clock-group`
  - `#search-form`
  - `.shortcuts-section`
  - `.history-section`
  - `.todo-note`
  - `#paper-weather`
- 樣式 CSS 依賴這些 widget 被搬到哪個容器：
  - `.concept-shell` 以及其中的 sidebar / stage / rail / bottom；
  - `.workspace-top`；
  - `.reading-masthead`；
  - `.frosted-overview`。
  
  改 `setStyle` 時，要同時檢查對應的 CSS。
- `newtab.css` 的基礎規則（例如桌面版 `.calendar-clock-group` 的 grid、`.history-section` 的置中 `transform`）會作用在所有樣式上。新樣式常需要明確覆寫，`linen.css` 就是一例。
- `html` 上的狀態屬性：`.dark`、`data-style`、`data-text-size`、`data-show-weather`、`data-show-second-hand`、`data-calendar-mode`，以及啟動期間的 `data-loading`。CSS 和 e2e 測試都依賴這些名稱。

### 4.5 測試耦合

- `desktop-layout.spec.ts` 要求以下元素在 **1920×1200 到 1280×640** 之間每種樣式都完整出現在視窗內：日期、時鐘、搜尋、待辦摘要、捷徑、天氣；高度 ≥1080 時還包括歷史標題。調整版面時很容易踩到。
- `contrast.spec.ts` 逐一檢查樣式 × 亮暗的對比度。改顏色前先跑這支。
- `history-expansion.spec.ts` 迴圈結束後的步驟需要月曆樣式，所以樣式陣列的**順序**有意義：`workspace` / `frosted` 要放在後面。
- 以下 9 個 e2e 案例在乾淨的 HEAD 上就會失敗（使用舊版「新分頁內設定對話框」）。不要誤判為自己造成的：
  - `newtab.spec.ts` 的 8、49、94、115、190（×2）、212、336 行；
  - `website-catalog.spec.ts:13`。
- 目前工作區的天氣改動另外造成兩個失敗，尚待處理：
  - `newtab.spec.ts:387`：兩個 `role=status` 元素觸發 strict mode 衝突；
  - `newtab.spec.ts:401`：打包版離線測試偵測到 Open-Meteo 請求。
- **Windows：** 在 Git Bash 中以小寫 `d:` 路徑執行 vitest 會出現 `failed to find the current suite`。請改用 PowerShell，或以大寫 `D:\` 路徑執行。

### 4.6 版本號與文件的連動

發布新版時要一起修改：

| 位置 | 內容 |
| --- | --- |
| `manifest.json` | `version` |
| `package.json`、`package-lock.json` | `version` |
| `index.html` | JSON-LD `softwareVersion` |
| `README.md`、`README-en.md` | 版本連結 |
| `docs/project/taiwan_daily_chrome_newtab_plan.md` | 日期與版本 |
| `VX.Y.Z.md` | 新增發布說明 |
| `browser-extension/store-assets/` | 商店素材（`scripts/capture-store-assets.mjs`） |

素材或文件的連動：

- 新增或移除圖片素材時，`COPYRIGHT.md` 的檔案總數與分類計數要和 `copyright.html`、`docs/site/copyright-translations.js`（en / ja 的 `introHtml`、`h3`、`summaryRows`、`sectionCopy.art`）同步。資產明細列只寫在 `copyright.html`，翻譯檔不重複列出。
- 官網樣式區新增樣式時，要一起修改：`index.html`（文案、meta 描述、導覽列的樣式數量、新的 `<article>`）、`docs/site/home-translations.js`（en / ja 的名稱與說明陣列）、`docs/site/home-language.js` 的 `layouts` 陣列（順序要和 HTML 一致）、`docs/site/tailwind.css` 的 `[data-screenshot-link]` 裁切變數，再執行 `npm run build:site`；`COPYRIGHT.md` 第 4.1 節與 `copyright.html` 的截圖計數也要一起更新。
- 版權聲明目前沒有列出 `public/icons/weather/` 的 35 個天氣 SVG，以及商店素材中的 `store-icon-128x128.png`。

### 4.7 環境變數

- `src/` 與 `vite.config.ts` **沒有使用任何環境變數**（沒有 `import.meta.env` 的自訂變數，也沒有 `.env`）。
- 所有外部端點都寫死在原始碼中：
  - `DATA_URL`（`src/data/updates.ts`）；
  - Open-Meteo URL（`src/weather/weather.ts`）；
  - `manifest.json` 的 CSP。
- 換資料來源 repo 時，要同時修改 `DATA_URL`、`optional_host_permissions`、CSP，以及 `dataUpdates.ts` 中的 `chrome.permissions` origin 字串。

### 4.8 官網與擴充功能共用程式

- `src/calendar/historyRows.js` 是純 JS，同時被擴充功能和官網（`docs/site/app.js`）使用。修改時兩邊都要測：`tests/pages` 以及個人紀事相關的 e2e。
- 官網 CSS 由 `npm run build:site` 產生並 commit（`docs/site/style.css`）。改了 `docs/site/tailwind.css` 或官網 HTML 的 class 後，要重新產生。
- **官網字型是子集**：`docs/site/fonts/notosans{tc,sc,jp}.woff` 是 Google Fonts Noto Sans 2.004 可變字型的子集，只收錄製作當時頁面用到的字，repo 裡沒有產生子集的腳本。
  - 在官網新增中、日文字（例如新樣式名稱）時，子集裡缺的字會改用系統字型顯示，同一行字看起來字型不一致。2026-12-16 就發生過「澄窗」「素箋閒日」顯示成不同字型。
  - 補字方式：用 fontTools 以「舊檔字集 ∪ 頁面用字」重新產生子集。繁中用 `index.html`、`copyright.html`、`privacy.html` 的用字；簡中用 `docs/site/simplified.js` 的 `simplify()` 轉換後的用字；日文用 `docs/site/*-translations.js` 的用字。
  - `layout_features` 要沿用舊檔的清單（`ccmp liga locl vert vrt2 halt kern palt vhal vkrn vpal`）。全部保留的話，會帶進大量替代字形，檔案大約多 45%。

---

## 5. 建置、測試與發布

| 指令 | 作用 |
| --- | --- |
| `npm run dev` | Vite 開發伺服器，開啟 `/newtab.html`（storage 降級為 localStorage，沒有 `chrome.*`） |
| `npm run build` | `prebuild`（`data:prepare-update`）→ `tsc --noEmit` → `vite build`，輸出到 `browser-extension/dist` |
| `npm test` | vitest：core、i18n、weather、settingsBackup |
| `npm run test:e2e` | Playwright，針對 `vite preview`（:4173） |
| `npm run data:import -- --year YYYY [--csv <file>]` | 從假日 CSV 產生 `data/calendar-YYYY.json` |
| `npm run data:check-history` | 驗證歷史資料 |
| `npm run data:localize` / `data:check-locales` | 產生或檢查 `data/en`、`data/ja` 的日曆資料譯本 |
| `npm run build:site` / `dev:site` | 官網 Tailwind CSS |

**發布流程**（依過去版本的實際做法）：

1. 執行 `npm run build`。
2. 把 `browser-extension/dist` 的**內容**（檔案放在 zip 根目錄）壓縮成 `browser-extension/release/taiwan-daily-chrome-X.Y.Z.zip`。`release/` 已 gitignore。
3. 撰寫 `VX.Y.Z.md`，commit 後打 tag `vX.Y.Z`。
4. 建立 GitHub Release，並上傳到 Chrome Web Store。

**Commit 訊息慣例：** 中英雙語，例如 `feat: 新增… / Add …`。

---

## 6. 尚未實作與未來規劃（另行標註）

> ⚠️ 以下項目**都還沒有實作**，請勿當成既有功能使用。來源標在每項後面。

- **更多歷史主題包**
  - 來源：`src/calendar/history.ts` 的註解「Future topic packs use this same contract」「New optional topic packs are disabled unless explicitly enabled」。
  - 現有的 `HistoryDataset` 介面已預留 `kind: 'topic'` 與 `defaultEnabled`。
- **`docs/project/taiwan_daily_chrome_newtab_plan.md` 第 5 節「其他後續規劃」**（尚未實作，留待評估）：
  - Chrome Sync（跨裝置同步捷徑與設定）。目前以 JSON 備份替代；文件第 52 行也註明，若要加入同步，須另行設計權限與隱私政策。
  - 月相；日出／日落。
  - 台灣季節內容、當季食材；節氣文章。
  - 更多歷史主題與篩選方式；收藏日期；更多日曆模板。
  - Edge Extension 上架（程式碼相容，尚未上架）；Firefox 版本。
- **產品明確不做**（同一文件）：
  - 帳號、Cloud Backend；
  - 完整行程管理、Google Calendar 整合；
  - 新聞聚合、內建 AI 助理；
  - 宜忌、社群、廣告、複雜 Widget 系統。
  
  新功能提案若落在這些範圍，應先和產品擁有者確認。
- **跨平台：**
  - 目前不規劃 Android、Windows 桌面程式或跨平台共用核心；
  - 也不預先引入跨平台架構（plan 第 6 節）。

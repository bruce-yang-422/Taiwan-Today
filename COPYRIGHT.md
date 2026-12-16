# SVG 與圖片版權及來源聲明

最後更新：2026 年 12 月 16 日 · 維護者：Bruce Yang · 網頁版：[copyright.html](copyright.html)（[today.stack-base.com/copyright.html](https://today.stack-base.com/copyright.html)）

本專案程式碼依 [ISC License](LICENSE.md) 授權釋出，但**第三方品牌商標、Google 服務圖示與各網站 Favicon 之著作權及商標權均屬各原權利人所有，不適用本專案的 ISC 授權**。

本聲明完整盤點「台灣今日曆 Taiwan Today」使用的 **156 個 SVG 與圖片檔**（7 個 `.svg`、67 個 `.png`、44 個 `.ico`、22 個 `.webp`、16 個 `.jpg`）及 **12 處介面內嵌 SVG** 的用途、來源與權利歸屬。

## 1. 資產總覽

| 分類 | 數量 | 格式 | 權利與授權 |
| --- | ---: | --- | --- |
| 專案原創品牌與自製圖示 | 4 | 2 PNG、1 ICO、1 SVG | Copyright © 2026 Bruce Yang · ISC License |
| 專案背景與裝飾圖像 | 12 | 4 SVG、2 JPG、6 WebP | SVG 採 ISC License；點陣背景與標語圖歸專案與原創作者所有 |
| 官網截圖與商店宣傳素材 | 21 | 14 JPG、7 PNG | 截圖與排版歸 Bruce Yang；圖中第三方商標仍歸各權利人 |
| Google 服務官方圖示 | 41 | 2 SVG、24 PNG、15 WebP | 著作權與商標權屬 Google LLC（不適用 ISC 授權） |
| 預設捷徑與常用網站 Favicon | 78 | 34 PNG、43 ICO、1 WebP | 著作權與商標權屬各網站權利人（不適用 ISC 授權） |
| **合計** | **156** | **7 SVG、67 PNG、44 ICO、22 WebP、16 JPG** | 另含 12 處程式碼內嵌介面 SVG（ISC License） |

## 2. 專案原創品牌圖示與自製 SVG

以下 4 個圖示由本專案自行製作，依 [LICENSE.md](LICENSE.md)（ISC License）授權使用。

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| 擴充功能與官網主圖示 | `public/icons/taiwan-today.png` | PNG | Bruce Yang · ISC License |
| 新分頁與官網 Favicon | `public/icons/taiwan-today.ico` | ICO | Bruce Yang · ISC License |
| 128×128 日曆品牌圖示 | `public/icons/taiwan-today-calendar-128.png` | PNG | Bruce Yang · ISC License |
| 自製「已儲存」書籤圖示（非官方） | `public/icons/google/saved.svg` | SVG | Bruce Yang · ISC License |

## 3. 專案背景、裝飾圖像與介面內嵌 SVG

四個向量 `.svg` 檔與 12 處內嵌 SVG 皆由本專案撰寫，依 [LICENSE.md](LICENSE.md) 授權；四個點陣 `.webp` 主題背景圖、兩個 `.jpg` 亞麻底紋與兩個 `.webp` 書法標語圖隨擴充功能離線提供，權利歸專案與原創作者所有，未經授權請勿另作商業再散布。

### 3.1 背景與裝飾圖檔（12 個檔案）

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| 日常方格（亮色幾何細格背景） | `public/art/modern-light.svg` | SVG | 專案原創 · ISC License |
| 日常方格（暗色幾何細格背景） | `public/art/modern-dark.svg` | SVG | 專案原創 · ISC License |
| 月序手帖與時光讀本（潮汐線條裝飾） | `public/art/tide.svg` | SVG | 專案原創 · ISC License |
| 山景線條裝飾（保留素材） | `public/art/mountains.svg` | SVG | 專案原創 · ISC License |
| 留白日常（亮色晨光山景背景） | `public/art/classic-light.webp` | WebP | 專案隨附主題背景圖 |
| 留白日常（暗色月夜山景背景） | `public/art/classic-dark.webp` | WebP | 專案隨附主題背景圖 |
| 歲月紙曆（亮色晨光花卉背景） | `public/art/traditional-light.webp` | WebP | 專案隨附主題背景圖 |
| 歲月紙曆（暗色暖燈花卉背景） | `public/art/traditional-dark.webp` | WebP | 專案隨附主題背景圖 |
| 素箋閒日（亮色米白亞麻無縫平鋪細紋） | `public/art/linen-light-tile.jpg` | JPG | 專案隨附主題背景圖（萃取細紋、無縫處理） |
| 素箋閒日（暗色炭灰亞麻無縫平鋪細紋） | `public/art/linen-dark-tile.jpg` | JPG | 專案隨附主題背景圖（萃取細紋、無縫處理） |
| 素箋閒日（亮色書法直書標語與印章） | `public/art/linen-tagline-light.webp` | WebP | 以 Google Gemini 生成，專案隨附 |
| 素箋閒日（暗色書法直書標語與印章） | `public/art/linen-tagline-dark.webp` | WebP | 以 Google Gemini 生成，專案依亮色版改色 |

### 3.2 介面內嵌 SVG（12 處，非獨立檔案）

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| 新分頁介面圖示（10 處：九宮格、時鐘面盤、搜尋、關閉、外觀、定位、匯入） | `newtab.html` | 內嵌 SVG | 專案自撰 · ISC License |
| 常用網站入口四宮格圖示（1 處） | `src/newtab/websiteIcon.ts` | 內嵌 SVG | 專案自撰 · ISC License |
| 指針時鐘 60 格刻度線（1 處） | `src/newtab/clock.ts` | 內嵌 SVG | 專案自撰 · ISC License |

## 4. 官網實機截圖與 Chrome 商店素材

這 21 個檔案包含實機截圖及以 `scripts/capture-store-assets.mjs` 搭配專案背景與品牌圖示製作的商店宣傳圖。截圖與排版之著作權屬 Bruce Yang。畫面中出現之第三方網站名稱、標誌與 Favicon 權利仍分屬各該權利人。

### 4.1 官網七種樣式亮／暗截圖（14 個檔案）

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| 留白日常（亮色截圖／社群預覽圖） | `docs/site/images/classic-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 留白日常（暗色截圖） | `docs/site/images/classic-dark.jpg` | JPG | 實機截圖 · Bruce Yang |
| 日常方格（亮色截圖） | `docs/site/images/modern-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 日常方格（暗色截圖） | `docs/site/images/modern-dark.jpg` | JPG | 實機截圖 · Bruce Yang |
| 歲月紙曆（亮色截圖） | `docs/site/images/traditional-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 歲月紙曆（暗色截圖） | `docs/site/images/traditional-dark.jpg` | JPG | 實機截圖 · Bruce Yang |
| 月序手帖（亮色截圖） | `docs/site/images/workspace-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 月序手帖（暗色截圖） | `docs/site/images/workspace-dark.jpg` | JPG | 實機截圖 · Bruce Yang |
| 澄窗月曆（亮色截圖） | `docs/site/images/frosted-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 澄窗月曆（暗色截圖） | `docs/site/images/frosted-dark.jpg` | JPG | 實機截圖 · Bruce Yang |
| 時光讀本（亮色截圖） | `docs/site/images/reading-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 時光讀本（暗色截圖） | `docs/site/images/reading-dark.jpg` | JPG | 實機截圖 · Bruce Yang |
| 素箋閒日（亮色截圖） | `docs/site/images/linen-light.jpg` | JPG | 實機截圖 · Bruce Yang |
| 素箋閒日（暗色截圖） | `docs/site/images/linen-dark.jpg` | JPG | 實機截圖 · Bruce Yang |

### 4.2 Chrome 線上應用程式商店素材（7 個檔案）

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| 商店截圖 01：澄窗月曆（暗色 1280×800） | `browser-extension/store-assets/chrome-web-store/zh_TW/screenshot-01-frosted-dark-1280x800.png` | PNG | 商店截圖 · Bruce Yang |
| 商店截圖 02：留白日常（暗色 1280×800） | `browser-extension/store-assets/chrome-web-store/zh_TW/screenshot-02-classic-dark-1280x800.png` | PNG | 商店截圖 · Bruce Yang |
| 商店截圖 03：日常方格（亮色 1280×800） | `browser-extension/store-assets/chrome-web-store/zh_TW/screenshot-03-modern-light-1280x800.png` | PNG | 商店截圖 · Bruce Yang |
| 商店截圖 04：歲月紙曆（亮色 1280×800） | `browser-extension/store-assets/chrome-web-store/zh_TW/screenshot-04-traditional-light-1280x800.png` | PNG | 商店截圖 · Bruce Yang |
| 商店截圖 05：月序手帖（亮色 1280×800） | `browser-extension/store-assets/chrome-web-store/zh_TW/screenshot-05-workspace-light-1280x800.png` | PNG | 商店截圖 · Bruce Yang |
| 商店小型宣傳圖塊（440×280） | `browser-extension/store-assets/chrome-web-store/zh_TW/promo-small-440x280.png` | PNG | 商店宣傳圖 · Bruce Yang |
| 商店跑馬燈宣傳圖塊（1400×560） | `browser-extension/store-assets/chrome-web-store/zh_TW/promo-marquee-1400x560.png` | PNG | 商店宣傳圖 · Bruce Yang |

## 5. Google 服務官方圖示

以下 41 個圖示取自 Google 官方資源（核對日期：2026-09-21），隨擴充功能離線提供以識別 Google 應用程式選單與常用網站中之對應服務入口（原始清單見 [public/icons/google/SOURCES.md](public/icons/google/SOURCES.md)）。所有 Google 產品名稱、標誌與圖像之著作權及商標權均屬 **Google LLC** 所有，**不適用本專案的 ISC 授權**；本專案為獨立開源工具，非 Google 官方產品，亦未受其背書或贊助。

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| Gmail | `public/icons/google/gmail.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/3b/69/c8499c0b4d33a35b4cd4ca975e79/logo-gmail-2026-color-2x-web-64dp.webp) |
| 雲端硬碟 | `public/icons/google/drive.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/53/ed/91a2405a4aa28e40fc8c4d5d934d/logo-drive-2026-color-2x-web-64dp.webp) |
| Google 日曆 | `public/icons/google/calendar.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/66/89/f778a1de49ea98641f402886ce6a/logo-calendar-2026-color-2x-web-64dp.webp) |
| YouTube | `public/icons/google/youtube.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/58/3f/ac28ee8b450e9e21be9d1626708a/youtube.png) |
| 搜尋 | `public/icons/google/search.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/8c/03/bed62bd546c689c094b957a88217/logo-googleg-gradient-color-2x-web-96dp.webp) |
| 地圖 | `public/icons/google/maps.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/55/0e/c70d6751460a973c06968f0b64e0/logo-maps-2025-color-2x-web-96dp.webp) |
| Gemini | `public/icons/google/gemini.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/a4/97/92c1ec494d129f3fb8d7caa91584/gemini-update.png) |
| 翻譯 | `public/icons/google/translate.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/98/9d/0deda77e493ba72a8a1d0c7b7ead/translate.png) |
| 相片 | `public/icons/google/photos.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/a7/0a/1e0b030945d4a7464516e82fa508/logo-photos-2025-color-2x-web-64dp.webp) |
| Google 文件 | `public/icons/google/docs.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/3f/a8/73db6d7b4aedafe318b3a94d2dc9/logo-docs-2026-color-2x-web-64dp.webp) |
| Google 試算表 | `public/icons/google/sheets.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/14/7b/ad10ae6549cba0bbaf0c3545c1c0/logo-sheets-2026-color-2x-web-64dp.webp) |
| Google 簡報 | `public/icons/google/slides.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/db/fe/044692414d4f998eeea576273b55/logo-slides-2026-color-2x-web-64dp.webp) |
| Meet | `public/icons/google/meet.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/16/14/b7dcd9b94b55a02ae3034932200c/logo-meet-2026-color-2x-web-64dp.webp) |
| 新聞 | `public/icons/google/news.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/ec/ca/17131dff4c4fa87ba0491b991ae3/news.png) |
| Gemini Notebook（原檔保存） | `public/icons/google/notebook-logo.svg` | SVG | Google LLC · [官方資源](https://notebook.google.com/_/static/branding/v6/dark_mode/notebook-logo.svg)（原檔保留原配色） |
| Gemini Notebook（NotebookLM 圖示符號） | `public/icons/google/notebook-symbol.svg` | SVG | Google LLC · [官方資源](https://notebook.google.com/_/static/branding/v6/dark_mode/notebook-logo.svg)（取自官方原檔左側圖案） |
| Keep | `public/icons/google/keep.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/5a/76/ebdf2c2e4b99921cc019c2a1b0b8/logo-keep-2026-color-2x-web-64dp.webp) |
| Tasks | `public/icons/google/tasks.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/12/ec/17c08d8843a58337e32d8aa16e18/logo-tasks-2026-color-2x-web-64dp.webp) |
| Google 表單 | `public/icons/google/forms.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/e5/53/4eeb8e6545928b5d734fe94735af/logo-forms-2026-color-2x-web-64dp.webp) |
| 聯絡人 | `public/icons/google/contacts.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/ff/21/95f22bf94e35bea3ec097d3f4720/contacts.png) |
| Chat | `public/icons/google/chat.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/0a/bb/b58b03614562a211520a0cf81ca7/logo-chat-2026-color-2x-web-64dp.webp) |
| 帳戶 | `public/icons/google/account.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/images/branding/product/2x/avatar_circle_blue_64dp.png) |
| 密碼管理工具 | `public/icons/google/passwords.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/images/branding/product/2x/password_manager_64dp.png) |
| Google One | `public/icons/google/one.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/c5/85/163c5a584b3fb79490149a2ed3cf/one.png) |
| Google Play | `public/icons/google/play.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/28/fe/f27a2e8f401b92129b9b27764746/play.png) |
| 購物 | `public/icons/google/shopping.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/bd/4e/d08cdce543ebb1a27770f6131948/shopping.png) |
| 財經 | `public/icons/google/finance.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/a5/d1/188840bd4a5fa710f5d2545ec8e6/finance.png) |
| 旅遊 | `public/icons/google/travel.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/02/02/eb55d72c46b5bf2db860614b2887/travel.png) |
| Wallet | `public/icons/google/wallet.webp` | WebP | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/c3/63/2de981d947f7a7999de09c0bea06/logo-wallet-color-2x-web-64dp.webp) |
| Classroom | `public/icons/google/classroom.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/a8/90/117a98e54990abc49964768973f7/classroom.png) |
| Google Vids | `public/icons/google/vids.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/images/branding/product/2x/vids_64dp.png) |
| 地球 | `public/icons/google/earth.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/73/02/5a9bacb742c69d17bb3fb4797890/earth.png) |
| 藝文 | `public/icons/google/arts.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/cd/bf/3b2c73db48c0831c33a4c0f51ef4/arts-culture.png) |
| 圖書 | `public/icons/google/books.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/f1/2a/9808c40543f58a1d7eb81ccbae6a/playbooks.png) |
| Chrome 線上應用程式商店 | `public/icons/google/webstore.png` | PNG | Google LLC · [官方資源](https://ssl.gstatic.com/chrome/webstore/images/icon_96px.png) |
| Google 商家檔案 | `public/icons/google/business.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/49/06/e6b298d84423b883a499fc4aa0ce/business.png) |
| Google Ads | `public/icons/google/ads.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/22/d7/bdb4eb3344bab6ca3c6d9ac26fe8/ads.png) |
| Merchant Center | `public/icons/google/merchant.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/89/14/0b1aa0f0409a9c15ed3f9e157042/merchantcenter.png) |
| Google Analytics | `public/icons/google/analytics.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/83/aa/7d7f74e24e88b85490913bb76bd4/analytics.png) |
| 我的廣告中心 | `public/icons/google/myadcenter.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/images/branding/product/2x/my_ad_center_64dp.png) |
| Blogger | `public/icons/google/blogger.png` | PNG | Google LLC · [官方資源](https://www.gstatic.com/marketing-cms/assets/images/66/1b/c5e696a146b78cd88d8a60d55455/blogger.png) |

## 6. 預設捷徑與常用網站第三方 Favicon

以下 78 個圖示隨擴充功能離線提供，僅用於識別預設捷徑與常用網站選單所連結之網站。各網站名稱、商標與 Favicon 圖像之著作權及商標權均屬各該網站／公司權利人所有，**不適用本專案的 ISC 授權**，亦不代表任何合作、隸屬或背書關係。

### 6.1 內建預設捷徑圖示（3 個檔案）

取得日期：2026-09-21，來源紀錄見 [public/icons/SOURCES.md](public/icons/SOURCES.md)。

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| YouTube（Google LLC） | `public/icons/youtube.png` | PNG | [來源連結](https://www.youtube.com/s/desktop/12d6b690/img/favicon_32x32.png) |
| PChome 24h（網路家庭國際資訊） | `public/icons/pchome.ico` | ICO | [來源連結](https://24h.pchome.com.tw/favicon.ico) |
| GitHub（GitHub, Inc.） | `public/icons/github.ico` | ICO | [來源連結](https://github.com/favicon.ico) |

### 6.2 常用網站目錄圖示（75 個檔案）

自 2026-10-14 起陸續從官方網站或透過 DuckDuckGo 圖示服務預先下載（維護腳本為 `scripts/prepare-website-icons.mjs`，來源紀錄見 [public/icons/websites/SOURCES.md](public/icons/websites/SOURCES.md)）。其中 `outlook.ico` 由「Outlook 郵件」與「Outlook 行事曆」共用；其餘常用網站項目（Google、YouTube、PChome 24h、Gemini、NotebookLM、Gmail、Google 雲端硬碟、Google 文件、GitHub、Google 地圖）共用第 5 節或第 6.1 節之既有圖示。

| 項目 | 檔案 | 格式 | 權利／來源 |
| --- | --- | --- | --- |
| Google Apps Script | `public/icons/websites/apps-script.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/script.google.com.ico) |
| Asana | `public/icons/websites/asana.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/asana.com.ico) |
| BBC 中文 | `public/icons/websites/bbc.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.bbc.com.ico) |
| Bing | `public/icons/websites/bing.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.bing.com.ico) |
| Booking.com | `public/icons/websites/booking.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.booking.com.ico) |
| 博客來 | `public/icons/websites/books.ico` | ICO | [來源連結](https://im1.book.com.tw/favicon.ico) |
| Box | `public/icons/websites/box.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/app.box.com.ico) |
| Canva | `public/icons/websites/canva.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.canva.com.ico) |
| ChatGPT | `public/icons/websites/chatgpt.webp` | WebP | [來源連結](https://icons.duckduckgo.com/ip3/chatgpt.com.ico) |
| Claude | `public/icons/websites/claude.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/claude.ai.ico) |
| Cloudflare | `public/icons/websites/cloudflare.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.cloudflare.com.ico) |
| 中央社 | `public/icons/websites/cna.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.cna.com.tw.ico) |
| 鉅亨網 Anue | `public/icons/websites/cnyes.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.cnyes.com.ico) |
| Microsoft Copilot | `public/icons/websites/copilot.ico` | ICO | [來源連結](https://copilot.microsoft.com/favicon.ico) |
| Coursera | `public/icons/websites/coursera.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.coursera.org.ico) |
| 中央氣象署 | `public/icons/websites/cwa.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.cwa.gov.tw.ico) |
| Dcard | `public/icons/websites/dcard.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.dcard.tw.ico) |
| Microsoft Designer | `public/icons/websites/designer.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/designer.microsoft.com.ico) |
| Discord | `public/icons/websites/discord.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/discord.com.ico) |
| Disney+ | `public/icons/websites/disney.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.disneyplus.com.ico) |
| Dropbox | `public/icons/websites/dropbox.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.dropbox.com.ico) |
| DuckDuckGo | `public/icons/websites/duckduckgo.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/duckduckgo.com.ico) |
| Facebook | `public/icons/websites/facebook.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.facebook.com.ico) |
| Figma | `public/icons/websites/figma.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.figma.com.ico) |
| 經濟部商業發展署署徽 | `public/icons/websites/findbiz.png` | PNG | [維基百科署徽圖檔](https://zh.wikipedia.org/wiki/File:ROC_Administration_of_Commerce_Seal.svg) |
| Microsoft Forms | `public/icons/websites/forms.ico` | ICO | [來源連結](https://forms.cloud.microsoft/cdn/images/favicon.ico) |
| Grammarly | `public/icons/websites/grammarly.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/app.grammarly.com.ico) |
| iLovePDF | `public/icons/websites/ilovepdf.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.ilovepdf.com.ico) |
| Instagram | `public/icons/websites/instagram.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.instagram.com.ico) |
| Investing.com | `public/icons/websites/investing.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.investing.com.ico) |
| KKBOX | `public/icons/websites/kkbox.ico` | ICO | [來源連結](https://www.kkbox.com/favicon.ico) |
| Klook | `public/icons/websites/klook.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.klook.com.ico) |
| 自由時報 | `public/icons/websites/ltn.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.ltn.com.tw.ico) |
| Medium | `public/icons/websites/medium.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/medium.com.ico) |
| Meta AI | `public/icons/websites/meta-ai.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.meta.ai.ico) |
| Miro | `public/icons/websites/miro.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/miro.com.ico) |
| momo 購物網 | `public/icons/websites/momo.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.momoshop.com.tw.ico) |
| 公開資訊觀測站 MOPS | `public/icons/websites/mops.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.twse.com.tw.ico) |
| Napkin AI | `public/icons/websites/napkin.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/app.napkin.ai.ico) |
| Netflix | `public/icons/websites/netflix.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.netflix.com.ico) |
| Notion | `public/icons/websites/notion.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.notion.so.ico) |
| OneDrive | `public/icons/websites/onedrive.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/onedrive.live.com.ico) |
| Outlook 郵件、Outlook 行事曆 | `public/icons/websites/outlook.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/outlook.live.com.ico) |
| Perplexity | `public/icons/websites/perplexity.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.perplexity.ai.ico) |
| Pexels | `public/icons/websites/pexels.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.pexels.com.ico) |
| PiliApp 特殊符號、PiliApp Emoji 大全 | `public/icons/websites/piliapp.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/tw.piliapp.com.ico) |
| 中華郵政（郵件追蹤、郵遞區號查詢） | `public/icons/websites/post-tracking.ico` | ICO | [來源連結](https://www.post.gov.tw/favicon.ico) |
| 公視新聞網 | `public/icons/websites/pts.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/news.pts.org.tw.ico) |
| 樂天市場 | `public/icons/websites/rakuten.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.rakuten.com.tw.ico) |
| Reddit | `public/icons/websites/reddit.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.reddit.com.ico) |
| Reuters | `public/icons/websites/reuters.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.reuters.com.ico) |
| 露天市集 | `public/icons/websites/ruten.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.ruten.com.tw.ico) |
| 蝦皮購物 | `public/icons/websites/shopee.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/shopee.tw.ico) |
| Spotify | `public/icons/websites/spotify.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/open.spotify.com.ico) |
| 黑貓宅急便 | `public/icons/websites/t-cat.ico` | ICO | [來源連結](https://www.t-cat.com.tw/images/favicon.ico) |
| 台灣期貨交易所 TAIFEX | `public/icons/websites/taifex.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.taifex.com.tw.ico) |
| TDX 運輸資料流通服務平臺 | `public/icons/websites/tdx.png` | PNG | [官方 GitHub 頭像](https://avatars.githubusercontent.com/u/44422898?v=4&s=128) |
| Microsoft Teams | `public/icons/websites/teams.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/teams.live.com.ico) |
| Threads | `public/icons/websites/threads.ico` | ICO | [來源連結](https://www.threads.com/favicon.ico) |
| 台灣高鐵 | `public/icons/websites/thsrc.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.thsrc.com.tw.ico) |
| Microsoft To Do | `public/icons/websites/to-do.png` | PNG | [來源連結](https://res-1.cdn.office.net/todo/4872017_2.135.2/icons/todo-192.png) |
| 櫃檯買賣中心 TPEx | `public/icons/websites/tpex.png` | PNG | [來源連結](https://www.tpex.org.tw/rsrc/asset/images/favicon.png) |
| 台鐵 | `public/icons/websites/tra.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.railway.gov.tw.ico) |
| TradingView | `public/icons/websites/tradingview.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.tradingview.com.ico) |
| Trello | `public/icons/websites/trello.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/trello.com.ico) |
| TVBS 新聞網 | `public/icons/websites/tvbs.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/news.tvbs.com.tw.ico) |
| Twitch | `public/icons/websites/twitch.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/www.twitch.tv.ico) |
| 臺灣證券交易所 TWSE | `public/icons/websites/twse.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/www.twse.com.tw.ico) |
| 聯合新聞網 | `public/icons/websites/udn.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/udn.com.ico) |
| Unsplash | `public/icons/websites/unsplash.ico` | ICO | [來源連結](https://unsplash.com/favicon.ico) |
| WeTransfer | `public/icons/websites/wetransfer.ico` | ICO | [來源連結](https://wetransfer.com/favicon.ico) |
| 維基百科 | `public/icons/websites/wikipedia.ico` | ICO | [來源連結](https://icons.duckduckgo.com/ip3/zh.wikipedia.org.ico) |
| X | `public/icons/websites/x.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/x.com.ico) |
| Yahoo 奇摩股市 | `public/icons/websites/yahoo-stock.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/tw.stock.yahoo.com.ico) |
| Yahoo 奇摩 | `public/icons/websites/yahoo.png` | PNG | [來源連結](https://icons.duckduckgo.com/ip3/tw.yahoo.com.ico) |

## 7. 權利通知與聯絡方式

本專案為免費、無廣告之非商業開源工具，所有第三方圖示僅作為對應網站或服務連結之識別用途。若您為上述任一圖像或商標之權利人，對使用方式有疑慮或希望撤除／更換特定檔案，請透過以下管道聯繫維護者，收到通知後將儘速處理：

- **GitHub Issues**：[bruce-yang-422/Taiwan-Today/issues](https://github.com/bruce-yang-422/Taiwan-Today/issues)
- **維護者電子郵件**：[yang20110103@gmail.com](mailto:yang20110103@gmail.com)（Bruce Yang）

其他非圖像類第三方授權（例如 SheetJS Community Edition 的 Apache-2.0 授權、Open-Meteo 天氣資料的 CC BY 4.0 授權、OFL 字型與 CBETA 典籍標頭）請參閱 [README.md](README.md)、[vendor/sheetjs/LICENSE.sheetjs.txt](vendor/sheetjs/LICENSE.sheetjs.txt) 與 `licenses/` 目錄。

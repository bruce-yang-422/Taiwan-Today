# Taiwan Today

[繁體中文](README.md) · **English**

**Taiwan Today** is a Manifest V3 extension for Google Chrome and Microsoft Edge that brings Taiwan’s traditional tear-off calendar to your new tab. See Gregorian and lunar dates, the 24 solar terms, Taiwan’s holidays, international observances, and On This Day events alongside a clock, weather, a to-do list, web search, and website shortcuts.

[Website](https://today.stack-base.com/) · [Chrome Web Store](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) · [Latest release](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) · [Privacy policy](https://today.stack-base.com/privacy.html)

[v1.2.2 release notes (Traditional Chinese)](V1.2.2.md)

## Why use Taiwan Today?

Taiwan Today shows what makes today significant, with search and website shortcuts still within easy reach.

- **See what’s happening today** with Gregorian and lunar dates, Republic of China (ROC) year numbering, solar-term countdowns, Taiwan’s public holidays and long weekends, international observances, and important election dates.
- **Use it offline** with the built-in calendar and data. Taiwan Today requires no account, displays no ads, and does not track your activity. Your settings and personal events stay on your device.
- **Remember personal and family milestones** by adding birthdays, graduations, or trips to On This Day. Your events appear on the same date each year alongside built-in history.

## Features

### Taiwan calendar and international observances

- View Gregorian dates, ROC years, lunar dates (including heavenly stems, earthly branches, and leap months), weekdays, traditional festivals, and progress and countdowns for the 24 solar terms.
- Browse Taiwan’s official government office holidays and long weekends for 2026 and 2027.
- See international observances and Taiwan’s elections and referendums. Country-specific entries show the country name. See [observances.json](data/observances.json) for the full list.

### Seven layouts and reading options

All seven layouts adapt to different screen sizes and offer **System**, **Light**, and **Dark** themes and **Standard** and **Large** text sizes.

| Layout | Features |
| --- | --- |
| **Quiet Day** | A centered date and clock with plenty of open space and mountain scenery by daylight or moonlight. |
| **Daily Grid** | A fine grid and rounded cards organize the date, clock, tasks, quotes, and events. |
| **Paper Calendar** | Paper tones, vermilion borders, and serif type recall a traditional tear-off calendar. Includes weather for today and tomorrow. |
| **Monthly Journal** | Browse Gregorian and lunar dates month by month. Select a date to see its calendar details and historical events. |
| **Frosted Calendar** | A translucent menu bar, a date widget sidebar, and a frosted Dock. The weather panel puts current conditions above UV, air quality, and tomorrow’s forecast. The panel moves below the month on narrow screens. |
| **Daily Reader** | A date sidebar leaves room to focus on the daily quote and the historical timeline. |
| **Linen Days** | A wabi-sabi layout with linen and sandstone textures and generous open space. The solar term and lunar date frame the day in vertical script, and the tagline hangs in the margin with a seal. Weather becomes a single ruled line and the clock a single ensō stroke. |

### Clock, time zones, and weather

- **Analog and digital clocks** are available, and you can show or hide the analog clock’s second hand. Double-click the clock, or focus it and press `Enter` or `Space`, to enter full-screen presentation mode. Press `Esc` to exit.
- **Three calendar modes** cover different stays. **In Taiwan** shows the Taiwan calendar. **Short trip** keeps it and lets you choose Taiwan time or the time at your weather location. **Living abroad** shows the local Gregorian date and clock using your device’s time zone or one you select.
- **Today’s weather and tomorrow’s forecast** are tailored to all seven layouts and can be toggled on or off in **Settings → Content** with automatic layout reflow. See current conditions and temperature, tomorrow’s high and low, and the chance of rain, while **Frosted Calendar** also adds a 24-hour temperature trend, UV index, and US AQI. The extension checks for updates every 10 minutes. Choose from 368 districts and townships across Taiwan’s 22 counties and cities, or enter coordinates for any location. The extension uses the location you choose, so it does not need browser location permission.

### On This Day and daily quotes

- **Public history** includes 129 events from Taiwan and 64 from around the world. You can also enable Technology (51 events) and Entertainment (28 events), which are off by default. Choose which sources appear and in what order. Three events appear initially. Select **Show more** to see the rest.
- **Personal and family events** can be imported directly on your device from `CSV`, `XLSX`, `ODS`, or `JSON`. Imports are limited to 5 MB per file and 10,000 events per worksheet. Export a backup anytime. See the [templates and field guide](templates/README.md) or use the [browser-based converter](https://today.stack-base.com/#templates).
- **Daily quotes** rotate by date across eight categories. Choose from **Daily reminders**, **Buddhist wisdom**, **Dark humor**, **Confucian classics**, **Famous quotes**, **Literature**, **Bible**, and **Film & TV**.

### Search, shortcuts, and everyday tools

- **Today’s tasks** lets you add, complete, and delete tasks and track your progress. Tasks save automatically on your device and carry over to the next day.
- **Default search engine integration** uses the Chrome Search API for the search bar and **Learn more** links on events. Both use the browser’s current default search engine and leave your search settings intact.
- **Website shortcuts and Google quick links** include 88 popular sites across nine categories and a menu of 41 Google apps in the upper-right corner. Drag website shortcuts or use `Alt + Left/Right` to reorder them. The extension caches icons automatically, and you can upload custom PNG or ICO icons. Choose which Google apps appear and in what order. The first three enabled apps become quick links.
- **Interface languages** include Traditional Chinese, English, and Japanese. Follow your browser’s language preference or choose a language in Settings.

## Getting started

### Installation

1. **Install from the store (recommended).** Add Taiwan Today from the [Chrome Web Store](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) in Google Chrome or Microsoft Edge, then open a new tab.
2. **Install the release package manually.** Download and extract `taiwan-daily-chrome-*.zip` from the [latest public GitHub release](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest). Open `chrome://extensions` in Chrome or `edge://extensions` in Edge. Turn on **Developer mode** in the upper-right corner, select **Load unpacked**, and choose the folder that contains `manifest.json`.

### Using Taiwan Today

- **Customize the new tab** by opening **Settings** in the upper-right corner. Use **Appearance**, **Content**, **Google apps**, **Data**, and **About** on the dedicated settings page (`options.html`) to access layout, theme, language, calendar mode, weather location, widget visibility, Google app order, and history source settings. Changes save immediately and sync to open new tabs.
- **Import and back up personal events.** Fill out a [personal events template](templates/README.md), then choose the file under **Settings → Data → Import personal events** and review the preview. **Import & replace** replaces your entire personal event list. Public history is stored separately. Use **Export events backup** on the same page before switching devices or removing the extension.
- **Back up and move your personalization.** Under **Settings → Data → Personalization backup**, select **Export settings backup** to save appearance, language, calendar context, weather location, displayed content, event sources, Google apps and shortcuts as JSON. You can also include today’s to-dos and personal events. On a new computer or after reinstalling, choose the file, review the preview, and select **Import & apply**.
- **Update public data** through **Settings → Data**. Select **Update now** or turn on **Check daily when opening a new tab**, which is off by default. The first update prompts for access to `raw.githubusercontent.com`. The extension checks each download’s size, SHA-256 hash, and format before applying it. If an update fails, it keeps your existing data.

## Data and privacy

Taiwan Today uses a local-first design with no accounts, advertising, or activity tracking. The browser keeps personal events, tasks, shortcuts, and preferences on the current device in `chrome.storage.local`.

The extension uses these permissions.

- `storage` saves settings, tasks, shortcuts, personal events, and cached data. It syncs changes between extension pages in the same browser.
- `search` sends searches to the browser’s default search engine.
- `favicon` uses Chrome’s built-in favicon feature to display shortcut icons.
- `https://api.open-meteo.com/*` retrieves forecasts and time zone information for the location you choose, using district-center coordinates or coordinates you enter.
- `https://air-quality-api.open-meteo.com/*` uses the same location to show current UV and US AQI in Frosted Calendar.
- `https://raw.githubusercontent.com/*` is optional. With your permission, the extension downloads the project’s public JSON data when you update manually or enable the daily check.

For details on data handling and network connections, see the [privacy policy](https://today.stack-base.com/privacy.html) or its [source file](privacy.html).

## Local development and testing

The project uses TypeScript, Vite, Tailwind CSS, and Chrome Manifest V3. You’ll need **Node.js 22.16 or later**.

```sh
npm ci
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server and preview `newtab.html`. |
| `npm run build` | Refresh the data manifest, check TypeScript, and build the extension into `browser-extension/dist/`. |
| `npm test` | Run Vitest unit tests for the calendar, localization, and weather. |
| `npm run test:e2e` | Run Playwright end-to-end tests after running `npm run build`. |
| `npm run data:check-history` | Validate the public and personal history JSON, including summary length and dates. |
| `npm run data:prepare-update` | Hash the public JSON files, including each quote category, and generate `data/update-manifest.json`. |
| `npm run data:localize` | Generate localized English and Japanese calendar data in `data/en/` and `data/ja/` from the Chinese source data. Add `-- --check` to validate existing translations. |
| `npm run data:import -- --year 2027` | Import and validate Taiwan’s official government office calendar for the specified year. Use `--csv` to supply a CSV file. |
| `npm run build:site` | Compile static CSS for the website, including `index.html` and `privacy.html`. |

To test the extension in Chrome, run `npm run build`, open `chrome://extensions`, choose **Load unpacked**, and select the generated `browser-extension/dist/` folder.

Edit quotes by category in [`data/quotes/`](data/quotes/). Both the bundled new tab and remote updates use these files directly. The quote collection version is set in [`data/quotes/manifest.json`](data/quotes/manifest.json).

### Project structure

- `src/` contains extension source code for calendar calculations (`calendar/`), public data loading and validation (`data/`), localization (`i18n/`), the new tab interface (`newtab/`), search (`search/`), shortcuts (`shortcuts/`), and weather (`weather/`).
- `data/` contains public JSON for calendars, festivals, holidays, observances, historical events, and quotes, along with localized calendar data and the [popular websites catalog](data/websites.yaml). Saving the YAML updates the development preview automatically. Each extension build uses the same catalog.
- `public/` contains bundled images, backgrounds, fonts, and icons for websites and Google services.
- `browser-extension/` holds the unpacked extension in `dist/`, GitHub Releases ZIP packages in `release/`, and [Chrome Web Store assets](browser-extension/store-assets/) in `store-assets/`.
- `scripts/` contains scripts for calendar imports, history validation, update manifests, localization, and sample files.
- `templates/` contains CSV, XLSX, and ODS personal event templates and a [field guide](templates/README.md).
- `docs/site/`, `index.html`, and `privacy.html` contain the project website, privacy policy, and browser-based converter, hosted on GitHub Pages.
- `tests/` contains Vitest unit tests and Playwright end-to-end and website tests.

## Getting help

- **Common questions.** See the [website FAQ](https://today.stack-base.com/#faq) and [personal events template guide](templates/README.md).
- **Bug reports and feature requests.** Open an issue on [GitHub Issues](https://github.com/bruce-yang-422/Taiwan-Today/issues). For a bug report, include your browser version, extension version, and steps to reproduce it.
- **Privacy questions.** Email [yang20110103@gmail.com](mailto:yang20110103@gmail.com) with questions about privacy or data handling. Please omit private event backups and sensitive information.

## Maintainer, contributing, and license

[Bruce Yang](https://github.com/bruce-yang-422) develops and maintains Taiwan Today. You can report bugs or suggest corrections to historical events and observances through GitHub Issues, or submit improvements in a pull request. Before submitting changes, run `npm test`, `npm run data:check-history`, and `npm run build`.

Taiwan Today is released under the [ISC License](LICENSE.md). Third-party resources are subject to their respective licenses and rights.

- **SheetJS Community Edition** handles local spreadsheet parsing and is distributed under the [Apache 2.0 License](vendor/sheetjs/LICENSE.sheetjs.txt).
- **Open-Meteo** supplies weather forecasts under [CC BY 4.0](https://open-meteo.com/en/licence).
- **Website and Google service icons** belong to their respective rights holders. See [COPYRIGHT.md](COPYRIGHT.md) or the [online copyright and attributions page](https://today.stack-base.com/copyright.html) for the full list of SVG and image sources.
- **Fonts and classical texts** have license and attribution details in `public/fonts/anton/OFL.txt`, `docs/site/fonts/`, and `licenses/cbeta/`.

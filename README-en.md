<p align="center">
  <img src="public/icons/taiwan-today.png" alt="Taiwan Today logo" width="120" height="120">
</p>

<h1 align="center">Taiwan Today</h1>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp"><img src="https://img.shields.io/chrome-web-store/v/adgohcafbfdmkkllmphehaeainhbeigp?label=Chrome%20Web%20Store" alt="Chrome Web Store version"></a>
  <a href="https://github.com/bruce-yang-422/Taiwan-Today/releases/latest"><img src="https://img.shields.io/github/v/release/bruce-yang-422/Taiwan-Today" alt="Latest GitHub release"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-4285F4" alt="Manifest V3">
  <img src="https://img.shields.io/badge/TypeScript-Vite-3178C6" alt="TypeScript and Vite">
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/License-ISC-green" alt="ISC License"></a>
</p>

<p align="center">
  <a href="README.md">繁體中文</a> · <strong>English</strong>
</p>

**Taiwan Today** is a Manifest V3 new tab extension for Google Chrome and Microsoft Edge. It brings Taiwan's traditional tear-off calendar into your browser. Every new tab shows the Gregorian and lunar dates, the 24 solar terms, Taiwan's public holidays, international observances, and historical events from this day, with a clock, weather, a to-do list, web search, and website shortcuts alongside.

[Website](https://today.stack-base.com/) · [Chrome Web Store](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp) · [Latest release](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) · [Privacy policy](https://today.stack-base.com/privacy.html) · [v1.3.0 release notes (Traditional Chinese)](V1.3.0.md)

## Why Taiwan Today?

A calendar tells you the date, and a planner tells you what to do. **Taiwan Today tells you what kind of day it is.** It keeps your new tab's usual search and navigation intact, and adds:

- **Context at a glance.** The Gregorian date, the Minguo (ROC) year, the lunar date, a countdown to the next solar term, Taiwan's holidays and long weekends, international observances, and major election days.
- **Offline and local-first.** The calendar and bundled data work offline. There is no account, no ads, and no tracking. Your settings and events stay on your device.
- **Room for your own history.** Add birthdays, graduations, trips, and other milestones to On this day, and see them again on the same date each year.

## Features

### Taiwan calendar and observances

- Gregorian date, Minguo year, lunar date (with the sexagenary year and leap months), weekday, solar term progress and countdown, and traditional festivals.
- Bundled 2026 and 2027 data from Taiwan's government office calendar, including public holidays and long weekends.
- International observances and Taiwan elections and referendums (see [observances.json](data/observances.json)). Country-specific entries are labeled with the country.

### Seven layouts

Every layout supports system, light, and dark appearances, standard and large text, and responsive layouts for different screen sizes.

| Layout | Highlights |
| --- | --- |
| **Quiet Day** | A centered date and clock over a dawn or moonlit mountain scene. The weather and to-do cards can be dragged anywhere. |
| **Daily Grid** | A fine grid with rounded cards for the date, clock, weather, to-dos, quote, and events. |
| **Paper Calendar** | Paper tones, vermilion borders, and serif type in the spirit of a tear-off calendar. |
| **Monthly Journal** | A full month of Gregorian and lunar dates. Switch months and pick any day to see its calendar details and events. |
| **Frosted Calendar** | A translucent menu bar, a date widget, and a frosted Dock. Current weather and an hourly temperature trend sit beside the month, with UV, air quality, and tomorrow's forecast. |
| **Daily Reader** | A date sidebar next to the daily quote and a history timeline, built for focused reading. |
| **Linen Days** | A wabi-sabi layout with a linen texture and generous white space. The solar term and lunar date run vertically beside the day, and the tagline appears as vertical calligraphy with a seal. |

### Clock, time zones, and weather

- **Analog and digital clock.** The second hand can be turned off. Double-click the clock (or focus it and press `Enter` or `Space`) for a full-screen clock, and press `Esc` to exit.
- **Three calendar modes:**
  - In Taiwan: the Taiwan calendar.
  - Short trip: keep the Taiwan calendar, with the clock in Taiwan time or the weather location's time.
  - Living abroad: the local Gregorian calendar and clock, based on the device or a chosen time zone.
- **Today's and tomorrow's weather.** Each layout has its own weather design, showing the current temperature, conditions, tomorrow's high and low, and the chance of rain. The data is checked every 10 minutes. You can turn the weather off in Settings.
- **Weather location.** Choose from Taiwan's 22 cities and counties and 368 townships and districts, or enter GPS coordinates anywhere in the world. The extension never asks for browser location access.

### On this day and the daily quote

- **Public history.** 129 Taiwan events and 64 world events are bundled, plus Technology (51) and Entertainment (28) topic packs that are off by default. Sources can be turned on or off and reordered. Three events show by default, and you can expand the full list.
- **Personal and family events.** Import `CSV`, `XLSX`, `ODS`, or `JSON` locally (up to 5 MB per file and 10,000 rows per sheet), and export a backup at any time. See [templates/README.md](templates/README.md) for templates and field descriptions, or use the [converter on the website](https://today.stack-base.com/#templates), which runs entirely in your browser.
- **Daily quote.** Eight categories rotate by date: daily reminders, Buddhist wisdom, dark humor, the Confucian classics, famous quotes, literature, the Bible, and film and TV.

### Search, shortcuts, and everyday tools

- **Today's tasks.** Add, check off, and delete to-dos with a progress count. Tasks are saved locally and carry over to the next day.
- **Your default search engine.** The search bar and each event's Learn more link use the Chrome Search API, so they follow the browser's default search engine without changing any settings.
- **Website shortcuts and Google apps:**
  - Reorder shortcuts by dragging or with `Alt + Left/Right Arrow`. Icons are cached automatically, and you can upload your own PNG or ICO.
  - Popular websites lists 88 sites in 9 categories.
  - The Google apps menu in the top-right corner offers 41 services that you can show, hide, and reorder. The first three enabled apps appear as quick shortcuts.
- **Three interface languages.** Traditional Chinese, English, and Japanese. The language follows the browser by default and can be changed manually.

## Installation

1. **From the Chrome Web Store (recommended)**
   Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/adgohcafbfdmkkllmphehaeainhbeigp), then open a new tab. Works in both Google Chrome and Microsoft Edge.
2. **Manual installation**
   1. Download `taiwan-daily-chrome-*.zip` from the [latest GitHub release](https://github.com/bruce-yang-422/Taiwan-Today/releases/latest) and extract it.
   2. Open `chrome://extensions` (or `edge://extensions` in Edge) and turn on **Developer mode**.
   3. Click **Load unpacked** and select the folder that directly contains `manifest.json`.

## Usage

- **Settings.** Click **Settings** in the top-right corner of a new tab to open the settings page (`options.html`). It has five tabs: **Appearance**, **Content**, **Google apps**, **Data**, and **About**. Changes save immediately and apply to every open new tab.
- **Import personal events:**
  1. Fill in the [personal events template](templates/README.md).
  2. Go to **Settings → Data → Import personal events**, choose the file, and review the preview.
  3. Click **Import & replace**. This replaces all existing personal events; public history is not affected.

  Before you switch devices or remove the extension, click **Export events backup** on the same page.
- **Back up and move your settings.** Under **Settings → Data → Personalization backup**, click **Export settings backup** to save your appearance, language, calendar mode, weather location, display options, event sources, Google apps, shortcuts, and card positions to a single JSON file. You can also include today's to-dos and personal events. On a new computer or after reinstalling, choose the file, review the preview, and click **Import & apply**.
- **Update public data.** Under **Settings → Data**, click **Update now** or turn on the daily check (off by default). The first update asks for permission to access `raw.githubusercontent.com`.

### How public data updates work

The extension ships with complete bundled data. Online updates download data only, never code, and every file must pass verification before it is used:

```mermaid
flowchart LR
  A[Update now<br/>or daily check] --> B{Access to<br/>raw.githubusercontent.com granted?}
  B -- No --> Z[Keep using bundled or cached data]
  B -- Yes --> C[Download update-manifest.json]
  C --> D[Download each public JSON file]
  D --> E{Size, SHA-256,<br/>and format valid?}
  E -- No --> Z
  E -- Yes --> F[Save to the local cache<br/>and refresh every open new tab]
```

Public holiday and long-weekend data always comes from the bundled files and is never replaced by downloaded data.

## Data and privacy

Taiwan Today is local-first: no account, no ads, and no tracking. Personal events, to-dos, shortcuts, and preferences are stored in the browser's `chrome.storage.local`. There is currently no cloud sync between devices.

The extension requests only what it needs:

| Permission | Purpose |
| --- | --- |
| `storage` | Stores settings, to-dos, shortcuts, personal events, and caches, and syncs them across tabs in the same browser. |
| `search` | Runs searches with the browser's default search engine. |
| `favicon` | Shows website shortcut icons through Chrome's built-in favicon service. |
| `https://api.open-meteo.com/*` | Fetches the forecast and time zone for your chosen location, using a district's center point or the coordinates you enter. The device location is never read. |
| `https://air-quality-api.open-meteo.com/*` | Fetches the UV index and US AQI for the same location in Frosted Calendar. |
| `https://raw.githubusercontent.com/*` (optional) | Downloads this project's public JSON data, only after you update manually or enable the daily check and grant access. |

See the [privacy policy](https://today.stack-base.com/privacy.html) (source: [privacy.html](privacy.html)) for full details on data handling and network requests.

## Development

Taiwan Today is built with TypeScript, Vite, Tailwind CSS, and Chrome Manifest V3. Lunar dates come from `lunar-typescript`, and spreadsheets are parsed with a bundled copy of SheetJS. You need **Node.js 20, 22, or 24+**, as required by the `engines` fields of Vitest 4 and Playwright.

```sh
npm ci
npm run dev        # preview newtab.html locally
npm run build      # type-check and build into browser-extension/dist/
```

To try the extension in a browser, run `npm run build`, then load `browser-extension/dist/` with **Load unpacked** in `chrome://extensions`.

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the local dev server and opens `newtab.html`. |
| `npm run build` | Regenerates the data manifest, type-checks, and builds the extension into `browser-extension/dist/`. |
| `npm test` | Runs the Vitest unit tests (core calendar, i18n, weather, settings backup). |
| `npm run test:e2e` | Runs the Playwright end-to-end tests. Run `npm run build` first. |
| `npm run data:check-history` | Validates the format, summary length, and dates of the public and personal history JSON. |
| `npm run data:prepare-update` | Rehashes the public JSON and quote files and writes `data/update-manifest.json`. |
| `npm run data:localize` | Generates the calendar data in `data/en/` and `data/ja/` from the Chinese source. `npm run data:check-locales` only checks it. |
| `npm run data:import -- --year 2027` | Imports and validates a year of Taiwan's government office calendar. Accepts `--csv`. |
| `npm run build:site` | Builds the static CSS for the website. |

Quotes live in [`data/quotes/`](data/quotes/), one file per category, with the collection version in [`data/quotes/manifest.json`](data/quotes/manifest.json). The popular websites list is [`data/websites.yaml`](data/websites.yaml), which is compiled into the extension at build time.

### New tab startup

```mermaid
flowchart LR
  A[newtab.html] --> B[bootstrap.ts<br/>load the language and translate the page]
  B --> C[newtab.ts<br/>render defaults, then load saved settings]
  C --> D[concepts.ts<br/>arrange sections for the layout]
  C --> E[weather, to-dos, personal events,<br/>and public data initialize]
  F[(chrome.storage.local)] <--> C
  F -. changes from other tabs or Settings .-> C
```

### Project structure

```text
.
├─ manifest.json            # MV3 config: permissions, CSP, new tab and settings pages
├─ newtab.html, options.html
├─ src/
│  ├─ newtab/               # New tab UI, layout CSS, weather, to-dos, clock
│  ├─ options/              # Settings page and settings backup
│  ├─ calendar/             # Gregorian and lunar dates, solar terms, festivals, history, personal event import
│  ├─ data/                 # Public data loading, update verification, backup format
│  ├─ shortcuts/            # Shortcuts, website icons, local storage wrapper
│  ├─ weather/              # Open-Meteo requests and Taiwan district coordinates
│  ├─ search/               # Chrome Search API
│  └─ i18n/                 # Traditional Chinese, English, and Japanese strings
├─ data/                    # Public JSON, quotes, websites YAML, update manifest
├─ public/                  # Icons, backgrounds, and fonts bundled into the extension
├─ scripts/                 # Calendar import, data validation, update manifest, store assets
├─ templates/               # Personal events templates (CSV, XLSX, ODS)
├─ tests/                   # Vitest unit tests and Playwright E2E tests
├─ index.html, privacy.html, copyright.html, docs/site/   # GitHub Pages website
├─ docs/project/            # Architecture guide and product plan
└─ browser-extension/       # Store assets; dist/ and release/ are build output
```

Before changing code, read [docs/project/ARCHITECTURE.md](docs/project/ARCHITECTURE.md) (Traditional Chinese). It covers module responsibilities, how to extend the extension, and common pitfalls.

## Getting help

- **FAQ.** See the [website FAQ](https://today.stack-base.com/#faq) and the [personal events template guide](templates/README.md).
- **Bugs and feature requests.** Open an issue on [GitHub Issues](https://github.com/bruce-yang-422/Taiwan-Today/issues) with your browser version, extension version, and steps to reproduce.
- **Privacy questions.** Email [yang20110103@gmail.com](mailto:yang20110103@gmail.com). Please don't attach personal event backups or sensitive information.

## Maintainers and contributing

Taiwan Today is developed and maintained by [Bruce Yang](https://github.com/bruce-yang-422). Bug reports, corrections to history and observance data, and pull requests are welcome. Before submitting a change, make sure `npm test`, `npm run data:check-history`, and `npm run build` all pass.

## License

Taiwan Today is released under the [ISC License](LICENSE.md). Third-party resources are used under their own licenses:

- **SheetJS Community Edition**: [Apache-2.0](vendor/sheetjs/LICENSE.sheetjs.txt), for parsing spreadsheets locally.
- **Open-Meteo**: [CC BY 4.0](https://open-meteo.com/en/licence), for weather forecast data.
- **Website and Google service icons**: trademarks and artwork belong to their respective owners. See [COPYRIGHT.md](COPYRIGHT.md) (web version: [copyright.html](https://today.stack-base.com/copyright.html)) for the full list of image sources and rights.
- **Fonts and classical texts**: see `public/fonts/anton/OFL.txt`, `docs/site/fonts/`, and `licenses/cbeta/`.

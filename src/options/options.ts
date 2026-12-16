import { t } from '../i18n';
import './options.css';
import { initializeAbout } from '../newtab/about';
import { initializeCalendarContext } from '../newtab/calendarContext';
import { initializeDataUpdateSettings } from '../newtab/dataUpdates';
import { initializeGoogleAppsSettings } from '../newtab/googleApps';
import { createHistorySourceControls } from '../newtab/historySources';
import { initializePersonalHistorySettings } from '../newtab/personalHistory';
import { defaultPreferences, isDarkAppearance, parsePreferences, type Preferences } from '../newtab/preferences';
import { initializeWeatherSettings } from '../newtab/weather';
import { initializeSettingsBackup } from './settingsBackup';
import { extensionStorage, readStorage, writeStorage } from '../shortcuts/storage';
import type { HistorySourceSetting } from '../calendar/history';
import type { GoogleAppSetting } from '../newtab/googleAppsConfig';

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const notify = (message: string) => { const node = el('status'); node.textContent = message; node.hidden = false; };

function initializeOptionsNavigation() {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('.options-nav [role="tab"]')];
  const select = (tab: HTMLButtonElement) => {
    for (const item of tabs) {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')!)!.hidden = !active;
    }
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      select(tab);
      const slug = tab.id.replace('settings-tab-', '');
      history.replaceState(null, '', `#${slug}`);
    });
    tab.addEventListener('keydown', event => {
      const next = ['ArrowRight', 'ArrowDown'].includes(event.key) ? (index + 1) % tabs.length
        : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? (index + tabs.length - 1) % tabs.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      select(tabs[next]);
      tabs[next].focus();
    });
  });
  const requested = location.hash.replace(/^#/, '');
  const initial = requested && document.getElementById(`settings-tab-${requested}`) as HTMLButtonElement | null;
  if (initial) select(initial);
}

let preferences: Preferences = defaultPreferences();
let preferencesReady = false;
const displayOptions = [
  ['show-history', 'showHistory'],
  ['show-quote', 'showQuote'],
  ['show-todos', 'showTodos'],
  ['show-weather', 'showWeather'],
  ['show-second-hand', 'showSecondHand'],
  ['show-google-apps', 'showGoogleApps'],
] as const;

const media = matchMedia('(prefers-color-scheme: dark)');
const renderHistorySources = createHistorySourceControls(async sources => { await savePreferences(sources); });
const googleAppsSettings = initializeGoogleAppsSettings(apps => savePreferences(preferences.historySources, apps));

function setPreferenceControlsDisabled(disabled: boolean) {
  const controls = [
    el<HTMLFieldSetElement>('history-sources'),
    el<HTMLFieldSetElement>('display-options'),
    el<HTMLSelectElement>('text-size'),
    el<HTMLFieldSetElement>('appearance'),
    el<HTMLSelectElement>('calendar-style'),
    el<HTMLSelectElement>('week-start'),
    el<HTMLSelectElement>('quote-category'),
  ];
  controls.forEach(control => { control.disabled = disabled; });
  googleAppsSettings.setDisabled(disabled);
}

function applyPreferences() {
  document.documentElement.classList.toggle('dark', isDarkAppearance(preferences.appearance, media.matches));
  document.documentElement.dataset.textSize = preferences.textSize;
  renderHistorySources(preferences.historySources);
  googleAppsSettings.render(preferences.googleApps);
  for (const [id, key] of displayOptions) el<HTMLInputElement>(id).checked = preferences[key];
  document.querySelectorAll<HTMLInputElement>('input[name="appearance"]').forEach(input => {
    input.checked = input.value === preferences.appearance;
  });
  el('appearance').style.setProperty('--selected', String(['system', 'light', 'dark'].indexOf(preferences.appearance)));
  el<HTMLSelectElement>('calendar-style').value = preferences.style;
  el<HTMLSelectElement>('text-size').value = preferences.textSize;
  el<HTMLSelectElement>('week-start').value = String(preferences.weekStart);
  el<HTMLSelectElement>('quote-category').value = preferences.quoteCategory;
}

async function savePreferences(
  historySources: HistorySourceSetting[] = preferences.historySources,
  googleApps: GoogleAppSetting[] = preferences.googleApps,
): Promise<boolean> {
  if (!preferencesReady) return false;
  const next: Preferences = {
    historySources,
    googleApps,
    showHistory: el<HTMLInputElement>('show-history').checked,
    showQuote: el<HTMLInputElement>('show-quote').checked,
    showTodos: el<HTMLInputElement>('show-todos').checked,
    showWeather: el<HTMLInputElement>('show-weather').checked,
    showSecondHand: el<HTMLInputElement>('show-second-hand').checked,
    showGoogleApps: el<HTMLInputElement>('show-google-apps').checked,
    textSize: el<HTMLSelectElement>('text-size').value as Preferences['textSize'],
    appearance: document.querySelector<HTMLInputElement>('input[name="appearance"]:checked')!.value as Preferences['appearance'],
    style: el<HTMLSelectElement>('calendar-style').value as Preferences['style'],
    weekStart: (Number(el<HTMLSelectElement>('week-start').value) === 1 ? 1 : 0),
    quoteCategory: el<HTMLSelectElement>('quote-category').value as Preferences['quoteCategory'],
  };
  setPreferenceControlsDisabled(true);
  try {
    await writeStorage('preferences', next);
    preferences = next;
    el('status').hidden = true;
    return true;
  } catch {
    notify(t('設定無法儲存，請稍後重試。'));
    return false;
  } finally {
    applyPreferences();
    setPreferenceControlsDisabled(false);
  }
}

media.addEventListener('change', applyPreferences);
for (const id of ['display-options', 'text-size', 'appearance', 'calendar-style', 'week-start']) {
  el(id).addEventListener('change', () => void savePreferences());
}
el('quote-category').addEventListener('change', () => {
  el<HTMLInputElement>('show-quote').checked = true;
  void savePreferences();
});

async function loadPreferences() {
  try {
    preferences = parsePreferences(await readStorage('preferences'));
    preferencesReady = true;
  } catch {
    notify(t('無法讀取設定，請重新載入後再試。'));
  }
  setPreferenceControlsDisabled(!preferencesReady);
  applyPreferences();
}

if (extensionStorage()) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.preferences) {
      preferences = parsePreferences(changes.preferences.newValue);
      applyPreferences();
    }
    if (changes.language) location.reload();
  });
} else {
  window.addEventListener('storage', event => {
    if (event.key === 'preferences' || event.key === null) void loadPreferences();
    if (event.key === 'language') location.reload();
  });
}

initializeOptionsNavigation();
initializeAbout();
initializeCalendarContext();
initializeWeatherSettings();
initializePersonalHistorySettings();
initializeSettingsBackup();
void initializeDataUpdateSettings();
applyPreferences();
void loadPreferences();

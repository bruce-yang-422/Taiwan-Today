import { localizeDocument, resolveLocale, setLocale, t, type Language } from '../i18n';
import { extensionStorage, readStorage } from '../shortcuts/storage';

async function start() {
  let language: Language = 'auto';
  try {
    const stored = await readStorage('language');
    if (stored === 'zh-TW' || stored === 'en' || stored === 'ja') language = stored;
  } catch { /* Use the browser language if storage is unavailable. */ }
  setLocale(resolveLocale(language, navigator.languages));
  localizeDocument();
  if (extensionStorage()) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.language) location.reload();
    });
  } else {
    window.addEventListener('storage', event => {
      if (event.key === 'language') location.reload();
    });
  }
  await import('./newtab');
}

void start().catch(() => {
  const status = document.getElementById('status')!;
  status.hidden = false;
  status.textContent = t('頁面載入失敗，請重新整理。');
}).finally(() => document.documentElement.removeAttribute('data-loading'));

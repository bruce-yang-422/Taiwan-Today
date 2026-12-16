import { t } from '../i18n';
import { errorMessage } from '../i18n/errors';
import { createSettingsBackup, parseSettingsBackup, personalKeys, settingKeys, type BackupKey } from '../data/settingsBackup';
import { extensionStorage, readStorage, writeStorage } from '../shortcuts/storage';

const labels: Record<BackupKey, string> = {
  preferences: '外觀、顯示內容、紀事來源與 Google 應用程式',
  language: '語言',
  calendarContext: '日曆使用情境與時區',
  weatherLocation: '天氣地點',
  shortcuts: '捷徑',
  autoDataUpdate: '公共資料自動更新',
  classicWidgetPositions: '留白日常卡片位置',
  todos: '今日待辦',
  personalHistory: '私人紀事',
};

function describe(key: BackupKey, value: unknown) {
  const label = t(labels[key]);
  return Array.isArray(value) ? t('{0}（{1} 筆）', [label, value.length]) : label;
}

function backupFileName(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `taiwan-today-settings-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.json`;
}

export function initializeSettingsBackup() {
  const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const includePersonal = el<HTMLInputElement>('settings-backup-personal');
  const exportButton = el<HTMLButtonElement>('settings-backup-export');
  const file = el<HTMLInputElement>('settings-backup-file');
  const preview = el<HTMLUListElement>('settings-backup-preview');
  const status = el<HTMLParagraphElement>('settings-backup-status');
  const importButton = el<HTMLButtonElement>('settings-backup-import');
  let pending: Partial<Record<BackupKey, unknown>> | undefined;
  let busy = false, revision = 0;
  const controls = () => {
    exportButton.disabled = busy; file.disabled = busy; includePersonal.disabled = busy;
    importButton.disabled = busy || pending === undefined;
  };

  exportButton.onclick = async () => {
    busy = true; controls();
    try {
      const keys: readonly BackupKey[] = includePersonal.checked ? [...settingKeys, ...personalKeys] : settingKeys;
      const values = await Promise.all(keys.map(key => readStorage(key)));
      const backup = createSettingsBackup(Object.fromEntries(keys.map((key, index) => [key, values[index]])), {
        includePersonal: includePersonal.checked,
        extensionVersion: typeof chrome !== 'undefined' ? chrome.runtime?.getManifest?.().version : undefined,
      });
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2) + '\n'], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = backupFileName(); a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      const count = Object.keys(backup.data).length;
      status.textContent = count ? t('已匯出 {0} 項設定。', [count]) : t('目前都是預設值，已匯出空白備份。');
    } catch {
      status.textContent = t('無法讀取目前設定，請重新整理後再試。');
    } finally { busy = false; controls(); }
  };

  file.onchange = async () => {
    const token = ++revision; pending = undefined; preview.replaceChildren(); controls();
    const selected = file.files?.[0];
    if (!selected) { status.textContent = t('請選擇 JSON 設定備份檔。'); return; }
    try {
      if (selected.size > 5 * 1024 * 1024) throw new Error(t('檔案不得超過 5 MB。'));
      const content = await selected.text(); if (token !== revision) return;
      const parsed = parseSettingsBackup(JSON.parse(content));
      pending = parsed;
      for (const [key, value] of Object.entries(parsed) as [BackupKey, unknown][]) {
        const li = document.createElement('li'); li.textContent = describe(key, value); preview.append(li);
      }
      status.textContent = t('已驗證 {0} 項。按「匯入並套用」會取代上述設定，未列出的項目保持不變。', [Object.keys(parsed).length]);
    } catch (error) {
      if (token !== revision) return;
      status.textContent = error instanceof SyntaxError ? t('JSON 格式錯誤，請確認檔案內容。')
        : error instanceof Error ? errorMessage(error.message) : t('讀取失敗。');
    }
    controls();
  };

  importButton.onclick = async () => {
    if (busy || pending === undefined) return;
    const values = pending; busy = true; controls();
    try {
      // Imported shortcuts are the user's final list; skip the one-time ChatGPT shortcut upgrade.
      const entries = { ...values, ...(values.shortcuts ? { chatgptShortcutAdded: true } : {}) };
      if (extensionStorage()) await chrome.storage.local.set(entries);
      else for (const [key, value] of Object.entries(entries)) await writeStorage(key, value);
      pending = undefined; file.value = ''; preview.replaceChildren();
      status.textContent = t('已匯入 {0} 項設定，已開啟的新分頁會自動更新。', [Object.keys(values).length]);
      if (values.language !== undefined) location.reload();
    } catch {
      status.textContent = t('儲存失敗（可能空間不足）；原有設定仍保留，可重新嘗試。');
    } finally { busy = false; controls(); }
  };

  controls();
}

import { parseContext } from '../calendar/context';
import { parsePersonalHistory } from '../calendar/personalHistory';
import { parsePreferences } from '../newtab/preferences';
import { parseTodos } from '../newtab/todos';
import { parseClassicPositions } from '../newtab/classicFloat';
import { parseShortcuts } from '../shortcuts/shortcuts';
import { parseLocation } from '../weather/weather';

export const BACKUP_APP = 'taiwan-today';
export const BACKUP_KIND = 'settings';
export const BACKUP_VERSION = 1;

/** Personalization stored in chrome.storage.local. Caches and update timestamps are intentionally excluded. */
export const settingKeys = ['preferences', 'language', 'calendarContext', 'weatherLocation', 'shortcuts', 'autoDataUpdate', 'classicWidgetPositions'] as const;
/** Personal content, exported only on request. */
export const personalKeys = ['todos', 'personalHistory'] as const;
export type BackupKey = typeof settingKeys[number] | typeof personalKeys[number];

export interface SettingsBackup {
  app: typeof BACKUP_APP;
  kind: typeof BACKUP_KIND;
  version: number;
  exportedAt: string;
  extensionVersion?: string;
  data: Partial<Record<BackupKey, unknown>>;
}

const LANGUAGES = ['auto', 'zh-TW', 'en', 'ja'];
const validators: Record<BackupKey, (value: unknown) => unknown> = {
  preferences: value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('外觀與顯示設定格式錯誤。');
    return parsePreferences(value);
  },
  language: value => {
    if (typeof value !== 'string' || !LANGUAGES.includes(value)) throw new Error('語言設定格式錯誤。');
    return value;
  },
  calendarContext: value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('日曆使用情境格式錯誤。');
    return parseContext(value);
  },
  weatherLocation: value => {
    const location = parseLocation(value);
    if (!location) throw new Error('天氣地點格式錯誤。');
    return location;
  },
  shortcuts: value => {
    if (!Array.isArray(value)) throw new Error('捷徑資料格式有誤');
    return parseShortcuts(value);
  },
  autoDataUpdate: value => {
    if (typeof value !== 'boolean') throw new Error('自動更新設定格式錯誤。');
    return value;
  },
  classicWidgetPositions: value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('卡片位置格式錯誤。');
    return parseClassicPositions(value);
  },
  todos: value => {
    try { return parseTodos(value); } catch { throw new Error('今日待辦格式錯誤。'); }
  },
  personalHistory: value => parsePersonalHistory(value),
};

/** Build a backup from raw stored values; keys never written to storage are left out. */
export function createSettingsBackup(
  stored: Partial<Record<BackupKey, unknown>>,
  options: { includePersonal?: boolean; extensionVersion?: string; now?: Date } = {},
): SettingsBackup {
  const keys: readonly BackupKey[] = options.includePersonal ? [...settingKeys, ...personalKeys] : settingKeys;
  const data: SettingsBackup['data'] = {};
  for (const key of keys) {
    if (stored[key] === undefined) continue;
    try { data[key] = validators[key](stored[key]); } catch { /* Skip damaged values rather than exporting them. */ }
  }
  return {
    app: BACKUP_APP,
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    exportedAt: (options.now ?? new Date()).toISOString(),
    ...(options.extensionVersion ? { extensionVersion: options.extensionVersion } : {}),
    data,
  };
}

/** Validate an imported backup. Every included value must be valid, or nothing is imported. */
export function parseSettingsBackup(value: unknown): Partial<Record<BackupKey, unknown>> {
  const backup = value as Partial<SettingsBackup> | null;
  if (!backup || typeof backup !== 'object' || backup.app !== BACKUP_APP || backup.kind !== BACKUP_KIND) {
    throw new Error('這不是台灣今日曆的設定備份檔。');
  }
  if (!Number.isInteger(backup.version) || backup.version! < 1 || backup.version! > BACKUP_VERSION) {
    throw new Error('設定備份版本不支援，請更新擴充功能後再匯入。');
  }
  if (!backup.data || typeof backup.data !== 'object' || Array.isArray(backup.data)) throw new Error('設定備份內容格式錯誤。');
  const result: Partial<Record<BackupKey, unknown>> = {};
  for (const key of [...settingKeys, ...personalKeys]) {
    const raw = (backup.data as Record<string, unknown>)[key];
    if (raw !== undefined) result[key] = validators[key](raw);
  }
  if (!Object.keys(result).length) throw new Error('設定備份沒有可匯入的項目。');
  return result;
}

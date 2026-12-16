import { describe, expect, it } from 'vitest';
import { createSettingsBackup, parseSettingsBackup } from '../src/data/settingsBackup';

const stored = {
  preferences: { style: 'frosted', appearance: 'dark', weekStart: 1, showQuote: false },
  language: 'en',
  calendarContext: { mode: 'travel', timezone: 'Asia/Tokyo', travelClock: 'gps' },
  weatherLocation: { kind: 'gps', latitude: 35.6812, longitude: 139.7671 },
  shortcuts: [{ id: 'a', name: 'Example', url: 'https://example.com/', order: 0 }],
  autoDataUpdate: true,
  todos: [{ id: '1', text: 'Buy milk', done: false }],
  personalHistory: [],
};

describe('settings backup', () => {
  it('exports settings only by default and round-trips through import', () => {
    const backup = createSettingsBackup(stored, { now: new Date('2026-12-15T00:00:00Z'), extensionVersion: '1.2.1' });
    expect(Object.keys(backup.data).sort()).toEqual(['autoDataUpdate', 'calendarContext', 'language', 'preferences', 'shortcuts', 'weatherLocation']);
    expect(backup).toMatchObject({ app: 'taiwan-today', kind: 'settings', version: 1, exportedAt: '2026-12-15T00:00:00.000Z', extensionVersion: '1.2.1' });
    const restored = parseSettingsBackup(JSON.parse(JSON.stringify(backup)));
    expect(restored).toEqual(backup.data);
    expect(restored.preferences).toMatchObject({ style: 'frosted', appearance: 'dark', weekStart: 1, showQuote: false });
  });

  it('carries Quiet Day card positions and rejects malformed ones', () => {
    const backup = createSettingsBackup({ classicWidgetPositions: { weather: { x: 120.4, y: -30 }, todos: { x: 0, y: 0 } } });
    expect(backup.data.classicWidgetPositions).toEqual({ weather: { x: 120, y: -30 } });
    expect(() => parseSettingsBackup({ app: 'taiwan-today', kind: 'settings', version: 1, data: { classicWidgetPositions: [] } })).toThrow('卡片位置格式錯誤。');
  });

  it('includes personal content on request and skips values never stored', () => {
    const backup = createSettingsBackup({ todos: stored.todos }, { includePersonal: true });
    expect(backup.data).toEqual({ todos: stored.todos });
  });

  it('rejects foreign files, newer versions and any invalid item', () => {
    expect(() => parseSettingsBackup([])).toThrow('這不是台灣今日曆的設定備份檔。');
    expect(() => parseSettingsBackup({ app: 'taiwan-today', kind: 'settings', version: 99, data: {} })).toThrow('版本不支援');
    expect(() => parseSettingsBackup({ app: 'taiwan-today', kind: 'settings', version: 1, data: {} })).toThrow('沒有可匯入');
    expect(() => parseSettingsBackup({ app: 'taiwan-today', kind: 'settings', version: 1, data: { language: 'fr' } })).toThrow('語言設定格式錯誤。');
    expect(() => parseSettingsBackup({ app: 'taiwan-today', kind: 'settings', version: 1, data: { weatherLocation: { kind: 'city', id: 'nowhere' } } })).toThrow('天氣地點');
    expect(() => parseSettingsBackup({ app: 'taiwan-today', kind: 'settings', version: 1, data: { todos: [{ id: 1 }] } })).toThrow('今日待辦格式錯誤。');
  });
});

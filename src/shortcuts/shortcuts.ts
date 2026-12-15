import { normalizeUrl } from '../search/search';
import { readStorage, writeStorage } from './storage';
import { catalogSites, websiteKey } from './websiteCatalog';
export interface Shortcut { id: string; name: string; url: string; order: number; icon?: string }
export const validIcon = (value: unknown): value is string => typeof value === 'string' && value.length <= 90000 && /^data:image\/(png|x-icon|vnd.microsoft.icon);base64,[A-Za-z0-9+/]+=*$/.test(value);
export const defaults: Shortcut[] = [
  { id: 'yahoo', name: 'Yahoo 奇摩', url: 'https://tw.yahoo.com/', order: 0 },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/', order: 1 },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', order: 2 },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/', order: 3 },
  { id: 'google', name: 'Google', url: 'https://www.google.com/', order: 4 },
];
export async function loadShortcuts(): Promise<Shortcut[]> {
  return navigator.locks.request('taiwan-today-shortcut-upgrade', async () => {
    const items = parseShortcuts(await readStorage('shortcuts'));
    if (await readStorage('chatgptShortcutAdded')) return items;
    if (!items.some(item => ['chatgpt.com', 'www.chatgpt.com'].includes(new URL(item.url).hostname))) {
      items.push({ id: crypto.randomUUID(), name: 'ChatGPT', url: 'https://chatgpt.com/', order: Math.max(-1, ...items.map(item => item.order)) + 1 });
    }
    await writeStorage('shortcuts', items);
    await writeStorage('chatgptShortcutAdded', true);
    return items;
  });
}
export function resolveShortcutIcon(item: Shortcut): { src?: string; allowAutomatic: boolean } {
  if (validIcon(item.icon)) return { src: item.icon, allowAutomatic: false };
  const key = websiteKey(item.url);
  const site = catalogSites.find(site => websiteKey(site.url) === key);
  if (site?.icon) return { src: `./${site.icon}`, allowAutomatic: !site.preferBundledIcon };
  const bundled: Record<string, string> = {
    'www.youtube.com': 'youtube.png', 'youtube.com': 'youtube.png',
    '24h.pchome.com.tw': 'pchome.ico', 'github.com': 'github.ico',
  };
  const file = bundled[new URL(item.url).hostname];
  return { src: file ? `./icons/${file}` : undefined, allowAutomatic: true };
}
export function parseShortcuts(value: unknown): Shortcut[] {
  if (value === undefined) return structuredClone(defaults);
  if (!Array.isArray(value)) throw new Error('捷徑資料格式有誤');
  const ids = new Set<string>();
  return value.map((s: unknown) => {
    if (!s || typeof s !== 'object') throw new Error('捷徑資料格式有誤');
    const item = s as Shortcut;
    if (typeof item.id !== 'string' || !item.id || ids.has(item.id) || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 40 || typeof item.url !== 'string' || !Number.isFinite(item.order)) throw new Error('捷徑資料格式有誤');
    ids.add(item.id);
    return { id: item.id, name: item.name.trim(), url: normalizeUrl(item.url), order: item.order, ...(validIcon(item.icon) ? { icon: item.icon } : {}) };
  }).sort((a, b) => a.order - b.order);
}

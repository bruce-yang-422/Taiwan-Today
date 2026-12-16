import { normalizeHistorySources, type HistorySourceSetting } from '../calendar/history';
import { normalizeGoogleApps, type GoogleAppSetting } from './googleAppsConfig';

export type Appearance = 'system' | 'light' | 'dark';
export type CalendarStyle = 'classic' | 'modern' | 'traditional' | 'workspace' | 'frosted' | 'reading' | 'linen';
export type TextSize = 'standard' | 'large';
export type QuoteCategory = 'daily' | 'sheng-yen' | 'negative' | 'classics' | 'famous' | 'literature' | 'bible' | 'screen';

export interface Preferences {
  historySources: HistorySourceSetting[];
  googleApps: GoogleAppSetting[];
  showHistory: boolean;
  showQuote: boolean;
  showTodos: boolean;
  showWeather: boolean;
  showSecondHand: boolean;
  showGoogleApps: boolean;
  textSize: TextSize;
  appearance: Appearance;
  style: CalendarStyle;
  weekStart: 0 | 1;
  quoteCategory: QuoteCategory;
}

const APPEARANCES: readonly Appearance[] = ['system', 'light', 'dark'];
const STYLES: readonly CalendarStyle[] = ['classic', 'modern', 'traditional', 'workspace', 'frosted', 'reading', 'linen'];
const QUOTES: readonly QuoteCategory[] = ['daily', 'sheng-yen', 'negative', 'classics', 'famous', 'literature', 'bible', 'screen'];

export function defaultPreferences(): Preferences {
  return {
    historySources: normalizeHistorySources(undefined),
    googleApps: normalizeGoogleApps(undefined),
    showHistory: true,
    showQuote: true,
    showTodos: true,
    showWeather: true,
    showSecondHand: true,
    showGoogleApps: true,
    textSize: 'standard',
    appearance: 'system',
    style: 'modern',
    weekStart: 0,
    quoteCategory: 'daily',
  };
}

export function parsePreferences(value: unknown): Preferences {
  const p = value as Partial<Preferences> | null;
  return {
    historySources: normalizeHistorySources(p?.historySources),
    googleApps: normalizeGoogleApps(p?.googleApps),
    showHistory: p?.showHistory !== false,
    showQuote: p?.showQuote !== false,
    showTodos: p?.showTodos !== false,
    showWeather: p?.showWeather !== false,
    showSecondHand: p?.showSecondHand !== false,
    showGoogleApps: p?.showGoogleApps !== false,
    textSize: p?.textSize === 'large' ? 'large' : 'standard',
    appearance: p?.appearance && APPEARANCES.includes(p.appearance) ? p.appearance : 'system',
    style: p?.style && STYLES.includes(p.style) ? p.style : 'modern',
    weekStart: p?.weekStart === 1 ? 1 : 0,
    quoteCategory: p?.quoteCategory && QUOTES.includes(p.quoteCategory) ? p.quoteCategory : 'daily',
  };
}

export function isDarkAppearance(appearance: Appearance, prefersDark = matchMedia('(prefers-color-scheme: dark)').matches) {
  return appearance === 'dark' || (appearance === 'system' && prefersDark);
}

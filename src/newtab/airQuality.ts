import { getLocale, t } from '../i18n';
import { readStorage, writeStorage } from '../shortcuts/storage';
import { fetchAirQuality, freshWeather, localDate, locationKey, parseAirQuality, WEATHER_INTERVAL, weatherIndexReading, type AirQualitySnapshot, type WeatherLocation } from '../weather/weather';

const RETRY_DELAY = 10_000;

export function initializeAirQualityDisplay() {
  const uv = document.getElementById('weather-uv-index')!;
  const aqi = document.getElementById('weather-air-index')!;
  const uvLevel = document.getElementById('weather-uv-level')!;
  const aqiLevel = document.getElementById('weather-air-level')!;
  const status = document.getElementById('weather-environment-status')!;
  const number = new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 2 });
  let location: WeatherLocation | undefined;
  let snapshot: AirQualitySnapshot | undefined;
  let pending: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let canRetry = true;

  function stop() {
    clearTimeout(timer);
    pending?.abort();
    pending = undefined;
  }

  function renderReading(value: HTMLElement, badge: HTMLElement, reading: ReturnType<typeof weatherIndexReading>) {
    value.textContent = reading ? number.format(reading.value) : '—';
    badge.hidden = !reading;
    badge.textContent = reading ? t(reading.label) : '';
    badge.dataset.color = reading?.color ?? '';
  }

  function render(message = '') {
    const today = snapshot && snapshot.date === localDate(snapshot.timezone) ? snapshot : undefined;
    renderReading(uv, uvLevel, weatherIndexReading('uv', today?.uvIndex));
    renderReading(aqi, aqiLevel, weatherIndexReading('aqi', today?.aqi));
    status.textContent = message;
  }

  function renderUnavailable(message: string) {
    const hasReadings = snapshot && snapshot.date === localDate(snapshot.timezone);
    render(hasReadings ? t('顯示上次的環境資料') : message);
  }

  async function refresh(force = false) {
    if (!location || pending || document.hidden) return;
    clearTimeout(timer);
    const place = location, key = locationKey(place);
    const request = new AbortController();
    const { signal } = request;
    pending = request;
    let retry = false;
    try {
      await navigator.locks.request(`taiwan-today-air-quality:${key}`, { signal }, async () => {
        if (!force) {
          try {
            const cached = parseAirQuality(await readStorage('airQualityCache'), key);
            if (signal.aborted) return;
            if (cached && (cached.uvIndex !== null || cached.aqi !== null)) {
              snapshot = cached;
              if (freshWeather(cached)) { render(); return; }
            }
          } catch { /* A failed cache read does not prevent a request. */ }
        }
        if (signal.aborted) return;
        render(t('正在更新環境資料…'));
        const cache = await fetchAirQuality(place, signal);
        if (signal.aborted) return;
        const updated = parseAirQuality(cache, key);
        if (!updated || !freshWeather(updated)) throw new Error('Invalid air quality response');
        canRetry = true;
        if (updated.uvIndex === null && updated.aqi === null) {
          renderUnavailable(t('資料來源暫未提供讀值'));
          return;
        }
        snapshot = updated;
        render();
        try { await writeStorage('airQualityCache', cache); } catch { /* Keep the live readings. */ }
      });
    } catch (error) {
      if (!signal.aborted) {
        retry = canRetry && (error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError'));
        if (retry) canRetry = false;
        renderUnavailable(retry ? t('環境資料連線失敗，稍後重試。') : t('無法讀取環境資料，請按更新重試。'));
      }
    } finally {
      if (pending === request) {
        pending = undefined;
        const delay = snapshot && freshWeather(snapshot) ? snapshot.fetchedAt + WEATHER_INTERVAL - Date.now() : WEATHER_INTERVAL;
        timer = setTimeout(() => void refresh(retry), retry ? RETRY_DELAY : Math.max(1000, delay));
      }
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else void refresh();
  });

  return {
    refresh,
    setLocation(next?: WeatherLocation) {
      if (location === next) return;
      stop();
      location = next;
      snapshot = undefined;
      canRetry = true;
      render(next ? t('正在更新環境資料…') : '');
      void refresh();
    },
  };
}

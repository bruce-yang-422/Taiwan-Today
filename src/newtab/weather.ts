import { getLocale, t } from '../i18n';
import { getCalendarContext, setGpsTimezone } from '../calendar/context';
import { extensionStorage, readStorage, writeStorage } from '../shortcuts/storage';
import { cities, cityTown, conditions, coordinates, defaultLocation, fetchWeather, freshWeather, localDate, locationKey, parseLocation, parseWeather, WEATHER_INTERVAL, type WeatherLocation, type WeatherSnapshot } from '../weather/weather';
import { initializeAirQualityDisplay } from './airQuality';

function formatLocationName(location: WeatherLocation) {
  if (location.kind === 'city') {
    const { city, town } = cityTown(location);
    return getLocale() === 'en' ? `${town.english}, ${city.english}` : `${t(city.name)} ${town.name}`;
  }
  return `GPS · ${location.latitude}, ${location.longitude}`;
}

export function initializeWeatherDisplay() {
  const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const panel = el('paper-weather');
  const status = el('weather-status');
  const refreshButton = el<HTMLButtonElement>('weather-refresh');
  const trend = el('weather-temperature-trend');
  const chart = trend.querySelector('svg')!;
  const temperatureLine = chart.querySelector('path')!;
  const temperatureMarker = el('weather-temperature-marker');
  const airQuality = initializeAirQualityDisplay();
  const forecastCards = panel.querySelectorAll<HTMLElement>('.weather-forecast');
  let location: WeatherLocation = defaultLocation;
  let snapshot: WeatherSnapshot | undefined;
  let ready = false, visible = false, showEnvironment = false, running = false, revision = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;

  const needsWeather = () => visible || (getCalendarContext().mode === 'travel' && getCalendarContext().travelClock === 'gps');
  function cancel() { revision++; controller?.abort(); controller = undefined; running = false; clearTimeout(timer); }
  function schedule(delay = WEATHER_INTERVAL) {
    clearTimeout(timer);
    if (needsWeather() && !document.hidden) timer = setTimeout(() => void refresh(), Math.max(1000, delay));
  }

  function renderTemperatureTrend(temperatures: readonly (number | null)[], currentHour: number) {
    const points = temperatures.flatMap((temperature, hour) => temperature === null ? [] : [{ hour, temperature }]);
    trend.hidden = !points.some(({ hour }, index) => points[index - 1]?.hour === hour - 1);
    if (trend.hidden) return;

    const values = points.map(point => point.temperature);
    const low = Math.min(...values), high = Math.max(...values);
    const range = Math.max(2, high - low), midpoint = (low + high) / 2;
    const { width, height } = chart.viewBox.baseVal;
    const positions = points.map(({ hour, temperature }) => ({
      hour,
      x: 4 + hour * (width - 8) / 23,
      y: height / 2 - (temperature - midpoint) * (height - 12) / range,
    }));
    const line = positions.map(({ hour, x, y }, index) =>
      `${positions[index - 1]?.hour === hour - 1 ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
    temperatureLine.setAttribute('d', line);
    const marker = positions.find(point => point.hour === currentHour);
    temperatureMarker.hidden = !marker;
    if (marker) {
      temperatureMarker.style.left = `${marker.x / width * 100}%`;
      temperatureMarker.style.top = `${marker.y / height * 100}%`;
    }
    chart.setAttribute('aria-label', t('今日逐時氣溫，最低 {0}°C，最高 {1}°C', [Math.round(low), Math.round(high)]));
  }

  function render() {
    refreshButton.disabled = !ready || running;
    el('weather-location-name').textContent = formatLocationName(location);
    const coordinate = el('weather-coordinate');
    coordinate.hidden = location.kind !== 'gps';
    coordinate.textContent = location.kind === 'gps' ? `${location.latitude}, ${location.longitude}` : '';
    el('weather-days').hidden = !snapshot && !showEnvironment;
    el('weather-environment').hidden = !showEnvironment;
    el('weather-environment-source').hidden = !showEnvironment;
    forecastCards.forEach(card => { card.hidden = !snapshot; });
    if (!snapshot) return;
    const currentDay = localDate(snapshot.timezone);
    el('weather-now-heading').textContent = snapshot.date === currentDay ? t('今日即時') : snapshot.date;
    el('weather-next-heading').textContent = snapshot.date === currentDay ? t('明日預報') : snapshot.tomorrow.date;
    const current = conditions[snapshot.current.code], tomorrow = conditions[snapshot.tomorrow.code];
    const currentIcon = snapshot.current.isDay ? current.icon : current.nightIcon ?? current.icon;
    el<HTMLImageElement>('weather-now-icon').src = `./icons/weather/${currentIcon}.svg`;
    el<HTMLImageElement>('weather-next-icon').src = `./icons/weather/${tomorrow.icon}.svg`;
    el('weather-now-temperature').textContent = `${Math.round(snapshot.current.temperature)}°C`;
    el('weather-next-temperature').textContent = `${Math.round(snapshot.tomorrow.minimum)}–${Math.round(snapshot.tomorrow.maximum)}°C`;
    el('weather-now-condition').textContent = t(current.name);
    el('weather-next-condition').textContent = t(tomorrow.name);
    renderTemperatureTrend(showEnvironment && snapshot.date === currentDay ? snapshot.todayTemperatures : [], Number(snapshot.current.time.slice(11, 13)));
    const probability = snapshot.tomorrow.maxPrecipitationProbability;
    const rain = el('weather-rain');
    const showProbability = probability !== null && probability > 0;
    rain.hidden = !showProbability;
    rain.textContent = showProbability ? t('降水機率 {0}%', [probability]) : '';
    el('weather-days').title = `${snapshot.date} / ${snapshot.tomorrow.date} · ${snapshot.timezone}`;
  }

  function showTimestamp() {
    if (!snapshot) return;
    const updated = new Intl.DateTimeFormat(getLocale(), { timeZone: snapshot.timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(snapshot.fetchedAt);
    status.textContent = t('{0} 更新 · 每 10 分鐘', [updated]);
    status.title = t('天氣日期依地點時區：{0}', [snapshot.timezone]);
  }

  async function refresh(force = false) {
    if (!ready || !needsWeather() || document.hidden || running) return;
    if (!force && snapshot && freshWeather(snapshot)) { schedule(snapshot.fetchedAt + WEATHER_INTERVAL - Date.now()); return; }
    const token = revision, selected = location, key = locationKey(selected);
    const valid = () => token === revision && needsWeather() && !document.hidden;
    running = true; controller = new AbortController();
    const signal = controller.signal;
    status.textContent = t('正在更新天氣…'); render();
    try {
      await navigator.locks.request(`taiwan-today-weather:${key}`, { signal }, async () => {
        if (!valid()) return;
        if (!force) {
          try {
            const cached = parseWeather(await readStorage('weatherCache'), key);
            if (cached && freshWeather(cached) && valid()) { snapshot = cached; setGpsTimezone(cached.timezone); showTimestamp(); return; }
          } catch { /* A failed cache read must not prevent a live request. */ }
        }
        const cache = await fetchWeather(selected, signal);
        if (!valid()) return;
        snapshot = parseWeather(cache, key)!;
        setGpsTimezone(snapshot.timezone); showTimestamp(); render();
        try { await writeStorage('weatherCache', cache); } catch { /* Current data remains usable without persistence. */ }
      });
    } catch {
      if (valid()) status.textContent = snapshot ? t('更新失敗，顯示上次天氣；稍後重試。') : t('無法取得天氣，請檢查網路後重試。');
    } finally {
      if (token === revision) {
        running = false; render();
        schedule(snapshot && freshWeather(snapshot) ? snapshot.fetchedAt + WEATHER_INTERVAL - Date.now() : WEATHER_INTERVAL);
      }
    }
  }

  refreshButton.addEventListener('click', () => { void refresh(true); void airQuality.refresh(true); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancel(); else void refresh();
  });
  window.addEventListener('focus', () => void refresh());
  window.addEventListener('calendarcontextchange', () => {
    if (!ready) return;
    if (!needsWeather()) cancel(); else void refresh();
  });

  async function loadLocation() {
    cancel(); ready = false;
    airQuality.setLocation(undefined);
    const token = revision;
    let nextLocation = defaultLocation;
    try { nextLocation = parseLocation(await readStorage('weatherLocation')) ?? defaultLocation; } catch { /* Use the default location. */ }
    if (token !== revision) return;
    let cached: WeatherSnapshot | undefined;
    try { cached = parseWeather(await readStorage('weatherCache'), locationKey(nextLocation)); } catch { /* No cached data. */ }
    if (token !== revision) return;
    location = nextLocation;
    snapshot = cached;
    setGpsTimezone(snapshot?.timezone); ready = true;
    if (showEnvironment) airQuality.setLocation(location);
    if (snapshot && freshWeather(snapshot)) showTimestamp();
    else status.textContent = snapshot ? t('顯示上次天氣，等待更新。') : t('正在讀取天氣…');
    render(); void refresh();
  }

  if (extensionStorage()) chrome.storage.onChanged.addListener((changes, area) => { if (area === 'local' && changes.weatherLocation) void loadLocation(); });
  else window.addEventListener('storage', event => { if (event.key === 'weatherLocation' || event.key === null) void loadLocation(); });
  void loadLocation();

  return {
    setVisible(value: boolean, environment: boolean) {
      if (visible === value && showEnvironment === environment) return;
      visible = value; panel.hidden = !value;
      showEnvironment = environment;
      airQuality.setLocation(ready && environment ? location : undefined);
      render();
      if (!needsWeather()) cancel(); else void refresh();
    },
  };
}

export function initializeWeatherSettings() {
  const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const picker = el<HTMLSelectElement>('weather-location');
  const district = el<HTMLSelectElement>('weather-district');
  const form = el<HTMLFormElement>('weather-gps-form');
  const latitude = el<HTMLInputElement>('weather-latitude');
  const longitude = el<HTMLInputElement>('weather-longitude');
  const status = el('weather-settings-status');
  const currentLabel = el('weather-settings-current');
  const gpsEdit = el<HTMLButtonElement>('weather-gps-edit');

  for (const city of cities) picker.add(new Option(t(city.name), city.id));
  picker.add(new Option(t('自訂 GPS（國內外）'), 'gps'));

  let location: WeatherLocation = defaultLocation;
  let ready = false, saving = false;

  function render() {
    picker.value = !form.hidden || location.kind === 'gps' ? 'gps' : location.id;
    picker.disabled = !ready || saving;
    district.disabled = !ready || saving;
    el('weather-district-field').hidden = !form.hidden || location.kind !== 'city';
    if (location.kind === 'city') {
      const { city, town } = cityTown(location);
      if (district.dataset.city !== city.id) {
        district.replaceChildren(...city.towns.map(item => new Option(getLocale() === 'en' ? item.english : item.name, item.id)));
        district.dataset.city = city.id;
      }
      district.value = town.id;
    }
    currentLabel.textContent = formatLocationName(location);
    gpsEdit.hidden = location.kind !== 'gps';
    gpsEdit.disabled = !ready || saving;
  }

  async function choose(next: WeatherLocation) {
    if (saving) return;
    saving = true; render();
    try {
      await writeStorage('weatherLocation', next);
      location = next;
      form.hidden = true;
      status.textContent = '';
    } catch {
      status.textContent = t('設定無法儲存，請稍後重試。');
    } finally {
      saving = false; render();
    }
  }

  function editGps() {
    const point = coordinates(location);
    latitude.value = location.kind === 'gps' ? String(point.latitude) : '';
    longitude.value = location.kind === 'gps' ? String(point.longitude) : '';
    form.hidden = false; render(); latitude.focus();
  }

  gpsEdit.addEventListener('click', editGps);
  picker.addEventListener('change', () => {
    if (picker.value === 'gps') editGps();
    else { form.hidden = true; void choose({ kind: 'city', id: picker.value }); }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const next = latitude.value.trim() && longitude.value.trim()
      ? parseLocation({ kind: 'gps', latitude: Number(latitude.value), longitude: Number(longitude.value) })
      : undefined;
    if (!next) { status.textContent = t('請輸入有效座標：緯度 −90～90，經度 −180～180。'); render(); return; }
    void choose(next);
  });
  el('weather-gps-cancel').addEventListener('click', () => { form.hidden = true; render(); });
  district.addEventListener('change', () => {
    if (location.kind === 'city') void choose({ kind: 'city', id: location.id, townId: district.value });
  });

  async function loadLocation() {
    ready = false; render();
    try { location = parseLocation(await readStorage('weatherLocation')) ?? defaultLocation; } catch { location = defaultLocation; }
    ready = true; render();
  }

  if (extensionStorage()) chrome.storage.onChanged.addListener((changes, area) => { if (area === 'local' && changes.weatherLocation && !saving) void loadLocation(); });
  else window.addEventListener('storage', event => { if (event.key === 'weatherLocation' || event.key === null) void loadLocation(); });
  void loadLocation();
}

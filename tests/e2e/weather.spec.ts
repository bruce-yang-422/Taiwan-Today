import { test, expect, type Page } from '@playwright/test';

function forecast(zone = 'Asia/Taipei') {
  return {
    timezone: zone,
    current_units: { temperature_2m: '°C' },
    daily_units: { temperature_2m_min: '°C', temperature_2m_max: '°C' },
    current: { time: zone === 'America/Los_Angeles' ? '2026-10-19T17:30' : '2026-10-20T08:30', temperature_2m: 26.4, weather_code: 2, is_day: 1 },
    daily: { time: zone === 'America/Los_Angeles' ? ['2026-10-19', '2026-10-20'] : ['2026-10-20', '2026-10-21'], weather_code: [2, 61], temperature_2m_min: [23, 22], temperature_2m_max: [28, 27], precipitation_probability_max: [10, 40] },
  };
}
async function prepare(page: Page, style = 'traditional') {
  await page.clock.install({ time: new Date('2026-10-20T00:30:00Z') });
  await page.addInitScript(style => {
    if (!localStorage.getItem('preferences')) localStorage.setItem('preferences', JSON.stringify({ style }));
  }, style);
}
async function enterGps(options: Page, newtab: Page) {
  await options.locator('#weather-location').selectOption('gps');
  await options.locator('#weather-latitude').fill('34.0522');
  await options.locator('#weather-longitude').fill('-118.2437');
  await options.locator('#weather-gps-form button[type=submit]').click();
  await expect(newtab.locator('#weather-coordinate')).toHaveText('34.0522, -118.2437');
}

test('paper header, compact date details and two-day weather fit desktop and mobile', async ({ page, context }) => {
  await prepare(page);
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: forecast() }));
  await page.goto('/newtab.html');
  await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  await expect(page.locator('#weather-next-temperature')).toHaveText('22–27°C');
  await expect(page.locator('#weather-rain')).toHaveText('降水機率 40%');
  await expect(page.locator('#paper-weather select')).toHaveCount(0);
  await expect(page.locator('#weather-location-name')).toHaveText('臺北市 信義區');
  const options = await context.newPage();
  await options.goto('/options.html');
  await expect(options.locator('#weather-location option')).toHaveCount(23);
  for (const [width, height] of [[3840, 1822], [2560, 1214], [1920, 1080], [1366, 768], [360, 800]]) {
    await page.setViewportSize({ width, height });
    const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
    const month = await box('#month'), mini = await box('#paper-mini-calendar'), day = await box('#day'), weekday = await box('#weekday'), lunar = await box('#lunar'), weather = await box('#paper-weather');
    expect(month.x + month.width).toBeLessThanOrEqual(mini.x);
    expect(month.y).toBeLessThan(mini.y + mini.height);
    expect(mini.y + mini.height).toBeLessThanOrEqual(day.y);
    expect(weekday.y).toBeGreaterThanOrEqual(day.y + day.height - 1);
    expect(weekday.y - day.y - day.height).toBeLessThan(20);
    expect(lunar.y).toBeLessThan(weather.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `test-results/weather-paper-${width}.png`, fullPage: true });
  }
});

test('Frosted Calendar shows today above air quality and tomorrow, with live readings and an offline fallback', async ({ page, context }) => {
  await prepare(page, 'frosted');
  await page.emulateMedia({ colorScheme: 'light' });
  let isDay = 1;
  let rainCode = 61;
  let probability: number | null = 40;
  let airOffline = false;
  let includeTrend = true;
  const temperatures = [20, 19, 19, 18, 18, 18, 19, 20, 22, 24, 25, 26, 26, 26, 25, 24, 23, 22, 22, 21, 21, 20, 20, 19];
  await context.route('https://api.open-meteo.com/**', route => {
    const data = forecast();
    expect(new URL(route.request().url()).searchParams.get('hourly')).toBe('temperature_2m');
    return route.fulfill({ json: {
      ...data,
      current: { ...data.current, is_day: isDay },
      daily: { ...data.daily, weather_code: [2, rainCode], precipitation_probability_max: [10, probability] },
      hourly_units: includeTrend ? { temperature_2m: '°C' } : undefined,
      hourly: includeTrend ? {
        time: temperatures.map((_, hour) => `${data.daily.time[0]}T${String(hour).padStart(2, '0')}:00`),
        temperature_2m: temperatures,
      } : undefined,
    } });
  });
  await context.route('https://air-quality-api.open-meteo.com/**', route => {
    const request = new URL(route.request().url());
    expect(request.searchParams.get('current')).toBe('uv_index,us_aqi');
    expect(request.searchParams.get('timezone')).toBe('Asia/Taipei');
    return airOffline ? route.abort() : route.fulfill({ json: {
      timezone: 'Asia/Taipei', current: { time: '2026-10-20T08:30', uv_index: 2.4, us_aqi: 62 },
    } });
  });
  await page.goto('/newtab.html');
  const panel = page.getByRole('region', { name: '今日與明日天氣', exact: true });
  await expect(panel.locator('#weather-now-temperature')).toHaveText('26°C');
  await expect(panel.locator('#weather-next-temperature')).toHaveText('22–27°C');
  await expect(panel.locator('#weather-now-condition')).toHaveText('多雲時晴');
  await expect(panel.locator('#weather-next-condition')).toHaveText('有小雨');
  const today = panel.locator('article').filter({ hasText: '今日即時' });
  const chart = today.getByRole('img', { name: '今日逐時氣溫，最低 18°C，最高 26°C' });
  const marker = today.locator('#weather-temperature-marker');
  await expect(chart).toBeVisible();
  await expect(chart.locator('path')).toHaveAttribute('d', /^M.*L/);
  await expect(marker).toBeVisible();
  await expect(marker).toHaveCSS('background-color', 'rgb(200, 40, 32)');
  const tomorrow = panel.locator('article').filter({ hasText: '明日預報' });
  const environment = panel.locator('#weather-environment');
  await expect(environment.locator('#weather-uv-index')).toHaveText('2.4');
  await expect(environment.locator('#weather-uv-level')).toHaveText('低量級');
  await expect(environment.locator('#weather-uv-level')).toHaveAttribute('data-color', 'green');
  await expect(environment.locator('#weather-air-index')).toHaveText('62');
  await expect(environment.locator('#weather-air-level')).toHaveText('普通');
  await expect(environment.locator('#weather-air-level')).toHaveAttribute('data-color', 'yellow');
  await expect(panel.getByRole('link', { name: 'CAMS' })).toBeVisible();
  const todayIcon = today.locator('img');
  const tomorrowIcon = tomorrow.locator('img');
  await expect(todayIcon).toHaveAttribute('src', './icons/weather/partly-cloudy-day.svg');
  await expect(tomorrowIcon).toHaveAttribute('src', './icons/weather/light-rain.svg');
  const month = page.locator('#month-view');
  const history = page.locator('#history-section');

  for (const width of [1680, 1366, 1024, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const calendarBox = (await month.boundingBox())!;
    const weatherBox = (await panel.boundingBox())!;
    const todayBox = (await today.boundingBox())!;
    const trendBox = (await chart.boundingBox())!;
    const markerBox = (await marker.boundingBox())!;
    const tomorrowBox = (await tomorrow.boundingBox())!;
    const environmentBox = (await environment.boundingBox())!;
    const historyBox = (await history.boundingBox())!;
    if (width >= 1200) {
      expect(weatherBox.x).toBeGreaterThan(calendarBox.x + calendarBox.width);
      expect(weatherBox.y).toBe(calendarBox.y);
    } else {
      expect(weatherBox.x).toBe(calendarBox.x);
      expect(weatherBox.y).toBeGreaterThan(calendarBox.y + calendarBox.height);
    }
    expect(environmentBox.x).toBe(todayBox.x);
    expect(trendBox.y).toBeGreaterThan((await today.locator('#weather-now-condition').boundingBox())!.y);
    expect(trendBox.width).toBeGreaterThan(todayBox.width * .8);
    expect(markerBox.width).toBe(7);
    expect(markerBox.height).toBe(markerBox.width);
    expect(tomorrowBox.x).toBeGreaterThan(environmentBox.x + environmentBox.width);
    expect(tomorrowBox.y).toBe(environmentBox.y);
    expect(tomorrowBox.x + tomorrowBox.width).toBeCloseTo(todayBox.x + todayBox.width, 0);
    expect(tomorrowBox.y).toBeGreaterThan(todayBox.y + todayBox.height);
    expect(historyBox.y).toBeGreaterThan(weatherBox.y + weatherBox.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }

  const heightWithTrend = (await environment.boundingBox())!.height;
  includeTrend = false;
  await panel.getByRole('button', { name: '更新天氣' }).click();
  await expect(chart).toBeHidden();
  await expect(environment.locator('#weather-environment-status')).toBeEmpty();
  expect((await environment.boundingBox())!.height).toBeCloseTo(heightWithTrend, 0);
  expect((await tomorrow.boundingBox())!.height).toBeCloseTo(heightWithTrend, 0);
  includeTrend = true;

  isDay = 0;
  rainCode = 63;
  airOffline = true;
  await panel.getByRole('button', { name: '更新天氣' }).click();
  await expect(todayIcon).toHaveAttribute('src', './icons/weather/partly-cloudy-night.svg');
  await expect(tomorrowIcon).toHaveAttribute('src', './icons/weather/rain.svg');
  await expect(panel.locator('#weather-next-condition')).toHaveText('有中雨');
  await expect(environment.locator('#weather-environment-status')).toHaveText('顯示上次的環境資料');
  await expect(environment.locator('#weather-uv-index')).toHaveText('2.4');
  for (const icon of [todayIcon, tomorrowIcon]) {
    await expect.poll(() => icon.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  rainCode = 51;
  probability = 0;
  await panel.getByRole('button', { name: '更新天氣' }).click();
  await expect(panel.locator('#weather-next-condition')).toHaveText('有小毛毛雨');
  await expect(panel.locator('#weather-rain')).toBeHidden();

  rainCode = 82;
  probability = null;
  await panel.getByRole('button', { name: '更新天氣' }).click();
  await expect(panel.locator('#weather-next-condition')).toHaveText('強陣雨');
  await expect(panel.locator('#weather-rain')).toBeHidden();

  const options = await context.newPage();
  await options.goto('/options.html');
  await options.getByRole('radio', { name: '暗色', exact: true }).check();
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(marker).toHaveCSS('background-color', 'rgb(255, 105, 97)');
  await expect(tomorrow).toBeVisible();
  await options.locator('#calendar-style').selectOption('traditional');
  await expect(page.locator('.calendar #paper-weather')).toBeVisible();
  await expect(environment).toBeHidden();
  await expect(chart).toBeHidden();
  await options.locator('#calendar-style').selectOption('frosted');
  await expect(page.locator('.frosted-overview #paper-weather')).toBeVisible();
  await expect(chart).toBeVisible();
  await expect(today).toContainText('26°C');
});

test('air readings retry a connection failure and identify an empty provider response', async ({ page, context }) => {
  await prepare(page, 'frosted');
  let airRequests = 0;
  await context.route('https://api.open-meteo.com/**', route => route.fulfill({ json: forecast() }));
  await context.route('https://air-quality-api.open-meteo.com/**', route => {
    airRequests++;
    if (airRequests === 1) return route.abort('timedout');
    const values = airRequests === 2 ? { uv_index: null, us_aqi: null } : { uv_index: 0, us_aqi: 45 };
    return route.fulfill({ json: { timezone: 'Asia/Taipei', current: { time: '2026-10-20T08:00', ...values } } });
  });
  await page.goto('/newtab.html');
  const status = page.locator('#weather-environment-status');
  await expect(status).toHaveText('環境資料連線失敗，稍後重試。');
  await page.clock.fastForward(10_000);
  await expect(status).toHaveText('資料來源暫未提供讀值');
  await expect(page.locator('#weather-air-index')).toHaveText('—');
  await expect(page.locator('#weather-air-level')).toBeHidden();
  await expect(page.locator('#weather-uv-level')).toBeHidden();
  await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  expect(airRequests).toBe(2);

  await page.getByRole('button', { name: '更新天氣' }).click();
  await expect(page.locator('#weather-uv-index')).toHaveText('0');
  await expect(page.locator('#weather-air-index')).toHaveText('45');
  await expect(page.locator('#weather-air-level')).toHaveText('良好');
  await expect(status).toBeEmpty();
});

test('weather refreshes after ten minutes, shares cache, persists cities and keeps stale data on error', async ({ page, context }) => {
  await prepare(page); let requests = 0, offline = false;
  await context.route('https://api.open-meteo.com/**', route => {
    requests++;
    return offline ? route.abort() : route.fulfill({ json: forecast() });
  });
  await page.goto('/newtab.html');
  await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  expect(requests).toBe(1);
  await page.reload(); await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  expect(requests).toBe(1);
  await page.clock.fastForward(10 * 60 * 1000);
  await expect.poll(() => requests).toBe(2);
  const options = await context.newPage();
  await options.goto('/options.html');
  await options.locator('#weather-location').selectOption('tainan');
  await expect.poll(() => requests).toBe(3);
  await options.reload(); await expect(options.locator('#weather-location')).toHaveValue('tainan');
  await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  offline = true; await page.locator('#weather-refresh').click();
  await expect(page.locator('#weather-status')).toContainText('更新失敗');
  await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  for (const style of ['classic', 'modern', 'workspace', 'reading', 'linen']) {
    await options.locator('#calendar-style').selectOption(style);
    await expect(page.locator('html')).toHaveAttribute('data-style', style);
    await expect(page.locator('#paper-weather')).toBeVisible();
    await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
    await expect(page.locator('#weather-environment')).toBeHidden();
  }
  await options.getByRole('tab', { name: '內容', exact: true }).click();
  await options.locator('#show-weather').uncheck();
  await expect(page.locator('#paper-weather')).toBeHidden();
  const before = requests;
  await page.clock.fastForward(20 * 60 * 1000);
  expect(requests).toBe(before);
});

test('short trips retain Taiwan calendar while GPS clock and overseas calendar use local dates', async ({ page, context }) => {
  await prepare(page);
  await context.route('https://api.open-meteo.com/**', route => route.fulfill({ json: forecast(new URL(route.request().url()).searchParams.get('longitude') === '-118.2437' ? 'America/Los_Angeles' : 'Asia/Taipei') }));
  await page.goto('/newtab.html');
  const options = await context.newPage();
  await options.goto('/options.html');
  await enterGps(options, page);
  await expect(page.locator('#weather-status')).toContainText('更新');
  await expect(page.locator('#day')).toHaveText('20');
  await options.locator('#calendar-mode').selectOption('travel');
  await options.locator('#travel-clock').selectOption('gps');
  await expect(page.locator('#digital-clock')).toHaveText(/17:30:/);
  await expect(page.locator('.clock-caption')).toContainText('America/Los_Angeles');
  await expect(page.locator('#day')).toHaveText('20');
  await expect(page.locator('#lunar')).toBeVisible();
  await options.locator('#calendar-style').selectOption('modern');
  await options.locator('#weather-gps-edit').click();
  await expect(options.locator('#weather-latitude')).toHaveValue('34.0522');
  await options.locator('#weather-gps-cancel').click();
  await expect(page.locator('#digital-clock')).toHaveText(/17:30:/);
  await options.locator('#travel-clock').selectOption('taiwan');
  await expect(page.locator('#digital-clock')).toHaveText(/08:30:/);
  await options.locator('#calendar-mode').selectOption('international');
  await options.locator('#calendar-timezone').selectOption('America/Los_Angeles');
  await expect(page.locator('#day')).toHaveText('19');
  await expect(page.locator('#year')).toHaveText('2026');
  await expect(page.locator('#lunar')).toBeHidden();
  await expect(page.locator('.season')).toBeHidden();
  await expect(page.locator('#festivals')).toBeHidden();
  await page.reload();
  await expect(page.locator('#day')).toHaveText('19');
  await options.reload();
  await expect(options.locator('#weather-location')).toHaveValue('gps');
  await expect(options.locator('#calendar-mode')).toHaveValue('international');
});

test('a slow response for the previous city cannot replace the selected GPS forecast', async ({ page, context }) => {
  await prepare(page);
  let release!: () => void;
  const pending = new Promise<void>(resolve => release = resolve);
  let started = false;
  await context.route('https://api.open-meteo.com/**', async route => {
    if (new URL(route.request().url()).searchParams.get('longitude') !== '-118.2437') {
      started = true; await pending;
      await route.fulfill({ json: forecast() }).catch(() => {});
    } else await route.fulfill({ json: { ...forecast('America/Los_Angeles'), current: { ...forecast('America/Los_Angeles').current, temperature_2m: 17 } } });
  });
  await page.goto('/newtab.html');
  await expect.poll(() => started).toBe(true);
  const options = await context.newPage();
  await options.goto('/options.html');
  await enterGps(options, page);
  await expect(page.locator('#weather-now-temperature')).toHaveText('17°C');
  release();
  await expect(options.locator('#weather-location')).toHaveValue('gps');
  await expect(page.locator('#weather-now-temperature')).toHaveText('17°C');
});

test('invalid GPS is rejected and an empty offline state remains usable', async ({ page, context }) => {
  await prepare(page);
  await context.route('https://api.open-meteo.com/**', route => route.abort());
  await page.goto('/newtab.html');
  await expect(page.locator('#weather-status')).toContainText('無法取得天氣');
  await expect(page.locator('#weather-days')).toBeHidden();
  const options = await context.newPage();
  await options.goto('/options.html');
  await options.locator('#weather-location').selectOption('gps');
  await options.locator('#weather-latitude').fill('95');
  await options.locator('#weather-longitude').fill('0');
  await options.locator('#weather-gps-form button[type=submit]').click();
  expect(await options.locator('#weather-latitude').evaluate((input: HTMLInputElement) => input.validity.rangeOverflow)).toBe(true);
  await options.locator('#weather-gps-cancel').click();
  await expect(options.locator('#weather-location')).toHaveValue('taipei');
  await expect(page.locator('#weather-refresh')).toBeEnabled();
});

test('Taiwan districts are selected in Settings, use distinct coordinates and persist', async ({ page, context }) => {
  await prepare(page);
  const requests: URL[] = [];
  await context.route('https://api.open-meteo.com/**', route => {
    requests.push(new URL(route.request().url()));
    return route.fulfill({ json: forecast() });
  });
  await page.goto('/newtab.html');
  await expect(page.locator('#weather-now-temperature')).toHaveText('26°C');
  const options = await context.newPage();
  await options.goto('/options.html');
  await options.locator('#weather-location').selectOption('new-taipei');
  await expect(options.locator('#weather-district option')).toHaveCount(29);
  await expect(options.locator('#weather-district')).toHaveValue('6500100');
  await expect.poll(() => requests.length).toBe(2);
  const banqiao = requests[1].searchParams.get('latitude');
  await options.locator('#weather-district').selectOption('6501000');
  await expect(page.locator('#weather-location-name')).toHaveText('新北市 淡水區');
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2].searchParams.get('latitude')).not.toBe(banqiao);
  await page.reload();
  await expect(page.locator('#weather-location-name')).toHaveText('新北市 淡水區');
  await options.reload();
  await expect(options.locator('#weather-district')).toHaveValue('6501000');
  await options.setViewportSize({ width: 360, height: 800 });
  expect(await options.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await options.locator('#weather-location').selectOption('gps');
  await expect(options.locator('#weather-district-field')).toBeHidden();
  await expect(options.locator('#weather-latitude')).toBeVisible();
  expect(await options.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

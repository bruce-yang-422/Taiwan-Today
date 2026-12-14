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
async function prepare(page: Page) {
  await page.clock.install({ time: new Date('2026-10-20T00:30:00Z') });
  await page.addInitScript(() => {
    if (!localStorage.getItem('preferences')) localStorage.setItem('preferences', JSON.stringify({ style: 'traditional' }));
  });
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
  await expect(page.locator('#weather-rain')).toHaveText('降雨 40%');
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
  await options.locator('#calendar-style').selectOption('modern');
  await expect(page.locator('html')).toHaveAttribute('data-style', 'modern');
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

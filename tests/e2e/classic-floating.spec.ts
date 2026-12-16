import { test, expect } from '@playwright/test';

test('classic aligns weather and todo cards to header edges, supports free drag, persists and resets via icon', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-16T16:10:00+08:00') });
  await page.addInitScript(() => {
    localStorage.setItem('preferences', JSON.stringify({ style: 'classic', appearance: 'dark' }));
  });
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: {
    timezone: 'Asia/Taipei',
    current_units: { temperature_2m: '°C' },
    daily_units: { temperature_2m_min: '°C', temperature_2m_max: '°C' },
    current: { time: '2026-12-16T16:10', temperature_2m: 22.1, weather_code: 2, is_day: 1 },
    daily: { time: ['2026-12-16', '2026-12-17'], weather_code: [2, 61], temperature_2m_min: [19, 19], temperature_2m_max: [22, 22], precipitation_probability_max: [10, 34] },
  } }));

  await page.setViewportSize({ width: 2560, height: 1214 });
  await page.goto('/newtab.html');
  await expect(page.locator('#weather-now-temperature')).toHaveText('22°C');
  await page.locator('#todo-panel').evaluate((panel: HTMLDetailsElement) => { panel.open = true; });

  const brandBox = (await page.locator('header .brand').boundingBox())!;
  const actionsBox = (await page.locator('header .header-actions').boundingBox())!;
  const weatherStart = (await page.locator('#paper-weather').boundingBox())!;
  const todoStart = (await page.locator('.todo-note').boundingBox())!;

  expect(Math.abs(weatherStart.x - brandBox.x)).toBeLessThanOrEqual(2);
  expect(Math.abs((todoStart.x + todoStart.width) - (actionsBox.x + actionsBox.width))).toBeLessThanOrEqual(2);
  expect(Math.abs(weatherStart.y - todoStart.y)).toBeLessThanOrEqual(2);
  await expect(page.locator('#classic-layout-reset')).toBeHidden();
  await expect(page.locator('#paper-weather .classic-reset-pos')).toBeHidden();
  await expect(page.locator('.todo-note .classic-reset-pos')).toBeHidden();

  await page.screenshot({ path: 'C:/Users/User/.gemini/antigravity/brain/c99fadf7-6fab-4549-b0fd-d9a1d3aa4e8b/scratch/classic-ultrawide-aligned.png' });

  // Drag weather card down-right
  const weatherHandle = (await page.locator('#paper-weather .weather-heading strong').boundingBox())!;
  await page.mouse.move(weatherHandle.x + 20, weatherHandle.y + 8);
  await page.mouse.down();
  await page.mouse.move(weatherHandle.x + 140, weatherHandle.y + 128, { steps: 8 });
  await page.mouse.up();

  const weatherMoved = (await page.locator('#paper-weather').boundingBox())!;
  expect(weatherMoved.x).toBeGreaterThan(weatherStart.x + 90);
  expect(weatherMoved.y).toBeGreaterThan(weatherStart.y + 90);
  await expect(page.locator('#paper-weather .classic-reset-pos')).toBeVisible();
  await expect(page.locator('#classic-layout-reset')).toBeVisible();

  // Drag todo card down-left without collapsing the open details panel
  const todoHandle = (await page.locator('.todo-note summary').boundingBox())!;
  await page.mouse.move(todoHandle.x + 60, todoHandle.y + todoHandle.height / 2);
  await page.mouse.down();
  await page.mouse.move(todoHandle.x - 100, todoHandle.y + 180, { steps: 8 });
  await page.mouse.up();

  const todoMoved = (await page.locator('.todo-note').boundingBox())!;
  expect(todoMoved.x).toBeLessThan(todoStart.x - 100);
  expect(todoMoved.y).toBeGreaterThan(todoStart.y + 120);
  await expect(page.locator('#todo-panel')).toHaveAttribute('open', '');
  await expect(page.locator('.todo-note .classic-reset-pos')).toBeVisible();

  await page.screenshot({ path: 'C:/Users/User/.gemini/antigravity/brain/c99fadf7-6fab-4549-b0fd-d9a1d3aa4e8b/scratch/classic-ultrawide-dragged.png' });

  // Drag weather card far past the left edge — stays completely inside visible viewport
  const weatherHandle2 = (await page.locator('#paper-weather .weather-heading strong').boundingBox())!;
  await page.mouse.move(weatherHandle2.x + 20, weatherHandle2.y + 8);
  await page.mouse.down();
  await page.mouse.move(-400, -200, { steps: 6 });
  await page.mouse.up();
  const weatherEdge = (await page.locator('#paper-weather').boundingBox())!;
  expect(weatherEdge.x).toBeGreaterThanOrEqual(0);
  expect(weatherEdge.y).toBeGreaterThanOrEqual(0);

  // Shrink window — dragged cards remain inside visible viewport
  await page.setViewportSize({ width: 1280, height: 800 });
  const weatherShrunk = (await page.locator('#paper-weather').boundingBox())!;
  const todoShrunk = (await page.locator('.todo-note').boundingBox())!;
  expect(weatherShrunk.x).toBeGreaterThanOrEqual(0);
  expect(weatherShrunk.x + weatherShrunk.width).toBeLessThanOrEqual(1280);
  expect(todoShrunk.x).toBeGreaterThanOrEqual(0);
  expect(todoShrunk.x + todoShrunk.width).toBeLessThanOrEqual(1280);
  await page.setViewportSize({ width: 2560, height: 1214 });

  // Persist across reload
  await page.reload();
  await expect(page.locator('#classic-layout-reset')).toBeVisible();
  const weatherReloaded = (await page.locator('#paper-weather').boundingBox())!;
  expect(Math.abs(weatherReloaded.x - weatherEdge.x)).toBeLessThanOrEqual(2);

  // Per-card reset restores weather card only
  await page.locator('#paper-weather .classic-reset-pos').click();
  await expect(page.locator('#paper-weather .classic-reset-pos')).toBeHidden();
  await expect(page.locator('#classic-layout-reset')).toBeVisible();
  await expect.poll(async () => Math.abs((await page.locator('#paper-weather').boundingBox())!.x - weatherStart.x)).toBeLessThanOrEqual(2);

  // Header shortcut icon restores remaining moved card(s)
  await page.locator('#classic-layout-reset').click();
  await expect(page.locator('#classic-layout-reset')).toBeHidden();
  await expect(page.locator('.todo-note .classic-reset-pos')).toBeHidden();
  await expect.poll(async () => Math.abs((await page.locator('.todo-note').boundingBox())!.x - todoStart.x)).toBeLessThanOrEqual(2);
});

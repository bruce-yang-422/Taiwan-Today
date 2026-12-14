import { test, expect } from '@playwright/test';

test('Google app launcher supports keyboard, dismissal and mobile layouts', async ({ page, context }) => {
  await page.goto('/newtab.html');
  const toggle = page.getByRole('button', { name: 'Google 應用程式', exact: true });
  const panel = page.getByRole('navigation', { name: 'Google 常用應用程式' });
  await toggle.focus(); await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  const links = panel.locator('a');
  await expect(links).toHaveCount(41);
  expect(await links.evaluateAll(items => items.slice(0, 3).map(a => (a as HTMLAnchorElement).href))).toEqual(['https://mail.google.com/', 'https://drive.google.com/', 'https://calendar.google.com/']);
  await expect(page.locator('.google-quick-links a')).toHaveCount(3);
  await expect.poll(() => panel.locator('img').evaluateAll(images => images.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await expect(links.last()).toHaveAttribute('href', 'https://www.blogger.com/');
  await page.keyboard.press('Tab'); await expect(links.first()).toBeFocused();
  await page.keyboard.press('Escape'); await expect(panel).toBeHidden(); await expect(toggle).toBeFocused();
  await toggle.click(); await page.locator('#day').click(); await expect(panel).toBeHidden();

  const options = await context.newPage();
  await options.goto('/options.html');
  await page.setViewportSize({ width: 360, height: 800 });
  for (const style of ['classic', 'modern', 'traditional', 'workspace', 'reading']) {
    await options.getByLabel('日曆樣式').selectOption(style);
    await expect(page.locator('html')).toHaveAttribute('data-style', style);
    await toggle.click(); await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.keyboard.press('Escape');
  }
});

test('Google apps order, per-app toggles, master switch and reset persist and sync from backend', async ({ page, context }) => {
  await page.goto('/newtab.html');
  const other = await context.newPage();
  await other.goto('/newtab.html');

  const [options] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('#settings-open').click(),
  ]);
  await options.waitForLoadState('domcontentloaded');
  await options.getByRole('tab', { name: 'Google 應用程式', exact: true }).click();
  await expect(options.locator('#google-apps-settings-summary')).toHaveText('已開啟 41 / 41 項');
  await expect(options.locator('#google-apps-settings-list li .order-index').first()).toHaveText('1');
  await expect(options.locator('#google-apps-settings-list li .order-index').last()).toHaveText('41');

  // Disable Gmail and move YouTube to the top
  await options.locator('#google-app-gmail').uncheck();
  await expect(options.locator('#google-apps-settings-fieldset')).toBeEnabled();
  for (let i = 0; i < 3; i++) {
    await options.locator('#google-app-youtube--1').click();
    await expect(options.locator('#google-apps-settings-fieldset')).toBeEnabled();
  }
  await expect(options.locator('#google-apps-settings-list li').first()).toHaveAttribute('data-service', 'youtube');
  await expect(options.locator('#google-apps-settings-list li .order-index').first()).toHaveText('1');

  // Filter search works
  await options.locator('#google-apps-filter').fill('NotebookLM');
  await expect(options.locator('#google-apps-settings-list li')).toHaveCount(1);
  await expect(options.locator('#google-apps-settings-list li').first()).toHaveAttribute('data-service', 'notebooklm');
  await options.locator('#google-apps-filter').fill('');
  await expect(options.locator('#google-apps-settings-list li')).toHaveCount(41);

  // Verify updated launcher, top-3 quick links, cross-tab sync and reload persistence
  for (const target of [page, other]) {
    await expect(target.locator('.google-quick-links a')).toHaveCount(3);
    expect(await target.locator('.google-quick-links a').evaluateAll(items => items.map(a => (a as HTMLElement).dataset.service))).toEqual(['youtube', 'drive', 'calendar']);
    await target.getByRole('button', { name: 'Google 應用程式', exact: true }).click();
    await expect(target.locator('#google-apps-panel a')).toHaveCount(40);
    await expect(target.locator('#google-apps-panel a').first()).toHaveAttribute('data-service', 'youtube');
    await expect(target.locator('#google-apps-panel a[data-service=gmail]')).toHaveCount(0);
    await target.keyboard.press('Escape');
  }

  await page.reload();
  expect(await page.locator('.google-quick-links a').evaluateAll(items => items.map(a => (a as HTMLElement).dataset.service))).toEqual(['youtube', 'drive', 'calendar']);

  // Master display switch hides launcher and quick links without losing custom settings
  await options.getByRole('tab', { name: '內容', exact: true }).click();
  await options.locator('#show-google-apps').uncheck();
  await expect(options.locator('#display-options')).toBeEnabled();
  await expect(page.locator('.google-apps')).toBeHidden();
  await expect(page.locator('.google-quick-links')).toBeHidden();
  await expect(other.locator('.google-apps')).toBeHidden();

  await options.locator('#show-google-apps').check();
  await expect(options.locator('#display-options')).toBeEnabled();
  await expect(page.locator('.google-apps')).toBeVisible();

  // Reset defaults restores all 41 apps and original order
  await options.getByRole('tab', { name: 'Google 應用程式', exact: true }).click();
  await expect(options.locator('#google-apps-settings-summary')).toHaveText('已開啟 40 / 41 項');
  await options.locator('#google-apps-reset').click();
  await expect(options.locator('#google-apps-settings-fieldset')).toBeEnabled();
  await expect(options.locator('#google-apps-settings-summary')).toHaveText('已開啟 41 / 41 項');
  expect(await page.locator('.google-quick-links a').evaluateAll(items => items.map(a => (a as HTMLElement).dataset.service))).toEqual(['gmail', 'drive', 'calendar']);

  // Write failure rolls back cleanly
  await options.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('quota'); }; });
  await options.locator('#google-app-gmail').click();
  await expect(options.locator('#google-app-gmail')).toBeChecked();
  await expect(options.locator('#google-apps-settings-status')).toContainText('無法儲存');
});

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
  for (const style of ['classic', 'modern', 'traditional', 'workspace', 'frosted', 'reading', 'linen']) {
    await options.getByLabel('日曆樣式').selectOption(style);
    await expect(page.locator('html')).toHaveAttribute('data-style', style);
    await toggle.click(); await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.keyboard.press('Escape');
  }
});

test('Frosted Calendar header controls align with the calendar window across viewport sizes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('preferences', JSON.stringify({ style: 'frosted' })));
  await page.goto('/newtab.html');
  await expect(page.locator('html')).toHaveAttribute('data-style', 'frosted');

  for (const width of [2560, 1440, 1024, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const brand = (await page.locator('header .brand').boundingBox())!;
    const actions = (await page.locator('header .header-actions').boundingBox())!;
    const calendar = (await page.locator('.concept-shell').boundingBox())!;
    expect(brand.x).toBeCloseTo(calendar.x, 0);
    expect(actions.x + actions.width).toBeCloseTo(calendar.x + calendar.width, 0);
  }
});

test('Frosted Calendar app menu receives clicks above the calendar and weather', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('preferences', JSON.stringify({ style: 'frosted', appearance: 'dark' })));
  await page.goto('/newtab.html');
  await expect(page.locator('html')).toHaveAttribute('data-style', 'frosted');
  const toggle = page.getByRole('button', { name: 'Google 應用程式', exact: true });
  const panel = page.getByRole('navigation', { name: 'Google 常用應用程式' });
  const links = panel.getByRole('link');

  for (const [width, height] of [[1920, 1080], [1920, 1200], [1280, 640], [360, 800]]) {
    await test.step(`${width}×${height}`, async () => {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      await toggle.click();
      await expect(panel).toBeInViewport({ ratio: 1 });
      for (const atEnd of [false, true]) {
        await panel.evaluate((element, atEnd) => { element.scrollTop = atEnd ? element.scrollHeight : 0; }, atEnd);
        const link = atEnd ? links.last() : links.first();
        await expect.poll(() => link.evaluate(element => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        })).toBe(true);
      }
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
      await expect(toggle).toBeFocused();
    });
  }
});

test('Google app order, visibility, bulk actions and reset persist and sync from settings', async ({ page, context }) => {
  await page.goto('/newtab.html');
  const other = await context.newPage();
  await other.goto('/newtab.html');

  const [options] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('#settings-open').click(),
  ]);
  await options.waitForLoadState('domcontentloaded');
  await options.getByRole('tab', { name: 'Google 應用程式', exact: true }).click();
  const enableAll = options.getByRole('button', { name: '全部開啟', exact: true });
  const disableAll = options.getByRole('button', { name: '全部取消', exact: true });
  const reset = options.getByRole('button', { name: '恢復預設', exact: true });
  const summary = options.locator('#google-apps-settings-summary');
  const status = options.locator('#google-apps-settings-status');
  await expect(enableAll).toBeDisabled();
  await expect(disableAll).toBeEnabled();
  await expect(reset).toBeDisabled();
  await expect(summary).toHaveText('已開啟 41 / 41 項');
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

  // Bulk changes apply to every app while search is active.
  await options.getByRole('tab', { name: 'Google 應用程式', exact: true }).click();
  await expect(summary).toHaveText('已開啟 40 / 41 項');
  const filter = options.getByRole('searchbox', { name: '搜尋 Google 服務' });
  await filter.fill('NotebookLM');
  await disableAll.press('Enter');
  await expect(summary).toHaveText('已開啟 0 / 41 項');
  await expect(status).toHaveText('已取消勾選所有 Google 應用程式。');
  await expect(disableAll).toBeDisabled();
  await expect(disableAll).toBeFocused();
  await expect(filter).toHaveValue('NotebookLM');
  await expect(options.getByRole('checkbox', { name: 'NotebookLM' })).not.toBeChecked();
  for (const target of [page, other]) await expect(target.locator('.google-quick-links')).toBeHidden();

  await page.reload();
  await page.getByRole('button', { name: 'Google 應用程式', exact: true }).click();
  await expect(page.locator('#google-apps-panel')).toContainText('目前沒有已啟用的 Google 應用程式');

  await enableAll.click();
  await expect(summary).toHaveText('已開啟 41 / 41 項');
  await expect(enableAll).toBeDisabled();
  await expect(reset).toBeEnabled();
  await expect(options.getByRole('checkbox', { name: 'NotebookLM' })).toBeChecked();
  await expect(page.locator('.google-quick-links a').first()).toHaveAttribute('data-service', 'youtube');

  // Reset is still available when every app is enabled and only the order differs.
  await reset.click();
  await expect(status).toHaveText('已恢復 Google 應用程式的預設顯示與排序。');
  await expect(reset).toBeDisabled();
  await expect(filter).toHaveValue('NotebookLM');
  await filter.clear();
  await expect(options.locator('#google-apps-settings-list li').first()).toHaveAttribute('data-service', 'gmail');
  await expect(page.locator('.google-quick-links a').first()).toHaveAttribute('data-service', 'gmail');

  // Write failure rolls back cleanly
  await options.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('quota'); }; });
  await options.locator('#google-app-gmail').click();
  await expect(options.locator('#google-app-gmail')).toBeChecked();
  await expect(options.locator('#google-apps-settings-status')).toContainText('無法儲存');
});

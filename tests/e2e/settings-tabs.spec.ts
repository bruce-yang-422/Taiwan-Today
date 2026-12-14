import { test, expect } from '@playwright/test';
import manifest from '../../manifest.json' with { type: 'json' };

test('settings open in a dedicated backend page and remain usable on laptop and mobile', async ({ page, context }) => {
  await page.goto('/newtab.html');
  const [optionsPage] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('#settings-open').click(),
  ]);
  await optionsPage.waitForLoadState('domcontentloaded');
  await expect(optionsPage).toHaveURL(/\/options\.html$/);
  await expect(optionsPage.getByRole('tab', { name: '外觀', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(optionsPage.getByLabel('日曆樣式')).toBeVisible();
  await expect(optionsPage.locator('#personal-history-file')).toBeHidden();

  await optionsPage.getByRole('tab', { name: '外觀', exact: true }).focus();
  await optionsPage.keyboard.press('ArrowRight');
  await expect(optionsPage.getByLabel('每日一句分類')).toBeVisible();
  await expect(optionsPage.locator('#history-sources')).toBeVisible();
  const contentPanel = optionsPage.locator('#settings-panel-content');
  await expect(contentPanel).toHaveCSS('grid-template-columns', /^\S+ \S+$/);

  await optionsPage.keyboard.press('ArrowRight');
  await expect(optionsPage.locator('#google-apps-settings-list li')).toHaveCount(41);

  await optionsPage.setViewportSize({ width: 2560, height: 1214 });
  const sidebarBox = (await optionsPage.locator('.options-sidebar').boundingBox())!;
  const mainBox = (await optionsPage.locator('.options-main').boundingBox())!;
  expect(mainBox.x - (sidebarBox.x + sidebarBox.width)).toBeLessThanOrEqual(40);
  expect(sidebarBox.x).toBeGreaterThan(500);
  const firstTile = (await optionsPage.locator('#google-apps-settings-list li').first().boundingBox())!;
  expect(firstTile.width).toBeLessThanOrEqual(260);

  await optionsPage.keyboard.press('End');
  await expect(optionsPage.locator('#about-version')).toHaveText(manifest.version);

  for (const viewport of [{ width: 1366, height: 768 }, { width: 360, height: 640 }]) {
    await optionsPage.setViewportSize(viewport);
    for (const name of ['外觀', '內容', 'Google 應用程式', '資料管理', '關於']) {
      await optionsPage.getByRole('tab', { name, exact: true }).click();
      await expect(optionsPage.getByRole('tabpanel')).toHaveCount(1);
      expect(await optionsPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }

  await optionsPage.getByRole('tab', { name: '內容', exact: true }).click();
  await expect(contentPanel).toHaveCSS('grid-template-columns', /^\S+$/);
  await optionsPage.getByRole('tab', { name: '資料管理', exact: true }).click();
  await expect(optionsPage.locator('#personal-history-file')).toBeVisible();
  await expect(optionsPage.getByRole('link', { name: /前往官網下載範本/ })).toHaveAttribute('href', 'https://today.stack-base.com/#templates');
});

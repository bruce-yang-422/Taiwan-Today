import { test, expect } from '@playwright/test';

test('history source priorities and enabled flags persist, sync, and recover on write failure', async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-09-21T12:00:00+08:00') });
  await page.goto('/newtab.html');
  await page.evaluate(() => localStorage.setItem('personalHistory', JSON.stringify([{ date: '09-21', year: 2010, title: '私人旅行紀事', summary: '家庭旅行', region: '國際' }])));
  await page.reload();
  const other = await context.newPage();
  await other.clock.install({ time: new Date('2026-09-21T12:00:00+08:00') });
  await other.goto('/newtab.html');
  const options = await context.newPage();
  await options.goto('/options.html');
  await options.getByRole('tab', { name: '內容', exact: true }).click();

  await expect(page.locator('#history h3').first()).toHaveText('私人旅行紀事');
  expect(await options.locator('#history-sources-list li').evaluateAll(rows => rows.map(r => (r as HTMLElement).dataset.source))).toEqual(['personal', 'taiwan', 'world', 'tech', 'entertainment']);
  for (let i = 0; i < 2; i++) {
    await options.getByRole('button', { name: '上移 國際', exact: true }).click();
    await expect(options.locator('#history-sources')).toBeEnabled();
  }
  await expect(page.locator('#history h3').first()).toContainText('法國國民公會');
  await expect(other.locator('#history h3').first()).toContainText('法國國民公會');
  await page.reload();
  await expect(page.locator('#history h3').first()).toContainText('法國國民公會');

  await options.locator('#history-source-world').uncheck();
  await expect(options.locator('#history-sources')).toBeEnabled();
  await expect(page.locator('#history h3').first()).toHaveText('私人旅行紀事');
  await expect(page.locator('#history')).not.toContainText('法國國民公會');
  for (const id of ['personal', 'taiwan']) {
    await options.locator(`#history-source-${id}`).uncheck();
    await expect(options.locator('#history-sources')).toBeEnabled();
  }
  await expect(page.locator('#history')).toContainText('目前沒有可顯示的紀事');
  await expect(page.locator('#history-expansion')).toBeHidden();
  await options.locator('#history-source-personal').check();
  await expect(options.locator('#history-sources')).toBeEnabled();
  await expect(page.locator('#history h3').first()).toHaveText('私人旅行紀事');

  await options.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('quota'); }; });
  await options.locator('#history-source-personal').click();
  await expect(options.locator('#history-source-personal')).toBeChecked();
  await expect(page.locator('#history h3').first()).toHaveText('私人旅行紀事');
  await expect(options.locator('#status')).toContainText('無法儲存');
});

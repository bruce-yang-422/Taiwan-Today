import { test, expect } from '@playwright/test';

test('shared display switches persist across styles and tabs without deleting data', async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-09-21T12:00:00+08:00') });
  await page.goto('/newtab.html');
  const other = await context.newPage();
  await other.goto('/newtab.html');
  const options = await context.newPage();
  await options.goto('/options.html');

  const widgets = [['show-history', '.history-section'], ['show-quote', '#daily-quote'], ['show-todos', '.todo-note']] as const;
  for (const style of ['classic', 'modern', 'traditional', 'workspace', 'frosted', 'reading']) {
    await options.getByRole('tab', { name: '外觀', exact: true }).click();
    await options.locator('#calendar-style').selectOption(style);
    await expect(page.locator('html')).toHaveAttribute('data-style', style);
    await options.getByRole('tab', { name: '內容', exact: true }).click();
    await expect(options.locator('#display-options')).toBeEnabled();
    for (const [id] of widgets) {
      await options.locator(`#${id}`).uncheck();
      await expect(options.locator('#display-options')).toBeEnabled();
    }
    await options.locator('#show-second-hand').uncheck();
    await expect(options.locator('#display-options')).toBeEnabled();

    for (const [, selector] of widgets) {
      await expect(page.locator(selector)).toBeHidden();
      await expect(other.locator(selector)).toBeHidden();
    }
    await expect(page.locator('#clock-second')).toHaveCSS('display', 'none');
    await expect(page.locator('#digital-clock')).toHaveText(/12:00:\d{2}/);
    await page.reload();
    for (const [, selector] of widgets) await expect(page.locator(selector)).toBeHidden();

    for (const [id] of widgets) {
      await options.locator(`#${id}`).check();
      await expect(options.locator('#display-options')).toBeEnabled();
    }
    await options.locator('#show-second-hand').check();
    await expect(options.locator('#display-options')).toBeEnabled();

    for (const [, selector] of widgets) await expect(page.locator(selector)).toBeVisible();
    await expect(page.locator('#clock-second')).not.toHaveCSS('display', 'none');
    await expect(page.locator('#history')).toContainText('九二一');
    await expect(page.locator('#daily-quote blockquote')).not.toBeEmpty();
  }

  await options.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('quota'); }; });
  await options.locator('#show-quote').click();
  await expect(options.locator('#show-quote')).toBeChecked();
  await expect(options.locator('#status')).toContainText('無法儲存');
});

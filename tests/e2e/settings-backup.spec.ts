import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('settings backup exports to JSON and restores after confirmation', async ({ page }) => {
  await page.goto('/options.html');
  await page.evaluate(() => {
    localStorage.setItem('preferences', JSON.stringify({ style: 'frosted', appearance: 'dark', weekStart: 1 }));
    localStorage.setItem('weatherLocation', JSON.stringify({ kind: 'city', id: 'tainan' }));
    localStorage.setItem('todos', JSON.stringify([{ id: '1', text: '買牛奶', done: false }]));
  });
  await page.reload();
  await page.getByRole('tab', { name: '資料管理', exact: true }).click();

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#settings-backup-export').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^taiwan-today-settings-\d{8}\.json$/);
  const backup = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(backup).toMatchObject({ app: 'taiwan-today', kind: 'settings', version: 1 });
  expect(backup.data.preferences).toMatchObject({ style: 'frosted', appearance: 'dark', weekStart: 1 });
  expect(backup.data.todos).toBeUndefined();

  await page.evaluate(() => localStorage.clear());
  const file = page.locator('#settings-backup-file');
  await file.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
  await expect(page.locator('#settings-backup-status')).toContainText('不是台灣今日曆的設定備份檔');
  await expect(page.locator('#settings-backup-import')).toBeDisabled();

  await file.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.locator('#settings-backup-preview')).toContainText('天氣地點');
  expect(await page.evaluate(() => localStorage.getItem('preferences'))).toBeNull();
  await page.locator('#settings-backup-import').click();
  await expect(page.locator('#settings-backup-status')).toContainText('已匯入');
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('preferences')))!)).toMatchObject({ style: 'frosted', weekStart: 1 });
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('weatherLocation')))!)).toMatchObject({ kind: 'city', id: 'tainan' });
});

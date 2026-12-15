import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import manifest from '../../manifest.json' with { type: 'json' };
import updateManifest from '../../data/update-manifest.json' with { type: 'json' };

test('permission denial preserves data and a later grant proceeds with the update', async ({ page, context }) => {
  await page.addInitScript(() => {
    let attempts = 0, granted = false;
    Object.defineProperty(window, 'chrome', {
      configurable: true,
      value: {
        runtime: { id: 'test-extension', getURL: (path: string) => `${location.origin}${path}` },
        permissions: {
          request: async () => { granted = ++attempts > 1; return granted; },
          contains: async () => granted,
        },
      },
    });
  });
  const remote = release('授權後更新'); let requests = 0;
  await context.route('https://raw.githubusercontent.com/**', async route => {
    requests++;
    const name = remoteFileName(route.request().url());
    await route.fulfill({ contentType: 'application/json', body: name === 'update-manifest.json' ? JSON.stringify(remote.manifest) : remote.bodies[name] });
  });
  await page.goto('/options.html');
  await page.locator('#settings-tab-data').click();
  await page.locator('#data-update-now').click();
  await expect(page.locator('#data-update-status')).toContainText('未允許 GitHub');
  expect(requests).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('publicDataCache'))).toBeNull();
  await page.locator('#data-update-now').click();
  await expect(page.locator('#data-update-status')).toContainText('資料更新完成');
});

const publishedNames = updateManifest.files.map(file => file.name);
const names = [...publishedNames, 'holidays.json', 'long-holidays.json'];
const remoteFileName = (url: string) => new URL(url).pathname.split('/data/').at(-1)!;
function release(marker: string, invalid = false) {
  const bodies: Record<string, string> = {};
  for (const name of names) {
    const value = JSON.parse(readFileSync(`data/${name}`, 'utf8'));
    if (name === 'history-taiwan.json') for (const entry of value.data) if (entry.date === '09-21') entry.title = marker;
    if (name.startsWith('quotes/')) for (const quote of value) quote.text = marker;
    if (invalid && name === 'festivals.json') value.data[0].calendar = 'execute-code';
    bodies[name] = JSON.stringify(value);
  }
  const files = names.map(name => ({ name, version: '1.2.3', updatedAt: '2026-09-21T00:00:00Z', bytes: Buffer.byteLength(bodies[name]), sha256: createHash('sha256').update(bodies[name]).digest('hex') }));
  const revision = createHash('sha256').update(JSON.stringify(files)).digest('hex');
  return { bodies, manifest: { schemaVersion: 1, version: '1.2.3', updatedAt: '2026-09-21T00:00:00Z', revision, files } };
}

test('public updates commit a complete validated cache and preserve private data offline', async ({ page, context }) => {
  let remote = release('遠端更新紀事'); let fail = false, corrupt = false;
  const requested: string[] = [];
  await context.route('https://raw.githubusercontent.com/**', async route => {
    const name = remoteFileName(route.request().url()); requested.push(name);
    if (fail) { await route.abort(); return; }
    const body = name === 'update-manifest.json' ? JSON.stringify(remote.manifest) : (corrupt ? '{}' : remote.bodies[name]);
    await route.fulfill({ status: body ? 200 : 404, contentType: 'application/json', body: body ?? '{}' });
  });
  await page.clock.install({ time: new Date('2026-09-21T12:00:00+08:00') });
  await page.goto('/newtab.html');
  expect(requested).toEqual([]);
  await page.evaluate(() => localStorage.setItem('personalHistory', JSON.stringify([{ date: '09-21', year: 2000, title: '我的私人成就', summary: '私人摘要', region: '個人' }])));
  await page.reload();

  const options = await context.newPage();
  await options.goto('/options.html');
  await options.locator('#settings-tab-data').click();
  await options.locator('#data-update-now').click();
  await expect(options.locator('#data-update-status')).toHaveText('資料更新完成，已立即套用。');
  await expect(page.locator('#history')).toContainText('遠端更新紀事');
  await expect(page.locator('#history')).toContainText('我的私人成就');
  await expect(page.locator('#daily-quote blockquote')).toHaveText('遠端更新紀事');
  expect(requested.filter(name => name.startsWith('quotes/'))).toEqual(publishedNames.filter(name => name.startsWith('quotes/')));
  expect(requested).not.toContain('history-personal.json');

  const cached = await options.evaluate(() => localStorage.getItem('publicDataCache'));
  const count = requested.length;
  await options.locator('#data-update-now').click();
  await expect(options.locator('#data-update-status')).toHaveText('已是最新資料。');
  expect(requested.length).toBe(count + 1);

  remote = release('不應套用的新內容', true);
  await options.locator('#data-update-now').click();
  await expect(options.locator('#data-update-status')).toContainText('更新未完成');
  expect(await options.evaluate(() => localStorage.getItem('publicDataCache'))).toBe(cached);

  remote = release('另一版'); corrupt = true;
  await options.locator('#data-update-now').click();
  await expect(options.locator('#data-update-status')).toContainText('版本驗證失敗');
  expect(await options.evaluate(() => localStorage.getItem('publicDataCache'))).toBe(cached);

  corrupt = false;
  await options.evaluate(() => { const original = Storage.prototype.setItem; Storage.prototype.setItem = function (key, value) { if (key === 'publicDataCache') throw Error('quota'); return original.call(this, key, value); }; });
  await options.locator('#data-update-now').click();
  await expect(options.locator('#data-update-status')).toContainText('更新未完成');
  await expect(page.locator('#history')).toContainText('遠端更新紀事');

  fail = true;
  await page.reload();
  await expect(page.locator('#history')).toContainText('遠端更新紀事');
  await expect(page.locator('#history')).toContainText('我的私人成就');
  await options.reload();
  await options.locator('#settings-tab-data').click();
  await options.locator('#data-update-now').click();
  await expect(options.locator('#data-update-status')).toContainText('保留原資料');
});

test('automatic public updates are opt-in and limited to once per day', async ({ page, context }) => {
  const remote = release('自動更新'); let checks = 0;
  await context.route('https://raw.githubusercontent.com/**', async route => {
    const name = remoteFileName(route.request().url());
    if (name === 'update-manifest.json') checks++;
    await route.fulfill({ contentType: 'application/json', body: name === 'update-manifest.json' ? JSON.stringify(remote.manifest) : remote.bodies[name] });
  });
  await page.goto('/options.html');
  await page.locator('#settings-tab-data').click();
  await expect(page.locator('#data-update-auto')).not.toBeChecked(); expect(checks).toBe(0);
  await page.locator('#data-update-auto').check();
  await expect(page.locator('#data-update-status')).toContainText('資料更新完成'); expect(checks).toBe(1);
  await page.locator('#settings-tab-about').click();
  await expect(page.locator('#about-author')).toHaveText('Bruce Yang');
  await expect(page.locator('#about-version')).toHaveText(manifest.version);
  await page.locator('.about-file-details>summary').click();
  await expect(page.locator('#about-data-files>div')).toHaveCount(publishedNames.length);
  await expect(page.locator('#about-data-files dd').first()).toHaveText('v1.2.3');
  await page.reload();
  await page.locator('#settings-tab-data').click();
  await expect(page.locator('#data-update-auto')).toBeChecked();
  await expect(page.locator('#data-update-now')).toBeEnabled(); expect(checks).toBe(1);
});

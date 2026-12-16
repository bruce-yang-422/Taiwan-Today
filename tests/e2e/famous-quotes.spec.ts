import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

function quotesFor(category: string): { text: string; source: string }[] {
  return JSON.parse(readFileSync(new URL(`../../data/quotes/${category}.json`, import.meta.url), 'utf8'));
}

test('removed quote category falls back to daily reminders', async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-09-23T12:00:00+08:00') });
  await page.addInitScript(() => {
    localStorage.setItem('preferences', JSON.stringify({ quoteCategory: 'taiwanese-proverb' }));
  });
  await page.goto('/newtab.html');
  const options = await context.newPage();
  await options.goto('/options.html');
  await options.locator('#settings-tab-content').click();
  await expect(options.locator('#quote-category')).toBeEnabled();
  await expect(options.locator('#quote-category')).toHaveValue('daily');
  await expect(options.locator('#quote-category option[value="taiwanese-proverb"]')).toHaveCount(0);
  const entries = quotesFor('daily');
  const index = Math.floor(Date.UTC(2026, 8, 23) / 86400000) % entries.length;
  await expect(page.locator('#daily-quote blockquote')).toHaveText(entries[index].text);
});

test('selecting dark humor reveals a hidden quote in the Frosted Calendar', async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-12-15T13:30:00+08:00') });
  await page.goto('/newtab.html');
  const options = await context.newPage();
  await options.goto('/options.html');
  await options.locator('#calendar-style').selectOption('frosted');
  await expect(page.locator('html')).toHaveAttribute('data-style', 'frosted');
  await options.locator('#settings-tab-content').click();

  const showQuote = options.getByRole('switch', { name: '每日一句', exact: true });
  const category = options.locator('#quote-category');
  const quote = page.locator('#daily-quote');
  await showQuote.uncheck();
  await expect(quote).toBeHidden();
  await category.selectOption('negative');
  await expect(showQuote).toBeChecked();
  await expect(quote).toBeVisible();

  const entries = quotesFor('negative');
  const index = Math.floor(Date.UTC(2026, 11, 15) / 86400000) % entries.length;
  await expect(quote.locator('blockquote')).toHaveText(entries[index].text);
  await page.reload();
  await expect(quote).toBeVisible();
  await expect(quote.locator('blockquote')).toHaveText(entries[index].text);

  await showQuote.uncheck();
  await expect(quote).toBeHidden();
  await expect(category).toHaveValue('negative');
});

for (const category of ['famous', 'sheng-yen', 'classics', 'literature', 'bible', 'screen']) {
  test(`${category} quotes persist, render in all styles and rotate at Taiwan midnight`, async ({ page, context }) => {
    await page.clock.install({ time: new Date('2026-09-23T23:59:00+08:00') });
    await page.goto('/newtab.html');
    const options = await context.newPage();
    await options.goto('/options.html');
    await options.locator('#settings-tab-content').click();
    await options.locator('#quote-category').selectOption(category);
    await expect(options.locator('#quote-category')).toBeEnabled();
    const entries = quotesFor(category);
    const expectedCount = 366;
    expect(entries).toHaveLength(expectedCount);
    expect(new Set(entries.map(q => q.text)).size).toBe(expectedCount);
    const index = Math.floor(Date.UTC(2026, 8, 23) / 86400000) % entries.length;
    const quote = page.locator('#daily-quote blockquote');
    await expect(quote).toHaveText(entries[index].text);
    await expect(page.locator('#daily-quote p')).toHaveText(`— ${entries[index].source}`);
    await page.reload();
    await expect(quote).toHaveText(entries[index].text);
    await options.reload();
    await options.locator('#settings-tab-content').click();
    await expect(options.locator('#quote-category')).toHaveValue(category);
    await options.locator('#settings-tab-appearance').click();
    for (const style of ['classic', 'modern', 'traditional', 'workspace', 'frosted', 'reading', 'linen']) {
      await options.locator('#calendar-style').selectOption(style);
      await expect(page.locator('html')).toHaveAttribute('data-style', style);
      await expect(quote).toBeVisible();
      await expect(quote).toHaveText(entries[index].text);
    }
    await page.clock.fastForward(90_000);
    await expect(quote).toHaveText(entries[(index + 1) % entries.length].text);
  });
}

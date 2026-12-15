import { test, expect } from '@playwright/test';

const styles = ['classic', 'modern', 'traditional', 'workspace', 'frosted', 'reading'];
const viewports = [
  { width: 1920, height: 1200 },
  { width: 1920, height: 1080 },
  { width: 1920, height: 940 },
  { width: 1536, height: 860 },
  { width: 1536, height: 760 },
  { width: 1280, height: 720 },
  { width: 1280, height: 640 },
];
const scenarios = [
  { date: '2026-12-15', tomorrow: '2026-12-16', weeks: 5, appearance: 'dark', textSize: 'standard' },
  { date: '2026-08-29', tomorrow: '2026-08-30', weeks: 6, appearance: 'light', textSize: 'large' },
] as const;

for (const style of styles) {
  for (const { date, tomorrow, weeks, appearance, textSize } of scenarios) {
    test(`${style} keeps daily controls in view in ${appearance} mode with ${textSize} text`, async ({ page }) => {
      const time = `${date}T16:00`;
      await page.clock.install({ time: new Date(`${time}:00+08:00`) });
      await page.addInitScript(({ style, appearance, textSize, date }) => {
        const preferences = { style, appearance, textSize };
        if (style === 'frosted') {
          localStorage.setItem('chatgptShortcutAdded', 'true');
          localStorage.setItem('shortcuts', JSON.stringify(Array.from({ length: 30 }, (_, order) => ({
            id: `site-${order + 1}`, name: `書籤 ${order + 1}`, url: `https://example.com/site/${order + 1}`, order,
          }))));
          localStorage.setItem('personalHistory', JSON.stringify(Array.from({ length: 3 }, (_, index) => ({
            date: date.slice(5), year: 2000 + index, title: `生活紀事 ${index + 1}`,
            summary: '和家人走訪熟悉的街道，留下值得記錄的生活回憶。'.repeat(index + 2), region: '家族',
          }))));
          localStorage.setItem('preferences', JSON.stringify({ ...preferences, historySources: [
            { id: 'personal', enabled: true },
            ...['taiwan', 'world', 'tech', 'entertainment'].map(id => ({ id, enabled: false })),
          ] }));
        } else {
          localStorage.setItem('preferences', JSON.stringify(preferences));
        }
      }, { style, appearance, textSize, date });
      await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: {
        timezone: 'Asia/Taipei',
        current_units: { temperature_2m: '°C' },
        current: { time, temperature_2m: 18, weather_code: 2, is_day: 1 },
        daily_units: { temperature_2m_min: '°C', temperature_2m_max: '°C' },
        daily: { time: [date, tomorrow], weather_code: [2, 61], temperature_2m_min: [16, 17], temperature_2m_max: [20, 22], precipitation_probability_max: [10, 40] },
        hourly_units: { temperature_2m: '°C' },
        hourly: {
          time: Array.from({ length: 24 }, (_, hour) => `${date}T${String(hour).padStart(2, '0')}:00`),
          temperature_2m: Array.from({ length: 24 }, (_, hour) => 18 + Math.sin(hour / 4)),
        },
      } }));
      await page.route('https://air-quality-api.open-meteo.com/**', route => route.fulfill({ json: {
        timezone: 'Asia/Taipei', current: { time, uv_index: 0.15, us_aqi: 46 },
      } }));
      await page.setViewportSize(viewports[0]);
      await page.goto('/newtab.html');
      await expect(page.locator('html')).toHaveAttribute('data-style', style);
      await expect(page.locator('html')).toHaveAttribute('data-text-size', textSize);
      await expect(page.locator('#shortcuts .shortcut-catalog')).toBeEnabled();

      const monthView = style === 'frosted' || style === 'workspace';
      const hasWeather = style === 'frosted' || style === 'traditional';
      if (monthView) await expect(page.locator('.month-grid > :is(.month-cell,.month-blank)')).toHaveCount(weeks * 7);
      if (hasWeather) await expect(page.locator('#weather-next-temperature')).toHaveText('17–22°C');
      if (style === 'frosted') {
        await expect(page.locator('#weather-uv-index')).toHaveText('0.15');
        await expect(page.locator('#weather-temperature-trend')).toBeVisible();
        await expect(page.locator('#history .history-card')).toHaveCount(3);
        await expect(page.locator('#shortcuts .shortcut-link')).toHaveCount(30);
      }
      const controls = [
        '#day', '#digital-clock', '#search-input', '#todo-panel summary',
        ...(style !== 'frosted' ? ['#shortcuts'] : []),
        ...(monthView ? ['.month-grid', '.month-toolbar'] : []),
        ...(hasWeather ? ['#paper-weather'] : []),
      ];

      for (const viewport of viewports) {
        await test.step(`${viewport.width}×${viewport.height}`, async () => {
          await page.setViewportSize(viewport);
          await page.evaluate(() => window.scrollTo(0, 0));
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
          for (const selector of controls) {
            await expect(page.locator(selector), selector).toBeInViewport({ ratio: 1 });
          }
          if (viewport.height >= 1080) {
            await expect(page.locator('#history .history-card h3').first()).toBeInViewport({ ratio: 1 });
          }
          if (style === 'frosted') {
            const dock = page.locator('main > .concept-shell + .concept-bottom');
            const dockBox = (await dock.boundingBox())!;
            const historyBoxes = await page.locator('#history .history-card').evaluateAll(cards =>
              cards.map(card => ({ top: card.getBoundingClientRect().top, bottom: card.getBoundingClientRect().bottom }))
            );
            expect(new Set(historyBoxes.map(box => box.top)).size, 'three history cards share a row').toBe(1);
            expect(dockBox.y, 'shortcuts start below history').toBeGreaterThan(Math.max(...historyBoxes.map(box => box.bottom)));
            const rows = await dock.locator('#shortcuts').evaluate(element =>
              new Set(Array.from(element.children, tile => tile.getBoundingClientRect().top)).size
            );
            expect(rows, '30 shortcuts wrap inside the dock').toBeGreaterThan(1);
            await dock.getByRole('button', { name: '常用網站', exact: true }).click();
            await expect(page.locator('#website-catalog-dialog')).toBeVisible();
            await page.keyboard.press('Escape');
          }
        });
      }
    });
  }
}

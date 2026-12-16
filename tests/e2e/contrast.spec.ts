import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { checkDecoratedText } from './contrastPixels';

// SC 1.4.3: audit rendered colors (including inherited opacity), not just tokens.
// Image/gradient backgrounds can require manual review; retain those in the report.
for (const style of ['classic', 'modern', 'traditional', 'workspace', 'frosted', 'reading', 'linen']) {
  for (const theme of ['light', 'dark']) {
    test(`${style} ${theme} text contrast`, async ({ page, context }, testInfo) => {
      test.setTimeout(120_000);
      await page.clock.install({ time: new Date('2026-09-21T12:00:00+08:00') });
      await page.goto('/newtab.html');
      const options = await context.newPage();
      await options.goto('/options.html');
      await options.locator('#calendar-style').selectOption(style);
      await options.getByRole('radio', { name: theme === 'light' ? '亮色' : '暗色', exact: true }).check();
      await expect(page.locator('html')).toHaveAttribute('data-style', style);
      if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/dark/);
      else await expect(page.locator('html')).not.toHaveClass(/dark/);

      const audit = async (target: Page, state: string) => {
        const results = await new AxeBuilder({ page: target }).withRules(['color-contrast']).analyze();
        await testInfo.attach(`${state}-contrast`, {
          body: JSON.stringify({ violations: results.violations, review: results.incomplete }, null, 2),
          contentType: 'application/json',
        });
        expect.soft(results.violations.flatMap(v => v.nodes.map(n => ({
          target: n.target, issue: n.failureSummary,
        }))), state).toEqual([]);
      };
      await page.locator('#todo-panel').evaluate((e: HTMLDetailsElement) => { e.open = true; });
      await audit(page, 'empty-newtab');
      await checkDecoratedText(page);
      await page.locator('#todo-input').fill('確認今天的行程');
      await page.locator('#todo-input').press('Enter');
      await page.locator('#todo-list input[type=checkbox]').first().check();
      await audit(page, 'completed-todo');
      const sampled = await checkDecoratedText(page);
      await testInfo.attach('rendered-background-contrast', { body: JSON.stringify(sampled, null, 2), contentType: 'application/json' });
      for (const tab of await options.getByRole('tab').all()) {
        await tab.click();
        await audit(options, `options-${await tab.textContent()}`);
      }
      await page.getByRole('button', { name: '新增捷徑', exact: true }).click();
      await audit(page, 'shortcut-dialog');
      await page.locator('[data-close="shortcut-dialog"]').click();
      await page.locator('#google-apps-toggle').click();
      await page.locator('#google-apps-panel').evaluate(async panel => {
        await Promise.all(panel.getAnimations().map(animation => animation.finished));
      });
      await audit(page, 'google-apps');
    });
  }
}

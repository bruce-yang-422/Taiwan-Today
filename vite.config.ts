import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

export default defineConfig({
  base: './',
  build: { outDir: 'browser-extension/dist', rollupOptions: { input: { newtab: 'newtab.html', options: 'options.html' } } },
  plugins: [{
    name: 'website-catalog',
    transform(source, id) {
      if (!id.endsWith('/data/websites.yaml')) return;
      const catalog = parse(source);
      if (catalog?.schemaVersion !== 1 || !Array.isArray(catalog.categories)) {
        this.error('data/websites.yaml must contain schemaVersion: 1 and a categories list');
      }
      return { code: `export default ${JSON.stringify(catalog)};`, map: null };
    },
  }, { name: 'extension-manifest', generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'manifest.json', source: readFileSync('manifest.json', 'utf8') });
    this.emitFile({ type: 'asset', fileName: 'licenses/SheetJS.txt', source: readFileSync('vendor/sheetjs/LICENSE.sheetjs.txt', 'utf8') });
    this.emitFile({ type: 'asset', fileName: 'licenses/COPYRIGHT.md', source: readFileSync('COPYRIGHT.md', 'utf8') });
    for (const lang of readdirSync('_locales')) {
      this.emitFile({ type: 'asset', fileName: `_locales/${lang}/messages.json`, source: readFileSync(`_locales/${lang}/messages.json`, 'utf8') });
    }
  } }],
});

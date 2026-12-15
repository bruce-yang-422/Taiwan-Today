import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { parseDocument } from 'yaml';

// Run explicitly when updating the catalog; builds use the checked-in assets.
const databaseUrl = new URL('../data/websites.yaml', import.meta.url);
const original = await readFile(databaseUrl, 'utf8');
const catalog = parseDocument(original);
if (catalog.errors.length) throw catalog.errors[0];
const database = catalog.toJS();
const directory = new URL('../public/icons/websites/', import.meta.url);
await mkdir(directory, { recursive: true });
const bundled = {
  google: 'google/search.webp', youtube: 'youtube.png', gemini: 'google/gemini.png',
  gmail: 'google/gmail.webp', drive: 'google/drive.webp', docs: 'google/docs.webp',
  maps: 'google/maps.webp', notebooklm: 'google/notebook-symbol.svg',
  pchome: 'pchome.ico', github: 'github.ico',
  'outlook-calendar': 'websites/outlook.ico',
  'post-zip-code': 'websites/post-tracking.ico',
  'piliapp-symbol': 'websites/piliapp.ico',
  'piliapp-emoji': 'websites/piliapp.ico',
};
const sources = [];
const direct = {
  threads: 'https://www.threads.com/favicon.ico',
  kkbox: 'https://www.kkbox.com/favicon.ico',
  books: 'https://im1.book.com.tw/favicon.ico',
  copilot: 'https://copilot.microsoft.com/favicon.ico',
  forms: 'https://forms.cloud.microsoft/cdn/images/favicon.ico',
  'to-do': 'https://res-1.cdn.office.net/todo/4872017_2.135.2/icons/todo-192.png',
  asana: 'https://icons.duckduckgo.com/ip3/asana.com.ico',
  wetransfer: 'https://wetransfer.com/favicon.ico',
  mops: 'https://icons.duckduckgo.com/ip3/www.twse.com.tw.ico',
  tpex: 'https://www.tpex.org.tw/rsrc/asset/images/favicon.png',
  investing: 'https://icons.duckduckgo.com/ip3/www.investing.com.ico',
  'post-tracking': 'https://www.post.gov.tw/favicon.ico',
  't-cat': 'https://www.t-cat.com.tw/images/favicon.ico',
  findbiz: 'https://thumb.wikimedia.org/wikipedia/zh/thumb/5/5d/ROC_Administration_of_Commerce_Seal.svg/250px-ROC_Administration_of_Commerce_Seal.svg.png',
  tdx: 'https://avatars.githubusercontent.com/u/44422898?v=4&s=128',
  unsplash: 'https://unsplash.com/favicon.ico',
};
const sites = database.categories.flatMap((category, categoryIndex) =>
  category.sites.map((site, siteIndex) => ({
    site,
    iconPath: ['categories', categoryIndex, 'sites', siteIndex, 'icon'],
  })));
for (const { site, iconPath } of sites) {
  if (bundled[site.id]) {
    const icon = `icons/${bundled[site.id]}`;
    catalog.setIn(iconPath, icon);
    sources.push(`| ${site.name} | ${icon} | Existing bundled asset; see ../SOURCES.md or ../google/SOURCES.md |`);
    continue;
  }
  const source = direct[site.id] || `https://icons.duckduckgo.com/ip3/${new URL(site.url).hostname}.ico`;
  const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${site.id}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const ico = bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0;
  const png = bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
  const webp = new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP';
  if ((!ico && !png && !webp) || bytes.length > 5 * 1024 * 1024) throw new Error(`${site.id}: invalid icon`);
  const filename = `${site.id}.${ico ? 'ico' : png ? 'png' : 'webp'}`;
  await writeFile(new URL(filename, directory), bytes);
  catalog.setIn(iconPath, `icons/websites/${filename}`);
  sources.push(`| ${site.name} | ${filename} | ${source} |`);
  console.log(`${site.id}: ${bytes.length} bytes`);
}
// Only update catalog references after every download has succeeded.
const updated = catalog.toString({ lineWidth: 0 });
if (updated !== original) await writeFile(databaseUrl, updated);
await writeFile(new URL('SOURCES.md', directory), `# 常用網站圖示來源\n\n取得日期：${new Date().toISOString().slice(0, 10)}。網站 favicon 從官方網站或透過 DuckDuckGo 圖示服務預先下載，隨擴充功能離線提供；商標與圖像權利屬於各網站權利人。執行 scripts/prepare-website-icons.mjs 可更新。\n\n| 網站 | 檔案 | 來源 |\n| --- | --- | --- |\n${sources.join('\n')}\n`);

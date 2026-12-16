import { chromium } from '@playwright/test';
import { copyFile, mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const { version, icons } = JSON.parse(await readFile('browser-extension/dist/manifest.json', 'utf8'));
const sampleDate = '2026-12-15';
const sampleTime = `${sampleDate}T14:12`;
const output = path.resolve(process.argv[2] ?? `browser-extension/store-assets/chrome-web-store/zh_TW/v${version}`);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const styles = [
  ['frosted', 'dark', '01-frosted-dark'],
  ['classic', 'dark', '02-classic-dark'],
  ['modern', 'light', '03-modern-light'],
  ['traditional', 'light', '04-traditional-light'],
  ['workspace', 'light', '05-workspace-light'],
];
try {
  for (const [style, appearance, name] of styles) {
    const wide = style === 'frosted' || style === 'workspace';
    const context = await browser.newContext({
      viewport: wide ? { width: 1600, height: 1000 } : { width: 1280, height: 800 },
      locale: 'zh-TW',
      timezoneId: 'Asia/Taipei',
      deviceScaleFactor: wide ? 0.8 : 1,
    });
    const page = await context.newPage();
    await page.clock.install({ time: new Date(`${sampleTime}:00+08:00`) });
    await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: {
      timezone: 'Asia/Taipei',
      current_units: { temperature_2m: '°C' },
      daily_units: { temperature_2m_min: '°C', temperature_2m_max: '°C' },
      hourly_units: { temperature_2m: '°C' },
      current: { time: sampleTime, temperature_2m: 18.4, weather_code: 2, is_day: 1 },
      daily: {
        time: [sampleDate, '2026-12-16'], weather_code: [2, 51], temperature_2m_min: [16, 17],
        temperature_2m_max: [20, 22], precipitation_probability_max: [0, 30],
      },
      hourly: {
        time: Array.from({ length: 24 }, (_, hour) => `${sampleDate}T${String(hour).padStart(2, '0')}:00`),
        temperature_2m: [17, 17, 17, 16.9, 16.8, 16.8, 16.9, 17, 17.3, 17.8, 18.4, 19, 19.4, 19.1, 18.4, 18.7, 18.4, 18.2, 17.8, 17.5, 17.2, 17.1, 17, 16.9],
      },
    } }));
    await page.route('https://air-quality-api.open-meteo.com/**', route => route.fulfill({ json: {
      timezone: 'Asia/Taipei', current: { time: sampleTime, uv_index: 0.15, us_aqi: 46 },
    } }));
    await page.addInitScript(({ style, appearance }) => {
      localStorage.setItem('language', JSON.stringify('zh-TW'));
      localStorage.setItem('preferences', JSON.stringify({ style, appearance, quoteCategory: 'daily' }));
      localStorage.setItem('chatgptShortcutAdded', 'true');
      localStorage.setItem('shortcuts', JSON.stringify([
        ['youtube', 'YouTube', 'https://www.youtube.com/'],
        ['yahoo', 'Yahoo 奇摩', 'https://tw.yahoo.com/'],
        ['chatgpt', 'ChatGPT', 'https://chatgpt.com/'],
        ['cwa', '中央氣象署', 'https://www.cwa.gov.tw/'],
        ['github', 'GitHub', 'https://github.com/'],
      ].map(([id, name, url], order) => ({ id, name, url, order }))));
      localStorage.setItem('todos', JSON.stringify([
        { id: '1', text: '整理今天的工作筆記', done: true },
        { id: '2', text: '傍晚散步，留點時間給自己', done: false },
      ]));
    }, { style, appearance });
    await page.goto('http://127.0.0.1:4173/newtab.html');
    await page.waitForSelector(`html[data-style="${style}"]`);
    await page.waitForFunction(() => document.querySelector('#todo-count')?.textContent === '1 / 2');
    await page.locator('#todo-panel').evaluate(panel => { panel.open = true; });
    if (style === 'frosted' || style === 'traditional') {
      await page.waitForFunction(() => document.querySelector('#weather-next-temperature')?.textContent === '17–22°C');
    }
    if (style === 'frosted') {
      await page.waitForFunction(() => document.querySelector('#weather-uv-index')?.textContent === '0.15');
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
    });
    await page.screenshot({ path: path.join(output, `screenshot-${name}-1280x800.png`), animations: 'disabled' });
    console.log(name, await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, errors: document.querySelector('#status')?.textContent })));
    await context.close();
  }

  const dataURL = async file => `data:image/${path.extname(file) === '.webp' ? 'webp' : 'png'};base64,${(await readFile(file)).toString('base64')}`;
  const screenshot = await dataURL(path.join(output, 'screenshot-01-frosted-dark-1280x800.png'));
  const art = await dataURL('public/art/classic-dark.webp');
  const icon = await dataURL('public/icons/taiwan-today.png');
  for (const [width, height, name] of [[440, 280, 'promo-small-440x280'], [1400, 560, 'promo-marquee-1400x560']]) {
    const small = width === 440;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>
      *{box-sizing:border-box}body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:#142638;color:#f7f3e9;font-family:"Microsoft JhengHei",sans-serif}
      .bg{position:absolute;inset:0;background:linear-gradient(90deg,rgba(15,30,45,.94),rgba(15,30,45,.25)),url('${art}') center/cover}
      .copy{position:absolute;left:${small ? 26 : 72}px;top:${small ? 25 : 112}px;z-index:2}
      .brand{display:flex;align-items:center;gap:${small ? 9 : 17}px}.brand img{width:${small ? 30 : 48}px;height:auto}
      h1{font-size:${small ? 29 : 54}px;letter-spacing:2px;margin:0;font-weight:700}
      h2{font-size:${small ? 17 : 29}px;font-weight:400;letter-spacing:1px;margin:${small ? 12 : 28}px 0;color:#ebe4d3}
      p{font-size:${small ? 12 : 18}px;line-height:1.9;color:#c2d1dd;margin:0}
      .screen{position:absolute;${small ? 'width:284px;right:-12px;top:143px' : 'width:762px;right:-46px;top:65px'};border:1px solid #68798b;border-radius:${small ? 7 : 12}px;box-shadow:0 18px 60px #0008;overflow:hidden;background:#1b2b3c;transform:rotate(-3deg)}
      .screen img{width:100%;display:block}
      .tag{position:absolute;left:${small ? 27 : 74}px;bottom:${small ? 24 : 70}px;font-size:${small ? 11 : 14}px;letter-spacing:2px;color:#b8cbd8}
    </style><div class="bg"></div><div class="copy"><div class="brand"><img src="${icon}"><h1>台灣今日曆</h1></div><h2>把今天，留一點給自己。</h2><p>${small ? '農曆節氣・生活氣象・歷史紀事' : '開啟新分頁，看見今天的台灣。<br>農曆節氣・生活氣象・歷史紀事<br>六種版型，支援亮色與暗色。'}</p></div><div class="screen"><img src="${screenshot}"></div><div class="tag">CHROME 新分頁日曆</div></html>`);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode())); });
    await page.screenshot({ path: path.join(output, `${name}.png`) });
    await page.close();
  }
  execFileSync('python', ['-c', `
from PIL import Image
from pathlib import Path
p = Path(${JSON.stringify(output)})
for f in sorted([*p.glob('screenshot-*.png'), *p.glob('promo-*.png')]):
    im = Image.open(f).convert('RGB')
    expected = (1280,800) if f.name.startswith('screenshot-') else ((440,280) if 'small' in f.name else (1400,560))
    assert im.size == expected, f'{f.name}: expected {expected}, got {im.size}'
    im.save(f, optimize=True)
    raw = f.read_bytes()
    assert raw[24] == 8 and raw[25] == 2, 'PNG must be 24-bit RGB without alpha'
    print(f.name, im.size, im.mode, '24-bit PNG verified')
`], { stdio: 'inherit' });
  await copyFile(path.join('browser-extension/dist', icons['128']), path.join(output, 'store-icon-128x128.png'));
  await writeFile(path.join(output, 'UPLOAD.txt'), `台灣今日曆 v${version} 繁體中文商店素材

商店圖示為 store-icon-128x128.png，128×128。
畫面截圖為 screenshot- 開頭的五張圖，1280×800。
小型宣傳圖塊為 promo-small-440x280.png。
大型宣傳圖塊為 promo-marquee-1400x560.png。

截圖取自本版正式建置，使用繁體中文介面。拍攝日期設定為 ${sampleDate}，氣象、待辦和捷徑使用示範資料。
截圖與宣傳圖塊為 24 位元 RGB PNG。商店圖示保留透明背景。
`);
} finally {
  await browser.close();
}

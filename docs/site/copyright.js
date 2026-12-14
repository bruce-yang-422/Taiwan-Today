import { copyrightTranslations } from './copyright-translations.js';
import { simplify, simplifyTree } from './simplified.js';

const nav = document.querySelector('.privacy-languages');
const article = document.querySelector('.privacy-page article');
const home = document.querySelector('.privacy-home');
const footer = document.querySelector('footer a');
const brand = document.querySelector('.brand span');
const footerBrand = document.querySelector('footer span');
const description = document.querySelector('meta[name="description"]');
const original = {
  nodes: [...article.childNodes],
  title: document.title,
  description: description.content,
  home: home.textContent,
  footer: footer.textContent,
  brand: brand.firstChild.data,
  footerBrand: footerBrand.textContent,
};
const links = [...nav.querySelectorAll('a')];

function localizeClone(root, locale) {
  const tr = copyrightTranslations[locale];
  root.querySelector('.eyebrow').textContent = tr.eyebrow;
  root.querySelector('h1').textContent = tr.title;
  root.querySelector('.quiet').textContent = tr.meta;
  const lead = root.querySelector('.privacy-lead');
  const licenseLink = lead.querySelector('a')?.cloneNode(true);
  lead.textContent = tr.lead;
  if (licenseLink) {
    lead.append(' (', licenseLink, ')');
  }
  const paragraphs = [...root.querySelectorAll(':scope > p:not(.eyebrow):not(.quiet):not(.privacy-lead)')];
  const copyList = [
    tr.introHtml,
    tr.sectionCopy.own,
    tr.sectionCopy.art,
    tr.sectionCopy.screenshots,
    tr.sectionCopy.google1,
    tr.sectionCopy.google2,
    tr.sectionCopy.webIntro,
    tr.sectionCopy.webBundled,
    tr.sectionCopy.webCatalog,
    tr.sectionCopy.contact1,
    tr.sectionCopy.contact2,
  ];
  paragraphs.forEach((p, i) => {
    if (copyList[i] !== undefined) p.innerHTML = copyList[i];
  });
  root.querySelectorAll(':scope > h2').forEach((el, i) => {
    if (tr.h2[i]) el.textContent = tr.h2[i];
  });
  root.querySelectorAll(':scope > h3').forEach((el, i) => {
    if (tr.h3[i]) el.textContent = tr.h3[i];
  });
  root.querySelectorAll('details > summary').forEach((el, i) => {
    if (tr.summaries[i]) el.textContent = tr.summaries[i];
  });

  const summaryTable = root.querySelector('table[data-table="summary"]');
  if (summaryTable) {
    summaryTable.querySelectorAll('thead th').forEach((th, i) => { th.textContent = tr.summaryHeaders[i]; });
    summaryTable.querySelectorAll('tbody tr').forEach((row, r) => {
      const cells = row.querySelectorAll('td');
      tr.summaryRows[r]?.forEach((val, c) => {
        if (r === tr.summaryRows.length - 1 && c < 3) {
          cells[c].innerHTML = `<strong>${val}</strong>`;
        } else {
          cells[c].textContent = val;
        }
      });
    });
  }

  for (const table of root.querySelectorAll('table:not([data-table="summary"])')) {
    table.querySelectorAll('thead th').forEach((th, i) => { th.textContent = tr.assetHeaders[i]; });
    for (const a of table.querySelectorAll('tbody a')) {
      if (a.textContent.includes('官方資源')) a.textContent = tr.linkOfficial;
      else if (a.textContent.includes('來源連結')) a.textContent = tr.linkSource;
    }
  }

  root.querySelectorAll(':scope > ul > li > strong').forEach((el, i) => {
    if (tr.contactItems[i]) el.textContent = tr.contactItems[i];
  });
}

function render() {
  const requested = new URL(location.href).searchParams.get('lang');
  const locale = links.some(link => link.lang === requested) ? requested : 'zh-Hant';
  document.documentElement.lang = locale;
  brand.firstChild.data = { en: 'Taiwan Today', ja: '台湾今日暦', 'zh-Hans': '台湾今日历' }[locale] ?? original.brand;
  brand.querySelector('small').hidden = locale === 'en';
  footerBrand.textContent = {
    en: copyrightTranslations.en.footerBrand,
    ja: copyrightTranslations.ja.footerBrand,
    'zh-Hans': '台湾今日历 · Copyright & Attributions',
  }[locale] ?? original.footerBrand;
  const homeUrl = locale === 'zh-Hant' ? './' : './?lang=' + locale;
  for (const link of [brand.closest('a'), home, footer]) link.href = homeUrl;
  for (const link of links) {
    if (link.lang === locale) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  if (locale === 'zh-Hant') {
    article.replaceChildren(...original.nodes);
    document.title = original.title;
    description.content = original.description;
    home.textContent = original.home;
    footer.textContent = original.footer;
    nav.setAttribute('aria-label', '語言');
    return;
  }
  if (locale === 'zh-Hans') {
    article.replaceChildren(...original.nodes.map(node => node.cloneNode(true)));
    simplifyTree(article);
    document.title = simplify(original.title);
    description.content = simplify(original.description);
    home.textContent = simplify(original.home);
    footer.textContent = simplify(original.footer);
    nav.setAttribute('aria-label', '语言');
    return;
  }
  const tr = copyrightTranslations[locale];
  article.replaceChildren(...original.nodes.map(node => node.cloneNode(true)));
  localizeClone(article, locale);
  document.title = tr.pageTitle;
  description.content = tr.description;
  home.textContent = footer.textContent = tr.back;
  nav.setAttribute('aria-label', tr.language);
}

nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href !== location.href) history.pushState(null, '', link.href);
  render();
});
window.addEventListener('popstate', render);
render();
nav.hidden = false;

'use strict';
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/';
const all = ['Index', 'Colours', 'Typography', 'Foundations', 'Shell', 'Icons', 'Actions', 'Forms', 'Navigation', 'Feedback'];
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  for (const s of all) {
    await p.goto(BASE + s, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    const info = await p.evaluate(() => { const pg = document.querySelector('.flare-showcase-with-menu') || document.querySelector('main'); const cs = pg && getComputedStyle(pg); const h = [...document.querySelectorAll('a')].filter((a) => !a.closest('.flare-showcase-menu') && !a.closest('.flare-sidenav')).map((a) => a.innerText.trim()).filter(Boolean).slice(0, 12);
      return { pad: cs && cs.padding, max: cs && cs.maxWidth, bg: getComputedStyle(document.body).backgroundColor, links: h, h: document.documentElement.scrollHeight, title: (document.querySelector('[class*=title]') || {}).innerText }; });
    console.log(s, JSON.stringify(info));
    await p.screenshot({ path: path.join(L.ROOT, 'features/FLR-001-theme-foundation/evidence/explore', 'v5-' + s + '.png'), fullPage: true });
  }
  await b.close();
})();

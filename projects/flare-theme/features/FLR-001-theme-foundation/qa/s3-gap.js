'use strict';
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Shell', { waitUntil: 'networkidle' });
  console.log(await p.evaluate(() => { const bl = [...document.querySelectorAll('.flare-sidenav-list .OSBlockWidget')]; return bl.map((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); const a = e.querySelector('a').getBoundingClientRect(); return `mt=${c.marginTop} top=${Math.round(r.top)} h=${Math.round(r.height)} aTop=${Math.round(a.top)} aH=${Math.round(a.height)}`; }).join(' | '); }));
  await b.close();
})();

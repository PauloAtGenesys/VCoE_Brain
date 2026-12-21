'use strict';
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 700 } })).newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Icons', { waitUntil: 'networkidle' });
  console.log(await p.evaluate(() => [...document.querySelectorAll('table tr')].slice(1, 4).map((r) => r.innerText.replace(/\s+/g, ' ')).join(' | ')));
  await p.screenshot({ path: path.join(__dirname, '../evidence/s4-icons-light.png') }); await b.close();
})();

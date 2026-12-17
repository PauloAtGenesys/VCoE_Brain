'use strict';
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Shell', { waitUntil: 'networkidle' });
  console.log(await p.evaluate(() => document.querySelector('nav').innerHTML));
  await b.close();
})();

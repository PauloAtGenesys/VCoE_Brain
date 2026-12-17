'use strict';
// Saves the OutSystems UI style sheets served by the Dev showcase (read only) to the folder in argv[2], to map widgets to classes (task 5.0).
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const c = await b.newContext(); const p = await c.newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Shell', { waitUntil: 'networkidle' });
  for (const u of await p.evaluate(() => [...document.styleSheets].map((s) => s.href).filter(Boolean))) {
    const name = u.split('/').pop().split('?')[0]; if (/OutSystemsUI|ReactWidgets|_Basic/.test(name)) fs.writeFileSync(path.join(process.argv[2], name), await (await c.request.get(u)).text());
  }
  await b.close();
})();

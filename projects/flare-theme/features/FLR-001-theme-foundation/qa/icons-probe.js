'use strict';
// Probe: which icon font the platform ships (OutSystems UI) - font-face sources and number of .fa-* classes. No credentials.
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const c = await b.newContext(); const p = await c.newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Shell', { waitUntil: 'networkidle' });
  const us = await p.evaluate(() => [...document.styleSheets].map((s) => s.href).filter(Boolean));
  for (const u of us) {
    const t = await (await c.request.get(u)).text();
    const ff = (t.match(/@font-face\s*{[^}]*}/g) || []).filter((x) => /awesome|fa-|icon/i.test(x)).map((x) => x.replace(/\s+/g, ' ').slice(0, 220));
    const n = new Set((t.match(/\.fa-[a-z0-9-]+/g) || [])).size;
    if (ff.length || n) console.log(u.split('/').slice(-1)[0].slice(0, 50), 'fa classes', n, JSON.stringify(ff));
    const m = t.match(/Font Awesome[^*]{0,80}/); if (m) console.log('  header:', m[0]);
  }
  await b.close();
})();

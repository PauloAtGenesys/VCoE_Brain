'use strict';
// FLR-001 S3 QA extra: served theme CSS equals the build (modulo platform URL rewriting), gap between side nav entries, list roles.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Shell', { waitUntil: 'networkidle' });
  const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href);
  const t = await (await c.request.get(u)).text();
  const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
  console.log('served css = build:', n(t) === n(B), t.length);
  console.log(await p.evaluate(() => {
    const e = [...document.querySelectorAll('.flare-sidenav-item')].map((x) => x.getBoundingClientRect());
    const lst = document.querySelector('.flare-sidenav-list');
    return 'gaps ' + e.slice(1).map((r, i) => Math.round(r.top - e[i].bottom)) + ' | list=' + lst.tagName + ' role=' + lst.getAttribute('role') + ' items=' + document.querySelectorAll('[role=listitem]').length;
  }));
  await b.close();
})();

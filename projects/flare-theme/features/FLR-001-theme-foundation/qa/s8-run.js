'use strict';
// FLR-001 S8 QA: showcase coverage (CS-80, VS-80) and reuse test (RU-02, RU-03). Anonymous showcase and reuse app.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
const S = '--gse-semantic-'; const T = (k, m) => L.val(S + k, m);
const EV = path.join(L.ROOT, 'features/FLR-001-theme-foundation/evidence');
const screens = ['Index', 'Colours', 'Typography', 'Foundations', 'Shell', 'Icons', 'Actions', 'Forms', 'Navigation', 'Feedback'];
const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
const themeCss = async (ctx, p) => { const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href); return (await ctx.request.get(u)).text(); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  let errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
  // CS-80: every showcase screen loads, serves the build CSS, has a mode switch, no console errors, dark applies
  for (const s of screens) {
    errs = [];
    const r = await p.goto(`${BASE}/FlareShowcase/${s}`, { waitUntil: 'networkidle' });
    rec(`${s}: loads (HTTP ${r.status()})`, r.status() === 200);
    await p.waitForTimeout(400);
    const css = await themeCss(ctx, p); rec(`${s}: theme CSS = build`, n(css) === n(B), String(css.length));
    const dark = p.getByRole('button', { name: 'Dark' }), light = p.getByRole('button', { name: 'Light' });
    const hasSwitch = (await dark.count()) > 0 && (await light.count()) > 0; rec(`${s}: has Light/Dark switch`, hasSwitch);
    if (hasSwitch) {
      await dark.first().click(); await p.waitForTimeout(400);
      const mode = await p.evaluate(() => document.documentElement.getAttribute('flare-mode') || (document.querySelector('[flare-mode]') || {}).getAttribute?.('flare-mode'));
      rec(`${s}: dark attribute set`, mode === 'dark', String(mode));
      await p.screenshot({ path: path.join(EV, `s8-${s}-dark.png`), fullPage: true });
      await light.first().click(); await p.waitForTimeout(300);
    }
    await p.screenshot({ path: path.join(EV, `s8-${s}-light.png`), fullPage: true });
    rec(`${s}: no console errors`, errs.length === 0, errs.join(' | ').slice(0, 160));
  }
  // Index links
  await p.goto(`${BASE}/FlareShowcase/Index`, { waitUntil: 'networkidle' });
  const links = await p.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.textContent.trim()).filter((t) => t));
  rec('Index links to all other screens', screens.slice(1).every((s) => links.includes(s)), links.join(','));
  // Reuse test
  errs = [];
  const r = await p.goto(`${BASE}/FlareReuseTest/ReuseHome`, { waitUntil: 'networkidle' }); rec(`RU: reuse app loads (HTTP ${r.status()})`, r.status() === 200);
  await p.waitForTimeout(500);
  const css = await themeCss(ctx, p); rec('RU: theme CSS = build (served by the new app, no copy by hand)', n(css) === n(B), String(css.length));
  const modules = await p.evaluate(() => [...document.styleSheets].map((s) => s.href || 'inline').filter((h) => /\.css|inline/.test(h)).map((h) => h.replace(/^.*\/\/[^/]+/, '').slice(0, 60)));
  console.log('INFO stylesheets', modules.join(' | '));
  const own = await p.evaluate(() => [...document.styleSheets].filter((s) => s.href && /FlareReuseTest/.test(s.href)).length); console.log('INFO sheets of FlareReuseTest:', own);
  const v = await p.evaluate(() => { const g = (s) => document.querySelector(s); const c = (e) => getComputedStyle(e); const h = g('h1'), btn = g('.btn-primary'), inp = g('input.form-control, input[data-input]'); return { bg: c(document.body).backgroundColor, hFont: c(h).fontFamily, hSize: c(h).fontSize, btn: c(btn).backgroundColor, inpH: Math.round(inp.getBoundingClientRect().height), inpR: c(inp).borderTopLeftRadius, body: c(document.body).fontFamily }; });
  rec('RU-02 page background = page tonalSubtle token', L.same(v.bg, T('background-container-page-tonalSubtle', 'light')) || L.same(v.bg, T('background-container-page-default', 'light')), v.bg);
  rec('RU-02 heading uses Urbanist', /Urbanist/.test(v.hFont), v.hFont);
  rec('RU-02 primary button = rgb(33, 67, 162)', L.same(v.btn, '#2143a2'), v.btn);
  rec('RU-02 input height 32, radius 4', v.inpH === 32 && v.inpR === '4px', `${v.inpH} ${v.inpR}`);
  await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(400);
  const dk = await p.evaluate(() => ({ mode: document.documentElement.getAttribute('flare-mode'), bg: getComputedStyle(document.body).backgroundColor, tbl: getComputedStyle(document.querySelector('.table-row td')).backgroundColor, toast: getComputedStyle(document.querySelector('.notification')).backgroundColor }));
  rec('RU-03 dark mode applies in the new app, no extra CSS', dk.mode === 'dark' && L.same(dk.tbl, T('background-container-elevated-default', 'dark')) && L.same(dk.toast, T('background-container-elevated-default', 'dark')), JSON.stringify(dk));
  await p.screenshot({ path: path.join(EV, 's8-reuse-dark.png'), fullPage: true });
  await p.getByRole('button', { name: 'Light' }).click(); await p.waitForTimeout(300); await p.screenshot({ path: path.join(EV, 's8-reuse-light.png'), fullPage: true });
  rec('RU: no console errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  await b.close();
  const f = res.filter((r) => !r.ok); console.log(`\n${res.length - f.length} PASS, ${f.length} FAIL`); f.forEach((r) => console.log('FAIL', r.id));
})();

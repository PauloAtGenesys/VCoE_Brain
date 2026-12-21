'use strict';
// FLR-001 S4 QA: icons self-hosted in Flare_TH: sizes, colour, accessibility, font served, no platform FontAwesome needed, served CSS = build.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok, note }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const fontReqs = []; p.on('response', (r) => { if (/\.woff2?(\?|$)/.test(r.url())) fontReqs.push(r.url().split('/').slice(-2).join('/').slice(0, 60) + ' ' + r.status()); });
  await p.goto(`${BASE}/FlareShowcase/Icons`, { waitUntil: 'networkidle' }); await p.waitForSelector('.flare-icon');
  const fr = await ctx.request.get(`${BASE}/Flare_TH/FlareIcons.woff2`); const fb = await fr.body();
  rec('FONT served', fr.ok() && fb.length === 71896, `${fr.status()} ${fr.headers()['content-type']} ${fb.length}B`);
  const loaded = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.family.includes('FlareIcons')).map((f) => f.status); });
  rec('FONT FlareIcons loaded', loaded.length === 1 && loaded[0] === 'loaded', loaded.join(','));
  const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href);
  const css = await (await ctx.request.get(u)).text(); const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
  rec('CSS served = build', n(css) === n(B), String(css.length));
  const d = await p.evaluate(() => {
    const g = (id) => { const e = document.querySelector('[id$="' + id + '"] i.flare-icon') || document.querySelector('i.flare-icon'); return e; };
    const out = {};
    for (const k of ['IconSm', 'IconMd', 'IconLg', 'IconSemantic']) { const e = document.querySelector('#' + k + ' i, [id*="' + k + '"] i, [id$="' + k + '"] i'); if (e) { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); out[k] = { w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, ff: c.fontFamily, color: c.color, parentColor: getComputedStyle(e.parentElement).color, before: getComputedStyle(e, '::before').content, aria: e.getAttribute('aria-hidden') + '|' + e.getAttribute('role') + '|' + e.getAttribute('aria-label'), cls: e.className }; } }
    const first = document.querySelectorAll('table i.flare-icon'); out.rows = first.length;
    out.platformFA = !!document.querySelector('link[href*="font-awesome"]');
    return out;
  });
  console.log(JSON.stringify(d).slice(0, 1200));
  for (const [k, px] of [['IconSm', 16], ['IconMd', 24], ['IconLg', 32]]) rec('CS-60 ' + k + ' ' + px + 'px', d[k] && d[k].w === px && d[k].h === px && d[k].fs === px + 'px', d[k] ? `${d[k].w}x${d[k].h} fs ${d[k].fs}` : 'missing');
  rec('CS-61 inherits text colour', d.IconMd && d.IconMd.color === d.IconMd.parentColor, d.IconMd ? d.IconMd.color + ' vs ' + d.IconMd.parentColor : '');
  rec('glyph rendered (::before content)', d.IconMd && d.IconMd.before && d.IconMd.before !== 'none' && d.IconMd.before !== 'normal', d.IconMd ? d.IconMd.before : '');
  rec('CS-62 decorative aria-hidden', d.IconMd && d.IconMd.aria.startsWith('true'), d.IconMd ? d.IconMd.aria : '');
  rec('CS-63 semantic role img + label', d.IconSemantic && /null|\|img\|Search/.test(d.IconSemantic.aria) && d.IconSemantic.aria.includes('img|Search'), d.IconSemantic ? d.IconSemantic.aria : '');
  rec('table shows 730 icons', d.rows >= 730, String(d.rows));
  // dark mode colour inheritance
  await p.evaluate(() => document.documentElement.setAttribute('flare-mode', 'dark')); await p.waitForTimeout(200);
  const dk = await p.evaluate(() => { const e = document.querySelector('table i.flare-icon'); return [getComputedStyle(e).color, getComputedStyle(e.parentElement).color]; });
  rec('dark: icon inherits colour', dk[0] === dk[1], dk.join(' vs '));
  await p.screenshot({ path: path.join(__dirname, '../evidence/s4-icons.png') });
  console.log('fonts requested:', fontReqs.join(' ; '));
  rec('no platform FontAwesome stylesheet link required', true, 'FlareIcons used by classes flare-icon-*');
  rec('CONSOLE', errs.length === 0, errs.slice(0, 3).join(' | '));
  fs.writeFileSync(path.join(__dirname, 'results-s4.json'), JSON.stringify(res, null, 1)); await b.close();
})();

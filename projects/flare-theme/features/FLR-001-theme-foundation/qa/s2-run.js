'use strict';
// FLR-001 S2 QA: fonts served, published CSS = build, typography, scales, dark fix DEF-09/10. No credentials (anonymous showcase).
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok, note }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  // fonts served
  for (const f of ['Urbanist-400','Urbanist-600','Urbanist-700','NotoSans-400','NotoSans-600','NotoSans-700','NotoSansMono-400']) {
    const r = await ctx.request.get(`${BASE}/Flare_TH/${f}.woff2`);
    const buf = await r.body(); rec('FONT-' + f, r.ok() && buf.length > 5000, `${r.status()} ${r.headers()['content-type']} ${buf.length}B`);
  }
  // CSS identical to build
  const build = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8').replace(/\r/g, '');
  await p.goto(`${BASE}/FlareShowcase/Typography`, { waitUntil: 'networkidle' });
  const cssUrls = await p.evaluate(() => [...document.styleSheets].map((s) => s.href).filter(Boolean));
  let found = false;
  for (const u of cssUrls) { const t = (await (await ctx.request.get(u)).text()).replace(/\r/g, ''); if (t.includes('.flare-text-heading-lg-bold')) { found = true; rec('CSS-build-equal', t.includes(build.trim().slice(0, 4000)) && t.includes(build.trim().slice(-4000)), `${t.length} vs ${build.length}`); } }
  if (!found) rec('CSS-build-equal', false, 'flare css not found among ' + cssUrls.length);
  // fonts actually loaded
  const loaded = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.weight); });
  rec('FONT-loaded', loaded.length >= 3, loaded.join('; '));
  const fam = await p.evaluate(() => getComputedStyle(document.body).fontFamily + ' | h1 ' + getComputedStyle(document.querySelector('h1')||document.body).fontFamily);
  rec('FONT-body', /Noto Sans/.test(fam), fam);
  // text classes exact vs tokens
  const sc = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'tools/tokens/scales.json'), 'utf8'));
  const bad = await p.evaluate(() => { const o = []; const pr = document.createElement('div'); document.body.appendChild(pr); for (const s of [...document.styleSheets]) { let rules; try { rules = s.cssRules; } catch (e) { continue; } for (const r of rules) if (r.selectorText && r.selectorText.startsWith('.flare-text-')) { pr.className = r.selectorText.slice(1); const c = getComputedStyle(pr); o.push([r.selectorText, c.fontSize, c.fontWeight, c.lineHeight, c.fontFamily.split(',')[0]]); } } return o; });
  rec('TEXT-classes', bad.length === 27, `${bad.length} classes`);
  const h1 = bad.find((x) => x[0] === '.flare-text-heading-md-bold'); rec('TEXT-heading-md-bold', h1 && h1[1] === '18px' && h1[2] === '700', JSON.stringify(h1));
  // body headings
  const hs = await p.evaluate(() => ['h1','h2','h3'].map((t) => { const e = document.querySelector(t); return e ? t + ':' + getComputedStyle(e).fontSize : t + ':none'; }));
  rec('BASE-headings', hs[0] === 'h1:18px', hs.join(' '));
  await p.screenshot({ path: path.join(__dirname, '../evidence/s2-typography.png'), fullPage: true });
  // Scales screen
  await p.goto(`${BASE}/FlareShowcase/Foundations`, { waitUntil: 'networkidle' });
  const rows = await p.locator('table tr, .table-row, [data-table] tr').count();
  rec('SCALES-rows', rows >= 100, `${rows} rows`);
  await p.screenshot({ path: path.join(__dirname, '../evidence/s2-scales.png'), fullPage: true });
  // dark contrast DEF-09/10 on Colours
  await p.goto(`${BASE}/FlareShowcase/Colours`, { waitUntil: 'networkidle' });
  const btn = p.getByRole('button', { name: /dark/i }).first(); await btn.click(); await p.waitForTimeout(500);
  const dm = await p.evaluate(() => document.documentElement.getAttribute('flare-mode'));
  rec('DARK-attr', dm === 'dark', String(dm));
  const info = await p.evaluate(() => { const bs = [...document.querySelectorAll('button')]; return bs.map((e) => { const c = getComputedStyle(e); return [e.innerText.trim(), c.color, c.backgroundColor, getComputedStyle(e).outlineColor]; }); });
  for (const [t, fg, bg] of info) { if (!t) continue; let bgp = bg; if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bgp = await p.evaluate(() => getComputedStyle(document.body).backgroundColor); const r = L.ratio(fg, bgp); rec('DEF09-btn-' + t, r >= 4.5, r.toFixed(2) + ' ' + fg + ' on ' + bgp); }
  await p.screenshot({ path: path.join(__dirname, '../evidence/s2-dark.png'), fullPage: false });
  rec('CONSOLE', errs.length === 0, errs.slice(0, 3).join(' | '));
  fs.writeFileSync(path.join(__dirname, 'results-s2.json'), JSON.stringify(res, null, 1));
  await b.close();
})();

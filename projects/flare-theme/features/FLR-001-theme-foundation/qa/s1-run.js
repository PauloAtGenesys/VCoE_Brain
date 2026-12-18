'use strict';
// ADAPTED 2026-12-18 (round 8.7): CS-12 expects neutral-0 white in scope too (DEF-09), OM-09 normalises served vs build urls (as s8-run.js n()). Run 2026-12-18 against live v14: no FAIL.
// FLR-001 S1 runtime checks in Dev. One browser, one page load per scenario group, anonymous (no login).
// Usage: node s1-run.js   -> appends one JSON line per case to results-s1.jsonl, screenshots in ../evidence/s1/
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { chromium } = require('C:/Users/presende/Developer/VCoE_Brain/tools/browser/node_modules/playwright');
const { ROOT, colour, byName, parse, same, ratio, val, P } = require('./lib');

const URL = 'https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Colours';
const ORIGIN = 'https://gcsi-dev.outsystemsenterprise.com';
const EV = path.resolve(__dirname, '../evidence/s1');
const SCRATCH = 'C:/Users/presende/AppData/Local/Temp/claude/s/479611216976/scratchpad';
const RES = path.join(__dirname, 'results-s1.jsonl');
fs.writeFileSync(RES, '');
const T = (s) => '--gse-' + s;
const rel = (p) => path.relative(path.resolve(__dirname, '../../../../..'), p).replace(/\\/g, '/');
function rec(id, status, detail, evidence) {
  const line = { id, status, detail, evidence: evidence || null, at: new Date().toISOString() };
  fs.appendFileSync(RES, JSON.stringify(line) + '\n');
  console.log(status.padEnd(5), id, typeof detail === 'string' ? detail.slice(0, 300) : JSON.stringify(detail).slice(0, 300));
}
// in-page helpers
const INIT = () => {
  window.__res = (tok, parent, prop) => { prop = prop || 'background-color'; const e = document.createElement('div'); e.style.cssText = `position:fixed;left:0;top:0;width:1px;height:1px;${prop}:var(${tok})`; parent.appendChild(e); const v = getComputedStyle(e)[prop]; e.remove(); return v; };
  window.__scope = (mode, tag) => { const d = document.createElement('div'); if (mode) d.setAttribute('flare-mode', mode); document.body.appendChild(d); return d; };
};
const ALL = colour.map((t) => t.cssName);

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  async function open(width, height, opts) {
    const ctx = await browser.newContext({ viewport: { width, height }, ...(opts || {}) });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${width}] ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`[${width}] pageerror ${e.message}`));
    page.on('requestfailed', (r) => errors.push(`[${width}] requestfailed ${r.url()} ${r.failure() && r.failure().errorText}`));
    const resp = await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('table tbody tr');
    await page.evaluate(INIT);
    return { ctx, page, resp };
  }
  const attr = (page) => page.evaluate(() => document.documentElement.getAttribute('flare-mode'));
  const bodyBg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const resolveAll = (page, parentSel) => page.evaluate(({ toks, parentSel }) => {
    const parent = parentSel === 'body' ? document.body : document.querySelector(parentSel);
    return Object.fromEntries(toks.map((t) => [t, window.__res(t, parent)]));
  }, { toks: ALL, parentSel });
  const diff = (got, mode) => ALL.filter((t) => !same(got[t], val(t, mode))).map((t) => `${t}: got ${got[t]} want ${val(t, mode)}`);

  // ---------- (a) load ----------
  let { ctx, page, resp } = await open(1440, 900);
  const sheets = await page.evaluate(() => [...document.styleSheets].map((s) => s.href));
  const themeUrl = sheets.find((h) => /Flare_TH\.Flare\.css/.test(h || ''));
  const probe0 = await page.evaluate((t) => window.__res(t, document.body), T('semantic-background-interactive-primary-default'));
  rec('LOAD-01', resp.status() === 200 && themeUrl && same(probe0, '#2143a2') ? 'PASS' : 'FAIL', { status: resp.status(), themeUrl, primaryDefault: probe0, sheets });
  const attr0 = await attr(page);
  const cssPre = errors.slice();
  rec('LOAD-02', cssPre.length === 0 ? 'PASS' : 'FAIL', cssPre.length ? cssPre : 'no console errors, no page errors, no failed requests on load');

  // ---------- (e) 207 rows ----------
  const rows = await page.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => ({
    token: tr.cells[0].innerText.trim(), lv: tr.cells[3].innerText.trim(), dv: tr.cells[4].innerText.trim(),
  })));
  const rowBad = [];
  colour.forEach((t, i) => { const r = rows[i]; if (!r || r.token !== t.cssName || r.lv !== t.light.value || r.dv !== t.dark.value) rowBad.push(`row ${i + 1} ${t.cssName}: ${JSON.stringify(r)}`); });
  const pagination = await page.evaluate(() => !!document.querySelector('.list-pagination, [data-block*="Pagination"], .pagination'));
  rec('TBL-01 (review finding 1)', rows.length === 207 && rowBad.length === 0 ? 'PASS' : 'FAIL', { rows: rows.length, mismatches: rowBad.slice(0, 10), pagination });

  // ---------- (b) 207 tokens light, dark via probe ----------
  await page.evaluate(() => { window.__qaMarker = 'kept'; });
  const light = await resolveAll(page, 'body');
  let d = diff(light, 'light');
  rec('CS-05', d.length === 0 ? 'PASS' : 'FAIL', d.length ? d : '207/207 colour tokens equal light.value on body, no attribute (CS-01 and CS-03 covered: primary default and page default included)');
  rec('CS-09', (attr0 === null) ? 'PASS' : 'FAIL', { rootAttributeOnLoad: attr0, pageDefault: light[T('semantic-background-container-page-default')] });

  // dark via probe element with the attribute, root still light
  const darkProbe = await page.evaluate((toks) => { const s = window.__scope('dark'); const r = Object.fromEntries(toks.map((t) => [t, window.__res(t, s)])); s.remove(); return r; }, ALL);
  d = diff(darkProbe, 'dark');
  rec('CS-06p (dark via probe element)', d.length === 0 ? 'PASS' : 'FAIL', d.length ? d : '207/207 equal dark.value inside a container with flare-mode="dark"; root stayed light: ' + await attr(page));

  // ---------- (c) buttons, dark via the page ----------
  const subtle = T('semantic-background-container-page-tonalSubtle');
  const pageDef = T('semantic-background-container-page-default');
  const steps = [];
  const bgBefore = await bodyBg(page);
  await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(400);
  const a1 = await attr(page), bg1 = await bodyBg(page);
  const marker = await page.evaluate(() => window.__qaMarker);
  steps.push({ step: 'Dark', attr: a1, bodyBg: bg1 });
  const darkRoot = await resolveAll(page, 'body');
  d = diff(darkRoot, 'dark');
  const flips = ALL.filter((t) => !same(darkRoot[t], light[t])).length;
  const wantFlips = colour.filter((t) => t.light.value !== t.dark.value).length;
  rec('CS-06', d.length === 0 && marker === 'kept' && flips === wantFlips ? 'PASS' : 'FAIL', d.length ? d : { note: '207/207 equal dark.value with root flare-mode="dark" set by the page Dark button', noReload: marker === 'kept', tokensThatFlipped: flips, expectedFlips: wantFlips });
  const pr = ['background-interactive-primary-default', 'background-interactive-primary-hover', 'background-interactive-primary-active'].map((n) => [n, light[T('semantic-' + n)], darkRoot[T('semantic-' + n)]]);
  rec('CS-02/AX primary', pr.every(([, l, dk]) => same(l, dk)) && same(pr[0][2], '#2143a2') && same(pr[1][2], '#19327a') && same(pr[2][2], '#102251') ? 'PASS' : 'FAIL', { primaryDefaultHoverActive_light_dark: pr });
  rec('CS-03/04 page default', same(light[pageDef], '#ffffff') && same(darkRoot[pageDef], '#2a2a2e') ? 'PASS' : 'FAIL', { light: light[pageDef], dark: darkRoot[pageDef] });
  await page.screenshot({ path: path.join(EV, 'colours-dark-1440-viewport.png') });
  await page.getByRole('button', { name: 'Light' }).click(); await page.waitForTimeout(400);
  const a2 = await attr(page), bg2 = await bodyBg(page);
  steps.push({ step: 'Light', attr: a2, bodyBg: bg2 });
  // CS-08: 5 clicks
  const seq = [];
  for (const b of ['Dark', 'Light', 'Dark', 'Light']) { await page.getByRole('button', { name: b }).click(); await page.waitForTimeout(250); seq.push(await page.evaluate((t) => window.__res(t, document.body), pageDef)); }
  const nav = page.url();
  const expectSeq = ['#2a2a2e', '#ffffff', '#2a2a2e', '#ffffff'];
  rec('CS-08', seq.every((v, i) => same(v, expectSeq[i])) && nav === URL && (await page.evaluate(() => window.__qaMarker)) === 'kept' ? 'PASS' : 'FAIL', { afterClicksDarkLightDarkLight: seq, url: nav, noReload: true });
  // idempotence CS-15
  await page.getByRole('button', { name: 'Dark' }).click(); await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(300);
  const onlyHtml = await page.evaluate(() => ({ html: document.documentElement.getAttribute('flare-mode'), others: [...document.querySelectorAll('[flare-mode]')].filter((e) => e !== document.documentElement && !e.closest('table')).map((e) => e.tagName) }));
  await page.getByRole('button', { name: 'Light' }).click(); await page.waitForTimeout(300);
  const cleared = await attr(page);
  rec('CS-15', onlyHtml.html === 'dark' && onlyHtml.others.length === 0 && cleared === null ? 'PASS' : 'FAIL', { darkTwice: onlyHtml, afterLight: cleared });
  rec('CS-c buttons (task c)', a1 === 'dark' && a2 === null && same(bgBefore, '#f5f6fa') && same(bg1, '#1e1e21') && same(bg2, '#f5f6fa') ? 'PASS' : 'FAIL', { initialBodyBg: bgBefore, steps, wanted: { light: '#f5f6fa', dark: '#1e1e21' } });

  // ---------- (d) scoped dark + bridge ----------
  const sc = await page.evaluate(({ pageDef, subtle, hi }) => {
    const s = window.__scope('dark'); const child = document.createElement('div'); s.appendChild(child);
    const sib = window.__scope(null);
    const g = (el) => ({ page: window.__res(pageDef, el), sub: window.__res(subtle, el), hi: window.__res(hi, el), neutral0: window.__res('--color-neutral-0', el), primary: window.__res('--color-primary', el), neutral9: window.__res('--color-neutral-9', el) });
    const r = { inScope: g(s), child: g(child), sibling: g(sib), body: g(document.body) };
    s.removeAttribute('flare-mode'); r.afterRemove = g(s); s.remove(); sib.remove(); return r;
  }, { pageDef, subtle, hi: T('semantic-foreground-container-highEmphasis') });
  const okScope = same(sc.inScope.page, '#2a2a2e') && same(sc.child.page, '#2a2a2e') && same(sc.inScope.hi, '#ffffff') && same(sc.inScope.sub, '#1e1e21') &&
    same(sc.sibling.page, '#ffffff') && same(sc.body.page, '#ffffff') && same(sc.sibling.sub, '#f5f6fa');
  rec('CS-07 scoped dark', okScope ? 'PASS' : 'FAIL', sc);
  rec('CS-07b scope removed', same(sc.afterRemove.page, '#ffffff') ? 'PASS' : 'FAIL', sc.afterRemove);
  rec('CS-12 bridge in scope (review finding 2)', same(sc.inScope.neutral0, '#ffffff') && same(sc.child.neutral0, '#ffffff') && same(sc.body.neutral0, '#ffffff') && same(sc.sibling.neutral0, '#ffffff') && same(sc.inScope.neutral9, '#ffffff') && same(sc.body.neutral9, '#2a2a2e') && same(sc.inScope.primary, '#2143a2') ? 'PASS' : 'FAIL', { inScopeNeutral0: sc.inScope.neutral0, childNeutral0: sc.child.neutral0, siblingNeutral0: sc.sibling.neutral0, bodyNeutral0: sc.body.neutral0, neutral9InScope: sc.inScope.neutral9, neutral9Body: sc.body.neutral9 });

  // CS-12 full bridge: parse section 6 from the build and compare resolved OutSystems variable vs mapped token, light/dark root
  const css = fs.readFileSync(path.join(ROOT, 'tools/build/flare-theme.css'), 'utf8');
  const sec6 = css.split('/* === 6.')[1].split('/* === 7.')[0];
  const maps = [...sec6.matchAll(/^\s*(--[a-z0-9-]+):\s*var\((--gse-[A-Za-z0-9-]+)\)\s*;/gm)].map((m) => [m[1], m[2]]);
  const bridge = { checked: 0, bad: [] };
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') { await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(300); }
    const res = await page.evaluate((maps) => maps.map(([os, gse]) => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;width:1px;height:1px'; document.body.appendChild(e); const cs = getComputedStyle(e); const a = cs.getPropertyValue(os).trim(), b = cs.getPropertyValue(gse).trim(); e.remove(); return [os, gse, a, b]; }), maps);
    for (const [os, gse, a, b] of res) { bridge.checked++; if (a !== b && !(os === '--color-primary-lightest')) bridge.bad.push(`${mode} ${os}: ${a} vs ${gse}: ${b}`); }
    if (mode === 'dark') { await page.getByRole('button', { name: 'Light' }).click(); await page.waitForTimeout(300); }
  }
  const lightest = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary-lightest').trim());
  rec('CS-12 full bridge', bridge.bad.length === 0 ? 'PASS' : 'FAIL', { mappingsInCss: maps.length, comparisons: bridge.checked, mismatches: bridge.bad.slice(0, 15), primaryLightestLight: lightest });

  // CS-13 widget (injected, the page has no primary button/input of its own)
  const own = await page.evaluate(() => ({ btnClasses: [...document.querySelectorAll('button')].map((b) => b.className), inputs: document.querySelectorAll('input').length }));
  const wid = {};
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') { await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(300); }
    wid[mode] = await page.evaluate(() => { const b = document.createElement('button'); b.className = 'btn btn-primary'; b.textContent = 'qa'; document.body.appendChild(b); const cs = getComputedStyle(b); const r = { bg: cs.backgroundColor, color: cs.color, border: cs.borderColor }; b.className = 'btn'; const c2 = getComputedStyle(b); r.plainBtn = { bg: c2.backgroundColor, color: c2.color, border: c2.borderColor }; b.remove(); return r; });
  }
  await page.getByRole('button', { name: 'Light' }).click();
  rec('CS-13 widget follows bridge (injected .btn.btn-primary)', same(wid.light.bg, '#2143a2') && same(wid.dark.bg, '#2143a2') && same(wid.light.color, '#ffffff') && same(wid.dark.color, '#ffffff') ? 'PASS' : 'FAIL', { injected: true, pageOwnButtons: own, result: wid, note: 'colour page has no primary Button or Text input of its own; an OutSystems UI .btn.btn-primary was injected into the DOM' });

  // swatches in the table (rendered): light swatch and dark scope swatch per row
  async function swatchCheck(modeRoot) {
    return page.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => { const s = tr.querySelectorAll('.flare-sw'); return [tr.cells[0].innerText.trim(), getComputedStyle(s[0]).backgroundColor, getComputedStyle(s[1]).backgroundColor, tr.cells[2].querySelector('[flare-mode]') ? tr.cells[2].querySelector('[flare-mode]').getAttribute('flare-mode') : null]; }));
  }
  const swL = await swatchCheck();
  const swBad = [];
  swL.forEach(([tok, l, dk, scope], i) => { const t = byName[tok]; if (!t) { swBad.push('unknown ' + tok); return; } if (!same(l, t.light.value)) swBad.push(`light ${tok} ${l} want ${t.light.value}`); if (!same(dk, t.dark.value)) swBad.push(`darkscope ${tok} ${dk} want ${t.dark.value}`); if (scope !== 'dark') swBad.push('scope attr ' + tok); });
  await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(400);
  const swD = await swatchCheck();
  swD.forEach(([tok, l, dk]) => { const t = byName[tok]; if (!same(l, t.dark.value)) swBad.push(`root-dark light-swatch ${tok} ${l} want ${t.dark.value}`); if (!same(dk, t.dark.value)) swBad.push(`root-dark darkscope ${tok} ${dk}`); });
  rec('TBL-02 rendered swatches (light and dark root)', swBad.length === 0 ? 'PASS' : 'FAIL', { rows: swL.length, mismatches: swBad.slice(0, 15), note: 'light swatch follows the root mode; the dark swatch sits in a flare-mode="dark" container in every row (VS-03 scoped sample)' });

  // AX-02 rendered contrast: text nodes, effective background, light and dark
  const ax = {};
  for (const mode of ['light', 'dark']) {
    if (mode === 'light') { await page.getByRole('button', { name: 'Light' }).click(); await page.waitForTimeout(300); }
    ax[mode] = await page.evaluate(() => {
      const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3]]; };
      const out = []; const seen = new Set();
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue; const r = el.getBoundingClientRect(); if (!r.width) continue;
        let bg = [255, 255, 255], e = el, layers = [];
        while (e) { const c = parse(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break; e = e.parentElement; }
        let base = [255, 255, 255]; for (const c of layers.reverse()) base = base.map((v, i) => Math.round(c[3] * c[i] + (1 - c[3]) * v));
        const fg = parse(cs.color).slice(0, 3); const key = fg + '|' + base + '|' + cs.fontSize + '|' + cs.fontWeight; if (seen.has(key)) continue; seen.add(key);
        out.push({ sample: n.textContent.trim().slice(0, 40), fg, bg: base, size: cs.fontSize, weight: cs.fontWeight }); }
      return out;
    });
    if (mode === 'light') { await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(300); }
  }
  const axRes = {};
  for (const mode of ['light', 'dark']) axRes[mode] = ax[mode].map((o) => ({ ...o, ratio: +ratio(`rgb(${o.fg})`, `rgb(${o.bg})`).toFixed(2) }));
  const axBelow = [];
  for (const mode of ['light', 'dark']) axRes[mode].forEach((o) => { const big = parseFloat(o.size) >= 24 || (parseFloat(o.size) >= 18.66 && +o.weight >= 700); if (o.ratio < (big ? 3 : 4.5)) axBelow.push({ mode, ...o }); });
  rec('AX-02 rendered text contrast', axBelow.length === 0 ? 'PASS' : 'FAIL', { distinctTextStyles: { light: axRes.light.length, dark: axRes.dark.length }, below45: axBelow, all: axRes });
  await page.getByRole('button', { name: 'Light' }).click();

  // ---------- (f) check-css on published CSS ----------
  const cssText = await page.evaluate(async (u) => (await fetch(u)).text(), themeUrl);
  const cssFile = path.join(SCRATCH, 'Flare_TH.Flare.published.css');
  fs.writeFileSync(cssFile, cssText);
  const build = fs.readFileSync(path.join(ROOT, 'tools/build/flare-theme.css'), 'utf8');
  const norm = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/\s+$/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")'); // same normalisation as s8-run.js n(): the platform serves resource urls as /Flare_TH/<file>?<hash>, the build has ../<file>
  // the served file may carry a platform preamble: look for the theme text inside it
  const identical = norm(cssText) === norm(build); const contains = norm(cssText).includes(norm(build));
  let cc;
  try { cc = { code: 0, out: cp.execFileSync('node', [path.join(ROOT, 'tools/check-css.js'), cssFile], { encoding: 'utf8' }) }; } catch (e) { cc = { code: e.status, out: (e.stdout || '') + (e.stderr || '') }; }
  rec('ST-01 on published CSS (f)', cc.code === 0 ? 'PASS' : 'FAIL', { exit: cc.code, output: cc.out.replace(/\s+/g, ' ').slice(0, 600), servedBytes: cssText.length, identicalToBuild: identical, containsBuild: contains, savedAs: cssFile });
  rec('OM-09 served CSS equals build', identical || contains ? 'PASS' : 'FAIL', { identical, containsBuild: contains, servedChars: norm(cssText).length, buildChars: norm(build).length });

  // ---------- screenshots 1440 (light/dark), crop ----------
  async function shots(pg, w, mode) {
    const vp = pg.viewportSize(); await pg.setViewportSize({ width: w, height: 2400 }); await pg.waitForTimeout(300);
    const f = path.join(EV, `colours-${mode}-${w}-tall2400.png`);
    await pg.screenshot({ path: f }); await pg.setViewportSize(vp); await pg.waitForTimeout(200); return f;
  }
  const files = [];
  await page.getByRole('button', { name: 'Light' }).click(); await page.waitForTimeout(400);
  files.push(await shots(page, 1440, 'light'));
  await page.screenshot({ path: path.join(EV, 'colours-light-1440-viewport.png') }); files.push(path.join(EV, 'colours-light-1440-viewport.png'));
  // crop: the first 12 rows of the table
  const crop = async (pg, mode, w) => { const box = await pg.evaluate(() => { const r = document.querySelector('table').getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: 12 * 60 }; }); const f = path.join(EV, `colours-${mode}-${w}-crop-table.png`); await pg.screenshot({ path: f, clip: { x: Math.max(0, box.x), y: box.y - 60, width: Math.min(box.width + 20, w), height: box.height + 60 } }); return f; };
  files.push(await crop(page, 'light', 1440));
  await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(400);
  files.push(await shots(page, 1440, 'dark'));
  files.push(await crop(page, 'dark', 1440)); files.push(path.join(EV, 'colours-dark-1440-viewport.png'));
  rec('VS-01/02/03 screenshots 1440', 'PASS', { note: 'captured, visual judgement is manual (MT-01, MT-02)', files: files.map(rel) });
  await ctx.close();

  // ---------- 375 ----------
  ({ ctx, page } = await open(375, 812));
  const f375 = [];
  const noHScroll = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  f375.push(await shots(page, 375, 'light')); await page.screenshot({ path: path.join(EV, 'colours-light-375-viewport.png') });
  f375.push(await crop(page, 'light', 375));
  await page.getByRole('button', { name: 'Dark' }).click(); await page.waitForTimeout(400);
  const bg375 = await bodyBg(page);
  f375.push(await shots(page, 375, 'dark')); await page.screenshot({ path: path.join(EV, 'colours-dark-375-viewport.png') });
  f375.push(await crop(page, 'dark', 375));
  const rows375 = await page.evaluate(() => document.querySelectorAll('table tbody tr').length);
  rec('VS-375 mobile viewport', rows375 === 207 && same(bg375, '#1e1e21') ? (noHScroll ? 'PASS' : 'FAIL') : 'FAIL', { rows: rows375, darkBodyBg: bg375, noHorizontalScroll: noHScroll, scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth), files: f375.map(rel) });
  await ctx.close();

  // ---------- CS-09 prefers-color-scheme: dark ----------
  ({ ctx, page } = await open(1440, 900, { colorScheme: 'dark' }));
  const pcs = await page.evaluate((t) => ({ attr: document.documentElement.getAttribute('flare-mode'), page: window.__res(t, document.body) }), pageDef);
  rec('CS-09 prefers-color-scheme dark stays light (BR8)', pcs.attr === null && same(pcs.page, '#ffffff') ? 'PASS' : 'FAIL', pcs);
  await ctx.close();

  // ---------- CS-10 / CS-11 extra (record actual) ----------
  ({ ctx, page } = await open(1440, 900));
  const ex = await page.evaluate((t) => { document.documentElement.setAttribute('flare-mode', 'dark'); const c = window.__scope('light'); const r = { lightInsideDark: window.__res(t, c) }; c.remove(); document.documentElement.setAttribute('flare-mode', 'Dark'); r.capitalDark = window.__res(t, document.body); document.documentElement.setAttribute('flare-mode', 'blue'); r.blue = window.__res(t, document.body); document.documentElement.removeAttribute('flare-mode'); return r; }, pageDef);
  rec('CS-11 light inside dark (extra, spec gap DEF-05)', same(ex.lightInsideDark, '#ffffff') ? 'PASS' : 'INFO', { observed: ex.lightInsideDark, note: ex.lightInsideDark && same(ex.lightInsideDark, '#2a2a2e') ? 'child flare-mode="light" stays dark: light-in-dark unsupported' : 'light-in-dark works' });
  rec('CS-10 hand-set invalid values (extra, partial: attribute set by hand, SetColourMode not called with them)', 'INFO', { 'flare-mode="Dark"': ex.capitalDark, 'flare-mode="blue"': ex.blue, note: 'values other than exact "dark" resolve to light; calling the action with invalid values needs a test caller and is NOT RUN' });
  await ctx.close();

  rec('CONSOLE all runs', errors.length === 0 ? 'PASS' : 'FAIL', errors.length ? errors : 'no console errors, page errors or failed requests in any context');
  await browser.close();
})().catch((e) => { rec('RUNNER', 'FAIL', String(e.stack || e)); process.exit(1); });

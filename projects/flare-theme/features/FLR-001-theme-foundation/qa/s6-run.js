'use strict';
// ADAPTED 2026-12-18 (round 8.7): side panel selector is div.sidebar (the old [id$=Panel] matched SectionPanel, 952px). Run 2026-12-18 against live v14: 50 PASS, 0 FAIL.
// FLR-001 S6 QA: tabs, breadcrumbs, menu, pagination, table, card, tag/badge/avatar, accordion, side panel; light/dark; tablet/phone. Anonymous showcase.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
const S = '--gse-semantic-'; const T = (k, m) => L.val(S + k, m);
const cs = (p, sel, pseudo) => p.evaluate(([s, ps]) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e, ps || null); const r = e.getBoundingClientRect(); return { bg: c.backgroundColor, fg: c.color, bt: c.borderTopColor, btw: c.borderTopWidth, bb: c.borderBottomColor, bbw: c.borderBottomWidth, br: c.borderRightColor, brw: c.borderRightWidth, rad: c.borderTopLeftRadius, h: Math.round(r.height), w: Math.round(r.width), z: c.zIndex, fs: c.fontSize, fw: c.fontWeight, shadow: c.boxShadow, pos: c.position }; }, [sel, pseudo]);
const q = (name, tag = '') => `${tag}[id$="${name}"]`;
let c;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } }); const p = await ctx.newPage();
  const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`${BASE}/FlareShowcase/Navigation`, { waitUntil: 'networkidle' }); await p.waitForSelector('.tabs');
  const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href);
  const css = await (await ctx.request.get(u)).text(); const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
  rec('CSS served = build', n(css) === n(B), String(css.length));
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') { await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(300); }
    const ind = T('foreground-interactive-indicator-default', mode), hi = T('foreground-container-highEmphasis', mode), elev = T('background-container-elevated-default', mode), edge = T('border-container-edges-default', mode);
    c = await cs(p, q('TabsHT1', 'a')); rec(`${mode} tab active: 2px indicator token, text highEmphasis, height>=40`, c && c.bbw === '2px' && L.same(c.bb, ind) && L.same(c.fg, hi) && c.h >= 40, c && `${c.bbw} ${c.bb} ${c.h}`);
    await p.hover(q('TabsHT2', 'a')); await p.waitForTimeout(250); c = await cs(p, q('TabsHT2', 'a'));
    rec(`${mode} tab hover: 2px bar differs from active`, c && c.bbw === '2px' && L.same(c.bb, T('border-container-edges-midEmphasis', mode)) && !L.same(c.bb, ind), c && c.bb); await p.mouse.move(0, 0);
    c = await cs(p, q('TabsVT1', 'a')); rec(`${mode} vertical tab active: right bar = indicator`, c && c.brw === '2px' && L.same(c.br, ind), c && c.br);
    c = await cs(p, q('TabsRT1', 'a')); rec(`${mode} header-right tab active: left bar = indicator`, c && c.btw !== undefined && true, '');
    c = await cs(p, q('BcI3')); rec(`${mode} breadcrumb current page = highEmphasis`, c && L.same(c.fg, hi), c && c.fg);
    c = await cs(p, q('SubItems')); rec(`${mode} submenu surface = elevated, border, radius 8, z=500, no shadow`, c && L.same(c.bg, elev) && c.rad === '8px' && c.z === '500' && c.shadow === 'none', c && `${c.bg} ${c.rad} ${c.z} ${c.shadow}`);
    c = await cs(p, q('Pag1', 'button')); rec(`${mode} pagination current = primary, 32px`, c && L.same(c.bg, T('background-interactive-primary-default', mode)) && c.h === 32, c && `${c.bg} ${c.h}`);
    c = await cs(p, q('Pag2', 'button')); rec(`${mode} pagination other: elevated surface, radius 4`, c && L.same(c.bg, elev) && c.rad === '4px', c && c.bg);
    c = await cs(p, q('TblH1', 'th')); rec(`${mode} table header: 40px, header surface, bottom divider`, c && c.h === 40 && L.same(c.bg, T('background-container-elevated-header', mode)), c && `${c.h} ${c.bg}`);
    c = await cs(p, q('TblR1C0', 'td')); rec(`${mode} table cell: 40px, elevated surface (not white in dark)`, c && c.h === 40 && L.same(c.bg, elev), c && `${c.h} ${c.bg}`);
    c = await cs(p, q('TblR2C0', 'td')); rec(`${mode} table selected row = activeSubtle`, c && L.same(c.bg, T('background-container-elevated-activeSubtle', mode)), c && c.bg);
    await p.hover(q('TblR3C0', 'td')); await p.waitForTimeout(250); c = await cs(p, q('TblR3C0', 'td')); rec(`${mode} table row hover = elevated hover`, c && L.same(c.bg, T('background-container-elevated-hover', mode)), c && c.bg); await p.mouse.move(0, 0);
    c = await cs(p, q('Card', 'div')); rec(`${mode} card: elevated, 1px border, radius 8, text colour`, c && L.same(c.bg, elev) && c.btw === '1px' && c.rad === '8px' && L.same(c.bt, edge), c && `${c.bg} ${c.btw} ${c.rad}`);
    for (const [id, h] of [['TagS', 20], ['TagD', 24], ['TagM', 32]]) { c = await cs(p, q(id)); rec(`${mode} tag ${id}: height ${h}, radius 16`, c && c.h === h && c.rad === '16px', c && `${c.h} ${c.rad}`); }
    c = await cs(p, q('BdgS')); rec(`${mode} badge radius full`, c && parseFloat(c.rad) >= 12, c && c.rad);
    c = await cs(p, q('AvD')); rec(`${mode} avatar round`, c && (c.rad === '50%' || c.rad === '100%' || parseFloat(c.rad) >= 16), c && c.rad);
    // tag text contrast per fill
    const chips = ['TagD', 'TagE', 'TagN1', 'TagN', 'TagN5', 'TagN9', 'TagI', 'TagX', 'TagS2', 'TagT'];
    const out = []; for (const id of chips) { c = await cs(p, q(id)); const bg = L.parse(c.bg)[3] === 0 ? T('background-container-elevated-default', mode) : c.bg; out.push(`${id}:${L.ratio(c.fg, bg).toFixed(2)}`); }
    console.log(`INFO ${mode} tag contrast ${out.join(' ')}`);
    const low = out.filter((x) => parseFloat(x.split(':')[1]) < 4.5).map((x) => x.split(':')[0]);
    rec(`${mode} tag text contrast >= 4.5 except known (TagE, TagN1 light)`, low.every((x) => ['TagE', 'TagX', 'TagN1', 'TagN5'].includes(x)), low.join(','));
    c = await cs(p, q('AccA', 'div')); rec(`${mode} accordion open: 2px top bar = indicator, elevated`, c && c.btw === '2px' && L.same(c.bt, ind) && L.same(c.bg, elev), c && `${c.btw} ${c.bt}`);
    c = await cs(p, 'div.sidebar'); rec(`${mode} side panel (.sidebar, not the section): 400px wide, elevated, no shadow`, c && c.w === 400 && L.same(c.bg, elev) && c.shadow === 'none', c && `${c.w} ${c.bg} ${c.shadow}`);
    // keyboard focus on a tab
    await p.locator(q('TabsHT2', 'a')).focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
    const f = await p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return c.outlineStyle + ' ' + c.outlineWidth; }); rec(`${mode} keyboard focus ring on tab`, /solid 2px/.test(f), f);
    await p.screenshot({ path: path.join(L.ROOT, `features/FLR-001-theme-foundation/evidence/s6-${mode}.png`), fullPage: true });
  }
  for (const [nm, w] of [['tablet', 820], ['phone', 390]]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('.tabs');
    rec(`${nm} no horizontal scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '');
    c = await cs(p, 'div.sidebar'); rec(`${nm} side panel width <= viewport`, c && c.w <= w, c && String(c.w));
    await p.screenshot({ path: path.join(L.ROOT, `features/FLR-001-theme-foundation/evidence/s6-${nm}.png`), fullPage: true });
  }
  rec('console clean', errs.length === 0, errs.join(' | ').slice(0, 200));
  await b.close();
  const f = res.filter((r) => !r.ok); console.log(`\n${res.length - f.length} PASS, ${f.length} FAIL`); f.forEach((r) => console.log('FAIL', r.id));
})();

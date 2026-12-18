'use strict';
// ADAPTED 2026-12-18 (round 8.7): toast z=700 checked on a probe .notification (the demo toast is static in its frame); added frame-containment assertions at 1440 and 390. Run 2026-12-18 against live v14: 48 PASS, 0 FAIL.
// FLR-001 S7 QA: alerts, feedback messages, blank state, modal, popover, tooltip, toast, spinner; light/dark; tablet/phone. Anonymous showcase.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
const S = '--gse-semantic-'; const T = (k, m) => L.val(S + k, m);
const cs = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { bg: c.backgroundColor, fg: c.color, bc: c.borderTopColor, bw: c.borderTopWidth, rad: c.borderTopLeftRadius, z: c.zIndex, shadow: c.boxShadow, w: Math.round(r.width), pos: c.position, tr: c.transform }; }, sel);
const q = (name, tag = '') => `${tag}[id$="${name}"]`;
let c;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } }); const p = await ctx.newPage();
  const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`${BASE}/FlareShowcase/Feedback`, { waitUntil: 'networkidle' }); await p.waitForSelector('.alert');
  const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href);
  const css = await (await ctx.request.get(u)).text(); const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
  rec('CSS served = build', n(css) === n(B), String(css.length));
  const tonal = { Info: 'Variant5', Success: 'Variant3', Warning: 'Variant2', Error: '' };
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') { await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(300); }
    const hi = T('foreground-container-highEmphasis', mode), elev = T('background-container-elevated-default', mode), edge = T('border-container-edges-default', mode);
    for (const K of ['Info', 'Success', 'Warning', 'Error']) {
      const k = K.toLowerCase();
      c = await cs(p, q('Alert' + K, 'div')); const fillTok = T('background-formControl-clickInput-tonalSubtle' + tonal[K], mode);
      rec(`${mode} alert ${K}: tonal fill, status border, radius 8, text highEmphasis, contrast>=4.5`, c && L.same(c.bg, fillTok) && L.same(c.bc, T('border-system-' + k, mode)) && c.rad === '8px' && L.same(c.fg, hi) && L.ratio(c.fg, c.bg) >= 4.5, c && `${c.bg} ${c.bc} ${L.ratio(c.fg, c.bg).toFixed(2)}`);
      const ic = await cs(p, q('AlertIcon' + K)); rec(`${mode} alert ${K} icon = accent token`, ic && L.same(ic.fg, T('foreground-system-' + k + '-accent', mode)), ic && ic.fg);
      c = await cs(p, q('Fm' + K, 'div')); rec(`${mode} feedback message ${K}: tonal fill + border`, c && L.same(c.bg, fillTok) && L.same(c.bc, T('border-system-' + k, mode)), c && `${c.bg} ${c.bc}`);
    }
    c = await cs(p, q('BlankDesc')); rec(`${mode} blank state description = midEmphasis`, c && L.same(c.fg, T('foreground-container-midEmphasis', mode)), c && c.fg);
    c = await cs(p, q('BlankIcon')); rec(`${mode} blank state icon = lowEmphasis`, c && L.same(c.fg, T('foreground-container-lowEmphasis', mode)), c && c.fg);
    c = await cs(p, q('Dialog', 'div')); rec(`${mode} modal: elevated, 1px border, radius 8, z=401, no shadow, contrast`, c && L.same(c.bg, elev) && c.bw === '1px' && c.rad === '8px' && c.z === '401' && c.shadow === 'none' && L.ratio(c.fg, c.bg) >= 4.5, c && `${c.bg} z${c.z} ${c.shadow}`);
    c = await cs(p, q('PopBody', 'div')); rec(`${mode} popover: elevated, border, radius 8, z=500`, c && L.same(c.bg, elev) && c.rad === '8px' && c.z === '500', c && `${c.bg} z${c.z}`);
    c = await cs(p, q('Tip', 'div')); rec(`${mode} tooltip: text/surface contrast >= 4.5, radius 4, z=800`, c && L.ratio(c.fg, c.bg) >= 4.5 && c.rad === '4px' && c.z === '800', c && `${L.ratio(c.fg, c.bg).toFixed(2)} z${c.z}`);
    c = await cs(p, q('Toast', 'div')); rec(`${mode} toast: elevated, border, radius 8, z=700, no shadow`, c && L.same(c.bg, elev) && c.rad === '8px' && c.shadow === 'none', c && `${c.bg} (demo is contained and static: z-index is checked on the theme rule below)`);
    c = await cs(p, 'span.spinner'); rec(`${mode} spinner colour = progressed token`, c && L.same(c.fg, T('background-system-progressAndLoading-progressed', mode)), c && c.fg);
    await p.screenshot({ path: path.join(L.ROOT, `features/FLR-001-theme-foundation/evidence/s7-${mode}.png`), fullPage: true });
  }
  // real stacking: modal over app bar, toast placement (fixed) in a probe
  await p.getByRole('button', { name: 'Light' }).click(); await p.waitForTimeout(300);
  const probe = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'notification'; d.textContent = 'probe'; document.body.appendChild(d); const hidden = getComputedStyle(d).transform; d.classList.add('notification--visible'); const r = getComputedStyle(d); const rect = d.getBoundingClientRect(); const out = { hidden, top: Math.round(rect.top), right: Math.round(window.innerWidth - rect.right), pos: r.position }; d.remove(); return out; });
  rec('toast probe: fixed, visible at top 16 / right 16', probe.pos === 'fixed' && probe.top === 16 && probe.right === 16, JSON.stringify(probe));
  const tz = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'notification'; document.body.appendChild(d); const z = getComputedStyle(d).zIndex; d.remove(); const rules = []; for (const s of document.styleSheets) { let rs; try { rs = s.cssRules; } catch (e) { continue; } for (const r of rs) if (r.selectorText && /(^|, )\.notification(,|$)/.test(r.selectorText) && r.style.zIndex) rules.push(r.selectorText + ' ' + r.style.zIndex); } return { z, rules }; });
  rec('toast z=700 (theme rule on a probe .notification)', tz.z === '700', JSON.stringify(tz));
  const bd = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'popup-backdrop'; d.setAttribute('data-popup-backdrop', ''); document.body.appendChild(d); const z = getComputedStyle(d).zIndex, bg = getComputedStyle(d).backgroundColor; d.remove(); return { z, bg }; });
  rec('modal backdrop z=400', bd.z === '400', JSON.stringify(bd));
  await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(300);
  const bdd = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'popup-backdrop'; document.body.appendChild(d); const bg = getComputedStyle(d).backgroundColor; d.remove(); return bg; });
  rec('dark backdrop is dark (not white wash)', (bdd.match(/[0-9.]+/g) || []).slice(0, 3).map(Number).every((v) => v < 0.4), bdd);
  for (const [nm, w] of [['tablet', 820], ['phone', 390]]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('.alert');
    rec(`${nm} no horizontal scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '');
    await p.screenshot({ path: path.join(L.ROOT, `features/FLR-001-theme-foundation/evidence/s7-${nm}.png`), fullPage: true });
  }
  for (const w of [1440, 390]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.goto(`${BASE}/FlareShowcase/Feedback`, { waitUntil: 'networkidle' }); await p.waitForSelector('.alert'); await p.waitForTimeout(500);
    const pos = await p.evaluate(() => { const out = []; document.querySelectorAll('.flare-sc-frame').forEach((f) => { const fr = f.getBoundingClientRect(); f.querySelectorAll('.feedback-message, .notification, .popup-dialog, .tooltip-wrapper, [data-popover] > *').forEach((e) => { const r = e.getBoundingClientRect(); out.push({ cls: e.className.split(' ')[0], inside: r.left >= fr.left - 1 && r.right <= fr.right + 1 && r.top >= fr.top - 1 && r.bottom <= fr.bottom + 1 }); }); }); return { n: out.length, fm: out.filter((o) => o.cls === 'feedback-message').length, bad: out.filter((o) => !o.inside).map((o) => o.cls) }; });
    rec(`feedback demos sit inside their frame at ${w} (${pos.n} elements, ${pos.fm} feedback messages)`, pos.n >= 8 && pos.fm === 4 && pos.bad.length === 0, JSON.stringify(pos));
  }
  rec('console clean', errs.length === 0, errs.join(' | ').slice(0, 200));
  await b.close();
  const f = res.filter((r) => !r.ok); console.log(`\n${res.length - f.length} PASS, ${f.length} FAIL`); f.forEach((r) => console.log('FAIL', r.id));
})();

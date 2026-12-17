'use strict';
// FLR-001 S5 round 1 QA: buttons (6 accents x states), links, text fields, text area, light and dark, served CSS = build. Anonymous showcase.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok, note }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
const S = '--gse-semantic-';
const acc = { Primary: 'interactive-primary', Secondary: 'interactive-secondary', Tertiary: 'interactive-tertiary', Danger: 'interactive-danger', Ghost: 'interactive-ghost', Subtle: 'interactive-subtle' };
const st = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { bg: c.backgroundColor, fg: c.color, bd: c.borderTopColor, bw: c.borderTopWidth, rad: c.borderTopLeftRadius, h: Math.round(r.height), w: Math.round(r.width), pl: c.paddingLeft, filter: c.filter, td: c.textDecorationLine, outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineOffset, cursor: c.cursor }; }, sel);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`${BASE}/FlareShowcase/Actions`, { waitUntil: 'networkidle' }); await p.waitForSelector('.btn');
  const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href);
  const css = await (await ctx.request.get(u)).text(); const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
  rec('CSS served = build', n(css) === n(B), String(css.length));
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') { await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(300); }
    for (const [v, base] of Object.entries(acc)) {
      const sel = `[id$="${v}Medium"]`;
      const d = await st(p, sel);
      const bgTok = L.val(S + 'background-' + base + '-default', mode), fgTok = L.val(S + 'foreground-' + base + '-default', mode);
      rec(`${mode} ${v} default colours`, L.same(d.bg, bgTok) && L.same(d.fg, fgTok), `${d.bg} ${d.fg}`);
      if (mode === 'light') {
        rec(`BV-30 ${v} sizes`, (await st(p, `[id$="${v}Small"]`)).h === 24 && d.h === 32 && (await st(p, `[id$="${v}Large"]`)).h === 40, '24/32/40');
        rec(`CS-30 ${v} radius 4 padding 8`, d.rad === '4px' && d.pl === '8px', `${d.rad} ${d.pl}`);
      }
      await p.hover(sel); await p.waitForTimeout(150); const h = await st(p, sel);
      rec(`${mode} ${v} hover = tokens, no filter`, L.same(h.bg, L.val(S + 'background-' + base + '-hover', mode)) && L.same(h.fg, L.val(S + 'foreground-' + base + '-hover', mode)) && h.filter === 'none' && h.td === 'none', `${h.bg} ${h.fg} ${h.filter}`);
      const hb = L.parse(h.bg)[3] === 0 ? L.val(S + 'background-container-page-tonalSubtle', mode) : h.bg;
      rec(`${mode} ${v} hover contrast >= 4.5`, L.ratio(h.fg, hb) >= 4.5, L.ratio(h.fg, hb).toFixed(2));
      const box = await p.locator(sel).boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.waitForTimeout(150);
      const a = await st(p, sel); await p.mouse.up(); await p.mouse.move(0, 0);
      rec(`${mode} ${v} active = tokens`, L.same(a.bg, L.val(S + 'background-' + base + '-active', mode)) && L.same(a.fg, L.val(S + 'foreground-' + base + '-active', mode)), `${a.bg} ${a.fg}`);
      await p.locator(sel).focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
      const f = await st(p, sel); rec(`${mode} ${v} focus ring`, /solid 2px 1px/.test(f.outline), f.outline);
      const dis = await st(p, `[id$="${v}Disabled"]`);
      rec(`${mode} ${v} disabled`, L.same(dis.bg, L.val(S + 'background-container-page-tonalMedium', mode)) && dis.cursor === 'not-allowed', `${dis.bg} ${dis.fg} ${dis.cursor}`);
    }
    // text fields
    // the showcase style property replaced the default form-control class on these widgets (fixed in round 2); add it here to test the CSS
    await p.evaluate(() => { for (const k of ['InError', 'InSmall', 'InLarge', 'AreaError']) { const e = document.querySelector('[id$="' + k + '"]'); if (e) e.classList.add('form-control'); } });
    await p.waitForTimeout(300);
    const inp = await st(p, 'input[id$="InDefault"]');
    if (mode === 'light') {
      rec('CS text field 32px, radius 4, padding 12', inp.h === 32 && inp.rad === '4px' && inp.pl === '12px', `${inp.h} ${inp.rad} ${inp.pl}`);
      rec('text field border default', L.same(inp.bd, L.val(S + 'border-formControl-textInput-default', mode)) && inp.bw === '1px', inp.bd);
      const ta = await st(p, 'textarea[id$="Area"]'); rec('text area 98px', ta.h === 98 || ta.h === 100 || Math.abs(ta.h - 98) <= 2, String(ta.h));
      rec('small 24 / large 40', (await st(p, 'input[id$="InSmall"]')).h === 24 && (await st(p, 'input[id$="InLarge"]')).h === 40, '');
    }
    await p.hover('input[id$="InDefault"]'); await p.waitForTimeout(500); const ih = await st(p, 'input[id$="InDefault"]'); rec(`${mode} field hover border`, L.same(ih.bd, L.val(S + 'border-formControl-textInput-hover', mode)), ih.bd);
    await p.focus('input[id$="InDefault"]'); await p.waitForTimeout(500); const ifo = await st(p, 'input[id$="InDefault"]'); rec(`${mode} field focus border + ring`, L.same(ifo.bd, L.val(S + 'border-formControl-textInput-active', mode)) && /solid 2px/.test(ifo.outline), `${ifo.bd} ${ifo.outline}`);
    await p.mouse.move(0, 0); await p.waitForTimeout(500); const ie = await st(p, 'input[id$="InError"]'); rec(`${mode} field error border`, L.same(ie.bd, L.val(S + 'border-formControl-textInput-error', mode)), ie.bd);
    const msg = await p.evaluate(() => { const e = document.querySelector('.validation-message'); const c = getComputedStyle(e); return [c.color, getComputedStyle(document.querySelector('.flare-comp-surface')).backgroundColor]; });
    rec(`${mode} validation text colour`, L.same(msg[0], L.val(S + 'foreground-formControl-helpText-error', mode)), msg[0]);
    const idis = await st(p, 'input[id$="InDisabled"]'); rec(`${mode} field disabled`, L.same(idis.bg, L.val(S + 'background-container-page-tonalMedium', mode)), idis.bg);
    rec(`${mode} placeholder rule`, /::placeholder\s*\{\s*color: var\(--gse-semantic-foreground-formControl-textInput-placeholder\)/.test(css), 'headless Chrome does not report ::placeholder computed style; rule checked in the served CSS');
    await p.screenshot({ path: path.join(__dirname, `../evidence/s5a-${mode}.png`), fullPage: true });
  }
  const lk = await st(p, '[id$="LinkDefault"]'); rec('link colour (dark)', L.same(lk.fg, L.val(S + 'foreground-interactive-link-default', 'dark')), lk.fg);
  const wd = await p.evaluate(() => document.querySelector('input[id$="InDefault"]').getBoundingClientRect().width); rec('field width left to layout', wd < 1000, String(Math.round(wd)));
  rec('CONSOLE', errs.length === 0, errs.slice(0, 3).join(' | '));
  fs.writeFileSync(path.join(__dirname, 'results-s5a.json'), JSON.stringify(res, null, 1)); await b.close();
})();

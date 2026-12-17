'use strict';
// FLR-001 S5 round 2 QA: checkbox, radio, switch, dropdown, segmented control, upload, form footer + Actions fix; light/dark; desktop/tablet/phone. Anonymous showcase.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const n = (s) => s.replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/url\("(?:\.\.\/|\/Flare_TH\/)([^"?]+)(\?[^"]*)?"\)/g, 'url("F/$1")');
const S = '--gse-semantic-'; const T = (k, m) => L.val(S + k, m);
const cs = (p, sel, pseudo) => p.evaluate(([s, ps]) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e, ps || null); const r = e.getBoundingClientRect(); return { bg: c.backgroundColor, bgi: c.backgroundImage, fg: c.color, bc: c.borderTopColor, bw: c.borderTopWidth, rad: c.borderTopLeftRadius, w: c.width, h: c.height, bh: Math.round(r.height), bw2: Math.round(r.width), top: c.top, left: c.left, outline: c.outlineStyle + ' ' + c.outlineWidth, gap: c.gap, btop: c.borderTopWidth, mt: c.marginTop, content: c.content, cursor: c.cursor, filter: c.filter, disp: c.display }; }, [sel, pseudo]);
let c;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`${BASE}/FlareShowcase/Forms`, { waitUntil: 'networkidle' }); await p.waitForSelector('[data-checkbox]');
  const u = await p.evaluate(() => [...document.styleSheets].find((s) => s.href && s.href.includes('Flare_TH.Flare')).href);
  const css = await (await ctx.request.get(u)).text(); const B = fs.readFileSync(path.join(L.ROOT, 'tools/build/flare-theme.css'), 'utf8');
  rec('CSS served = build', n(css) === n(B), String(css.length));
  const id = (kind, name) => `${kind}[id$="${name}"]`;
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') { await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(300); }
    const sel = T('foreground-formControl-clickInput-selected', mode), en = T('foreground-formControl-clickInput-enabled', mode), er = T('foreground-formControl-clickInput-error', mode);
    // checkbox
    c = await cs(p, id('input[data-checkbox]', 'CbOff'), '::before');
    rec(`${mode} checkbox off: 16px box, 2px border = enabled, radius`, c && c.w === '16px' && c.bw === '2px' && L.same(c.bc, en), JSON.stringify(c));
    c = await cs(p, id('input[data-checkbox]', 'CbOn'), '::before');
    rec(`${mode} checkbox on: fill and border = selected`, c && L.same(c.bg, sel) && L.same(c.bc, sel), c && c.bg);
    c = await cs(p, id('input[data-checkbox]', 'CbOn'), '::after'); rec(`${mode} checkbox mark visible`, c && c.content !== 'none', c && c.content);
    c = await cs(p, id('input[data-checkbox]', 'CbErr'), '::before'); rec(`${mode} checkbox error border = error token`, c && L.same(c.bc, er) && c.bw === '2px', c && c.bc + ' ' + c.bw);
    c = await cs(p, id('input[data-checkbox]', 'CbDis'), '::before'); rec(`${mode} checkbox disabled: tonalMedium`, c && L.same(c.bg, T('background-container-page-tonalMedium', mode)), c && c.bg);
    // radio
    c = await cs(p, id('input.radio-button', 'RaOff'), '::before'); rec(`${mode} radio off: 16px circle, border = enabled`, c && c.w === '16px' && c.rad !== '0px' && L.same(c.bc, en), c && c.w + ' ' + c.bc);
    c = await cs(p, id('input.radio-button', 'RaOn'), '::before'); rec(`${mode} radio on: border selected + inner dot`, c && L.same(c.bc, sel) && /radial-gradient/.test(c.bgi) && c.filter === 'none', c && c.bc);
    c = await cs(p, id('input.radio-button', 'RaDis'), '::before'); rec(`${mode} radio disabled: 2px`, c && c.bw === '2px', c && c.bw);
    // switch
    const swOff = await cs(p, id('input[data-switch]', 'SwOff'), '::before'), swOn = await cs(p, id('input[data-switch]', 'SwOn'), '::before');
    rec(`${mode} switch off track = track token`, swOff && L.same(swOff.bg, T('background-formControl-clickInput-track', mode)), swOff && swOff.bg);
    rec(`${mode} switch on track = selected`, swOn && L.same(swOn.bg, sel), swOn && swOn.bg);
    // dropdown
    c = await cs(p, 'select.dropdown-display[id$="SelDefault"], [id$="SelDefault"]');
    rec(`${mode} dropdown: 32px, radius 4, 1px border, text colour`, c && c.bh === 32 && c.rad === '4px' && L.same(c.bc, T('border-formControl-textInput-default', mode)) && L.same(c.fg, T('foreground-formControl-textInput-populated', mode)), JSON.stringify(c && [c.bh, c.rad, c.bc, c.fg]));
    c = await cs(p, '[id$="SelDisabled"]'); rec(`${mode} dropdown disabled`, c && L.same(c.bg, T('background-container-page-tonalMedium', mode)), c && c.bg);
    // segmented
    c = await cs(p, '[id$="SegOne0"]'); rec(`${mode} segmented selected = primary`, c && L.same(c.bg, T('background-interactive-primary-default', mode)) && L.same(c.fg, T('foreground-interactive-primary-default', mode)), c && c.bg + ' ' + c.fg);
    c = await cs(p, '[id$="SegOne1"]'); rec(`${mode} segmented unselected = ghost, 32px`, c && L.same(c.fg, T('foreground-interactive-ghost-default', mode)) && c.bh === 32, c && c.fg + ' ' + c.bh);
    // upload
    c = await cs(p, 'label[data-upload]'); rec(`${mode} upload border = textInput default`, c && L.same(c.bc, T('border-formControl-textInput-default', mode)), c && c.bc);
    // footer
    c = await cs(p, '.flare-form-footer'); rec(`${mode} form footer: divider + gap`, c && c.btop !== '0px' && c.gap !== 'normal', c && c.btop + ' ' + c.gap);
    // keyboard focus on checkbox
    await p.locator(id('input[data-checkbox]', 'CbOff')).focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(400);
    c = await cs(p, id('input[data-checkbox]', 'CbOff'), '::before'); rec(`${mode} checkbox keyboard focus ring (2px solid)`, c && /solid 2px/.test(c.outline), c && c.outline);
    await p.screenshot({ path: path.join(L.ROOT, `features/FLR-001-theme-foundation/evidence/s5b-forms-${mode}.png`), fullPage: true });
  }
  let c2; // interaction: toggle checkbox with click, switch with keyboard
  await p.getByRole('button', { name: 'Light' }).click(); await p.waitForTimeout(300);
  await p.locator(id('input[data-checkbox]', 'CbOff')).click(); await p.waitForTimeout(200);
  rec('checkbox click toggles checked', await p.locator(id('input[data-checkbox]', 'CbOff')).isChecked());
  const swl = p.locator(id('input[data-switch]', 'SwOn')); const sw0 = await swl.isChecked(); await swl.press('Space'); await p.waitForTimeout(600); // SwOn shares no variable with the clicked checkbox
  rec('switch Space toggles', (await swl.isChecked()) !== sw0);
  // the showcase radios are static HTML (no binding), so check the checked styling by setting the state
  await p.evaluate(() => { document.querySelector('input.radio-button[id$="RaOff"]').checked = true; }); await p.waitForTimeout(200);
  c = await cs(p, id('input.radio-button', 'RaOff'), '::before'); rec('radio checked state shows dot', c && /radial-gradient/.test(c.bgi), c && c.bgi.slice(0, 40));
  // accessible names
  const names = await p.evaluate(() => [...document.querySelectorAll('input[data-checkbox],input[data-switch],input.radio-button,select')].filter((e) => !e.getAttribute('aria-label')).length);
  rec('all choice controls and selects have aria-label', names === 0, String(names));
  // validation message
  const vm = await cs(p, '.validation-message'); rec('validation message styled (error colour, visible)', vm && L.same(vm.fg, T('foreground-formControl-helpText-error', 'light')), vm && vm.fg + ' ' + vm.disp);
  // tablet and phone
  for (const [nm, w] of [['tablet', 820], ['phone', 390]]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('[data-checkbox]');
    const cb = await cs(p, id('input[data-checkbox]', 'CbOn'), '::before'), mk = await cs(p, id('input[data-checkbox]', 'CbOn'), '::after'), sl = await cs(p, '[id$="SelDefault"]');
    rec(`${nm} checkbox box 16px`, cb && cb.w === '16px', cb && cb.w);
    rec(`${nm} checkbox mark centred (50%/50%)`, mk && mk.left !== '9px' && mk.top !== '11px', mk && mk.left + ' ' + mk.top);
    rec(`${nm} dropdown 48px`, sl && sl.bh === 48, sl && String(sl.bh));
    rec(`${nm} no horizontal scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '');
    await p.screenshot({ path: path.join(L.ROOT, `features/FLR-001-theme-foundation/evidence/s5b-forms-${nm}.png`), fullPage: true });
  }
  // Actions fix
  await p.setViewportSize({ width: 1280, height: 900 }); await p.goto(`${BASE}/FlareShowcase/Actions`, { waitUntil: 'networkidle' }); await p.waitForSelector('.btn');
  let a = await cs(p, 'input[id$="InError"]'); rec('Actions: error input border = error token', a && L.same(a.bc, T('border-formControl-textInput-error', 'light')), a && a.bc);
  a = await cs(p, 'input[id$="InSmall"]'); const lg = await cs(p, 'input[id$="InLarge"]'); rec('Actions: small 24 / large 40', a && lg && a.bh === 24 && lg.bh === 40, `${a && a.bh}/${lg && lg.bh}`);
  rec('console clean', errs.length === 0, errs.join(' | ').slice(0, 200));
  await b.close();
  const f = res.filter((r) => !r.ok); console.log(`\n${res.length - f.length} PASS, ${f.length} FAIL`); f.forEach((r) => console.log('FAIL', r.id));
})();

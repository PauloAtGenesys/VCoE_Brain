// DEF-02 layout measurements on v24 at 1280 and 375 px: states default / period applied / invalid period.
// Read-only (only changes filter inputs in the browser, no data written). Output: evidence/qa-run2/ (QA_OUT)
const L = require('./qa-lib.js'); const { log, setDate, shot, settle } = L;
const measure = o => o.page.evaluate(() => {
  const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; };
  const q = s => document.querySelector(s);
  const from = q('#FromDateInput'), to = q('#ToDateInput'), clear = q('#ClearDatesButton');
  const lab = id => q(`label[for="${id}"]`);
  const fields = [...document.querySelectorAll('.period-field')], msgs = [...document.querySelectorAll('.period-message')];
  const table = q('table') || q('.table-records') || q('[role=table]');
  const note = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /export/i.test(e.innerText || '') && /(Excel|file|period|filters)/i.test(e.innerText || '') && e.tagName !== 'BUTTON' && e.tagName !== 'SCRIPT');
  const vm = [...document.querySelectorAll('.validation-message')].map(e => ({ text: e.innerText.trim(), rect: r(e), lines: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || 16)), pos: getComputedStyle(e).position, parentClass: e.parentElement.className }));
  const sw = [...document.querySelectorAll('.filter-switch')].map(r);
  const cs = e => e ? { display: getComputedStyle(e).display, gap: getComputedStyle(e).gap, flexWrap: getComputedStyle(e).flexWrap, alignItems: getComputedStyle(e).alignItems, paddingTop: getComputedStyle(e).paddingTop, minHeight: getComputedStyle(e).minHeight } : null;
  const period = fields[0] && fields[0].parentElement;
  const toField = to && to.closest('.period-field');
  const formAnc = []; for (let e = to; e; e = e.parentElement) if (e.classList && e.classList.contains('form')) formAnc.push(e.tagName + '.' + e.className.slice(0, 40));
  return {
    vw: innerWidth, scrollW: document.documentElement.scrollWidth,
    switches: sw, fromLabel: r(lab('FromDateInput')), fromInput: r(from), toLabel: r(lab('ToDateInput')), toInput: r(to), clear: r(clear),
    fields: fields.map(r), periodMsgs: msgs.map(r), periodRow: r(period), table: r(table), noteText: note ? note.innerText.trim().slice(0, 80) : null, note: r(note),
    validationMessages: vm, ariaInvalidTo: to.getAttribute('aria-invalid'), toClass: to.className,
    css: { period: cs(period), clearField: cs(clear.closest('.period-clear')), msg: cs(msgs[0]), field: cs(fields[0]), switchRow: cs(q('.filter-switch') && q('.filter-switch').parentElement) },
    formAncestors: formAnc,
    styleAttrs: [...document.querySelectorAll('.period-field, .period-clear, .period-message, .filter-switch, .period-field *, .period-clear *')].filter(e => e.getAttribute('style')).map(e => e.tagName + '#' + e.id + ' style=' + e.getAttribute('style')).slice(0, 10),
    liveCssRules: [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(x => x.cssText); } catch { return []; } }).filter(t => /period-|filter-switch|\.gap-base|\.flex-wrap|align-items-flex-start/.test(t)).slice(0, 12),
  };
});
(async () => {
  const o = await L.open(); const p = o.page; const res = {};
  for (const [vw, vh] of [[1280, 900], [375, 800]]) {
    await p.setViewportSize({ width: vw, height: vh }); await p.waitForTimeout(700);
    await p.locator('#ClearDatesButton').click(); await settle(p);
    let m = await measure(o); res[vw + '-default'] = m; await shot(o, `r2-${vw}-1-default`);
    await setDate(o, 'FromDateInput', '2025-09-01'); await setDate(o, 'ToDateInput', '2025-09-30');
    m = await measure(o); res[vw + '-period'] = m; await shot(o, `r2-${vw}-2-period`);
    await setDate(o, 'FromDateInput', '2025-10-01');
    m = await measure(o); res[vw + '-invalid'] = m; await shot(o, `r2-${vw}-3-invalid`);
    // viewport-only shot of the filter area
    await p.screenshot({ path: L.OUT + `/r2-${vw}-3-invalid-viewport.png` });
    // label click focuses input
    await p.locator('label[for="FromDateInput"]').click(); const f1 = await p.evaluate(() => document.activeElement.id);
    await p.locator('label[for="ToDateInput"]').click(); const f2 = await p.evaluate(() => document.activeElement.id);
    res[vw + '-labelFocus'] = [f1, f2];
    await p.locator('#ClearDatesButton').click(); await settle(p);
    m = await measure(o); res[vw + '-afterClear'] = m;
  }
  require('fs').writeFileSync(L.OUT + '/layout-measure.json', JSON.stringify(res, null, 1));
  log('R2-layout measurements captured', 'INFO', 'evidence/qa-run2/layout-measure.json');
  log('R2-layout console errors', o.errors.length === 0 ? 'PASS' : 'FAIL', o.errors.slice(0, 5));
  await o.browser.close();
})();

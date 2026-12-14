// Empty-period export on v27, with fast toast capture (toasts vanish within seconds, so poll right after the click).
const L = require('./qa-lib.js'); const { eq, setDate, setSwitch, shot, settle } = L;
const msg = 'No results for the selected period.';
// Sep 2025 is empty ONLY because of SBX-002 (v26 had 6,509 uses in Sep 2025, none Salesforce-linked: Salesforce-linked was already 0) ; From 2026-12-10: no data at all
const cases = [['TC-D5', 'Sep 2025', '2025-09-01', '2025-09-30'], ['TC-D6', 'From 2026-12-10 only', '2026-12-10', ''], ['TC-D6b', 'one day 2026-12-09', '2026-12-09', '2026-12-09']];
(async () => {
  const o = await L.open(); const p = o.page;
  for (const [id, label, f, t] of cases) {
    await p.locator('#ClearDatesButton').click(); await settle(p);
    await setDate(o, 'FromDateInput', f); await setDate(o, 'ToDateInput', t);
    const before = L.count(o, /GetCalculatorData/); let dl = null; p.once('download', d => dl = d);
    await p.getByRole('button', { name: 'Export', exact: true }).click();
    const seen = new Set(); let shotDone = false;
    for (let i = 0; i < 20; i++) { await p.waitForTimeout(250); const ts = await L.toastText(p); ts.forEach(x => seen.add(x)); if (!shotDone && ts.some(x => x.includes(msg))) { await shot(o, `e-${id}-empty-toast`, false); shotDone = true; } }
    await settle(p);
    eq(`${id} export empty period ${label}: Info toast, no file, one server call`, [...seen].includes(msg) && !dl && L.count(o, /GetCalculatorData/) - before === 1, { toasts: [...seen], downloaded: !!dl, calls: L.count(o, /GetCalculatorData/) - before }, `evidence/qa/e-${id}-empty-toast.png`);
  }
  L.log('TC-CONSOLE-q3 console errors in the empty-export run', o.errors.length === 0 ? 'PASS' : 'FAIL', o.errors.slice(0, 5));
  await o.browser.close();
})();

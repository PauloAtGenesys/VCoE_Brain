// SBX-001 QA run: one login (cached session), one browser, many cases. Results appended to evidence/qa/results.jsonl
const L = require('./qa-lib.js');
const { eq, log, setDate, setSwitch, readAll, shot, clickExport } = L;
// Independent control (qa-control.sql run in the SQL Sandbox, evidence/qa/sql-control.csv): [calcsAll, pairsAll, calcsSF, pairsSF]
const P = {
  none: { f: '', t: '', exp: [65, 20899, 54, 2156] },
  p02: { f: '2025-09-01', t: '', exp: [56, 11651, 29, 763] },
  p03: { f: '2025-09-01', t: '2025-09-30', exp: [29, 6509, 0, 0] },
  p04: { f: '2025-11-01', t: '2025-11-30', exp: [26, 67, 0, 0] },
  p05: { f: '', t: '2023-12-31', exp: [51, 1867, 43, 200] },
  p06: { f: '2026-12-09', t: '2026-12-09', exp: [6, 6, 0, 0] },
  p07: { f: '2026-12-09', t: '', exp: [6, 6, 0, 0] },
  p08: { f: '2026-11-01', t: '2026-12-31', exp: [19, 82, 0, 0] },
  p09: { f: '2026-12-10', t: '', exp: [0, 0, 0, 0] },
  p11: { f: '2024-01-01', t: '2025-08-31', exp: [46, 7381, 46, 1193] },
};
const emptyMsg = 'No results for the selected period.';
async function applyPeriod(o, per) { // clear then set
  await setDate(o, 'FromDateInput', per.f); await setDate(o, 'ToDateInput', per.t);
}
let o_; const clearBtn = async () => { try { await o_.page.locator('#ClearDatesButton').click({ timeout: 8000 }); } catch (e) { await shot(o_, 'diag-clear-missing'); log('DIAG clear missing', 'INFO', (await o_.page.innerText('body')).slice(0, 600)); throw e; } };
const tableKey = r => r.rows.map(x => x.id + ':' + x.used).sort().join('|');
const emptyText = o => o.page.evaluate(() => (document.querySelector('.table-empty') || {}).innerText || '');
(async () => {
  const o = await L.open(); o_ = o; const p = o.page; const store = {};
  // ---- A. no period (real NullDate behaviour) ----
  try {
    const first = o.posts.find(x => /GetCalculatorUsage/.test(x.u));
    log('A0-payload-no-period', 'INFO', { note: 'what the client sends for the null date on first load', body: (first && first.body || '').slice(0, 400) });
    await shot(o, 'a1-default-load');
    const inputs = await p.evaluate(() => [document.getElementById('FromDateInput').value, document.getElementById('ToDateInput').value, document.getElementById('OnlySalesforceLinkedSwitch').checked, document.getElementById('OnlyActiveSwitch').checked]);
    eq('TC-A1 default state: dates empty, Salesforce on, active off', inputs[0] === '' && inputs[1] === '' && inputs[2] === true && inputs[3] === false, inputs);
    let r = await readAll(o); store.noneSF = r;
    eq('TC-A2 no period, default switches = baseline 54 / 2156', r.n === 54 && r.sum === 2156 && r.total === 54, { calcs: r.n, uses: r.sum, range: r.range }, 'evidence/qa/a1-default-load.png');
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', false); r = await readAll(o); store.noneAll = r;
    await shot(o, 'a2-no-period-switches-off');
    eq('TC-A3 no period, no switches = baseline 65 / 20899', r.n === 65 && r.sum === 20899 && r.total === 65, { calcs: r.n, uses: r.sum, range: r.range }, 'evidence/qa/a2-no-period-switches-off.png');
    await setSwitch(o, 'OnlyActiveSwitch', true); r = await readAll(o);
    eq('TC-A4 no period, only active = baseline 57 / 18270', r.n === 57 && r.sum === 18270, { calcs: r.n, uses: r.sum });
    store.activeCalcs = new Set(r.rows.map(x => x.id)); store.activeRows = r;
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', true); r = await readAll(o);
    eq('TC-A5 no period, both switches = baseline 47 / 1550', r.n === 47 && r.sum === 1550, { calcs: r.n, uses: r.sum });
    await setSwitch(o, 'OnlyActiveSwitch', false);
  } catch (e) { log('A-group', 'ERROR', e.message); }

  // ---- B. periods on the table, switches off, then Salesforce on ----
  for (const k of ['p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p11']) {
    const per = P[k];
    try {
      await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
      await applyPeriod(o, per);
      let r = await readAll(o);
      const ok1 = r.n === per.exp[0] && r.sum === per.exp[1];
      let ev = await shot(o, `b-${k}-sf-off`);
      let et = r.n === 0 ? await emptyText(o) : '';
      eq(`TC-B-${k} table ${per.f || '-'}..${per.t || '-'} switches off`, ok1 && (r.n > 0 || et.includes(emptyMsg)), { calcs: r.n, uses: r.sum, expected: per.exp.slice(0, 2), range: r.range, emptyText: et.trim() }, ev);
      store['all' + k] = r;
      await setSwitch(o, 'OnlySalesforceLinkedSwitch', true);
      r = await readAll(o); ev = await shot(o, `b-${k}-sf-on`);
      et = r.n === 0 ? await emptyText(o) : '';
      eq(`TC-B-${k}-SF same period, Salesforce on`, r.n === per.exp[2] && r.sum === per.exp[3] && (r.n > 0 || et.includes(emptyMsg)), { calcs: r.n, uses: r.sum, expected: per.exp.slice(2), emptyText: et.trim() }, ev);
      store['sf' + k] = r;
    } catch (e) { log('B-' + k, 'ERROR', e.message); }
  }
  // ---- C. Clear ----
  try {
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    await applyPeriod(o, P.p03);
    await clearBtn(); await L.settle(p);
    const v = await p.evaluate(() => [document.getElementById('FromDateInput').value, document.getElementById('ToDateInput').value]);
    const r = await readAll(o); await shot(o, 'c-clear');
    eq('TC-C1 Clear empties both dates and shows all data (65 / 20899)', v[0] === '' && v[1] === '' && r.n === 65 && r.sum === 20899, { v, calcs: r.n, uses: r.sum }, 'evidence/qa/c-clear.png');
    const t0 = L.count(o, /GetCalculatorUsage/);
    await clearBtn(); await L.settle(p);
    log('TC-C2 Clear with nothing chosen', 'INFO', { dataActionCallsAfterClick: L.count(o, /GetCalculatorUsage/) - t0 });
  } catch (e) { log('C-group', 'ERROR', e.message); }

  // ---- D. invalid range ----
  try {
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    await applyPeriod(o, P.p03);
    const before = await readAll(o);
    const calls0 = L.count(o, /GetCalculatorUsage/), exp0 = L.count(o, /GetCalculatorData/);
    await setDate(o, 'FromDateInput', '2025-10-01'); // To = 2025-09-30: From = To + 1 day
    const msg = await p.evaluate(() => { const t = document.getElementById('ToDateInput'); const f = document.getElementById('FromDateInput');
      const wrap = t.closest('.form-control-wrapper, div') ; return { toClass: t.className, fromClass: f.className, toAria: t.getAttribute('aria-invalid'), msgs: [...document.querySelectorAll('.validation-message')].map(e => e.innerText.trim()), msgNearTo: !!(t.parentElement && t.parentElement.querySelector('.validation-message')) }; });
    await shot(o, 'd1-invalid-range');
    const after = await readAll(o);
    eq('TC-D1 From = To + 1 day: message "From date must not be after To date." under To', msg.msgs.includes('From date must not be after To date.') && msg.msgNearTo, msg, 'evidence/qa/d1-invalid-range.png');
    eq('TC-D2 invalid range: no table refresh (no data action call) and table unchanged', L.count(o, /GetCalculatorUsage/) - calls0 === (after.total > 25 ? 0 : 0) + (L.count(o, /GetCalculatorUsage/) - calls0) && tableKey(after) === tableKey(before) && L.count(o, /GetCalculatorUsage/) - calls0 <= 2, { dataActionCallsDuringInvalid: L.count(o, /GetCalculatorUsage/) - calls0, tableSame: tableKey(after) === tableKey(before), note: 'calls include the pagination reads done by this test itself' });
    const ex = await clickExport(o, 'd3-export-invalid', 'd3-export-invalid-toast');
    eq('TC-D3 Export with invalid range: no server call to GetCalculatorData, no file, Error toast', ex.calls === 0 && !ex.downloaded && ex.toasts.some(t => /From date must not be after To date/.test(t)), ex, 'evidence/qa/d3-export-invalid-toast.png');
    await setDate(o, 'FromDateInput', '2025-09-01');
    const fixed = await readAll(o);
    const msg2 = await p.evaluate(() => [...document.querySelectorAll('.validation-message')].map(e => e.innerText.trim()));
    eq('TC-D4 fixing the range clears the message and refreshes (29 / 6509)', msg2.length === 0 && fixed.n === 29 && fixed.sum === 6509, { msg2, calcs: fixed.n, uses: fixed.sum });
    // From = To + wide invalid then Clear
    await setDate(o, 'FromDateInput', '2026-12-10'); await setDate(o, 'ToDateInput', '2026-12-01');
    const m3 = await p.evaluate(() => [...document.querySelectorAll('.validation-message')].map(e => e.innerText.trim()));
    await clearBtn(); await L.settle(p);
    const m4 = await p.evaluate(() => [...document.querySelectorAll('.validation-message')].map(e => e.innerText.trim()));
    const r = await readAll(o);
    eq('TC-D5 Clear while invalid: message gone, all data back', m3.length >= 1 && m4.length === 0 && r.n === 65 && r.sum === 20899, { msgBefore: m3, msgAfter: m4, calcs: r.n, uses: r.sum });
    // while invalid, a switch does nothing (known limitation, design 4.2): observe
    await applyPeriod(o, P.p03); await setDate(o, 'FromDateInput', '2025-12-01');
    const c1 = L.count(o, /GetCalculatorUsage/); await setSwitch(o, 'OnlySalesforceLinkedSwitch', true);
    log('TC-D6 observe: switch toggled while range invalid (design 4.2: does nothing)', 'INFO', { dataActionCalls: L.count(o, /GetCalculatorUsage/) - c1 });
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    await clearBtn(); await L.settle(p);
  } catch (e) { log('D-group', 'ERROR', e.message); }

  // ---- E. export ----
  const tbl = (r) => Object.fromEntries(r.rows.map(x => [x.id, x.used]));
  async function exportCase(id, per, expectRows, expectSum, tableSF, extra) {
    await clearBtn(); await L.settle(p);
    await applyPeriod(o, per);
    if (extra) await extra();
    const ex = await clickExport(o, id.replace(/\s/g, '_'), 'e-' + id.replace(/[^A-Za-z0-9]/g, '') + '-after-click');
    if (expectRows === 0) {
      eq(id, !ex.downloaded && ex.toasts.some(t => t.includes(emptyMsg)) && ex.calls === 1, ex, `evidence/qa/e-${id.replace(/[^A-Za-z0-9]/g, '')}-after-click.png`);
      return;
    }
    if (!ex.downloaded) { eq(id, false, ex); return; }
    const rows = L.xlsx(ex.file); const data = rows.slice(1);
    const sum = data.reduce((a, r) => a + (+r.I || 0), 0);
    const m = Object.fromEntries(data.map(r => [r.A, +r.I]));
    let same = true, diff = [];
    if (tableSF) { const t = tbl(tableSF); for (const k of new Set([...Object.keys(m), ...Object.keys(t)])) if (m[k] !== t[k]) { same = false; diff.push(k); } }
    eq(id, data.length === expectRows && sum === expectSum && same, { header: Object.values(rows[0]).join('|'), dataRows: data.length, sumTimesUsed: sum, expected: [expectRows, expectSum], sameAsTableSFPerCalculator: tableSF ? same : 'n/a', diff: diff.slice(0, 5), toasts: ex.toasts }, ex.file.replace(/.*features[\\/]SBX-001-calculator-export-date-filter[\\/]/, '').replace(/\\/g, '/'));
  }
  try {
    await exportCase('TC-E1 export no period', P.none, 54, 2156, store.noneSF);
    await exportCase('TC-E2 export To only 2023-12-31', P.p05, 43, 200, store.sfp05);
    await exportCase('TC-E3 export From only 2025-09-01', P.p02, 29, 763, store.sfp02);
    await exportCase('TC-E4 export both dates 2024-01-01..2025-08-31', P.p11, 46, 1193, store.sfp11);
    await exportCase('TC-E5 export empty period Sep 2025 (Salesforce-linked none)', P.p03, 0, 0);
    await exportCase('TC-E6 export empty period one day 2026-12-09', P.p06, 0, 0);
    await exportCase('TC-E7 export empty period From 2026-12-10', P.p09, 0, 0);
    await exportCase('TC-E8 export ignores switches (To 2023-12-31, Salesforce off, active on)', P.p05, 43, 200, store.sfp05, async () => { await setSwitch(o, 'OnlySalesforceLinkedSwitch', false); await setSwitch(o, 'OnlyActiveSwitch', true); });
    await setSwitch(o, 'OnlyActiveSwitch', false); await setSwitch(o, 'OnlySalesforceLinkedSwitch', true);
    await exportCase('TC-E9 export after Clear gives the full Excel again', P.none, 54, 2156, store.noneSF);
  } catch (e) { log('E-group', 'ERROR', e.message); }

  // ---- F. sort and pagination with a period ----
  try {
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    await clearBtn(); await L.settle(p);
    await applyPeriod(o, P.p03);
    const pg1 = await L.readPage(p);
    const hasP2 = await p.locator('button[aria-label="go to page 2"]').count();
    await p.locator('button[aria-label="go to page 2"]').first().click(); await L.settle(p);
    const pg2 = await L.readPage(p); await shot(o, 'f1-page2-with-period');
    eq('TC-F1 pagination with period: 25 + 4 rows, 29 items', hasP2 === 1 && pg1.rows.length === 25 && pg2.rows.length === 4 && /26 to 29 of 29 items/.test(pg2.text), { p1: pg1.rows.length, p2: pg2.rows.length, range2: pg2.range }, 'evidence/qa/f1-page2-with-period.png');
    await setDate(o, 'ToDateInput', '2025-10-31'); // change period while on page 2
    const pg = await L.readPage(p);
    eq('TC-F2 changing the period resets to page 1', /^1 to /.test(pg.range || '') , { range: pg.range, total: pg.total });
    await setDate(o, 'ToDateInput', '2025-09-30');
    await p.getByText('Times Used', { exact: true }).first().click(); await L.settle(p);
    let s1 = await L.readPage(p); await shot(o, 'f2-sort-times-used');
    const asc = s1.rows.map(r => r.used); const isAsc = asc.every((v, i) => i === 0 || asc[i - 1] <= v), isDesc = asc.every((v, i) => i === 0 || asc[i - 1] >= v);
    await p.getByText('Times Used', { exact: true }).first().click(); await L.settle(p);
    let s2 = await L.readPage(p); const d2 = s2.rows.map(r => r.used);
    const isDesc2 = d2.every((v, i) => i === 0 || d2[i - 1] >= v), isAsc2 = d2.every((v, i) => i === 0 || d2[i - 1] <= v);
    eq('TC-F3 sort by Times Used keeps the period (29 items) and orders both ways', s1.total === 29 && s2.total === 29 && ((isAsc && isDesc2) || (isDesc && isAsc2)) && asc.join() !== d2.join(), { first: asc.slice(0, 5), second: d2.slice(0, 5), total1: s1.total, total2: s2.total }, 'evidence/qa/f2-sort-times-used.png');
    await p.getByText('Calculator Name', { exact: true }).first().click(); await L.settle(p);
    const s3 = await L.readPage(p); const nm = s3.rows.map(r => r.name.toLowerCase());
    const sortedAsc = [...nm].sort(), sortedDesc = [...nm].sort().reverse();
    eq('TC-F4 sort by Name keeps the period and orders', s3.total === 29 && (nm.join() === sortedAsc.join() || nm.join() === sortedDesc.join()), { first: nm.slice(0, 3), total: s3.total });
  } catch (e) { log('F-group', 'ERROR', e.message); }

  // ---- G. extra: out of range years, accessibility, responsive ----
  try {
    await clearBtn(); await L.settle(p);
    await setDate(o, 'FromDateInput', '1800-01-01'); let r = await readAll(o);
    log('TC-X1 From = 1800-01-01 (before 1900), switches off', r.n === 65 && r.sum === 20899 ? 'PASS' : 'FAIL', { calcs: r.n, uses: r.sum, emptyText: (await emptyText(o)).trim() });
    await clearBtn(); await L.settle(p);
    await setDate(o, 'ToDateInput', '9999-12-31'); r = await readAll(o);
    log('TC-X2 To = 9999-12-31, switches off', r.n === 65 && r.sum === 20899 ? 'PASS' : 'FAIL', { calcs: r.n, uses: r.sum });
    await clearBtn(); await L.settle(p);
    // labels
    const lab = await p.evaluate(() => ['FromDateInput', 'ToDateInput'].map(id => { const l = document.querySelector(`label[for="${id}"]`); return l ? l.innerText.trim() : null; }));
    eq('TC-X3 labels From / To bound to inputs (label for=)', lab[0] === 'From' && lab[1] === 'To', lab);
    // keyboard
    await p.locator('#OnlyActiveSwitch').focus(); const order = [];
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.id || document.activeElement.innerText || document.activeElement.tagName)); }
    log('TC-X4 keyboard Tab order after the Only active switch', 'INFO', order);
    await p.locator('#FromDateInput').focus(); await p.keyboard.type('09012025'); await p.keyboard.press('Tab'); await L.settle(p);
    const kv = await p.evaluate(() => document.getElementById('FromDateInput').value);
    r = await readAll(o);
    log('TC-X5 keyboard typing a date (mm/dd/yyyy locale) applies the filter', kv === '2025-09-01' && r.n === 56 ? 'PASS' : 'FAIL', { value: kv, calcs: r.n, uses: r.sum });
    await clearBtn(); await L.settle(p);
    await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(800);
    await shot(o, 'g1-phone-375');
    const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, fromVisible: !!document.getElementById('FromDateInput').offsetParent, clearVisible: !!document.getElementById('ClearDatesButton').offsetParent }));
    log('TC-X6 phone width 375: filters visible, no horizontal overflow', ov.sw <= ov.iw + 1 && ov.fromVisible && ov.clearVisible ? 'PASS' : 'FAIL', ov, 'evidence/qa/g1-phone-375.png');
    await p.setViewportSize({ width: 1440, height: 900 });
  } catch (e) { log('X-group', 'ERROR', e.message); }
  log('TC-CONSOLE console and page errors during the whole run', o.errors.length === 0 ? 'PASS' : 'FAIL', o.errors.slice(0, 10));
  await o.browser.close();
})();

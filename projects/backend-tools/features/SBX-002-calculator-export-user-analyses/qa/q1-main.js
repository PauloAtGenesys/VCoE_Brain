// SBX-002 QA main run on v27: one login (cached session), one browser, many cases. Results appended to evidence/qa/results.jsonl
// Expected numbers: developer's impact evidence (design) + QA's own independent control (qa/sql/ctl-*.sql -> evidence/qa/ctl-*.csv)
const fs = require('fs'), path = require('path');
const L = require('./qa-lib.js');
const { eq, log, setDate, setSwitch, readAll, shot, clickExport } = L;
const emptyMsg = 'No results for the selected period.';
// [calcs, uses] for switches: off, active only, salesforce only, both
const P = {
  none: { f: '', t: '', ctl: 'p01 none', exp: [[65, 11399], [57, 8813], [54, 1629], [47, 1024]] },
  p02: { f: '2025-09-01', t: '', ctl: 'p02 from 2025-09-01', exp: [[56, 2151], [55, 1998], [29, 236], [28, 234]] },
  p03: { f: '2025-09-01', t: '2025-09-30', ctl: 'p03 sep2025', exp: [[29, 1282], [25, 1272], [0, 0], [0, 0]] },
  p05: { f: '', t: '2023-12-31', ctl: 'p05 to 2023-12-31', exp: [[51, 1867], [0, 0], [43, 200], [0, 0]] },
  p06: { f: '2026-12-09', t: '2026-12-09', ctl: 'p06 day 2026-12-09', exp: [[6, 6], [6, 6], [0, 0], [0, 0]] },
  p11: { f: '2024-01-01', t: '2025-08-31', ctl: 'p11 2024-01-01..2025-08-31', exp: [[46, 7381], [46, 6815], [46, 1193], [46, 790]] },
  p12: { f: '2026-12-10', t: '', ctl: 'p12 from 2026-12-10', exp: [[0, 0], [0, 0], [0, 0], [0, 0]] },
};
const SW = [[0, 0], [0, 1], [1, 0], [1, 1]]; // [salesforce, active] in the same order as exp
const EV = path.resolve(__dirname, '../evidence/qa');
function csv(f) { return fs.readFileSync(path.join(EV, f), 'utf8').trim().split('\n').slice(1).map(l => l.split(',')); }
const ctlMatrix = {}; for (const r of csv('ctl-matrix.csv')) ctlMatrix[`${r[0]}|${r[1]}|${r[2]}`] = [+r[3], +r[4]];
const ctlPer = {}; for (const l of fs.readFileSync(path.join(EV, 'ctl-pairs.csv'), 'utf8').trim().split('\n').slice(1)) { const m = l.match(/^([^,]*),(\d),(\d),(\d+),(\d+),"(.*)"$/); const o = {}; for (const pr of m[6].split(',')) { const [c, u] = pr.split(':'); o[c] = +u; } ctlPer[`${m[1]}|${m[2]}|${m[3]}`] = o; }
const sameMap = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); const d = []; for (const k of ks) if (a[k] !== b[k]) d.push(k); return d; };
const tbl = r => Object.fromEntries(r.rows.map(x => [x.id, x.used]));
async function applyPeriod(o, per) { await setDate(o, 'FromDateInput', per.f); await setDate(o, 'ToDateInput', per.t); }
async function setSw(o, sf, act) { await setSwitch(o, 'OnlySalesforceLinkedSwitch', !!sf); await setSwitch(o, 'OnlyActiveSwitch', !!act); await o.page.waitForTimeout(3000); /* two quick toggles: the last refresh takes about 1.5 s (found in the first run of TC-B-p11-3) */ }
const emptyText = o => o.page.evaluate(() => (document.querySelector('.table-empty') || {}).innerText || '');
(async () => {
  const o = await L.open(); const p = o.page; const store = {};
  const clearBtn = async () => { await p.locator('#ClearDatesButton').click({ timeout: 8000 }); await L.settle(p); };
  // ---- A. no period: 4 switch combinations, per calculator vs control ----
  try {
    const inputs = await p.evaluate(() => [document.getElementById('FromDateInput').value, document.getElementById('ToDateInput').value, document.getElementById('OnlySalesforceLinkedSwitch').checked, document.getElementById('OnlyActiveSwitch').checked]);
    eq('TC-A1 default state unchanged: dates empty, Salesforce on, active off', inputs[0] === '' && inputs[1] === '' && inputs[2] === true && inputs[3] === false, inputs);
    for (let i = 0; i < 4; i++) {
      const [sf, act] = SW[i]; await setSw(o, sf, act); const r = await readAll(o); store['none' + i] = r;
      const per = ctlPer[`p01 none|${sf}|${act}`] || {}; const diff = sameMap(tbl(r), per);
      await shot(o, `a-none-sf${sf}-act${act}`);
      eq(`TC-A${2 + i} no period, Salesforce ${sf ? 'on' : 'off'}, active ${act ? 'on' : 'off'} = ${P.none.exp[i].join(' / ')} and per calculator equal to the QA control`,
        r.n === P.none.exp[i][0] && r.sum === P.none.exp[i][1] && r.total === r.n && diff.length === 0, { calcs: r.n, uses: r.sum, range: r.range, perCalculatorDiff: diff.slice(0, 5) }, `evidence/qa/a-none-sf${sf}-act${act}.png`);
    }
    // deploy detection
    const off = store.none0; eq('TC-A0 build under test is v27 (no period, switches off: 65 / 11,399; v26 showed 20,899)', off.n === 65 && off.sum === 11399, { calcs: off.n, uses: off.sum });
  } catch (e) { log('A-group', 'ERROR', e.message); }

  // ---- B. periods x 4 switch combinations on the table ----
  for (const k of ['p02', 'p03', 'p05', 'p06', 'p11', 'p12']) {
    const per = P[k];
    try {
      await setSw(o, 0, 0); await applyPeriod(o, per);
      for (let i = 0; i < 4; i++) {
        const [sf, act] = SW[i]; await setSw(o, sf, act); const r = await readAll(o);
        const c = ctlMatrix[`${per.ctl}|${sf}|${act}`]; const ev = i === 0 ? await shot(o, `b-${k}-off`) : '';
        const et = r.n === 0 ? await emptyText(o) : '';
        eq(`TC-B-${k}-${i} ${per.f || '-'}..${per.t || '-'} SF ${sf} Act ${act}: expected ${per.exp[i].join('/')}, QA control ${c ? c.join('/') : 'n/a'}`,
          r.n === per.exp[i][0] && r.sum === per.exp[i][1] && (!c || (c[0] === r.n && c[1] === r.sum)) && (r.n > 0 || et.includes(emptyMsg)), { calcs: r.n, uses: r.sum, emptyText: et.trim() }, ev ? 'evidence/qa/' + `b-${k}-off.png` : '');
      }
    } catch (e) { log('B-' + k, 'ERROR', e.message); }
  }
  // ---- C. Clear and invalid range (SBX-001 regression) ----
  try {
    await setSw(o, 0, 0); await applyPeriod(o, P.p03); await clearBtn();
    const v = await p.evaluate(() => [document.getElementById('FromDateInput').value, document.getElementById('ToDateInput').value]);
    const r = await readAll(o); await shot(o, 'c-clear');
    eq('TC-C1 Clear empties both dates and shows all data (65 / 11,399)', v[0] === '' && v[1] === '' && r.n === 65 && r.sum === 11399, { v, calcs: r.n, uses: r.sum }, 'evidence/qa/c-clear.png');
    await applyPeriod(o, P.p03); await setDate(o, 'FromDateInput', '2025-10-01');
    const msg = await p.evaluate(() => [...document.querySelectorAll('.validation-message')].map(e => e.innerText.trim()));
    const calls0 = L.count(o, /GetCalculatorData/); const ex = await clickExport(o, 'c-export-invalid', 'c-export-invalid-toast');
    await shot(o, 'c-invalid-range');
    eq('TC-C2 invalid range (From = To + 1 day): message, Export blocked (no call, no file, Error toast)', msg.includes('From date must not be after To date.') && ex.calls === 0 && !ex.downloaded && ex.toasts.some(t => /From date must not be after To date/.test(t)), { msg, ex }, 'evidence/qa/c-invalid-range.png');
    await setDate(o, 'FromDateInput', '2025-09-01'); const fixed = await readAll(o);
    eq('TC-C3 fixing the range refreshes with the new rule (Sep 2025 = 29 / 1,282)', fixed.n === 29 && fixed.sum === 1282, { calcs: fixed.n, uses: fixed.sum });
    await clearBtn();
  } catch (e) { log('C-group', 'ERROR', e.message); }

  // ---- D. Excel ----
  async function exportCase(id, per, expRows, expSum, tableRef, extra, ctlKey) {
    await clearBtn(); await applyPeriod(o, per); if (extra) await extra();
    const ex = await clickExport(o, id.replace(/[^A-Za-z0-9]/g, '_'), 'e-' + id.replace(/[^A-Za-z0-9]/g, '') + '-after-click');
    if (expRows === 0) { eq(id, !ex.downloaded && ex.toasts.some(t => t.includes(emptyMsg)) && ex.calls === 1, ex, ''); return; }
    if (!ex.downloaded) { eq(id, false, ex); return; }
    const rows = L.xlsx(ex.file); const data = rows.slice(1);
    const sum = data.reduce((a, r) => a + (+r.I || 0), 0); const m = Object.fromEntries(data.map(r => [r.A, +r.I]));
    const dT = tableRef ? sameMap(m, tbl(tableRef)) : []; const dC = ctlKey ? sameMap(m, ctlPer[ctlKey] || {}) : [];
    eq(id, data.length === expRows && sum === expSum && dT.length === 0 && dC.length === 0, { dataRows: data.length, sumTimesUsed: sum, expected: [expRows, expSum], diffVsTableSF: tableRef ? dT.slice(0, 5) : 'n/a', diffVsQAControl: ctlKey ? dC.slice(0, 5) : 'n/a', toasts: ex.toasts }, ex.file.replace(/.*features[\\/]SBX-002-calculator-export-user-analyses[\\/]/, '').replace(/\\/g, '/'));
  }
  try {
    await setSw(o, 1, 0); const noneSF = await readAll(o);
    await exportCase('TC-D1 Excel no period = 54 / 1,629, equal per calculator to table with Salesforce on and to the QA control', P.none, 54, 1629, noneSF, null, 'p01 none|1|0');
    await setSw(o, 1, 0); const sf02 = await (async () => { await clearBtn(); await applyPeriod(o, P.p02); return readAll(o); })();
    await exportCase('TC-D2 Excel From 2025-09-01 = 29 / 236, equal to table with Salesforce on', P.p02, 29, 236, sf02);
    await exportCase('TC-D3 Excel To 2023-12-31 = 43 / 200 (period before the automation: unchanged)', P.p05, 43, 200, null);
    await exportCase('TC-D4 Excel 2024-01-01..2025-08-31 = 46 / 1,193 (unchanged)', P.p11, 46, 1193, null);
    await exportCase('TC-D5 Excel Sep 2025: empty (no Salesforce-linked, user analyses): Info toast, no file, one call', P.p03, 0, 0);
    await exportCase('TC-D6 Excel From 2026-12-10: empty period: Info toast, no file', P.p12, 0, 0);
    await exportCase('TC-D7 Excel ignores the switches (From 2025-09-01, Salesforce off + active on): same 29 / 236', P.p02, 29, 236, sf02, async () => { await setSw(o, 0, 1); });
    await setSw(o, 1, 0);
  } catch (e) { log('D-group', 'ERROR', e.message); }

  // ---- E. sort and paging with the new rule ----
  try {
    await setSw(o, 0, 0); await clearBtn();
    const pg1 = await L.readPage(p);
    await p.locator('button[aria-label="go to page 2"]').first().click(); await L.settle(p); const pg2 = await L.readPage(p);
    eq('TC-E1 paging 65 items: 25 + 25 (page 2 range 26 to 50 of 65)', pg1.rows.length === 25 && pg2.rows.length === 25 && /26 to 50 of 65 items/.test(pg2.text), { p1: pg1.rows.length, p2: pg2.rows.length, range2: pg2.range });
    await p.locator('button[aria-label="go to page 1"]').first().click(); await L.settle(p);
    const d0 = (await L.readPage(p)).rows.map(r => r.used); eq('TC-E2 default sort Times Used descending', d0.every((v, i) => i === 0 || d0[i - 1] >= v), d0.slice(0, 6));
    await p.getByText('Times Used', { exact: true }).first().click(); await L.settle(p); const s1 = (await L.readPage(p)).rows.map(r => r.used);
    await p.getByText('Times Used', { exact: true }).first().click(); await L.settle(p); const s2 = (await L.readPage(p)).rows.map(r => r.used);
    const asc = a => a.every((v, i) => i === 0 || a[i - 1] <= v), dsc = a => a.every((v, i) => i === 0 || a[i - 1] >= v);
    eq('TC-E3 sort by Times Used orders both ways', (asc(s1) && dsc(s2)) || (dsc(s1) && asc(s2)), { s1: s1.slice(0, 5), s2: s2.slice(0, 5) });
    await p.getByText('Calculator Name', { exact: true }).first().click(); await L.settle(p); const n1 = (await L.readPage(p)).rows.map(r => r.name.toLowerCase());
    eq('TC-E4 sort by Calculator Name orders', JSON.stringify(n1) === JSON.stringify([...n1].sort()) || JSON.stringify(n1) === JSON.stringify([...n1].sort().reverse()), n1.slice(0, 4));
    await p.reload({ waitUntil: 'domcontentloaded' }); await L.settle(p);
  } catch (e) { log('E-group', 'ERROR', e.message); }
  log('TC-CONSOLE console and page errors during the whole run', o.errors.length === 0 ? 'PASS' : 'FAIL', o.errors.slice(0, 10));
  await o.browser.close();
})();

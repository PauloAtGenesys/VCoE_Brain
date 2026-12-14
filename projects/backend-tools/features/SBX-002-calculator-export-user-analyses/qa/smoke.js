// SBX-002 smoke (3 cases, stops at first failure). Reuses the SBX-001 QA helpers (tools/browser, cached session).
process.env.QA_OUT = process.env.QA_OUT || '../../SBX-002-calculator-export-user-analyses/evidence/smoke';
const L = require('../../SBX-001-calculator-export-date-filter/qa/qa-lib.js');
const fs = require('fs');
(async () => {
  const res = []; const stop = (id, ok, d) => { res.push({ id, ok, d }); console.log(ok ? 'PASS' : 'FAIL', id, d); return ok; };
  const t0 = Date.now(); const o = await L.open(); const tLoad = Date.now() - t0;
  try {
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', false); await L.setSwitch(o, 'OnlyActiveSwitch', false);
    let r = await L.readAll(o);
    if (!stop('S1 no period, switches off: 65 calculators / 11,399 (v26: 20,899)', r.n === 65 && r.sum === 11399, `n=${r.n} sum=${r.sum} total=${r.total} loadMs=${tLoad}`)) return;
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', true);
    r = await L.readAll(o);
    const ok2a = r.n === 54 && r.sum === 1629;
    const t1 = Date.now(); const e = await L.clickExport(o, 'S2-export-no-period', 'S2-export'); const tExp = Date.now() - t1;
    let ex = null; if (e.file) { const rows = L.xlsx(e.file); const data = rows.slice(1); ex = { n: data.length, sum: data.reduce((a, x) => a + (+x.I || 0), 0) }; }
    if (!stop('S2 Salesforce switch + Excel: 54 / 1,629 on both', ok2a && ex && ex.n === 54 && ex.sum === 1629, `table n=${r.n} sum=${r.sum}; excel ${JSON.stringify(ex)} downloaded=${e.downloaded} exportMs=${tExp}`)) return;
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    await L.setDate(o, 'FromDateInput', '2025-09-01');
    r = await L.readAll(o);
    if (!stop('S3 From 2025-09-01 only, switches off: 56 calculators / 2,151 (v26: 56 / 11,651)', r.n === 56 && r.sum === 2151, `n=${r.n} sum=${r.sum}`)) return;
    await L.setDate(o, 'ToDateInput', '2025-09-30');
    r = await L.readAll(o);
    stop('S4 Sep 2025 closed period, switches off: 29 calculators / 1,282 (v26: 29 / 6,509)', r.n === 29 && r.sum === 1282, `n=${r.n} sum=${r.sum}`);
  } finally { fs.writeFileSync(__dirname + '/../evidence/smoke/results.json', JSON.stringify(res, null, 1)); await o.browser.close().catch(() => {}); }
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });

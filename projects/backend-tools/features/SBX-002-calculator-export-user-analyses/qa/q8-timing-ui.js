// TIMING on v27 in the real screen: server time of the data action (request sent -> response received) and Excel generation (click -> download event).
// N runs; each table run toggles the "Only active records" switch (forces a refresh, filters stay the same size class), no period. Median reported by the report step.
const fs = require('fs'), path = require('path'); const L = require('./qa-lib.js'); const { settle } = L;
const N = +process.argv[2] || 7; const out = path.join(L.OUT, 'timing-ui.jsonl');
const w = r => { fs.appendFileSync(out, JSON.stringify({ at: new Date().toISOString(), ...r }) + '\n'); console.log(JSON.stringify(r)); };
(async () => {
  const o = await L.open(); const p = o.page; const t = {};
  p.on('request', r => { if (/DataActionGetCalculatorUsage/.test(r.url())) t[r.url() + r.postData()] = Date.now(); });
  let last = null; p.on('response', r => { const q = r.request(); if (/DataActionGetCalculatorUsage/.test(r.url())) last = Date.now() - t[q.url() + q.postData()]; });
  // Table: each run toggles Only active (both states measured), Salesforce on (default) then off
  for (const sf of [true, false]) {
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', sf);
    for (let i = 0; i < N; i++) {
      for (const act of [true, false]) { last = null; const t0 = Date.now(); await L.setSwitch(o, 'OnlyActiveSwitch', act); w({ kind: 'table', sf, active: act, run: i + 1, serverMs: last, uiMs: Date.now() - t0 }); }
    }
  }
  await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', true); await L.setSwitch(o, 'OnlyActiveSwitch', false);
  // Excel, no period
  for (let i = 0; i < N; i++) {
    const t0 = Date.now(); const dl = p.waitForEvent('download', { timeout: 60000 });
    await p.getByRole('button', { name: 'Export', exact: true }).click(); const d = await dl; const ms = Date.now() - t0; await d.saveAs(path.join(L.OUT, 'timing-export.xlsx')); await settle(p);
    w({ kind: 'excel', run: i + 1, clickToDownloadMs: ms });
  }
  await o.browser.close();
})();

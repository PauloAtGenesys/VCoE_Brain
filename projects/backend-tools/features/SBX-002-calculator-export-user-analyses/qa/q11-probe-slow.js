// Probe: server time of the data action for several states (period + switches), to explain why a read right after the toggle saw stale rows.
const L = require('./qa-lib.js'); const { setDate, setSwitch } = L;
(async () => {
  const o = await L.open(); const p = o.page; const t = {}; let last = null;
  p.on('request', r => { if (/DataActionGetCalculatorUsage/.test(r.url())) t[r.postData()] = Date.now(); });
  p.on('response', r => { const q = r.request(); if (/DataActionGetCalculatorUsage/.test(r.url())) last = Date.now() - t[q.postData()]; });
  await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
  await setDate(o, 'FromDateInput', '2024-01-01'); await setDate(o, 'ToDateInput', '2025-08-31');
  for (let i = 0; i < 3; i++) for (const [sf, act] of [[false, false], [true, false], [false, true], [true, true]]) {
    await setSwitch(o, 'OnlySalesforceLinkedSwitch', sf); await setSwitch(o, 'OnlyActiveSwitch', act);
    await p.waitForTimeout(4000); console.log(`p11 sf=${sf} act=${act} last server ms=${last}`);
  }
  await o.browser.close();
})();

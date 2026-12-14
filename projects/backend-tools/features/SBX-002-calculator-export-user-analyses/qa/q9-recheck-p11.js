// Re-check (waits 3.5 s after the toggles; the first run of this case read the table before the second refresh had finished)
// Re-check of TC-B-p11-3 (2024-01-01..2025-08-31, both switches on: expected 46 / 790): the main run read 50 / 2,060. 5 repeats, two orders of switching.
const L = require('./qa-lib.js'); const { eq, log, setDate, setSwitch, readAll, shot } = L;
(async () => {
  const o = await L.open(); const p = o.page;
  await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
  await setDate(o, 'FromDateInput', '2024-01-01'); await setDate(o, 'ToDateInput', '2025-08-31');
  for (let i = 1; i <= 5; i++) {
    for (const order of [['OnlySalesforceLinkedSwitch', 'OnlyActiveSwitch'], ['OnlyActiveSwitch', 'OnlySalesforceLinkedSwitch']]) {
      await setSwitch(o, 'OnlySalesforceLinkedSwitch', false); await setSwitch(o, 'OnlyActiveSwitch', false);
      for (const s of order) await setSwitch(o, s, true);
      await p.waitForTimeout(3500); // the second refresh needs about 1.5 s; the main run read too early (harness race)
      const r = await readAll(o);
      eq(`TC-B-p11-3 recheck #${i} order ${order.map(x => x.slice(4, 8)).join('>')}: both switches on = 46 / 790`, r.n === 46 && r.sum === 790, { calcs: r.n, uses: r.sum, range: r.range });
    }
  }
  await shot(o, 'recheck-p11-both');
  await o.browser.close();
})();

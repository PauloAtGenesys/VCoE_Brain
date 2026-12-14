// Probe: p11 both switches on, paging: capture request bodies and responses of the data action for each page.
const L = require('./qa-lib.js'); const { setDate, setSwitch, readPage, settle } = L;
(async () => {
  const o = await L.open(); const p = o.page; const log = [];
  p.on('response', async r => { if (/DataActionGetCalculatorUsage/.test(r.url())) { let b = ''; try { b = await r.text(); } catch {} const q = r.request().postData() || ''; const v = (q.match(/"variables":\{[^}]*\}/) || [''])[0]; let rows = []; try { rows = JSON.parse(b).data.List.List.map(x => x.CalculatorUsageRow.CalculatorId + ':' + x.CalculatorUsageRow.TimesUsed + '/' + x.CalculatorUsageRow.TotalCount); } catch {} log.push({ v: v.slice(0, 300), n: rows.length, rows: rows.slice(0, 4).concat(rows.length > 4 ? ['...'] : [], rows.slice(-2)) }); } });
  await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
  await setDate(o, 'FromDateInput', '2024-01-01'); await setDate(o, 'ToDateInput', '2025-08-31');
  log.push('--- switches on'); await setSwitch(o, 'OnlySalesforceLinkedSwitch', true); await setSwitch(o, 'OnlyActiveSwitch', true);
  const pg1 = await readPage(p); console.log('page1', pg1.range, pg1.rows.length, pg1.rows.reduce((a, r) => a + r.used, 0));
  log.push('--- next page'); await p.locator('button[aria-label="go to next page"]').first().click(); await settle(p);
  const pg2 = await readPage(p); await p.waitForTimeout(6000); const pg2b = await readPage(p); console.log('page2 after 6s', pg2b.range, pg2b.rows.length, pg2b.rows.reduce((a, r) => a + r.used, 0), 'requests so far', log.length); console.log('page2', pg2.range, pg2.rows.length, pg2.rows.reduce((a, r) => a + r.used, 0));
  console.log(await p.evaluate(() => [...document.querySelectorAll('button[aria-label]')].map(b => b.getAttribute('aria-label') + (b.disabled ? '(disabled)' : '')).join(' | ')));
  await p.screenshot({ path: L.OUT + '/probe-p11-page2.png', fullPage: true });
  console.log(JSON.stringify(log.slice(-3).map(x=>x.v?{v:x.v.slice(0,120),n:x.n}:x)));
  await o.browser.close();
})();

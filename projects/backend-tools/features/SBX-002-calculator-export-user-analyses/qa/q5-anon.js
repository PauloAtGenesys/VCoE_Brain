// TC-G01: no session -> no data. Fresh browser context, no cached session.
const path = require('path'); const L = require('./qa-lib.js');
const { chromium } = require(path.join(L.TB, 'node_modules', 'playwright'));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(L.URL_, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
  const txt = await p.innerText('body'); const url = p.url();
  await p.screenshot({ path: path.join(L.OUT, 'g01-anonymous.png') });
  const hasData = /Times Used|1 to 25 of/.test(txt);
  const r = await ctx.request.post('https://gcsi-dev.outsystemsenterprise.com/CalculatorExport/screenservices/CalculatorExport/MainFlow/CalculatorExport/DataActionGetCalculatorUsage', { data: { versionInfo: {}, viewName: 'MainFlow.CalculatorExport', screenData: { variables: { TableSort: '', StartIndex: 0, MaxRecords: 25, OnlySalesforceLinked: false, OnlyActive: false, FromDate: '1900-01-01', ToDate: '1900-01-01', AppliedFromDate: '1900-01-01', AppliedToDate: '1900-01-01' } } }, failOnStatusCode: false });
  const body = (await r.text()).slice(0, 300);
  L.log('TC-G01 anonymous: screen and data action give no data', !hasData && !/CalculatorUsageRow/.test(body) ? 'PASS' : 'FAIL', { url, screenShowsData: hasData, actionStatus: r.status(), actionBody: body }, 'evidence/qa/g01-anonymous.png');
  await b.close();
})();

// AIPI-5 S4 cache and C3-with-cache. Writes two Dev site properties through Service Center and ALWAYS resets them (Use Default).
// Needs qa/s4.js to have run just before (its first call is the cache build; time stored in evidence/private/s4/first-call.json).
// Order: (1) cached 200, (2) kill switch with warm cache -> 500 at once, reset -> 200, (3) tripwire MaxRecords=1 set while the cache is warm -> cached 200 until expiry, then 500 (measures lifetime), (4) reset -> 200 at once.
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require(path.join(os.homedir(), '.claude/tools/browser/node_modules/playwright'));
const L = require('./lib'); const { call, record, scan, URL_CALC } = L;
const c = L.cfg(), SC = 'https://gcsi-dev.outsystemsenterprise.com/ServiceCenter/';
const BL = { id: '574.575', name: 'CalculatorCatalog_MaxRecords', def: '10000' }, EI = { id: '497.576', name: 'Calculators_IsEnabled', def: 'True' };
const EXPECT = '{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const T0 = JSON.parse(fs.readFileSync(path.join(L.root, 'evidence/private/s4/first-call.json'), 'utf8')).at;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage();
  await p.goto(SC, { waitUntil: 'networkidle', timeout: 90000 });
  if (await p.locator('input[type=password]').count()) {
    await p.locator('input[type=text],input[type=email],input:not([type]):not([type=hidden])').first().fill(c.SC_USERNAME);
    await p.locator('input[type=password]').first().fill(c.SC_PASSWORD); await p.keyboard.press('Enter'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
  }
  const edit = async (sp, value) => {
    await p.goto(`${SC}eSpace_SiteProperty_Edit.aspx?SitePropertyId=${sp.id}`, { waitUntil: 'networkidle' });
    if (value === null) { const ud = p.locator('input[value="Use Default"]'); if (await ud.isEnabled()) await ud.click(); }
    else { await p.locator('input[id*="SitePropertyInput"]').first().fill(String(value)); await p.locator('input[value="Apply"]').click(); }
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
    await p.goto(`${SC}eSpace_SiteProperty_Edit.aspx?SitePropertyId=${sp.id}`, { waitUntil: 'networkidle' });
    return await p.locator('input[id*="SitePropertyInput"]').first().inputValue();
  };
  const ci = async () => (await call(L.BASE + '/ConnectedInsights/CompetitiveLandminesGetActiveList', { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key } })).status;
  const orig = {}; for (const sp of [BL, EI]) { await p.goto(`${SC}eSpace_SiteProperty_Edit.aspx?SitePropertyId=${sp.id}`, { waitUntil: 'networkidle' }); orig[sp.name] = await p.locator('input[id*="SitePropertyInput"]').first().inputValue(); }
  console.log('values before:', JSON.stringify(orig));
  const warm = await call(URL_CALC); console.log('warm call', warm.status, warm.ms, 'ms, age', Math.round((Date.now() - T0) / 1000), 's');
  let ciDuring = '-';
  try {
    // (2) kill switch with warm cache
    let v = await edit(EI, 'False'); const tK = Date.now(); const r = await call(URL_CALC); ciDuring = await ci();
    const okK = r.status === 500 && r.text === EXPECT && !scan(r.text).length;
    record('TC-S4-13a', okK ? 'PASS' : 'FAIL', `kill switch with warm cache (entry age ${Math.round((tK - T0) / 1000)} s, warm call before was ${warm.status} ${warm.ms} ms): first call ${Math.round(r.ms)} ms after the property was saved gave ${r.status}, ${r.bytes} B, body exact generic: ${r.text === EXPECT}; property read back ${v}; ConnectedInsights ${ciDuring}`, '');
    v = await edit(EI, null); const r2 = await call(URL_CALC);
    record('TC-S4-13b', r2.status === 200 && r2.sha === warm.sha ? 'PASS' : 'FAIL', `kill switch reset (${EI.name}=${v}): next call ${r2.status}, ${r2.bytes} B, ${r2.ms} ms, body identical to the warm body: ${r2.sha === warm.sha}`, '');
    // (3) tripwire while cache warm
    v = await edit(BL, 1); const tS = Date.now(); console.log('set MaxRecords=1 at entry age', Math.round((tS - T0) / 1000), 's');
    let first200 = 0, firstErr = null, n = 0, last;
    while (Date.now() - T0 < 11 * 60 * 1000) {
      last = await call(URL_CALC); n++;
      if (last.status === 200) first200++; else { firstErr = last; break; }
      await sleep(15000);
    }
    const age = firstErr ? Math.round((Date.now() - T0) / 1000) : null;
    const okT = firstErr && firstErr.status === 500 && firstErr.text === EXPECT;
    record('TC-S4-12a', okT && first200 > 0 ? 'PASS' : 'FAIL', `tripwire (${BL.name}=${v}) set at entry age ${Math.round((tS - T0) / 1000)} s: ${first200} polls (every 15 s) still returned the cached 200; first 500 at entry age about ${age} s (first call ${firstErr && Math.round(firstErr.ms)} ms), body exact generic: ${okT}. Cache lifetime observed ${age} s (expected 300 s, <= 330 s allowed)`, '');
    record('TC-S4-13c', okT ? 'PASS' : 'FAIL', 'tripwire after cache expiry gives the exact generic 500 (no internal details)', '');
  } finally {
    const m = await edit(BL, null).catch(x => 'ERR ' + x.message), e = await edit(EI, null).catch(x => 'ERR ' + x.message);
    console.log('RESET effective values:', BL.name, m, '|', EI.name, e);
    const r = await call(URL_CALC);
    const okR = String(m) === BL.def && String(e) === EI.def && r.status === 200;
    record('TC-S4-13d', okR ? 'PASS' : 'FAIL', `reset by Use Default: ${BL.name}=${m}, ${EI.name}=${e}; first call after reset ${r.status}, ${r.bytes} B, ${r.ms} ms (a failure was not cached: 200 at once); ConnectedInsights ${await ci()}`, '');
    const r3 = await call(URL_CALC); record('TC-S4-13e', r3.status === 200 && r3.ms < 1000 ? 'PASS' : 'FAIL', `repeat call after reset ${r3.status}, ${r3.ms} ms (cache re-armed)`, '');
    await b.close();
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });

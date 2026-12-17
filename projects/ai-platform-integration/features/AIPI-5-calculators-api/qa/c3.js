// AIPI-5 C3: tripwire (CalculatorCatalog_MaxRecords=1) and kill switch (Calculators_IsEnabled=False), then reset to default and verify 200.
// Writes two Service Center site properties of Dev (developer-approved in the task brief). ALWAYS resets in a finally block.
// Credentials: SC_USERNAME / SC_PASSWORD from ~/.claude/tools/browser/config.env (never printed). Playwright from the shared tools folder.
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require(path.join(os.homedir(), '.claude/tools/browser/node_modules/playwright'));
const L = require('./lib'); const { call, record, scan, URL_CALC } = L;
const c = L.cfg(), SC = 'https://gcsi-dev.outsystemsenterprise.com/ServiceCenter/';
const BL = { id: '574.575', name: 'CalculatorCatalog_MaxRecords', def: '10000' }, EI = { id: '497.576', name: 'Calculators_IsEnabled', def: 'True' };
const EXPECT = '{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage();
  await p.goto(SC, { waitUntil: 'networkidle', timeout: 90000 });
  if (await p.locator('input[type=password]').count()) {
    await p.locator('input[type=text],input[type=email],input:not([type]):not([type=hidden])').first().fill(c.SC_USERNAME);
    await p.locator('input[type=password]').first().fill(c.SC_PASSWORD); await p.keyboard.press('Enter'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
  }
  const edit = async (sp, value) => {   // value null = Use Default
    await p.goto(`${SC}eSpace_SiteProperty_Edit.aspx?SitePropertyId=${sp.id}`, { waitUntil: 'networkidle' });
    if (value === null) { const ud = p.locator('input[value="Use Default"]'); if (await ud.isEnabled()) await ud.click(); }  // disabled = already at default
    else { await p.locator('input[id$="SitePropertyInput2"], input[id*="SitePropertyInput"]').first().fill(String(value)); await p.locator('input[value="Apply"]').click(); }
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
    await p.goto(`${SC}eSpace_SiteProperty_Edit.aspx?SitePropertyId=${sp.id}`, { waitUntil: 'networkidle' });
    return await p.locator('input[id*="SitePropertyInput"]').first().inputValue();
  };
  const until = async (pred, label) => { const t0 = Date.now(); let r; while (Date.now() - t0 < 120000) { r = await call(URL_CALC); if (pred(r)) return { r, s: Math.round((Date.now() - t0) / 1000) }; await sleep(3000); } return { r, s: 120, timeout: true }; };
  const before = await call(URL_CALC);
  const orig = {}; for (const sp of [BL, EI]) { await p.goto(`${SC}eSpace_SiteProperty_Edit.aspx?SitePropertyId=${sp.id}`, { waitUntil: 'networkidle' }); orig[sp.name] = await p.locator('input[id*="SitePropertyInput"]').first().inputValue(); }
  console.log('values before:', JSON.stringify(orig), 'API', before.status);
  const body500 = r => r.text === EXPECT;
  try {
    // C3a tripwire
    let v = await edit(BL, 1); console.log('set', BL.name, '=', v);
    let u = await until(r => r.status !== 200, 'tripwire');
    let r = u.r; L.record && 0;
    const okA = r.status === 500 && body500(r) && !scan(r.text).length && /application\/json/.test(r.headers['content-type'] || '');
    require('fs').writeFileSync(path.join(L.root, 'evidence/private/s1/c3a.body.txt'), r.text);
    record('TC-S1-08', okA ? 'PASS' : 'FAIL', `tripwire (MaxRecords=1): status ${r.status} after ~${u.s}s, ${r.bytes} B, content-type ${r.headers['content-type']}, body exact generic JSON: ${body500(r)}, forbidden words: ${scan(r.text).length}, headers Server/X-Powered-By: ${r.headers.server || r.headers['x-powered-by'] || 'none'}`, 'evidence/private/s1/c3a.body.txt');
    const sc500 = r;
    v = await edit(BL, null); console.log('reset', BL.name, '->', v);
    u = await until(r2 => r2.status === 200, 'recover');
    // C3b kill switch
    v = await edit(EI, 'False'); console.log('set', EI.name, '=', v);
    let w = await until(r2 => r2.status !== 200, 'killswitch'); r = w.r;
    const okB = r.status === 500 && body500(r) && !scan(r.text).length;
    fs.writeFileSync(path.join(L.root, 'evidence/private/s1/c3b.body.txt'), r.text);
    record('TC-S1-09', okB ? 'PASS' : 'FAIL', `kill switch (Calculators_IsEnabled=False): status ${r.status} after ~${w.s}s, ${r.bytes} B, body exact: ${body500(r)}, same body as tripwire: ${r.text === sc500.text}`, 'evidence/private/s1/c3b.body.txt');
    const kill = r;
    // other APIs unaffected during the kill switch window
    const ci = await call(L.BASE + '/ConnectedInsights/CompetitiveLandminesGetActiveList', { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key } });
    console.log('ConnectedInsights during kill switch:', ci.status);
    global.ciDuring = ci.status;
  } finally {
    const e = await edit(EI, null).catch(x => 'ERR ' + x.message), m = await edit(BL, null).catch(x => 'ERR ' + x.message);
    console.log('RESET effective values:', EI.name, e, '|', BL.name, m);
    const rec = await until(r2 => r2.status === 200, 'recover');
    const same = rec.r.sha === before.sha;
    const ok = !rec.timeout && String(e) === EI.def && String(m) === BL.def && rec.r.status === 200;
    record('TC-S1-10', ok ? 'PASS' : 'FAIL', `reset by Use Default: ${EI.name}=${e}, ${BL.name}=${m}; next call ${rec.r.status} after ~${rec.s}s, ${rec.r.bytes} B, body identical to the pre-test body: ${same}; ConnectedInsights during the kill switch: ${global.ciDuring}`);
    await b.close();
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });

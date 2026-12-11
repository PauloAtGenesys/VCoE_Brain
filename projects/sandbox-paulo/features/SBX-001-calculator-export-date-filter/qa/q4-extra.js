// Follow-up of the main run: To = 9999-12-31 error, keyboard tests with the browser's real locale.
const L = require('./qa-lib.js'); const { eq, log, setDate, setSwitch, shot, settle, readAll } = L;
(async () => {
  const o = await L.open(); const p = o.page;
  await setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
  const resp = []; p.on('response', async r => { if (/DataActionGetCalculatorUsage/.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 300); } catch {} resp.push({ status: r.status(), body: b }); } });
  for (const d of ['2999-12-31', '9998-12-31', '9999-12-30', '9999-12-31']) {
    await p.locator('#ClearDatesButton').click(); await settle(p);
    const e0 = o.errors.length; resp.length = 0;
    await setDate(o, 'ToDateInput', d);
    const txt = (await p.innerText('body')); const rng = (txt.match(/\d+ to \d+ of \d+ items/) || [null])[0];
    const sh = await shot(o, 'x-to-' + d);
    log(`TC-X2 To = ${d} (switches off)`, rng === '1 to 25 of 65 items' && o.errors.length === e0 ? 'PASS' : 'FAIL', { range: rng, newConsoleErrors: o.errors.slice(e0), responses: resp.slice(-2), bodyHasError: /error|went wrong|unexpected/i.test(txt) ? txt.split('\n').filter(l => /error|wrong|unexpected/i.test(l)).slice(0, 3) : '' }, sh);
  }
  // Export with To = 9999-12-31 too
  await p.locator('#ClearDatesButton').click(); await settle(p);
  await setDate(o, 'ToDateInput', '9999-12-31'); const e1 = o.errors.length;
  const ex = await L.clickExport(o, 'x-export-to-9999', 'x-export-to-9999-toast');
  log('TC-X2b Export with To = 9999-12-31', ex.downloaded && !o.errors.slice(e1).length ? 'PASS' : 'FAIL', { ...ex, newErrors: o.errors.slice(e1) }, 'evidence/qa/x-export-to-9999-toast.png');
  await p.locator('#ClearDatesButton').click(); await settle(p);
  // keyboard: tab sequence from the active switch
  await p.locator('#OnlyActiveSwitch').focus(); const seq = [];
  for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => document.activeElement.id || (document.activeElement.innerText || '').trim().slice(0, 12) || document.activeElement.tagName)); }
  log('TC-X4 Tab sequence from the Only active switch (9 presses)', seq.includes('ClearDatesButton') ? 'PASS' : 'FAIL', seq);
  // keyboard date entry in the browser's own locale
  const loc = await p.evaluate(() => navigator.language);
  await p.locator('#FromDateInput').focus(); await p.keyboard.type(/^en-US/.test(loc) ? '09012025' : '01092025'); await p.keyboard.press('Tab'); await settle(p);
  const kv = await p.evaluate(() => document.getElementById('FromDateInput').value); const r = await readAll(o);
  log('TC-X5 keyboard typing 1 Sep 2025 (browser locale ' + loc + ') applies the filter', kv === '2025-09-01' && r.n === 56 ? 'PASS' : 'FAIL', { value: kv, calcs: r.n, uses: r.sum });
  await p.locator('#ClearDatesButton').click(); await settle(p);
  await o.browser.close();
})();

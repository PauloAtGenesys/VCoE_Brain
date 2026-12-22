const { open, dash, settle, VIS, fs } = require('./lib');
const { execSync } = require('child_process');
const EV = __dirname + '/../evidence';
(async () => {
  const { browser, page } = await open(); await dash(page);
  await page.selectOption('#b4-ReportDropdown', { label: 'QA-BENBK-I-2-E' }); await settle(page, 1500);
  await page.click('#b4-ViewReport'); await settle(page, 3000);
  const popupRows = await page.locator('.popup-dialog span.OSFillParent:has-text("%")').count();
  const t0 = Date.now();
  const dlP = page.waitForEvent('download', { timeout: 150000 }).catch(() => null);
  await page.click('#b4-Download2'); const dl = await dlP;
  if (!dl) { console.log('NO DOWNLOAD E', page.errors); return browser.close(); }
  const p = `${EV}/after-S1-download-E.pdf`; await dl.saveAs(p);
  const t = execSync(`pdftotext -layout "${p}" -`, {encoding:'utf8'}); fs.writeFileSync(p.replace('.pdf','.txt'), t);
  const pct = (t.match(/\d+\.\d\d%/g)||[]).length;
  console.log(`E: ${fs.statSync(p).size}B ${Date.now()-t0}ms pages=${(t.match(/\f/g)||[]).length} percentValues=${pct} (rows=${pct/3}) popupPercentSpans=${popupRows} hasName=${t.includes('QA-BENBK-I-2-E')} login=${/Username/.test(t)}`);
  await browser.close();
})();

// usage: node dl.js <reportName> <outBaseName> [--anon]
const { open, dash, settle, VIS, fs } = require('./lib');
(async () => {
  const [name, out] = process.argv.slice(2);
  const { browser, page } = await open();
  const reqs = [];
  page.on('request', r => { if (/ReportAsset/i.test(r.url())) reqs.push(r.method() + ' ' + r.url()); });
  page.on('response', r => { if (/ReportAsset|PDF/i.test(r.url())) reqs.push('  -> ' + r.status() + ' ' + r.url().slice(0,150)); });
  await dash(page);
  await page.selectOption('#b4-ReportDropdown', { label: name }); await settle(page, 1500);
  await page.click('#b4-ViewReport'); await settle(page, 2500);
  const t0 = Date.now();
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: +(process.env.DLWAIT||120000) }).catch(e => { console.log('NO DOWNLOAD', e.message.slice(0,100)); return null; }),
    page.click('text=Download Report'),
  ]);
  if (dl) {
    const p = `${__dirname}/../evidence/${out}.pdf`;
    await dl.saveAs(p);
    console.log('saved', dl.suggestedFilename(), fs.statSync(p).size, 'bytes', (Date.now()-t0)+'ms');
  }
  await page.screenshot({ path: VIS + '/' + out + '.png' }); console.log('feedback', await page.locator('.feedback-message-text').allTextContents());
  console.log(reqs.join('\n'));
  console.log('console errors', page.errors);
  await browser.close();
})();

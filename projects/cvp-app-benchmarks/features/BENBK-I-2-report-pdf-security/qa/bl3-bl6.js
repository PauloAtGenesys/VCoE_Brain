const { open, dash, settle, VIS, BASE, fs } = require('./lib');
const EV = __dirname + '/../evidence';
(async () => {
  // BL-3 anonymous
  const an = await open({ anon: true });
  const calls = [];
  an.page.on('response', async r => { if (/screenservices/.test(r.url())) calls.push(r.status() + ' ' + r.url().split('screenservices/')[1]); });
  const resp = await an.page.goto(BASE + '/ReportAsset?BenchmarkTemplateId=9', { waitUntil: 'networkidle' }).catch(e => null);
  await an.page.waitForTimeout(3000);
  await an.page.screenshot({ path: VIS + '/before-BL-3-anonymous-ReportAsset-A.png', fullPage: true });
  const txt = await an.page.locator('body').innerText();
  fs.writeFileSync(EV + '/BL-3-anonymous-ReportAsset-A.txt', 'URL: ' + an.page.url() + '\nstatus: ' + (resp && resp.status()) + '\n\n' + txt + '\n\nscreenservices calls:\n' + calls.join('\n'));
  console.log('BL-3 url', an.page.url(), '\n', txt.slice(0, 400).replace(/\n+/g, ' | '), '\n', calls);
  await an.browser.close();
  // BL-6 View popup count for E
  const { browser, page } = await open();
  await dash(page);
  await page.selectOption('#b4-ReportDropdown', { label: 'QA-BENBK-I-2-E' }); await settle(page, 2000);
  await page.click('#b4-ViewReport'); await settle(page, 3000);
  await page.screenshot({ path: VIS + '/before-BL-6-view-report-E.png' });
  const pop = page.locator('[data-popup]').last();
  const txt2 = await pop.innerText();
  fs.writeFileSync(EV + '/BL-6-view-report-E.txt', txt2);
  const rows = txt2.split('\n').filter(l => /\d+\.\d\d%/.test(l)).length;
  console.log('BL-6 rows with percentages in popup:', rows);
  await browser.close();
})();

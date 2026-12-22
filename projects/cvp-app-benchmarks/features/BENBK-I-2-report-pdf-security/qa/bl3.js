const { open, VIS, BASE, fs } = require('./lib');
const EV = __dirname + '/../evidence';
(async () => {
  const an = await open({ anon: true });
  const log = [];
  an.page.on('response', r => { log.push(r.status() + ' ' + r.request().resourceType() + ' ' + r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 130)); });
  an.page.on('pageerror', e => log.push('PAGEERROR ' + e.message.slice(0, 200)));
  await an.page.goto(BASE + '/ReportAsset?BenchmarkTemplateId=9', { waitUntil: 'load' });
  await an.page.waitForTimeout(8000);
  await an.page.screenshot({ path: VIS + '/before-BL-3-anonymous-ReportAsset-A.png', fullPage: true });
  const txt = await an.page.locator('body').innerText();
  const out = 'URL: ' + an.page.url() + '\n\nBODY TEXT:\n' + txt + '\n\nNETWORK:\n' + log.join('\n') + '\n\nCONSOLE ERRORS:\n' + an.page.errors.join('\n');
  fs.writeFileSync(EV + '/BL-3-anonymous-ReportAsset-A.txt', out);
  console.log(out.slice(0, 3500));
  await an.browser.close();
})();

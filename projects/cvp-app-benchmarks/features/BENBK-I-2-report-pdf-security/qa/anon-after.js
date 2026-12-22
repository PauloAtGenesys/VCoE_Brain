const { open, VIS, BASE, fs } = require('./lib');
const EV = __dirname + '/../evidence';
(async () => {
  const an = await open({ anon: true });
  const log = []; let dls = 0;
  an.page.on('download', () => dls++);
  an.page.on('response', r => log.push(r.status() + ' ' + r.request().resourceType() + ' ' + r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 130)));
  await an.page.goto(BASE + '/ReportAsset?BenchmarkTemplateId=9', { waitUntil: 'load' });
  await an.page.waitForTimeout(8000);
  await an.page.screenshot({ path: VIS + '/after-TC02-anonymous-ReportAsset-A.png', fullPage: true });
  const txt = await an.page.locator('body').innerText();
  const out = 'URL: ' + an.page.url() + '\nDOWNLOADS: ' + dls + '\n\nBODY:\n' + txt + '\n\nNETWORK:\n' + log.join('\n');
  fs.writeFileSync(EV + '/after-TC02-anonymous-A.txt', out);
  console.log(out.slice(0, 1800));
  await an.browser.close();
})();

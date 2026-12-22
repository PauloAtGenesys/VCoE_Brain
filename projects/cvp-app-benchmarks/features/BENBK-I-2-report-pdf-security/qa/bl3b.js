const { open, BASE, fs } = require('./lib');
const EV = __dirname + '/../evidence';
(async () => {
  const an = await open({ anon: true });
  const id = process.argv[2] || '9', out = process.argv[3] || 'BL-3-anonymous-A';
  let resp = null;
  an.page.on('response', r => { if (/UltimatePDF\/rest\/pdf/.test(r.url())) resp = r.status() + ' ' + r.headers()['content-type'] + ' ' + r.headers()['content-disposition']; });
  const dlp = an.page.waitForEvent('download', { timeout: 60000 }).catch(() => null);
  an.page.goto(BASE + '/ReportAsset?BenchmarkTemplateId=' + id).catch(() => {});
  const dl = await dlp;
  console.log('rest response:', resp);
  if (dl) { const p = EV + '/' + out + '.pdf'; await dl.saveAs(p); console.log('anonymous download', dl.suggestedFilename(), fs.statSync(p).size); }
  else console.log('no download');
  await an.browser.close();
})();

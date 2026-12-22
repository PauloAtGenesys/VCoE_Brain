const { open, BASE, fs } = require('./lib');
(async()=>{ const {browser,page}=await open(); const H='https://gcsi-dev.outsystemsenterprise.com';
for (const f of ['CVP_Benchmarks.ReportAsset.mvc.js','CVP_Benchmarks.Assets.ReportAsset.mvc.js']) { }
const r = await page.request.get(H+'/CVP_Benchmarks/scripts/CVP_Benchmarks.Assets.ReportAsset.mvc.js'); console.log(r.status());
const t = await r.text(); console.log(t.match(/screenservices[^"']{0,160}/g)); console.log(t.length);
const idx=t.indexOf('IsReportFound'); console.log(idx);
const loc=await page.request.get(H+'/CVP_Benchmarks/scripts/CVP_Benchmarks.Assets.ReportAsset.mvc.js'); 
await browser.close();})();

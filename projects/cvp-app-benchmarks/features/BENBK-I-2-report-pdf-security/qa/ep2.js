const { open } = require('./lib');
(async()=>{const {browser,page}=await open(); const H='https://gcsi-dev.outsystemsenterprise.com';
const hits=[]; page.on('request',r=>{ if(r.method()==='POST'&&/screenservices/.test(r.url())) hits.push({u:r.url().replace(H,''),b:r.postData(),h:r.headers()}); });
await page.goto(H+'/CVP_Benchmarks/Dashboard',{waitUntil:'networkidle'}); await page.waitForTimeout(2000);
console.log(hits.length); for(const h of hits.slice(0,6)) console.log(h.u, (h.b||'').slice(0,300), Object.keys(h.h).join(','));
require('fs').writeFileSync(__dirname+'/../evidence/private/dash-posts.json',JSON.stringify(hits,null,1));
await browser.close();})();

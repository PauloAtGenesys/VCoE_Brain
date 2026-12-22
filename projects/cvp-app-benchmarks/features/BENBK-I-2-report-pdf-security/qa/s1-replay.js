const { open, fs } = require('./lib'); const H='https://gcsi-dev.outsystemsenterprise.com';
const EV=__dirname+'/../evidence'; const hits=JSON.parse(fs.readFileSync(EV+'/private/dash-posts.json'));
(async()=>{ const an=await open({anon:true}); const own=await open(); const out=[];
 for (const h of hits.filter(x=>/CVP_Benchmarks\/BenchmarksBlocksCore|ReportAsset|AnalysisTransformations/.test(x.u))) {
  const hd={'content-type':'application/json; charset=UTF-8','x-csrftoken':h.h['x-csrftoken']||'','outsystems-request-token':h.h['outsystems-request-token']||''};
  for (const [w,c] of [['owner-cookies',own],['no-cookies',an]]) {
   const r=await c.page.request.post(H+h.u,{data:h.b,headers:hd,maxRedirects:0}).catch(e=>null); const t=r?(await r.text()):'ERR';
   const rows=(t.match(/"Id"/g)||[]).length; out.push(`${w} ${h.u.split('/').slice(-2).join('/')} -> ${r&&r.status()} bytes=${t.length} Idfields=${rows} snippet=${t.slice(0,110).replace(/\s+/g,' ')}`);
  }}
 console.log(out.join('\n')); fs.writeFileSync(EV+'/after-S1-anon-replay-log.txt',out.join('\n'));
 await an.browser.close(); await own.browser.close(); })();

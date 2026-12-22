const { open, BASE, VIS, fs } = require('./lib');
const EV = __dirname + '/../evidence'; const H='https://gcsi-dev.outsystemsenterprise.com';
const out=[]; const log=s=>{console.log(s); out.push(s); fs.writeFileSync(EV+'/after-S1-anon-log.txt', out.join('\n'));};
(async()=>{
  const own = await open(); const an = await open({anon:true});
  // module version from owner
  const man = await (await own.page.request.get(H+'/CVP_Benchmarks/scripts/CVP_Benchmarks.appDefinition.js')).text().catch(()=>'');
  const mv = (man.match(/moduleVersion[^\w]*([A-Za-z0-9+\/=_-]{10,})/)||[])[1];
  log('moduleVersion found: '+(mv?mv.slice(0,6)+'...':'no'));
  // csrf for owner
  const cookies = await own.ctx.cookies(); const nr2 = (cookies.find(c=>c.name==='nr2Users')||{}).value||'';
  const csrf = decodeURIComponent(nr2).split('=').pop();
  const ep = {
    screen: '/CVP_Benchmarks/screenservices/CVP_Benchmarks/Assets/ReportAsset/ScreenDataSetGetBenchmarkTemplateById',
  };
  const body = JSON.stringify({ versionInfo:{ moduleVersion: mv||'', apiVersion:'' }, viewName:'Assets.ReportAsset', screenData:{ variables:{ BenchmarkTemplateId:'9', IsDataFetched:false } }, inputParameters:{ BenchmarkTemplateId:'9' }});
  for (const [who, c] of [['owner', own], ['anonymous', an]]) {
    const r = await c.page.request.post(H+ep.screen, { data: body, headers: { 'content-type':'application/json; charset=UTF-8', 'X-CSRFToken': who==='owner'?csrf:'' }, maxRedirects:0 }).catch(e=>({status:()=>'ERR',text:async()=>e.message,headers:()=>({})}));
    const t = (await r.text()).slice(0,400); log(`${who} POST ScreenDataSetGetBenchmarkTemplateById -> ${r.status()} ${t.replace(/\s+/g,' ')} | hasName=${/QA-BENBK/.test(t)}`);
  }
  // PDF endpoint without cookies
  for (const id of [9, 3]) {
    const r = await an.page.request.get(`${H}/UltimatePDF/rest/pdf/CVP_Benchmarks/ReportAsset?$inline=false&$filename=BenchmarkImpactReport.PDF&BenchmarkTemplateId=${id}`, { maxRedirects:0 }).catch(e=>({status:()=>'ERR',headers:()=>({}),body:async()=>Buffer.from(e.message)}));
    const b = await r.body(); fs.writeFileSync(`${EV}/after-S1-anon-pdfreplay-${id}.bin`, b);
    log(`anonymous GET /UltimatePDF/rest/pdf ... id ${id} -> ${r.status()} ${r.headers()['content-type']||''} ${r.headers()['location']||''} bytes=${b.length} startsWithPDF=${b.slice(0,4).toString()==='%PDF'}`);
  }
  // block data endpoint (best effort)
  const t = await (await own.page.request.get(H+'/CVP_Benchmarks/scripts/CVP_Benchmarks.Common.AnalysisTransformationsPDF.mvc.js')).text().catch(()=>''); 
  log('block script lookup: '+(t.match(/screenservices[^"']{0,160}/g)||[]).join(' ; '));
  // anonymous direct page
  const dls=[]; an.page.on('download',d=>dls.push(1));
  await an.page.goto(BASE+'/ReportAsset?BenchmarkTemplateId=9',{waitUntil:'load'}).catch(()=>{}); await an.page.waitForTimeout(6000);
  const txt = await an.page.locator('body').innerText().catch(()=>'');
  log(`anonymous ReportAsset id 9: url=${an.page.url()} downloads=${dls.length} hasReport=${/QA-BENBK|Business Impact/.test(txt)}`);
  await an.page.screenshot({path:VIS+'/after-S1-anonymous-ReportAsset.png'});
  await own.browser.close(); await an.browser.close();
})();

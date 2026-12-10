// usage: node batch.js "<study>:<file>:<label>" ...   (one browser session; consecutive items of the same study reuse the page)
const fs=require('fs');
const {open,settle,shot,gotoST,S,EV}=require('./lib.js');
async function runImport(page,vd,file,label,maxWait=+(process.env.MAXWAIT||25000)){
 await page.getByRole('button',{name:'Import Survey Takers'}).click(); await page.waitForTimeout(1200);
 await page.locator('input[type=file]').first().setInputFiles(S+'/files/'+file);
 await page.waitForTimeout(800);
 const dis0=await page.locator('#b8-SaveButton').isDisabled();
 page.errs.length=0; page.posts.length=0;
 const t0=Date.now(); await page.locator('#b8-SaveButton').click();
 let res='',elapsed=0;
 for(let i=0;i<maxWait/400;i++){await page.waitForTimeout(400);res=(await page.locator('#b8-ImportResult').innerText().catch(()=>'')).trim();if(res){elapsed=Date.now()-t0;break;}}
 await page.waitForTimeout(1000);
 const out={label,file,study:vd,importDisabledBeforeClick:dis0,elapsedMs:elapsed||'no-result',result:res.replace(/\n+/g,' | ')};
 out.importDisabledAfter=await page.locator('#b8-SaveButton').isDisabled().catch(()=>null);
 out.closeDisabledAfter=await page.locator('#b8-DiscardButton').isDisabled().catch(()=>null);
 out.resultClasses=await page.locator('#b8-ImportResult').evaluate(e=>[...e.querySelectorAll('[class]')].map(x=>x.className).join(' ; ')).catch(()=>null);
 out.tableRows=await page.$$eval('#b8-ImportResult table tr',r=>r.map(x=>[...x.querySelectorAll('th,td')].map(c=>c.innerText.replace(/\s+/g,' ').trim()).join(' ; ')));
 out.consoleErrors=[...page.errs];
 out.importPost=page.posts.filter(r=>/ImportSurveyTakers/.test(r.url())).map(r=>r.status());
 await shot(page,`${label}-2-result`);
 console.log(JSON.stringify(out));
 fs.appendFileSync(`${EV}/rerun-log.jsonl`,JSON.stringify(out)+'\n');
 // close popup
 if(await page.locator('#b8-DiscardButton').isVisible().catch(()=>false)) await page.locator('#b8-DiscardButton').click();
 await page.waitForTimeout(1000);
}
(async()=>{
 const items=process.argv.slice(2).map(s=>s.split(':'));
 const {b,page}=await open();
 let cur=null;
 for(const [vd,file,label] of items){
  try{
   if(cur!==vd){await gotoST(page,vd);cur=vd;}
   await runImport(page,vd,file,label);
  }catch(e){console.log(JSON.stringify({label,error:e.message.slice(0,200)}));cur=null;}
 }
 await b.close();
})();

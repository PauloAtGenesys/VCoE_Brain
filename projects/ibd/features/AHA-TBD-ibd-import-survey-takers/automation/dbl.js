// usage: node dbl.js <study> <file> <label>   TC-25: double click on Import with a big file, states while running, list refresh (TC-26)
const fs=require('fs');
const {open,settle,shot,gotoST,S,EV}=require('./lib.js');
(async()=>{
 const [vd,file,label]=process.argv.slice(2);
 const {b,page}=await open(); await gotoST(page,vd);
 const cnt=async()=> (await page.innerText('body')).match(/\d+ to \d+ of \d+ items?/g);
 const before=await cnt();
 await page.getByRole('button',{name:'Import Survey Takers'}).click(); await page.waitForTimeout(1200);
 await page.locator('input[type=file]').first().setInputFiles(S+'/files/'+file); await page.waitForTimeout(800);
 page.errs.length=0; page.posts.length=0; const t0=Date.now();
 await page.locator('#b8-SaveButton').click();
 await page.locator('#b8-SaveButton').click({force:true,timeout:2000}).catch(()=>{});
 await page.waitForTimeout(300);
 await page.locator('#b8-SaveButton').click({force:true,timeout:2000}).catch(()=>{});
 const st=[];
 let res='';
 for(let i=0;i<150;i++){
   await page.waitForTimeout(400);
   st.push([await page.locator('#b8-SaveButton').isDisabled().catch(()=>null),await page.locator('#b8-DiscardButton').isDisabled().catch(()=>null)].join('/'));
   res=(await page.locator('#b8-ImportResult').innerText().catch(()=>'')).trim(); if(res)break;
 }
 const elapsed=Date.now()-t0; await page.waitForTimeout(1500);
 const out={label,file,study:vd,elapsedMs:elapsed,listBefore:before,result:res.replace(/\n+/g,' | ').slice(0,400),
   statesSaveDisabled_CloseDisabled_whileRunning:[...new Set(st)],importPosts:page.posts.filter(r=>/ImportSurveyTakers/.test(r.url())).map(r=>r.status()),
   saveDisabledAfter:await page.locator('#b8-SaveButton').isDisabled(),closeDisabledAfter:await page.locator('#b8-DiscardButton').isDisabled(),errs:[...page.errs]};
 await shot(page,label+'-result');
 await page.locator('#b8-DiscardButton').click(); await page.waitForTimeout(2500);
 out.listAfterCloseNoReload=await cnt();
 out.firstRows=(await page.$$eval('table tr',r=>r.slice(0,4).map(x=>x.innerText.replace(/\s+/g,' ').trim())));
 await shot(page,label+'-list');
 // page through
 const names=new Set(); let pages=0;
 for(let p=0;p<8;p++){
   const rows=await page.$$eval('table tr',r=>r.slice(1).map(x=>x.querySelector('td')?.innerText.trim()));
   rows.forEach(n=>names.add(n)); pages++;
   const next=page.locator('[class*=pagination] [class*=next], [class*=pagination] a:has-text("›"), [class*=pagination] [aria-label*=ext]').first();
   if(!(await next.count())) break; if(await next.isDisabled()) break;
   const c0=(await cnt()).join(); await next.click(); await settle(page,1800); if((await cnt()).join()===c0) break;
 }
 out.pagesRead=pages; out.distinctNamesAcrossPages=names.size; out.errsAfter=[...page.errs];
 console.log(JSON.stringify(out,null,1)); fs.appendFileSync(`${EV}/rerun-log.jsonl`,JSON.stringify(out)+'\n');
 await b.close();
})();

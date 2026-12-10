// usage: node imp.js <studyId> <file.xlsx> <label> [--wait ms] [--keep]
const fs=require('fs');
const {open,settle,shot,gotoST,listRows,S,EV}=require('./lib.js');
(async()=>{
 const [vd,file,label]=process.argv.slice(2);
 const maxWait=+(process.argv.includes('--wait')?process.argv[process.argv.indexOf('--wait')+1]:60000);
 const {b,page}=await open();
 await gotoST(page,vd);
 const cntBefore=await page.locator('text=/\d+ to \d+ of \d+ items/').first().innerText().catch(()=>'(no count text)');
 await page.getByRole('button',{name:'Import Survey Takers'}).click(); await page.waitForTimeout(2000);
 await page.locator('input[type=file]').first().setInputFiles(S+'/files/'+file);
 await page.waitForTimeout(1500);
 const dis0=await page.locator('#b8-SaveButton').isDisabled();
 await shot(page,`${label}-1-selected`);
 page.errs.length=0; page.posts.length=0;
 const t0=Date.now();
 await page.locator('#b8-SaveButton').click();
 let res='',elapsed=0;
 for(let i=0;i<maxWait/500;i++){
   await page.waitForTimeout(500);
   res=(await page.locator('#b8-ImportResult').innerText().catch(()=>'')).trim();
   if(res){elapsed=Date.now()-t0;break;}
 }
 await page.waitForTimeout(1500);
 const out={label,file,study:vd,cntBefore,importDisabledBeforeClick:dis0,elapsedMs:elapsed||'no-result',result:res.replace(/\n+/g,' | ')};
 out.importDisabledAfter=await page.locator('#b8-SaveButton').isDisabled().catch(()=>null);
 out.closeDisabledAfter=await page.locator('#b8-DiscardButton').isDisabled().catch(()=>null);
 out.resultClasses=await page.locator('#b8-ImportResult').evaluate(e=>[e.className,...[...e.querySelectorAll('[class]')].map(x=>x.className)].join(' ; ')).catch(()=>null);
 out.tableRows=await page.$$eval('#b8-ImportResult table tr',r=>r.map(x=>[...x.querySelectorAll('th,td')].map(c=>c.innerText.replace(/\s+/g,' ').trim()).join(' ; ')));
 out.popupOpen=await page.locator('#b8-SaveButton').isVisible().catch(()=>false);
 out.consoleErrors=[...page.errs];
 const imp=page.posts.filter(r=>/ImportSurveyTakers/.test(r.url()));
 out.importPost=imp.map(r=>r.status()+' '+r.url().split('/').slice(-1)[0]);
 try{ if(imp.length){const body=await imp[0].text(); out.importResponseLen=body.length; out.importResponseHasExistingEmails=/ExistingEmails/i.test(body); fs.writeFileSync(`${EV}/${label}-response.json`,body);} }catch(e){out.respErr=e.message}
 await shot(page,`${label}-2-result`);
 out.listTotal=await page.locator('text=/\d+ to \d+ of \d+ items/').first().innerText().catch(()=>'(no count text)');
 out.noToast=await page.$$eval('.feedback-message, .feedback-message-wrapper',e=>e.map(x=>x.innerText.trim()).filter(Boolean));
 console.log(JSON.stringify(out,null,1));
 fs.appendFileSync(`${EV}/run-log.jsonl`,JSON.stringify(out)+'\n');
 await b.close();
})();

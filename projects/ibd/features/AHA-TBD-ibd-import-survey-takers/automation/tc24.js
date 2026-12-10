const fs=require('fs');
const {open,settle,shot,gotoST,S,EV}=require('./lib.js');
(async()=>{
 const {b,page}=await open();
 const log=(k,v)=>{console.log(k,JSON.stringify(v));};
 await gotoST(page,44);
 await page.getByRole('button',{name:'Import Survey Takers'}).click(); await page.waitForTimeout(1200);
 log('initial import disabled (no file)',await page.locator('#b8-SaveButton').isDisabled());
 await page.locator('input[type=file]').first().setInputFiles(S+'/files/F-02.xlsx'); await page.waitForTimeout(800);
 log('import enabled after file',!(await page.locator('#b8-SaveButton').isDisabled()));
 await page.locator('#b8-SaveButton').click(); await page.waitForTimeout(2500);
 const r1=(await page.locator('#b8-ImportResult').innerText()).trim();
 log('result1',r1.slice(0,40));
 log('import disabled after result (TC-25b)',await page.locator('#b8-SaveButton').isDisabled());
 await page.locator('#b8-SaveButton').click({force:true,timeout:3000}).catch(()=>log('forced click',false));
 await page.waitForTimeout(1500);
 log('posts after forced click',page.posts.filter(r=>/ImportSurveyTakers/.test(r.url())).length);
 await page.waitForTimeout(15000);
 const r2=(await page.locator('#b8-ImportResult').innerText()).trim();
 log('result still there after 15s (TC-24)',r2===r1);
 log('toast elements',await page.$$eval('.feedback-message-wrapper,.feedback-message',e=>e.length));
 // choose another file clears result
 await page.locator('input[type=file]').first().setInputFiles(S+'/files/F-22.xlsx'); await page.waitForTimeout(1200);
 log('result after choosing another file (should be empty)',(await page.locator('#b8-ImportResult').innerText()).trim());
 log('import enabled after new file',!(await page.locator('#b8-SaveButton').isDisabled()));
 await shot(page,'TC25b-newfile');
 // import again then close and reopen
 await page.locator('#b8-SaveButton').click(); await page.waitForTimeout(2500);
 log('result2',(await page.locator('#b8-ImportResult').innerText()).trim().slice(0,30));
 await page.locator('#b8-DiscardButton').click(); await page.waitForTimeout(1200);
 log('popup closed',!(await page.locator('#b8-SaveButton').isVisible().catch(()=>false)));
 await page.getByRole('button',{name:'Import Survey Takers'}).click(); await page.waitForTimeout(1200);
 log('reopen: result empty',(await page.locator('#b8-ImportResult').innerText()).trim()==='');
 log('reopen: import disabled',await page.locator('#b8-SaveButton').isDisabled());
 log('reopen: file label',(await page.locator('[role=dialog]').innerText()).replace(/\n+/g,' | ').slice(0,200));
 await shot(page,'TC24-reopen');
 log('console errors',page.errs);
 await b.close();
})();

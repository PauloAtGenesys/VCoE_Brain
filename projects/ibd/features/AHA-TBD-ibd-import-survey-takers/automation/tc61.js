const {open,settle,shot,gotoST,EV}=require('./lib.js');
(async()=>{
 const {b,page}=await open();
 await gotoST(page,44);
 async function edit(email,fn){ const key='QA Form New 2';
  await page.locator('#b8-Input_FilterKeyword').first().fill(key); await page.locator('#b8-ApplyFilterButton').click(); await page.waitForTimeout(2500);
  await page.locator('table tbody tr',{hasText:key}).first().locator('i.fa-pencil').first().click(); await page.waitForTimeout(2500);
  await fn();
  page.errs.length=0;
  await page.locator('#b8-b9-SaveButton').click(); await page.waitForTimeout(4000);
  return {open:await page.locator('#b8-b9-SaveButton').isVisible().catch(()=>false),
   msg:await page.$$eval('.survey-taker-form-message',e=>e.map(x=>x.innerText.trim())),
   toast:await page.$$eval('.feedback-message',e=>e.map(x=>x.innerText.trim()).filter(Boolean)),errs:[...page.errs]};
 }
 console.log('edit title',JSON.stringify(await edit('qa.form.2@example.invalid',async()=>{await page.fill('#b8-b9-Input_Title','Director');})));
 await shot(page,'TC61-edit-title');
 // R7 known gap: edit to a duplicate email (record only)
 console.log('edit to duplicate email',JSON.stringify(await edit('qa.form.2@example.invalid',async()=>{await page.fill('#b8-b9-Input_Email','qa.form.1@example.invalid');})));
 await shot(page,'TC61-edit-dup-email');
 await b.close();
})();

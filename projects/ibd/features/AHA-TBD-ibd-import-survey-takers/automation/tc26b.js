// TC-26: list refreshes and start index resets after an import that creates rows (user on page 2 when importing)
const {open,settle,shot,gotoST,S}=require('./lib.js');
(async()=>{
 const {b,page}=await open(); const log=(k,v)=>console.log(k,JSON.stringify(v));
 const cnt=async()=> (await page.innerText('body')).match(/\d+ to \d+ of \d+ items?/g);
 await gotoST(page,44); log('before',await cnt());
 await page.locator('button[aria-label="go to next page"]').first().click(); await settle(page,2000); log('page 2',await cnt());
 await page.getByRole('button',{name:'Import Survey Takers'}).click(); await page.waitForTimeout(1200);
 await page.locator('input[type=file]').first().setInputFiles(S+'/files/F-22b.xlsx'); await page.waitForTimeout(800);
 await page.locator('#b8-SaveButton').click(); await page.waitForTimeout(3500);
 log('result',(await page.locator('#b8-ImportResult').innerText()).trim());
 log('list behind the popup, popup still open, no reload',await cnt());
 await shot(page,'R-TC26-after-import');
 await page.locator('#b8-DiscardButton').click(); await page.waitForTimeout(1500); log('after close',await cnt());
 log('errs',page.errs); await b.close();
})();

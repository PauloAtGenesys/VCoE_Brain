const {open,settle,shot,gotoST}=require('./lib.js');
(async()=>{
 const [vd,email]=process.argv.slice(2);
 const {b,page}=await open();
 await gotoST(page,vd);
 const row=page.locator('table tr',{hasText:email}).first();
 await row.locator('i.fa-pencil').first().click(); await page.waitForTimeout(2500);
 await page.locator('#b8-b9-Switch_Active').check({force:true});
 await page.waitForTimeout(500);
 console.log('checked',await page.locator('#b8-b9-Switch_Active').isChecked());
 await page.locator('#b8-b9-SaveButton').click(); await page.waitForTimeout(4000);
 console.log('popup open',await page.locator('#b8-b9-SaveButton').isVisible().catch(()=>false), page.errs);
 await b.close();
})();

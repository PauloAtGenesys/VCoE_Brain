const {open,settle,shot,gotoST,listRows}=require('./lib.js');
(async()=>{
 const {b,page}=await open();
 await page.goto('https://gcsi-dev.outsystemsenterprise.com/CVP_ValueDiscovery/ImpactByDesign',{waitUntil:'domcontentloaded'}); await settle(page);
 console.log('studies list rows',(await page.$$eval('tr',r=>r.length)),'errs',page.errs);
 await shot(page,'TC60-studies');
 page.errs.length=0;
 await gotoST(page,42);
 const rows=await listRows(page);
 console.log('study42 rows (incl header)',rows.length,'| last:',rows[rows.length-1]);
 const body=(await page.innerText('body')).replace(/\n+/g,' | ');
 console.log('count text:',body.match(/\d+ to \d+ of \d+ items?/g));
 console.log('pagination present:',await page.locator('[class*=pagination], .osui-pagination').count());
 await shot(page,'TC60-study42-list',true);
 console.log('errs',page.errs);
 // TC-62: Add Template popup of first row without saving
 const first=page.locator('table tbody tr').first();
 const icons=await first.locator('i').evaluateAll(e=>e.map(x=>x.className));
 console.log(icons);
 await first.locator('i.fa-pencil-square-o').first().click(); await page.waitForTimeout(2500);
 console.log('popup:',(await page.locator('[role=dialog]').innerText().catch(()=>'(none)')).replace(/\n+/g,' | ').slice(0,200));
 await shot(page,'TC62-add-template-popup');
 console.log('errs',page.errs);
 await b.close();
})();

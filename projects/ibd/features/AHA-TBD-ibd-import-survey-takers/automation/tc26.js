const {open,settle,shot,gotoST,listRows}=require('./lib.js');
(async()=>{
 const {b,page}=await open();
 await gotoST(page,44);
 const cnt=async()=> (await page.innerText('body')).match(/\d+ to \d+ of \d+ items?/g);
 let rows=await listRows(page);
 console.log('page1 data rows',rows.length-1,cnt());
 await shot(page,'TC26-page1',true);
 const names=new Set(rows.slice(1).map(r=>r.split(' ; ')[0]));
 // find pagination next
 const pg=page.locator('.osui-pagination, [class*=pagination]').first();
 console.log('pagination html',(await pg.innerHTML().catch(()=>'')).slice(0,400));
 const next=page.locator('[class*=pagination] [class*=next], [class*=pagination] a:has-text("›"), [class*=pagination] [aria-label*=ext]').first();
 console.log('next count',await next.count());
 if(await next.count()){ await next.click(); await settle(page,2500);
   rows=await listRows(page); console.log('page2 data rows',rows.length-1,cnt(),rows.slice(1).map(r=>r.split(' ; ')[0]));
   rows.slice(1).forEach(r=>names.add(r.split(' ; ')[0]));
   await shot(page,'TC26-page2',true);
 }
 console.log('distinct names across pages',names.size);
 console.log('errs',page.errs);
 await b.close();
})();

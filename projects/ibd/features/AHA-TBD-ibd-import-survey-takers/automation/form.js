// usage: node form.js <study> <label> <name> <email> <title> [--inactive]
const fs=require('fs');
const {open,settle,shot,gotoST,EV}=require('./lib.js');
(async()=>{
 const [vd,label,name,email,title]=process.argv.slice(2);
 const {b,page}=await open();
 await gotoST(page,vd);
 await page.getByRole('button',{name:'Add Survey Taker'}).click(); await page.waitForTimeout(2500);
 await page.fill('#b8-b9-Input_Name',name); await page.fill('#b8-b9-Input_Email',email); await page.fill('#b8-b9-Input_Title',title);
 page.errs.length=0; page.posts.length=0;
 await page.locator('#b8-b9-SaveButton').click();
 await page.waitForTimeout(5000);
 const out={label,vd,name,email,title};
 out.popupOpen=await page.locator('#b8-b9-SaveButton').isVisible().catch(()=>false);
 out.msg=await page.$$eval('.survey-taker-form-message',e=>e.map(x=>({text:x.innerText.trim(),role:x.getAttribute('role'),vis:!!x.offsetParent})));
 out.toast=await page.$$eval('.feedback-message, .feedback-message-wrapper',e=>e.map(x=>x.innerText.trim()).filter(Boolean));
 out.posts=page.posts.map(r=>r.status()+' '+r.url().split('/').slice(-1)[0]);
 out.consoleErrors=[...page.errs];
 await shot(page,`${label}-form`);
 console.log(JSON.stringify(out));
 fs.appendFileSync(`${EV}/run-log.jsonl`,JSON.stringify(out)+'\n');
 await b.close();
})();

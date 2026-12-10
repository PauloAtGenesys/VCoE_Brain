const {open,settle,shot}=require('./lib.js');
(async()=>{
 const [vd,tpl]=process.argv.slice(2);
 const {b,page}=await open();
 await page.goto(`https://gcsi-dev.outsystemsenterprise.com/CVP_ValueDiscovery/IBDDashboard?ValueDiscoveryId=${vd}&IsEdit=true`,{waitUntil:'domcontentloaded'});
 await settle(page);
 await page.selectOption('#b6-Dropdown2',{label:tpl});
 await page.waitForTimeout(800);
 await page.getByRole('button',{name:'Set default template'}).click();
 await page.waitForTimeout(4000);
 await page.reload({waitUntil:'domcontentloaded'}); await settle(page);
 console.log(vd,'selected:',await page.$eval('#b6-Dropdown2',s=>s.options[s.selectedIndex].text));
 console.log('options:',await page.$$eval('#b6-Dropdown2 option',o=>o.map(x=>x.text)));
 await b.close();
})();

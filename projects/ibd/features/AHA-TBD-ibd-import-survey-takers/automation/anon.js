const {chromium}=require('C:/Users/presende/Developer/VCoE_Brain/tools/browser/node_modules/playwright');
const {EV}=require('./lib.js');
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();
 await p.goto('https://gcsi-dev.outsystemsenterprise.com/CVP_ValueDiscovery/IBDDashboard?ValueDiscoveryId=44&IsEdit=true',{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(7000);
 console.log(p.url());
 console.log((await p.innerText('body')).replace(/\n+/g,' | ').slice(0,300));
 console.log('importButton:',await p.getByRole('button',{name:'Import Survey Takers'}).count(),'inputs',await p.$$eval('input',i=>i.map(x=>x.type+':'+x.id)));
 await p.screenshot({path:EV+'/TC50-anon.png'});
 await b.close();
})();

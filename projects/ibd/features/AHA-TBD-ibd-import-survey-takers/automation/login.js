const fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require('C:/Users/presende/Developer/VCoE_Brain/tools/browser/node_modules/playwright');
const env={};for(const l of fs.readFileSync(path.join(os.homedir(),'.claude/tools/browser/config.env'),'utf8').split('\n')){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);if(m)env[m[1]]=m[2].replace(/^["']|["']$/g,'');}
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();
 await p.goto('https://gcsi-dev.outsystemsenterprise.com/CVP/Login',{waitUntil:'domcontentloaded'});
 await p.fill('#Input_UsernameVal',env.SITE_GCSI_DEV_USERNAME);await p.fill('#Input_PasswordVal',env.SITE_GCSI_DEV_PASSWORD);
 await p.locator('button:has-text("Login"), button[type=submit]').first().click();
 await p.waitForTimeout(8000);
 console.log(p.url());
 await p.goto('https://gcsi-dev.outsystemsenterprise.com/CVP_ValueDiscovery/ImpactByDesign',{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(7000);
 console.log((await p.innerText('body')).replace(/\n+/g,' | ').slice(0,400));
 await ctx.storageState({path:'auth.json'});
 await b.close();
})();

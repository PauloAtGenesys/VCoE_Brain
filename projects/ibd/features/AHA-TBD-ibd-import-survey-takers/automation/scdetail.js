// Service Center Dev: open the Detail of one Errors entry (by message text) and print stack/action lines (no secrets)
const fs=require('fs'),path=require('path');
const HOME=path.join(require('os').homedir(),'.claude','tools','browser');
const {chromium}=require(path.join(HOME,'node_modules','playwright'));
const env={};for(const l of fs.readFileSync(path.join(HOME,'config.env'),'utf8').split('\n')){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m)env[m[1]]=m[2].replace(/^["']|["']$/g,'');}
const base='https://gcsi-dev.outsystemsenterprise.com/ServiceCenter/';
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1700,height:1000}});const p=await ctx.newPage();
 await p.goto(base,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForTimeout(3000);
 if(await p.locator('input[type=password]').count()){
  await p.locator('input[type=text],input[type=email]').first().fill(env.SC_USERNAME);
  await p.locator('input[type=password]').fill(env.SC_PASSWORD);
  await Promise.all([p.waitForLoadState('domcontentloaded'),p.locator('input[type=submit],button[type=submit],button:has-text("Login"),input[value*=Log]').first().click()]);
  await p.waitForTimeout(4000);}
 await p.getByText('Monitoring',{exact:true}).first().click();await p.waitForTimeout(2000);
 await p.getByRole('link',{name:'Errors',exact:true}).first().click();await p.waitForTimeout(4000);
 const row=p.locator('table tr',{hasText:'Business Unit'}).first();
 await row.getByText('Detail').first().click();await p.waitForTimeout(3500);
 const t=(await p.innerText('body')).split('\n').map(s=>s.trim()).filter(Boolean);
 console.log(t.filter(l=>!/^(Factory|Monitoring|Administration|Analytics)$/.test(l)).slice(0,60).map(l=>l.slice(0,300)).join('\n'));
 await p.screenshot({path:process.argv[2]+'/sc-error-detail.png',fullPage:true});
 await b.close();
})().catch(e=>{console.error('[error]',e.message);process.exit(1)});

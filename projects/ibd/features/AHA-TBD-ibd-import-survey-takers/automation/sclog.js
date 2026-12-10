// Service Center Dev: read Monitoring > Errors and > General (credentials from config.env, never printed). usage: node sclog.js <outdir>
const fs=require('fs'),path=require('path');
const HOME=path.join(require('os').homedir(),'.claude','tools','browser');
const {chromium}=require(path.join(HOME,'node_modules','playwright'));
const env={};for(const l of fs.readFileSync(path.join(HOME,'config.env'),'utf8').split('\n')){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m)env[m[1]]=m[2].replace(/^["']|["']$/g,'');}
const out=process.argv[2]; fs.mkdirSync(out,{recursive:true});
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
 for(const name of ['Errors','General']){
  await p.getByRole('link',{name,exact:true}).first().click();await p.waitForTimeout(4000);
  const rows=(await p.locator('table tr').allInnerTexts()).map(r=>r.split(/\s+/).join(' ')).filter(Boolean);
  fs.writeFileSync(path.join(out,'sc-'+name+'.txt'),rows.join('\n'));
  await p.screenshot({path:path.join(out,'sc-'+name+'.png')});
  console.log('==',name,rows.length,'rows; first 25:'); console.log(rows.slice(0,25).map(r=>r.slice(0,400)).join('\n'));
 }
 await b.close();
})().catch(e=>{console.error('[error]',e.message);process.exit(1)});

const {chromium}=require('C:/Users/presende/Developer/VCoE_Brain/tools/browser/node_modules/playwright');
const S='C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/qa-s1';
const EV='C:/Users/presende/Developer/VCoE_Brain/projects/ibd/evidence/private/import-takers/s1';
const BASE='https://gcsi-dev.outsystemsenterprise.com/CVP_ValueDiscovery';
async function open(opts={}){
  const b=await chromium.launch({headless:true});
  const ctx=await b.newContext({storageState:S+'/auth.json',viewport:opts.viewport||{width:1440,height:1000},acceptDownloads:true});
  const page=await ctx.newPage();
  page.errs=[];page.posts=[];
  page.on('console',m=>{if(m.type()==='error')page.errs.push(m.text().slice(0,200))});
  page.on('pageerror',e=>page.errs.push('PAGEERR '+e.message.slice(0,200)));
  page.on('response',r=>{if(r.request().method()==='POST')page.posts.push(r)});
  return {b,ctx,page};
}
async function settle(page,ms=2500){await page.waitForLoadState('networkidle',{timeout:30000}).catch(()=>{});await page.waitForTimeout(ms);}
async function shot(page,name,full=false){await page.screenshot({path:`${EV}/${name}.png`,fullPage:full});}
async function txt(page){return (await page.innerText('body')).replace(/\n+/g,' | ');}
async function gotoST(page,vd){
  await page.goto(`${BASE}/IBDDashboard?ValueDiscoveryId=${vd}&IsEdit=true`,{waitUntil:'domcontentloaded'});
  await settle(page);
  await page.getByText('Survey Takers',{exact:true}).first().click();
  await settle(page);
}
async function listRows(page){
  const rows=await page.$$eval('table tr',r=>r.map(x=>[...x.querySelectorAll('th,td')].map(c=>c.innerText.replace(/\s+/g,' ').trim()).join(' ; ')));
  return rows;
}
module.exports={open,settle,shot,txt,gotoST,listRows,S,EV,BASE};

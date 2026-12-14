const fs=require('fs');
const R=require('path').resolve(__dirname,'../../../../..').replace(/\\/g,'/');
const {openAuthenticated,clickText,settle}=require(R+'/tools/browser/shot.js');
const OUT=R+'/projects/cvp-competitive-intel/features/AHA-TBD-closed-pipeline-opportunity-type-filter/evidence/private/visual/after-s1_3';fs.mkdirSync(OUT,{recursive:true});
const res=[];const rec=(id,ok,info)=>{res.push({id,ok,info});console.log((ok?'PASS ':'FAIL ')+id+' '+JSON.stringify(info));};
(async()=>{
 const {browser,page,errors}=await openAuthenticated('https://gcsi-dev.outsystemsenterprise.com/CVP_CompetitiveIntel/Backoffice',{width:1440,height:900,out:OUT,name:'q'});
 const shot=n=>page.screenshot({path:`${OUT}/${n}.png`});
 const rows=async()=>(await page.$$eval('table tbody tr',t=>t.length));
 const panel=()=>page.locator('.opportunity-type-panel').isVisible().catch(()=>false);
 const tog=()=>page.locator('button.opportunity-type-toggle');
 const sum=()=>tog().innerText();
 try{
  await clickText(page,'Closed Pipeline'); await settle(page); await page.waitForTimeout(2500);
  const n0=await rows();
  // T10 look matches neighbours
  const st=await page.evaluate(()=>{const p=['height','paddingLeft','paddingRight','borderTopWidth','borderTopColor','borderTopLeftRadius','fontSize','fontWeight','color','backgroundColor','fontFamily'];const f=e=>{const c=getComputedStyle(e),o={};p.forEach(k=>o[k]=c[k]);o.w=Math.round(e.getBoundingClientRect().width);return o;};return {t:f(document.querySelector('button.opportunity-type-toggle')),s:f(document.querySelector('select.dropdown'))};});
  const diffs=Object.keys(st.t).filter(k=>k!=='paddingRight'&&st.t[k]!==st.s[k]);
  rec('T10 toggle looks like Wins or Losses',diffs.length===0,{diffs:diffs.map(k=>[k,st.t[k],st.s[k]])});
  await shot('t10-closed');
  // T11 outside click closes
  await tog().click(); await page.waitForTimeout(400);
  const opened=await panel(); await shot('t11-open');
  await page.mouse.click(600,500); await page.waitForTimeout(500);
  rec('T11 click outside (on the table) closes the panel',opened&&!(await panel()),{opened,afterClick:await panel()});
  // T11b second outside click lands normally; backdrop gone
  const covered=await page.evaluate(()=>{const b=document.querySelector('[id$="ApplyFilterButton"]').getBoundingClientRect();const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return e&&e.closest('[id$="ApplyFilterButton"]')?'free':'covered';});
  rec('T11b Filter button reachable after close',covered==='free',{covered});
  // T12 selection kept after outside-click close; filter not applied until Filter
  await tog().click(); await page.waitForTimeout(600);
  console.log('panel before tick',await panel());
  await page.locator('.opportunity-type-panel label').filter({hasText:'New Logo'}).first().click();
  await page.waitForTimeout(500);
  await page.mouse.click(600,500); await page.waitForTimeout(500);
  rec('T12 tick kept after click-away, grid not filtered yet',(await sum()).includes('1 selected')&&(await rows())===n0,{summary:await sum(),rows:await rows(),n0});
  // T13 with panel open the Filter button sits under the panel (accepted overlap); close by clicking away, then Filter
  await tog().click(); await page.waitForTimeout(300);
  const under=await page.evaluate(()=>{const b=document.querySelector('[id$="ApplyFilterButton"]').getBoundingClientRect();const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return e&&e.closest('[id$="ApplyFilterButton"]')?'free':(e&&e.closest('.opportunity-type-panel')?'under-panel':'under-backdrop');});
  rec('T13 Filter button while panel open (accepted overlap, info)',true,{filterButton:under});
  await shot('t13-open-overlap');
  await page.mouse.click(600,500); await page.waitForTimeout(500);
  await page.locator('[id$="ApplyFilterButton"]').click(); await settle(page); await page.waitForTimeout(2000);
  const types=await page.$$eval('table tbody tr',trs=>trs.map(t=>[...t.querySelectorAll('td')].map(c=>c.innerText.trim())).filter(r=>r.length>5).map(r=>r[6]));
  rec('T13b Filter applies New Logo only',types.length>0&&types.every(t=>t==='New Logo'),{types:[...new Set(types)],n:types.length});
  await shot('t13-filtered');
  // T14 toggle click closes, outside click when closed does nothing
  await tog().click(); await page.waitForTimeout(300); await tog().click(); await page.waitForTimeout(300);
  rec('T14 toggle opens and closes',!(await panel()),{});
  await page.mouse.click(600,500); await page.waitForTimeout(300);
  rec('T14b click outside while closed does nothing',!(await panel())&&(await sum()).includes('1 selected'),{summary:await sum()});
  // T15 Clear
  await page.locator('[id$="ClearFilterButton"]').click(); await settle(page); await page.waitForTimeout(2000);
  rec('T15 Clear resets',(await sum()).includes('All types')&&(await rows())===n0,{summary:await sum(),rows:await rows()});
  // T16 keyboard + Escape (known limit) 
  await tog().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  const kb=await panel(); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  rec('T16 keyboard opens; Escape does not close (known limit)',kb&&(await panel()),{opened:kb,afterEscape:await panel()});
  await page.mouse.click(600,500); await page.waitForTimeout(300);
  // T17 popups above filter column
  await tog().click(); await page.waitForTimeout(300); await page.mouse.click(600,500); await page.waitForTimeout(300);
  await clickText(page,'Import Single'); await page.waitForTimeout(1500); await shot('t17-import-popup');
  const top=await page.evaluate(()=>{const t=document.querySelector('button.opportunity-type-toggle');const r=t.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e&&e.closest('button.opportunity-type-toggle')?'toggle-on-top':'covered';});
  rec('T17 import popup above filter column',top==='covered',{top});
  rec('T18 no console errors',errors.length===0,{n:errors.length,errors:errors.slice(0,3)});
 }catch(e){rec('SCRIPT',false,{err:String(e).slice(0,300)});await shot('error');}
 fs.writeFileSync(OUT+'/results.json',JSON.stringify(res,null,1));
 await browser.close();
})();

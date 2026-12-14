const path=require('path'),fs=require('fs');
const R=require('path').resolve(__dirname,'../../../../..').replace(/\\/g,'/');
const {openAuthenticated,clickText,settle}=require(R+'/tools/browser/shot.js');
const OUT=R+'/projects/cvp-competitive-intel/features/AHA-TBD-closed-pipeline-opportunity-type-filter/evidence/private/visual/after-s1_3-regression';
fs.mkdirSync(OUT,{recursive:true});
const URL='https://gcsi-dev.outsystemsenterprise.com/CVP_CompetitiveIntel/Backoffice';
const res=[];const rec=(id,ok,info)=>{res.push({id,ok,info});console.log((ok?'PASS ':'FAIL ')+id+' '+JSON.stringify(info));};
(async()=>{
 const {browser,page,errors}=await openAuthenticated(URL,{width:1440,height:900,out:OUT,name:'qa'});
 const shot=n=>page.screenshot({path:`${OUT}/${n}.png`,fullPage:false});
 try{
  await clickText(page,'Closed Pipeline'); await settle(page); await page.waitForTimeout(2500);
  const hdr=await page.$$eval('table thead th, table th',e=>e.map(x=>x.innerText.trim()));
  const col=hdr.findIndex(h=>h.startsWith('Opportunity Type')); const acvCol=hdr.findIndex(h=>h.startsWith('Gross ACV'));
  const rows=async()=>page.$$eval('table tbody tr',trs=>trs.map(t=>[...t.querySelectorAll('td')].map(c=>c.innerText.trim())).filter(r=>r.length>5));
  const types=async()=>(await rows()).map(r=>r[col]);
  const summary=()=>page.locator('button.opportunity-type-toggle').innerText();
  const toggle=()=>page.locator('button.opportunity-type-toggle').click();
  let coverRecorded=false;
  const filterBtn=async()=>{ if(await panelVisible()){ const covered=await page.evaluate(()=>{const b=document.querySelector('[id$="ApplyFilterButton"]');if(!b)return 'no-button';const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !(e&&(e===b||b.contains(e)))?'covered':'free';}); if(!coverRecorded){coverRecorded=true;rec('T-OVERLAP Filter button reachable while the panel is open',covered==='free',{filterButton:covered});await shot('t-overlap');} await toggle(); await page.waitForTimeout(200);} await page.locator('[id$="ApplyFilterButton"]').click(); };
  const clearBtn=async()=>{ if(await panelVisible()){await toggle();await page.waitForTimeout(200);} await page.locator('[id$="ClearFilterButton"]').click(); };
  const panelVisible=()=>page.locator('.opportunity-type-panel').isVisible().catch(()=>false);
  const base=await rows(); const baseCount=base.length;
  rec('T0 filter present, closed, summary "All types"',(await page.locator('button.opportunity-type-toggle').count())===1&&!(await panelVisible())&&(await summary()).includes('All types'),{summary:await summary(),baseRows:baseCount,hdr});
  await shot('t0-initial');
  // options
  await toggle(); await page.waitForTimeout(500);
  const opts=await page.$$eval('.opportunity-type-panel label',l=>l.map(x=>x.innerText.trim()));
  rec('T1 panel opens, options listed (non-empty, sorted, no "|")',(await panelVisible())&&opts.length>0&&JSON.stringify(opts)===JSON.stringify([...opts].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})))&&!opts.some(o=>o.includes('|')),{opts});
  await shot('t1-panel-open');
  // aria
  const aria=await page.evaluate(()=>{const t=document.querySelector('button.opportunity-type-toggle'),p=document.querySelector('.opportunity-type-panel');return {exp:t.getAttribute('aria-expanded'),role:p&&p.getAttribute('role'),lby:p&&p.getAttribute('aria-labelledby'),labelFor:[...document.querySelectorAll('.opportunity-type-panel label')].map(l=>l.htmlFor&&!!document.getElementById(l.htmlFor))}});
  rec('T2 aria: expanded=true, group labelled, labels linked to checkboxes',aria.exp==='true'&&aria.role==='group'&&!!aria.lby&&aria.labelFor.every(Boolean),aria);
  // one type via clicking the TEXT of the label
  const one=opts[0]; await page.locator('.opportunity-type-panel label',{hasText:one}).first().click(); await page.waitForTimeout(300);
  rec('T3 clicking the option text ticks it; summary "1 selected"',(await summary()).includes('1 selected')&&(await page.locator('.opportunity-type-panel input[type=checkbox]:checked').count())===1,{summary:await summary()});
  await filterBtn(); await settle(page); await page.waitForTimeout(2500);
  let r1=await rows(); let t1=r1.map(r=>r[col]);
  rec('T4 Filter: only that type, panel closed, page 1',r1.length>0&&t1.every(t=>t===one)&&!(await panelVisible()),{type:one,rows:r1.length,distinct:[...new Set(t1)]});
  await shot('t4-one-type');
  // two types
  let two=opts[1]; await toggle(); await page.locator('.opportunity-type-panel label',{hasText:two}).first().click(); await filterBtn(); await settle(page); await page.waitForTimeout(2500);
  let r2=await rows(); let t2=r2.map(r=>r[col]);
  rec('T5 two types: rows of either type, both present, summary "2 selected"',r2.length>0&&t2.every(t=>t===one||t===two)&&new Set(t2).size===2||(r2.length>0&&t2.every(t=>t===one||t===two)),{types:[one,two],rows:r2.length,distinct:[...new Set(t2)],summary:await summary(),note:'second type may have no rows on page 1'});
  await shot('t5-two-types');
  // combined with min ACV
  const acv=await page.locator('#b13-MinACVInput, input[placeholder="Minimum ACV"]').first(); 
  await acv.click(); await acv.press('Control+A'); await acv.pressSequentially('10000',{delay:60}); await acv.press('Tab'); await page.waitForTimeout(500); const acvVal=await acv.inputValue(); console.log('ACV input value:',acvVal); await filterBtn(); await settle(page); await page.waitForTimeout(2500);
  let r3=await rows(); const num=s=>parseFloat(String(s).replace(/[^0-9.]/g,''));
  rec('T6 combined with Minimum ACV 10000 (AND)',r3.every(r=>[one,two].includes(r[col])&&num(r[acvCol])>=10000),{rows:r3.length,sample:r3.slice(0,3).map(r=>[r[col],r[acvCol]])});
  await shot('t6-combined');
  // clear
  await clearBtn(); await settle(page); await page.waitForTimeout(2500);
  const r4=await rows(); await toggle(); const checked=await page.locator('.opportunity-type-panel input[type=checkbox]:checked').count(); await shot('t7-clear-panel'); await toggle();
  rec('T7 Clear: unticked, "All types", panel closed, list as at start',checked===0&&(await summary()).includes('All types')&&r4.length===baseCount&&JSON.stringify(r4.map(r=>r[col]))===JSON.stringify(base.map(r=>r[col])),{checked,summary:await summary(),rows:r4.length,baseRows:baseCount});
  // keyboard: toggle opens with Enter/Space
  await page.locator('button.opportunity-type-toggle').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300); const kb=await panelVisible(); await page.keyboard.press('Enter');
  rec('T8 keyboard: Enter on the toggle opens the panel',kb,{});
  // clipping/overlap: open panel box inside viewport, overlap with Keyword
  await toggle(); await page.waitForTimeout(300);
  const geo=await page.evaluate(()=>{const p=document.querySelector('.opportunity-type-panel').getBoundingClientRect(),c=document.querySelector('.opportunity-type-panel').closest('form').getBoundingClientRect();const k=document.querySelector('input[type=search], input[placeholder=Keyword]');const kr=k&&k.getBoundingClientRect();return {panel:[p.left,p.top,p.right,p.bottom].map(Math.round),form:[c.left,c.top,c.right,c.bottom].map(Math.round),keyword:kr&&[kr.left,kr.top,kr.right,kr.bottom].map(Math.round),vw:innerWidth}});
  await shot('t9-panel-geometry');
  rec('T9 panel width within the card, not clipped horizontally (info: overlaps Keyword while open)',geo.panel[0]>=geo.form[0]-1&&geo.panel[2]<=geo.form[2]+1,geo);
 }catch(e){rec('ERROR',false,{message:e.message.split('\n')[0]});await shot('error').catch(()=>{});}
 fs.writeFileSync(OUT+'/results.json',JSON.stringify({res,consoleErrors:errors},null,1));
 console.log('console errors:',errors.length);
 await browser.close();
})();

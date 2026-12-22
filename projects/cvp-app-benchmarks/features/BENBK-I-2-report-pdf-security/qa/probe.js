const { open, dash, settle } = require('./lib');
(async()=>{ const {browser,page}=await open(); await dash(page);
await page.selectOption('#b4-ReportDropdown',{label:'QA-BENBK-I-2-B'}); await settle(page,1500);
await page.click('#b4-ViewReport'); await settle(page,2500);
const h = await page.evaluate(()=>[...document.querySelectorAll('[data-popup-backdrop] ~ *, .popup-dialog *')].filter(e=>/button|a/i.test(e.tagName)||e.getAttribute('role')==='button').map(e=>e.tagName+'#'+e.id+'.'+e.className+' '+(e.innerText||'').slice(0,30)+' '+(e.getAttribute('aria-label')||'')));
console.log(h.slice(0,30).join('\n')); await browser.close();})();

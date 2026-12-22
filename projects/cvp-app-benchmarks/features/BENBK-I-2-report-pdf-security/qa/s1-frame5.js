const { open, dash, settle, fs } = require('./lib');
(async()=>{ const {browser,page}=await open(); await dash(page);
 await page.selectOption('#b4-ReportDropdown',{label:'QA-BENBK-I-2-A'}); await settle(page,1500);
 await page.click('#b4-ViewReport'); await settle(page,2500);
 const dlP=page.waitForEvent('download',{timeout:90000}).catch(()=>null); await page.click('#b4-Download2'); await dlP;
 const n0=await page.locator('iframe[aria-hidden=true]').count(); await page.waitForTimeout(320000);
 const n1=await page.locator('iframe[aria-hidden=true]').count();
 fs.writeFileSync(__dirname+'/../evidence/after-S1-iframe-cleanup.txt',`iframes right after download=${n0}; after 320 s=${n1}`); await browser.close();})();

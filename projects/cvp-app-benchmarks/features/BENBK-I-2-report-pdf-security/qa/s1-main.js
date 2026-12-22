// S1 after-checks (v242), one session. TC-00/07/08/09 via Dashboard Download; repeated clicks; popup; owner direct URLs incl. not-mine/unknown.
const { open, dash, settle, BASE, VIS, fs } = require('./lib');
const { execSync } = require('child_process');
const EV = __dirname + '/../evidence';
const pdftxt = p => { try { return execSync(`pdftotext -layout "${p}" -`, {encoding:'utf8'}); } catch(e){ return 'PDFTEXT-ERR '+e.message.slice(0,80);} };
(async () => {
  const { browser, ctx, page } = await open();
  await dash(page);
  const out = [];
  const log = s => { console.log(s); out.push(s); fs.writeFileSync(EV + '/after-S1-main-log.txt', out.join('\n')); };
  // marker check: popup has no switch
  await page.click('#b4-CreateReport'); await settle(page, 600);
  log('TC-11 switch count=' + await page.locator('#b4-Switch1').count() + ' | helper text count=' + await page.locator('text=/Other users will be able/').count() + ' | Publlic count=' + await page.locator('text=/Publlic/').count());
  await page.screenshot({ path: VIS + '/after-TC11-new-report-popup.png' });
  await page.click('#b4-ReportPopup >> text=Cancel').catch(()=>{}); await settle(page, 600);
  for (const [name, tag] of [['QA-BENBK-I-2-A','A'],['QA-BENBK-I-2-B','B'],['QA-BENBK-I-2-C','C'],['QA-BENBK-I-2-A','A2']]) {
    page.errors.length = 0;
    await page.selectOption('#b4-ReportDropdown', { label: name }); await settle(page, 1500);
    await page.click('#b4-ViewReport'); await settle(page, 2500);
    const urlBefore = page.url(); const t0 = Date.now();
    const dlP = page.waitForEvent('download', { timeout: 90000 }).catch(() => null);
    await page.click('text=Download Report');
    const dl = await dlP;
    let r = `TC-00/07 ${tag} (${name}): `;
    if (dl) { const p = `${EV}/after-S1-download-${tag}.pdf`; await dl.saveAs(p); const t = pdftxt(p); fs.writeFileSync(p.replace('.pdf','.txt'), t);
      r += `file "${dl.suggestedFilename()}" ${fs.statSync(p).size}B ${Date.now()-t0}ms | hasName=${t.includes(name)} | loginPage=${/Username/.test(t)} | notAvail=${/not available/i.test(t)} | textLen=${t.length}`;
    } else r += 'NO DOWNLOAD in 90s';
    await page.waitForTimeout(1500);
    r += ` | urlSame=${page.url()===urlBefore} (${page.url().replace(/^https:\/\/[^/]+/,'')}) | dropdown=${await page.locator('#b4-ReportDropdown option:checked').textContent()} | iframes=${await page.locator('iframe[aria-hidden=true]').count()} | popups=${ctx.pages().length-1} | consoleErr=${JSON.stringify(page.errors)}`;
    await page.screenshot({ path: `${VIS}/after-S1-download-${tag}-dashboard.png` });
    log(r);
    // close view popup if open
    if (tag==='A2') { /* repeated clicks */ const dls=[]; page.on('download',d=>dls.push(d.suggestedFilename())); const f0=await page.locator('iframe[aria-hidden=true]').count(); for(let i=0;i<3;i++){ await page.click('#b4-Download2'); await page.waitForTimeout(300);} await page.waitForTimeout(40000); log('REPEAT 3 clicks: downloads='+dls.length+' ('+dls.join(',')+') iframesBefore='+f0+' iframesAfter='+await page.locator('iframe[aria-hidden=true]').count()+' url='+page.url().replace(/^https:\/\/[^/]+/,'')); }
    await page.locator('button:has-text("Cancel")').last().click().catch(()=>{}); await settle(page, 500);
  }
  await browser.close();
})();

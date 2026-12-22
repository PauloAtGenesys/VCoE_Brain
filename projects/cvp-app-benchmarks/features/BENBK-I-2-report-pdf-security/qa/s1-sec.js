// Security + negative checks (v242). Owner session: capture screenservices + PDF requests, owner direct URLs (own, not-mine, unknown). Anonymous: replay without cookies.
const { open, BASE, VIS, fs } = require('./lib');
const { request } = require('../../../../../tools/browser/node_modules/playwright');
const { execSync } = require('child_process');
const EV = __dirname + '/../evidence';
const pdftxt = p => { try { return execSync(`pdftotext -layout "${p}" -`, {encoding:'utf8'}); } catch(e){ return 'ERR'; } };
const out=[]; const log=s=>{console.log(s); out.push(s); fs.writeFileSync(EV+'/after-S1-sec-log.txt', out.join('\n'));};
(async () => {
  const { browser, page } = await open();
  const caps = [];
  page.on('request', r => { const u=r.url(); if (/screenservices|UltimatePDF/.test(u) && r.method()!=='GET' || /UltimatePDF/.test(u)) caps.push({ method:r.method(), url:u, post:r.postData(), headers:r.headers() }); });
  for (const [id, tag] of [[9,'own-A'],[3,'notmine-3'],[1,'notmine-public-1'],[999999,'unknown']]) {
    const dlP = page.waitForEvent('download', { timeout: 60000 }).catch(()=>null);
    page.goto(BASE + '/ReportAsset?BenchmarkTemplateId=' + id, { waitUntil: 'load' }).catch(()=>{});
    const dl = await dlP; let r = `owner direct id ${id} (${tag}): `;
    if (dl) { const p = `${EV}/after-S1-${tag}.pdf`; await dl.saveAs(p); const t = pdftxt(p); fs.writeFileSync(p.replace('.pdf','.txt'), t);
      r += `PDF ${fs.statSync(p).size}B textLen=${t.length} | notAvailableMsg=${/This report is not available/.test(t)} | benchmarkValues=${/\d+\.\d\d%/.test(t)} | text="${t.replace(/\s+/g,' ').trim().slice(0,200)}"`;
    } else { await page.waitForTimeout(3000); r += 'NO DOWNLOAD; url=' + page.url() + ' body=' + (await page.locator('body').innerText().catch(()=>'')).slice(0,200); }
    log(r);
  }
  fs.writeFileSync(EV+'/private/captured-requests.json', JSON.stringify(caps,null,1));
  log('captured requests: '+caps.map(c=>c.method+' '+c.url.replace(/^https:\/\/[^/]+/,'').slice(0,120)).join(' || '));
  await browser.close();
})();

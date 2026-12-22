// K1b check (read only): owner opens ReportAsset?BenchmarkTemplateId=<id> in the same tab; capture download, final page, UltimatePDF requests.
const { open, dash, settle, BASE, VIS, fs } = require('./lib');
const EV = __dirname + '/../evidence';
(async () => {
  const { browser, ctx, page } = await open();
  await dash(page);
  const summary = [];
  for (const [id, tag] of [[9,'A'],[10,'B'],[11,'C']]) {
    const reqs = []; let dlCount = 0;
    const onReq = async r => { if (/UltimatePDF|ReportAsset/i.test(r.url())) { const h = await r.allHeaders().catch(()=>({})); reqs.push(`${r.method()} ${r.resourceType()} ${r.url().replace(/^https:\/\/[^/]+/,'').slice(0,160)} | cookie header: ${h.cookie ? 'YES ('+h.cookie.split(';').map(c=>c.trim().split('=')[0]).join(',')+')' : 'NO'}`); } };
    const onResp = r => { if (/UltimatePDF|ReportAsset/i.test(r.url())) reqs.push(`  -> ${r.status()} ${r.headers()['content-type']||''} ${r.url().replace(/^https:\/\/[^/]+/,'').slice(0,100)}`); };
    page.on('request', onReq); page.on('response', onResp);
    page.errors.length = 0;
    const t0 = Date.now();
    const dlP = page.waitForEvent('download', { timeout: 90000 }).catch(() => null);
    const nav = page.goto(BASE + '/ReportAsset?BenchmarkTemplateId=' + id, { waitUntil: 'load' }).catch(e => 'nav: ' + e.message.slice(0,120));
    const dl = await dlP; const navRes = await nav;
    let info = `id ${id} (${tag}): navResult=${navRes && navRes.status ? navRes.status() : navRes}`;
    if (dl) {
      const p = `${EV}/after-K1b-${tag}.pdf`; await dl.saveAs(p);
      info += ` | download "${dl.suggestedFilename()}" ${fs.statSync(p).size}B in ${Date.now()-t0}ms`;
    } else info += ' | NO DOWNLOAD';
    await page.waitForTimeout(4000);
    const url1 = page.url(); const title = await page.title().catch(()=>'?');
    const body = (await page.locator('body').innerText().catch(()=>'')).slice(0,300);
    await page.screenshot({ path: `${VIS}/after-K1b-${tag}-page.png` }).catch(()=>{});
    info += `\n  page after: ${url1} | title="${title}" | body="${body.replace(/\n/g,' / ')}" | console errors ${JSON.stringify(page.errors)}`;
    // back to dashboard?
    let back = 'goBack: ';
    const prev = await page.goBack({ waitUntil: 'load', timeout: 20000 }).catch(e => null);
    await page.waitForTimeout(2500);
    back += page.url();
    info += `\n  ${back}`;
    page.off('request', onReq); page.off('response', onResp);
    fs.writeFileSync(`${EV}/after-K1b-${tag}-network.txt`, reqs.join('\n'));
    info += `\n  net: ${reqs.length} lines (see evidence/after-K1b-${tag}-network.txt)`;
    console.log(info); summary.push(info);
    await page.goto(BASE + '/Dashboard', { waitUntil: 'networkidle' }).catch(()=>{});
  }
  fs.writeFileSync(`${EV}/after-K1b-summary.txt`, summary.join('\n'));
  await browser.close();
})();

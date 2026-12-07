#!/usr/bin/env node
/*
 * Before/after visual verification of a web change (used by the /os-visual-check skill).
 *
 *   node visual-check.js <scenario.json> --phase before|after   capture every shot of the scenario
 *   node visual-check.js <scenario.json> --wait-deploy [--max 900]
 *                                                               poll deployCheck until the new build is live
 *   node visual-check.js <scenario.json> --report               build report.html + report.md (side by side)
 *
 * scenario.json:
 * {
 *   "name": "ibd-question-boxplot",
 *   "url": "https://host/App/Screen?Id=1",
 *   "outDir": "./os-work/<slug>/visual",            (relative to the scenario file; default ./visual)
 *   "viewport": { "width": 1440, "height": 900 },
 *   "shots": [
 *     { "id": "landing", "title": "Landing", "full": true },
 *     { "id": "scope-cx", "title": "Scope with answers", "clicks": ["Execution", "Form Inspection", "Customer and Employee Experience"],
 *       "full": true, "selector": ".list-item", "expectText": ["No responses yet"] }
 *   ],
 *   "deployCheck": { "url": "https://host/App/scripts/App.Flow.Block.mvc.js", "contains": "marker only in the new code" }
 * }
 * Each shot opens the URL fresh (same cached session), runs its clicks in order, then takes a
 * page screenshot (+ optional element screenshots for "selector"). Console errors are recorded per shot.
 */
const fs = require('fs');
const path = require('path');
const { openAuthenticated, clickText, settle } = require('./shot.js');

const args = process.argv.slice(2);
const scenarioPath = path.resolve(args[0] || '');
if (!args[0] || !fs.existsSync(scenarioPath)) { console.error('Usage: visual-check.js <scenario.json> --phase before|after | --wait-deploy | --report'); process.exit(2); }
const sc = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
const outDir = path.resolve(path.dirname(scenarioPath), sc.outDir || 'visual');
fs.mkdirSync(outDir, { recursive: true });
const opt = k => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : undefined; };

async function capture(phase) {
  const results = [];
  for (const s of sc.shots) {
    const name = `${phase}-${s.id}`;
    const { browser, page, errors } = await openAuthenticated(s.url || sc.url, { ...(sc.viewport || {}), out: outDir, name });
    const r = { id: s.id, title: s.title || s.id, file: `${name}.png`, elements: [], errors, missingText: [], foundText: [] };
    try {
      for (const t of s.clicks || []) await clickText(page, t);
      if (s.waitText) await page.getByText(s.waitText).first().waitFor({ timeout: 20000 }).catch(() => {});
      await settle(page);
      await page.screenshot({ path: path.join(outDir, r.file), fullPage: !!s.full });
      if (s.selector) {
        const els = await page.locator(s.selector).all();
        for (let i = 0; i < els.length; i++) {
          const f = `${name}-el${i + 1}.png`;
          await els[i].scrollIntoViewIfNeeded().catch(() => {});
          if (await els[i].screenshot({ path: path.join(outDir, f) }).then(() => true).catch(() => false)) r.elements.push(f);
        }
      }
      const body = await page.innerText('body');
      for (const t of s.expectText || []) (body.includes(t) ? r.foundText : r.missingText).push(t);
      if (s.count) r.counts = Object.fromEntries(await Promise.all(Object.entries(s.count).map(async ([k, sel]) => [k, await page.locator(sel).count()])));
    } catch (e) { r.failure = e.message.split('\n')[0]; }
    await browser.close();
    results.push(r);
    console.log(`[${phase}] ${s.id}: ${r.failure ? 'FAILED ' + r.failure : 'ok'} | console errors: ${errors.length}` +
      (r.missingText.length ? ` | MISSING text: ${r.missingText.join(', ')}` : '') + (r.counts ? ` | counts: ${JSON.stringify(r.counts)}` : ''));
  }
  fs.writeFileSync(path.join(outDir, `${phase}-results.json`), JSON.stringify({ phase, at: new Date().toISOString(), results }, null, 2));
}

async function waitDeploy() {
  const dc = sc.deployCheck; if (!dc) { console.error('No deployCheck in scenario'); process.exit(2); }
  const max = +(opt('--max') || 900), t0 = Date.now();
  while ((Date.now() - t0) / 1000 < max) {
    const txt = await fetch(`${dc.url}${dc.url.includes('?') ? '&' : '?'}_=${Date.now()}`).then(r => r.text()).catch(() => '');
    if (txt.includes(dc.contains)) { console.log(`[deploy] live after ${Math.round((Date.now() - t0) / 1000)}s`); return; }
    await new Promise(r => setTimeout(r, 10000));
  }
  console.error(`[deploy] TIMEOUT after ${max}s: "${dc.contains}" not found in ${dc.url}`); process.exit(1);
}

function report() {
  const load = p => { const f = path.join(outDir, `${p}-results.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { results: [] }; };
  const b = load('before'), a = load('after');
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const errList = r => !r ? '<em>not captured</em>' : r.failure ? `<b class="bad">FAILED: ${esc(r.failure)}</b>` :
    r.errors.length ? `<ul class="bad">${r.errors.map(e => `<li>${esc(e.slice(0, 200))}</li>`).join('')}</ul>` : '<span class="ok">No console errors</span>';
  const md = [`# Visual check: ${sc.name}`, '', `URL: ${sc.url}`, `Before: ${b.at || '-'} · After: ${a.at || '-'}`, '',
    '| Shot | Console errors before | Console errors after | Expected text after |', '|---|---|---|---|'];
  let html = `<!doctype html><meta charset="utf-8"><title>Visual check: ${esc(sc.name)}</title><style>
  body{font:14px system-ui;margin:24px;color:#222} h2{margin-top:40px} .pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  img{width:100%;border:1px solid #ccc} .bad{color:#b00020} .ok{color:#0a7d32} figcaption{font-weight:600;margin:6px 0}
  .els img{width:auto;max-width:100%;display:block;margin:6px 0}</style>
  <h1>Visual check: ${esc(sc.name)}</h1><p>${esc(sc.url)}<br>Before: ${esc(b.at || '-')} · After: ${esc(a.at || '-')}</p>`;
  for (const s of sc.shots) {
    const rb = b.results.find(r => r.id === s.id), ra = a.results.find(r => r.id === s.id);
    const exp = ra ? [...ra.foundText.map(t => `✅ ${t}`), ...ra.missingText.map(t => `❌ ${t}`)].join(', ') || '-' : '-';
    md.push(`| ${s.title || s.id} | ${rb ? (rb.failure ? 'FAILED' : rb.errors.length) : '-'} | ${ra ? (ra.failure ? 'FAILED' : ra.errors.length) : '-'} | ${exp} |`);
    html += `<h2>${esc(s.title || s.id)}</h2><div class="pair">` + [['Before', rb], ['After', ra]].map(([lbl, r]) =>
      `<figure><figcaption>${lbl}</figcaption>${r && !r.failure ? `<img src="${r.file}">` : ''}${errList(r)}
       ${r && r.elements.length ? `<div class="els">${r.elements.map(f => `<img src="${f}">`).join('')}</div>` : ''}</figure>`).join('') + '</div>';
  }
  fs.writeFileSync(path.join(outDir, 'report.html'), html);
  fs.writeFileSync(path.join(outDir, 'report.md'), md.join('\n') + '\n');
  console.log(`[report] ${path.join(outDir, 'report.html')}\n[report] ${path.join(outDir, 'report.md')}`);
}

(async () => {
  if (opt('--phase')) await capture(opt('--phase'));
  else if (opt('--wait-deploy')) await waitDeploy();
  else if (opt('--report')) report();
  else { console.error('Specify --phase before|after, --wait-deploy or --report'); process.exit(2); }
})().catch(e => { console.error('[error]', e.message); process.exit(1); });

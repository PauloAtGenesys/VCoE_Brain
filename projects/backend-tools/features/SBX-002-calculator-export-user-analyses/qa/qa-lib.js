// QA helpers for SBX-001 (CalculatorExport date filter). Uses the repo's tools/browser (Playwright, cached session).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const TB = path.resolve(__dirname, '../../../../../tools/browser');
const { openAuthenticated, settle } = require(path.join(TB, 'shot.js'));
const OUT = path.resolve(__dirname, process.env.QA_OUT || '../evidence/qa');
fs.mkdirSync(OUT, { recursive: true });
const URL_ = 'https://gcsi-dev.outsystemsenterprise.com/CalculatorExport/CalculatorExport';

async function open(opts = {}) {
  const o = await openAuthenticated(URL_, { out: OUT, name: 'open', ...opts });
  o.reqs = []; o.posts = [];
  o.page.on('request', r => { if (/screenservices/.test(r.url())) { const u = r.url().split('/screenservices/')[1] || r.url(); o.reqs.push(u); o.posts.push({ u, body: r.postData() }); } });
  await o.page.reload({ waitUntil: 'domcontentloaded' });
  await settle(o.page);
  return o;
}
const count = (o, re) => o.reqs.filter(u => re.test(u)).length;
async function setDate(o, id, val) {
  const p = o.page, loc = p.locator('#' + id);
  await loc.fill(val);
  await loc.dispatchEvent('change');
  await settle(p);
}
async function setSwitch(o, id, on) {
  const p = o.page, loc = p.locator('#' + id);
  if ((await loc.isChecked()) !== on) { await loc.evaluate(e => e.click()); await settle(p); }
}
async function pageRows(p) {
  return p.evaluate(() => [...document.querySelectorAll('.list-item, tbody tr, .table-row, [data-list] > *')].length);
}
// Reads the visible table (current page): rows [{id,name,used}], and the "x to y of N items" text
async function readPage(p) {
  return p.evaluate(() => {
    const txt = document.body.innerText;
    const trs = [...document.querySelectorAll('table tbody tr, .table-records .table-row, [role=row]')];
    const rows = trs.map(tr => [...tr.querySelectorAll('td, [role=cell], [role=gridcell]')].map(c => c.innerText.trim())).filter(r => r.length >= 3);
    const m = txt.match(/(\d+) to (\d+) of (\d+) items/);
    return { rows: rows.map(r => ({ id: r[0], name: r[1], used: +r[2] })), range: m ? m[0] : null, total: m ? +m[3] : null, text: txt };
  });
}
async function readAll(o) {
  const p = o.page; let all = [], first = await readPage(p), cur = first, guard = 0;
  all = all.concat(cur.rows);
  while (guard++ < 20) {
    const next = p.locator('button[aria-label="go to next page"]');
    if (!(await next.count()) || (await next.first().isDisabled())) break;
    const prevRange = cur.range; await next.first().click(); await settle(p); for (let w = 0; w < 20; w++) { const c2 = await readPage(p); if (c2.range !== prevRange && c2.rows.length) { await p.waitForTimeout(400); break; } await p.waitForTimeout(500); } await p.waitForTimeout(2000); /* SBX-002: SF+active pages take about 1.5 s; wait for the data, not only the label */ cur = await readPage(p); all = all.concat(cur.rows);
  }
  const back = p.locator('button[aria-label="go to page 1"]'); if (await back.count()) { await back.first().click(); await settle(p); }
  return { rows: all, total: first.total, range: first.range, text: first.text, sum: all.reduce((a, r) => a + r.used, 0), n: all.length };
}
async function shot(o, name, full = true) { const f = path.join(OUT, name + '.png'); await o.page.screenshot({ path: f, fullPage: full }); return 'evidence/qa/' + name + '.png'; }
function log(id, status, detail, evidence) {
  const rec = { at: new Date().toISOString(), id, status, detail, evidence: evidence || '' };
  fs.appendFileSync(path.join(OUT, 'results.jsonl'), JSON.stringify(rec) + '\n');
  console.log(`[${status}] ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`);
}
function eq(id, cond, detail, evidence) { log(id, cond ? 'PASS' : 'FAIL', detail, evidence); return cond; }
function xlsx(file) { return JSON.parse(execFileSync('python', ['-I', path.join(__dirname, 'xlsxread.py'), file], { maxBuffer: 1 << 26 }).toString()); }
async function clickExport(o, name, shotName) {
  const p = o.page; const before = count(o, /GetCalculatorData/i);
  const dl = p.waitForEvent('download', { timeout: 15000 }).catch(() => null);
  await p.getByRole('button', { name: 'Export', exact: true }).click();
  const d = await dl; await p.waitForTimeout(600);
  if (shotName) await shot(o, shotName, false);
  await settle(p);
  let file = null;
  if (d) { file = path.join(OUT, name + '.xlsx'); await d.saveAs(file); }
  const toasts = await p.evaluate(() => [...document.querySelectorAll('.feedback-message')].map(e => e.innerText.trim()));
  return { downloaded: !!d, file, toasts, calls: count(o, /GetCalculatorData/i) - before };
}
const toastText = p => p.evaluate(() => [...document.querySelectorAll('.feedback-message')].map(e => e.innerText.trim()));
module.exports = { open, count, setDate, setSwitch, readAll, readPage, shot, log, eq, xlsx, clickExport, toastText, settle, OUT, URL_, TB };

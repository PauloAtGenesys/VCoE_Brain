#!/usr/bin/env node
/*
 * Run a read-only SQL statement in the "SQL Sandbox" app and save the result.
 *
 * Usage: node sqlrun.js <moduleId> <file.sql> --out <dir> --name <prefix> [--host gcsi-dev.outsystemsenterprise.com]
 *
 * Writes <prefix>.png (screenshot), <prefix>.csv and <prefix>.json (result grid), and prints
 * the row count plus any error text. Refuses statements that are not SELECT/WITH.
 * The session is reused from .auth/<host>.json (log in once with shot.js).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const HOME = path.join(require('os').homedir(), '.claude', 'tools', 'browser');

const argv = process.argv.slice(2);
const opt = { host: 'gcsi-dev.outsystemsenterprise.com' };
const pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--out') opt.out = argv[++i];
  else if (argv[i] === '--name') opt.name = argv[++i];
  else if (argv[i] === '--host') opt.host = argv[++i];
  else pos.push(argv[i]);
}
const [moduleId, sqlFile] = pos;
if (!moduleId || !sqlFile || !opt.out || !opt.name) {
  console.error('Usage: sqlrun.js <moduleId> <file.sql> --out <dir> --name <prefix>');
  process.exit(2);
}
const sql = fs.readFileSync(sqlFile, 'utf8');
const firstWord = sql.replace(/--.*$/gm, '').trim().split(/\s+/)[0].toUpperCase();
if (!['SELECT', 'WITH'].includes(firstWord)) {
  console.error('Refusing: only SELECT / WITH statements are allowed.');
  process.exit(3);
}

(async () => {
  fs.mkdirSync(opt.out, { recursive: true });
  const state = path.join(HOME, '.auth', `${opt.host}.json`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, storageState: fs.existsSync(state) ? state : undefined });
  const page = await ctx.newPage();
  await page.goto(`https://${opt.host}/SQL/Execute.aspx?ModuleId=${moduleId}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  if (await page.locator('input[type=password]').count()) {
    console.error('Not logged in: run shot.js once on this host to create the session.');
    process.exit(4);
  }
  await page.waitForSelector('.CodeMirror', { timeout: 30000 });
  await page.evaluate(s => document.querySelector('.CodeMirror').CodeMirror.setValue(s), sql);
  await page.evaluate(() => { const cm = document.querySelector(".CodeMirror").CodeMirror; if (cm.save) cm.save(); });
  await page.locator('[id$="_wtExecuteLink"]').first().click();
  await page.waitForLoadState('networkidle', { timeout: 120000 }).catch(() => {});
  await page.waitForFunction(() => [...document.querySelectorAll("table")].some(t => t.querySelector("th")) || document.querySelector(".Feedback_Message_Error, .feedback-message-error"), null, { timeout: 180000 }).catch(() => console.log("[warn] no result grid after 180s"));
  await page.waitForTimeout(1500);

  const res = await page.evaluate(() => {
    const err = [...document.querySelectorAll('.Feedback_Message_Error, .feedback-message-error, .ValidationMessage')]
      .map(e => e.innerText.trim()).filter(Boolean);
    const tables = [...document.querySelectorAll('table')].filter(t => t.querySelector('th'));
    const t = tables.sort((a, b) => b.rows.length - a.rows.length)[0];
    if (!t) return { err, header: [], rows: [] };
    const header = [...t.querySelectorAll('thead th, tr:first-child th')].map(th => th.innerText.trim());
    const rows = [...t.querySelectorAll('tbody tr')].map(r => [...r.cells].map(c => c.innerText.trim()))
      .filter(r => r.length && !(r.length === 1 && /No items/i.test(r[0])));
    return { err, header, rows };
  });
  await page.screenshot({ path: path.join(opt.out, `${opt.name}.png`), fullPage: true });
  const csv = [res.header, ...res.rows].map(r => r.map(v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v).join(',')).join('\n');
  fs.writeFileSync(path.join(opt.out, `${opt.name}.csv`), csv + '\n');
  fs.writeFileSync(path.join(opt.out, `${opt.name}.json`), JSON.stringify(res, null, 2));
  console.log(`[rows] ${res.rows.length}  [columns] ${res.header.join(' | ')}`);
  if (res.err.length) console.log('[error] ' + res.err.join(' / '));
  await browser.close();
})().catch(e => { console.error('[error]', e.message); process.exit(1); });

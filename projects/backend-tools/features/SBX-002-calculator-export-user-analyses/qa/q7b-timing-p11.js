// TIMING extra: table text with period 2024-01-01..2025-08-31, Salesforce + active on (the slowest state seen on the v27 screen, about 1.5 s) and switches off; old vs new text in the SQL Sandbox.
const fs = require('fs'), path = require('path');
const { chromium } = require(path.join(require('os').homedir(), '.claude', 'tools', 'browser', 'node_modules', 'playwright'));
const state = path.join(require('os').homedir(), '.claude', 'tools', 'browser', '.auth', 'gcsi-dev.outsystemsenterprise.com.json');
const S = path.resolve(__dirname, 'sql'); const out = path.resolve(__dirname, '../evidence/qa/timing-sql.jsonl'); const N = +process.argv[2] || 5;
const cases = { 'p11 period, SF+active': ['timing-p11-sf-act-old.sql', 'timing-p11-sf-act-new.sql'], 'p11 period, switches off': ['timing-p11-off-old.sql', 'timing-p11-off-new.sql'] };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, storageState: state });
  async function run(file) { const sql = fs.readFileSync(path.join(S, file), 'utf8'); const p = await ctx.newPage();
    await p.goto('https://gcsi-dev.outsystemsenterprise.com/SQL/Execute.aspx?ModuleId=568', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForSelector('.CodeMirror', { timeout: 30000 });
    await p.evaluate(s => { const cm = document.querySelector('.CodeMirror').CodeMirror; cm.setValue(s); if (cm.save) cm.save(); }, sql);
    const t0 = Date.now(); await p.locator('[id$="_wtExecuteLink"]').first().click();
    await p.waitForFunction(() => [...document.querySelectorAll('table')].some(t => t.querySelector('th')) || document.querySelector('.Feedback_Message_Error, .feedback-message-error'), null, { timeout: 180000 });
    const ms = Date.now() - t0; const rows = await p.evaluate(() => { const t = [...document.querySelectorAll('table')].filter(t => t.querySelector('th'))[0]; return t ? t.querySelectorAll('tbody tr').length : -1; });
    const err = await p.evaluate(() => [...document.querySelectorAll('.Feedback_Message_Error, .feedback-message-error')].map(e => e.innerText.trim()).join('|')); await p.close(); return { ms, rows, err }; }
  for (const [name, [o, n]] of Object.entries(cases)) for (let i = 0; i < N; i++) for (const [v, f] of [['old', o], ['new', n]]) { const r = await run(f); fs.appendFileSync(out, JSON.stringify({ at: new Date().toISOString(), case: name, version: v, run: i + 1, ms: r.ms, rows: r.rows, err: r.err }) + '\n'); console.log(name, v, i + 1, r.ms, r.rows, r.err); }
  await b.close();
})();

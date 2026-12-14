// TIMING (before/after) in the SQL Sandbox: SELECT only. Alternates OLD (v25/v26 text) and NEW (v27 text) runs of the same wrapped statement,
// N runs each, measures click on Execute -> result grid visible (fresh page per run). Usage: node q7-timing-sql.js <N>
// Cases: f1 (table text, default sort, no filters), f4 (table, Salesforce + active), t2 (Excel text, no period)
const fs = require('fs'), path = require('path');
const { chromium } = require(path.join(require('os').homedir(), '.claude', 'tools', 'browser', 'node_modules', 'playwright'));
const HOME = path.join(require('os').homedir(), '.claude', 'tools', 'browser');
const state = path.join(HOME, '.auth', 'gcsi-dev.outsystemsenterprise.com.json');
const F = path.resolve(__dirname, '../evidence');
const cases = { // old text from sql-final/sql (does not use ExerciseSession), new text from sql-real (real {ExerciseSession})
  'f1 table default': [path.join(F, 'sql-final/sql/f1-default-old.sql'), path.join(F, 'sql-real/f1-default-new.sql')],
  'f4 table SF+active': [path.join(F, 'sql-final/sql/f4-sf-active-old.sql'), path.join(F, 'sql-real/f4-sf-active-new.sql')],
  't2 excel text': [path.join(F, 'sql-final/sql/t2-s1-old.sql'), path.join(F, 'sql-real/t2-s1-new.sql')],
};
const N = +process.argv[2] || 5; const out = path.join(F, 'qa', 'timing-sql.jsonl');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, storageState: state });
  async function run(file) {
    const sql = fs.readFileSync(file, 'utf8'); const p = await ctx.newPage();
    await p.goto('https://gcsi-dev.outsystemsenterprise.com/SQL/Execute.aspx?ModuleId=568', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await p.waitForSelector('.CodeMirror', { timeout: 30000 });
    await p.evaluate(s => { const cm = document.querySelector('.CodeMirror').CodeMirror; cm.setValue(s); if (cm.save) cm.save(); }, sql);
    const t0 = Date.now(); await p.locator('[id$="_wtExecuteLink"]').first().click();
    await p.waitForFunction(() => [...document.querySelectorAll('table')].some(t => t.querySelector('th')) || document.querySelector('.Feedback_Message_Error, .feedback-message-error'), null, { timeout: 180000 });
    const ms = Date.now() - t0; const err = await p.evaluate(() => [...document.querySelectorAll('.Feedback_Message_Error, .feedback-message-error')].map(e => e.innerText.trim()).join('|'));
    await p.close(); return { ms, err };
  }
  for (const [name, [oldF, newF]] of Object.entries(cases)) {
    for (let i = 0; i < N; i++) for (const [v, f] of [['old', oldF], ['new', newF]]) {
      const r = await run(f); fs.appendFileSync(out, JSON.stringify({ at: new Date().toISOString(), case: name, version: v, run: i + 1, ms: r.ms, err: r.err }) + '\n'); console.log(name, v, i + 1, r.ms, r.err);
    }
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

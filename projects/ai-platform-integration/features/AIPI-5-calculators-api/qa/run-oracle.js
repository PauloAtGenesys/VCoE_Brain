// Runs the ordered oracle queries (ora-1..ora-5) through the SQL Sandbox, paging with OFFSET/FETCH because the
// Sandbox grid truncates at 100 rows. Merges the pages into evidence/private/oracle/<name>.all.json ({header, rows}).
// Usage: node qa/run-oracle.js [moduleId=555] [name ...]   (default: all five). Read only (SELECT only).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'), repo = path.resolve(root, '..', '..', '..', '..');
const sqlrun = path.join(repo, 'tools', 'browser', 'sqlrun.js');
const outDir = path.join(root, 'evidence', 'private', process.env.ORA_DIR || 'oracle'); fs.mkdirSync(outDir, { recursive: true });
const [mod, ...names] = process.argv.slice(2).length ? process.argv.slice(2) : ['555'];
const all = ['ora-1-calculators', 'ora-2-capabilities', 'ora-3-kpis', 'ora-4-transformations', 'ora-5-benchmarks'];
const t0 = Date.now() - 1000; const todo = names.length ? names : all, PAGE = 90;
for (const n of todo) {
  const base = fs.readFileSync(path.join(__dirname, 'oracle', n + '.sql'), 'utf8').trim().replace(/;\s*$/, '');
  let rows = [], header = [];
  for (let off = 0; ; off += PAGE) {
    const f = path.join(outDir, `${n}.page.sql`);
    fs.writeFileSync(f, `${base}\nOFFSET ${off} ROWS FETCH NEXT ${PAGE} ROWS ONLY;\n`);
    const r = cp.spawnSync('node', [sqlrun, mod, f, '--out', outDir, '--name', `${n}.page`], { encoding: 'utf8' });
    if (/Not logged in/i.test(r.stdout + r.stderr)) { console.error(n, 'SQL Sandbox session expired: run shot.js with --relogin, then repeat'); process.exit(3); }
    if (/\[error\]/.test(r.stdout + r.stderr)) { console.error(n, r.stdout, r.stderr); process.exit(1); }
    const pj = path.join(outDir, `${n}.page.json`); if (fs.statSync(pj).mtimeMs < t0) { console.error(n, 'stale page file (not rewritten by this run): session or query problem'); process.exit(3); }
    const j = JSON.parse(fs.readFileSync(path.join(outDir, `${n}.page.json`), 'utf8'));
    header = j.header; const data = j.rows.filter(x => x.length === header.length);
    rows = rows.concat(data);
    if (data.length < PAGE) break;
  }
  if (!rows.length && !process.env.ORA_ALLOW_EMPTY) { console.error(n, '0 rows: unexpected (set ORA_ALLOW_EMPTY=1 if intended)'); process.exit(3); }
  fs.writeFileSync(path.join(outDir, `${n}.all.json`), JSON.stringify({ header, rows }));
  console.log(`${n}: ${rows.length} rows`);
}

// Median / min / max of the timing runs. Usage: node timing-report.js
const fs = require('fs'), path = require('path'); const E = path.resolve(__dirname, '../evidence/qa');
const med = a => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const rd = f => fs.existsSync(path.join(E, f)) ? fs.readFileSync(path.join(E, f), 'utf8').trim().split('\n').map(JSON.parse) : [];
const g = (rows, key) => { const m = {}; for (const r of rows) (m[key(r)] = m[key(r)] || []).push(r); return m; };
console.log('--- SQL Sandbox (click Execute -> grid), ms');
for (const [k, v] of Object.entries(g(rd('timing-sql.jsonl'), r => r.case + ' | ' + r.version))) { const x = v.map(r => r.ms); console.log(k.padEnd(32), 'n=' + x.length, 'median', med(x), 'min', Math.min(...x), 'max', Math.max(...x), v.some(r => r.err) ? 'ERR ' + v.find(r => r.err).err : ''); }
console.log('--- v27 screen');
for (const [k, v] of Object.entries(g(rd('timing-ui.jsonl').filter(r => r.kind === 'table'), r => `table sf=${r.sf} active=${r.active}`))) { const x = v.map(r => r.serverMs).filter(n => n != null); console.log(k.padEnd(32), 'n=' + x.length, 'server median', med(x), 'min', Math.min(...x), 'max', Math.max(...x), '| ui median', med(v.map(r => r.uiMs))); }
const ex = rd('timing-ui.jsonl').filter(r => r.kind === 'excel').map(r => r.clickToDownloadMs); if (ex.length) console.log('excel click->download'.padEnd(32), 'n=' + ex.length, 'median', med(ex), 'min', Math.min(...ex), 'max', Math.max(...ex));

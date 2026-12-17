// Cold (cache miss) timing: one GET every 5 min 10 s (the 5-minute cache has expired each time). Appends to evidence/private/s4/cold.txt. Run alone.
const L = require('./lib'); const fs = require('fs'), path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const f = path.join(L.root, 'evidence/private/s4/cold.txt'); for (let i = 0; i < (+process.argv[2] || 5); i++) { await sleep(310000); const r = await L.call(L.URL_CALC); fs.appendFileSync(f, `${new Date().toISOString()} ${r.status} ${r.ms} ms ${r.bytes} B\n`); } })();

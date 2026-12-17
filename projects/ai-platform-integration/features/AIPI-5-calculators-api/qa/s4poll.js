// Cache lifetime by polling: GET every 10 s for N minutes, record time and ms; the General log (qa/sclog.js) then shows the exact build (miss) times.
const L = require('./lib'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const end = Date.now() + (+process.argv[2] || 7) * 60000, out = []; let sha;
  while (Date.now() < end) { const r = await L.call(L.URL_CALC); sha = sha || r.sha; out.push(`${new Date().toISOString().slice(11, 19)} ${r.status} ${r.ms}ms ${r.sha === sha ? 'same' : 'DIFF'}`); await sleep(10000); }
  require('fs').writeFileSync(require('path').join(L.root, 'evidence/private/s4/poll.txt'), out.join('\n')); console.log(out.join('\n'));
})();

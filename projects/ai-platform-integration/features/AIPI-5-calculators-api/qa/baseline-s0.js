// AIPI-5 S0 baseline (read-only GETs, a handful). Reads the Dev API key from ~/.claude/tools/browser/config.env.
// Never prints or saves the key. Raw bodies go to evidence/private/s0/ (git-ignored); summary to evidence/baseline-s0.json.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const cfg = {};
for (const l of fs.readFileSync(path.join(os.homedir(), '.claude/tools/browser/config.env'), 'utf8').split(/\r?\n/)) {
  const m = l.match(/^([A-Za-z0-9_]+)=(.*)$/); if (m) cfg[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
}
const APPID = cfg.ConnectedInsights_API_appid, KEY = cfg.ConnectedInsights_API_key;
if (!APPID || !KEY) { console.error('credentials missing in config.env'); process.exit(2); }
const BASE = 'https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest';
const root = path.join(__dirname, '..'), priv = path.join(root, 'evidence', 'private', 's0');
fs.mkdirSync(priv, { recursive: true });
const redact = s => String(s).split(KEY).join('<KEY>').split(APPID).join('<APPID>');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function shape(v, d = 0) {
  if (Array.isArray(v)) return { type: 'array', count: v.length, itemKeys: v.length && typeof v[0] === 'object' && v[0] ? Object.keys(v[0]).sort() : undefined };
  if (v && typeof v === 'object') { const o = { type: 'object', keys: Object.keys(v).sort() }; if (d < 1) { o.children = {}; for (const k of o.keys) if (v[k] && typeof v[k] === 'object') o.children[k] = shape(v[k], d + 1); } return o; }
  return { type: typeof v };
}
async function call(name, url, headers = {}) {
  const t0 = Date.now(); let r, buf;
  try { r = await fetch(url, { headers, redirect: 'manual' }); buf = Buffer.from(await r.arrayBuffer()); }
  catch (e) { return { name, url: url.replace(BASE, '…'), error: e.message }; }
  const ms = Date.now() - t0, text = buf.toString('utf8');
  fs.writeFileSync(path.join(priv, name + '.body.txt'), redact(text));
  fs.writeFileSync(path.join(priv, name + '.headers.txt'), redact([...r.headers].map(([k, v]) => k + ': ' + v).join('\n')));
  const out = { name, url: url.replace(BASE, '…'), status: r.status, ms, bytes: buf.length, bodySha256: sha(buf),
    contentType: r.headers.get('content-type'), headerNames: [...r.headers.keys()].sort(), cors: r.headers.get('access-control-allow-origin') };
  let j; try { j = JSON.parse(text); out.json = true; } catch { out.json = false; out.bodyHead = redact(text.slice(0, 160)).replace(/\s+/g, ' '); }
  if (out.json) {
    if (typeof j === 'string') { out.jsonInString = true; try { const inner = JSON.parse(j); out.innerShape = shape(inner); } catch { out.innerNotJson = true; } }
    else { out.jsonInString = false; out.shape = shape(j); }
    // volatile-free fingerprint: sorted, stringified canonical form
    const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
    out.canonSha256 = sha(Buffer.from(JSON.stringify(canon(typeof j === 'string' ? (() => { try { return JSON.parse(j); } catch { return j; } })() : j))));
  }
  return out;
}
(async () => {
  const good = { CVP_AppId: APPID, CVP_AppKey: KEY }, wrongKey = { CVP_AppId: APPID, CVP_AppKey: 'wrong-key-qa-baseline' };
  const ci = ['CustomerStoriesGetActiveList', 'CompetitiveLandminesGetActiveList', 'BusinessUseCasesGetActiveList'];
  const res = [];
  for (const m of ci) res.push(await call('ci-valid-' + m, `${BASE}/ConnectedInsights/${m}`, good));
  for (const m of ci) res.push(await call('ci-nokey-' + m, `${BASE}/ConnectedInsights/${m}`));
  for (const m of ci) res.push(await call('ci-wrongkey-' + m, `${BASE}/ConnectedInsights/${m}`, wrongKey));
  const vf = `${BASE}/ValueFramework/BusinessValueCalculatorsGetActiveList`;
  res.push(await call('vf-nokey', vf));
  res.push(await call('vf-valid', vf, good));
  res.push(await call('vf-swagger', `${BASE}/ValueFramework/swagger.json`));
  res.push(await call('calc-v1-calculators', `${BASE}/Calculators/v1/calculators`));
  res.push(await call('calc-swagger', `${BASE}/Calculators/swagger.json`));
  const txt = JSON.stringify({ capturedAt: new Date().toISOString(), env: 'gcsi-dev', results: res }, null, 2);
  if (txt.includes(KEY)) { console.error('KEY LEAK, not saved'); process.exit(3); }
  fs.writeFileSync(path.join(root, 'evidence', 'baseline-s0.json'), txt);
  for (const r of res) console.log(r.name.padEnd(52), r.status ?? r.error, r.bytes ?? '', r.ms ?? '', r.jsonInString === undefined ? (r.json === false ? 'notjson' : '') : 'jsonInString=' + r.jsonInString);
})();

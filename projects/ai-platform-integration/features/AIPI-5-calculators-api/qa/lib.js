// Shared helpers for the AIPI-5 API tests (Node 18+, no dependencies). No secrets are written anywhere.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const root = path.join(__dirname, '..');
const BASE = 'https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest';
const URL_CALC = BASE + '/Calculators/v1/calculators';
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function cfg() {
  const c = {};
  for (const l of fs.readFileSync(path.join(os.homedir(), '.claude/tools/browser/config.env'), 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Za-z0-9_]+)=(.*)$/); if (m) c[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  return c;
}
async function call(url, { method = 'GET', headers = {}, body, save } = {}) {
  const t0 = process.hrtime.bigint(); let r, buf;
  try { r = await fetch(url, { method, headers, body, redirect: 'manual' }); buf = Buffer.from(await r.arrayBuffer()); }
  catch (e) { return { error: e.message, ms: Number(process.hrtime.bigint() - t0) / 1e6 }; }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6, text = buf.toString('utf8');
  const out = { status: r.status, ms: Math.round(ms), bytes: buf.length, text, sha: sha(buf), headers: Object.fromEntries([...r.headers]) };
  try { out.json = JSON.parse(text); } catch { }
  if (save) {
    const d = path.join(root, 'evidence', 'private', 's1'); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, save + '.body.txt'), text);
    fs.writeFileSync(path.join(d, save + '.headers.txt'), `${r.status}\n` + Object.entries(out.headers).map(([k, v]) => k + ': ' + v).join('\n'));
  }
  return out;
}
const RESULTS = path.join(root, 'evidence', 'results.jsonl');
function record(tc, result, note, evidence) {
  const line = { tc, result, note, evidence, at: new Date().toISOString() };
  fs.appendFileSync(RESULTS, JSON.stringify(line) + '\n');
  console.log(`${result.padEnd(14)} ${tc}  ${note}`);
  return line;
}
const norm = s => s == null ? null : String(s).replace(/\s+/g, ' ').trim();
function oracle(name) { return JSON.parse(fs.readFileSync(path.join(root, 'evidence', 'private', 'oracle', name + '.all.json'), 'utf8')); }
const FORBIDDEN = [/Exception/i, /StackTrace/i, /\bat [A-Za-z_.]+\(/, /CVP_/, /OSUSR/i, /\bSELECT\b/, /\bSQL\b/i, /System\./, /\.cs\b/, /Server Error/i, /[A-Z]:\\/, /Runtime/];
function scan(text) { return FORBIDDEN.filter(r => r.test(text)).map(String); }
module.exports = { BASE, URL_CALC, call, record, cfg, norm, oracle, scan, sha, root };

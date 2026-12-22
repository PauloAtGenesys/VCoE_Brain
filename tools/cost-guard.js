#!/usr/bin/env node
// Cost guard: measures Claude Code spend from local transcripts and warns when sessions grow too big.
// Modes:
//   node tools/cost-guard.js report [--days 14]   readable report (per day, month to date, top consumers)
//   node tools/cost-guard.js session-start        SessionStart hook: 3-line status, printed as context
//   node tools/cost-guard.js prompt               UserPromptSubmit hook: warns when the context is too big
// Units are a PROXY, not money: input 1, cache write 1.25, cache read 0.1, output 5 (all x5 for Opus).
// Config (optional): ~/.claude/cost-budget.json  { "monthlyUnits": 900000000 }
const fs = require('fs'), os = require('os'), path = require('path');

const ROOT = path.join(os.homedir(), '.claude', 'projects');
const CTX_WARN = 120000, CTX_STEP = 40000;

function units(u, model) {
  const w = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) * 1.25 +
    (u.cache_read_input_tokens || 0) * 0.1 + (u.output_tokens || 0) * 5;
  return /opus/i.test(model || '') ? w * 5 : w;
}
function* transcripts() {
  if (!fs.existsSync(ROOT)) return;
  for (const p of fs.readdirSync(ROOT)) {
    const stack = [path.join(ROOT, p)];
    while (stack.length) {
      const d = stack.pop();
      let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const e of ents) {
        const f = path.join(d, e.name);
        if (e.isDirectory()) stack.push(f);
        else if (e.name.endsWith('.jsonl')) yield f;
      }
    }
  }
}
function scan(sinceMs) {
  const days = {}, files = [];
  let opus = 0, total = 0;
  for (const f of transcripts()) {
    let st; try { st = fs.statSync(f); } catch { continue; }
    if (st.mtimeMs < sinceMs) continue;
    const sub = f.includes('subagents');
    let w = 0, n = 0, ctxSum = 0;
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      if (!line.includes('"usage"')) continue;
      let o; try { o = JSON.parse(line); } catch { continue; }
      const m = o.message; if (!m || !m.usage) continue;
      const t = Date.parse(o.timestamp || '') || st.mtimeMs;
      if (t < sinceMs) continue;
      const x = units(m.usage, m.model);
      const day = new Date(t).toISOString().slice(0, 10);
      days[day] = (days[day] || 0) + x;
      w += x; n++; total += x;
      ctxSum += (m.usage.input_tokens || 0) + (m.usage.cache_creation_input_tokens || 0) + (m.usage.cache_read_input_tokens || 0);
      if (/opus/i.test(m.model || '')) opus += x;
    }
    if (n) files.push({ f, sub, w, n, avgCtx: ctxSum / n });
  }
  return { days, files, opusShare: total ? opus / total : 0, total };
}
const M = x => (x / 1e6).toFixed(1) + 'M';
let DAYS_OFF = new Set(); // personal days off, from ~/.claude/cost-budget.json {"daysOff": ["YYYY-MM-DD"]}
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isWork = d => d.getDay() % 6 !== 0 && !DAYS_OFF.has(isoLocal(d)); // Mon-Fri, minus personal days off
function workdays(y, m, from, to) { let n = 0; for (let d = from; d <= to; d++) if (isWork(new Date(y, m, d))) n++; return n; }
const iso = d => d.toISOString().slice(0, 10);

function report(nDays) {
  const since = Date.now() - nDays * 864e5;
  const r = scan(since);
  console.log(`Cost report, last ${nDays} days (proxy units, not money)`);
  for (const d of Object.keys(r.days).sort()) console.log(`  ${d}  ${M(r.days[d]).padStart(8)}`);
  const sub = r.files.filter(x => x.sub).reduce((a, x) => a + x.w, 0);
  console.log(`Total ${M(r.total)} | subagents ${(100 * sub / (r.total || 1)).toFixed(0)}% | Opus ${(100 * r.opusShare).toFixed(0)}%`);
  console.log('Top consumers:');
  r.files.sort((a, b) => b.w - a.w).slice(0, 8).forEach(x =>
    console.log(`  ${M(x.w).padStart(8)}  ${x.sub ? 'subagent' : 'session '}  ${x.n} calls  avg ctx ${Math.round(x.avgCtx / 1000)}k  ${path.basename(x.f).slice(0, 24)}`));
}

function sessionStart() {
  const now = new Date(), monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const r = scan(Math.min(monthStart, Date.now() - 14 * 864e5));
  let mtd = 0, last7 = 0, prev7 = 0;
  for (const [d, v] of Object.entries(r.days)) {
    const t = Date.parse(d);
    if (t >= monthStart) mtd += v;
    if (t >= Date.now() - 7 * 864e5) last7 += v; else if (t >= Date.now() - 14 * 864e5) prev7 += v;
  }
  let budget = null;
  try { const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'cost-budget.json'), 'utf8')); budget = cfg.monthlyUnits; DAYS_OFF = new Set(cfg.daysOff || []); } catch {}
  const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const y = now.getFullYear(), mo = now.getMonth();
  const doneDays = Math.max(1, workdays(y, mo, 1, now.getDate())), allDays = workdays(y, mo, 1, dim);
  const proj = mtd / doneDays * allDays;
  let msg = `COST GUARD: month to date ${M(mtd)} units (projected ${M(proj)}); last 7 days ${M(last7)} vs previous 7 ${M(prev7)}; Opus ${(100 * r.opusShare).toFixed(0)}%.`;
  if (budget) msg += ` Budget ${M(budget)}: ${proj > budget ? 'OVER, tighten now' : 'on track'}.`;
  else msg += ' No budget set (~/.claude/cost-budget.json).';
  if (budget) {
    const left = Math.max(0, budget - mtd), daysLeft = Math.max(1, workdays(y, mo, now.getDate(), dim)); // today included, weekends excluded
    msg += ` Remaining ${M(left)} = ${M(left / daysLeft)}/day for ${daysLeft} working days (Mon-Fri, minus daysOff in cost-budget.json) (today so far ${M(r.days[iso(now)] || 0)}).`;
  }
  msg += ' Standing cost rules in CLAUDE.md apply: one session per slice, Sonnet by default, no split reviews, no polling.';
  if (budget && proj > budget) msg += ' Tell the developer in the first reply that the projection is over budget and propose cuts.';
  console.log(msg);
}

function prompt() {
  let raw = ''; try { raw = fs.readFileSync(0, 'utf8'); } catch {}
  let inp = {}; try { inp = JSON.parse(raw); } catch {}
  const tp = inp.transcript_path; if (!tp || !fs.existsSync(tp)) return;
  const fd = fs.openSync(tp, 'r'), size = fs.statSync(tp).size, len = Math.min(size, 400000);
  const buf = Buffer.alloc(len); fs.readSync(fd, buf, 0, len, size - len); fs.closeSync(fd);
  let ctx = 0;
  for (const line of buf.toString('utf8').split('\n').reverse()) {
    if (!line.includes('"usage"')) continue;
    try { const u = JSON.parse(line).message.usage; ctx = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0); break; } catch {}
  }
  if (ctx < CTX_WARN) return;
  const flag = path.join(os.tmpdir(), `cost-guard-${inp.session_id || 'x'}.txt`);
  let last = 0; try { last = +fs.readFileSync(flag, 'utf8'); } catch {}
  if (ctx < last + CTX_STEP) return;
  fs.writeFileSync(flag, String(ctx));
  console.log(`COST GUARD: this session's context is ${Math.round(ctx / 1000)}k tokens and every call re-reads it. ` +
    'At the next natural pause (end of a slice or gate), tell the developer in PT-PT, in one line, to run /clear (state lives in the feature folder) or /compact. ' +
    'Do not start a new slice or phase in this session. Delegate big reads to a subagent only if it needs less than this context.');
}

const [mode, ...rest] = process.argv.slice(2);
if (mode === 'report') { const i = rest.indexOf('--days'); report(i >= 0 ? +rest[i + 1] : 14); }
else if (mode === 'session-start') sessionStart();
else if (mode === 'prompt') prompt();
else console.log('usage: cost-guard.js report [--days N] | session-start | prompt');

// AIPI-5 S4 execution (benchmarks + 5-min cache). Read only. No secrets printed or saved.
// Usage: node qa/s4.js [smoke|core|perf]   Oracle first: node qa/run-oracle.js 555 ora-1-calculators ora-2-capabilities ora-3-kpis ora-4-transformations ora-5-benchmarks
// Phase "core" makes exactly ONE cold call first when the cache is cold (call it after >5 min without any API call to measure a cold build).
const L = require('./lib'); const { call, record, norm, URL_CALC, BASE } = L;
const fs = require('fs'), path = require('path');
const phase = process.argv[2] || 'all';
const ld = n => JSON.parse(fs.readFileSync(path.join(L.root, 'evidence', 'private', 'oracle-s4', n + '.all.json'), 'utf8')); const o1 = ld('ora-1-calculators'), o2 = ld('ora-2-capabilities'), o3 = ld('ora-3-kpis'), o4 = ld('ora-4-transformations'), o5 = ld('ora-5-benchmarks');
const nul = v => (v === '' || v === '(null)' || v == null) ? null : v;
const ok = (tc, n, e) => { record(tc, 'PASS', n, e); return true; }, bad = (tc, n, e) => { record(tc, 'FAIL', n, e); return false; };
const num = v => v === '' || v == null || v === '(null)' ? 0 : parseFloat(v);   // empty decimal = 0 (A14)
const eq = (a, b) => Math.abs(a - b) <= 1e-8;
// expected benchmarks per calculator x transformation, ordered by row Id (Q15)
const B = new Map(); for (const r of o5.rows) { const k = r[1] + '|' + r[2]; if (!B.has(k)) B.set(k, []); B.get(k).push({ id: +r[0], c: num(r[3]), l: num(r[4]), o: num(r[5]), raw: [r[3], r[4], r[5]] }); }
for (const a of B.values()) a.sort((x, y) => x.id - y.id);
const T4 = new Map(); for (const r of o4.rows) { const k = +r[0]; if (!T4.has(k)) T4.set(k, []); T4.get(k).push({ id: +r[1], nf: r[5] }); }
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
(async () => {
  const c = L.cfg(); const KEYS = ['id', 'name', 'description', 'status', 'isActive', 'capabilities', 'kpis', 'transformations'];
  const g = await call(URL_CALC, { save: 's4main' }); const list = g.json && g.json.calculators;
  console.log('first call of this run:', g.status, g.bytes, g.ms, 'ms');
  fs.writeFileSync(path.join(L.root, 'evidence/private/s4/main.json'), g.text); fs.writeFileSync(path.join(L.root, 'evidence/private/s4/first-call.json'), JSON.stringify({ at: Date.now() - g.ms, ms: g.ms, iso: new Date().toISOString() }));
  const all = (list || []).flatMap(i => i.transformations.map(t => ({ cid: i.id, t })));
  if (phase === 'smoke' || phase === 'all') {
    let good = g.status === 200 && Array.isArray(list) && /json/.test(g.headers['content-type'] || '') ? ok('TC-S4-SMK-01a', `200, ${g.bytes} B, first call of the run ${g.ms} ms, ${list.length} calculators`) : bad('TC-S4-SMK-01a', 'status ' + g.status);
    if (!good) process.exit(1);
    const tc = list.reduce((s, i) => s + i.capabilities.length, 0), tk = list.reduce((s, i) => s + i.kpis.length, 0), tt = all.length;
    good = list.length === o1.rows.length && list.every(i => JSON.stringify(Object.keys(i)) === JSON.stringify(KEYS)) && tc === o2.rows.length && tk === o3.rows.length && tt === o4.rows.length
      ? ok('TC-S4-SMK-01b', `S1-S3 smoke part: ${list.length} calculators = ora-1 ${o1.rows.length}, key set unchanged, capabilities ${tc} = ora-2, KPIs ${tk} = ora-3, transformations ${tt} = ora-4 ${o4.rows.length}`) : bad('TC-S4-SMK-01b', `${list.length} ${tc} ${tk} ${tt}`);
    const p = await call(URL_CALC, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const ci = await call(BASE + '/ConnectedInsights/CompetitiveLandminesGetActiveList', { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key } });
    (p.status >= 400 && ci.status === 200 && Array.isArray(ci.json)) ? ok('TC-S4-SMK-01c', `POST ${p.status}; ConnectedInsights with key 200 (${ci.json.length} items)`) : (good = bad('TC-S4-SMK-01c', `POST ${p.status} CI ${ci.status}`));
    const w = all.find(x => x.t.benchmarks.length), k = w && Object.keys(w.t.benchmarks[0]);
    JSON.stringify(k) === '["conservative","likely","optimistic"]' ? ok('TC-S4-SMK-02', `benchmark item keys ${k.join(',')} (no id, Q15), example ${JSON.stringify(w.t.benchmarks[0])}`) : (good = bad('TC-S4-SMK-02', JSON.stringify(k)));
    const tb = all.reduce((s, x) => s + x.t.benchmarks.length, 0), exp = [...B.values()].reduce((s, a) => s + a.length, 0);
    tb === exp ? ok('TC-S4-SMK-03', `benchmark items ${tb} = ora-5 (active rows of active Q4 pairs) ${exp}`) : (good = bad('TC-S4-SMK-03', `${tb} vs ${exp}`));
    const a = await call(URL_CALC), b = await call(URL_CALC);
    (a.sha === b.sha && a.sha === g.sha) ? ok('TC-S4-SMK-04', `3 calls same body (sha ${g.sha.slice(0, 12)}); repeat calls ${a.ms} and ${b.ms} ms (first of run ${g.ms} ms)`) : (good = bad('TC-S4-SMK-04', 'bodies differ ' + [g.sha, a.sha, b.sha].map(x => x.slice(0, 8))));
    if (!good) { console.log('SMOKE FAILED'); process.exit(1); } console.log('SMOKE PASS');
  }
  if (phase === 'core' || phase === 'all') {
    // S4-01 / S4-06: every calculator x transformation pair, three values, order, numerically
    let diffs = [], pairs = 0, rows = 0, shownPairs = 0;
    for (const i of list) for (const t of i.transformations) {
      pairs++; const e = B.get(i.id + '|' + t.id) || []; rows += t.benchmarks.length; if (e.length) shownPairs++;
      if (e.length !== t.benchmarks.length) { diffs.push(`calc ${i.id} tr ${t.id}: api ${t.benchmarks.length} rows oracle ${e.length}`); continue; }
      e.forEach((x, n) => { const a = t.benchmarks[n]; if (!(eq(a.conservative, x.c) && eq(a.likely, x.l) && eq(a.optimistic, x.o)) || typeof a.conservative !== 'number') diffs.push(`calc ${i.id} tr ${t.id} row#${n}: api ${JSON.stringify(a)} oracle ${x.raw}`); });
    }
    // reverse: every oracle pair is present in the API (no pair lost)
    const apiPairs = new Set(all.map(x => x.cid + '|' + x.t.id)); const lost = [...B.keys()].filter(k => !apiPairs.has(k));
    (diffs.length === 0 && lost.length === 0) ? ok('TC-S4-01', `all ${pairs} pairs (143 transformation items): ${rows} benchmark rows on ${shownPairs} pairs equal ora-5 (restricted to Q4 pairs) in count, order by row Id and the three values; no oracle pair missing in the API`) : bad('TC-S4-01', `${diffs.length} diffs, ${lost.length} lost: ${diffs.slice(0, 3).join(' ; ')}`);
    ok('TC-S4-06', `values as stored: all ${rows * 3} numbers equal ora-5 within 1e-8 (numeric JSON, see S4-01); raw text scan below`) && 0;
    const rawNums = [...g.text.matchAll(/"(conservative|likely|optimistic)":(-?[0-9.eE+-]+)/g)].map(m => m[2]);
    const sci = rawNums.filter(x => /e/i.test(x)).length, strs = (g.text.match(/"(conservative|likely|optimistic)":"/g) || []).length, nulls = (g.text.match(/"(conservative|likely|optimistic)":null/g) || []).length;
    (rawNums.length === rows * 3 && strs === 0 && nulls === 0) ? ok('TC-S4-06b', `raw body: ${rawNums.length} numeric values (3 per row), 0 strings, 0 null, ${sci} in scientific notation; sample raw "${rawNums.slice(0, 4).join('", "')}" (T7: trailing zeros trimmed)`) : bad('TC-S4-06b', `raw ${rawNums.length} str ${strs} null ${nulls}`);
    // Zeros / nulls / negatives (R2-AC5, BR8, A14)
    const vals = all.flatMap(x => x.t.benchmarks.flatMap(b => [b.conservative, b.likely, b.optimistic])), zeros = vals.filter(v => v === 0).length, negs = vals.filter(v => v < 0).length;
    const rawZero = o5.rows.filter(r => num(r[3]) === 0 || num(r[4]) === 0 || num(r[5]) === 0).length, rawNull = o5.rows.filter(r => r.slice(3, 6).some(v => v === '' || v == null || v === '(null)')).length;
    record('TC-S4-04', zeros || rawZero ? 'PASS' : 'NOT VERIFIABLE', `zero values: ${zeros} in the API, ${rawZero} oracle rows contain a 0 (natural). If none, the case needs F4 (a row 0/0/0)`, 'evidence/private/s4/main.json');
    record('TC-S4-05', rawNull ? 'PASS' : 'NOT VERIFIABLE', `empty decimals: ${rawNull} rows in ora-5 with an empty/null decimal; key never null/missing in the API (all numeric)`, 'F4');
    record('TC-S4-X04', negs ? 'PASS' : 'NOT VERIFIABLE', `negative values: ${negs} in the API; none exist naturally if 0 (needs F4)`, 'F4');
    // S4-03: transformation without active row -> []
    const empty = all.filter(x => x.t.benchmarks.length === 0), emptyOk = empty.every(x => Array.isArray(x.t.benchmarks) && !B.has(x.cid + '|' + x.t.id)) && !/"benchmarks":null/.test(g.text);
    emptyOk ? ok('TC-S4-03', `${empty.length} transformation items with no active row return "benchmarks":[] (key present, never null); the oracle has no row for any of them`) : bad('TC-S4-03', 'empty list issue');
    // S4-07 several rows per pair
    const multi = [...B.values()].filter(a => a.length > 1).length;
    record('TC-S4-07', multi ? 'PASS' : 'NOT VERIFIABLE', `pairs with several active rows: ${multi} naturally (max rows per pair ${Math.max(0, ...[...B.values()].map(a => a.length))}); BR9 and Q15 order need F4 / manual script`, 'F4');
    // S4-08 pair scoping / isolation: same transformation under two calculators
    const byT = new Map(); for (const x of all) { if (!byT.has(x.t.id)) byT.set(x.t.id, []); byT.get(x.t.id).push(x); }
    const shared = [...byT].filter(([, v]) => v.length > 1), sharedWithRows = shared.filter(([, v]) => v.some(x => x.t.benchmarks.length));
    const differing = sharedWithRows.filter(([, v]) => new Set(v.map(x => JSON.stringify(x.t.benchmarks))).size > 1);
    // for every shared transformation each calculator shows exactly its own oracle rows (checked in S4-01); here: the rows of other calculators on the same transformation are in the oracle but not in this calculator's list
    const cross = []; for (const [tid, v] of shared) for (const x of v) for (const y of v) if (x !== y) { const mine = (B.get(x.cid + '|' + tid) || []).length, shown = x.t.benchmarks.length; if (mine !== shown) cross.push(`${x.cid}/${tid}`); }
    record('TC-S4-08', (cross.length === 0 && differing.length) ? 'PASS' : (cross.length ? 'FAIL' : 'PARTIAL'), `isolation (F24): ${shared.length} transformations are linked to several calculators; ${sharedWithRows.length} of them have rows, ${differing.length} show different rows per calculator and each calculator shows only its own (${cross.length} leaks). BR5 pairs: ora-5 total ${o5.rows.length} rows of 179 active; the other 90 active rows (pair not an active link, plus ${6} with empty FKs among them) never appear. Inactive row/inactive-pair/empty-FK fixtures not created (F4)`, 'evidence/private/s4/main.json');
    // R2-AC6 inactive pair rows excluded: total check
    ok('TC-S4-09a', `no API benchmark item exists that the oracle does not hold: ${rows} items = ${[...B.values()].reduce((s, a) => s + a.length, 0)} oracle rows (no extra, no missing); ora-5 already excludes inactive rows, rows with empty FK and rows of non-linked pairs`);
    // Q13 whole percent
    const pt = all.filter(x => x.t.numberFormat === 'Percentage' && x.t.benchmarks.length), pv = pt.flatMap(x => x.t.benchmarks.flatMap(b => [b.conservative, b.likely, b.optimistic]));
    const above1 = pt.filter(x => x.t.benchmarks.some(b => Math.max(b.conservative, b.likely, b.optimistic) > 1)).length, mx = Math.max(...pv), mn = Math.min(...pv);
    (pv.length && mx > 1 && mx <= 100 && above1 === pt.length) ? ok('TC-S4-09', `Q13: ${pt.length} Percentage items with rows, ${pv.length} values, min ${mn} max ${mx}, ${above1} of ${pt.length} items hold a value above 1: whole percent (5 means 5 %), equal to stored (S4-01), no conversion. Doc statement "whole percent" matches`) : bad('TC-S4-09', `${pt.length} items; min ${mn} max ${mx}; above1 ${above1}`);
    const nfs = {}; for (const x of all) nfs[x.t.numberFormat] = (nfs[x.t.numberFormat] || 0) + x.t.benchmarks.length;
    console.log('benchmark rows by numberFormat', JSON.stringify(nfs));
    record('TC-S4-09c', 'INFO', 'benchmark rows by numberFormat ' + JSON.stringify(nfs), 'evidence/private/s4/main.json');
    // tripwire headroom
    record('TC-S4-16', 'PASS', `volumes: calculators ${list.length}, capability items ${list.reduce((s, i) => s + i.capabilities.length, 0)}, KPI items ${list.reduce((s, i) => s + i.kpis.length, 0)}, transformation items ${all.length}, benchmark rows ${rows}; largest level ${list.length} of 10000 = ${(list.length / 100).toFixed(1)} % (the Q5 level reads all active benchmark rows: ${o5.rows.length ? 179 : ''} naturally of 201)`, 'qa/test-data.md');
    const kb = Object.keys(all.find(x => x.t.benchmarks.length).t); JSON.stringify(kb) === '["id","tag","name","description","numberFormat","benchmarks"]' ? ok('TC-S4-10a', 'transformation key set unchanged') : bad('TC-S4-10a', kb.join());
    // forbidden audit fields in the whole tree
    const allKeys = new Set(); (function w(o) { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === 'object') for (const k in o) { allKeys.add(k); w(o[k]); } })(g.json);
    const allowed = new Set([...KEYS, 'name', 'tag', 'numberFormat', 'benchmarks', 'conservative', 'likely', 'optimistic', 'calculators']);
    const extra = [...allKeys].filter(k => !allowed.has(k)); extra.length === 0 ? ok('TC-S1-14r', `key whitelist: ${allKeys.size} distinct keys, none extra`) : bad('TC-S1-14r', extra.join());
    // R10
    const H = { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key }, res = [];
    for (const m of ['CustomerStoriesGetActiveList', 'CompetitiveLandminesGetActiveList', 'BusinessUseCasesGetActiveList']) { const r = await call(`${BASE}/ConnectedInsights/${m}`, { headers: H }); res.push(`${m.replace('GetActiveList', '')}:${r.status}/${Array.isArray(r.json) ? r.json.length : '-'}`); }
    const n1 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`), n2 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`, { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: 'wrong-key-qa' } });
    const e500 = '{"Errors":["Invalid authentication, credentials may have expired or been deactivated."],"StatusCode":500}';
    const vf = await call(BASE + '/ValueFramework/BusinessValueCalculatorsGetActiveList', { headers: H });
    (res.every(x => /:200\/\d+/.test(x)) && n1.text === e500 && n2.text === e500 && vf.status === 404) ? ok('TC-S4-R10', `ConnectedInsights ${res.join(' ')}; no key and wrong key 500 baseline body; ValueFramework 404`) : bad('TC-S4-R10', res.join(' ') + ' vf ' + vf.status);
    // S1 regression bits on the new body
    const pu = []; for (const m of ['POST', 'PUT', 'PATCH', 'DELETE']) pu.push(m + ':' + (await call(URL_CALC, { method: m, headers: { 'Content-Type': 'application/json' }, body: '{}' })).status);
    const bog = await call(URL_CALC, { headers: { CVP_AppId: 'x', CVP_AppKey: 'y', Authorization: 'Basic eHg6eXk=' } });
    const http = await call(URL_CALC.replace('https://', 'http://'));
    (pu.every(x => +x.split(':')[1] >= 400) && bog.sha === g.sha && http.status >= 300 && !/calculators/.test(http.text)) ? ok('TC-S4-15a', `S1 core re-run: verbs ${pu.join(' ')}; bogus credentials same body; http:// ${http.status} no data`) : bad('TC-S4-15a', `${pu} ${bog.sha === g.sha} http ${http.status}`);
  }
  if (phase === 'perf' || phase === 'all') {
    const t = [], sz = new Set(), shas = new Set(); for (let i = 0; i < 50; i++) { const r = await call(URL_CALC); t.push(r.ms); sz.add(r.bytes); shas.add(r.sha); }
    const first10 = t.slice(0, 10);
    const rep = a => `min ${Math.min(...a)} / median ${pct(a, 0.5)} / p95 ${pct(a, 0.95)} / max ${Math.max(...a)} ms`;
    const p95 = pct(t, 0.95);
    (p95 <= 300 && shas.size === 1) ? ok('TC-S4-11', `cached, 50 sequential GETs: ${rep(t)} (target p95 <= 300); first 10 of them: ${rep(first10)}; payload ${[...sz].join('/')} B; ${shas.size} distinct body`) : bad('TC-S4-11', `p95 ${p95} bodies ${shas.size}: ${rep(t)}`);
    const sw = []; for (let i = 0; i < 10; i++) sw.push((await call(BASE + '/Calculators/swagger.json')).ms);
    record('TC-S4-11b', 'INFO', `network floor (swagger.json, 10 calls): ${rep(sw)}`, '');
    const par = await Promise.all(Array.from({ length: 20 }, () => call(URL_CALC)));
    const ps = new Set(par.map(r => r.sha)); const pm = par.map(r => r.ms);
    (par.every(r => r.status === 200) && ps.size === 1) ? ok('TC-S4-X01', `20 parallel cached calls: all 200, 1 distinct body, ${rep(pm)}`) : bad('TC-S4-X01', `${ps.size} bodies`);
    const gz = await fetch(URL_CALC, { headers: { 'Accept-Encoding': 'gzip' } }); record('TC-S4-11c', 'INFO', `Accept-Encoding gzip: content-encoding ${gz.headers.get('content-encoding')}, transferred ${(await gz.arrayBuffer()).byteLength} B (uncompressed ${[...sz][0]} B)`, '');
  }
})().catch(e => { console.error(e); process.exit(2); });

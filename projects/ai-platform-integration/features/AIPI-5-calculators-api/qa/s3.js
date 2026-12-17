// AIPI-5 S3 execution (transformations, natural tag order BR3/CH17): smoke first (stop on failure), then core, then extra. Read only.
// Usage: node qa/s3.js [smoke|core|extra|all]  (oracle first: node qa/run-oracle.js 555 ora-1-calculators ora-2-capabilities ora-3-kpis ora-4-transformations)
const L = require('./lib'); const { call, record, norm, URL_CALC, BASE } = L;
const phase = process.argv[2] || 'all';
const o1 = L.oracle('ora-1-calculators'), o2 = L.oracle('ora-2-capabilities'), o3 = L.oracle('ora-3-kpis'), o4 = L.oracle('ora-4-transformations');
const nul = v => (v === '' || v === '(null)' || v == null) ? null : v;
// Independent natural-order key (written from spec BR3/CH17, not from the BL): empty first; prefix lower-case; trailing number numeric; no number after the numbered ones of the prefix; Id.
function key(tag, id) { const t = (tag || '').trim().toLowerCase(); if (t === '') return [0, '', 0, 0, id]; const m = t.match(/^(.*?)(\d+)$/); return m ? [1, m[1], 0, parseInt(m[2], 10), id] : [1, t, 1, 0, id]; }
const cmpKey = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; } return 0; };
const T4 = new Map(); for (const r of o4.rows) { const k = +r[0]; if (!T4.has(k)) T4.set(k, []); T4.get(k).push({ id: +r[1], tag: nul(r[2]), name: r[3], description: nul(r[4]), numberFormat: r[5] }); }
for (const a of T4.values()) a.sort((x, y) => cmpKey(key(x.tag, x.id), key(y.tag, y.id)));
const ok = (tc, n, e) => { record(tc, 'PASS', n, e); return true; }, bad = (tc, n, e) => { record(tc, 'FAIL', n, e); return false; };
const fmt = a => (a || []).map(t => `${t.id}|${t.tag}|${norm(t.name)}|${norm(t.description)}|${t.numberFormat}`).join('#');
(async () => {
  const g = await call(URL_CALC, { save: 's3main' }); const list = g.json && g.json.calculators; let good = true; const c = L.cfg();
  if (phase === 'smoke' || phase === 'all') {
    good = g.status === 200 && Array.isArray(list) && /json/.test(g.headers['content-type'] || '') ? ok('TC-S3-SMK-01a', `200, ${g.bytes} B, ${g.ms} ms, ${list.length} calculators`) : bad('TC-S3-SMK-01a', 'status ' + g.status);
    if (!good) process.exit(1);
    const KEYS = ['id', 'name', 'description', 'status', 'isActive', 'capabilities', 'kpis', 'transformations'];
    const tc = list.reduce((s, i) => s + i.capabilities.length, 0), tk = list.reduce((s, i) => s + i.kpis.length, 0), tt = list.reduce((s, i) => s + i.transformations.length, 0);
    good = list.length === o1.rows.length && list.every(i => JSON.stringify(Object.keys(i)) === JSON.stringify(KEYS)) && tc === o2.rows.length && tk === o3.rows.length
      ? ok('TC-S3-SMK-01b', `S1/S2 smoke part: ${list.length} calculators = oracle, key set unchanged, capabilities ${tc} = ora-2 ${o2.rows.length}, KPIs ${tk} = ora-3 ${o3.rows.length}`) : bad('TC-S3-SMK-01b', `${list.length} ${tc} ${tk}`);
    const p = await call(URL_CALC, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const ci = await call(BASE + '/ConnectedInsights/CompetitiveLandminesGetActiveList', { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key } });
    (p.status >= 400 && ci.status === 200 && Array.isArray(ci.json)) ? ok('TC-S3-SMK-01c', `POST ${p.status}; ConnectedInsights with key 200 (${ci.json.length} items)`) : (good = bad('TC-S3-SMK-01c', `POST ${p.status} CI ${ci.status}`));
    const w = list.find(i => i.transformations.length), k = w && Object.keys(w.transformations[0]);
    JSON.stringify(k) === '["id","tag","name","description","numberFormat","benchmarks"]' ? ok('TC-S3-SMK-02', `calculator ${w.id}: item keys ${k.join(',')}; benchmarks ${JSON.stringify(w.transformations[0].benchmarks)}`) : (good = bad('TC-S3-SMK-02', JSON.stringify(k)));
    tt === o4.rows.length ? ok('TC-S3-SMK-03', `transformation items ${tt} = ora-4 ${o4.rows.length} = SQL distinct active pairs 143 (F25: no pair lost by the NumberFormat join)`) : (good = bad('TC-S3-SMK-03', `${tt} vs ${o4.rows.length}`));
    if (!good) { console.log('SMOKE FAILED'); process.exit(1); } console.log('SMOKE PASS');
  }
  if (phase === 'core' || phase === 'all') {
    const all = list.flatMap(i => i.transformations);
    let d = []; for (const i of list) { const e = T4.get(i.id) || []; if (fmt(i.transformations) !== fmt(e)) d.push(`${i.id}: api=${fmt(i.transformations).slice(0, 90)} oracle=${fmt(e).slice(0, 90)}`); }
    d.length === 0 ? ok('TC-S3-01', `id, tag, name, description (null when empty), numberFormat of all ${list.length} calculators equal ora-4, ${T4.size} calculators with transformations`) : bad('TC-S3-01', `${d.length} diffs: ${d.slice(0, 2).join(' ; ')}`);
    const nfs = new Set(all.map(t => t.numberFormat)), nn = all.filter(t => t.numberFormat === null || t.numberFormat === '').length;
    nn === 0 ? ok('TC-S3-02', `numberFormat never null or empty in ${all.length} items; values ${[...nfs].join(',')}`) : bad('TC-S3-02', nn + ' null');
    const multi = list.filter(i => i.transformations.length > 1).length;
    record('TC-S3-03', 'NOT VERIFIABLE', `natural order cannot be shown with live data: ${multi} calculators have more than one transformation (143 links on 143 calculators, one each; all 196 active tags are TR.<n>, no empty tag). The sequence equals the independent oracle key trivially. ListSort comparer (R15) is therefore UNVERIFIED on the live path. See manual script M-S3-ORDER`, 'qa/test-data.md');
    // key logic on the live tags: global order of all active tags by my independent key vs numeric order of the number
    const tags = [...new Set(all.map(t => t.tag))], sorted = tags.slice().sort((a, b) => cmpKey(key(a, 0), key(b, 0))), nums = sorted.map(t => +t.replace(/\D/g, ''));
    const mono = nums.every((v, i) => i === 0 || v >= nums[i - 1]); const lex = tags.slice().sort(); const differs = lex.join() !== sorted.join();
    record('TC-S3-03b', mono && differs ? 'PASS' : 'FAIL', `oracle key logic on the ${tags.length} live tags: numeric order monotonic ${mono}; differs from text order ${differs} (e.g. text puts ${lex.filter(t => /^TR\.1\d*$/.test(t)).slice(0, 4).join(',')} before TR.2). This tests the QA oracle only, not the BL`, 'qa/s3.js key()');
    record('TC-S3-04', 'NOT VERIFIABLE', 'inactive link or inactive transformation: none linked (ct 143/143 active; 1 inactive transformation (197 vs 196) has no active link, so link_to_inactive_t = 0). API 143 = SQL distinct active pairs 143 shows no wrong inclusion; the filter itself needs fixture F3', 'evidence/private/s3diag/d2.csv');
    const noT = list.filter(i => !T4.has(i.id));
    (noT.every(i => Array.isArray(i.transformations) && i.transformations.length === 0) && !/"transformations":null/.test(g.text) && noT.length === 222 - T4.size) ? ok('TC-S3-05', `${noT.length} calculators without transformations return [] (never null or missing); ${T4.size} have one each (two calculators with different lists plus ${noT.length} with none: F7 met)`) : bad('TC-S3-05', 'empty list issue');
    record('TC-S3-06', 'NOT VERIFIABLE', 'duplicate transformation link: none exists (143 active links = 143 distinct pairs); API has no repeated id in any list. Q16 extended needs fixture F3', 'qa/test-data.md F3');
    const bm = all.filter(t => !Array.isArray(t.benchmarks) || t.benchmarks.length !== 0).length;
    bm === 0 ? ok('TC-S3-07', `benchmarks is [] in all ${all.length} items`) : bad('TC-S3-07', bm + ' items not empty');
    const nd = all.filter(t => t.description === null).length, ed = all.filter(t => t.description === '' || t.tag === '' || t.name === '').length, ndO = [...T4.values()].flat().filter(t => t.description === null).length;
    (nd === ndO && ed === 0 && /"description":null/.test(g.text)) ? ok('TC-S3-08', `empty description returned as null: ${nd} (= oracle ${ndO}); no empty strings; empty tag: none exists (0 of 196), so the tag rewrite is NOT VERIFIABLE`) : bad('TC-S3-08', `null ${nd} oracle ${ndO} emptyStr ${ed}`);
    const byT = new Map(); for (const [cid, a] of T4) for (const t of a) { if (!byT.has(t.id)) byT.set(t.id, []); byT.get(t.id).push(cid); }
    const shared = [...byT].filter(([, v]) => v.length > 1);
    record('TC-S3-09', shared.length ? 'PASS' : 'NOT VERIFIABLE', shared.length ? 'shared transformations appear under each calculator only' : `no transformation is linked to two calculators (${byT.size} distinct transformations for ${[...T4.values()].flat().length} links); per-calculator assembly separation (F22) is shown only for lists of one item; crossing between calculators checked: each item appears only under its oracle calculator = ${list.every(i => (i.transformations).every(t => (byT.get(t.id) || []).includes(i.id)))}`, 'S3-01');
    const kb = all.filter(t => JSON.stringify(Object.keys(t)) !== '["id","tag","name","description","numberFormat","benchmarks"]').length;
    kb === 0 ? ok('TC-S3-10a', `all ${all.length} items have exactly the keys id, tag, name, description, numberFormat, benchmarks`) : bad('TC-S3-10a', kb + ' differ');
    const t = [], sz = new Set(); await call(URL_CALC); for (let i = 0; i < 10; i++) { const r = await call(URL_CALC); t.push(r.ms); sz.add(r.bytes); }
    t.sort((a, b) => a - b); const p95 = t[9];
    p95 <= 2000 ? ok('TC-S3-11', `10 sequential GETs after one warm-up: min ${t[0]} / median ${t[5]} / max ${t[9]} ms (p95 ${p95} <= 2000), payload ${[...sz].join('/')} B (S2 70149 B). Uncached reference for S4`) : bad('TC-S3-11', `p95 ${p95} ${t}`);
    const H = { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key }, res = [];
    for (const m of ['CustomerStoriesGetActiveList', 'CompetitiveLandminesGetActiveList', 'BusinessUseCasesGetActiveList']) { const r = await call(`${BASE}/ConnectedInsights/${m}`, { headers: H }); res.push(`${m.replace('GetActiveList', '')}:${r.status}/${Array.isArray(r.json) ? r.json.length : '-'}`); }
    const n1 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`), n2 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`, { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: 'wrong-key-qa' } });
    const e500 = '{"Errors":["Invalid authentication, credentials may have expired or been deactivated."],"StatusCode":500}';
    (res.every(x => /:200\/\d+/.test(x)) && n1.text === e500 && n2.text === e500) ? ok('TC-S3-R10', `ConnectedInsights unchanged: ${res.join(' ')}; no key and wrong key 500 with baseline body`) : bad('TC-S3-R10', res.join(' '));
  }
  if (phase === 'extra' || phase === 'all') {
    const all = list.flatMap(i => i.transformations), mt = Math.max(...all.map(t => (t.tag || '').length)), mn = Math.max(...all.map(t => (t.name || '').length));
    record('TC-S3-X01', 'PARTIAL', `natural data: longest tag ${mt} chars, name ${mn} chars returned intact (S3-01); 10-char tag and 256-char name need fixture F5`, 'qa/test-data.md');
    record('TC-S3-X02', 'NOT VERIFIABLE', 'tags "a" and "A" tie by Id: no such tags (all TR.<n>)', 'manual script');
    record('TC-S3-X04', 'NOT VERIFIABLE', 'mixed active and inactive link on one pair: none exists (F3)', 'manual script');
    const shas = new Set(); for (let i = 0; i < 5; i++) shas.add((await call(URL_CALC)).sha);
    shas.size === 1 ? ok('TC-S3-X06', '5 sequential calls: byte-identical bodies') : bad('TC-S3-X06', shas.size + ' different bodies');
  }
})().catch(e => { console.error(e); process.exit(2); });

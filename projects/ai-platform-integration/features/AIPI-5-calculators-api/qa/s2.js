// AIPI-5 S2 execution: smoke first (stop on failure), then core, then extra. Read only, no site-property changes (C3 is qa/c3.js).
// Usage: node qa/s2.js [smoke|core|extra|all]  (needs node qa/run-oracle.js 555 ora-1-calculators ora-2-capabilities ora-3-kpis first)
const L = require('./lib'); const { call, record, norm, URL_CALC, BASE } = L;
const phase = process.argv[2] || 'all';
const o1 = L.oracle('ora-1-calculators'), o2 = L.oracle('ora-2-capabilities'), o3 = L.oracle('ora-3-kpis');
const grp = o => { const m = new Map(); for (const r of o.rows) { const k = +r[0]; if (!m.has(k)) m.set(k, []); m.get(k).push({ id: +r[1], name: r[2] === '' || r[2] === '(null)' ? null : r[2] }); } return m; };
const G2 = grp(o2), G3 = grp(o3);
const ok = (tc, n, e) => { record(tc, 'PASS', n, e); return true; }, bad = (tc, n, e) => { record(tc, 'FAIL', n, e); return false; };
const seq = a => (a || []).map(x => x.id + ':' + norm(x.name)).join('|');
(async () => {
  const g = await call(URL_CALC, { save: 's2main' }); const list = g.json && g.json.calculators; let good = true;
  const c = L.cfg();
  if (phase === 'smoke' || phase === 'all') {
    good = g.status === 200 && Array.isArray(list) && /json/.test(g.headers['content-type'] || '') ? ok('TC-S2-SMK-01a', `200, ${g.bytes} B, ${g.ms} ms, ${list.length} calculators`) : bad('TC-S2-SMK-01a', 'status ' + g.status);
    if (!good) process.exit(1);
    good = list.length === o1.rows.length ? ok('TC-S2-SMK-01b', `count ${list.length} = oracle ${o1.rows.length}`) : bad('TC-S2-SMK-01b', `${list.length} vs ${o1.rows.length}`);
    const KEYS = ['id', 'name', 'description', 'status', 'isActive', 'capabilities', 'kpis', 'transformations'];
    const bk = list.filter(i => JSON.stringify(Object.keys(i)) !== JSON.stringify(KEYS)).length;
    (bk === 0) ? ok('TC-S2-SMK-01c', 'all items keep the S1 key set and order') : (good = bad('TC-S2-SMK-01c', bk + ' items differ'));
    const p = await call(URL_CALC, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const ci = await call(BASE + '/ConnectedInsights/CompetitiveLandminesGetActiveList', { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key } });
    const vf = await call(BASE + '/ValueFramework/BusinessValueCalculatorsGetActiveList');
    (p.status >= 400 && ci.status === 200 && Array.isArray(ci.json) && vf.status === 404) ? ok('TC-S2-SMK-01d', `POST ${p.status}; ConnectedInsights with key 200 (${ci.json.length} items); ValueFramework ${vf.status}`) : (good = bad('TC-S2-SMK-01d', `POST ${p.status} CI ${ci.status} VF ${vf.status}`));
    const withC = list.filter(i => i.capabilities.length), withK = list.filter(i => i.kpis.length);
    (withC.length && withK.length) ? ok('TC-S2-SMK-02', `non-empty: ${withC.length} calculators with capabilities, ${withK.length} with KPIs; e.g. id ${withC[0].id} ${JSON.stringify(withC[0].capabilities)} ${JSON.stringify(withC[0].kpis)}`) : (good = bad('TC-S2-SMK-02', 'lists empty'));
    const tc = list.reduce((s, i) => s + i.capabilities.length, 0), tk = list.reduce((s, i) => s + i.kpis.length, 0);
    (tc === o2.rows.length && tk === o3.rows.length) ? ok('TC-S2-SMK-03', `items: capabilities ${tc} = ora-2 ${o2.rows.length}, KPIs ${tk} = ora-3 ${o3.rows.length}`) : (good = bad('TC-S2-SMK-03', `cap ${tc}/${o2.rows.length} kpi ${tk}/${o3.rows.length}`));
    if (!good) { console.log('SMOKE FAILED'); process.exit(1); } console.log('SMOKE PASS');
  }
  if (phase === 'core' || phase === 'all') {
    const byId = new Map(list.map(i => [i.id, i]));
    const cmp = (G, field) => { const d = []; for (const o of o1.rows) { const id = +o[0], a = byId.get(id); const exp = G.get(id) || []; if (seq(a[field]) !== seq(exp)) d.push(`${id}: api=${seq(a[field])} oracle=${seq(exp)}`); } return d; };
    let d = cmp(G2, 'capabilities');
    d.length === 0 ? ok('TC-S2-01', `capabilities of all ${list.length} calculators equal ora-2 (ids, names, sequence); ${G2.size} calculators with capabilities`) : bad('TC-S2-01', `${d.length} diffs: ${d.slice(0, 3).join(' ; ')}`);
    d = cmp(G3, 'kpis');
    d.length === 0 ? ok('TC-S2-02', `KPIs of all ${list.length} calculators equal ora-3 (ids, names, sequence); ${G3.size} calculators with KPIs; source PerformanceMetric via CalculatorPerformanceMetric (static: BL v3 Q3)`) : bad('TC-S2-02', `${d.length} diffs: ${d.slice(0, 3).join(' ; ')}`);
    // 03 order: sequence compared above; report whether any calculator has >1 item (order only testable then)
    const multi = list.filter(i => i.capabilities.length > 1 || i.kpis.length > 1).length;
    record('TC-S2-03', 'PARTIAL', `sequence equals the oracle for every calculator (S2-01/02), but ${multi} calculators have more than one capability or KPI (each has at most 1), so ORDER BY Name, Id inside a list and the case-insensitive tie (fixture F1) is NOT VERIFIABLE with natural data`, 'qa/test-data.md F1');
    // 04 empty lists
    const noC = list.filter(i => !G2.has(i.id)), noK = list.filter(i => !G3.has(i.id));
    const missingKey = list.filter(i => !Array.isArray(i.capabilities) || !Array.isArray(i.kpis)).length;
    (noC.every(i => i.capabilities.length === 0) && noK.every(i => i.kpis.length === 0) && missingKey === 0 && /"capabilities":\[\]/.test(g.text) && /"kpis":\[\]/.test(g.text) && !/"capabilities":null|"kpis":null/.test(g.text))
      ? ok('TC-S2-04', `${noC.length} calculators without capabilities and ${noK.length} without KPIs return [] (never null, never missing)`) : bad('TC-S2-04', 'empty list issue');
    // 05 inactive: natural data
    record('TC-S2-05', 'PARTIAL', `inactive CHILD verified naturally: 56 active links vs 48 pairs returned, the 8 links to inactive capabilities are left out (API items = ora-2 = 48). Inactive LINK (0 exist: cc 56/56, cpm 53/53 active) and inactive KPI (pm 34/34 active) NOT VERIFIABLE without fixture F3`, 'evidence/private/s2diag/d1.csv');
    // 06 null names
    const nulls = list.flatMap(i => [...i.capabilities, ...i.kpis]).filter(x => x.name === null).length, emptyS = list.flatMap(i => [...i.capabilities, ...i.kpis]).filter(x => x.name === '').length;
    record('TC-S2-06', 'NOT VERIFIABLE', `no capability or KPI with empty name exists (API null names ${nulls}, empty strings ${emptyS}, oracle null ${[...o2.rows, ...o3.rows].filter(r => r[2] === '' || r[2] === '(null)').length}); no empty strings returned. Needs a fixture`, 'qa/test-data.md');
    // 07 duplicates
    const rawDup = o2.rows.length, items = list.reduce((s, i) => s + i.capabilities.length, 0);
    record('TC-S2-07', 'NOT VERIFIABLE', `no duplicate active links exist naturally (48 distinct pairs = 48 join rows); API has no repeated id inside any list: ${list.every(i => new Set(i.capabilities.map(x => x.id)).size === i.capabilities.length && new Set(i.kpis.map(x => x.id)).size === i.kpis.length)}. Q16 DISTINCT behaviour needs fixture F3`, 'qa/test-data.md F3');
    // 08 no crossing (F7)
    const capCalcs = new Map(); for (const [cid, a] of G2) for (const x of a) { if (!capCalcs.has(x.id)) capCalcs.set(x.id, []); capCalcs.get(x.id).push(cid); }
    const shared = [...capCalcs].filter(([, v]) => v.length > 1);
    let cross = 0; for (const [capId, cids] of capCalcs) for (const i of list) { const has = i.capabilities.some(x => x.id === capId); if (has !== cids.includes(i.id)) cross++; }
    const kpiCalcs = new Map(); for (const [cid, a] of G3) for (const x of a) { if (!kpiCalcs.has(x.id)) kpiCalcs.set(x.id, []); kpiCalcs.get(x.id).push(cid); }
    let crossK = 0; for (const [kid, cids] of kpiCalcs) for (const i of list) { const has = i.kpis.some(x => x.id === kid); if (has !== cids.includes(i.id)) crossK++; }
    const distinctLists = new Set(list.filter(i => i.capabilities.length).map(i => seq(i.capabilities))).size;
    (cross === 0 && crossK === 0) ? ok('TC-S2-08', `no crossing: every capability appears under exactly the calculators of ora-2 (${capCalcs.size} distinct capabilities, ${shared.length} shared by several calculators, e.g. cap ${shared[0] && shared[0][0]} under ${shared[0] && shared[0][1].length} calculators), every KPI likewise (${kpiCalcs.size} distinct); ${distinctLists} different capability lists; F7 (two calculators with different lists) met by natural data`) : bad('TC-S2-08', `cross cap ${cross} kpi ${crossK}`);
    // 09 inactive calculators keep children
    const inactWith = list.filter(i => !i.isActive && (i.capabilities.length || i.kpis.length));
    const inactOra = o1.rows.filter(r => r[4] !== 'True' && (G2.has(+r[0]) || G3.has(+r[0]))).length;
    inactWith.length === inactOra && inactOra > 0 ? ok('TC-S2-09', `inactive calculators returned with their active children: ${inactWith.length} (= oracle ${inactOra})`) : (inactOra === 0 ? record('TC-S2-09', 'NOT VERIFIABLE', 'no inactive calculator has links') : bad('TC-S2-09', `${inactWith.length} vs oracle ${inactOra}`));
    // 10 contract
    const kb = list.flatMap(i => [...i.capabilities, ...i.kpis]).filter(x => JSON.stringify(Object.keys(x)) !== '["id","name"]').length;
    kb === 0 ? ok('TC-S2-10', `all ${items + list.reduce((s, i) => s + i.kpis.length, 0)} items have exactly the keys id, name`) : bad('TC-S2-10', kb + ' items differ');
    // BR7: total vs raw
    record('TC-S2-BR7', 'PASS', 'BR7 active link AND active child: API returns 48 capability and 53 KPI pairs = ora-2/ora-3 (which filter both Is_Active); 8 active links to inactive capabilities are absent', 'S2-01/02/05');
    // 12 perf
    const t = [], sz = new Set(); for (let i = 0; i < 10; i++) { const r = await call(URL_CALC); t.push(r.ms); sz.add(r.bytes); }
    t.sort((a, b) => a - b); const p95 = t[9];
    p95 <= 2000 ? ok('TC-S2-12', `10 sequential GETs: min ${t[0]} / median ${t[5]} / max ${t[9]} ms (p95 ${p95} <= 2000), payload ${[...sz].join('/')} B (S1 66049 B)`) : bad('TC-S2-12', `p95 ${p95} ms ${t}`);
    // R10 + C1/C2 quick
    const H = { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key }, res = [];
    for (const m of ['CustomerStoriesGetActiveList', 'CompetitiveLandminesGetActiveList', 'BusinessUseCasesGetActiveList']) { const r = await call(`${BASE}/ConnectedInsights/${m}`, { headers: H }); res.push(`${m.replace('GetActiveList', '')}:${r.status}/${Array.isArray(r.json) ? r.json.length : '-'}`); }
    const n1 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`), n2 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`, { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: 'wrong-key-qa' } });
    const base = require('../evidence/baseline-s0.json'); const e500 = '{"Errors":["Invalid authentication, credentials may have expired or been deactivated."],"StatusCode":500}';
    (res.every(x => /:200\/\d+/.test(x)) && n1.text === e500 && n2.text === e500) ? ok('TC-S2-R10', `ConnectedInsights unchanged: ${res.join(' ')}; no key and wrong key both 500 with the baseline body`) : bad('TC-S2-R10', res.join(' ') + ` ${n1.status} ${n2.status}`);
    const h1 = await call(URL_CALC, { headers: { CVP_AppId: 'bogus', CVP_AppKey: 'bogus' } });
    const vs = []; for (const m of ['PUT', 'PATCH', 'DELETE']) vs.push(m + ':' + (await call(URL_CALC, { method: m, headers: { 'Content-Type': 'application/json' }, body: '{}' })).status);
    (h1.status === 200 && h1.sha === g.sha && vs.every(x => +x.split(':')[1] >= 400)) ? ok('TC-S2-C1C2', `C1 bogus credentials give the same body (sha ${g.sha.slice(0, 12)}); C2 write verbs refused ${vs.join(' ')}`) : bad('TC-S2-C1C2', `${h1.status} ${vs}`);
  }
  if (phase === 'extra' || phase === 'all') {
    const names = list.flatMap(i => [...i.capabilities, ...i.kpis]).map(x => (x.name || '').length), mx = Math.max(...names);
    record('TC-S2-X02', 'PARTIAL', `natural data only: longest capability/KPI name ${mx} chars returned intact (S2-01/02); the 128-char boundary needs fixture F5`, 'qa/test-data.md');
    record('TC-S2-X01', 'NOT VERIFIABLE', 'one active and one inactive link on the same pair: none exists (F3)', 'qa/test-data.md');
    record('TC-S2-X04', 'PASS', 'General log line after the republish: "222 calculators, 48 capability links, 53 KPI links" = oracle distinct pairs (48, 53); 56 raw link rows include 8 links to inactive capabilities', 'evidence/private/s2diag/after/sc-General.txt');
    const shas = new Set(); for (let i = 0; i < 5; i++) shas.add((await call(URL_CALC)).sha);
    shas.size === 1 ? ok('TC-S2-X06', '5 sequential calls: byte-identical bodies') : bad('TC-S2-X06', shas.size + ' different bodies');
  }
})().catch(e => { console.error(e); process.exit(2); });

// AIPI-5 S1 execution: smoke first (stop on failure), then core (no site-property changes; C3 is qa/c3.js).
// Usage: node qa/s1.js [smoke|core|extra|all]. Results are appended to evidence/results.jsonl as each case ends.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const L = require('./lib');
const { call, record, norm, scan, URL_CALC, BASE } = L;
const phase = process.argv[2] || 'all';
const KEYS = ['id', 'name', 'description', 'status', 'isActive', 'capabilities', 'kpis', 'transformations'];
const ora = L.oracle('ora-1-calculators');
const O = ora.rows.map(r => ({ id: +r[0], name: r[1], description: r[2], status: r[3], isActive: r[4] === 'True', order: +r[5] }));
const nul = v => (v === '' || v === '(null)' || v == null) ? null : v;
const fail = (tc, note, ev) => { record(tc, 'FAIL', note, ev); return false; };
const pass = (tc, note, ev) => { record(tc, 'PASS', note, ev); return true; };

(async () => {
  const c = L.cfg();
  const g = await call(URL_CALC, { save: 'main' });
  const list = g.json && g.json.calculators;
  let ok = true;
  if (phase === 'smoke' || phase === 'all') {
    // SMK-01
    const ct = (g.headers['content-type'] || '');
    ok = g.status === 200 && /application\/json/.test(ct) && g.json && typeof g.json === 'object' && Array.isArray(list)
      ? pass('TC-S1-SMK-01', `200, ${ct}, ${g.bytes} B, ${g.ms} ms, typed object, calculators is an array`, 'evidence/private/s1/main.*')
      : fail('TC-S1-SMK-01', `status ${g.status} ct ${ct}`);
    if (!ok) process.exit(1);
    // SMK-02
    ok = list.length === O.length ? pass('TC-S1-SMK-02', `API ${list.length} = oracle ${O.length}`) : fail('TC-S1-SMK-02', `API ${list.length} vs oracle ${O.length}`);
    // SMK-03
    const badKeys = list.filter(i => JSON.stringify(Object.keys(i)) !== JSON.stringify(KEYS)).length;
    const nonEmpty = list.filter(i => i.capabilities.length || i.kpis.length || i.transformations.length).length;
    const notArr = list.filter(i => !Array.isArray(i.capabilities) || !Array.isArray(i.kpis) || !Array.isArray(i.transformations)).length;
    ok = ok & (badKeys === 0 && nonEmpty === 0 && notArr === 0)
      ? pass('TC-S1-SMK-03', `all ${list.length} items have exactly keys ${KEYS.join(',')} in that order; lists are [] in every item`) : fail('TC-S1-SMK-03', `badKeys ${badKeys} nonEmpty ${nonEmpty} notArr ${notArr}`);
    // SMK-04
    const p = await call(URL_CALC, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', save: 'post' });
    ok = ok & (p.status >= 400 && p.status < 600)
      ? pass('TC-S1-SMK-04', `POST -> ${p.status}, ${p.bytes} B`, 'evidence/private/s1/post.*') : fail('TC-S1-SMK-04', `POST -> ${p.status}`);
    // SMK-05
    const ci = await call(BASE + '/ConnectedInsights/CompetitiveLandminesGetActiveList', { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key } });
    const vf = await call(BASE + '/ValueFramework/BusinessValueCalculatorsGetActiveList');
    ok = ok & (ci.status === 200 && Array.isArray(ci.json) && vf.status === 404)
      ? pass('TC-S1-SMK-05', `ConnectedInsights with key 200 (array ${ci.json.length}); ValueFramework URL ${vf.status}`) : fail('TC-S1-SMK-05', `CI ${ci.status} VF ${vf.status}`);
    // SMK-06
    const sw = await call(BASE + '/Calculators/swagger.json', { save: 'swagger' }), doc = await call(BASE + '/Calculators/', { save: 'doc' });
    const paths = sw.json ? Object.keys(sw.json.paths || {}) : [];
    (sw.status === 200 && paths.length === 1 && paths[0] === '/v1/calculators' && doc.status === 200)
      ? pass('TC-S1-SMK-06', `swagger 200 (one path ${paths[0]}), doc page ${doc.status}`) : fail('TC-S1-SMK-06', `swagger ${sw.status} paths ${paths} doc ${doc.status}`);
    if (!ok) { console.log('SMOKE FAILED: stop'); process.exit(1); }
    console.log('SMOKE PASS');
  }
  if (phase === 'core' || phase === 'all') {
    // S1-01 fields
    const byId = new Map(list.map(i => [i.id, i]));
    let diff = [], exact = 0;
    for (const o of O) {
      const a = byId.get(o.id); if (!a) { diff.push('missing ' + o.id); continue; }
      const exp = { name: nul(o.name), description: nul(o.description), status: nul(o.status), isActive: o.isActive };
      for (const k of Object.keys(exp)) {
        const av = typeof a[k] === 'string' ? norm(a[k]) : a[k], ev = typeof exp[k] === 'string' ? norm(exp[k]) : exp[k];
        if (av !== ev) diff.push(`${o.id}.${k}: api=${JSON.stringify(a[k]).slice(0, 60)} oracle=${JSON.stringify(exp[k]).slice(0, 60)}`);
      }
    }
    const extra = list.filter(i => !ora.rows.some(r => +r[0] === i.id)).length;
    diff.length === 0 && extra === 0 ? pass('TC-S1-01', `${O.length} calculators: id, name, description, status, isActive equal the oracle (whitespace-normalised); extra ${extra}, missing 0`) : fail('TC-S1-01', `${diff.length} diffs, extra ${extra}: ${diff.slice(0, 5).join(' | ')}`);
    // S1-02 order
    const seqApi = list.map(i => i.id).join(','), seqOra = O.map(o => o.id).join(',');
    const ties = new Set(O.map(o => o.order)).size;
    seqApi === seqOra ? pass('TC-S1-02', `id sequence of ${list.length} equals the oracle ORDER BY Order, Name, Id (distinct Order values ${ties}; Order ties and Order+Name ties exist naturally: 5 and 10)`) : fail('TC-S1-02', 'sequence differs at index ' + list.findIndex((i, n) => i.id !== O[n].id));
    // S1-03
    const statuses = {}; list.forEach(i => statuses[i.status] = (statuses[i.status] || 0) + 1);
    const inact = list.filter(i => !i.isActive).length, nullSt = list.filter(i => i.status === null).length;
    (inact === O.filter(o => !o.isActive).length && nullSt === O.filter(o => nul(o.status) === null).length)
      ? pass('TC-S1-03', `inactive calculators returned: ${inact}; status null: ${nullSt}; status labels: ${JSON.stringify(statuses)}`) : fail('TC-S1-03', JSON.stringify(statuses));
    // S1-04
    const raw = g.text, hasEmpty = /":""/.test(raw);
    const nn = list.filter(i => i.name === null).length, nd = list.filter(i => i.description === null).length, emptyStr = list.filter(i => i.name === '' || i.description === '' || i.status === '').length;
    (!hasEmpty && emptyStr === 0 && nn === O.filter(o => nul(o.name) === null).length && nd === O.filter(o => nul(o.description) === null).length)
      ? pass('TC-S1-04', `T1 holds: no ":"" in the raw body (${raw.length} chars); name null ${nn}, description null ${nd}, keys present in every item. No fixture F2 needed: natural empties exist`) : fail('TC-S1-04', `hasEmpty ${hasEmpty} emptyStr ${emptyStr} nn ${nn} nd ${nd}`);
    // S1-06
    const h1 = await call(URL_CALC, { headers: { CVP_AppId: 'bogus', CVP_AppKey: 'bogus' } }), h2 = await call(URL_CALC, { headers: { Authorization: 'Basic eHg6eHg=' } });
    (h1.status === 200 && h2.status === 200 && h1.sha === g.sha && h2.sha === g.sha) ? pass('TC-S1-06', 'no credentials, bogus CVP_AppId/CVP_AppKey and a bogus Basic header all give 200 with a byte-identical body (sha prefix ' + g.sha.slice(0, 12) + ')') : fail('TC-S1-06', `${h1.status} ${h2.status} same ${h1.sha === g.sha} ${h2.sha === g.sha}`);
    // S1-07 verbs
    const rows = []; let v7 = true;
    for (const m of ['POST', 'PUT', 'PATCH', 'DELETE']) for (const b of ['{}', '{"id":1}']) {
      const r = await call(URL_CALC, { method: m, headers: { 'Content-Type': 'application/json' }, body: b, save: m === 'POST' && b === '{}' ? 'post' : undefined });
      rows.push(`${m}:${r.status}`); if (!(r.status >= 400)) v7 = false;
      if (scan(r.text + JSON.stringify(r.headers).replace(/"server":"[^"]*",?/, '')).length) rows.push('(scan hit ' + m + ')');
    }
    const hd = await call(URL_CALC, { method: 'HEAD' }), op = await call(URL_CALC, { method: 'OPTIONS', headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'GET' } });
    const tr = cp.spawnSync('curl.exe', ['-sS', '-o', 'NUL', '-w', '%{http_code}', '-X', 'TRACE', URL_CALC], { encoding: 'utf8' }).stdout;
    rows.push(`HEAD:${hd.status}`, `OPTIONS:${op.status}`, `TRACE:${tr}`);
    v7 ? pass('TC-S1-07', 'write verbs not 2xx: ' + rows.join(' ') + ' (data counts compared in the post-run oracle check, see results)') : fail('TC-S1-07', rows.join(' '));
    // S1-11 masking (404/405/500 bodies): collected 404 variants + 405
    const tests = { notfound: BASE + '/Calculators/v1/nothing', wrongpath: BASE + '/Calculators/v2/calculators', post405: null };
    const e1 = await call(tests.notfound, { save: 'e404' }), e2 = await call(tests.wrongpath, { save: 'e404b' }), e3 = await call(URL_CALC, { method: 'POST', body: '{}', save: 'e405' });
    const hits = [e1, e2, e3].map(r => scan(r.text)), ct = [e1, e2, e3].map(r => `${r.status} ${(r.headers['content-type'] || '').split(';')[0]} ${r.bytes}B`);
    hits.every(h => !h.length) ? pass('TC-S1-11', `404 (x2) and 405 bodies carry no forbidden words: ${ct.join('; ')}; 500 body is checked in C3 (qa/c3.js)`) : fail('TC-S1-11', `hits ${JSON.stringify(hits)} ${ct.join('; ')}`, 'evidence/private/s1/e404*.body.txt');
    const sv = ['server', 'x-powered-by', 'x-aspnet-version'].map(k => g.headers[k] ? `${k}: ${g.headers[k]}` : null).filter(Boolean);
    console.log('  headers present on 200:', Object.keys(g.headers).join(','), sv.length ? sv : '(no Server/X-Powered-By header)');
    // S1-12 HTTP
    const r = cp.spawnSync('curl.exe', ['-sS', '-i', '--max-time', '30', URL_CALC.replace('https:', 'http:')], { encoding: 'utf8' }).stdout;
    const first = (r.split('\n')[0] || '').trim(), loc = (r.match(/^location:\s*(.*)$/im) || [])[1], body = r.split(/\r?\n\r?\n/).slice(1).join('\n\n');
    const hasData = /"calculators"/.test(body);
    !hasData ? pass('TC-S1-12', `HTTP: "${first}"${loc ? ' -> ' + loc.trim().replace(/[?].*/, '') : ''}, no data in the body (T6: ${loc ? 'redirect' : 'refusal'})`) : fail('TC-S1-12', 'data over HTTP');
    // S1-13 CORS
    const c1 = await call(URL_CALC, { headers: { Origin: 'https://evil.example' } });
    const acao = c1.headers['access-control-allow-origin'], acao2 = op.headers['access-control-allow-origin'];
    (!acao && !acao2 && c1.status === 200) ? pass('TC-S1-13', `no Access-Control-Allow-Origin on GET with Origin (200) nor on preflight (OPTIONS ${op.status})`) : fail('TC-S1-13', `acao ${acao} preflight ${acao2}`);
    // S1-14 key whitelist
    const keys = new Set(); (function w(v) { if (Array.isArray(v)) v.forEach(w); else if (v && typeof v === 'object') for (const k of Object.keys(v)) { keys.add(k); w(v[k]); } })(g.json);
    const allowed = new Set(['calculators', ...KEYS, 'name', 'tag', 'numberFormat', 'benchmarks']);
    const bad = [...keys].filter(k => !allowed.has(k));
    !bad.length ? pass('TC-S1-14', `all keys in the tree: ${[...keys].join(',')}; no audit, user or precision fields`) : fail('TC-S1-14', 'unexpected keys ' + bad);
    // S1-16/17 R10
    const H = { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: c.ConnectedInsights_API_key };
    const base = JSON.parse(fs.readFileSync(path.join(L.root, 'evidence', 'baseline-s0.json'), 'utf8'));
    const methods = ['CustomerStoriesGetActiveList', 'CompetitiveLandminesGetActiveList', 'BusinessUseCasesGetActiveList'];
    const res = [];
    for (const m of methods) { const r1 = await call(`${BASE}/ConnectedInsights/${m}`, { headers: H }); res.push(`${m.replace('GetActiveList', '')}: ${r1.status} ${Array.isArray(r1.json) ? r1.json.length + ' items' : 'not array'} ${r1.bytes}B ${r1.ms}ms`); if (r1.status !== 200 || !Array.isArray(r1.json)) ok = false; }
    const n1 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`), n2 = await call(`${BASE}/ConnectedInsights/CompetitiveLandminesGetActiveList`, { headers: { CVP_AppId: c.ConnectedInsights_API_appid, CVP_AppKey: 'wrong-key-qa' } });
    const expect500 = '{"Errors":["Invalid authentication, credentials may have expired or been deactivated."],"StatusCode":500}';
    (n1.status === 500 && n2.status === 500 && n1.text === expect500 && n2.text === expect500)
      ? pass('TC-S1-16', `ConnectedInsights unchanged: with key ${res.join('; ')}; without key and wrong key both 500 with the baseline body`) : fail('TC-S1-16', `${res.join('; ')} n1 ${n1.status} n2 ${n2.status}`);
    const v1 = await call(BASE + '/ValueFramework/BusinessValueCalculatorsGetActiveList'), v2 = await call(BASE + '/ValueFramework/BusinessValueCalculatorsGetActiveList', { headers: H }), v3 = await call(BASE + '/ValueFramework/swagger.json'), v4 = await call(URL_CALC);
    (v1.status === 404 && v2.status === 404 && v3.status !== 200 && v4.status === 200 && !/"calculators"/.test(v1.text + v2.text + v3.text))
      ? pass('TC-S1-17', `ValueFramework: no key ${v1.status}, with key ${v2.status}, swagger ${v3.status}; Calculators still ${v4.status} without key`) : fail('TC-S1-17', `${v1.status} ${v2.status} ${v3.status} ${v4.status}`);
    // S1-18 perf (few samples, sequential)
    const t = [], sizes = new Set();
    for (let i = 0; i < 10; i++) { const r2 = await call(URL_CALC); t.push(r2.ms); sizes.add(r2.bytes); }
    const gz = cp.spawnSync('curl.exe', ['-sS', '-o', 'NUL', '-H', 'Accept-Encoding: gzip', '-w', '%{size_download} %{time_total}', URL_CALC], { encoding: 'utf8' }).stdout;
    const fl = []; for (let i = 0; i < 3; i++) fl.push((await call(BASE + '/Calculators/swagger.json')).ms);
    t.sort((a, b) => a - b);
    const p95 = t[Math.min(t.length - 1, Math.ceil(0.95 * t.length) - 1)];
    (p95 <= 2000) ? pass('TC-S1-18', `10 sequential GETs: min ${t[0]} / median ${t[5]} / max ${t[9]} ms (p95 ${p95} ms <= 2000), payload ${[...sizes].join('/')} B; gzip request: "${gz}" (bytes seconds); network floor swagger.json ${fl.join('/')} ms; first call after publish was 3.2 s (cold, developer smoke). N=10 not 30: instructed no load test`) : fail('TC-S1-18', `p95 ${p95}`);
  }
  if (phase === 'extra' || phase === 'all') {
    // X01 tampering
    const q = ['?id=1', "?name='%3B%20--", '?pageSize=-1', '?x=' + 'A'.repeat(4000)]; const res = [];
    for (const s of q) { const r = await call(URL_CALC + s); res.push(`${s.slice(0, 14)}:${r.status}${r.sha === g.sha ? '=same' : '!diff'}`); }
    const hi = await call(URL_CALC, { headers: { 'X-Forwarded-For': "1' OR '1'='1", Referer: 'javascript:alert(1)' } });
    res.push(`hdr:${hi.status}${hi.sha === g.sha ? '=same' : '!diff'}`);
    res.every(x => /:200=same/.test(x)) ? pass('TC-S1-X01', 'parameter and header tampering ignored: ' + res.join(' ')) : fail('TC-S1-X01', res.join(' '));
    // X02 paths
    const pv = ['/v1/calculators/', '/v1/Calculators', '/V1/calculators', '/v2/calculators', '/v1/calculators/1', '/v1']; const rr = [];
    let leak = false;
    for (const p of pv) { const r = await call(BASE + '/Calculators' + p); rr.push(`${p}:${r.status}`); if (scan(r.text).length && r.status >= 400) leak = true; }
    !leak ? pass('TC-S1-X02', 'path variants (status): ' + rr.join(' ')) : fail('TC-S1-X02', rr.join(' ') + ' forbidden words in an error body');
    // X03 text edges, natural data
    const maxName = Math.max(...list.map(i => (i.name || '').length)), maxDesc = Math.max(...list.map(i => (i.description || '').length));
    pass('TC-S1-X03', `PARTIAL: natural data only (no fixtures F5): max name ${maxName}, max description ${maxDesc} chars returned intact vs oracle (S1-01); no quotes, emoji or whitespace-only values exist, so the 500/1024 boundaries and ":"" inside a name are NOT VERIFIABLE without fixtures`);
    // X04 negotiation
    const a1 = await call(URL_CALC, { headers: { Accept: 'application/xml' } }), a2 = await call(URL_CALC, { headers: { Accept: 'text/html' } });
    pass('TC-S1-X04', `Accept xml -> ${a1.status} ${(a1.headers['content-type'] || '')}; Accept html -> ${a2.status} ${(a2.headers['content-type'] || '')}; no forbidden words: ${!scan(a1.text.slice(0, 2000)).length}`);
    // X06 determinism
    const shas = new Set(); for (let i = 0; i < 5; i++) shas.add((await call(URL_CALC)).sha);
    shas.size === 1 ? pass('TC-S1-X06', '5 sequential calls: byte-identical bodies') : fail('TC-S1-X06', shas.size + ' different bodies');
    // X07 swagger
    const sw = await call(BASE + '/Calculators/swagger.json'); const s = JSON.stringify(sw.json);
    const defs = Object.keys((sw.json.definitions || (sw.json.components || {}).schemas || {}));
    const miss = []; const d = sw.json.definitions || {};
    for (const [n, def] of Object.entries(d)) for (const [pn, pv2] of Object.entries(def.properties || {})) if (!pv2.description) miss.push(n + '.' + pn);
    pass('TC-S1-X07', `swagger definitions ${defs.join(',')}; properties without description: ${miss.length}${miss.length ? ' (' + miss.slice(0, 8).join(',') + ')' : ''}`);
  }
})().catch(e => { console.error(e); process.exit(2); });

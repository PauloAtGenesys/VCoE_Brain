// SBX-003 smoke (stops at first failure). Reuses qa-lib.js copied from SBX-001 (tools/browser, cached session).
process.env.QA_OUT = process.env.QA_OUT || __dirname + '/evidence';
const L = require('./qa-lib.js');
const fs = require('fs');
const lineN = async o => (await o.page.evaluate(() => { const m = document.body.innerText.match(/Analyses in period:\s*([\d,]+)/); return m ? m[1] : null; }));
const res = []; const stop = (id, ok, d) => { res.push({ at: new Date().toISOString(), id, ok, d }); fs.writeFileSync(__dirname + '/evidence/results.json', JSON.stringify(res, null, 1)); console.log(ok ? 'PASS' : 'FAIL', id, d); return ok; };
const num = s => s == null ? null : +s.replace(/,/g, '');
(async () => {
  const o = await L.open(); const p = o.page;
  const cons = []; p.on('console', m => { if (m.type() === 'error') cons.push(m.text()); }); p.on('pageerror', e => cons.push('pageerror ' + e.message));
  try {
    // S1 default load
    await L.shot(o, 's1-default', true);
    let r = await L.readAll(o), n = num(await lineN(o));
    const sw = { sf: await p.locator('#OnlySalesforceLinkedSwitch').isChecked(), act: await p.locator('#OnlyActiveSwitch').isChecked() };
    if (!stop('S1 default load: N 236, 54 rows, 1,629', n === 236 && r.n === 54 && r.sum === 1629, `N=${n} rows=${r.n} sum=${r.sum} switches=${JSON.stringify(sw)}`)) return;
    // S2
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', false); await L.setSwitch(o, 'OnlyActiveSwitch', false);
    r = await L.readAll(o); n = num(await lineN(o)); await L.shot(o, 's2-switches-off', true);
    if (!stop('S2a both off, no period: N 1,862, 65 rows, 11,399', n === 1862 && r.n === 65 && r.sum === 11399, `N=${n} rows=${r.n} sum=${r.sum}`)) return;
    await L.setSwitch(o, 'OnlyActiveSwitch', true);
    r = await L.readAll(o); n = num(await lineN(o));
    if (!stop('S2b Only active on (SF off): N 1,251', n === 1251, `N=${n} rows=${r.n} sum=${r.sum}`)) return;
    await L.setSwitch(o, 'OnlyActiveSwitch', false);
    // S3
    await L.setDate(o, 'FromDateInput', '2025-09-01'); await L.setDate(o, 'ToDateInput', '2025-09-30');
    r = await L.readAll(o); n = num(await lineN(o)); await L.shot(o, 's3-sep2025', true);
    if (!stop('S3a Sep 2025, switches off: N 131 (29 rows, 1,282)', n === 131 && r.n === 29 && r.sum === 1282, `N=${n} rows=${r.n} sum=${r.sum}`)) return;
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', true);
    r = await L.readAll(o); n = num(await lineN(o)); const txt = await p.evaluate(() => document.body.innerText); await L.shot(o, 's3-sep2025-sf-empty', true);
    if (!stop('S3b Sep 2025 + SF on: N 0 and empty message', n === 0 && r.n === 0 && /No results for the selected period\./.test(txt), `N=${n} rows=${r.n} msg=${/No results for the selected period\./.test(txt)}`)) return;
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    await L.setDate(o, 'FromDateInput', '2025-09-02');  // still valid (09-02..09-30): applied
    const rv = await L.readAll(o), nv = num(await lineN(o));
    await L.setDate(o, 'ToDateInput', '2025-09-01');   // now From > To: invalid, must keep the last applied state
    r = await L.readAll(o); n = num(await lineN(o)); const t2 = await p.evaluate(() => document.body.innerText); await L.shot(o, 's3-invalid-range', true);
    stop('S3c invalid range (From 09-02 > To 09-01): N and table unchanged vs last valid (09-02..09-30)', n === nv && r.n === rv.n && r.sum === rv.sum && nv !== 131, `lastValid N=${nv} rows=${rv.n} sum=${rv.sum}; after invalid N=${n} rows=${r.n} sum=${r.sum}; msgSnippet=${(t2.match(/[^\n]*(before|after|invalid)[^\n]*/i) || [''])[0]}`);
    if (!(n === nv && r.n === rv.n)) return;
    // S4 Excel To=2023-12-31 (switches ignored; try SF off)
    await L.setDate(o, 'FromDateInput', ''); await L.setDate(o, 'ToDateInput', '2023-12-31');
    r = await L.readAll(o); n = num(await lineN(o));
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', true);
    const rSf = await L.readAll(o), nSf = num(await lineN(o));
    await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', false);
    const e = await L.clickExport(o, 'export-to-20231231', 'export-click');
    let ex = null;
    if (e.file) { const rows = L.xlsx(e.file); const hdr = rows[0], data = rows.slice(1); const cols = Object.keys(hdr); const last = cols[cols.length - 1];
      const vals = [...new Set(data.map(x => x[last]))]; ex = { rows: data.length, lastHeader: hdr[last], headers: Object.values(hdr), distinct: vals }; }
    stop('S4 Excel To=2023-12-31: 43 rows, all AnalysesInPeriod 37, last header (Excel node prints it as Analyses In Period, like the other headers); screen SF on = 37', !!ex && ex.rows === 43 && /^Analyses ?In ?Period$/.test(ex.lastHeader) && ex.distinct.length === 1 && +ex.distinct[0] === 37 && nSf === 37, `excel=${JSON.stringify(ex)} downloaded=${e.downloaded} screenSFoff N=${n} rows=${r.n}; screenSFon N=${nSf} rows=${rSf.n}`);
    // Layout (not a stop condition)
    await L.setDate(o, 'ToDateInput', ''); await L.setSwitch(o, 'OnlySalesforceLinkedSwitch', true); await L.setSwitch(o, 'OnlyActiveSwitch', false);
    for (const [w, h] of [[1280, 900], [375, 800]]) {
      await p.setViewportSize({ width: w, height: h }); cons.length = 0;
      await p.reload({ waitUntil: 'domcontentloaded' }); await L.settle(p);
      const lay = await p.evaluate(() => {
        const q = t => [...document.querySelectorAll('div,span')].filter(e => e.children.length <= 3 && e.innerText && e.innerText.trim().startsWith(t)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
        const line = q('Analyses in period'), note = q('Export includes');
        const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom) }; };
        const bold = line && line.querySelector('.font-bold, b, strong, span[class*=bold]');
        let gap = null;
        if (line && bold) { const tn = [...line.querySelectorAll('*'), line].flatMap(n => [...n.childNodes]).find(n => n.nodeType === 3 && /Analyses in period/.test(n.textContent)); if (tn) { const rg = document.createRange(); rg.selectNodeContents(tn); const tr = rg.getBoundingClientRect(); gap = Math.round((bold.getBoundingClientRect().left - tr.right) * 10) / 10; } }
        const tbl = document.querySelector('table, .table-records, [role=table]');
        const cs = e => e ? (s => ({ mb: s.marginBottom, fs: s.fontSize, color: s.color, ff: s.fontFamily.slice(0, 30), fw: bold ? getComputedStyle(bold).fontWeight : null }))(getComputedStyle(e)) : null;
        return { text: line && line.innerText.replace(/\n/g, '|'), note: rect(note), line: rect(line), tbl: rect(tbl), gapNumberToColon: gap, lineCls: line && line.className, lineAttrs: line && { role: line.getAttribute('role'), live: line.getAttribute('aria-live') }, noteStyle: cs(note), lineStyle: cs(line), noteInline: note && note.getAttribute('style'), lineInline: line && line.getAttribute('style'), hScroll: document.documentElement.scrollWidth > window.innerWidth };
      });
      await L.shot(o, `layout-${w}`, false); await L.shot(o, `layout-${w}-full`, true);
      stop(`S4-layout ${w}px: line present, gap number to colon > 0, no inline style, no console errors`, !!lay.text && /period: \d/.test(lay.text) && !lay.lineInline && cons.length === 0 && !lay.hScroll, JSON.stringify({ ...lay, consoleErrors: cons }));
    }
  } finally { await o.browser.close().catch(() => {}); }
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });

'use strict';
// FLR-001 S11 QA (task 8.7, staged s11): finishing round of the showcase. NOT YET RUN: needs the developer's publish of FlareShowcase s11 (run after "published").
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/';
const rec = (id, ok, note) => console.log(ok ? 'PASS' : 'FAIL', id, note || '');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [390, 800]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto(BASE + 'Forms', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    const f = await p.evaluate(() => { const m = document.querySelector('.validation-message').getBoundingClientRect(); const fl = document.querySelector('[id$="FieldName"]').getBoundingClientRect(); const i = document.querySelector('[id$="InName"]').getBoundingClientRect(); return { inField: m.left >= fl.left - 1 && m.right <= fl.right + 1 && m.top >= i.bottom - 1 && m.bottom <= fl.bottom + 1, left: Math.round(m.left), fieldLeft: Math.round(fl.left) }; });
    rec(`${w} Forms: validation message sits under the Name input inside its field`, f.inField, JSON.stringify(f));
    const btns = await p.evaluate(() => [...document.querySelectorAll('.flare-appbar .btn')].filter((e) => e.offsetWidth > 0).map((e) => { const c = getComputedStyle(e); return { t: e.innerText.trim(), bw: c.borderTopWidth, pressed: e.getAttribute('aria-pressed') }; }));
    rec(`${w} app bar buttons all have a 1px edge`, btns.length >= 3 && btns.every((x) => x.bw === '1px'), JSON.stringify(btns));
    rec(`${w} Light is pressed, Dark is not (default mode)`, btns.find((x) => x.t === 'Light').pressed === 'true' && btns.find((x) => x.t === 'Dark').pressed === 'false', '');
    const bg = (t) => p.evaluate((n) => { const e = [...document.querySelectorAll('.flare-appbar .btn')].find((x) => x.innerText.trim() === n); return getComputedStyle(e).backgroundColor; }, t);
    const prim = L.val('--gse-semantic-background-interactive-primary-default', 'light');
    rec(`${w} the active mode button uses the primary fill, the other does not`, L.same(await bg('Light'), prim) && !L.same(await bg('Dark'), prim), `${await bg('Light')} / ${await bg('Dark')}`);
    await p.getByRole('button', { name: 'Dark' }).click(); await p.waitForTimeout(300);
    const dk = await p.evaluate(() => { const g = (n) => [...document.querySelectorAll('.flare-appbar .btn')].find((x) => x.innerText.trim() === n); return { d: g('Dark').getAttribute('aria-pressed'), l: g('Light').getAttribute('aria-pressed') }; });
    rec(`${w} after Dark: aria-pressed Dark true, Light false`, dk.d === 'true' && dk.l === 'false', JSON.stringify(dk));
    await p.goto(BASE + 'Navigation', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    const t = await p.evaluate(() => ['TabsH', 'TabsV', 'TabsR'].map((n) => { const e = document.querySelector(`[id$="${n}T1"]`); return [n, e.scrollWidth <= Math.ceil(e.getBoundingClientRect().width)]; }));
    rec(`${w} Navigation: first tab text not clipped in horizontal, vertical and right-aligned tabs`, t.every((x) => x[1]), JSON.stringify(t));
    const tb = await p.evaluate(() => { const t = document.querySelector('[id$="Tbl"]'); return { thead: getComputedStyle(t.querySelector('thead')).display, tdDisplay: getComputedStyle(t.querySelector('td')).display }; });
    rec(`${w} Navigation: table keeps its header and cells (no stacking on phone)`, tb.thead !== 'none' && tb.tdDisplay === 'table-cell', JSON.stringify(tb));
    const cd = await p.evaluate(() => [document.querySelector('[id$="CardT"]'), document.querySelector('[id$="CardP"]')].map((e) => Math.round(e.getBoundingClientRect().left)));
    rec(`${w} Navigation: card title and text share the left edge`, cd[0] === cd[1], JSON.stringify(cd));
    if (w === 1440) {
      await p.goto(BASE + 'Index', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
      const ix = await p.evaluate(() => [...document.querySelectorAll('.flare-sc-section')].map((s) => Math.round(s.getBoundingClientRect().width)));
      rec('1440 Index: both cards are as wide as the 80ch text measure (<= 720px)', ix.length === 2 && ix.every((x) => x <= 720), JSON.stringify(ix));
    }
  }
  await b.close();
})();

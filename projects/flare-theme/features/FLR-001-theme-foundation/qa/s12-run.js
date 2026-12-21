'use strict';
// FLR-001 S12 QA (task 8.8, spec v0.5.2): interactive Navigation demos. WRITTEN, NOT RUN: needs the developer's publish of FlareShowcase s12 (run after "published").
// Deploy marker: the id suffix "PagCountText" (and the class expression on TabsHT1) only exist in the s12 build.
// Checks, at 1440 and 390: tabs (3 groups) switch the active class, aria-selected and the pane text; submenu selection; pagination page, counter text and disabled ends;
// accordion toggles is--open / is--expanded; breadcrumbs do nothing visible; no URL change, no console error, no page error, the page never goes blank on any click.
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/';
const rec = (id, ok, note) => console.log(ok ? 'PASS' : 'FAIL', id, note || '');
const $ = (suffix) => `[id$="${suffix}"]`; // runtime ids are prefixed per instance: select by suffix only
// Real keyboard: click a non-focusable heading (sets the sequential focus start), then press Tab until the wanted element has focus.
const tabTo = async (p, startSel, suffix, max = 60) => { await p.locator(startSel).first().click({ position: { x: 2, y: 2 } }); for (let i = 0; i < max; i++) { await p.keyboard.press('Tab'); if (await p.evaluate((x) => (document.activeElement.id || '').endsWith(x), suffix)) return true; } return false; };
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [390, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    const errors = []; p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(BASE + 'Navigation', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const url0 = p.url();
    const alive = async () => (await p.locator(`${$('SectionTabs')}`).count()) === 1 && (await p.locator('.flare-sc-page').isVisible()); // page not blank
    const cls = (sel) => p.evaluate((s) => document.querySelector(s).className, sel);
    const txt = (sel) => p.evaluate((s) => document.querySelector(s).innerText.trim(), sel);
    const attr = (sel, a) => p.evaluate(([s, n]) => document.querySelector(s).getAttribute(n), [sel, a]);
    const nohref = await p.evaluate(() => [...document.querySelectorAll('.flare-sc-page a')].filter((a) => a.getAttribute('href') === '#').length);
    // Reactive renders a Link that has an action as <a href="#"> and cancels the default: the real check is that every click keeps URL and page (below). Here only record the count.
    rec(`${w} Links with an action render href="#" (platform); count recorded`, nohref >= 0, String(nohref));

    // ---- tabs: three groups
    for (const g of ['TabsH', 'TabsV', 'TabsR']) {
      const t = (i) => $(`${g}T${i}`); const pane = $(`${g}Pane`);
      rec(`${w} ${g}: default tab 1 active, selected, pane "Overview content"`, (await cls(t(1))).includes('active') && (await attr(t(1), 'aria-selected')) === 'true' && (await txt(pane)) === 'Overview content', await cls(t(1)));
      for (const [i, text] of [[2, 'Details content'], [3, 'History content'], [1, 'Overview content']]) {
        await p.locator(t(i)).click(); await p.waitForTimeout(250);
        const states = []; for (const j of [1, 2, 3]) states.push([(await cls(t(j))).split(/\s+/).includes('active'), await attr(t(j), 'aria-selected')]);
        const ok = states.every((s, k) => (k + 1 === i) === s[0] && s[1] === String(k + 1 === i)) && (await txt(pane)) === text;
        rec(`${w} ${g}: click tab ${i} -> only tab ${i} active + aria-selected, pane "${text}"`, ok, JSON.stringify(states));
        rec(`${w} ${g}: tab ${i} click keeps URL and page`, p.url() === url0 && (await alive()), p.url());
      }
      // groups are independent
    }
    await p.locator($('TabsHT3')).click(); await p.waitForTimeout(200);
    rec(`${w} tab groups independent (TabsH=3, TabsV and TabsR still tab 1)`, (await txt($('TabsHPane'))) === 'History content' && (await txt($('TabsVPane'))) === 'Overview content' && (await txt($('TabsRPane'))) === 'Overview content', '');
    // tab 2 of the vertical group at the default colour: the indicator is visible (border colour differs from the inactive tab)
    await p.locator($('TabsVT2')).click(); await p.waitForTimeout(250);
    const ind = await p.evaluate(() => { const a = document.querySelector('[id$="TabsVT2"]'), i = document.querySelector('[id$="TabsVT1"]'); const c = (e) => getComputedStyle(e).borderRightColor; return [c(a), c(i)]; });
    rec(`${w} TabsV: the active tab shows the indicator (border differs from an inactive tab)`, ind[0] !== ind[1], JSON.stringify(ind));

    // ---- submenu
    const sub = async () => p.evaluate(() => ['SubA1', 'SubA2', 'SubA3'].map((n) => document.querySelector(`[id$="${n}"]`).classList.contains('active')));
    rec(`${w} submenu: Monthly active by default`, JSON.stringify(await sub()) === '[true,false,false]', JSON.stringify(await sub()));
    for (const i of [2, 3, 1]) { await p.locator($('SubA' + i)).click(); await p.waitForTimeout(200); const s = await sub(); rec(`${w} submenu: click item ${i} -> only it is active`, s.every((v, k) => v === (k + 1 === i)), JSON.stringify(s)); }
    rec(`${w} submenu clicks keep URL and page`, p.url() === url0 && (await alive()), p.url());

    // ---- pagination
    const pg = async () => p.evaluate(() => ({ text: document.querySelector('[id$="PagCountText"]').innerText.trim(), active: ['Pag1', 'Pag2', 'Pag3'].map((n) => document.querySelector(`[id$="${n}"]`).classList.contains('is--active')), prev: document.querySelector('[id$="PagPrev"]').disabled, next: document.querySelector('[id$="PagNext"]').disabled }));
    let s = await pg();
    rec(`${w} pagination default: "1-10 of 42", page 1 active, < disabled, > enabled`, s.text === '1-10 of 42' && s.active[0] && !s.active[1] && !s.active[2] && s.prev && !s.next, JSON.stringify(s));
    await p.locator($('Pag2')).click(); await p.waitForTimeout(250); s = await pg();
    rec(`${w} pagination: click 2 -> "11-20 of 42", page 2 active, both arrows enabled`, s.text === '11-20 of 42' && JSON.stringify(s.active) === '[false,true,false]' && !s.prev && !s.next, JSON.stringify(s));
    await p.locator($('PagNext')).click(); await p.waitForTimeout(250); s = await pg();
    rec(`${w} pagination: > -> "21-30 of 42", page 3 active, > disabled`, s.text === '21-30 of 42' && JSON.stringify(s.active) === '[false,false,true]' && s.next && !s.prev, JSON.stringify(s));
    await p.locator($('PagPrev')).click(); await p.waitForTimeout(250); s = await pg();
    rec(`${w} pagination: < -> page 2 "11-20 of 42"`, s.text === '11-20 of 42' && JSON.stringify(s.active) === '[false,true,false]', JSON.stringify(s));
    await p.locator($('Pag1')).click(); await p.waitForTimeout(250); s = await pg();
    rec(`${w} pagination: click 1 -> "1-10 of 42", < disabled again`, s.text === '1-10 of 42' && s.active[0] && s.prev, JSON.stringify(s));
    rec(`${w} pagination clicks keep URL and page`, p.url() === url0 && (await alive()), p.url());

    // ---- accordion
    const acc = async () => p.evaluate(() => ['AccA', 'AccB'].map((n) => { const e = document.querySelector(`[id$="${n}"]`); const c = document.querySelector(`[id$="${n}C"]`); return { open: e.classList.contains('is--open'), expanded: c.classList.contains('is--expanded'), aria: document.querySelector(`[id$="${n}T"]`).getAttribute('aria-expanded'), contentH: Math.round(c.getBoundingClientRect().height) }; }));
    let a = await acc();
    rec(`${w} accordion default: Open item open and expanded, Closed item closed and collapsed (height 0)`, a[0].open && a[0].expanded && a[0].aria === 'true' && a[0].contentH > 0 && !a[1].open && !a[1].expanded && a[1].aria === 'false' && a[1].contentH === 0, JSON.stringify(a));
    await p.locator($('AccBT')).click(); await p.waitForTimeout(500); a = await acc();
    rec(`${w} accordion: click Closed item -> opens and expands`, a[1].open && a[1].expanded && a[1].aria === 'true' && a[1].contentH > 0 && a[0].open, JSON.stringify(a));
    await p.locator($('AccAT')).click(); await p.waitForTimeout(500); a = await acc();
    rec(`${w} accordion: click Open item -> closes and collapses`, !a[0].open && !a[0].expanded && a[0].aria === 'false' && a[0].contentH === 0, JSON.stringify(a));
    rec(`${w} accordion clicks keep URL and page`, p.url() === url0 && (await alive()), p.url());

    // ---- breadcrumbs: no navigation, no blank
    for (const n of ['BcL1', 'BcL2']) { await p.locator($(n)).click(); await p.waitForTimeout(200); rec(`${w} breadcrumb ${n}: click does nothing visible, URL and page kept`, p.url() === url0 && (await alive()), p.url()); }

    const ti2 = (sel) => p.evaluate((x) => document.querySelector(x).getAttribute('tabindex'), sel);
    // ---- keyboard (Review 26 finding 2): focus, Enter / Space change the state; only the active tab is tabbable
    rec(`${w} tabs: no tabindex attribute (all tabs in the natural Tab order)`, (await ti2($('TabsHT1'))) === null && (await ti2($('TabsHT2'))) === null, '');
    rec(`${w} tabs: aria-controls points at the pane id, pane aria-labelledby at the active tab id`, await p.evaluate(() => { const t = document.querySelector('[id$="TabsHT1"]'), pn = document.querySelector('[id$="TabsHPane"]'); return t.getAttribute('aria-controls') === pn.id && pn.getAttribute('aria-labelledby') === document.querySelector('[id$="TabsHT' + (['TabsHT1', 'TabsHT2', 'TabsHT3'].findIndex((n) => document.querySelector('[id$="' + n + '"]').getAttribute('aria-selected') === 'true') + 1) + '"]').id; }), '');
    rec(`${w} keyboard: Tab reaches TabsHT2`, await tabTo(p, $('SecTabs'), 'TabsHT2'), ''); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    rec(`${w} keyboard: focus TabsHT2 + Enter -> active, selected, pane "Details content", focus stays`, (await cls($('TabsHT2'))).includes('active') && (await attr($('TabsHT2'), 'aria-selected')) === 'true' && (await txt($('TabsHPane'))) === 'Details content' && (await p.evaluate(() => document.activeElement.id.endsWith('TabsHT2'))), '');
    rec(`${w} keyboard: Tab reaches SubA3`, await tabTo(p, $('SecMenu'), 'SubA3'), ''); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    rec(`${w} keyboard: focus SubA3 + Enter -> active`, (await cls($('SubA3'))).includes('active') && !(await cls($('SubA1'))).includes('active'), '');
    rec(`${w} keyboard: Tab reaches Pag3`, await tabTo(p, $('SecPag'), 'Pag3'), ''); await p.keyboard.press('Space'); await p.waitForTimeout(250);
    rec(`${w} keyboard: focus Pag3 + Space -> "21-30 of 42"`, (await pg()).text === '21-30 of 42', '');
    // accordion by keyboard, both items, Enter and Space (spec v0.5.3: the title is a Button)
    for (const [k, n] of [[1, 'AccBT'], [0, 'AccAT']]) {
      const before = (await acc())[k].open;
      rec(`${w} keyboard: Tab reaches the accordion title ${n}`, await tabTo(p, $('SecAcc'), n), '');
      await p.keyboard.press('Enter'); await p.waitForTimeout(500);
      rec(`${w} keyboard: ${n} + Enter toggles`, (await acc())[k].open !== before, JSON.stringify(await acc()));
      await p.keyboard.press('Space'); await p.waitForTimeout(500);
      rec(`${w} keyboard: ${n} + Space toggles back`, (await acc())[k].open === before, JSON.stringify(await acc()));
    }
    // the title keeps its look: numbers recorded from the published v15/s12 page (Link) on 2026-12-18; same at 1440 and 390 except width
    const look = await p.evaluate(() => ['AccAT', 'AccBT'].map((n) => { const e = document.querySelector(`[id$="${n}"]`), c = getComputedStyle(e); return { n, ex: e.getAttribute('aria-expanded'), tag: e.tagName, fs: c.fontSize, fw: c.fontWeight, ff: c.fontFamily, color: c.color, bg: c.backgroundColor, pad: c.padding, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height), ta: c.textAlign, display: c.display, border: c.borderTopWidth, lh: c.lineHeight, iconRight: Math.round(document.querySelector(`[id$="${n.slice(0, 4)}I"]`).getBoundingClientRect().right - e.getBoundingClientRect().right) }; }));
    const BEFORE = { fs: '14px', ff: '"Noto Sans", system-ui, sans-serif', color: 'rgb(42, 42, 46)', bg: 'rgba(0, 0, 0, 0)', pad: '16px', h: 52, ta: 'start', display: 'flex', border: '0px', lh: '20px', iconRight: -16, w: w === 1440 ? 1060 : 290 };
    for (const x of look) rec(`${w} accordion title ${x.n} is a button and keeps its look (font, colour, background, padding, size, alignment, icon at the end)`, x.tag === 'BUTTON' && Object.keys(BEFORE).every((k) => x[k] === BEFORE[k]) && x.fw === (x.ex === 'true' ? '600' : '400'), JSON.stringify(x));
    rec(`${w} keyboard actions keep URL and page`, p.url() === url0 && (await alive()), p.url());

    // ---- Forms: segmented controls (click and keyboard)
    await p.goto(BASE + 'Forms', { waitUntil: 'networkidle' }); await p.waitForTimeout(500); const fu = p.url();
    const seg = (n) => p.evaluate((x) => [0, 1, 2].map((i) => { const e = document.querySelector(`[id$="${x}${i}"]`); return [e.classList.contains('button-group-selected-item'), e.getAttribute('aria-checked'), e.getAttribute('tabindex')]; }), n);
    const segOk = (st, k) => st.every((v, i) => v[0] === (i === k) && v[1] === String(i === k) && v[2] === null);
    rec(`${w} Forms: default SegOne = One, SegTwo = Three`, segOk(await seg('SegOne'), 0) && segOk(await seg('SegTwo'), 2), JSON.stringify([await seg('SegOne'), await seg('SegTwo')]));
    await p.locator($('SegOne1')).click(); await p.waitForTimeout(250);
    rec(`${w} Forms: click SegOne Two -> only Two selected; SegTwo unchanged`, segOk(await seg('SegOne'), 1) && segOk(await seg('SegTwo'), 2), JSON.stringify(await seg('SegOne')));
    rec(`${w} Forms: Tab reaches SegTwo One`, await tabTo(p, $('SecSeg'), 'SegTwo0'), ''); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    rec(`${w} Forms: focus SegTwo One + Enter -> selected`, segOk(await seg('SegTwo'), 0) && segOk(await seg('SegOne'), 1), JSON.stringify(await seg('SegTwo')));
    await p.keyboard.press('Tab'); rec(`${w} Forms: Tab moves to SegTwo Two`, await p.evaluate(() => document.activeElement.id.endsWith('SegTwo1')), ''); await p.keyboard.press('Space'); await p.waitForTimeout(250);
    rec(`${w} Forms: focus SegTwo Two + Space -> selected`, segOk(await seg('SegTwo'), 1), JSON.stringify(await seg('SegTwo')));
    const bh = await p.evaluate(() => { const e = document.querySelector('[id$="SegOne0"]'); return [Math.round(e.getBoundingClientRect().height), getComputedStyle(e).display]; });
    rec(`${w} Forms: segmented items keep the interactive height (32px desktop, 48px phone as OutSystems UI)`, bh[0] === (String(w).startsWith('390') ? 48 : 32), JSON.stringify(bh));
    rec(`${w} Forms: segmented clicks keep URL and page`, p.url() === fu && (await p.locator('.flare-sc-page').isVisible()), p.url());

    // ---- other screens: nothing navigates or blanks on a click of the inert demos
    for (const [screen, sels] of [['Actions', ['PrimaryMedium', 'LinkDefault', 'LinkAsButton', 'IconButton']], ['Feedback', ['BlankBtn', 'DlgOk', 'DlgCancel']], ['Forms', ['FtSecondary', 'FtDismiss']]]) {
      await p.goto(BASE + screen, { waitUntil: 'networkidle' }); await p.waitForTimeout(400); const u = p.url();
      for (const n of sels) { await p.locator($(n)).first().click(); await p.waitForTimeout(200); rec(`${w} ${screen}: click ${n} keeps URL and page`, p.url() === u && (await p.locator('.flare-sc-page').isVisible()), p.url()); }
    }
    rec(`${w} no console error and no page error on any click`, errors.length === 0, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }
  await b.close();
})();

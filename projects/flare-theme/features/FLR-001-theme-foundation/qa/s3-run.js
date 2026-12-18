'use strict';
// ADAPTED 2026-12-18 (round 8.7): below 744px the menu is closed on load; the check opens it with Menu, then asserts fixed. Run 2026-12-18 against live v14: no FAIL.
// FLR-001 S3 QA: layout shell at 1440 and 375, grid, app bar, side nav, collapse, DOM and keyboard. Anonymous showcase, no credentials.
const path = require('path'); const fs = require('fs'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const URL = 'https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Shell';
const res = []; const rec = (id, ok, note) => { res.push({ id, ok, note }); console.log(ok ? 'PASS' : 'FAIL', id, note || ''); };
const ev = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s); const cs = (e) => e && getComputedStyle(e); const r = (e) => e && e.getBoundingClientRect();
  const grid = q('.flare-grid'); const g = cs(grid); const cells = [...grid.children];
  const bar = q('.flare-appbar'), nav = q('.flare-sidenav'), main = q('.flare-layout-main');
  return { cols: g.gridTemplateColumns.split(' ').length, colGap: g.columnGap, padL: g.paddingLeft, padR: g.paddingRight, cells: cells.length,
    barH: bar && r(bar).height, navW: nav && Math.round(r(nav).width), navPos: nav && cs(nav).position, mainW: main && Math.round(r(main).width), mainL: main && Math.round(r(main).left),
    docW: document.documentElement.clientWidth, scrollW: document.documentElement.scrollWidth,
    bodyBg: cs(q('.flare-layout-app')).backgroundColor, hasHeader: !!q('header.flare-appbar'), hasNav: !!q('nav[aria-label]'), hasMain: !!q('main'), ulLi: !!q('[role=list].flare-sidenav-list [role=listitem]'), liChildren: [...document.querySelectorAll('[role=listitem]')].map((e) => e.tagName).join(',') };
});
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h, name] of [[1440, 900, 'desktop'], [375, 812, 'mobile']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForSelector('.flare-appbar');
    const d = await ev(p); console.log(name, JSON.stringify(d));
    if (name === 'desktop') {
      rec('CS-50 grid 12 cols', d.cols === 12 && d.cells === 12, `${d.cols} cols`);
      rec('CS-50 gutter 16 / margin 24', d.colGap === '16px', `${d.colGap} (section padding replaces the grid margin, spec v0.5)`);
      rec('CS-51 app bar 64px', d.barH === 64, String(d.barH));
      rec('CS-51 side nav 280px', d.navW === 280, String(d.navW));
      rec('LANDMARKS header/nav/main', d.hasHeader && d.hasNav && d.hasMain, '');
      rec('DOM ul>li', d.ulLi, d.liChildren);
      rec('page colour tonal subtle', L.same(d.bodyBg, L.val('--gse-semantic-background-container-page-tonalSubtle', 'light')), d.bodyBg);
      await p.screenshot({ path: path.join(__dirname, '../evidence/s3-desktop.png') });
      // wide
      await p.getByRole('button', { name: 'Two levels' }).click(); await p.waitForTimeout(300);
      const w2 = await ev(p); rec('CS-51 side nav 580px', w2.navW === 580, String(w2.navW));
      await p.getByRole('button', { name: 'Two levels' }).click(); await p.waitForTimeout(200);
      // collapse
      const before = (await ev(p)).mainW;
      await p.getByRole('button', { name: 'Menu' }).click(); await p.waitForTimeout(300);
      const c = await p.evaluate(() => ({ nav: !!document.querySelector('.flare-sidenav'), mainW: Math.round(document.querySelector('.flare-layout-main').getBoundingClientRect().width), mainL: Math.round(document.querySelector('.flare-layout-main').getBoundingClientRect().left) }));
      rec('CS-53 collapsed hidden, content widens', !c.nav && c.mainW === before + 280 && c.mainL === 0, `nav ${c.nav}, main ${before} -> ${c.mainW}`);
      await p.screenshot({ path: path.join(__dirname, '../evidence/s3-collapsed.png') });
      await p.getByRole('button', { name: 'Menu' }).click(); await p.waitForTimeout(200);
      // keyboard: tab to nav items, activate with Enter
      await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
      const foc = []; for (let i = 0; i < 4; i++) { foc.push(await p.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.innerText || '').trim().slice(0, 12) + ':' + (getComputedStyle(a).outlineStyle); })); await p.keyboard.press('Tab'); }
      rec('KB nav items focusable', foc.some((x) => /^A:(Colours|Typography|Shell)/.test(x)), foc.join(' | '));
      const item = p.locator('.flare-sidenav-item', { hasText: 'Shell' }); await item.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      const act = await p.evaluate(() => [...document.querySelectorAll('.flare-sidenav-item-active')].map((e) => e.innerText.trim() + ':' + e.getAttribute('aria-current')).join(','));
      rec('KB Enter activates item (aria-current)', /Shell:page/.test(act), act);
      // dark mode
      await p.evaluate(() => document.documentElement.setAttribute('flare-mode', 'dark')); await p.waitForTimeout(200);
      const dk = await p.evaluate(() => { const a = document.querySelector('.flare-sidenav-item-active'); const s = getComputedStyle(a); const bar = getComputedStyle(document.querySelector('.flare-appbar')); return [s.color, s.backgroundColor, bar.backgroundColor, bar.color]; });
      rec('DARK active item contrast', L.ratio(dk[0], dk[1]) >= 4.5, L.ratio(dk[0], dk[1]).toFixed(2) + ' ' + dk.join(' '));
      rec('DARK app bar contrast', L.ratio(dk[3], dk[2]) >= 4.5, L.ratio(dk[3], dk[2]).toFixed(2));
      await p.screenshot({ path: path.join(__dirname, '../evidence/s3-dark.png') });
    } else {
      rec('CS-52 mobile 4 cols', d.cols === 4, `${d.cols}`);
      rec('CS-52 gutter 12 / margin 24', d.colGap === '12px', `${d.colGap} (section padding replaces the grid margin, spec v0.5)`);
      rec('CS-52 no horizontal scroll', d.scrollW <= d.docW, `${d.scrollW} vs ${d.docW}`);
      rec('CS-52 app bar 64px', d.barH === 64, String(d.barH));
      rec('mobile menu is closed on load', d.navW === null || d.navW === 0 || d.navPos === null, `${d.navPos} w=${d.navW}`);
      await p.getByRole('button', { name: 'Menu' }).click(); await p.waitForSelector('.flare-sidenav', { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300);
      const d2 = await ev(p);
      rec('mobile side nav overlays (fixed) once opened with Menu', d2.navPos === 'fixed', `${d2.navPos} w=${d2.navW}`);
      await p.screenshot({ path: path.join(__dirname, '../evidence/s3-mobile.png') });
    }
    await ctx.close();
  }
  rec('CONSOLE', errs.length === 0, errs.slice(0, 3).join(' | '));
  fs.writeFileSync(path.join(__dirname, 'results-s3.json'), JSON.stringify(res, null, 1)); await b.close();
})();

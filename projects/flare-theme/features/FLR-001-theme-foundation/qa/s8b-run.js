'use strict';
// FLR-001 S8b/S8c QA (spec v0.5): LayoutShowcase (app bar with Light/Dark, side nav as the only menu). Anonymous Dev pages.
// ADAPTED FOR v0.5, NOT YET RUN: validate after the developer publishes s10.
const path = require('path'); const L = require('./lib');
const { chromium } = require(path.resolve(L.ROOT, '../../tools/browser/node_modules/playwright'));
const BASE = 'https://gcsi-dev.outsystemsenterprise.com';
const rec = (id, ok, note) => console.log(ok ? 'PASS' : 'FAIL', id, note || '');
const EV = path.join(L.ROOT, 'features/FLR-001-theme-foundation/evidence');
const all = ['Index', 'Colours', 'Typography', 'Foundations', 'Shell', 'Icons', 'Actions', 'Forms', 'Navigation', 'Feedback'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage();
  let errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
  const items = () => p.locator('.flare-layout-app .flare-sidenav .flare-sidenav-item');
  for (const s of all) {
    errs = [];
    await p.goto(`${BASE}/FlareShowcase/${s}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const labels = await items().allInnerTexts();
    rec(`${s}: menu lists 10 screens`, JSON.stringify(labels.map((x) => x.trim())) === JSON.stringify(all), labels.length);
    const act = await p.locator('.flare-sidenav-item-active').allInnerTexts();
    rec(`${s}: only ${s} is active`, act.length === 1 && act[0].trim() === s, JSON.stringify(act));
    const g = await p.evaluate(() => { const n = document.querySelector('.flare-sidenav').getBoundingClientRect(); const m = document.querySelector('.flare-layout-main').getBoundingClientRect(); return { navW: n.width, mainLeft: m.left, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, btns: [...document.querySelectorAll('.flare-appbar .btn')].map((x) => x.innerText.trim()) }; });
    rec(`${s}: menu 280 wide, content right of it, no h-scroll, app bar has Menu, Light, Dark, Two levels`, g.navW === 280 && g.mainLeft >= 280 && g.sw <= g.cw && JSON.stringify(g.btns) === JSON.stringify(['Menu', 'Light', 'Dark', 'Two levels']), JSON.stringify(g));
    rec(`${s}: no console errors`, errs.length === 0, errs.join('|'));
  }
  await p.goto(`${BASE}/FlareShowcase/Index`, { waitUntil: 'networkidle' });
  for (const s of all) {
    await items().filter({ hasText: new RegExp(`^\\s*${s}\\s*$`) }).first().click().catch(() => {});
    await p.waitForURL(new RegExp('/FlareShowcase/' + s), { timeout: 15000 }).catch(() => {}); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    rec(`menu click -> ${s}`, p.url().includes(`/FlareShowcase/${s}`), p.url());
  }
  rec('Index has no link list', (await p.goto(`${BASE}/FlareShowcase/Index`, { waitUntil: 'networkidle' }), await p.locator('.flare-sc-page a').count()) === 0);
  await p.getByRole('button', { name: 'Two levels' }).click(); await p.waitForTimeout(300);
  rec('Two levels widens the menu', (await p.locator('.flare-sidenav').evaluate((e) => e.getBoundingClientRect().width)) > 280);
  await p.getByRole('button', { name: 'Menu' }).click(); await p.waitForTimeout(300);
  rec('Menu hides the side nav', (await p.locator('.flare-sidenav').count()) === 0 || !(await p.locator('.flare-sidenav').isVisible()));
  await p.goto(`${BASE}/FlareShowcase/Forms`, { waitUntil: 'networkidle' }); await p.getByRole('button', { name: 'Dark' }).first().click(); await p.waitForTimeout(400);
  const d = await p.evaluate(() => { const n = document.querySelector('.flare-sidenav'); const i = document.querySelector('.flare-sidenav-item'); return { bg: getComputedStyle(n).backgroundColor, fg: getComputedStyle(i).color }; });
  rec('dark: menu surface and text are dark-mode tokens', L.ratio(d.fg, d.bg) >= 4.5, JSON.stringify(d));
  await p.screenshot({ path: path.join(EV, 's8b-Forms-dark.png') });
  await p.setViewportSize({ width: 390, height: 800 }); await p.goto(`${BASE}/FlareShowcase/Colours`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  const m = await p.evaluate(() => ({ nav: !!document.querySelector('.flare-sidenav') && document.querySelector('.flare-sidenav').getBoundingClientRect().width > 0, two: getComputedStyle(document.querySelector('.flare-appbar .btn.flare-sc-hide-narrow')).display, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  rec('390: menu closed on load, Two levels hidden, no h-scroll', !m.nav && m.two === 'none' && m.sw <= m.cw, JSON.stringify(m));
  await p.screenshot({ path: path.join(EV, 's8b-Colours-390.png') });
  await b.close();
})();

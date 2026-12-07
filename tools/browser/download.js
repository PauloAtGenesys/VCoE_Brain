#!/usr/bin/env node
/*
 * Open a page with the cached session, take a screenshot, click a button by visible text and
 * save the file it downloads.
 *
 * Usage: node download.js <url> --click "Export" --out <dir> --name <prefix> [--timeout 180]
 * Writes <prefix>-screen.png and <prefix>.<ext of the suggested filename>.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const HOME = path.join(require('os').homedir(), '.claude', 'tools', 'browser');

const argv = process.argv.slice(2);
const o = { timeout: 180 };
for (let i = 0; i < argv.length; i++) {
  const k = argv[i];
  if (k === '--click') o.click = argv[++i];
  else if (k === '--out') o.out = argv[++i];
  else if (k === '--name') o.name = argv[++i];
  else if (k === '--timeout') o.timeout = +argv[++i];
  else o.url = k;
}
if (!o.url || !o.click || !o.out || !o.name) { console.error('Usage: download.js <url> --click "Text" --out <dir> --name <prefix>'); process.exit(2); }

(async () => {
  fs.mkdirSync(o.out, { recursive: true });
  const host = new URL(o.url).host;
  const state = path.join(HOME, '.auth', `${host}.json`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true,
    storageState: fs.existsSync(state) ? state : undefined });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(o.url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  if (await page.locator('input[type=password]').count()) { console.error('Not logged in: run shot.js on this host first.'); process.exit(4); }
  await page.screenshot({ path: path.join(o.out, `${o.name}-screen.png`), fullPage: true });
  const dlP = page.waitForEvent("download", { timeout: o.timeout * 1000 });
  await page.locator('button.btn-primary, button', { hasText: o.click }).first().click({ timeout: 30000 }).catch(e => console.log('[click-error] ' + e.message));
  await page.waitForTimeout(1500); console.log('[after-click] toast: ' + await page.evaluate(() => document.body.innerText.match(/Preparing file[^\n]*/)?.[0] || 'none'));
  let dl;
  try { dl = await dlP; } catch (e) {
    await page.screenshot({ path: path.join(o.out, `${o.name}-after-click.png`), fullPage: false });
    const toast = await page.evaluate(() => [...document.querySelectorAll(".feedback-message")].map(e => e.innerText).join(" | "));
    console.log("[no-download] toast: " + toast + " | console: " + errors.join(" / "));
    process.exit(5);
  }
  const ext = path.extname(dl.suggestedFilename()) || '.bin';
  const file = path.join(o.out, `${o.name}${ext}`);
  await dl.saveAs(file);
  console.log(`[download] ${dl.suggestedFilename()} -> ${file}`);
  if (errors.length) console.log('[console-errors] ' + errors.join(' / '));
  await browser.close();
})().catch(e => { console.error('[error]', e.message); process.exit(1); });

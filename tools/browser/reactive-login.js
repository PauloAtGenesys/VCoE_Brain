#!/usr/bin/env node
/*
 * Log in to an OutSystems Reactive app's Login screen and cache the session in .auth/<host>.json.
 * Use when the target screen redirects to _error.html ("Registered role required") instead of a login form.
 * Usage: node reactive-login.js https://<host>/<App>/Login
 * Credentials come from config.env (SITE_<ID>_HOST/_USERNAME/_PASSWORD); never printed.
 */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const HOME = path.join(require('os').homedir(), '.claude', 'tools', 'browser');
const url = process.argv[2]; if (!url) { console.error('Usage: reactive-login.js <loginUrl>'); process.exit(2); }
const env = {}; for (const l of fs.readFileSync(path.join(HOME, 'config.env'), 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const host = new URL(url).host;
const id = Object.keys(env).map(k => k.match(/^SITE_(.+)_HOST$/)).find(m => m && host.endsWith(env[m[0]]))?.[1];
const user = id ? env[`SITE_${id}_USERNAME`] : env.DEFAULT_USERNAME, pass = id ? env[`SITE_${id}_PASSWORD`] : env.DEFAULT_PASSWORD;
if (!user || !pass) { console.error('No credentials in config.env for ' + host); process.exit(3); }
(async () => {
  const browser = await chromium.launch(); const ctx = await browser.newContext(); const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  const p = page.locator('input[type=password]'); await p.waitFor({ state: 'visible', timeout: 60000 });
  await page.locator('input[type=text], input[type=email]').first().fill(user); await p.fill(pass);
  await Promise.all([page.waitForURL(u => !/\/Login/i.test(u.pathname), { timeout: 60000 }).catch(() => {}),
    page.locator('button:has-text("Login"), button[type=submit]').first().click()]);
  await page.waitForTimeout(2000);
  if (/\/Login/i.test(new URL(page.url()).pathname)) { console.error('[error] still on login page: ' + await page.evaluate(() => [...document.querySelectorAll('.feedback-message')].map(e => e.innerText).join(' | '))); process.exit(4); }
  fs.mkdirSync(path.join(HOME, '.auth'), { recursive: true });
  await ctx.storageState({ path: path.join(HOME, '.auth', `${host}.json`) });
  console.log('[auth] logged in, session saved for ' + host + ' -> ' + page.url()); await browser.close();
})().catch(e => { console.error('[error]', e.message); process.exit(1); });

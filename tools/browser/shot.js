#!/usr/bin/env node
/*
 * Headless browser helper: authenticated screenshots of any site.
 *
 * Usage:
 *   node ~/.claude/tools/browser/shot.js <url> --out <dir> [--name <prefix>]
 *        [--full] [--width 1440] [--height 900] [--wait-text "text"] [--wait <css>]
 *        [--click "text"]... [--shot-selector <css>] [--dump] [--relogin] [--headed]
 *
 * - Credentials come from ~/.claude/tools/browser/config.env (never printed).
 * - The session is cached per host in ~/.claude/tools/browser/.auth/<host>.json,
 *   so later runs skip the login.
 * - --click "text" clicks the first visible element with that text (in order) and waits.
 * - --shot-selector <css> also saves a screenshot of every element matching <css>.
 * - --dump writes <name>.html and <name>.txt (visible text) for analysis.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HOME = path.join(require('os').homedir(), '.claude', 'tools', 'browser');

function parseArgs(argv) {
  const a = { clicks: [], width: 1440, height: 900, name: 'shot' };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = () => argv[++i];
    if (k === '--out') a.out = v();
    else if (k === '--name') a.name = v();
    else if (k === '--full') a.full = true;
    else if (k === '--width') a.width = +v();
    else if (k === '--height') a.height = +v();
    else if (k === '--wait') a.wait = v();
    else if (k === '--wait-text') a.waitText = v();
    else if (k === '--click') a.clicks.push(v());
    else if (k === '--shot-selector') a.shotSelector = v();
    else if (k === '--dump') a.dump = true;
    else if (k === '--relogin') a.relogin = true;
    else if (k === '--headed') a.headed = true;
    else if (!a.url) a.url = k;
  }
  if (!a.url || !a.out) {
    console.error('Usage: shot.js <url> --out <dir> [options]');
    process.exit(2);
  }
  return a;
}

function loadConfig() {
  const file = path.join(HOME, 'config.env');
  const env = {};
  if (!fs.existsSync(file)) return env;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return env;
}

function credsFor(host, env) {
  for (const key of Object.keys(env)) {
    const m = key.match(/^SITE_(.+)_HOST$/);
    if (m && env[key] && host.endsWith(env[key])) {
      const p = `SITE_${m[1]}_`;
      return {
        id: m[1], user: env[p + 'USERNAME'], pass: env[p + 'PASSWORD'],
        loginUrl: env[p + 'LOGIN_URL'], userSel: env[p + 'USER_SELECTOR'],
        passSel: env[p + 'PASS_SELECTOR'], submitSel: env[p + 'SUBMIT_SELECTOR'],
      };
    }
  }
  return { id: 'DEFAULT', user: env.DEFAULT_USERNAME, pass: env.DEFAULT_PASSWORD };
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  // OutSystems Reactive: wait for skeleton/loading widgets to go away
  await page.waitForFunction(() => !document.querySelector('.osui-skeleton, .skeleton, .loading, .feedback-message-loading'),
    null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1200);
}

async function visible(page, sel) {
  const l = page.locator(sel).first();
  return (await l.count()) > 0 && (await l.isVisible().catch(() => false)) ? l : null;
}

async function login(page, c) {
  if (!c.user || !c.pass) throw new Error(`No credentials for site ${c.id} in config.env`);
  if (c.loginUrl) { await page.goto(c.loginUrl); await settle(page); }
  const userSel = c.userSel || 'input[type=email], input[name*=user i], input[id*=user i], input[name*=login i], input[id*=email i], input[type=text]';
  const passSel = c.passSel || 'input[type=password]';
  const submitSel = c.submitSel || 'button[type=submit], input[type=submit], button:has-text("Login"), button:has-text("Log in"), button:has-text("Sign in"), button:has-text("Next"), button:has-text("Continue")';
  for (let step = 0; step < 4; step++) {           // supports multi-step (user → next → password)
    const u = await visible(page, userSel);
    const p = await visible(page, passSel);
    if (!u && !p) break;
    if (u && !(await u.inputValue())) await u.fill(c.user);
    if (p) await p.fill(c.pass);
    const s = await visible(page, submitSel);
    if (s) await s.click(); else await (p || u).press('Enter');
    await settle(page);
    if (p) break;
  }
}

async function gotoRetry(page, url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try { await page.goto(url, { waitUntil: 'domcontentloaded' }); await settle(page); return; }
    catch (e) { if (i === tries) throw e; await page.waitForTimeout(1500); }
  }
}

async function isLoginPage(page) {
  return !!(await visible(page, 'input[type=password]')) ||
    /login|signin|sso|oauth|saml|microsoftonline|okta/i.test(new URL(page.url()).pathname + new URL(page.url()).host);
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  fs.mkdirSync(a.out, { recursive: true });
  const host = new URL(a.url).host;
  const c = credsFor(host, loadConfig());
  const state = path.join(HOME, '.auth', `${host}.json`);

  const browser = await chromium.launch({ headless: !a.headed });
  const ctx = await browser.newContext({
    viewport: { width: a.width, height: a.height },
    storageState: !a.relogin && fs.existsSync(state) ? state : undefined,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));

  await page.goto(a.url, { waitUntil: 'domcontentloaded' });
  await settle(page);
  if (await isLoginPage(page)) {
    console.log(`[auth] login required on ${new URL(page.url()).host}, using credentials "${c.id}"`);
    const loginHref = page.url();
    await login(page, c);
    // SPA apps (OutSystems Reactive) redirect by themselves after login: wait for it,
    // then go to the target URL, retrying if our navigation collides with theirs.
    await page.waitForURL(u => u.href !== loginHref, { timeout: 20000 }).catch(() => {});
    await settle(page);
    if (page.url() !== a.url) await gotoRetry(page, a.url);
    if (await isLoginPage(page)) {
      await page.screenshot({ path: path.join(a.out, `${a.name}-login-failed.png`) });
      throw new Error('Login failed (still on a login page). See *-login-failed.png');
    }
    await ctx.storageState({ path: state });
    fs.chmodSync(state, 0o600);
    console.log('[auth] session saved');
  }

  for (const t of a.clicks) {
    if (t.startsWith('css=')) {
      await page.locator(t.slice(4)).first().click({ timeout: 10000 });
    } else {
      try {
        await page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 5000 });
      } catch {
        // Fallback: DOM click on the last rendered element with that exact text
        // (handles duplicated labels, e.g. a hidden mega-menu item with the same name)
        const ok = await page.evaluate(txt => {
          const els = [...document.querySelectorAll('a, button, span, div')]
            .filter(e => e.innerText && e.innerText.trim() === txt && e.getClientRects().length);
          const el = els[els.length - 1];
          if (!el) return false;
          (el.closest('a, button, [role=button]') || el).click();
          return true;
        }, t);
        if (!ok) throw new Error(`No element with text "${t}"`);
      }
    }
    await settle(page);
    console.log(`[click] ${t}`);
  }
  if (a.wait) await page.waitForSelector(a.wait, { timeout: 20000 });
  if (a.waitText) await page.getByText(a.waitText).first().waitFor({ timeout: 20000 });
  await settle(page);

  const base = path.join(a.out, a.name);
  await page.screenshot({ path: `${base}.png`, fullPage: !!a.full });
  console.log(`[shot] ${base}.png`);
  if (a.shotSelector) {
    const els = await page.locator(a.shotSelector).all();
    for (let i = 0; i < els.length; i++) {
      await els[i].scrollIntoViewIfNeeded().catch(() => {});
      await els[i].screenshot({ path: `${base}-el${i + 1}.png` }).catch(() => {});
    }
    console.log(`[shot] ${els.length} element screenshot(s) for ${a.shotSelector}`);
  }
  if (a.dump) {
    fs.writeFileSync(`${base}.html`, await page.content());
    fs.writeFileSync(`${base}.txt`, await page.innerText('body'));
    console.log(`[dump] ${base}.html / .txt`);
  }
  if (errors.length) console.log(`[console-errors] ${errors.length}:\n  ` + errors.slice(0, 10).join('\n  '));
  console.log(`[url] ${page.url()}`);
  await browser.close();
}

// Opens an authenticated page for url (logs in with config.env if needed, caches the session).
async function openAuthenticated(url, { width = 1440, height = 900, headed = false, relogin = false, out = '.', name = 'shot' } = {}) {
  const host = new URL(url).host;
  const c = credsFor(host, loadConfig());
  const state = path.join(HOME, '.auth', `${host}.json`);
  const browser = await chromium.launch({ headless: !headed });
  const ctx = await browser.newContext({ viewport: { width, height }, storageState: !relogin && fs.existsSync(state) ? state : undefined });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).split('\n')[0]));
  page.on('console', m => m.type() === 'error' && errors.push(m.text().split('\n')[0]));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await settle(page);
  if (await isLoginPage(page)) {
    const loginHref = page.url();
    await login(page, c);
    await page.waitForURL(u => u.href !== loginHref, { timeout: 20000 }).catch(() => {});
    await settle(page);
    if (page.url() !== url) await gotoRetry(page, url);
    if (await isLoginPage(page)) { await page.screenshot({ path: path.join(out, `${name}-login-failed.png`) }); throw new Error('Login failed'); }
    await ctx.storageState({ path: state }); fs.chmodSync(state, 0o600);
  }
  return { browser, ctx, page, errors };
}

async function clickText(page, t) {
  if (t.startsWith('css=')) { await page.locator(t.slice(4)).first().click({ timeout: 10000 }); }
  else {
    try { await page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 5000 }); }
    catch {
      const ok = await page.evaluate(txt => {
        const els = [...document.querySelectorAll('a, button, span, div')]
          .filter(e => e.innerText && e.innerText.trim() === txt && e.getClientRects().length);
        const el = els[els.length - 1]; if (!el) return false;
        (el.closest('a, button, [role=button]') || el).click(); return true;
      }, t);
      if (!ok) throw new Error(`No element with text "${t}"`);
    }
  }
  await settle(page);
}

module.exports = { openAuthenticated, clickText, settle, HOME };
if (require.main === module) main().catch(e => { console.error('[error]', e.message); process.exit(1); });

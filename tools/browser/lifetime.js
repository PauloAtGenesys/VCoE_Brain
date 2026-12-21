#!/usr/bin/env node
/*
 * LifeTime helper for PREPARING a deployment (never executes one).
 *
 *   node lifetime.js sync <appId> [--app "<name>"]                 read only: has LifeTime picked up the Dev versions?
 *   node lifetime.js tag  <appId> [--version 1.48] [--desc "..."]  sync check first; refuses to tag when LifeTime is behind
 *   node lifetime.js plan <stagingUrl> <tag> [--save] [--shot f]   select the tag in a plan, validate, poll, report triangles
 *
 * What it will never do: press Continue / Deploy / Execute, or touch Pre-prod / Prod.
 * Credentials: SC_USERNAME / SC_PASSWORD from ~/.claude/tools/browser/config.env (never printed).
 * Exit codes: 0 ok, 1 error, 3 LifeTime is behind Dev (sync/tag), 4 plan has errors or warnings (plan).
 * <appId> is the number in Application_Details.aspx?ApplicationId=<n> of the application in LifeTime.
 */
const fs = require('fs'), path = require('path'), os = require('os');
const { execFile } = require('child_process');
const { chromium } = require('playwright');

const LT = (process.env.LT_URL || 'https://gcsi-lt.outsystemsenterprise.com').replace(/\/$/, '') + '/lifetime/';
const argv = process.argv.slice(2);
const cmd = argv[0];
const pos = argv.slice(1).filter((a, i, arr) => !a.startsWith('--') && !(arr[i - 1] || '').startsWith('--'));
const opt = (n) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : undefined; };
const flag = (n) => argv.includes('--' + n);

const env = {};
try {
  for (const l of fs.readFileSync(path.join(os.homedir(), '.claude', 'tools', 'browser', 'config.env'), 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (_) { /* reported below */ }

function oml(args) {
  const a = process.platform === 'win32' ? args.map((x) => (/\s/.test(x) ? `"${x}"` : x)) : args;
  return new Promise((res, rej) => execFile('oml', a, { maxBuffer: 64e6, shell: process.platform === 'win32' }, (e, o, s) => {
    try { res(JSON.parse(o)); } catch (_) { rej(new Error(`oml ${args.join(' ')}: ${(s || (e && e.message) || 'no JSON').trim()}`)); }
  }));
}

async function open() {
  if (!env.SC_USERNAME || !env.SC_PASSWORD) throw new Error('SC_USERNAME / SC_PASSWORD missing in ~/.claude/tools/browser/config.env');
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1700, height: 1300 } })).newPage();
  page.setDefaultTimeout(60000);
  return { browser, page };
}
async function go(page, url) {
  await page.goto(url, { waitUntil: 'networkidle' });
  const pw = page.locator('input[type=password]');
  if (await pw.count()) {
    await page.locator('input[type=text],input:not([type])').first().fill(env.SC_USERNAME);
    await pw.first().fill(env.SC_PASSWORD);
    await page.getByRole('button', { name: /log in/i }).click();
    await page.waitForLoadState('networkidle');
    if (!page.url().includes('lifetime')) await page.goto(url, { waitUntil: 'networkidle' });
    if (await pw.count()) throw new Error('LifeTime login failed (SC_* credentials).');
  }
  await page.waitForTimeout(1500);
}

// "Changed Today, 13:36" / "Changed Yesterday, 09:10" / "Changed 09 Dec 2026, 16:23" -> minutes since epoch (local), or null
function parseChanged(txt) {
  const m = txt.match(/Changed\s+(.+?),?\s+(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const now = new Date(); let d;
  if (/^today/i.test(m[1])) d = new Date(now); else if (/^yesterday/i.test(m[1])) { d = new Date(now); d.setDate(d.getDate() - 1); }
  else { d = new Date(m[1].replace(/(\d)(st|nd|rd|th)/, '$1') + (/\d{4}/.test(m[1]) ? '' : ' ' + now.getFullYear())); if (isNaN(d)) return null; }
  d.setHours(+m[2], +m[3], 0, 0);
  return Math.floor(d.getTime() / 60000);
}

// Reads the Tag page: application name, last tag, and each module with the time LifeTime says it changed.
async function readTagPage(page, appId) {
  await go(page, `${LT}Application_Tag.aspx?ApplicationId=${appId}&EnvironmentId=1`);
  await page.waitForSelector('text=/Tag Version for/');
  const lines = (await page.innerText('body')).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const title = lines.find((l) => /^Tag Version for/i.test(l)) || '';
  const app = title.replace(/^Tag Version for\s*/i, '').trim();
  if (!app) throw new Error('Could not read the application name from the Tag page: ' + JSON.stringify(lines.slice(0, 14)));
  const lastTag = (lines.slice(Math.max(0, lines.indexOf(title))).find((l) => /^\d+\.\d+$/.test(l))) || null;
  const modules = [];
  for (let i = 0; i < lines.length; i++) {
    // LifeTime puts a lone "+" line between the name and "Changed" for a module with changes not yet tagged
    if (/^Changed /.test(lines[i]) && i > 0) modules.push({ name: lines[i - 1] === '+' && i > 1 ? lines[i - 2] : lines[i - 1], changed: parseChanged(lines[i]), text: lines[i] });
  }
  return { app, lastTag, modules };
}

async function syncCheck(page, appId, appName) {
  const tp = await readTagPage(page, appId);
  const name = appName || tp.app;
  const dev = await oml(['studio', 'modules', '--app', name, '--refresh', '--limit', '2000']);
  if (!dev.modules) throw new Error('oml studio modules --app "' + name + '" gave: ' + JSON.stringify(dev).slice(0, 200));
  const rows = [];
  for (const m of dev.modules) {
    const lt = tp.modules.find((x) => x.name === m.name);
    const devMin = Math.floor(new Date(m.uploadedDate).getTime() / 60000);
    let state;
    if (!lt) state = 'MISSING in LifeTime';
    else if (lt.changed == null) state = 'unreadable time';
    else state = lt.changed >= devMin ? 'ok' : 'STALE';
    rows.push({ module: m.name, devVersion: m.version, devUploaded: m.uploadedDate.slice(0, 16).replace('T', ' '), lifetime: lt ? lt.text : '-', state });
  }
  for (const x of tp.modules) if (!dev.modules.find((m) => m.name === x.name)) rows.push({ module: x.name, devVersion: '-', devUploaded: '-', lifetime: x.text, state: 'only in LifeTime' });
  const bad = rows.filter((r) => r.state !== 'ok');
  console.log(`Application: ${name} (id ${appId}) | last tag: ${tp.lastTag}`);
  for (const r of rows) console.log(`${r.state === 'ok' ? 'ok   ' : 'WAIT '} ${r.module} v${r.devVersion}  Dev ${r.devUploaded}  LifeTime ${r.lifetime}`);
  console.log(bad.length ? `\nLifeTime is BEHIND Dev for ${bad.length} module(s). Do not tag yet: wait for LifeTime to synchronise, then retry.` : '\nLifeTime shows the current Dev versions: safe to tag.');
  return { tp, bad };
}

(async () => {
  if (!['sync', 'tag', 'plan'].includes(cmd) || !pos[0]) { console.error(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^\/\*\n?/, '').replace(/^ \* ?/gm, '')); process.exit(1); }
  const { browser, page } = await open();
  try {
    if (cmd === 'sync') {
      const { bad } = await syncCheck(page, pos[0], opt('app'));
      process.exitCode = bad.length ? 3 : 0;
    } else if (cmd === 'tag') {
      const { tp, bad } = await syncCheck(page, pos[0], opt('app'));
      if (bad.length) { process.exitCode = 3; return; }
      let version = opt('version');
      if (!version) { const [a, b] = (tp.lastTag || '1.0').split('.').map(Number); version = `${a}.${b + 1}`; }
      await page.locator('input[id$="wtNewVersionTextBox"]').fill(version);
      const desc = opt('desc'); if (desc) await page.locator('textarea').first().fill(desc);
      await page.locator('input[type=submit][value="Tag Version"]').click();
      await page.waitForLoadState('networkidle'); await page.waitForTimeout(2000);
      const after = await readTagPage(page, pos[0]);
      console.log(after.lastTag === version ? `Tagged ${version}.` : `Tag ${version} was not confirmed (last tag shown: ${after.lastTag}).`);
      process.exitCode = after.lastTag === version ? 0 : 1;
    } else {
      const url = pos[0].startsWith('http') ? pos[0] : `${LT}Staging_Edit.aspx?StagingId=${pos[0]}`, tag = pos[1];
      if (!tag) throw new Error('plan needs <stagingUrl|StagingId> <tag>');
      await go(page, url);
      const done = (await page.innerText('body')).match(/Deployment finished[^\n]*\n[^\n]*/i);
      if (done) { console.log('This plan was already executed: ' + done[0].replace(/\s+/g, ' ') + '. Nothing to prepare; create a new plan (Reuse Plan) for the next environment.'); return; }
      const refresh = page.getByText('Refresh Applications', { exact: true });
      if (await refresh.count()) { await refresh.first().click(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(4000); }
      await page.getByText(/^Deploy 1\.\d+$/).first().click();
      await page.getByText(`Deploy ${tag}`, { exact: true }).last().click();
      await page.waitForTimeout(2500);
      const shown = (await page.innerText('body')).match(/Deploy \d+\.\d+/g) || [];
      console.log('selected:', [...new Set(shown)].join(', '));
      if (flag('save')) {
        await page.getByText('Save Plan', { exact: true }).first().click();
        await page.waitForLoadState('networkidle'); await page.waitForTimeout(2000);
        console.log('saved ->', page.url());
        await go(page, page.url());
      }
      await page.locator('text=Validate Now').first().click();
      console.log('validating...');
      let state = '?', body = '';
      for (let i = 0; i < 24; i++) {                       // up to ~6 min, checks every 15 s
        await page.waitForTimeout(15000);
        await page.goto(page.url(), { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
        body = await page.innerText('body');
        state = /Fix Errors in Selection/i.test(body) ? 'ERRORS'
          : await page.getByText(/^continue$/i).first().isVisible().catch(() => false) ? 'CONTINUE'
          : /Validating/i.test(body) ? 'validating' : 'not-validated';
        if (state === 'CONTINUE' || state === 'ERRORS') break;
      }
      const tri = page.locator("img[src*='warning_16']:visible");
      const n = await tri.count();
      const tips = [];
      for (let i = 0; i < n; i++) {
        await tri.nth(i).hover(); await page.waitForTimeout(1000);
        tips.push((await page.innerText('body')).split(/\r?\n/).filter((l) => /warning|outdated|dependenc|newer/i.test(l)).join(' | ').slice(0, 600));
      }
      if (opt('shot')) await page.screenshot({ path: opt('shot'), fullPage: true });
      console.log(`result: ${state} | ${(body.match(/Applications: \d+/) || ['Applications: ?'])[0]} | warning triangles: ${n}`);
      tips.forEach((t, i) => console.log(`  triangle ${i + 1}: ${t}`));
      console.log(state === 'CONTINUE' && n === 0 ? 'Plan is spotless. Executing it is the developer\'s step.' : 'Plan is NOT clean: fix (republish producers first, new tag, repeat).');
      process.exitCode = state === 'CONTINUE' && n === 0 ? 0 : 4;
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error('lifetime.js:', e.message); process.exit(1); });

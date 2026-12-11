// Read-only: Dev Service Center Errors list (SC_ credentials from config.env, never printed). Usage: node q2-servicecenter.js <since "YYYY-MM-DD HH:mm"> 
const fs = require('fs'), path = require('path');
const HOME = path.join(require('os').homedir(), '.claude', 'tools', 'browser');
const { chromium } = require(path.join(HOME, 'node_modules', 'playwright'));
const env = {}; for (const l of fs.readFileSync(path.join(HOME, 'config.env'), 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const out = path.resolve(__dirname, process.env.QA_OUT || '../evidence/qa');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1700, height: 1000 } }); const p = await ctx.newPage();
  await p.goto('https://gcsi-dev.outsystemsenterprise.com/ServiceCenter/', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(3000);
  if (await p.locator('input[type=password]').count()) {
    await p.locator('input[type=text],input[type=email]').first().fill(env.SC_USERNAME); await p.locator('input[type=password]').fill(env.SC_PASSWORD);
    await Promise.all([p.waitForLoadState('domcontentloaded'), p.locator('input[type=submit],button[type=submit],button:has-text("Login"),input[value*=Log]').first().click()]); await p.waitForTimeout(4000);
  }
  await p.getByText('Monitoring', { exact: true }).first().click(); await p.waitForTimeout(3000);
  const rows = (await p.locator('table tr').allInnerTexts()).map(r => r.split(/\s+/).join(' ')).filter(r => r.trim());
  fs.writeFileSync(path.join(out, 'service-center-errors.txt'), rows.slice(0, 80).join('\n'));
  await p.screenshot({ path: path.join(out, 'service-center-errors.png') });
  console.log(rows.slice(0, 40).map(r => r.slice(0, 400)).join('\n'));
  await b.close();
})().catch(e => { console.error('[error]', e.message); process.exit(1); });

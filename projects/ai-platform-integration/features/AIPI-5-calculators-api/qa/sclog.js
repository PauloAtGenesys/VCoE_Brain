// Reads the Dev Service Center General log (read only) and prints lines containing a filter. Usage: node qa/sclog.js "Catalogue built" [out.txt]
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require(path.join(os.homedir(), '.claude/tools/browser/node_modules/playwright'));
const L = require('./lib'); const c = L.cfg(), SC = 'https://gcsi-dev.outsystemsenterprise.com/ServiceCenter/';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  await p.goto(SC, { waitUntil: 'networkidle', timeout: 90000 });
  if (await p.locator('input[type=password]').count()) {
    await p.locator('input[type=text],input[type=email],input:not([type]):not([type=hidden])').first().fill(c.SC_USERNAME);
    await p.locator('input[type=password]').first().fill(c.SC_PASSWORD); await p.keyboard.press('Enter'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
  }
  await p.getByText('Monitoring', { exact: true }).first().click().catch(() => {}); await p.waitForLoadState('networkidle');
  if ((process.env.TAB || 'General') === 'General') await p.getByText('General', { exact: true }).first().click().catch(() => {}); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
  const rows = await p.locator('table tr').allInnerTexts(); const f = process.argv[2] || '';
  const out = rows.map(r => r.replace(/\s+/g, ' ')).filter(r => !f || r.includes(f));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], out.join('\n')); console.log(out.slice(0, 40).join('\n'));
  await b.close();
})();

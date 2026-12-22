// Shared helpers for BENBK-I-2 QA (Dev only). Uses the cached session of tools/browser.
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../../tools/browser/node_modules/playwright'));
const HOST = 'gcsi-dev.outsystemsenterprise.com';
const BASE = `https://${HOST}/CVP_Benchmarks`;
const STATE = path.join(os.homedir(), '.claude/tools/browser/.auth', HOST + '.json');
const VIS = path.resolve(__dirname, '../visual');
async function open(opts = {}) {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, storageState: opts.anon ? undefined : STATE });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error') page.errors.push(m.text().slice(0, 700)); });
  return { browser, ctx, page };
}
async function dash(page) {
  await page.goto(BASE + '/Dashboard', { waitUntil: 'networkidle' });
  await page.waitForSelector('#b4-CreateReport');
}
async function settle(page, ms = 1200) { await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(ms); }
module.exports = { open, dash, settle, BASE, VIS, fs, path };

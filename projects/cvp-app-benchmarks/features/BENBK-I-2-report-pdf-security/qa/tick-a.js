const { open, dash, settle, VIS } = require('./lib');
(async () => {
  const { browser, page } = await open();
  await dash(page);
  await page.selectOption('#b4-ReportDropdown', { label: 'QA-BENBK-I-2-A' }); await settle(page, 1500);
  const cbs = page.locator('input.checkbox');
  console.log('cbs', await cbs.count(), 'enabled', await page.locator('input.checkbox:not([disabled])').count());
  console.log('checked before', await page.locator('input.checkbox:checked').count());
  for (const i of [0,1,9]) { await cbs.nth(i).click(); await settle(page, 1500); }
  console.log('checked after', await page.locator('input.checkbox:checked').count());
  await page.screenshot({ path: VIS + '/explore4.png', fullPage: true });
  console.log(await page.locator('button:visible').allTextContents());
  await page.click('#b4-ViewReport'); await settle(page, 2500);
  await page.screenshot({ path: VIS + '/explore5.png', fullPage: true });
  require('fs').writeFileSync(VIS+'/explore5.html', await page.content());
  console.log(await page.locator('button:visible').allTextContents());
  console.log(page.errors);
  await browser.close();
})();

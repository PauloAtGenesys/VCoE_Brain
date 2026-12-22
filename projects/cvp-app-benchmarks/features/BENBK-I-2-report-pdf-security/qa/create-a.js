const { open, dash, settle, VIS } = require('./lib');
(async () => {
  const { browser, page } = await open();
  await dash(page);
  await page.click('#b4-CreateReport'); await settle(page, 600);
  await page.screenshot({ path: VIS + '/before-BL-2-new-report-popup.png' });
  console.log('switch count', await page.locator('#b4-Switch1').count());
  await page.fill('#b4-Input_ReportName', 'QA-BENBK-I-2-A');
  await page.click('#b4-ReportPopup >> text=Save'); await settle(page, 2000);
  await page.screenshot({ path: VIS + '/explore3.png' });
  console.log(await page.locator('#b4-ReportDropdown option').allTextContents());
  console.log('selected', await page.locator('#b4-ReportDropdown').inputValue());
  console.log(await page.locator('.feedback-message-text').allTextContents());
  const html = await page.content(); require('fs').writeFileSync(VIS + '/explore3.html', html);
  console.log('enabled checkboxes', await page.locator('input.checkbox:not([disabled])').count());
  await browser.close();
})();

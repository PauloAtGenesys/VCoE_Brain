const { open, dash, settle, VIS } = require('./lib');
async function create(page, name) {
  await page.click('#b4-CreateReport'); await settle(page, 500);
  await page.fill('#b4-Input_ReportName', name);
  await page.click('#b4-ReportPopup >> text=Save'); await settle(page, 2000);
  console.log(name, 'selected:', await page.locator('#b4-ReportDropdown option:checked').textContent());
}
(async () => {
  const { browser, page } = await open();
  await dash(page);
  // B: 2 benchmarks with different values from A (rows 7 and 8 of page 1)
  await create(page, 'QA-BENBK-I-2-B');
  const cbs = page.locator('input.checkbox');
  for (const i of [7, 8]) { await cbs.nth(i).click(); await settle(page, 1500); }
  // C: no benchmarks
  await create(page, 'QA-BENBK-I-2-C');
  // E: every benchmark the Dashboard lists
  await create(page, 'QA-BENBK-I-2-E');
  for (let pg = 1; pg <= 5; pg++) {
    if (pg > 1) { await page.click(`button[aria-label="go to page ${pg}"]`); await settle(page, 1500); }
    const n = await page.locator('input.checkbox').count();
    for (let i = 0; i < n; i++) {
      const cb = page.locator('input.checkbox').nth(i);
      if (!(await cb.isChecked())) { await cb.click(); await settle(page, 1200); }
    }
    console.log('page', pg, 'rows', n, 'text', (await page.locator('text=/\\d+ to \\d+ of \\d+ items/').first().textContent()));
  }
  console.log(page.errors);
  await browser.close();
})();

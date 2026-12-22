const { open, dash, settle } = require('./lib');
(async () => {
  const { browser, page } = await open();
  await dash(page);
  await page.selectOption('#b4-ReportDropdown', { label: 'QA-BENBK-I-2-E' }); await settle(page, 2000);
  let ticked = 0;
  for (let pg = 1; pg <= 8; pg++) {
    if (pg > 1) { const b = page.locator(`button[aria-label="go to page ${pg}"]`); if (!(await b.count())) break; await b.click(); await settle(page, 1500); }
    const n = await page.locator('input.checkbox').count();
    for (let i = 0; i < n; i++) {
      const cb = page.locator('input.checkbox').nth(i);
      if (!(await cb.isChecked())) { await cb.click(); ticked++; await settle(page, 1000); }
    }
    console.log('page', pg, 'rows', n, await page.locator('text=/\\d+ to \\d+ of \\d+ items/').first().textContent());
  }
  console.log('ticked', ticked, page.errors);
  await browser.close();
})();

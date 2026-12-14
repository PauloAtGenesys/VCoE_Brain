const L = require('./qa-lib.js');
(async () => {
  const o = await L.open(); const p = o.page;
  await L.setDate(o, 'FromDateInput', '2025-09-01');
  console.log(await p.locator('#ClearDatesButton').count(), await p.getByRole('button', { name: 'Clear', exact: true }).count(), await p.getByRole('button', { name: /clear/i }).count());
  console.log(await p.evaluate(() => [...document.querySelectorAll('button')].map(b => b.id + '|' + b.innerText.trim() + '|' + b.getAttribute('aria-label'))));
  await o.browser.close();
})();

# FLR-001 — QA S8b (showcase navigation menu, spec v0.4)

- Date: 2026-12-17. Script: `qa/s8b-run.js` (Playwright, anonymous Dev pages). Evidence: `evidence/s8b-*.png`.
- Environment: Dev, FlareShowcase with block `ShowcaseMenu` published. Review 22 APPROVED WITH COMMENTS.
- **Result: 50 PASS, 0 FAIL** (the first runs had two script timing slips, fixed in the script; the page behaved correctly).

| Check | Result |
|---|---|
| The 9 screens with the menu list the 10 screens, only the current one is active | PASS (9 of 9) |
| Menu docked left (fixed, 280px, full height 1280x720), page offset 280px, no horizontal scroll, no console errors | PASS (9 of 9) |
| Clicking each of the 10 entries from the menu opens that screen | PASS (10 of 10) |
| Shell (own shell) has the link "All showcase screens" back to the Index | PASS |
| Dark mode: menu surface and text are dark-mode tokens, contrast >= 4.5 | PASS |
| 1280x400 (the reviewer's question): menu is as tall as the window and scrolls (client 400, scroll 424) | PASS |
| 390 wide: menu static above the content, no left offset, no horizontal scroll | PASS |

Known: the Shell entry is never highlighted (Shell has no menu); on 390 wide the menu pushes the content down by its height (424px), by design.

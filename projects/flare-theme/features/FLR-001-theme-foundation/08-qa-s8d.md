# FLR-001 — QA S8d (interactive Navigation and Forms demos, spec v0.5.2)

- Date: 2026-12-18. Environment: Dev, FlareShowcase (s12) published; Flare_TH v14, Flare_LIB v5. Reviews 26-28 (last: APPROVED).
- Scripts, run against the live pages after the publish: `s12-run.js` **152 PASS, 0 FAIL** (1440 and 390, after the accordion fix below); regression `s11` 17, `s8` 59, `s8b` 55, `s1` 25, `s2` 20, `s3` 20, `s4` 14, `s5` 104, `s5b` 51, `s6` 50, `s7` 48: **0 FAIL**.

| Check | Result |
|---|---|
| Tabs (horizontal, vertical, right): each group switches active class, `aria-selected`, pane text; groups are independent | PASS (1440 and 390) |
| Submenu selection; pagination page, counter (1-10, 11-20, 21-30 of 42) and disabled ends; accordion open/close | PASS |
| Forms segmented controls: click changes the selection; keep the segmented look | PASS |
| Keyboard: every tab, submenu item, page button and segment reached with real Tab; Enter (and Space on buttons) work | PASS |
| No click changes the URL or blanks the page (the empty screen reported on 2026-12-18 is gone); no console or page errors | PASS |

Test corrections (premises, not product): Reactive renders a Link that has an action as `<a href="#">` and cancels the default, so the check is that every click keeps the URL and the page (it does); segmented items are 32px on desktop and 48px on phone, as OutSystems UI.

Accordion Space (found in QA, fixed in task 8.9, spec row 0.5.3): the title was a Link with `role="button"` and only Enter toggled it. It is now a Button: Enter and Space both toggle both items (reached with real Tab, 1440 and 390), and its computed look equals the numbers recorded before the change (14px, padding 16px, 52px high, text-align start, icon 16px inside the right edge, weight 600 open and 400 closed). Review 29 APPROVED. The look assertion first failed only because the test read the weight after toggling the items; it now follows `aria-expanded`.

Known, INFO: arrow-key navigation inside tabs and radio groups is not implemented (all items are in the Tab order instead).

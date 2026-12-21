# FLR-001 — Manual test script (what automation does not cover)

Who: the developer (Paulo), about 45 minutes. Where: Dev. Base URL: `https://gcsi-dev.outsystemsenterprise.com`.
Showcase screens: `/FlareShowcase/Index` (links to Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Navigation, Feedback). Reuse app: `/FlareReuseTest/ReuseHome`.
Mark each step OK / Not OK and note anything that "looks different". Shadows, disabled colours and motion are **derived** (not published by Spark): differences there are for you to accept.

| # | Test | Steps | Expected |
|---|---|---|---|
| MT-01 | Looks like Spark (R10, BR1) | Open each showcase screen next to the same component on spark.genesys.com, light then dark. Compare colours, type, spacing, radius, border | Same look; list the differences |
| MT-02 | Dark mode (R5) | On Colours, Forms and Feedback, press Dark, then Light | No flash, nothing unreadable, no white boxes in dark, no dark remnants in light |
| MT-03 | Keyboard only (AX-06) | On Actions, Forms, Navigation, Feedback: Tab and Shift+Tab, Enter, Space, arrows, Esc | Order follows reading order; focus ring always visible; Esc closes modal, popover, dropdown; no keyboard trap |
| MT-04 | Screen reader, once (R7 AC2) | NVDA or Narrator on Icons and Forms | Decorative icons silent; semantic icons say their label; fields read label, help and error |
| MT-05 | Icons (BR10) | Icons screen at 16, 24, 32 next to text | Weight and alignment consistent; filled only in feedback, hover, selected |
| MT-06 | Derived values (BR14) | Read `docs/derived-values.md` | You accept each derived value, or mark it to change |
| MT-07 | Phone and tablet (R6) | Devtools at 375 and 768, or real devices: Shell, Forms, Navigation | Shell collapses; no horizontal scroll; 24px margin on phone |
| MT-08 | Other browsers (R10) | Firefox and Safari on Index, Colours, Forms, Feedback | Colours, fonts, focus ring, dark switch work |
| MT-09 | Reuse (R9) | Open `/FlareReuseTest/ReuseHome`, press Dark | Spark look with no CSS of its own; dark applies |
| MT-10 | Known gaps (follow-ups) | Open a date picker inside a modal; show a toast on a Mobile layout | Record what happens (z-index 251 vs 400 untested) |

Result: ____ OK / ____ Not OK. Notes: ______

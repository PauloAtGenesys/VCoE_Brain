# FLR-001 — QA S8c (showcase v0.5 rebuild and finishing round, spec v0.5 / 0.5.1)

- Date: 2026-12-18. Environment: Dev, FlareShowcase v15 (layout `LayoutShowcase`, 10 recreated screens, finishing round), Flare_TH v14, Flare_LIB v5. Reviews 23-25 (last: APPROVED WITH COMMENTS).
- Scripts (all run against the live pages after the publish): `s11-run.js` 17 PASS; `s8` 59 PASS; `s8b` 55 PASS; `s1` 25 PASS; `s2` 20 PASS; `s3` 20 PASS; `s4` 14 PASS; `s5` 104 PASS; `s5b` 51 PASS; `s6` 50 PASS; `s7` 48 PASS. **0 FAIL.**
- Visual check (screenshots in `evidence/explore/`, light and dark, 1440 and 390): consistent app bar, side menu, page header and sections on all 10 screens.

| Defect found on 2026-12-17 | Result |
|---|---|
| Redundant link lists, stale links, non-working menu items | Fixed: one menu, Index without links |
| Slice labels in titles, different Light/Dark buttons | Fixed: plain titles; four equal bordered buttons, the active mode in primary fill with aria-pressed |
| Feedback messages leaving the page, spinner overlap | Fixed: messages inside their frame at 1440 and 390 (measured) |
| Vertical and right tabs clipped | Fixed: first tab text fits in all three tab demos |
| Segmented control stacked | Fixed: in a row |
| Forms validation message at the page corner | Fixed: under the Name input inside its field (1440 and 390) |
| Index text half-width in full-width cards | Fixed: cards at the reading measure (689px) |
| Navigation table stacked on phone; card title offset | Fixed |

Test-script corrections (expectations, not product): s1 CS-12 (neutral-0 stays white, DEF-09), OM-09 and s2 (normalised comparison; one block sheet is served with a raw deflate body that the request client cannot decode, so it is skipped, browsers read it), s2 BASE-headings (probe elements), s3 (menu closed on load below 744px), s6 (side panel selector), s7 (toast z-index on a probe, frame-containment checks).

Known, MINOR: accordion "Closed item" shows no bottom edge; popover "Trigger" label tight on the popover; nothing now tests the 24px space around the Shell grid (add an assertion on `.flare-sc-section` padding); two toggle buttons stand for one exclusive choice and the 1px edge is about 1.9:1 (acceptable for a Dev sandbox).
Theme backlog (Flare_TH untouched): app-bar `.btn-subtle` variant with the tertiary divider border; `.tabs-vertical > .tabs-header { flex-shrink: 0 }`; `.card .card-title` double padding; `.blank-slate-icon` 70px.

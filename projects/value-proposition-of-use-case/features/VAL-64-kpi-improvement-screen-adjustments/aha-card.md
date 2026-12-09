FEATURE: VAL-64 — KPI Improvement Screen - Adjustments
STATUS: Done in Dev (slices 1 to 5; slice 5 published by the developer on 2026-12-09, version number not read, TODO developer) — ready for deploy. Pending with the developer: manual check of the report, telling the PO about R6 to R11, pull request (see RISKS & FOLLOW-UPS)

SUMMARY
The KPI Improvement popup of the Summary screen (Value Proposition of Use Case) now uses the requested card titles, shows no sign in the Target and in the Improvement column of the calculators, lists the KPIs grouped by channel with clearly visible channel headers, and marks the selected KPI. A title above the cards tells which KPI is open: the channel, a thin vertical divider and the KPI name in blue (slice 5). One single vertical line separates the KPI list from the details, and the line under the four cards has 28 px of space above and below it. The report (PDF) got the same four card titles, a Target without sign and the renamed table headers. No calculation changed.

BUSINESS VALUE
The popup speaks the Value COE language (Baseline, Target, Net Difference, Improvement), the Target and the calculator rows read as sizes instead of directions, and a seller finds a KPI by the channel it belongs to (two KPIs with the same name, such as Average Handle Time, are told apart by channel) and sees which KPI is selected. The title reads cleanly (no colon, KPI name in the accent blue), the screen has one divider instead of two lines and the cards breathe.

WHAT CHANGED
Slices 1 and 2 (spec v0.3, published v8566 and v8567):
- UseCaseValueProposition — block KPIReconciliationDetails: card titles Baseline, Target, Net Difference, Improvement; Target shows the absolute value (no "-"); the calculators table can show up to 100 rows (was 50).
- UseCaseValueProposition — block KPIReconciliationDetailsPDF: the same four card titles.
- UseCaseValueProposition — block KPIReconciliation: KPI list grouped by channel (headers sorted by name, "No channel" last, KPIs sorted by name in each group); up to 100 KPIs (was 50); new aggregate GetKPIChannels and CSS class kpi-list-group.
Slice 3 (spec v0.4, design v0.5, published v8568, 2026-12-09):
- KPIReconciliation (style sheet): channel header 1.0625rem bold navy on a tinted background with an orange left bar, not clickable; KPIs indented; the selected KPI is bold with a blue left bar and no background.
- KPIReconciliationRowDetail: the Improvement column of the calculators shows the absolute value (no "-"). The unused input PerformanceMetricImpactionDirectionId was removed (and the argument in the two callers).
- KPIReconciliationDetailsPDF: the report Target has no "-" prefix (same expression as the popup).
- Knowledge base updated (popup section, module version v8568).
Slice 4 (spec v0.5, design v0.6, R8 popup polish after the visual review, published v8569, 2026-12-09), 7 points:
1. KPIReconciliation (style sheet): channel titles smaller, 0.875rem (14px), still bold with tint and orange bar.
2. KPIReconciliation (style sheet): selected KPI bold in blue #0774c1, no left bar and no background (the indent does not move).
3. KPIReconciliation: new title "<Channel>: <KPI>" above the cards (for example "Inbound Voice: Occupancy Rate"; only the KPI name when it has no channel), built as a List over GetPerformanceMetrics.List filtered by the selected KPI, aria-level 2, new class kpi-detail-title.
4. KPIReconciliationDetails: the "Channel:" line was removed from the popup (the channel is now in the title).
5. KPIReconciliationDetails: table header "Capability" renamed "Contributing capability".
6. KPIReconciliationDetails: table header "Benefit name" renamed "Benefit or method".
7. KPIReconciliationDetailsPDF: the same two header renames; its "Channel:" line is kept.
- Knowledge base updated (popup section, module version v8569).

Slice 5 (spec v0.6, design v0.7 to v0.9, R9 to R11, published 2026-12-09, version number not read, TODO developer):
- R9 UseCaseValueProposition — block KPIReconciliation: the title above the cards is now the channel name, a decorative vertical divider and the KPI name in blue `#0774c1` (no ":"); a KPI with no channel shows only the KPI name in blue. Heading level kept (aria-level 2); the divider is hidden from screen readers.
- R10 KPIReconciliation: one single vertical divider, on the left panel (1 px); the right panel keeps an invisible 1 px border so nothing moves.
- R11 KPIReconciliationDetails: 28 px of space above and 28 px below the line under the four cards (was 20 above and about 46 below); the empty row under the line was removed.
- Technical: all S5 styles are CSS classes (`kpi-detail-title-divider`, `kpi-detail-title-kpi`, `kpi-panel-list`, `kpi-panel-detail`, `kpi-detail-line`, `kpi-detail-table-header`), no inline style (new team rule); three new colour tokens in a `:root` block of the KPIReconciliation style sheet: `--ucvp-kpi-accent` `#0774c1`, `--ucvp-panel-line` `#c3c6c8`, `--ucvp-title-divider` `#7a8794` (no exact theme token existed; same colours, no visual change). The selected KPI of slice 4 uses the same blue token.
- Knowledge base, regression index and test plan updated.

BEFORE / AFTER
- Titles (Average Handle Time, Inbound Voice, session of test data): Initial Value 600.00 Secs / Improvement -120.00 Secs / Result Value 480.00 Secs / % Difference 20.00 % → Baseline 600.00 Secs / Target 120.00 Secs / Net Difference 480.00 Secs / Improvement 20.00 %.
- KPI list: a flat list of 9 KPIs with "Average Handle Time (AHT)" twice → groups "Christmas Channel", "Inbound Digital", "Inbound Voice" and "No channel", the two AHT rows under different channels (S2) → in S3 the channel names are headers with a tinted background and an orange bar, and the selected KPI has a blue bar and bold text (before S3: small dark-blue channel titles, selection by background).
- Calculator rows (AHT Inbound Voice): Improvement -60.00 / -12.00 / -48.00 → 60.00 / 12.00 / 48.00; Increase KPIs (for example IVR 0.68) unchanged.
- Slice 4 (R8): channel titles 17px (1.0625rem) → 14px; selected KPI bold navy with a blue bar → bold #0774c1 with no bar; above the cards nothing → "Inbound Voice: Occupancy Rate" (and "Cost Per Contact" alone for a KPI with no channel); right of the table header a "Channel:" label → removed; headers "Capability" / "Benefit name" → "Contributing capability" / "Benefit or method". The card and table values are identical to the baseline for all 9 KPIs.
- Slice 5 (R9 to R11): title "Inbound Voice: Average Handle Time (AHT)" in one dark colour with a colon → "Inbound Voice" in dark, thin grey vertical divider, "Average Handle Time (AHT)" in blue; "Cost Per Contact" (no channel) all dark → in blue, no divider; two vertical lines (left panel none, right panel 1 px) → one line on the left panel, same position of the content (0 px shift measured); distance from the cards to the line 20 px → 28 px; from the line to the table header 46 px → 28 px (the 47 px raw text measure → 29). The card and table values are identical to the S4 values for all 9 KPIs.
- Slice 5 images: approved previews in `evidence/private/s5-previews/` (`preview-divider4.png`, `preview-title.png`), after screenshots in `evidence/private/s5-after/` (`after-Inbound_VoiceAverage_Handle_Time_AHT_.png`, `after-Cost_Per_Contact.png`, `after-Christmas_ChannelSanta_Believer_Index.png`), measures in `s5-before-values.json` and `s5-after/s5-after-values.json`; git-ignored (internal test data), not attached.
- Screenshots: `evidence/private/visual/` of the feature folder (before-*.png, s1-after-*.png, after-s2-popup-list.png, s3-before-*.png, s3-after-*.png, s4-before-popup-*.png, s4-after-popup-*.png); not attached here because they are internal test data.

TEST RESULTS
- VAL-64-R1 (titles): PASS (TC-01, TC-02)
- VAL-64-R2 (Target without sign): PASS (TC-03, TC-04, TC-17); TC-05 (negative improvement) NOT VERIFIABLE at runtime, checked statically
- VAL-64-R3 (grouped by channel): PASS (TC-06..09)
- VAL-64-R4 (limit 100): PASS by static check (TC-10, TC-11); Dev has no analysis above 9 KPIs
- VAL-64-R5 (report titles): PASS by static check of the published block (TC-12, TC-13); runtime check of the report pending
- VAL-64-R6 (channel groups and selected KPI, v8568): PASS (TC-18, TC-19): computed styles checked, header not clickable, exactly one selected KPI, 9 KPIs clicked through
- VAL-64-R7 (no sign in rows and report Target, v8568): TC-20 PASS, TC-21 PASS (Increase rows at runtime; the reversed case, a calculator working against the KPI direction, by static check of the expression, no such row in Dev); TC-22 (report) static PASS, runtime NOT VERIFIABLE
- BR1 (maths unchanged): PASS, cards of the 9 KPIs identical before and after S3; only the six Decrease Improvement cells changed, as expected.
- Regression: popup opens and 9 KPIs click through (TC-16 smoke); 2 console errors, both the third-party tag manager CORS call, not from this module and not new. In S3 only the KPI popup was exercised (the other popups were checked in S2).
- VAL-64-R8 (popup polish, v8569): TC-23 PASS (headers 14px), TC-24 PASS (9 KPIs clicked: one selected, bold, rgb(7,116,193), no bar), TC-25 PASS (title follows the selection, right on first open, the two same-name AHT KPIs told apart), TC-26 PASS in the popup and static PASS in the report ("Channel:" kept), TC-27 PASS in the popup and static PASS in the report (runtime of the report NOT VERIFIABLE). BR1/BR7: card and table values identical to the baseline; smoke: 9 KPIs click through, 2 console errors, the same as the baseline (tag manager).
- VAL-64-R9 / R10 / R11 (title in two parts, one panel divider, 28 / 28 px; slice 5, live Dev 2026-12-09): TC-28 PASS (8 channel KPIs: channel span, divider 2 px `rgb(122,135,148)`, KPI span `rgb(7,116,193)`, no colon), TC-29 PASS (no divider and no leading gap for Cost Per Contact; `role=heading` `aria-level=2` on all 9; divider `aria-hidden`), TC-30 PASS (left panel right border 1 px `rgb(195,198,200)`, full height), TC-31 PASS (0 px shift of the right content), TC-32 PASS (28 / 28 px on all 9 KPIs, empty row gone), TC-33 PASS (served CSS markers and the three tokens defined at runtime; no S5 declaration inline; cards and rows identical to S4). BR1: unchanged. Regression S1 to S4 PASS (Max Records 100 not verifiable here); console: the same 2 tag-manager errors. Report screen after S5: NOT VERIFIABLE (not opened), manual check pending. TC-25 (title as one text) is superseded by TC-28.
- Defect: DEF-01 (MINOR), narrow window (700 px): the popup is clipped on the left; not caused by S3 as far as known (no baseline at that width).

REVIEW
os-reviewer: S5 APPROVED WITH COMMENTS (2026-12-09, three reviews: v1 inline styles, v2 classes, v3 tokens; 0 BLOCKER, 0 MAJOR; findings INFO/MINOR: the three colours stay hex at the source of the tokens because no theme token matches, `.card-value--positive` stays hex in the Details sheet); S1 APPROVED (2026-12-08); S2 APPROVED WITH COMMENTS (2026-12-09); S3 APPROVED WITH COMMENTS (2026-12-09; 0 BLOCKER, 0 MAJOR, 3 MINOR, 4 INFO); S4 APPROVED WITH COMMENTS (2026-12-09; 0 BLOCKER, 0 MAJOR, 3 MINOR, 5 INFO: heading hierarchy, empty leftover container in KPIReconciliationDetails, fixed colour #0774c1 repeated in three places; INFO: List used as a conditional, header widths, unused EngagementChannel join, contrast 4.9:1, staged file location). Accepted findings: S2 finding 1 (MINOR: header and rows matched by the channel name text; accepted by Paulo Resende because Dev channel names are distinct and non-empty). S3: finding 2 (px font size) fixed before publish; finding 3 (baseline) done (05-test-plan.md §5.4); finding 1 (fixed colours) stays open as a follow-up.

DEPLOYMENT NOTES
Deploy the module UseCaseValueProposition (Dev: slices 1 to 4 = v8569; slice 5 published after it on 2026-12-09, version number not read, TODO developer: add it). **Deploy together:** VAL-64 was never deployed (nothing of it is in Pre-prod/Prod yet), so all five slices go in one deploy of that module; slice 5 builds on the style sheet and `SelectedKPITitle` of slices 3 and 4, so do not deploy a partial version. No site property, role, data migration or other module involved. Re-open the popup of a saved analysis after the deploy to check the titles, the channel groups, the selected KPI, the title above the cards and the calculator rows.
Documentation (spec, design, tests, knowledge base) is in the repository pull request (see follow-ups).

RISKS & FOLLOW-UPS
- PO: Marco Penuela still has to be told about R6 to R11 (the two-part title with the blue KPI, the single panel divider, the 28 px spacing and the colours, and also the title above the cards, "Channel:" line removed from the popup, headers renamed, blue selection), about the absolute values (BR6: a calculator that works against the KPI direction no longer shows as a negative number), about the limit of 100 KPIs and calculators, and that the popup opens on the first KPI of the first channel group. No PO reply seen.
- Report (PDF) runtime check pending (developer): follow the manual script in 05-test-plan.md §5.5 (steps 1 to 5; AHT Inbound Voice: Target 120 with no "-", rows 60.00 / 12.00 / 48.00; Cost Per Contact 97.18; IVR 0.68; the four titles; since S4 also the headers "Contributing capability" and "Benefit or method" and that the "Channel:" line is still there). The report page does not open by URL, so it was checked statically only.
- DEF-01 (MINOR): at a narrow window (700 px) the popup is clipped on the left. Not caused by S3 as far as known (no narrow baseline); likely the existing popup sizing. Look at it in the manual check; separate card if confirmed.
- Accessibility (S2 finding 8, open): the selected KPI is not exposed to assistive technology (no aria-current, no keyboard access); S3 and S4 improve only the visual cue. Heading hierarchy (S4 finding 1): the title above the cards is level 2 but comes after the level 3 channel headers, and the popup title is plain text. Separate card.
- Cleanup (S4 findings 2 and 6, MINOR/INFO): an empty leftover container pair in KPIReconciliationDetails and an unused EngagementChannel join in its calculators query; remove in the next change to that block.
- Colours (S3 finding 1, S4 finding 3, S5): three module tokens now exist in the KPIReconciliation sheet (`--ucvp-kpi-accent`, `--ucvp-panel-line`, `--ucvp-title-divider`); no exact theme token existed. Still hex: the tint `#e6ebf5`, and `#0774c1` in the card values (`card-value--positive`, a sheet that also serves the report) and in the calculator rows. A shared token would need the theme owner.
- Inline styles (new team rule "never inline styling"): none added by S5; 14 remain on widgets S5 did not touch (5 in KPIReconciliation, 9 in KPIReconciliationDetails) and 16 in KPIReconciliationDetailsPDF; suggest one separate card. The two panels also keep the Reactive Columns widths `width: 20%` and `width: 80%; margin-left: 0px` (layout, to check against the rule).
- Not verified: the report screen after slice 5 (manual check pending) and wrapping of a very long title at a narrow width.
- The report block still limits 50 calculators (the popup 100).
- Existing findings, unchanged by this card: the KPI Improvement maths can show an Increase KPI with a negative improvement and baseline 0.00 (for example First Contact Resolution in the test analysis); the analysis id comes from the client without an ownership check; a typo "KPI Reconcilation:" in the report heading; the calculators table keeps its own column header "Improvement".
- The KPI reconciliation snapshot feature (cvp-core-automation) plans to change the same blocks in its slice S4: agree the order with it before it starts.
- The pull request with these documents is still to be merged by the developer.

READY FOR DEPLOY: yes, module UseCaseValueProposition (Dev, slices 1 to 5; slice 5 version number to be added by the developer), all slices together, with the pending items above owned by the developer.

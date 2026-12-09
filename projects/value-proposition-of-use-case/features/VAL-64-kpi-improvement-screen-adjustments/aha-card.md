FEATURE: VAL-64 — KPI Improvement Screen - Adjustments
STATUS: Done in Dev (v8568) — ready for deploy. Pending with the developer: manual check of the report, telling the PO about R6/R7, pull request (see RISKS & FOLLOW-UPS)

SUMMARY
The KPI Improvement popup of the Summary screen (Value Proposition of Use Case) now uses the requested card titles, shows no sign in the Target and in the Improvement column of the calculators, lists the KPIs grouped by channel with clearly visible channel headers, and marks the selected KPI. The report (PDF) got the same four card titles and a Target without sign. No calculation changed.

BUSINESS VALUE
The popup speaks the Value COE language (Baseline, Target, Net Difference, Improvement), the Target and the calculator rows read as sizes instead of directions, and a seller finds a KPI by the channel it belongs to (two KPIs with the same name, such as Average Handle Time, are told apart by channel) and sees which KPI is selected.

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

BEFORE / AFTER
- Titles (Average Handle Time, Inbound Voice, session of test data): Initial Value 600.00 Secs / Improvement -120.00 Secs / Result Value 480.00 Secs / % Difference 20.00 % → Baseline 600.00 Secs / Target 120.00 Secs / Net Difference 480.00 Secs / Improvement 20.00 %.
- KPI list: a flat list of 9 KPIs with "Average Handle Time (AHT)" twice → groups "Christmas Channel", "Inbound Digital", "Inbound Voice" and "No channel", the two AHT rows under different channels (S2) → in S3 the channel names are headers with a tinted background and an orange bar, and the selected KPI has a blue bar and bold text (before S3: small dark-blue channel titles, selection by background).
- Calculator rows (AHT Inbound Voice): Improvement -60.00 / -12.00 / -48.00 → 60.00 / 12.00 / 48.00; Increase KPIs (for example IVR 0.68) unchanged.
- Screenshots: `evidence/private/visual/` of the feature folder (before-*.png, s1-after-*.png, after-s2-popup-list.png, s3-before-*.png, s3-after-*.png); not attached here because they are internal test data.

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
- Defect: DEF-01 (MINOR), narrow window (700 px): the popup is clipped on the left; not caused by S3 as far as known (no baseline at that width).

REVIEW
os-reviewer: S1 APPROVED (2026-12-08); S2 APPROVED WITH COMMENTS (2026-12-09); S3 APPROVED WITH COMMENTS (2026-12-09; 0 BLOCKER, 0 MAJOR, 3 MINOR, 4 INFO). Accepted findings: S2 finding 1 (MINOR: header and rows matched by the channel name text; accepted by Paulo Resende because Dev channel names are distinct and non-empty). S3: finding 2 (px font size) fixed before publish; finding 3 (baseline) done (05-test-plan.md §5.4); finding 1 (fixed colours) stays open as a follow-up.

DEPLOYMENT NOTES
Deploy the module UseCaseValueProposition (Dev version 8568). No site property, role, data migration or other module involved. Re-open the popup of a saved analysis after the deploy to check the titles, the channel groups, the selected KPI and the calculator rows.
Documentation (spec, design, tests, knowledge base) is in the repository pull request (see follow-ups).

RISKS & FOLLOW-UPS
- PO: Marco Penuela still has to be told about R6 and R7, about the absolute values (BR6: a calculator that works against the KPI direction no longer shows as a negative number), about the limit of 100 KPIs and calculators, and that the popup opens on the first KPI of the first channel group. No PO reply seen.
- Report (PDF) runtime check pending (developer): follow the manual script in 05-test-plan.md §5.5 (AHT Inbound Voice: Target 120 with no "-", rows 60.00 / 12.00 / 48.00; Cost Per Contact 97.18; IVR 0.68; the four titles). The report page does not open by URL, so it was checked statically only.
- DEF-01 (MINOR): at a narrow window (700 px) the popup is clipped on the left. Not caused by S3 as far as known (no narrow baseline); likely the existing popup sizing. Look at it in the manual check; separate card if confirmed.
- Accessibility (S2 finding 8, open): the selected KPI is not exposed to assistive technology (no aria-current, no keyboard access); S3 improves only the visual cue. Separate card.
- Fixed colours instead of theme tokens (S3 review finding 1, MINOR): tint `#e6ebf5` and selection blue `#2f6fe0`; check the Genesys themes for a token in a follow-up, or accept.
- The report block still limits 50 calculators (the popup 100).
- Existing findings, unchanged by this card: the KPI Improvement maths can show an Increase KPI with a negative improvement and baseline 0.00 (for example First Contact Resolution in the test analysis); the analysis id comes from the client without an ownership check; a typo "KPI Reconcilation:" in the report heading; the calculators table keeps its own column header "Improvement".
- The KPI reconciliation snapshot feature (cvp-core-automation) plans to change the same blocks in its slice S4: agree the order with it before it starts.
- The pull request with these documents is still to be merged by the developer.

READY FOR DEPLOY: yes, module UseCaseValueProposition v8568 (Dev), with the pending items above owned by the developer.

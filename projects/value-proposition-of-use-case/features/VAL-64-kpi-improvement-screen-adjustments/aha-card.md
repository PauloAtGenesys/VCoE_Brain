FEATURE: VAL-64 — KPI Improvement Screen - Adjustments
STATUS: Closed in Dev — ready for deploy. Pending with the developer: manual check of the report titles and telling the PO (see RISKS & FOLLOW-UPS)

SUMMARY
The KPI Improvement popup of the Summary screen (Value Proposition of Use Case) now uses the requested card titles, shows the Target without a sign, and lists the KPIs grouped by channel. The report (PDF) got the same four card titles. No calculation changed.

BUSINESS VALUE
The popup speaks the Value COE language (Baseline, Target, Net Difference, Improvement), the Target reads as a size instead of a direction, and a seller finds a KPI by the channel it belongs to (two KPIs with the same name, such as Average Handle Time, are now told apart by channel).

WHAT CHANGED
- UseCaseValueProposition — block KPIReconciliationDetails: card titles Baseline, Target, Net Difference, Improvement; Target shows the absolute value (no "-"); the calculators table can show up to 100 rows (was 50).
- UseCaseValueProposition — block KPIReconciliationDetailsPDF: the same four card titles (titles only).
- UseCaseValueProposition — block KPIReconciliation: KPI list grouped by channel (headers sorted by name, "No channel" last, KPIs sorted by name in each group); up to 100 KPIs (was 50); new aggregate GetKPIChannels and CSS class kpi-list-group.
- Knowledge base updated (popup description).

BEFORE / AFTER
- Titles (Average Handle Time, Inbound Voice, session of test data): Initial Value 600.00 Secs / Improvement -120.00 Secs / Result Value 480.00 Secs / % Difference 20.00 % → Baseline 600.00 Secs / Target 120.00 Secs / Net Difference 480.00 Secs / Improvement 20.00 %.
- KPI list: a flat list of 9 KPIs with "Average Handle Time (AHT)" twice → groups "Christmas Channel", "Inbound Digital", "Inbound Voice" and "No channel", the two AHT rows under different channels; the popup opens on the first KPI of the first group.
- Screenshots: `evidence/private/visual/` of the feature folder (before-*.png, s1-after-*.png, after-s2-popup-list.png); not attached here because they are internal test data.

TEST RESULTS
- VAL-64-R1 (titles): PASS (TC-01, TC-02)
- VAL-64-R2 (Target without sign): PASS (TC-03, TC-04, TC-17); TC-05 (negative improvement) NOT VERIFIABLE at runtime, checked statically (Abs used, no "-" prefix left)
- VAL-64-R3 (grouped by channel): PASS (TC-06, TC-07, TC-08, TC-09)
- VAL-64-R4 (limit 100): PASS by static check (TC-10, TC-11); Dev has no analysis above 9 KPIs
- VAL-64-R5 (report titles): PASS by static check of the published block (TC-12, TC-13); runtime check of the PDF pending (the report page does not open by URL and the download sends an e-mail)
- Regression: UseCaseValueProposition, popups Cost of Delay, Settings and Benefit Schedule open with no new console error (TC-16, partial); values of the 9 KPIs identical before and after.

REVIEW
os-reviewer: APPROVED (S1, 2026-12-08); APPROVED WITH COMMENTS (S2, 2026-12-09); accepted findings: S2 finding 1 (MINOR: header and rows are matched by the channel name text; accepted by Paulo Resende because Dev channel names are distinct and non-empty).

DEPLOYMENT NOTES
Deploy the module UseCaseValueProposition (Dev version 8567). No site property, role, data migration or other module involved. Re-open the popup of a saved analysis after the deploy to check the new titles and the channel groups.
Documentation (spec, design, tests, knowledge base) is in the repository pull request #7.

RISKS & FOLLOW-UPS
- Report (PDF): the Target still shows a "-" for Decrease KPIs and the report block still limits 50 calculators; popup and report therefore differ on the sign. Decide with the PO whether to align them (spec open question 1).
- Manual check pending (developer): download the report of a saved analysis and confirm the four titles; also look at the popup layout in a narrow window.
- The limit is now 100 KPIs and 100 calculators per KPI (the platform needs a value); beyond that the list would be cut silently. Dev's maximum is 9 KPIs and 8 calculators.
- The popup now opens on the first KPI of the first channel group, not on the first KPI by name. The PO (Marco Penuela) should be told about this and about the limit of 100.
- Existing findings, unchanged by this card: the KPI Improvement maths can show an Increase KPI with a negative improvement and baseline 0.00 (for example First Contact Resolution in the test analysis); the analysis id comes from the client without an ownership check; a typo "KPI Reconcilation:" in the report heading; the calculators table keeps its own column header "Improvement".
- The KPI reconciliation snapshot feature (cvp-core-automation) plans to change the same blocks in its slice S4: agree the order with it before it starts.

# VAL-64 — KPI Improvement Screen - Adjustments — Test Plan & Cases

Based on: 01-spec.md v0.3, 02-design.md v0.2. Status: Draft (not executed). Author role: os-qa-tester.

## 1. Scope & Strategy
- **Under test:** popup "KPI Improvement" of `Summary` (`KPIReconciliation`, `KPIReconciliationDetails`) and the report section of `AnalysisAsset` (`KPIReconciliationDetailsPDF`), module `UseCaseValueProposition`, Dev only.
- **Type:** UI checks with Playwright through `os-visual-check` (before and after screenshots, `expectText`, `count`, console errors), plus a static check of the model with `oml` after the staged change. No data, no SQL, no integration.
- **Key idea:** this change must not alter any number. Every UI test compares values before and after; only titles, the Target sign, the KPI list grouping and the row limit may differ.
- **Test data (Dev, chosen 2026-12-08 with the developer; no production data):** session **7977** ("temp", analysis 3076; its Key is not committed: `visual-scenario.json` has `<SESSION_KEY>` and `<SESSION_ID>`, replace them locally, a ready copy is in `evidence/private/visual-scenario.local.json`), type "Value of Genesys Solutions", benefit level Likely. It has 9 KPIs in 3 channels plus one KPI without channel, and a Decrease and several Increase KPIs.
  - A1 (several channels, Decrease and Increase): **available**, session 7977.
  - A2 (KPI without channel): **available**, "Cost Per Contact" (session 7977).
  - A3 (negative combined improvement): **not found** in the 9 KPIs; TC-05 is NOT VERIFIABLE at runtime, checked statically (`Abs` in the Target expression).
  - A4 (more than 50 KPIs or calculators): **does not exist** in Dev (maximum 9 KPIs per analysis, 8 calculators per KPI); TC-10 and TC-11 are static checks of Max Records.
  - A5 (report): `AnalysisAsset?Key=` shows an error in the browser before the change ("Cannot read properties of null (reading 'style')"), so the report cannot be compared by URL. TC-12 and TC-13 use a static check (`oml describe` of the four titles) and a manual download by the developer (manual script step 4).
- **Entry:** spec and design approved (done), baseline captured before the publish, staged change reviewed by `os-reviewer`.
- **Exit:** every AC and BR has a PASS or an explicit NOT VERIFIABLE with reason; no new console errors; no BLOCKER or MAJOR defect.
- **Not in scope:** calculation correctness (known findings KR-01..KR-07 of the assessment), the "Improvement" column header of `KPIReconciliationRowDetail`, mobile (desktop only), performance tests.

## 2. Traceability Matrix
| Requirement / rule | Test cases |
|---|---|
| R1 titles in the popup | TC-01, TC-02 |
| R2 Target without sign | TC-03, TC-04, TC-05 |
| R3 grouped by channel | TC-06, TC-07, TC-08, TC-09 |
| R4 limit 100 (BR4) | TC-10, TC-11 |
| R5 titles in the report | TC-12, TC-13 |
| BR1 no calculation change | TC-02, TC-14 |
| BR2 Target absolute value | TC-03, TC-04, TC-05 |
| BR3 channel of a KPI / "No channel" last | TC-06, TC-08 |
| BR2 for KPIs without direction | TC-17 |
| Role (Summary Registered only; report roles unchanged) | TC-15 |
| Regression of the touched module | TC-16 |

## 3. Test Cases
| TC-ID | Title | Type | Priority | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|
| TC-01 | Popup shows the four new titles in order | Functional | High | Baseline captured | Open `Summary`, click **KPI Improvement**, select a KPI | A1 | Cards read "Baseline", "Target", "Net Difference", "Improvement" left to right; old titles "Initial Value", "Result Value", "% Difference" are absent; the text "Improvement" appears once as a card title |
| TC-02 | Values unchanged after the rename | Regression | High | Baseline values recorded per card | Compare each card's value before and after, for 2 KPIs | A1 | Baseline = old Initial Value; Target = old Improvement without sign; Net Difference = old Result Value; Improvement = old % Difference; descriptions under the cards unchanged |
| TC-03 | Target of a Decrease KPI has no "-" | Functional | High | — | Select a Decrease KPI; read the Target card | A1 | Old value "-30 secs" now "30 secs"; the number matches the absolute value of the old one |
| TC-04 | Target of an Increase KPI | Functional | High | Baseline values (§5.1) | Select an Increase KPI (IVR Containment Rate, Occupancy Rate, Self-Service Containment Rate); read the Target card | A1 | Same text as before (no sign, same decimals, same unit). For FCR the baseline shows "-7,003.34" (the prefix is applied today because of the direction read from the current row): after the change "7,003.34" |
| TC-05 | Negative combined improvement shows no sign | Boundary | Medium | — | Select the KPI with a negative improvement | A3 | Target shows the absolute value, no "-" and no "--"; Net Difference and Improvement (old Result / %) keep their own sign as before |
| TC-06 | KPIs grouped by channel with headers | Functional | High | — | Open the popup; read the left list | A1 | One header per channel (channel name), alphabetical; KPIs under the right header, alphabetical inside the group; each KPI appears once |
| TC-07 | Selecting a KPI in a grouped list | Functional | High | — | Click a KPI of the second group | A1 | The KPI is highlighted; the right side shows its cards and table; headers are not clickable; the first KPI of the first group is selected when the popup opens |
| TC-08 | KPI without channel in the last group | Boundary | Medium | — | Open the popup | A2 | Group "No channel" is the last group and contains that KPI |
| TC-09 | Same KPI count as before | Regression | High | KPI count recorded in baseline | Count the KPIs in the list before and after | A1 | Same number of KPIs; none duplicated (a KPI has one channel) |
| TC-10 | Limit of the KPI list is 100 | Static + data volume | Medium | — | `oml describe` of `KPIReconciliation`: Max. Records of `GetPerformanceMetrics`; if data exists, open the popup | A4 | Max. Records = 100 (was 50); with 51 to 100 KPIs all are listed |
| TC-11 | Limit of the calculators table is 100 | Static + data volume | Medium | — | `oml describe` of `KPIReconciliationDetails`: Max. Records of the calculators query; if data exists, count rows | A4 | Max. Records = 100 (was 50); table rows = calculators of the KPI; Target sums all rows |
| TC-12 | Report shows the four new titles | Functional | High | Report switch on | Generate the report (PDF) or open `AnalysisAsset?Key=` and read the KPI sections | A5 | Each KPI section has "Baseline", "Target", "Net Difference", "Improvement" |
| TC-13 | Report values and "-" prefix unchanged | Regression | High | Baseline of the report | Compare before/after | A5 | Values equal to the baseline; a Decrease KPI still shows "-" in the report Target (spec open question 1); descriptions unchanged |
| TC-14 | Popup and report agree on the numbers | Consistency | Medium | — | Compare popup Baseline/Net Difference/Improvement with the report for the same KPI | A1/A5 | Same values (Target differs only by the sign for Decrease KPIs, known) |
| TC-15 | Roles unchanged | Security | Medium | — | Open `Summary` and the popup as Registered; open `AnalysisAsset?Key=` anonymously (as today) | Registered user; any Key | Same access as before the change; no new element exposes data; no console errors |
| TC-16 | Regression of `UseCaseValueProposition` | Regression | Medium | `projects/kpi-improvement/regression.md` is empty today | Re-run the scenarios in the index (none yet) and the Summary smoke check: open `Summary`, open the other popups (Settings, Investment, Cost of Delay), no errors | A1 | Other popups still open; no new console errors |
| TC-17 | KPIs without direction | Boundary | Medium | Baseline values (§5.1) | Select Cost Per Contact, Sales Conversion, Santa Believer Index and the second AHT (no direction in the model) | A1 | Target shows no sign; Net Difference and Improvement unchanged from the baseline |
Security note: no new input and no new entry point, so no tampering test beyond TC-15. The existing IDOR on `BenefitAnalysisId` (KR-01) is not in scope.

## 4. Automation
- Feature scenario `visual-scenario.json` (to be created in this folder with `os-visual-check`): login, open `Summary` of A1, click **KPI Improvement**, `expectText` the four titles, screenshot per KPI; the same for the report (`AnalysisAsset`). Run `--phase before` **before** the publish and `--phase after` after it, then `--report`. Record the Target text of the Decrease KPI in the scenario.
- Static checks with `oml` on the staged and the published file: Max Records, the Target expression, the aggregate sort and the four Text values.
- No SQL Sandbox, no export checks, no BDD `_Tests` module (not needed).

## 4b. Manual test script (developer, about 5 minutes)
1. Open an analysis you know, `Summary`, **KPI Improvement**. Check the four titles and that nothing looks cut or misaligned.
2. Click a Decrease KPI: the Target has no "-".
3. Check that the left list reads well: headers by channel, KPIs under them, the selected KPI is clear.
4. Download the report and check the four titles in the KPI section.
5. Look at the popup with a narrow browser window (the group headers must not overlap the KPI names).

## 4c. Regression
| Module (touch list) | Scenarios re-run | Result |
|---|---|---|
| UseCaseValueProposition | none indexed yet; TC-16 smoke check; this feature's scenario is added to `projects/kpi-improvement/regression.md` after execution | — |

## 5. Verification Results
### 5.1 Baseline (before any publish)
Captured 2026-12-08 23:25 UTC, session 7977, level Likely, popup of `Summary`. The deploy marker "Net Difference" is absent from the published `KPIReconciliationDetails` script at that time (the old build is live). Screenshots: `evidence/private/visual/before-*.png` (git-ignored); values: `evidence/private/before-values.json`. Console errors per shot: 2 (a CORS error of a tag-manager request, present before the change; not caused by this feature). Left list: 9 KPIs; 4 cards per KPI.

| # | KPI (channel) | Initial Value | Improvement (to be Target) | Result Value | % Difference |
|---|---|---|---|---|---|
| 0 | Average Handle Time (AHT) (Inbound Voice) | 600.00 Secs | -120.00 Secs | 480.00 Secs | 20.00 % |
| 1 | Average Handle Time (AHT) (Inbound Digital) | 480.00 Secs | 241.32 Secs | 238.68 Secs | 50.28 % |
| 2 | Cost Per Contact (no channel) | 100.00 | 97.18 | 2.82 | 97.18 % |
| 3 | First Contact Resolution (FCR) (Inbound Voice) | 0.00 | -7,003.34 | 7,003.34 | -7,003.34 % |
| 4 | IVR Containment Rate (Inbound Voice) | 20.00 % | 0.68 % | 20.68 % | 3.40 % |
| 5 | Occupancy Rate (Inbound Voice) | 0.00 % | 719.34 % | 719.34 % | 719.34 % |
| 6 | Sales Conversion (no channel shown on the right) | 0.00 | 0.00 | 0.00 | 0.00 % |
| 7 | Santa Believer Index (Christmas Channel) | 0.00 | 0.00 | 0.00 | 0.00 % |
| 8 | Self-Service Containment Rate (Inbound Voice) | 20.00 % | 9.60 % | 29.60 % | 48.00 % |

Notes from the baseline (not changed by this feature, to report to the PO):
- FCR is an Increase KPI but shows a "-" on the Improvement card and an Initial Value of 0.00 while its rows start at 25.00, 0.00 and 0.00; the % Difference is -7,003.34 %. The sign comes from the direction of the row read after the loop; the baseline comes from a single row. This is the finding KR-06 of the KPI reconciliation assessment.
- The right pane shows "Channel:" empty for Cost Per Contact and Sales Conversion (no reconciliation row); the new list groups by the KPI's own channel, so Sales Conversion will appear under "Inbound Voice" (channel 1 in the model) while its right pane shows no channel. Expected, and to confirm with the PO.
- Report baseline: not obtainable by URL (see §1, A5).

### 5.2 After S1 (published v8566, 2026-12-08 23:43 UTC)
Deploy marker "Net Difference" found in `KPIReconciliationDetails.mvc.js` (it was absent in the baseline). Session 7977, level Likely. Same 9 shots; console errors per shot: 2 (same CORS tag-manager error as the baseline, no new ones). Values extracted per KPI and compared automatically with the baseline: **9 of 9 KPIs** have the four titles in order, the same description texts, the same KPI and channel, and the same values; the Target equals the baseline Improvement without its sign. Screenshots: `evidence/private/visual/after-*.png`; values: `evidence/private/after-values.json`. Static check on the published v8566 with `oml describe`.

| TC | Result | Evidence |
|---|---|---|
| TC-01 titles in order | **PASS** | 9/9 KPIs: "Baseline", "Target", "Net Difference", "Improvement"; old titles absent from the cards (the table header "Improvement" of the calculators table stays) |
| TC-02 values unchanged | **PASS** | Baseline, Net Difference and Improvement equal the baseline for all 9 KPIs; descriptions unchanged |
| TC-03 Decrease KPI without "-" | **PASS** | AHT Inbound Voice: "-120.00 Secs" → "120.00 Secs" |
| TC-04 Increase KPIs | **PASS** | IVR 0.68 %, Occupancy 719.34 %, Self-Service 9.60 % unchanged; FCR "-7,003.34" → "7,003.34" as planned |
| TC-05 negative improvement | **NOT VERIFIABLE** at runtime (no such KPI in Dev); static: both `FormatDecimal` calls use `Abs(ImprovementMath)` and the "-" prefix is gone (0 occurrences) |
| TC-11 calculators limit | **PASS (static)** | Max. Records of `GetBenefitAnalysisCalculatorsByBenefitAnalysiId` = 100 (was 50); no data above 8 rows to test at runtime |
| TC-12 titles in the report | **PASS (static)**; runtime NOT VERIFIABLE | `KPIReconciliationDetailsPDF` has "Baseline", "Target", "Net Difference", "Improvement"; the report page cannot be opened by URL; the developer's manual check (script step 4) is pending |
| TC-13 report values and "-" | **PASS (static)** | PDF block still has the "-" prefix (1 occurrence) and no `Abs`; runtime comparison pending the manual check |
| TC-14 popup vs report numbers | **NOT VERIFIABLE** | needs the report to render |
| TC-17 KPIs without direction | **PASS** | Cost Per Contact 97.18, Sales Conversion 0.00, Santa Believer Index 0.00, AHT Inbound Digital 241.32: no sign; other cards equal the baseline |
| TC-06..10, 15, 16 | Not run | belong to S2 (TC-06..10) and the final regression (TC-15, TC-16) |

Layout: the after screenshot of the popup was read (not only the counts): the four cards keep their alignment and the new titles fit on one line; nothing overlaps.

Observations (not defects of this slice):
- The report block `KPIReconciliationDetailsPDF` keeps Max. Records 50 on its own aggregate (out of scope), so for a KPI with more than 50 calculators the popup (100) and the report (50) would differ.
- FCR still shows "-7,003.34 %" under Improvement and Baseline 0.00 (existing finding KR-06).

### 5.3 After S2 (published v8567, 2026-12-09 00:11 UTC)
Deploy markers: the block CSS contains `kpi-list-group` and the script `KPIReconciliation.mvc.js` contains `GetKPIChannels` (the block CSS did deploy). Session 7977, level Likely. Static check on the published v8567: `GetPerformanceMetrics` Max. Records 100 and `order groups by NoChannel, ChannelName, KPIName`; `GetKPIChannels` Max. Records 100, fetch at start.
List as rendered (DOM order, read from the page): [Christmas Channel] Santa Believer Index; [Inbound Digital] Average Handle Time (AHT); [Inbound Voice] Average Handle Time (AHT), First Contact Resolution (FCR), IVR Containment Rate, Occupancy Rate, Sales Conversion, Self-Service Containment Rate; [No channel] Cost Per Contact. Each header has `role="heading"` and `aria-level="3"`. Screenshot read: `evidence/private/visual/after-s2-popup-list.png` (the group headers are small navy labels above their KPIs, no overlap). Values per KPI (all 9 opened one by one) are identical to the S1 after state (set comparison: identical). Console errors: 2 per shot, same CORS tag-manager error as the baseline.

| TC | Result | Evidence |
|---|---|---|
| TC-06 grouped by channel | **PASS** | 4 groups in the expected order; KPIs alphabetical inside a group; the two AHT rows now sit under different channels |
| TC-07 selecting a KPI | **PASS** | each of the 9 KPIs opens its cards and table; headers are not `kpi-list-item` rows; on opening, the first KPI of the first group (Santa Believer Index) is selected |
| TC-08 KPI without channel last | **PASS** | group "No channel" is last and holds Cost Per Contact |
| TC-09 same KPI count and values | **PASS** | 9 KPIs before and after, none repeated, none missing; card values equal the S1 state |
| TC-10 limit of the KPI list | **PASS (static)** | Max. Records 100 (was 50); no analysis above 9 KPIs to test at runtime |
| TC-15 roles | **PASS (partial)** | `Summary` opens for the Registered session as before; no role or access change in the diff; the anonymous screens were not touched |
| TC-16 regression of the module | **PASS (partial)** | Cost of Delay, Settings and Benefit Schedule popups open from `Summary` with no new console error; the "Investment" and "ROI" buttons are not found by those labels on the screen (not checked) |

Observations:
- With the new order the popup opens on "Santa Believer Index" (first KPI of the first group), not on AHT as before; this is what R3 says.
- Sales Conversion now appears under "Inbound Voice" (its channel in the model) while its right pane still shows no channel (as announced in 5.1).
- `visual-scenario.json`: the first shot now selects the third list row (AHT, Inbound Voice) so that its expected text stays valid.

## 6. Defects
None yet.

## 7. Exit Assessment
S1 and S2: ready from QA's side for the popup (all verifiable cases PASS). Pending: the developer's manual check of the report titles (TC-12, TC-13, TC-14) and of the visual polish (manual script). TC-05 and the data above 50 rows stay NOT VERIFIABLE at runtime.

## Observed conventions
none new

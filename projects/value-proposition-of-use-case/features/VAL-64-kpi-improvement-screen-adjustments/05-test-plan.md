# VAL-64 — KPI Improvement Screen - Adjustments — Test Plan & Cases

Based on: 01-spec.md v0.3, 02-design.md v0.2 (TC-01..17, executed). TC-18..22 added for spec v0.4, TC-23..27 for v0.5 (executed, see 5.5 to 5.7). TC-28..33 added for spec v0.6 / design v0.7 (slice S5, R9 to R11; executed, see 5.8, waiting for the design approval and the publish). Status: S5 executed 2026-12-09 (5.8). Author role: os-qa-tester.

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
| R6 channel groups and selected KPI (v0.4) | TC-18, TC-19 |
| R7 no sign in rows and report Target (v0.4), BR6 | TC-20, TC-21, TC-22 |
| R8 popup polish (v0.5), BR7 | TC-23, TC-24, TC-25 (title: superseded in part by R9, see TC-28), TC-26, TC-27 |
| R9 title: channel, vertical line, KPI in blue (v0.6), BR7 | TC-28, TC-29 |
| R10 one divider on the left panel (v0.6), BR8 | TC-30, TC-31 |
| R11 28 / 28 px around the line under the cards (v0.6), BR9 | TC-32 |
| S5 deploy markers and BR1 (no number changes) | TC-33 |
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
| TC-17 | KPIs without direction | Boundary | Medium | Baseline values (§5.1) | Select Cost Per Contact, Sales Conversion, Santa Believer Index and the second AHT (no direction in the model) | A1 | Target shows no sign; Net Difference and Improvement unchanged from the baseline || TC-18 | Channel header and indent | Functional / visual | Medium | Slice 3 published | Open the popup; screenshot the list | Session with several channels | Channel titles larger, bold, tinted with an orange bar; KPIs indented slightly to the right; headers not clickable |
| TC-19 | Selected KPI marker | Functional / visual | High | Slice 3 published | Click each KPI in turn; screenshot | Any KPI of two channels | Only the selected KPI is bold with a blue bar and has no background; the previous one returns to normal; the first KPI is selected on open; values unchanged |
| TC-20 | Calculator rows without sign (Decrease) | Functional | High | Baseline rows | Open a Decrease KPI (for example AHT) | Calculators with Initial > Result | Improvement column has no "-"; equals the absolute value of the baseline row |
| TC-21 | Calculator rows, Increase and worse-than-baseline | Boundary | Medium | Baseline rows | Open an Increase KPI; a row whose change goes against the direction, if any (else static check of the expression) | — | No sign anywhere in the column; the Increase rows equal the baseline |
| TC-22 | Report Target and rows without sign | Functional / regression | High | Report switch on | Static check of `KPIReconciliationDetailsPDF` and `KPIReconciliationRowDetail`; developer opens the report | Decrease KPI | No "-" in the Target card or rows; Baseline, Net Difference, Improvement unchanged; popup and report agree (TC-13 and TC-14 now expect no "-") |
| TC-23 | Smaller channel titles | Visual | Low | S4 published | Open the popup; compare with the S3 screenshot | Session 7977 | Channel titles about 0.875rem (14px), bold, tinted, orange bar; KPI names unchanged |
| TC-24 | Selected KPI in blue, no bar | Functional / visual | High | S4 published | Click several KPIs | Two channels | Selected name bold and rgb(7,116,193); no left bar, no background; one selected at a time |
| TC-25 | Title above the cards **(CHANGED by S5: the one-text "Channel: KPI" expectation no longer holds after R9; re-run as TC-28 and TC-29; the S4 result PASS stays valid for v8569)** | Functional | High | S4 published | Select KPIs of two channels and one "No channel" KPI | Occupancy Rate, Cost Per Contact | S4 (v8569): "Inbound Voice: Occupancy Rate"; "Cost Per Contact" alone; title follows the selection; card values unchanged. After S5: the title is the two-part title of TC-28 / TC-29 (no ":"); the selection-following and unchanged-values checks stay |
| TC-26 | Channel label removed | Functional | Medium | S4 published | Read the line above the table | Any KPI | No "Channel:" label in the popup; the report still has its line (static) |
| TC-27 | Column names | Functional | Medium | S4 published | Read the table header; static check of the report block | Any KPI | "Contributing capability", "Benefit or method" in popup and report; other headers and values unchanged |
| TC-28 | Title in two parts: channel, line, KPI in blue (R9) | Functional / visual | High | S5 published; baseline captured | Select "Average Handle Time (AHT)" of "Inbound Voice" and then of "Inbound Digital"; read the title; measure the line and the colours | Session 7977 | Title text "Inbound Voice", a vertical line, "Average Handle Time (AHT)"; no ":" in the text; channel colour unchanged (dark); KPI name `rgb(7,116,193)` (`#0774c1`); line 2 px wide, `#7a8794`, about 1.1em tall, 12 px of space on each side (measured); title follows the selection for all 9 KPIs |
| TC-29 | Title without a channel, heading and a11y (R9) | Functional / accessibility | Medium | S5 published | Select "Cost Per Contact" (no channel); inspect the title element | Session 7977 | Only the KPI name in `#0774c1`, no line, no leading gap; title keeps `role="heading"` and `aria-level="2"`; the line has `aria-hidden="true"`; one title visible at a time; a long channel + KPI name wraps without overlap |
| TC-30 | One divider, on the left panel (R10, BR8) | Functional / visual | High | S5 published | Open the popup; read the computed borders of both panels | Session 7977 | Left panel: right border 1 px solid `#c3c6c8`; right panel: left border colour transparent (no `#c3c6c8` line on its left); exactly one visible vertical divider between the panels; the line spans the full height of the list panel (measured) |
| TC-31 | Right panel does not shift (R10) | Boundary | Medium | Baseline x of the right content (before) | Compare the x of the right panel content (title, cards) before and after | Session 7977 | Same x as before (0 px shift; the 1 px transparent border is kept); if different, record the shift (spec A12) |
| TC-32 | Spacing around the line under the cards: 28 / 28 px (R11, BR9) | Functional / visual | High | S5 published | Measure, for 2 KPIs (one with 3 rows, one with an empty table), the distance from the bottom of the four cards to the line and from the line to the header "Contributing capability" | Session 7977 (AHT Inbound Voice, Sales Conversion) | Cards to line = 28 px (was 20); line to header = 28 px (was 46); the empty row left by S4 takes 0 px; the line is still 1 px |
| TC-33 | Deploy markers and numbers unchanged (S5, BR1) | Static + regression | High | S5 published | (1) Served `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css` contains the token definitions `--ucvp-kpi-accent: #0774c1`, `--ucvp-panel-line: #c3c6c8`, `--ucvp-title-divider: #7a8794` (inside `:root`) and the usages `var(--ucvp-kpi-accent)` (in `.kpi-detail-title-kpi` and `.kpi-list-item-selected`), `var(--ucvp-panel-line)` (in `.kpi-panel-list`), `var(--ucvp-title-divider)` (in `.kpi-detail-title-divider`), plus `.kpi-panel-detail` and `border-color: transparent`. (2) Served `css/UseCaseValueProposition.BlocksSupport.KPIReconciliationDetails.css` contains `.benefit-kpi-chart-container.kpi-detail-line`, `margin-top: 28px`, `padding-top: 28px` and `.kpi-detail-table-header`. (3) The four touched widgets (two panels, line container, header row) have no `style` attribute in the live DOM; computed colours resolve to `rgb(7, 116, 193)`, `rgb(195, 198, 200)` and `rgb(122, 135, 148)` (tokens defined at runtime: `getComputedStyle(document.documentElement).getPropertyValue('--ucvp-kpi-accent')` is not empty). (4) Compare the four cards and the table rows of the 9 KPIs with `s4-after-values.json`; click through the 9 KPIs; console errors | Session 7977 | All markers found (exact spelling confirmed after the publish); cards and rows identical to the S4 values; 9 KPIs click through; no new console error (the 2 tag-manager errors are known) |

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

### 5.4 Baseline for S3 (before publish)
Captured 2026-12-09 (Dev, published v8567, S2 live, S3 not installed or published), session 7977, popup of `Summary`. Screenshots in `evidence/private/visual/s3-before-*.png` (git-ignored): `s3-before-popup-list-first-selected.png` (list with channel groups, first KPI Santa Believer Index selected), `s3-before-popup-list-fcr-selected.png` (another KPI selected), `s3-before-calc-aht-decrease.png` (AHT Inbound Voice, Decrease), `s3-before-calc-ivr-increase.png` (IVR Containment Rate, Increase), plus one per KPI `s3-before-popup-<n>-<kpi>.png`. Values (cards and calculator rows of all 9 KPIs): `evidence/private/s3-before-values.json`. Console errors: 2 per load (the tag-manager CORS error already present in 5.1). The report page cannot be opened by URL: no report baseline (see §1, A5). Card labels now read Baseline / Target / Net Difference / Improvement (S1 text).

List at baseline (S2 grouping, 9 KPIs, DOM order): Christmas Channel > Santa Believer Index; Inbound Digital > AHT; Inbound Voice > AHT, FCR, IVR Containment Rate, Occupancy Rate, Sales Conversion, Self-Service Containment Rate; No channel > Cost Per Contact. Channel titles are small dark-blue text and KPIs are not indented; the selected KPI has a light-blue background.

Improvement column of the calculator (TC-20 / TC-21 compare against these; "after" must show the absolute value, no "-"):

| KPI (channel) | Direction | Capability / Benefit | Initial | Result | Improvement (baseline) | Expected after S3 |
|---|---|---|---|---|---|---|
| AHT (Inbound Voice) | Decrease | Agent Copilot / Reduced Handle Time | 600.00 | 540.00 | -60.00 | 60.00 |
| AHT (Inbound Voice) | Decrease | Predictive Routing / Reduced Handle Time PR | 600.00 | 588.00 | -12.00 | 12.00 |
| AHT (Inbound Voice) | Decrease | Speech and text analytics / Reduced Handle Time STA | 600.00 | 552.00 | -48.00 | 48.00 |
| AHT (Inbound Digital) | Decrease | Agent Copilot / Reduced Digital Handle Time with Auto-summarization | 480.00 | 238.68 | -241.32 | 241.32 |
| Cost Per Contact (no channel) | Decrease | Agent Copilot / Improved First Contact Resolution | 100.00 | 2.82 | -97.18 | 97.18 |
| IVR Containment Rate (Inbound Voice) | Increase | Speech and text analytics / Reduced Volume of Interactions | 20.00 | 20.68 | 0.68 | 0.68 (unchanged) |
| Self-Service Containment Rate (Inbound Voice) | Increase | Virtual Agent / Reduced Volume of Interactions | 20.00 | 29.60 | 9.60 | 9.60 (unchanged) |
| Occupancy Rate (Inbound Voice) | Increase | Agent Copilot / Reduced Transfers - Occ | 0.00 | 719.34 | 719.34 | 719.34 (unchanged) |
| FCR (Inbound Voice) | Increase | Agent Copilot / Reduced Training Time for New and Current Employees | 25.00 | 7,011.22 | 6,986.22 | 6,986.22 (unchanged) |
| FCR (Inbound Voice) | Increase | Predictive Routing / Improved First Contact Resolution 2A | 0.00 | 8.12 | 8.12 | 8.12 (unchanged) |
| FCR (Inbound Voice) | Increase | Speech and text analytics / Improved First Contact Resolution 2B | 0.00 | 9.00 | 9.00 | 9.00 (unchanged) |

Cards at baseline (Baseline / Target / Net Difference / Improvement): AHT Voice 600.00 Secs / 120.00 Secs / 480.00 Secs / 20.00 %; AHT Digital 480.00 / 241.32 / 238.68 / 50.28 %; FCR 0.00 / 7,003.34 / 7,003.34 / -7,003.34 %; IVR 20.00 % / 0.68 % / 20.68 % / 3.40 %; Occupancy 0.00 % / 719.34 % / 719.34 % / 719.34 %; Self-Service 20.00 % / 9.60 % / 29.60 % / 48.00 %; Cost Per Contact 100.00 / 97.18 / 2.82 / 97.18 %; Santa and Sales Conversion all 0.00. Cards already show no "-" on Target (S2); S3 does not change cards, only the rows, the list style and the report.

Observations: no Increase row goes against its direction in session 7977 (no negative Increase row), so TC-21 needs a static check of the expression for that case. Sales Conversion has no calculator rows (empty table), and the right pane shows "Channel:" empty for it and for Cost Per Contact.


### 5.5 After S3 (published v8568)
Run 2026-12-09, Dev, session 7977. Published v8568 (uploaded 2026-12-09T14:24:47Z by paulo.resende; previous v8567). Deploy markers live in the served `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: `1.0625rem`, `#2f6fe0`, `#e6ebf5` each found once. Static checks on `oml studio pull --version published` (v8568, scratch folder, read only with `oml describe`).
Evidence (git-ignored): `evidence/private/s3-after-values.json` (vs `s3-before-values.json`), `s3-after-styles-initial.json` (computed styles), `s3-after-extra.json`, screenshots `evidence/private/visual/s3-after-popup-list-first-selected.png`, `s3-after-popup-<n>-<kpi>.png` (9 KPIs), `s3-after-popup-narrow-700.png`. Scripts (scratchpad, one-off): `s3after.js`, `s3extra.js`.

| TC | Result | Evidence |
|---|---|---|
| TC-18 Channel groups | PASS | Computed style of the four headers: 17px (= 1.0625rem), bold navy `rgb(35,57,93)`, tint `rgb(230,235,245)`, 5px orange left bar `rgb(255,79,31)`; cursor `auto`; clicking a header changes nothing (selection stays on the same KPI, `selAfterHeaderClick` 1). KPIs have `padding-left` 26px (indented). Screenshot confirms the look. |
| TC-19 Selected KPI | PASS | On open: exactly 1 of 9 items selected (Santa Believer Index): weight 700, navy, 3px left bar `rgb(47,111,224)`, background transparent. Others weight 400, transparent bar. After clicking IVR: still exactly 1 selected (IVR). Cards and rows unchanged (below). |
| TC-20 Rows without sign (Decrease) | PASS | AHT Voice 60.00 / 12.00 / 48.00, AHT Digital 241.32, Cost Per Contact 97.18; no "-" in the six rows; Initial and Result cells identical to before. |
| TC-21 Increase and worse-than-baseline | PASS (runtime for Increase rows) / static for the reversed case | IVR, Self-Service, Occupancy, FCR rows identical to baseline (0.68, 9.60, 719.34, 6,986.22, 8.12, 9.00). Published expression: `FormatDecimal(Abs(Result - If(IsCalculated, Rec, Initial)), 2, ...)`, so no sign can appear for any case; there is no runtime row that goes against its direction in session 7977. |
| TC-22 Report Target and rows | NOT VERIFIABLE (runtime) / static PASS | Report cannot be opened by URL. Published `KPIReconciliationDetailsPDF` has `Abs(ImprovementMath)` in both `FormatDecimal` calls (0 and 2 decimals), the same as the popup; `ImprovementMath`, Baseline, Net Difference untouched; the removed input `PerformanceMetricImpactionDirectionId` has 0 occurrences in RowDetail, Details and PDF. |
| BR1 values unchanged | PASS | All 9 KPIs: cards (Baseline, Target, Net Difference, Improvement) and channel label identical to `s3-before-values.json`; only the six Improvement cells above differ, as expected. Santa, FCR, IVR, Occupancy, Self-Service, Sales rows: 0 differences. |
| TC-16 smoke | PASS | Popup opens and all 9 KPIs click through. 2 console errors, both the third-party tag manager CORS call (`web-fire.genesys.com/tacos/mp.php`) and its `ERR_FAILED`: not from this module, not new. (Other popups of `Summary` were not opened in this run: only the KPI popup was exercised.) |

Contrast (computed from the live values): navy `#23395d` on tint `#e6ebf5` = 9.68:1 (AA and AAA for text); navy on white 11.57:1; selection bar `#2f6fe0` on white 4.70:1 (above the 3:1 needed for a non-text indicator). Selected KPI text is navy on white.
Narrow window (viewport resized to 700 px with the popup open): no page scroll, but the popup content is clipped on the left (list pane and first card cut). No baseline at that width, so not attributed to S3; recorded as DEF-01 (MINOR, unverified origin).
Remaining for the developer: manual script below (report) and the visual polish.

Manual script for the report (3 lines):
1. In session 7977 open the report with the KPI Improvement titles on and go to the AHT Inbound Voice KPI.
2. Check the Target card and the Improvement column of its three rows: no "-" (60.00 / 12.00 / 48.00), Baseline and Net Difference as in the popup.
3. Check Cost Per Contact (97.18) and one Increase KPI (IVR 0.68) the same way; popup and report must agree.
4. (S4, v8569) In the KPI table header of the report read "Contributing capability" and "Benefit or method" (not "Capability" and "Benefit name"); the other headers (Initial, Result, Improvement) are unchanged and the header lines up with the rows, no odd wrapping.
5. (S4) The line "Channel: <name>" above the report table is still there (only the popup lost it) and the Target is still the same as in step 2 and 3.

### 5.6 Baseline for S4 (before publish)
Captured 2026-12-09 (Dev, published v8568, S3 live, nothing of S4 installed or published), session 7977, popup of `Summary`. Script (scratchpad, one-off): `s4cap.js`. Evidence (git-ignored): `evidence/private/s4-before-values.json` (styles, header cells, all 9 KPIs with 4 cards, channel line, selected-item style and rows) and screenshots in `evidence/private/visual/`: `s4-before-popup-first-selected.png` (Santa Believer Index selected), `s4-before-popup-5-occ-selected.png` (Occupancy Rate, Inbound Voice), `s4-before-popup-8-cpc-selected.png` (Cost Per Contact, No channel), `s4-before-popup-0-santa-selected.png`. Console errors: 2 (tag-manager CORS, as before).

Values to compare after S4:

| Item | Baseline (v8568) | Expected after S4 |
|---|---|---|
| Channel header size | 17px (1.0625rem), bold, navy `rgb(35,57,93)`, tint `rgb(230,235,245)`, 5px orange bar `rgb(255,79,31)` | about 14px (0.875rem), bold, tinted, orange bar kept |
| KPI item size | 14px, weight 400, navy/dark text | unchanged |
| Selected KPI | weight 700, colour navy `rgb(35,57,93)`, background transparent, 3px left bar `rgb(47,111,224)` | weight 700, colour `rgb(7,116,193)`, no left bar, no background |
| Title above the cards | none | "Inbound Voice: Occupancy Rate"; "Cost Per Contact" alone |
| "Channel:" line above the table | shown (right-aligned): "Channel: Inbound Voice" (Occupancy), empty "Channel:" for Cost Per Contact and Sales Conversion | not shown |
| Table headers | Capability / Benefit name / Initial / Result / Improvement | Contributing capability / Benefit or method / Initial / Result / Improvement |
| Table values | Occupancy: Agent Copilot, Reduced Transfers - Occ, 0.00, 719.34, 719.34; Cost Per Contact: Agent Copilot, Improved First Contact Resolution, 100.00, 2.82, 97.18 | unchanged |

Cards at baseline (Baseline / Target / Net Difference / Improvement), identical to §5.4 after S3 and to be unchanged after S4 (BR1): Santa 0.00 / 0.00 / 0.00 / 0.00 %; AHT Digital 480.00 / 241.32 / 238.68 / 50.28 %; AHT Voice 600.00 / 120.00 / 480.00 / 20.00 %; FCR 0.00 / 7,003.34 / 7,003.34 / -7,003.34 %; IVR 20.00 % / 0.68 % / 20.68 % / 3.40 %; Occupancy 0.00 % / 719.34 % / 719.34 % / 719.34 %; Sales Conversion 0.00 all (empty table); Self-Service 20.00 % / 9.60 % / 29.60 % / 48.00 %; Cost Per Contact 100.00 / 97.18 / 2.82 / 97.18 %.

Note: the selected item colour is already navy (not the target blue) and the left bar is 3px blue, so TC-24 must check both the colour change and the bar removal. The report cannot be opened by URL: no report baseline (static check only, as in §5.5).

### 5.7 After S4 (published v8569)
Run 2026-12-09, Dev, session 7977. Published v8569 (uploaded 2026-12-09T15:37:39Z by paulo.resende; previous v8568), from `oml studio versions UseCaseValueProposition --refresh`. Deploy markers live in the served `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: `0.875rem`, `kpi-detail-title`, `color: #0774c1` each found once; `1.0625rem` and `#2f6fe0` gone (0). Texts `Contributing capability` and `Benefit or method` found once each in the published `KPIReconciliationDetails` and `KPIReconciliationDetailsPDF` (pulled v8569 to the scratchpad, read only with `oml describe`; `Benefit name` 0 occurrences).
Evidence location: same as the baseline, i.e. the feature folder `evidence/private/` (git-ignored), so before and after sit together: `s4-after-values.json` (vs `s4-before-values.json`) and `visual/s4-after-popup-first-selected.png`, `visual/s4-after-popup-<n>-<kpi>-selected.png` (all 9 KPIs). Script (scratchpad, one-off): `s4after.js` (adapted from `s4cap.js`; adds title, heading and header-geometry capture).

| TC | Result | Evidence |
|---|---|---|
| TC-23 Smaller channel titles | PASS | The four headers (Christmas Channel, Inbound Digital, Inbound Voice, No channel): 14px (was 17px), weight 700, tint `rgb(230,235,245)`, orange bar 5px `rgb(255,79,31)` unchanged. KPI items still 14px, weight 400. Screenshot confirms. |
| TC-24 Selected KPI in blue, no bar | PASS | For all 9 KPIs clicked in turn: exactly 1 item selected, weight 700, colour `rgb(7,116,193)` (was navy), background transparent, left border now `rgba(0,0,0,0) 3px` (was blue `rgb(47,111,224)` 3px): bar gone, the 3px transparent border stays so the indent did not move (KPI names at the same x as in the baseline screenshot). Unselected items unchanged (400, `rgb(39,43,48)`). |
| TC-25 Title above the cards | PASS | Title element `.kpi-detail-title` (role heading, aria-level 2, 20px bold) sits above the first card (y 177 vs 219 for Occupancy). Texts: "Inbound Voice: Occupancy Rate", "Inbound Digital: Average Handle Time (AHT)" and "Inbound Voice: Average Handle Time (AHT)" (the two same-name AHT KPIs are told apart), "Christmas Channel: Santa Believer Index", "Inbound Voice: Sales Conversion" (listed under Inbound Voice in the left list, so consistent), "Cost Per Contact" alone (group "No channel"). Follows the selection for all 9 clicks; right on first open ("Christmas Channel: Santa Believer Index" with Santa selected, no click). Only one title visible at a time. |
| TC-26 Channel label removed | PASS (popup) / static PASS (report) | No line starting "Channel:" in the popup table area for any of the 9 KPIs (the rows start at the header line; a text search for "Channel:" only matches the title of the Christmas Channel KPI). Published `KPIReconciliationDetails` has 0 "Channel:" texts; `KPIReconciliationDetailsPDF` still has `Text value=Channel:` plus the channel Expression. |
| TC-27 Column names | PASS (popup) / static PASS (report); report runtime NOT VERIFIABLE | Popup header row reads "Contributing capability, Benefit or method, Initial, Result, Improvement" for every KPI. Layout: header cells 24px high (one line, no wrap), "Contributing capability" 263px wide starting at the same x (343) as the row cells; in the screenshots the headers line up with the rows (Agent Copilot under "Contributing capability", benefit text under "Benefit or method", numbers right-aligned under their headers). Heading structure: 4 group headings (aria-level 3) and the title (aria-level 2). Report: `KPIReconciliationDetailsPDF` published has both new texts, none of the old, `Channel:` line kept, and `Abs(ImprovementMath)` still in both Target `FormatDecimal` calls. The report cannot be opened by URL, so runtime is NOT VERIFIABLE (manual script below). |
| BR1 / BR7 values unchanged | PASS | All 9 KPIs: the four card values identical to `s4-before-values.json`; table rows (capability, benefit, Initial, Result, Improvement) identical once the two header names are normalised; Sales Conversion still has an empty table. |
| Smoke | PASS | All 9 KPIs click through; 2 console errors in the run, the same count as the baseline (tag-manager CORS call and its failure, as in S3). The text of the two errors was not re-read in this run. No new error count. |

Observation (not a defect): the title shows the channel from the same data as the left list, so "Inbound Voice: Sales Conversion" shows a channel although the old right-pane label was empty for that KPI (that label read a different source, the calculator rows, which are empty for Sales Conversion).
Remaining for the developer (report, runtime): extended manual script in §5.5 (steps 4 and 5).

### 5.8 After S5 (published, QA run 2026-12-09)
Dev, session 7977, popup of `Summary`, headless Chromium 1440x900. **Deploy check first:** the served `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css` (1693 bytes) contains each v0.9 marker once (`--ucvp-kpi-accent: #0774c1`, `--ucvp-panel-line: #c3c6c8`, `--ucvp-title-divider: #7a8794` inside `:root`; `var(--ucvp-kpi-accent)` twice, `var(--ucvp-panel-line)`, `var(--ucvp-title-divider)`; `.kpi-panel-list`, `.kpi-panel-detail`, `kpi-detail-title-divider`, `kpi-detail-title-kpi`, `border-width: 0 1px 0 0`, `border-color: transparent`); the served `...KPIReconciliationDetails.css` (1181 bytes) contains `.benefit-kpi-chart-container.kpi-detail-line`, `margin-top: 28px`, `padding-top: 28px`, `.kpi-detail-table-header`. The published version number (v8571 or newer) could **not** be confirmed: `oml studio` does not answer (Studio not running; not started, as instructed). Scripts (scratchpad, one-off): `s5after.js`, `s5x.js`. Evidence (git-ignored): `evidence/private/s5-after/s5-after-values.json` (9 KPIs) vs `evidence/private/s5-before-values.json`; screenshots in `evidence/private/s5-after/` (`after-Christmas_ChannelSanta_Believer_Index.png`, `after-Inbound_VoiceAverage_Handle_Time_AHT_.png` = channel KPI, `after-Cost_Per_Contact.png` = no channel; the long name `Self-Service Containment Rate` / `Average Handle Time (AHT)` titles are measured for all 9 KPIs, but not screenshotted separately: the popup layout is the same).

| TC | Result | Evidence |
|---|---|---|
| TC-28 Title in two parts | PASS | All 8 channel KPIs: title children = SPAN channel (`rgb(39,43,48)`), DIV `kpi-detail-title-divider`, SPAN `kpi-detail-title-kpi` (`rgb(7,116,193)`). No ":" in any title. Divider: `border-left 2px solid rgb(122,135,148)` (#7a8794), width 2, height 22 px (= 1.1 x 20px), margin 12px left and right. Title follows the selection for all 9 KPIs (AHT Voice vs AHT Digital told apart). |
| TC-29 No channel, heading, a11y | PASS | "Cost Per Contact": no divider in the DOM, channel span width 0, KPI span x = title x (327.89, no leading gap), colour `rgb(7,116,193)`. Title `role="heading"` `aria-level="2"` on all 9; divider `aria-hidden="true"`; one visible title at a time. Longest names (Self-Service Containment Rate, First Contact Resolution (FCR)) fit on one line at 1440 px; wrapping at narrow width not tested. |
| TC-30 One divider, left panel | PASS | `.kpi-panel-list`: border-right `1px solid rgb(195,198,200)` (#c3c6c8), left 0; spans y 177 to 766 (589 px, taller than the right panel, i.e. the full row height). `.kpi-panel-detail`: border-left `1px solid rgba(0,0,0,0)` (transparent), right 0. Screenshots show one visible vertical line. |
| TC-31 No shift of right panel | PASS | Right panel x 306.89 and right content x 342.89 on all 9 KPIs = baseline (0 px shift); left panel x 31.5, width 275.39 = baseline. Right panel height is 10 px lower than the baseline on every KPI (330 to 320, 386 to 376, 526 to 516, ...): follows from the removed empty row / header margin, not a defect. |
| TC-32 28 / 28 px around the line | PASS | All 9 KPIs identical: cards bottom to line **28** (baseline 20); line (1px border excluded) to the top of the header row **28** and to the "Contributing capability" text 28 (baseline raw 46 / 47, i.e. 29 raw in the same measure as the baseline); line container margin-top 28px, padding-top 28px, border-top 1px `rgb(195,202,212)` unchanged; header row margin-top 0. The empty row is gone: first child of the container is `kpi-detail-table-header` (24 px). |
| TC-33 Deploy markers, tokens, numbers | PASS (one wording note) | Markers: see above, all found. Runtime tokens on `:root`: `--ucvp-kpi-accent` `#0774c1`, `--ucvp-panel-line` `#c3c6c8`, `--ucvp-title-divider` `#7a8794` (all non-empty). Line container and header row have no `style` attribute. The two **panels** do carry `style="width: 20%;"` and `style="width: 80%; margin-left: 0px;"`: these are the pre-existing Reactive column widths, not S5 declarations (borders, padding and margins of S5 come from the classes); TC-33 step 3 should read "no S5 declaration inline". Cards (4 per KPI) and the AHT / Cost Per Contact table rows identical to the S4 values (Voice AHT 600/120/480/20.00 %; Cost Per Contact 100/97.18/2.82/97.18). |
| S1 to S4 regression | PASS (Max Records NOT VERIFIABLE here) | 4 channel groups present (Christmas Channel, Inbound Digital, Inbound Voice, No channel; headings level 3), 9 KPI items; exactly 1 selected per click, weight 700, `rgb(7,116,193)`; card titles Baseline / Target / Net Difference / Improvement; Improvement column "60.00 / 12.00 / 48.00" and "97.18" without sign; headers "Contributing capability / Benefit or method / Initial / Result / Improvement". Max Records 100 is an aggregate property: not observable in the DOM, last checked statically in S2. |
| Console | PASS | 2 errors, same two as the baseline (tag-manager CORS and its `net::ERR_FAILED`); no new error. |
| Report screen | NOT VERIFIABLE | Not opened (no URL access, pre-existing error as noted); static risk checked in the design: the Details sheet rules use no token, so the report keeps its colours. Added to the manual script. |

Visual comparison: `after-Inbound_VoiceAverage_Handle_Time_AHT_.png` matches `s5-previews/preview-divider4.png` (channel in dark, thin grey divider, KPI in blue, one line between the panels, 28 px around the line under the cards); the only pixel difference is 1 px in x of the right content, which is the preview's approximation (measured shift vs baseline is 0). `after-Cost_Per_Contact.png`: blue KPI name alone, no divider.

Manual script for S5 (developer): (1) open the popup and judge the look of the title divider and the single panel line; (2) open the report and confirm the table still looks as before (no wrong spacing, blue values intact); (3) glance at the popup at a narrow width (DEF-01 is still open).

## 6. Defects
| DEF-01 | MINOR | KPI popup at narrow width | At a 700 px viewport the popup is clipped on the left (list pane and part of the cards not visible). Expected: popup fits or scrolls. Actual: clipped. Origin not established (no narrow baseline); likely pre-existing popup sizing. Screenshot s3-after-popup-narrow-700.png. |

## 7. Exit Assessment
S1 and S2: ready from QA's side for the popup (all verifiable cases PASS). S3 (v8568): TC-18..21 PASS, TC-22 static PASS and runtime NOT VERIFIABLE, 1 MINOR (DEF-01). S4 (v8569): TC-23..26 PASS, TC-27 PASS in the popup and static PASS in the report (runtime NOT VERIFIABLE), no new defect; remaining for the developer: report manual script steps 1 to 5 and the visual polish. Pending: the developer's manual check of the report titles (TC-12, TC-13, TC-14) and of the visual polish (manual script). TC-05 and the data above 50 rows stay NOT VERIFIABLE at runtime.

## Observed conventions
none new

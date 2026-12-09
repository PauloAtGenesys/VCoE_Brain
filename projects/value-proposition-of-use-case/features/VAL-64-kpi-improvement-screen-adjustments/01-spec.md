# VAL-64 — KPI Improvement Screen - Adjustments — Spec

Status: Approved (v0.5) by the developer on 2026-12-09. v0.4 published as v8568. PO (Marco Penuela) still has to be told about R6, R7 and R8; no PO reply seen by Claude.
Version: 0.5
Approved by (v0.3): Paulo Resende (developer) — 2026-12-08 (in conversation; v0.3 change to R4 chosen by the developer). v0.4: Paulo Resende (developer) approved the written spec on 2026-12-09, in conversation, after choosing the options (mockups, sign rule). Product Owner: Marco Penuela — the PO's answers to the open questions of v0.1 were relayed by the developer (2026-12-08); no separate PO message was seen by Claude. The v0.3 ceiling (100) is to be told to the PO.
Source card: card.md (2026-12-08)

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.5 | 2026-12-09 | Visual review of the popup (annotated screenshot, 7 points). R8: smaller channel titles; selected KPI in the Target blue, without the left bar; no "Channel:" label above the calculator table; table headers "Contributing capability" and "Benefit or method"; new title "Channel: KPI" above the four cards. | Paulo Resende (developer), 2026-12-09; PO to be told |
| 0.4 | 2026-12-09 | Change request after the feature was closed. R6: the channel groups in the KPI list must be clearly visible (bigger title on a tinted background, calculators indented) and the selected KPI is marked without a background. R7: no minus sign in the Improvement column of the calculator table, and no "-" prefix on the Target card of the report; values shown as absolute values. Closes open question 1. | Paulo Resende (developer), 2026-12-09; PO to be told |
| 0.1 | 2026-12-08 | First draft from the card, the published model (v8565) and the developer's answers | — |
| 0.3 | 2026-12-08 | R4: Service Studio (Reactive) requires Max. Records on every aggregate, so "no limit" becomes a ceiling of 100 (was 50) on both queries; the developer chose 100 | Paulo Resende (developer) |
| 0.2 | 2026-12-08 | PO answers: Target never shows a sign (absolute value, also when it is negative); "No channel" and alphabetical order accepted; PDF now in scope for the **card titles** (R5). PO named: Marco Penuela. | Paulo Resende (developer); PO answers relayed by the developer |

## 1. Context & Goal
The "KPI Improvement" popup on `Summary` (module `UseCaseValueProposition`) shows, for the selected KPI, four cards
(baseline, combined improvement, projected result, % difference) and a table by calculator. The KPIs are listed on the
left. Goal: use the business wording requested by the Value COE, show the Target without a sign, and list the KPIs
grouped by channel, with no cap on the number of KPIs. The report (PDF) gets the same card titles. No calculation changes.
v0.4: the channel groups are made easier to see, the selected KPI gets a clearer marker, and the minus sign is also removed from the Improvement column of the calculator table and from the Target card of the report.

## 2. Scope (in / out)
In: the popup of `Summary` (blocks `KPIReconciliation`, `KPIReconciliationDetails` and, from v0.4, `KPIReconciliationRowDetail`) and the **card titles and the Target sign** of the report block `KPIReconciliationDetailsPDF`.
Out:
- A truly unlimited list (not possible in Reactive; see R4).
- Any other part of the PDF (there only the four titles and, from v0.4, the sign of the Target card and of the calculator rows change).
- All maths: baseline, improvement, result, % difference, data evidence level.
- Core modules, data model, the descriptions under the cards.

## 3. Roles & Permissions
No change. `Summary` stays open to role `Registered` only. The report screen `AnalysisAsset` keeps its roles.

## 4. Requirements and acceptance criteria
### VAL-64-R1 — Card titles in the popup
As a seller or value consultant, I want the four KPI cards to use the Value COE wording, so that the popup matches the business language.
Scenario: Titles shown
  Given I open the KPI Improvement popup of a saved analysis
  When a KPI is selected
  Then the four cards are titled, in this order, "Baseline", "Target", "Net Difference" and "Improvement"
  And the text under each card is unchanged
  And the values of the cards are the same as before the change (BR1)
Business rules: BR1

### VAL-64-R2 — Target without a sign
As a seller, I want the Target card to show the value without any minus sign, so that the target reads as a size, not as a direction.
Scenario: KPI that should decrease
  Given a KPI whose impact direction is Decrease and a combined improvement of 30 secs
  When the popup shows that KPI
  Then the Target card shows "30 secs" (no "-" in front)
Scenario: KPI that should increase
  Given a KPI whose impact direction is Increase and a combined improvement of 12.50
  When the popup shows that KPI
  Then the Target card shows "12.50" followed by the unit, as before
Scenario: Negative combined improvement
  Given a KPI whose combined improvement is negative (the KPI gets worse), for example -5.00
  When the popup shows that KPI
  Then the Target card shows "5.00" followed by the unit, with no sign (BR2)
Business rules: BR2

### VAL-64-R3 — KPI list grouped by channel
As a seller, I want the KPIs on the left grouped by channel, so that I find a KPI by the channel it belongs to.
Scenario: Groups
  Given the analysis has KPIs from more than one channel
  When I open the popup
  Then the left list shows one group per channel, with the channel name as header
  And the groups are sorted by channel name, and the KPIs inside a group by KPI name
  And a KPI without a channel appears in a last group "No channel" (BR3)
Scenario: Selecting a KPI
  Given the grouped list
  When I click a KPI
  Then that KPI is highlighted and the right side shows its cards and table, as before
  And the first KPI of the list is selected when the popup opens
Business rules: BR3

### VAL-64-R4 — Higher limit on the number of KPIs
As a seller, I want to see every KPI of the analysis, so that none is missing from the popup. (Reactive aggregates must have a Max. Records value, so the cap is raised from 50 to 100.)
Scenario: More than 50
  Given an analysis with more than 50 and up to 100 KPIs, or a KPI with more than 50 and up to 100 calculators
  When I open the popup
  Then all KPIs are listed, and the cards and the table of a KPI include every calculator
Scenario: Ceiling
  Given the limit of 100 is the documented ceiling of both queries (BR4)

### VAL-64-R5 — Card titles in the report
As a seller, I want the PDF report to use the same four card titles as the popup, so that the popup and the report say the same.
Scenario: Titles in the report
  Given the report configuration has "KPI Improvement" switched on
  When the report is generated
  Then each KPI section shows the four cards titled "Baseline", "Target", "Net Difference" and "Improvement"
  And the values and the descriptions under the cards are unchanged (the sign is covered by R7)

### VAL-64-R6 — Channel groups and selected KPI easier to see (v0.4)
As a seller, I want the channel groups in the KPI list to stand out and the selected KPI to be obvious, so that I read the list at a glance.
Scenario: Channel header
  Given the grouped KPI list
  When I open the popup
  Then each channel title is larger than the KPI names, bold, on a tinted background with an accent bar on its left
  And the KPIs of a channel are indented a little to the right of the channel title (BR5)
Scenario: Selected KPI
  Given a KPI is selected
  Then its name is bold and a thin blue bar shows on its left; it has no background colour
  And the other KPIs keep the normal weight and no bar
  And the channel titles are not clickable and never look selected
Business rules: BR5

### VAL-64-R7 — No minus sign in the calculator table and in the report Target (v0.4)
As a seller, I want no minus sign in the Improvement column of the calculator table, so that it matches the Target card, which already shows no sign.
Scenario: Decrease KPI
  Given a KPI whose impact direction is Decrease and a calculator that reduces it from 120 to 90
  When the popup shows the calculator table
  Then the Improvement column of that row shows "30.00" (no "-")
Scenario: Increase KPI
  Given a KPI whose impact direction is Increase and a calculator that raises it from 10 to 12.5
  Then the Improvement column shows "2.50", as before
Scenario: Calculator that makes the KPI worse
  Given a calculator whose change goes against the KPI direction (for example 90 to 120 on a Decrease KPI)
  Then the Improvement column shows "30.00", with no sign (BR6)
Scenario: Report
  Given the report has "KPI Improvement" switched on
  Then the Target card of each KPI shows its value with no "-" and as an absolute value, as in the popup
  And the calculator rows of the report (same block as the popup) show no sign
  And Baseline, Net Difference and the % Improvement values are unchanged (BR1)
Business rules: BR1, BR2, BR6
### VAL-64-R8 — Popup polish after visual review (v0.5)
As a seller, I want a calmer list, a clear title for what I am looking at and clearer column names, so that the popup reads at a glance.
Scenario: Smaller channel titles
  Given the grouped KPI list
  Then the channel titles are a little smaller than in v0.4 (about 0.875rem (14px)), still bold, tinted, with the orange bar
Scenario: Selected KPI
  Given a KPI is selected
  Then its name is bold and in the same blue as the Target value (#0774c1), with no left bar and no background (supersedes the bar of R6)
Scenario: Title above the cards
  Given a KPI is selected
  Then a title above the four cards reads "<Channel>: <KPI name>", for example "Inbound Voice: Occupancy Rate", bold and larger than the card titles
  And for a KPI without a channel it shows only the KPI name
  And it changes when another KPI is selected
Scenario: Channel label removed
  Given the calculator table
  Then the line "Channel: <name>" above the table is not shown in the popup
Scenario: Column names
  Given the calculator table, in the popup and in the report
  Then the first column header reads "Contributing capability" and the second "Benefit or method" (was "Capability" and "Benefit name")
  And the other headers and all values are unchanged
Business rules: BR1, BR7

## 5. Business Rules
- BR1: No calculation changes. Baseline, improvement, result and % difference are computed exactly as today, at the benefit level of the session.
- BR2: In the popup the Target card shows the absolute value of the combined improvement: no direction sign and no sign of its own.
- BR4: The KPI list and the calculators of a KPI are limited to 100 rows each (Max. Records = 100). Today's real maximum in Dev is 9 KPIs and 8 calculators per KPI.
- BR7 (v0.5): The Target blue for the selected KPI is the colour already used by the Target value in the popup (`#0774c1`, also used in the Improvement column). The title above the cards uses the channel name and the KPI name already loaded for the list; no new query.
- BR5: The indent of the KPIs under a channel is subtle (about 14 px more than the channel title padding); colours follow the existing Genesys palette (orange accent, navy text, blue selection).
- BR6: The Improvement column of a calculator row shows the absolute value of the difference between Initial and Result; the direction is not shown as a sign. Only the display changes, not the maths (BR1).
- BR3: The channel of a KPI is the channel stored on the KPI itself (one channel per KPI). A KPI without a channel belongs to the group "No channel", listed last.

## 6. Data Impact
None. No entities, attributes or data are created or changed.

## 7. Integrations
None. The channel master data is already read from the Value Framework (`CVP_VF_Channel_CS`) by the same screen.

## 8. Non-functional
- Higher cap: both queries return up to 100 rows in one query each (no query inside a loop).
- Texts in English. Group headers are readable as headings (accessibility).
- The Data Evidence Level and the "secs" formatting stay unchanged.

## 9. Slices (vertical, 1–2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| S1 | R1, R2, R4 (calculators query, 100), R5 | Popup with new card titles, Target without sign, all calculators in the table; report with the new titles | UseCaseValueProposition (`KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`) | — | XS (proposed ≤ 0.5 day) |
| S2 | R3, R4 (KPI list) | Left list grouped by channel, up to 100 KPIs | UseCaseValueProposition (`KPIReconciliation`) | — | XS (proposed ≤ 0.5 day) |
| S4 | R8 | Smaller channel titles, selected KPI in blue without bar, title "Channel: KPI", no channel label, new column names | UseCaseValueProposition (`KPIReconciliation`, `KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`) | S3 published | XS (proposed ≤ 0.5 day) |
| S3 | R6, R7 | Clearer channel groups and selected KPI; no sign in the calculator rows; report Target without the "-" | UseCaseValueProposition (`KPIReconciliation`, `KPIReconciliationRowDetail`, `KPIReconciliationDetailsPDF`, module CSS) | S1, S2 published | XS (proposed ≤ 0.5 day) |

Estimate is a proposal; the card has none.

## 10. Assumptions
- A1: The "buttons" of the card are the four cards of the popup (not buttons).
- A2: Item 2 of the card ("if negative, show as positive") means the Target card shows the absolute value, with no sign (PO answer, relayed 2026-12-08).
- A3: A KPI has at most one channel (field `PerformanceMetric.EngagementChannel`). *(Verified in the model, v8565.)*
- A4: "Change the title in the PDF" means the four card titles only, not the "-" prefix (developer, 2026-12-08).
- A5: Removing the "-" prefix also removes the existing "--" defect in the popup (negative improvement of a Decrease KPI).
- A6 (v0.4): The look of R6 is the "Proposal A" mockup with selection option 2, chosen by the developer on 2026-12-09. Exact sizes and colours are confirmed against the module theme at implementation.
- A8 (v0.5): Points 5 and 6 of the screenshot (column names) apply to the popup **and** to the report, so both say the same. Points 4 and 7 (channel label, title) are for the popup only: the report has no title above its cards and keeps its "Channel:" line so the channel is not lost there. **To confirm with the developer.**
- A9 (v0.5): "Decrease the font size" of the channel titles means from 1.0625rem to about 0.875rem (14px). 
- A10 (v0.5): Removing the "left bracket" means the blue bar of the selected KPI; the selection is then shown by bold and blue only.
- A7 (v0.4): Absolute value in the calculator rows and in the report Target, as for the popup Target (developer, 2026-12-09, following the PO rule of BR2).

## 11. Open questions (non-blocking)
1. ~~Should the report also drop the "-" prefix of its Target card?~~ Answered 2026-12-09 (developer): yes, see R7. PO to be told.
2. Estimate for the Aha! card (proposed: 1 day in total).

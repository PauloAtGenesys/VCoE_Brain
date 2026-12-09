# VAL-64 — KPI Improvement Screen - Adjustments — Spec

Status: Approved
Version: 0.3
Approved by: Paulo Resende (developer) — 2026-12-08 (in conversation; v0.3 change to R4 chosen by the developer). Product Owner: Marco Penuela — the PO's answers to the open questions of v0.1 were relayed by the developer (2026-12-08); no separate PO message was seen by Claude. The v0.3 ceiling (100) is to be told to the PO.
Source card: card.md (2026-12-08)

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-08 | First draft from the card, the published model (v8565) and the developer's answers | — |
| 0.3 | 2026-12-08 | R4: Service Studio (Reactive) requires Max. Records on every aggregate, so "no limit" becomes a ceiling of 100 (was 50) on both queries; the developer chose 100 | Paulo Resende (developer) |
| 0.2 | 2026-12-08 | PO answers: Target never shows a sign (absolute value, also when it is negative); "No channel" and alphabetical order accepted; PDF now in scope for the **card titles** (R5). PO named: Marco Penuela. | Paulo Resende (developer); PO answers relayed by the developer |

## 1. Context & Goal
The "KPI Improvement" popup on `Summary` (module `UseCaseValueProposition`) shows, for the selected KPI, four cards
(baseline, combined improvement, projected result, % difference) and a table by calculator. The KPIs are listed on the
left. Goal: use the business wording requested by the Value COE, show the Target without a sign, and list the KPIs
grouped by channel, with no cap on the number of KPIs. The report (PDF) gets the same card titles. No calculation changes.

## 2. Scope (in / out)
In: the popup of `Summary` (blocks `KPIReconciliation` and `KPIReconciliationDetails`) and the **card titles** of the report block `KPIReconciliationDetailsPDF`.
Out:
- A truly unlimited list (not possible in Reactive; see R4).
- The "-" prefix and any other part of the PDF (only the four titles change there). See open question 1.
- All maths: baseline, improvement, result, % difference, data evidence level.
- Core modules, data model, `KPIReconciliationRowDetail`, the descriptions under the cards.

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
  And the values, the descriptions under the cards and the "-" prefix of the report are unchanged (see open question 1)

## 5. Business Rules
- BR1: No calculation changes. Baseline, improvement, result and % difference are computed exactly as today, at the benefit level of the session.
- BR2: In the popup the Target card shows the absolute value of the combined improvement: no direction sign and no sign of its own.
- BR4: The KPI list and the calculators of a KPI are limited to 100 rows each (Max. Records = 100). Today's real maximum in Dev is 9 KPIs and 8 calculators per KPI.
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

Estimate is a proposal; the card has none.

## 10. Assumptions
- A1: The "buttons" of the card are the four cards of the popup (not buttons).
- A2: Item 2 of the card ("if negative, show as positive") means the Target card shows the absolute value, with no sign (PO answer, relayed 2026-12-08).
- A3: A KPI has at most one channel (field `PerformanceMetric.EngagementChannel`). *(Verified in the model, v8565.)*
- A4: "Change the title in the PDF" means the four card titles only, not the "-" prefix (developer, 2026-12-08).
- A5: Removing the "-" prefix also removes the existing "--" defect in the popup (negative improvement of a Decrease KPI).

## 11. Open questions (non-blocking)
1. PO / developer: should the report also drop the "-" prefix of its Target card, so the popup and the report match? (Today the report keeps it for Decrease KPIs.)
2. Estimate for the Aha! card (proposed: 1 day in total).

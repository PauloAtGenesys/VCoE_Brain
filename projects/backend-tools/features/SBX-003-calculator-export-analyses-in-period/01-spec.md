# SBX-003 — CalculatorExport: number of analyses in the chosen period — Spec

Status: Approved
Version: 0.2
Approved by: Paulo Resende (developer; no PO) — 2026-12-15 (in conversation)
Source card: none; request in conversation, 2026-12-15

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-15 | First draft | pending |
| 0.2 | 2026-12-15 | Q1 to Q4 decided by the developer: Excel column, filters as proposed, analyses with no calculator are NOT counted, line above the table | Paulo Resende |

## 1. Context & Goal
`CalculatorExport` (Backend Tools, Dev v27) lists, per calculator, **Times Used** (distinct benefit analyses that use it in the chosen period, SBX-001, user-created only, SBX-002) and exports it to Excel. The same analysis can use several calculators, so the Times Used column cannot be added up. The developer wants to know **how many analyses were updated (or created) inside the chosen period**, as one number, on the screen and in the Excel.

## 2. Scope
- In: one total, "Analyses in period", on the `CalculatorExport` screen and in the Excel export, following the same period and the same reference date as SBX-001.
- Out: the table columns, the switches, the period inputs, roles, other modules.

## 3. Roles & Permissions
Unchanged (screen `Registered`).

## 4. Requirements and acceptance criteria
### SBX-003-R1 — Total of analyses in the period
As the developer, I want to see how many analyses were updated or created in the chosen period, so that I can relate the calculator usage to the overall activity.

Scenario: Period chosen
  Given a From and/or To date
  Then a line "Analyses in period: N" is shown above the table, where N is the number of distinct benefit analyses whose reference date (UpdatedOn, else CreatedOn; SBX-001 BR1) is in the period, end date inclusive (SBX-001 BR2)
Scenario: No period
  Then N is the number of all analyses that satisfy the other rules
Scenario: Same rules as Times Used
  Then analyses left out by SBX-002 (all sessions Lead-generated or Automated) are not counted
Scenario: Number follows the filter immediately
  When the period changes or is cleared
  Then N refreshes together with the table
Scenario: Invalid period
  Then N does not change (as the table, SBX-001)
Scenario: Excel
  When I click Export
  Then every row of the Excel has the column `AnalysesInPeriod` with the same N, for the same period and the same rules as that Excel
Scenario: Empty period
  Then N is 0 and the existing empty behaviour applies (message, no file when a period is chosen)

## 5. Business Rules
- BR1: N = `COUNT(DISTINCT BenefitAnalysis.Id)` over the analyses that satisfy the period rule (SBX-001 BR1 and BR2) and the user-created rule (SBX-002 BR1) **and use at least one calculator** (an analysis with no row in the calculator-link table is not counted).
- BR2: each analysis counts once, whatever the number of calculators it uses.
- BR3: N and its output use the same rules: on the screen N follows the table, including the switches "Only Salesforce-linked analyses" and "Only active records"; in the Excel N follows the Excel, which is always Salesforce-linked and ignores the switches.

## 6. Data Impact
None. One extra Advanced SQL (or one extra output of the existing ones) in `CalculatorExport`.

## 7. Integrations
None.

## 8. Non-functional
Same performance care as SBX-002: no new full scans if the existing ones can be reused. The visual follows the approved layout style (classes only, no inline styles); a preview is shown before implementation.

## 9. Slices
| Slice | Requirements | Delivers | Modules | Depends on | Size |
|---|---|---|---|---|---|
| 1 | R1 | Total on screen and in the Excel | CalculatorExport | SBX-002 on `main` | 1 day |

## 10. Assumptions
- A1: "updated (or created)" means the SBX-001 reference date: UpdatedOn when it is filled, otherwise CreatedOn.
- A2: the total counts analyses, not calculators and not sessions.
- A3: the "Only active records" switch affects N through the calculator-analysis link and the calculator being active, as it does for the table.

## 11. Open questions
None. Decided 2026-12-15: Q1 Excel column `AnalysesInPeriod` (same value on every row); Q2 filters as proposed; Q3 analyses with no calculator are not counted; Q4 a line above the table.

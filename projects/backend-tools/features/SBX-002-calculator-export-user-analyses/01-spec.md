# SBX-002 — CalculatorExport: count only analyses created by users — Spec

Status: Approved
Version: 0.2
Approved by: Paulo Resende (developer; no PO) — 2026-12-14 (in conversation)
Source card: none; request in conversation, 2026-12-14

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-14 | First draft | pending |
| 0.2 | 2026-12-14 | Q1 to Q3 decided by the developer: also exclude `Automated`; analyses with no linked session are counted; with several sessions, exclude only when all are excluded | pending |

## 1. Context & Goal
`CalculatorExport` (Backend Tools, Dev v25) shows, per calculator, **Times Used** = number of distinct benefit analyses that use it, on the screen table and in the Excel export (SBX-001 added the period filter). Today every analysis counts, including those created by the automation (lead generation). The goal is that Times Used reflects only analyses **created by users**: an analysis created by the automation (exercise session `Lead-generated` or `Automated`) does not count.

## 2. Scope
- In: Times Used in the table (`GetCalculatorUsageList`) and in the Excel (`GetCalculatorData.SQL1`) excludes the analyses whose exercise session has status **Lead-generated** (`ExerciseStatus.LeadGenerated`, id 10) or **Automated** (`ExerciseStatus.Automated`, id 11).
- Out: the period filter, the two switches, the layout, roles and everything else of SBX-001.

## 3. Roles & Permissions
Unchanged (screen `Registered`).

## 4. Requirements and acceptance criteria
### SBX-002-R1 — Exclude analyses created by the automation
As the developer, I want Times Used to ignore analyses created by the automation (Lead-generated or Automated), so that the numbers show real user usage.

Scenario: Lead-generated or Automated analysis excluded
  Given a benefit analysis that uses calculator C and whose exercise session has status Lead-generated or Automated
  When the table is loaded (any period, any switches)
  Then that analysis is not counted in Times Used of C
Scenario: User analysis counted
  Given a benefit analysis that uses C and whose session has any other status, or no status
  Then it is counted as before
Scenario: Analysis with no linked session counted
  Given a benefit analysis with no `BenefitId` row in `ExerciseData`
  Then it is counted as before
Scenario: Several sessions
  Given an analysis linked to more than one session, only some Lead-generated or Automated
  Then it is counted; it is excluded only when all its sessions are Lead-generated or Automated
Scenario: Same rule in the Excel
  When I click Export
  Then the Excel counts Times Used with the same rule as the table (on top of its Salesforce-linked rule and the period)
Scenario: Calculator used only by excluded analyses
  Then it is not listed (as a calculator with no usage is not listed today)
Scenario: Period and switches still work
  Then the period (SBX-001), "Only Salesforce-linked analyses" and "Only active records" apply on top of the new rule, unchanged

## 5. Business Rules
- BR1: an analysis is **excluded** when it has at least one linked exercise session and **every** linked session has `SessionStatus` Lead-generated (10) or Automated (11). Any other status, a session with no status, and an analysis with no linked session are counted.
- BR2: the link analysis -> session is the existing one: `ExerciseData` (Label `BenefitId`, JSON `$.BenefitId`) -> `ExerciseSessionId`. An analysis can be linked to several sessions (BR1).
- BR3: the rule applies inside the SQL, before `COUNT(DISTINCT)`, in both queries, so the table and the Excel use the same logic.

## 6. Data Impact
None (no entity changes). Only the two Advanced SQL statements change.

## 7. Integrations
None.

## 8. Non-functional
No new inputs, no UI change. The query must keep `OPTION (RECOMPILE)`, the sort whitelist and paging.

## 9. Slices
| Slice | Requirements | Delivers | Modules | Depends on | Size |
|---|---|---|---|---|---|
| 1 | R1 | Both SQLs exclude Lead-generated and Automated | CalculatorExport | none | 0.5 day |

## 10. Assumptions
- A1: Lead-generated is `ExerciseStatus` id 10 and Automated is id 11 (KB `CVP_ValueProposition_CS`); to be confirmed in the real model (static entity record names and ids).

## 11. Open questions (non-blocking unless stated)
None. Decided 2026-12-14: Q1 also exclude Automated; Q2 analyses with no session are counted; Q3 exclude only when all sessions are excluded.

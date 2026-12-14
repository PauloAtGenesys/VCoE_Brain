# SBX-001 — Date range filter on CalculatorExport — Spec

Status: Approved
Version: 1.3
Approved by: Paulo Resende (developer; sandbox, no PO) — v1.0 to v1.2 on 2026-12-11, v1.3 on 2026-12-14 (in conversation)
Source card: none; request in conversation, 2026-12-11

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-11 | First draft | pending |
| 1.0 | 2026-12-11 | Empty result: message and no file (Q1 closed); approved | Paulo Resende |
| 1.1 | 2026-12-11 | Aligned to the real model read in Dev (published v22): table is one row per calculator with Times Used; the export has its own SQL and fixed Salesforce-linked rule; null UpdatedOn handling | Paulo Resende |
| 1.2 | 2026-12-11 | §8 wording only: native Input Date instead of 'Date pickers from OutSystems UI' (design decision Q1); no behaviour change | Paulo Resende |
| 1.3 | 2026-12-14 | Non-functional (deployment): the module must not depend on the sandbox theme module `SandboxPaulo`, so the app Backend Tools can go to Prod without the Sandbox Paulo application. Layout and default theme move to the team's (`GenesysGlobalWeb_TH` layout blocks, `OutSystemsUI` theme, as `DataExportTool`). No change to behaviour, SQL, roles or acceptance criteria; the screen header and menu look like the other Backend Tools screens. | Paulo Resende |

## 1. Context & Goal
The `CalculatorExport` screen (Dev, published v22) lists **one row per calculator** (Id, Name, Times Used = distinct benefit analyses that use it) with two switches (Only Salesforce-linked analyses, Only active records), and exports calculator data to Excel. The export always counts Salesforce-linked usage only and ignores the switches. Neither has a time limit. The developer wants to choose a period and see (and export) only the data of that period.

## 2. Scope
- In: "From" and "To" date pickers on the `CalculatorExport` screen; filter applied to the table and to the Excel export; clear button.
- Out: changing the existing switches or making the export follow them (the export keeps its fixed Salesforce-linked rule), other modules, promotion to Backoffice, role/security changes (known MAJOR deviations stay as in the KB).

## 3. Roles & Permissions
Unchanged (screen `Registered`).

## 4. Requirements and acceptance criteria
### SBX-001-R1 — Filter by period
As the developer, I want to choose a period, so that the table and the export show only data of that period.
Reference date of a benefit analysis = its update date; if it has none, its creation date (BR1).

Scenario: Both dates filled
  Given the screen is open
  When I choose From = 2026-11-01 and To = 2026-11-30
  Then Times Used counts only benefit analyses whose reference date is in that period, both ends included; calculators with no usage in the period are not listed (as today for zero usage)
Scenario: Export follows the filter
  Given a period is chosen
  When I click Export
  Then the Excel counts Times Used with the same period (same BR1 and BR2), on top of its existing rule (Salesforce-linked only)
Scenario: Only one date filled
  When only From (or only To) is filled
  Then the period is open-ended on the other side
Scenario: No dates (default)
  When both are empty
  Then all data is shown and exported, as today
Scenario: Clear
  When I click Clear
  Then both dates are emptied and all data is shown again
Scenario: Invalid period
  When From is after To
  Then a validation message is shown, and the table and export are not changed
Scenario: Empty result
  When no row matches the period
  Then the table area shows the message "No results for the selected period." and the Export does not generate a file (the same message is shown if Export is clicked)

## 5. Business Rules
- BR1: reference date of a benefit analysis = `UpdatedOn` if filled, otherwise `CreatedOn`. UpdatedOn is a mandatory DateTime, so "not filled" means NULL or the OutSystems null date (1900-01-01).
- BR2: the end date is inclusive for the whole day.
- BR3: the filter is applied inside the SQL of the table (`GetCalculatorUsageList`) and of the export (`GetCalculatorData.SQL1`), on the analyses before counting, so both use the same rule.

## 6. Data Impact
None (no entity changes). The two SQLs and `GetCalculatorData` gain two optional DateTime inputs (From, To).

## 7. Integrations
None.

## 8. Non-functional
Two native Input Date fields (From, To) bound to Date variables, no inline styles. Time zone: dates compared as server dates (assumption A2).

## 9. Slices
| Slice | Requirements | Delivers | Modules | Depends on | Size |
|---|---|---|---|---|---|
| 1 | R1 | Date pickers + filtered table + filtered export | CalculatorExport | none | 1 day |

## 10. Assumptions
- A1: the period applies to the benefit analysis (the unit counted in Times Used), not to the exercise session.
- A2: server time zone is enough.

## 11. Open questions (non-blocking)
None. (Q1, empty result on export, decided 2026-12-11: message, no file.)

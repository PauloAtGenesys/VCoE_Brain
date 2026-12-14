# SBX-001 — Tasks

Based on: 01-spec.md v1.2, 02-design.md v0.2 (slice 1), v0.4 (slice 2)

## Slice 1 — Date range filter on table and export (R1, all scenarios)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 1.1 | Fresh pull of published CalculatorExport (v22) and check no newer publication | CalculatorExport | pulled .oml (scratchpad) | `oml studio versions` shows v22 | Done |
| 1.2 | Test the new SQL predicates in the SQL Sandbox: baseline without period, From only, To only, both, boundaries, From = To, UpdatedOn 1900-01-01 fallback, null date as NULL and as 1900-01-01 | CalculatorExport | `GetCalculatorUsageList`, `GetCalculatorData.SQL1` (as text) | Results recorded in `06-implementation.md`; no-period row set equals baseline | Done |
| 1.3 | Client action `ValidateDateRange` | CalculatorExport | `ValidateDateRange` | Applies, no new errors | Done |
| 1.4 | `GetCalculatorData`: inputs `FromDate`/`ToDate`, output `IsEmpty`, `SQL1` change with `OPTION (RECOMPILE)`, If before `RecordListToExcel1` | CalculatorExport | `GetCalculatorData` | Applies, no new errors | Done |
| 1.5 | Screen: local vars, `GetCalculatorUsage` inputs, `GetCalculatorUsageList` change | CalculatorExport | `CalculatorExport` screen vars, `GetCalculatorUsage`, `GetCalculatorUsageList` | Applies, no new errors | Done |
| 1.6 | Screen: widgets in `Filters`, `OnFilterChange`, `ClearDatesOnClick`, `ExportOnClick`, empty-state If, `ExportNote` text | CalculatorExport | as design section 5 and 4.2 to 4.6 | `saved: true`, no newErrors, no newWarnings | Done |
| 1.7 | `oml validate`, `oml check --diff`, `oml review` | CalculatorExport | staged file | Clean; summary shown | Done |
| 1.8 | `os-reviewer` review, then `oml install`, merge and publish by the developer, `os-qa-tester` after-checks | CalculatorExport | n/a | Reviewer APPROVED; developer says "published"; tests pass | Done (v23 published, QA pass; reviewer APPROVED WITH COMMENTS) |

Tasks 1.3 to 1.6 were done in one `oml apply` (one spec, `evidence/apply-spec.json`); 1.8 waits for `os-reviewer`. Details in `06-implementation.md`.

Publish after the slice (review → merge → publish → tests).

## Slice 2 — Fix slice (v0.4): DEF-01 and DEF-02 from QA of v23
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 2.1 | Fresh pull of published CalculatorExport (v23) and check no newer publication | CalculatorExport | pulled .oml (scratchpad) | `oml studio versions` shows v23 | Done |
| 2.2 | Check the OutSystems UI utility classes in the real theme; missing ones go to the module's own style sheet | CalculatorExport | screen style sheet | Result recorded in `06-implementation.md` | Done |
| 2.3 | SQL Sandbox: new end predicate gives the same numbers as v23 for all SBX-001 periods and boundaries, and To = 9999-12-31 no longer errors | CalculatorExport | `GetCalculatorUsageList`, `GetCalculatorData.SQL1` (as text) | Results recorded; old = new for every case | Done |
| 2.4 | DEF-01: replace the end predicate in both SQLs | CalculatorExport | `GetCalculatorUsageList`, `GetCalculatorData.SQL1` | Applies, no new errors | Done |
| 2.5 | DEF-02: Filters area as in `preview-v2/` (switches row, `Period` row, Clear), classes in the screen style sheet, no inline style | CalculatorExport | `Filters`, `Period` and children, screen style sheet | Applies, no new errors | Done |
| 2.6 | `oml validate`, `oml check --diff`, `oml review` against v23 | CalculatorExport | staged file | Clean; summary shown | Done |
| 2.7 | `os-reviewer`, then `oml install`, merge and publish by the developer, `os-qa-tester` re-runs (To = 9999-12-31, SQL checks, screenshots at 1280 and 375 px) | CalculatorExport | n/a | Reviewer APPROVED; developer says "published"; tests pass | Done (v24 published, QA run 2 pass; DEF-03 accepted) |

## Slice 3 — Theme swap (spec 1.3, design 0.5), for the deployment of Backend Tools to Prod
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 3.1 | Pull published CalculatorExport (v24), check no newer publication | CalculatorExport | .oml (scratchpad) | `oml studio versions` shows v24 | Done |
| 3.2 | Apply: references to `GenesysGlobalWeb_TH` (LayoutTopMenu, Menu), set the two block instances, default theme `OutSystemsUI`, Remove Unused Dependencies | CalculatorExport | screen `CalculatorExport`, module settings, references | `saved: true`, no new errors or warnings | Done |
| 3.3 | `oml review`, `oml check --diff`, `os-reviewer` | CalculatorExport | staged file | APPROVED | In progress |
| 3.4 | `oml install`, merge and publish by the developer | CalculatorExport | n/a | Published | Open |
| 3.5 | `os-qa-tester`: screen opens, filter and export still give the same numbers (smoke), screenshots 1280 and 375 px | CalculatorExport | n/a | Pass | Open |

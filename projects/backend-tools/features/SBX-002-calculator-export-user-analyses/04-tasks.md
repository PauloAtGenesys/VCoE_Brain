# SBX-002 — Tasks

Based on: 01-spec.md v0.2, 02-design.md v0.1 (both Approved 2026-12-14). Base module version: CalculatorExport v26.

## Slice 1 — Both SQLs exclude Lead-generated and Automated (R1, BR1 to BR3)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 1.1 | Fresh pull of `CalculatorExport` (published v25) and the producer `CVP_ValueProposition_CS` (v154); check the version is still v25 | CalculatorExport | none | `oml studio versions` shows v25 newest; sha256 recorded | Done |
| 1.2 | Test the final SQL texts in the SQL Sandbox before the apply (no-rule vs new rule, periods, switches, synthetic cases) | CalculatorExport | `GetCalculatorUsageList`, `SQL1` (text only) | Numbers equal the design's evidence (table 11,399 / 65; Excel 1,629 / 54); synthetic cases all OK; files in `evidence/sql-final/` | Done |
| 1.3 | Add references `ExerciseSession` (full) and `ExerciseStatus` | CalculatorExport | References to `CVP_ValueProposition_CS` | `oml apply` with `references` saved | Done by the developer in Manage Dependencies; published as CalculatorExport v26 (full `ExerciseSession`, `ExerciseStatus`) |
| 1.4 | Change statement of `GetCalculatorUsage.GetCalculatorUsageList`; add inputs `LeadGeneratedStatusId`, `AutomatedStatusId` (`ExerciseStatus Identifier`) set to `Entities.ExerciseStatus.LeadGenerated` / `.Automated` | CalculatorExport | Advanced SQL `GetCalculatorUsageList` | `oml apply` saved:true, no newErrors, no newWarnings | Done on v26: `apply-spec-sql-only.json`, saved:true, 0 newErrors, 0 newWarnings (staged file in scratchpad) |
| 1.5 | Same for `GetCalculatorData.SQL1` | CalculatorExport | Advanced SQL `SQL1` | same | Done (same apply) |
| 1.6 | `oml validate`, `oml check --diff`, `oml review` of v25 against the staged file | CalculatorExport | none | 0 new errors / warnings; review shows only the 2 SQL nodes and the references | Done: 0 errors; check --diff introduced 0; review = only the 2 SQL nodes + 4 inputs/arguments; SQL diff = additions only; sandbox re-run with real `{ExerciseSession}` identical |
| 1.7 | `os-reviewer`, then `oml install`, the developer merges and publishes; `os-qa-tester` after-checks | CalculatorExport | none | Reviewer APPROVED; QA pass per `02-design.md` test hints | To do |

Publish after the slice (review, merge, publish, tests).

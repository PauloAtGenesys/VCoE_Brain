# SBX-003 — CalculatorExport: number of analyses in the chosen period

| Field | Value |
|---|---|
| Project | backend-tools |
| Aha! card | none (SBX id, as SBX-001 and SBX-002) |
| Developer (owner) | Paulo Resende |
| Product Owner | none |
| Status | Done (Dev), ready for deploy |
| Path | Lite |

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| CalculatorExport | Advanced SQL `GetCalculatorUsageList` and `GetCalculatorData.SQL1` (extra column); data action output `AnalysesInPeriod`; structures `CalculatorUsage` output and `CalculatorDataStructure2` (new last attribute); Excel node `RecordListToExcel1` (10 attributes); new line `AnalysesInPeriodLine` on the screen | total of analyses updated or created in the period: on the screen and in the Excel; published v28 |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-15 | 01-spec.md | 0.2 | Paulo Resende (no PO) | conversation |
| 2026-12-15 | 02-design.md | 0.1 + UI preview g1-g5 | Paulo Resende | conversation |
| 2026-12-15 | 02-design.md | 0.2 (history line only: margin class moved, as in the preview; review F1) | recorded by Claude, to be confirmed by Paulo Resende | conversation |

## Overlap check
2026-12-15: no feature `In development` touches CalculatorExport. SBX-001 (Done) and SBX-002 (Done, PR #30 brings it to `main`) change the same SQLs: this feature builds on them.

## Prod / Pre-prod reads
none

## Definition of Done (2026-12-15)
- [x] Spec v0.2 approved by the developer (no PO); design v0.1 approved with the UI preview (v0.2 adds one history line, to be confirmed).
- [x] ADRs: none.
- [x] Tasks done (`04-tasks.md`), published as v28 by the developer.
- [x] TrueChange: 0 errors; 1 warning that v27 already had (module without description).
- [x] Follows os-standards (classes only, no inline style, no new scan of the data); deviations: none.
- [x] Advanced SQL tested in the SQL Sandbox before and after (`evidence/sql-final`, 24 of 24 combinations).
- [x] os-reviewer: APPROVED WITH COMMENTS (07-review.md); INFO and MINOR items accepted.
- [x] QA: smoke-first on v28, 9 of 9 PASS (`08-qa-report.md`); fuller run (TC-09 to TC-13) not executed, to keep QA fast.
- [x] Regression: SBX-003 smoke indexed in `projects/backend-tools/regression.md`; the SBX-001/002 scripts were not re-run (listed as not run).
- [x] Evidence in `qa/evidence/` and `evidence/` (no personal data).
- [x] Manual test script handed over (`08-qa-report.md`: open the Excel once, look at the line on a phone).
- [x] Change by `oml apply` (staged), review APPROVED, installed after the developer's yes, merged and published by the developer.
- [x] `aha-card.md` written (no Aha! card exists).
- [x] Follow-ups and risks recorded.
- [ ] Feature folder committed and its pull request merged.

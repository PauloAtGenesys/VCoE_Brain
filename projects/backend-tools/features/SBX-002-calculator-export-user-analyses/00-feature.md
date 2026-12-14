# SBX-002 — CalculatorExport: count only analyses created by users

| Field | Value |
|---|---|
| Project | backend-tools |
| Aha! card | none (SBX id, as SBX-001) |
| Developer (owner) | Paulo Resende |
| Product Owner | none |
| Status | Done (Dev), ready for deploy |
| Path | Lite |

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| CalculatorExport | Advanced SQL `GetCalculatorUsageList` (screen data action) and `GetCalculatorData.SQL1`; two new typed SQL inputs `LeadGeneratedStatusId` and `AutomatedStatusId`; producer references `ExerciseSession` (full) and `ExerciseStatus` from CVP_ValueProposition_CS (published first as v26) | Times Used (table and Excel) excludes analyses whose sessions are all Lead-generated or Automated; published v27 |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-14 | 01-spec.md | 0.2 | Paulo Resende (no PO) | conversation |
| 2026-12-14 | 02-design.md | 0.1 (+ visible effect -45% / -24% accepted; synthetic data for mixed and NULL-status cases) | Paulo Resende | conversation |

## Overlap check
2026-12-14: no other feature in `projects/` mentions CalculatorExport besides SBX-001 (Done). Branch is based on `tidy-calculatorexport-to-backend-tools` (PR #28, which moves the SBX-001 folder to this project): rebase onto `main` after #28 is merged.

## Prod / Pre-prod reads
none

## Definition of Done (2026-12-14)
- [x] Spec v0.2 approved by the developer (no PO); design v0.1 approved, visible effect accepted (table -45%, Excel -24% in Dev).
- [x] ADRs: none.
- [x] Tasks done (`04-tasks.md`), published as v26 (dependencies only, by the developer) and v27 (rule).
- [x] TrueChange: 0 errors; 1 warning that v26 already had (module without description).
- [x] Follows os-standards (typed SQL inputs, no magic ids, no Expand Inline); no UI change.
- [x] Advanced SQL tested in the SQL Sandbox before and after (`evidence/impact`, `sql-final`, `sql-real`).
- [x] os-reviewer: APPROVED WITH COMMENTS (07-review.md); MINOR performance comment and INFO items accepted as follow-ups.
- [x] QA: smoke-first on v27, 4 of 4 pass (`08-test-results.md`); full test plan written, fuller run not executed by decision of the developer (QA took too long).
- [x] Regression: SBX-001 scenarios stay indexed in `projects/backend-tools/regression.md`; numbers updated for the new rule; SBX-001 period filter exercised by S3 and S4.
- [x] Evidence in `evidence/` (personal data only in `evidence/private/`).
- [x] Manual test script handed over (`08-test-results.md`).
- [x] Change by `oml apply` (staged), review APPROVED, installed after the developer's yes, merged and published by the developer.
- [x] `aha-card.md` written (no Aha! card exists).
- [x] Follow-ups and risks recorded.
- [ ] Feature folder committed and its pull request merged.

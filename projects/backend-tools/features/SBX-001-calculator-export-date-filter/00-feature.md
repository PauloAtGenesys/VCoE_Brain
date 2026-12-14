# SBX-001 — Date range filter on CalculatorExport

| Field | Value |
|---|---|
| Project | backend-tools (moved from sandbox-paulo on 2026-12-14) |
| Aha! card | none (sandbox) |
| Developer (owner) | Paulo Resende |
| Product Owner | none (sandbox) |
| Status | Done (Dev), ready for deploy: n/a (sandbox) |
| Path | Lite |

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| CalculatorExport | Screen `CalculatorExport` (From/To inputs, Clear, applied-period vars, Period row, style sheet, empty-state message, ExportNote); `GetCalculatorUsage` / `GetCalculatorUsageList` SQL; server action `GetCalculatorData` (inputs From/To, output IsEmpty, `SQL1`); client action `ValidateDateRange` | Optional period filter (reference date = UpdatedOn, else CreatedOn) on table and Excel export; published v23 (feature) and v24 (DEF-01/DEF-02 fix) |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-11 | 01-spec.md | 1.0 | Paulo Resende (no PO, sandbox) | conversation |
| 2026-12-11 | 01-spec.md | 1.1 | Paulo Resende (no PO, sandbox) | conversation |
| 2026-12-11 | 02-design.md | 0.2 | Paulo Resende | conversation |
| 2026-12-11 | 01-spec.md | 1.2 (wording) | Paulo Resende | conversation |
| 2026-12-11 | 02-design.md | 0.3 (implementation notes) | Paulo Resende | conversation |
| 2026-12-11 | 02-design.md | 0.4 (fix slice DEF-01/DEF-02) + preview-v2 f1-f4 | Paulo Resende | conversation |
| 2026-12-11 | 07-review.md: Review 1 and Review 2 APPROVED WITH COMMENTS (MINOR/INFO only) | - | os-reviewer | files |
| 2026-12-11 | DEF-03 (21 px layout shift when the validation message appears, MINOR cosmetic) accepted: no functional effect, CSS-only follow-up optional | - | Paulo Resende | conversation |
| 2026-12-11 | UI preview (preview/a-e.png), as in design, no adjustments | - | Paulo Resende | conversation |
| 2026-12-14 | 01-spec.md 1.3 and 02-design.md 0.5: drop the SandboxPaulo theme dependency (theme swap, for the deployment of Backend Tools to Prod) | 1.3 / 0.5 | Paulo Resende (no PO, sandbox) | conversation |

## Move (2026-12-14)
The module `CalculatorExport` now belongs to the application **Backend Tools** (Dev v25) and the Sandbox Paulo application no longer exists. This folder, the regression index and the project rules moved from `projects/sandbox-paulo/` to `projects/backend-tools/`. Older files keep the original paths and wording of the time they were written (Sandbox Paulo, `projects/sandbox-paulo/...`).

## Overlap check
2026-12-11: VAL-65 and IBD do not touch CalculatorExport (no other feature mentions it); `oml studio versions` showed no other publication between v22 and v24.

## Prod / Pre-prod reads
none

## Definition of Done (2026-12-11)
- [x] `01-spec.md` v1.2 approved by the developer (sandbox: no PO); the approved version is the one implemented.
- [x] `02-design.md` v0.4 approved by the developer, with the touch list.
- [x] ADRs: none needed (one module, no new reference, entity or integration).
- [x] Every task in `04-tasks.md` is done (slice 1 and fix slice 2).
- [x] TrueChange: 0 errors; 1 warning (`UnusedElement` on structure `CalculatorDataStructure`), already in v22, not touched.
- [x] Follows `os-standards`; deviations: three utility classes (`gap-base`, `flex-wrap`, `align-items-flex-start`) missing in OutSystems UI 2.6.8 defined in the screen style sheet; no inline styles.
- [x] Advanced SQL tested in the SQL Sandbox before and after (both slices; evidence in `evidence/sql-final`, `evidence/sql-fix`).
- [x] `os-reviewer`: APPROVED WITH COMMENTS twice (Review 1 on v22 -> staged, Review 2 on the fix slice). No BLOCKER or MAJOR. Accepted non-critical findings: DEF-03 (Paulo Resende, 2026-12-11), review MINOR 2 (fixed 28 px offset of `period-clear`, accepted 2026-12-11).
- [x] `os-qa-tester`: every acceptance criterion passes (v23, then v24); evidence in `evidence/qa` and `evidence/qa-run2`.
- [x] Regression scenarios indexed in `projects/backend-tools/regression.md`; v23 suite re-run on v24 and passing.
- [x] Before/after evidence in `evidence/`, `preview/`, `preview-v2/` (Dev data only, ids/names/counts).
- [x] Manual test script handed to the developer (`08-test-results.md` section 5 and 8.6).
- [x] Change made with `oml apply` (staged), reviewed, installed after APPROVED; merge and publish by the developer (v23, v24).
- [x] `aha-card.md` written (no Aha! card exists: text kept for the record); ready for deploy: n/a, sandbox.
- [x] Follow-ups and risks recorded (aha-card.md).
- [ ] Feature folder committed and its pull request merged (commit done on branch `sbx-001-calculator-export-date-filter`; no push or PR yet).

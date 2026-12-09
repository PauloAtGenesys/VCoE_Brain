# VAL-64 — KPI Improvement Screen - Adjustments

| Field | Value |
|---|---|
| Project | Value Proposition of Use Case |
| Aha! card | VAL-64 |
| Developer (owner) | Paulo Resende |
| Product Owner | Marco Penuela |
| Status | **S4 (spec v0.5, design v0.6) approved by the developer 2026-12-09, in development;** earlier: **Done in Dev, ready for deploy** (2026-12-09): spec v0.4 and design v0.5 implemented and published as v8568; QA passed (`05-test-plan.md` §5.5); review APPROVED WITH COMMENTS. **Pending, owned by the developer:** manual check of the report (script in `05-test-plan.md` §5.5), telling the PO (R6, R7, BR6, ceiling 100, popup opens on the first group), pull request with the documents merged |
| Path | Lite (small UI change; approvals, review and tests still apply) |

## Touch list (current, from 02-design.md v0.5)
| Module | Elements | Change |
|---|---|---|
| UseCaseValueProposition | Block `KPIReconciliationDetails` | Card titles; Target without sign (absolute value); Max. Records 100 (was 50) on the calculators query; v0.5: argument `PerformanceMetricImpactionDirectionId` removed from the `KPIReconciliationRowDetail` instance |
| UseCaseValueProposition | Block `KPIReconciliationDetailsPDF` | Card titles; v0.4: Target without "-" (`Abs(ImprovementMath)`); v0.5: same argument removed |
| UseCaseValueProposition | Block `KPIReconciliation` | Group the KPI list by channel; Max. Records 100 (was 50); v0.4: channel header style, KPI indent and selected KPI marker (block style sheet, `rem` font size after review) |
| UseCaseValueProposition | Block `KPIReconciliationRowDetail` | v0.4: Improvement cell without sign; v0.5: unused input `PerformanceMetricImpactionDirectionId` removed |

Not touched: Core modules, data. `oml review` of slice 3 listed exactly these four blocks.

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-08 | 01-spec.md | 0.2 | Paulo Resende (developer); PO Marco Penuela's answers relayed by the developer | conversation |
| 2026-12-08 | 02-design.md | 0.1 | Paulo Resende (developer) | conversation |
| 2026-12-08 | 01-spec.md / 02-design.md | 0.3 / 0.2 | Paulo Resende (developer): Max. Records ceiling 100 (Reactive requires a value); PO to be told | conversation |
| 2026-12-09 | 02-design.md | 0.3 | Paulo Resende (developer): channel headers built with a second aggregate and nested lists | conversation |
| 2026-12-09 | 01-spec.md / 02-design.md | 0.5 / 0.6 | Paulo Resende (developer): R8 popup polish (7 points of the visual review, channel titles 14px); PO to be told | conversation |
| 2026-12-09 | 01-spec.md / 02-design.md | 0.4 / 0.4 | Paulo Resende (developer): R6 channel groups and selected KPI, R7 no sign in rows and report Target; PO to be told | conversation |
| 2026-12-09 | 02-design.md | 0.5 | Paulo Resende (developer): remove the unused input `PerformanceMetricImpactionDirectionId` and the two arguments | conversation |
| 2026-12-09 | 07-review.md S3 finding 2 | — | Paulo Resende (developer): font size in `rem`, fixed in the staged file before publish | conversation |

## Overlap check
2026-12-08 — no feature is `In development`. `cvp-core-automation/AHA-TBD-kpi-reconciliation-snapshot` (Draft) plans to
change the same blocks in its slice S4; coordinate the order before either goes to development.
Module versions: v8565 (2026-12-08, paulo.resende) before the feature; S1 v8566 (2026-12-08); S2 v8567 (2026-12-09); S3 v8568 (2026-12-09 14:24 UTC, paulo.resende). Before each slice no newer publication than the one pulled.

## Prod / Pre-prod reads
none

## Definition of Done
Checked 2026-12-09 (Claude), against `docs/definition-of-done.md`. Open items are marked open and need the developer.

## Spec and design
- [x] `01-spec.md` v0.4 approved by the developer on 2026-12-09; the PO (Marco Penuela) has **not yet been told** about v0.4 (R6, R7) nor about the ceiling of 100, and no direct PO confirmation was seen (earlier answers were relayed by the developer). The approved version is the one implemented. PO notice: **open** (see Delivery).
- [x] `02-design.md` v0.5 approved by the developer, with the touch list.
- [x] Architecture decisions: none, so no ADR.

## Implementation
- [x] Every task of `04-tasks.md` is done (S3.8 with this update).
- [x] TrueChange: no new error or warning in any slice (the existing warnings are not new; see `06-implementation.md`).
- [x] Follows `os-standards` and the team conventions; deviations in `06-implementation.md` and `07-review.md` (fixed colours instead of theme tokens: MINOR, open follow-up).
- [x] Advanced SQL: not applicable.

## Quality
- [x] `os-reviewer`: S1 APPROVED, S2 and S3 APPROVED WITH COMMENTS; S2 finding 1 accepted by Paulo Resende (MINOR, reason recorded); S3 findings are MINOR/INFO, finding 2 fixed. No open BLOCKER or MAJOR.
- [x] `os-qa-tester`: every acceptance criterion has at least one passing test (S3: TC-18..21 PASS). Not verifiable at runtime: TC-05, data above 50 rows and TC-22 (report); these have a static check (`05-test-plan.md` §5, §5.5).
- [x] Regression of the touched module: S3 re-ran the popup (9 KPIs click through, values unchanged; TC-16 smoke); S3 scenarios TC-18..22 added to `projects/value-proposition-of-use-case/regression.md`. In S3 the other popups of `Summary` were not opened (they were in S2).
- [x] Before/after evidence in `evidence/private/visual/` (git-ignored).
- [x] Manual test script handed to the developer (`05-test-plan.md` §4b and §5.5). **Its execution is open: the report (titles, Target without "-", rows) and the narrow-window layout (DEF-01).**

## Delivery
- [x] Change made with `oml apply` (staged), reviewed by `os-reviewer`, installed after an explicit "yes"; merge and publish done by the developer (v8566, v8567, v8568).
- [x] `aha-card.md` written and updated for v0.4, marked ready for deploy.
- [x] Follow-ups and risks recorded in `aha-card.md`.
- [ ] **Open:** the PO (Marco Penuela) still has to be told about R6, R7, BR6 (absolute values hide calculators that work against the KPI direction), the ceiling of 100 and the first-group selection.
- [ ] **Open:** manual check of the report by the developer (TC-12..14, TC-22 at runtime).
- [ ] **Open:** feature folder changes of slice 3 committed and the pull request merged (pull request #7 only covers v0.3; the developer decides when to commit; only under `projects/` and `knowledge-base/`, the latter needing Paulo's approval).

Open follow-ups (not blocking): DEF-01 narrow window clipping (MINOR); S2 finding 8 `aria-current` and keyboard access; theme tokens for the tint and the selection blue.

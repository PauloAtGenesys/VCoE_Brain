# VAL-64 — KPI Improvement Screen - Adjustments

| Field | Value |
|---|---|
| Project | Value Proposition of Use Case |
| Aha! card | VAL-64 |
| Developer (owner) | Paulo Resende |
| Product Owner | Marco Penuela |
| Status | Closed 2026-12-09 (Done in Dev, ready for deploy). Pending, owned by the developer and outside this pull request: manual report check, tell the PO; merge of pull request #7; `aha-card.md` ready |
| Path | Lite (small UI change; approvals, review and tests still apply) |

## Touch list (from 02-design.md v0.1)
| Module | Elements | Change |
|---|---|---|
| UseCaseValueProposition | Block `KPIReconciliationDetails` | Card titles; Target without sign (absolute value); Max. Records 100 (was 50) on the calculators query |
| UseCaseValueProposition | Block `KPIReconciliationDetailsPDF` | Card titles only |
| UseCaseValueProposition | Block `KPIReconciliation` | Group the KPI list by channel; Max. Records 100 (was 50) |

Not touched: `KPIReconciliationRowDetail`, Core modules, data.

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-08 | 01-spec.md | 0.2 | Paulo Resende (developer); PO Marco Penuela's answers relayed by the developer | conversation |
| 2026-12-08 | 02-design.md | 0.1 | Paulo Resende (developer) | conversation |
| 2026-12-09 | 02-design.md | 0.3 | Paulo Resende (developer): channel headers built with a second aggregate and nested lists | conversation |
| 2026-12-08 | 01-spec.md / 02-design.md | 0.3 / 0.2 | Paulo Resende (developer): Max. Records ceiling 100 (Reactive requires a value); PO to be told | conversation |

## Overlap check
2026-12-08 — no feature is `In development`. `cvp-core-automation/AHA-TBD-kpi-reconciliation-snapshot` (Draft) plans to
change the same blocks in its slice S4; coordinate the order before either goes to development.
Module versions: published v8565 (2026-12-08 21:19, paulo.resende); v8563 by linus.ng (2026-12-07).

## Prod / Pre-prod reads
none

## Definition of Done
Checked 2026-12-09 (Claude). Items marked "open" need the developer.

## Spec and design
- [x] `01-spec.md` v0.3 approved by the developer; the PO's (Marco Penuela) answers were relayed by the developer (no direct PO confirmation seen; the ceiling of 100 still has to be told to the PO). The approved version is the one implemented.
- [x] `02-design.md` v0.3 approved by the developer, with the touch list.
- [x] Architecture decisions: none, so no ADR.

## Implementation
- [x] Every task of `04-tasks.md` is done (3.x closing tasks done with this file; the pull request is open, see Delivery).
- [x] TrueChange: no new error or warning in either slice (the 124 existing warnings are not new; see `06-implementation.md`).
- [x] Follows `os-standards` and the team conventions; deviations in `06-implementation.md` and `07-review.md`.
- [x] Advanced SQL: not applicable.

## Quality
- [x] `os-reviewer`: S1 APPROVED, S2 APPROVED WITH COMMENTS; finding 1 accepted by Paulo Resende (MINOR, reason recorded). No open BLOCKER.
- [x] `os-qa-tester`: every acceptance criterion has at least one passing test. R4 and R5 only by static check, TC-05 not verifiable at runtime (explained in `05-test-plan.md` §5).
- [x] Regression scenarios of the touched module re-run (smoke: 3 popups, partial); the scenario is in `projects/value-proposition-of-use-case/regression.md`.
- [x] Before/after evidence in `evidence/private/visual/` (git-ignored).
- [x] Manual test script handed to the developer (`05-test-plan.md` §4b). Its execution is **open**: the report titles and the layout in a narrow window.

## Delivery
- [x] Change made with `oml apply` (staged), reviewed by `os-reviewer`, installed after an explicit "yes"; merge and publish done by the developer (v8566, v8567).
- [x] `aha-card.md` written.
- [x] Follow-ups and risks recorded in `aha-card.md`. Feature closed on 2026-12-09 with this item pending, by the developer's decision: the PO still has to be told (ceiling 100, popup opens on the first group, PDF sign).
- [x] Feature folder committed (`79ca8b3`, `b146bce`) and pull request opened (#7, 2026-12-09).
- [ ] Pull request #7 merged: **open** (only under `projects/`, so the developer can approve and merge it).


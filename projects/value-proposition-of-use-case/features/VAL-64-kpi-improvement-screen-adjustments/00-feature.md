# VAL-64 — KPI Improvement Screen - Adjustments

| Field | Value |
|---|---|
| Project | Value Proposition of Use Case |
| Aha! card | VAL-64 |
| Developer (owner) | Paulo Resende |
| Product Owner | Marco Penuela |
| Status | **Done in Dev, ready for deploy** (2026-12-09): slices 1 to 4 implemented and published, spec v0.5 and design v0.6, module `UseCaseValueProposition` v8569; QA passed (`05-test-plan.md` §5.7); review APPROVED WITH COMMENTS (S4 in `07-review.md`). **Pending, owned by the developer:** telling the PO (R6, R7, R8, BR6, ceiling 100, popup opens on the first group), manual check of the report (script in `05-test-plan.md` §5.5, steps 1 to 5), pull request with the documents merged |
| Path | Lite (small UI change; approvals, review and tests still apply) |

## Touch list (current, from 02-design.md v0.6)
| Module | Elements | Change |
|---|---|---|
| UseCaseValueProposition | Block `KPIReconciliationDetails` | Card titles; Target without sign (absolute value); Max. Records 100 (was 50) on the calculators query; v0.5: argument `PerformanceMetricImpactionDirectionId` removed from the `KPIReconciliationRowDetail` instance |
| UseCaseValueProposition | Block `KPIReconciliationDetailsPDF` | Card titles; v0.4: Target without "-" (`Abs(ImprovementMath)`); v0.5: same argument removed |
| UseCaseValueProposition | Block `KPIReconciliation` | Group the KPI list by channel; Max. Records 100 (was 50); v0.4: channel header style, KPI indent and selected KPI marker (block style sheet, `rem` font size after review) |
| UseCaseValueProposition | Block `KPIReconciliationRowDetail` | v0.4: Improvement cell without sign; v0.5: unused input `PerformanceMetricImpactionDirectionId` removed |

S4 (v0.5/v0.6, R8, published v8569) touched only three of these blocks and nothing new:
| Module | Elements | S4 change |
|---|---|---|
| UseCaseValueProposition | Block `KPIReconciliation` | Style sheet: channel titles 0.875rem, selected KPI bold `#0774c1` with no bar, new class `kpi-detail-title`; new List `SelectedKPITitleList` with Container `SelectedKPITitle` (title `<Channel>: <KPI>`, `aria-level` 2) above the cards |
| UseCaseValueProposition | Block `KPIReconciliationDetails` | "Channel:" container removed; headers "Contributing capability" and "Benefit or method" |
| UseCaseValueProposition | Block `KPIReconciliationDetailsPDF` | The same two header renames; "Channel:" line kept |

Not touched: Core modules, data. `oml review` of slice 3 listed exactly the four blocks above; `oml review` of slice 4 listed exactly the three blocks of the S4 table.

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
Module versions: v8565 (2026-12-08, paulo.resende) before the feature; S1 v8566 (2026-12-08); S2 v8567 (2026-12-09); S3 v8568 (2026-12-09 14:24 UTC, paulo.resende); S4 v8569 (2026-12-09 15:37 UTC, paulo.resende). Before each slice no newer publication than the one pulled.

## Prod / Pre-prod reads
none

## Definition of Done
Checked 2026-12-09 (Claude), against `docs/definition-of-done.md`, after slice 4 (v8569). Open items are unticked and need the developer.

## Spec and design
- [x] `01-spec.md` v0.5 approved by the developer on 2026-12-09; the approved version is the one implemented. The developer told the PO (Marco Penuela) about v0.4 and v0.5 (R6, R7, R8) and the ceiling of 100 on 2026-12-09 (reported by the developer in conversation); no PO reply was seen by Claude (earlier answers were relayed by the developer). PO notice: done by the developer, PO reply not seen (see Delivery).
- [x] `02-design.md` v0.6 approved by the developer, with the touch list.
- [x] Architecture decisions: none, so no ADR.

## Implementation
- [x] Every task of `04-tasks.md` is done (S4.8 with this update).
- [x] TrueChange: no new error or warning in any slice (the existing warnings are not new; see `06-implementation.md`).
- [x] Follows `os-standards` and the team conventions; deviations in `06-implementation.md` and `07-review.md` (fixed colours instead of theme tokens: MINOR, open follow-up).
- [x] Advanced SQL: not applicable.

## Quality
- [x] `os-reviewer`: S1 APPROVED, S2, S3 and S4 APPROVED WITH COMMENTS; S2 finding 1 accepted by Paulo Resende (MINOR, reason recorded); S3 and S4 findings are MINOR/INFO (S4: heading hierarchy, empty leftover container, fixed colour repeated, unused join). No open BLOCKER or MAJOR.
- [x] `os-qa-tester`: every acceptance criterion has at least one passing test (S4: TC-23..27 PASS, TC-26 and TC-27 report side static PASS). Not verifiable at runtime: TC-05, data above 50 rows, TC-22 and the report side of TC-27; these have a static check (`05-test-plan.md` §5.5, §5.7).
- [x] Regression of the touched module: S4 re-ran the popup (9 KPIs click through, card and table values identical to the baseline, smoke with the same 2 tag-manager console errors); S4 scenarios TC-23..27 added to `projects/value-proposition-of-use-case/regression.md`.
- [x] Before/after evidence in `evidence/private/visual/` (git-ignored; `s4-before-*` and `s4-after-*`).
- [x] Manual test script handed to the developer (`05-test-plan.md` §4b and §5.5). **Its execution is open: the report (titles, Target without "-", rows, new headers, "Channel:" line) and the narrow-window layout (DEF-01).**

## Delivery
- [x] Change made with `oml apply` (staged), reviewed by `os-reviewer`, installed after an explicit "yes"; merge and publish done by the developer (v8566, v8567, v8568, v8569).
- [x] `aha-card.md` written and updated for v0.5, marked ready for deploy.
- [x] Follow-ups and risks recorded in `aha-card.md`.
- [x] PO notice: the developer told the PO (Marco Penuela) about R6, R7, R8, BR6, the ceiling of 100, the first-group selection, the new title, the removed "Channel:" line and the renamed headers (reported by the developer, 2026-12-09). No PO reply seen by Claude.
- [ ] **Open:** manual check of the report by the developer (`05-test-plan.md` §5.5 steps 1 to 5; TC-12..14, TC-22 and the report side of TC-27 at runtime).
- [ ] **Open:** feature folder changes of slices 3 and 4 committed and the pull request merged (the developer decides when to commit; changes under `projects/` are the developer's, `knowledge-base/` needs Paulo's approval).

Open follow-ups (not blocking): DEF-01 narrow window clipping (MINOR); S2 finding 8 `aria-current` and keyboard access, and the heading hierarchy (S4 finding 1); empty leftover container and unused `EngagementChannel` join in `KPIReconciliationDetails` (S4 findings 2 and 6); fixed colours (`#e6ebf5`, `#0774c1` in three places) instead of theme tokens.

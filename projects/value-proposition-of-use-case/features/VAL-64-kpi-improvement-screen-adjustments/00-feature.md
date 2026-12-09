# VAL-64 — KPI Improvement Screen - Adjustments

| Field | Value |
|---|---|
| Project | Value Proposition of Use Case |
| Aha! card | VAL-64 |
| Developer (owner) | Paulo Resende |
| Product Owner | Marco Penuela |
| Status | **Done in Dev, ready for deploy (2026-12-09): slices 1 to 5.** Slices 1 to 4 published up to v8569; slice 5 published by the developer on 2026-12-09, version number not read (`oml studio` unavailable; TODO developer). QA passed (`05-test-plan.md` §5.7 and §5.8, TC-28..33 PASS live); review APPROVED WITH COMMENTS (`07-review.md`). **Deploy together:** VAL-64 was never deployed, so all slices go in one deploy. **Pending, owned by the developer:** telling the PO (R6 to R11, BR6, ceiling 100, popup opens on the first group, the 28 px spacing and the colours), manual check of the report (`05-test-plan.md` §5.5 steps 1 to 5 and the S5 script), version number, pull request with the documents merged |
| Path | Lite (small UI change; approvals, review and tests still apply) |

## Touch list (current, from 02-design.md v0.9)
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

S5 (v0.6 to v0.9, R9 to R11, published 2026-12-09; built on v8570 (= v8569 content), same blocks; styles in classes, no inline style (v0.8), three colour tokens in a `:root` block of the `KPIReconciliation` sheet (v0.9); the element names were verified on the v8570 pull):
| Module | Elements | S5 change |
|---|---|---|
| UseCaseValueProposition | Block `KPIReconciliation` | Style sheet: classes `kpi-detail-title-divider`, `kpi-detail-title-kpi`; `SelectedKPITitle` content = channel + divider + KPI (no ":"); left panel container gets a right border `1px #c3c6c8`; right panel container left border colour to transparent |
| UseCaseValueProposition | Block `KPIReconciliationDetails` | Container `benefit-kpi-chart-container`: `margin-top: 28px; padding-top: 28px`; empty row under the line removed or hidden; table header row `margin-top: 0px` |

Not touched: Core modules, data. `oml review` of slice 3 listed exactly the four blocks above; `oml review` of slice 4 listed exactly the three blocks of the S4 table.

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-08 | 01-spec.md | 0.2 | Paulo Resende (developer); PO Marco Penuela's answers relayed by the developer | conversation |
| 2026-12-08 | 02-design.md | 0.1 | Paulo Resende (developer) | conversation |
| 2026-12-08 | 01-spec.md / 02-design.md | 0.3 / 0.2 | Paulo Resende (developer): Max. Records ceiling 100 (Reactive requires a value); PO to be told | conversation |
| 2026-12-09 | 02-design.md | 0.3 | Paulo Resende (developer): channel headers built with a second aggregate and nested lists | conversation |
| 2026-12-09 | Visual previews of R9, R10, R11 (28 px), `evidence/private/s5-previews/` | — | Paulo Resende (developer) | conversation |
| 2026-12-09 | 01-spec.md | 0.6 | Paulo Resende (developer): new wave R9 to R11 (BR8, BR9); PO Marco Penuela to be told | conversation |
| 2026-12-09 | 01-spec.md / 02-design.md | 0.5 / 0.6 | Paulo Resende (developer): R8 popup polish (7 points of the visual review, channel titles 14px); PO to be told | conversation |
| 2026-12-09 | 01-spec.md / 02-design.md | 0.4 / 0.4 | Paulo Resende (developer): R6 channel groups and selected KPI, R7 no sign in rows and report Target; PO to be told | conversation |
| 2026-12-09 | 02-design.md | 0.7 | Paulo Resende (developer): S5 design with its four choices (inline styles in place, new classes, 28 px as padding, empty row removed) | conversation |
| 2026-12-09 | 02-design.md | 0.5 | Paulo Resende (developer): remove the unused input `PerformanceMetricImpactionDirectionId` and the two arguments | conversation |
| 2026-12-09 | 07-review.md S3 finding 2 | — | Paulo Resende (developer): font size in `rem`, fixed in the staged file before publish | conversation |

## Overlap check
2026-12-09 (S5): **VAL-64 itself.** S5 is built on the published v8569 in the same blocks (`KPIReconciliation`, `KPIReconciliationDetails`) and style sheet that S3 and S4 created; same developer, no parallel work. `projects/cvp-core-automation/features/AHA-TBD-kpi-reconciliation-snapshot` (read its `00-feature.md` and `01-spec.md`): its status is **Draft, not In development** (no design, no touch list approved). Its S1 (the one being specified) lists the popup as unchanged and touches `CVP_BenefitAnalysis_CS`, `CVP_CalculatorRunner_BL` and, as callers of `RecalculateAll`, `UseCaseValueProposition` (reference refresh only, no block change). **No overlap with S5 today.** Its future S4 (UI reads the stored summary) would change the same blocks: re-check when that slice is designed. The `ibd` feature is another module: none.

Earlier check, 2026-12-08 — no feature is `In development`. `cvp-core-automation/AHA-TBD-kpi-reconciliation-snapshot` (Draft) plans to
change the same blocks in its slice S4; coordinate the order before either goes to development.
Module versions: v8565 (2026-12-08, paulo.resende) before the feature; S1 v8566 (2026-12-08); S2 v8567 (2026-12-09); S3 v8568 (2026-12-09 14:24 UTC, paulo.resende); S4 v8569 (2026-12-09 15:37 UTC, paulo.resende); v8570 (17:11 UTC) = dependency refresh; S5 published 2026-12-09, number not read. Before each slice no newer publication than the one pulled.

## Prod / Pre-prod reads
none

## Definition of Done
Checked 2026-12-09 (Claude), against `docs/definition-of-done.md`, after slice 5. Open items are unticked and need the developer.

## Spec and design
- [x] `01-spec.md` v0.6 approved by the developer on 2026-12-09; the approved version is the one implemented. The PO (Marco Penuela) has **not yet been told** about R6 to R11 (v0.4 to v0.6), the ceiling of 100, the 28 px spacing and the colours; earlier answers were relayed by the developer. PO notice: **open** (see Delivery).
- [x] `02-design.md` v0.7 approved by the developer on 2026-12-09, v0.8 (no inline styling, token check) and v0.9 (colour tokens) approved by the developer's instruction the same day, with the touch list.
- [x] Architecture decisions: none, so no ADR.

## Implementation
- [x] Every task of `04-tasks.md` is done (S5.0 to S5.10).
- [x] TrueChange: no new error or warning in any slice (existing warnings are not new; see `06-implementation.md`).
- [x] Follows `os-standards` and the team conventions, and the new rule "never inline styling" for everything S5 touched. Deviations in `06-implementation.md` and `07-review.md`: colours stay hex where no exact theme token exists (MINOR, follow-up); 14 + 16 older inline styles on untouched widgets (follow-up card suggested).
- [x] Advanced SQL: not applicable.

## Quality
- [x] `os-reviewer`: S1 APPROVED; S2, S3, S4 and S5 (three reviews) APPROVED WITH COMMENTS; S2 finding 1 accepted by Paulo Resende (MINOR, reason recorded). No open BLOCKER or MAJOR.
- [x] `os-qa-tester`: every acceptance criterion has at least one passing test (S5: TC-28..33 PASS live, `05-test-plan.md` §5.8). Not verifiable at runtime: TC-05, data above 50 rows, TC-22, the report side of TC-27 and the report after S5; these have a static check or a manual script.
- [x] Regression of the touched module: S5 re-ran S1 to S4 (4 groups, 9 KPIs click through, card and table values identical to S4, same 2 tag-manager console errors); S5 scenarios TC-28..33 added to `projects/value-proposition-of-use-case/regression.md`.
- [x] Before/after evidence in `evidence/private/` (git-ignored; `s5-previews/`, `s5-before-values.json`, `s5-after/`, `visual/`).
- [x] Manual test script handed to the developer (`05-test-plan.md` §4b, §5.5 and §5.8). **Its execution is open: the report and the narrow-window layout (DEF-01).**

## Delivery
- [x] Change made with `oml apply` (staged), reviewed by `os-reviewer`, installed after an explicit "yes"; merge and publish done by the developer (v8566, v8567, v8568, v8569 and slice 5).
- [x] `aha-card.md` written and refreshed for slices 1 to 5, marked ready for deploy (deploy together).
- [x] Follow-ups and risks recorded in `aha-card.md`.
- [ ] **Open:** the PO (Marco Penuela) still has to be told about R6 to R11, BR6 (absolute values hide calculators that work against the KPI direction), the ceiling of 100, the first-group selection, the title above the cards (now channel + divider + blue KPI), the removed "Channel:" line, the renamed headers, the single panel divider and the 28 px spacing.
- [ ] **Open:** manual check of the report by the developer (`05-test-plan.md` §5.5 steps 1 to 5, S5 script step 2; TC-12..14, TC-22 and the report side of TC-27 at runtime).
- [ ] **Open (TODO):** the published version number of slice 5 (not read: `oml studio` unavailable after the publish) to be added to `06-implementation.md`, `aha-card.md`, this file and the KB header.
- [ ] **Open:** feature folder changes of slices 3 to 5 committed and the pull request merged (the developer decides when to commit; changes under `projects/` are the developer's, `knowledge-base/` needs Paulo's approval).

Open follow-ups (not blocking): DEF-01 narrow window clipping (MINOR); S2 finding 8 `aria-current` and keyboard access, and the heading hierarchy (S4 finding 1); unused `EngagementChannel` join in `KPIReconciliationDetails` (S4 finding 6; the empty leftover container was removed by S5); colours still hex where no exact token exists; inline styles on 14 untouched widgets and 16 in `KPIReconciliationDetailsPDF`, and the Reactive Columns widths of the two panels, to be checked against "never inline styling".

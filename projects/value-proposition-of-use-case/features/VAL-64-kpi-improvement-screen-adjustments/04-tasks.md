# VAL-64 — Tasks

Based on: 01-spec.md v0.6 (approved by the developer on 2026-12-09) and 02-design.md v0.7 (S5, awaiting developer approval). Slices 0 to 4 were built on up to spec v0.5 / design v0.6, approved by the developer on 2026-12-09 (S4 published v8569).

Before starting: check `oml studio versions UseCaseValueProposition` (published v8565 on 2026-12-08); if there is a newer publication, the developer merges first. Take the baseline (task 0) **before** any publish.

## Slice 0 — Baseline (no model change)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 0.1 | Choose the test analyses A1–A5 with the developer | — | — | Session 7977 chosen; A3, A4 and the report handled as static checks (see `05-test-plan.md` §1) | Done 2026-12-08 |
| 0.2 | Create `visual-scenario.json` and capture `--phase before` (popup; the report cannot be captured by URL) | — | `Summary` | Screenshots and card values saved (`evidence/private/`) and tabulated in `05-test-plan.md` §5.1 | Done 2026-12-08 |

## Slice 1 — Titles, Target sign and calculators limit (R1, R2, R4, R5; AC TC-01..05, 11..14)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 1.1 | Rename the four card titles (Baseline, Target, Net Difference, Improvement) | UseCaseValueProposition | `KPIReconciliationDetails` | Titles correct on the right cards; descriptions unchanged | Done 2026-12-08 |
| 1.2 | Target expression: remove the "-" prefix and use `Abs(ImprovementMath)` in both `FormatDecimal` calls | UseCaseValueProposition | `KPIReconciliationDetails` | `ImprovementMath` untouched; Net Difference and Improvement formulas untouched | Done 2026-12-08 |
| 1.3 | Set Max. Records of the calculators aggregate to 100 | UseCaseValueProposition | `KPIReconciliationDetails.GetBenefitAnalysisCalculatorsByBenefitAnalysiId` | Max. Records = 100; same filters and "on demand" | Done 2026-12-08 |
| 1.4 | Rename the four card titles in the report block (titles only) | UseCaseValueProposition | `KPIReconciliationDetailsPDF` | "-" prefix and values unchanged | Done 2026-12-08 |
| 1.5 | Build the staged `.oml` with `oml apply`; run `oml review` and `oml check --diff` | — | staged file | `saved: true`, no `newErrors`, no `newWarnings` | Done 2026-12-08 |
| 1.6 | `os-reviewer` reviews the staged result against spec and design | — | `07-review.md` | Verdict APPROVED (no BLOCKER or MAJOR) | Done: APPROVED (07-review.md) |
| 1.7 | Developer's "yes" for `oml install`; open the file; the developer merges and **publishes** | — | — | Developer says "published" | Done: installed, merged and published v8566 by the developer |
| 1.8 | `os-qa-tester` runs `--phase after` and TC-01..05, 11..14 | — | `05-test-plan.md` §5 | Every case PASS or NOT VERIFIABLE with reason | Done 2026-12-08 (see 05-test-plan.md §5.2) |

## Slice 2 — KPI list grouped by channel, limit 100 (R3, R4; AC TC-06..10)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 2.1 | Add `with or without EngagementChannel`, group by channel, set the sort (no-channel last, channel, KPI name), set Max. Records to 100, and add the aggregate `GetKPIChannels` (refreshed in `OnParametersChanged`) | UseCaseValueProposition | `KPIReconciliation.GetPerformanceMetrics` | Row count equals the KPI count; sort as in R3 | Done 2026-12-08 (staged) |
| 2.2 | Replace the list by channels (outer list, header "No channel" when empty) with an inner KPI list filtered by channel, and add the CSS class `kpi-list-group` | UseCaseValueProposition | `KPIReconciliation` (list, module CSS) | Header only at the start of each channel; not clickable; heading semantics set | Done 2026-12-08 (staged) |
| 2.3 | Keep first-KPI selection and `SelectKPI` | UseCaseValueProposition | `KPIReconciliation` | First KPI of the first group selected on open | Done 2026-12-08 (staged) |
| 2.4 | `oml apply`, `oml review`, `oml check --diff` | — | staged file | `saved: true`, no `newErrors`, no `newWarnings` | Done 2026-12-08 (staged) |
| 2.5 | `os-reviewer` review | — | `07-review.md` | Verdict APPROVED | Done: APPROVED WITH COMMENTS (07-review.md) |
| 2.6 | `oml install` after the developer's "yes"; the developer merges and **publishes** | — | — | Developer says "published" | Done: installed, merged and published v8567 by the developer |
| 2.7 | `os-qa-tester` runs `--phase after` and TC-06..10, 15, 16 | — | `05-test-plan.md` §5 | Every case PASS or NOT VERIFIABLE with reason | Done 2026-12-09 (see 05-test-plan.md §5.3) |

## Slice 3 — Clearer channel groups and selected KPI, no sign in the rows (R6, R7; v0.4)
Spec and design v0.4 approved by the developer on 2026-12-09 (the PO still has to be told). Before starting: `oml studio versions UseCaseValueProposition` (last known v8567); pull the published module and build on it.
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| S3.0 | Baseline: capture the popup (list, calculator table, selected KPI) and the report rows before the change | — | `Summary` | Screenshots saved in `evidence/private/visual/` | Done 2026-12-09 (see 05-test-plan.md §5.4) |
| S3.1 | Restyle the channel header and the KPI indent; selected KPI bold with a left blue bar and no background (CSS and the style expression of the list item) | UseCaseValueProposition | `KPIReconciliation`, module CSS | As the mockup (Proposal A, selection option 2); header not clickable | Done 2026-12-09 (staged; the CSS is in the block style sheet of `KPIReconciliation`) |
| S3.2 | Improvement cell of the calculator row: absolute value, no "-" prefix | UseCaseValueProposition | `KPIReconciliationRowDetail` | Formula as in design §3.1; Initial and Result cells untouched | Done 2026-12-09 (staged) |
| S3.3 | Report Target card: remove the "-" prefix and use `Abs(ImprovementMath)` | UseCaseValueProposition | `KPIReconciliationDetailsPDF` | Same expression as the popup | Done 2026-12-09 (staged) |
| S3.4 | `oml apply`, `oml review`, `oml check --diff` (v0.5: also remove the unused input `PerformanceMetricImpactionDirectionId` and the argument in the two callers; review finding 2: `.kpi-list-group` font-size in `rem`) | — | staged file `UseCaseValueProposition_S3c.oml` (spec `spec/s3c.json`) | `saved: true`, no `newErrors`, no `newWarnings` | Done 2026-12-09 (staged S3c): saved, 0 errors, 0 warnings, 4 blocks changed; S3 and S3b staged files are superseded |
| S3.5 | `os-reviewer` review | — | `07-review.md` | Verdict APPROVED | Done 2026-12-09 (APPROVED WITH COMMENTS, 07-review.md) |
| S3.6 | `oml install` after the developer's "yes"; the developer merges and **publishes** | — | — | Developer says "published" | Done 2026-12-09 (v8568) |
| S3.7 | `os-qa-tester` runs `--phase after` and TC-18..22 | — | `05-test-plan.md` | Every case PASS or NOT VERIFIABLE with reason | Done 2026-12-09 (05-test-plan.md §5.5; TC-22 runtime NOT VERIFIABLE) |
| S3.8 | Update the knowledge base, `regression.md`, `aha-card.md`; show the Definition of Done again | — | KB, regression, aha-card | Done | Done 2026-12-09 |

## Slice 4 — Popup polish after visual review (R8; v0.5)
Spec v0.5 and design v0.6 approved by the developer on 2026-12-09. Check `oml studio versions` first (last known v8568); pull the published module.
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| S4.0 | Baseline of the popup before the change | — | `Summary` | Screenshots saved | Done 2026-12-09 (05-test-plan.md §5.6) |
| S4.1 | CSS: smaller channel titles; selected KPI blue without bar | UseCaseValueProposition | `KPIReconciliation` | As R8 | Staged 2026-12-09 |
| S4.2 | Title "Channel: KPI" above the cards | UseCaseValueProposition | `KPIReconciliation` | Updates on selection; only KPI name when no channel | Staged 2026-12-09 |
| S4.3 | Remove the "Channel:" line; rename the two headers | UseCaseValueProposition | `KPIReconciliationDetails` | As R8 | Staged 2026-12-09 |
| S4.4 | Rename the two headers in the report | UseCaseValueProposition | `KPIReconciliationDetailsPDF` | As R8 | Staged 2026-12-09 |
| S4.5 | `oml apply`, `oml review`, `oml check --diff` | — | staged file | `saved: true`, no `newErrors`, no `newWarnings` | Staged 2026-12-09 |
| S4.6 | `os-reviewer` review | — | `07-review.md` | APPROVED | Done 2026-12-09 (APPROVED WITH COMMENTS, 07-review.md) |
| S4.7 | `oml install` after the developer's "yes"; the developer merges and publishes | — | — | "published" | Done 2026-12-09 (v8569) |
| S4.8 | `os-qa-tester` after-checks (TC-23..27) and closing docs (KB, regression, aha-card) | — | — | Done | Done 2026-12-09 (after-checks in 05-test-plan.md §5.7; KB, regression, aha-card and 00-feature updated) |

## Slice 5 — Title in two parts, one panel divider, spacing under the cards (R9, R10, R11; v0.6)
Spec v0.6 approved by the developer on 2026-12-09 (PO to be told); design v0.7 section 12 awaiting developer approval. Before starting: the developer approves the design; Service Studio is running (developer starts it or grants the permit); `oml studio versions UseCaseValueProposition` shows v8569 or newer (else the developer merges first); the module is not open in Studio. Test cases TC-28..33.
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| S5.0 | Baseline with `os-visual-check` (popup with channel, without channel, long name; distances and positions measured) | — | `Summary` | Screenshots and measures in `evidence/private/` | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.1 | Pull published v8569, re-describe both blocks; confirm `SelectedKPITitle` content and the empty row content | UseCaseValueProposition | `KPIReconciliation`, `KPIReconciliationDetails` | Design section 12.3 checked against the real model; deviations raised before the apply | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.2 | Append classes `kpi-detail-title-divider` and `kpi-detail-title-kpi` to the style sheet, with three new colour tokens in `:root` (`--ucvp-kpi-accent`, `--ucvp-panel-line`, `--ucvp-title-divider`; design v0.9) | UseCaseValueProposition | `KPIReconciliation` style sheet | CSS exactly as in design 12.3; rest of sheet unchanged | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.3 | Rebuild the content of `SelectedKPITitle` (KPI name colour through `var(--ucvp-kpi-accent)`; selected KPI of S4 moved to the same token): channel Expression, divider Container (`aria-hidden`), KPI Expression; remove the ":" Expression | UseCaseValueProposition | `SelectedKPITitle` | Heading attributes kept; no channel shows only the KPI | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.4 | Left and right panel containers: inline style removed, classes `kpi-panel-list` / `kpi-panel-detail` (design v0.8, rule 'never inline styling') | UseCaseValueProposition | `KPIReconciliation` panels | Left has 1px `#c3c6c8` right border; right border transparent, 1px kept | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.5 | R11: remove (or hide, say which) the empty row; line container class `kpi-detail-line` (`margin-top: 28px; padding-top: 28px`); header row class `kpi-detail-table-header` (`margin-top: 0`); no inline style left on them (design v0.8) | UseCaseValueProposition | `KPIReconciliationDetails` | As design 12.3 | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.6 | One spec, `oml spec check`, `oml apply`, `oml review`, `oml check --diff` | — | staged file | `saved: true`, no `newErrors`, no `newWarnings`; changes only in the two blocks | Done (staged 2026-12-09; reworked to classes, v0.8) |
| S5.7 | `os-reviewer` reviews the staged result against spec and design | — | `07-review.md` | Verdict APPROVED (no BLOCKER or MAJOR) | Done (APPROVED WITH COMMENTS, three reviews) |
| S5.8 | Developer's "yes" for `oml install`; the developer merges and **publishes** | — | — | Developer says "published" | Done (published by the developer 2026-12-09; version number not read, TODO) |
| S5.9 | `os-qa-tester`: deploy markers (design 12.5), then measures: title, colours, 28 / 28 px, panel lines, no shift (TC-28..33) | — | `05-test-plan.md` | Every scenario PASS or NOT VERIFIABLE with reason | Done 2026-12-09: TC-28..33 PASS (see 05-test-plan.md 5.8); version number not confirmed (oml studio down); report NOT VERIFIABLE |
| S5.10 | Update regression entries (title test), KB section on the popup, `aha-card.md` text (refresh when S5 is done) | — | docs, KB | Updated and recorded in `06-implementation.md` | Done (2026-12-09) |

## Closing
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 3.1 | Update the knowledge base (popup, titles, channel grouping) and record it in `06-implementation.md` | — | `knowledge-base/02-apps/value-proposition-of-use-case.md` | File updated; unchecked statements marked *unverified* | Done 2026-12-09 |
| 3.2 | Add the scenarios to `projects/value-proposition-of-use-case/regression.md` | — | — | Index lists the module and the scenario | Done 2026-12-09 |
| 3.3 | Write `aha-card.md` (what changed, before/after, tests, review verdict, risks, "ready for deploy"); show the Definition of Done | — | `aha-card.md` | All DoD items met | Done 2026-12-09 |

Publish after each slice (review → merge → publish → tests). Proposed estimate: S1 ≤ 0.5 day, S2 ≤ 0.5 day, plus about 0.5 day for baseline, tests and closing.

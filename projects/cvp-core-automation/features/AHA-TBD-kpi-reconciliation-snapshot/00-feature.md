# AHA-TBD — Persist KPI Reconciliation summary per analysis

| Field | Value |
|---|---|
| Project | CVP Core Automation |
| Aha! card | AHA-TBD (the analyst is creating an empty card to get the ID; rename this folder when it arrives) |
| Developer (owner) | <TBD> |
| Product Owner | <TBD> |
| Status | **Draft — Card review. NOT Ready for dev.** |
| Path | Full (proposed) |

## Files
| File | Status |
|---|---|
| card-draft.md | Draft card in the Aha! standard, with readiness report and PO questions (2026-12-04) |
| 01-spec.md | Draft v0.1, not approved |
| 02-design.md | Not started (os-architect, after spec approval) |

## Definition of Ready — what is still missing (2026-12-04)
- [ ] Aha! ID assigned and the card filled in Aha! (paste `card-draft.md`).
- [ ] `STATUS: Ready for dev` agreed with the PO (PO not named yet).
- [ ] Blocking questions answered: Q2 (fix KR-02 first or not), Q6 (rows of KPIs no longer reconciled),
      Q7 (behaviour when the summary write fails).
- [ ] Parked for the PO, to clarify before S2/S3 (not blocking S1; S1 keeps exact parity with the popup, BR6/BR11):
      Q1 (additive improvement rule, BR4) and Q17 (double counting between calculators, no cap, negative Result).
- [ ] Non-blocking questions have a named owner (Q3-Q5, Q8-Q16; several owners are "PO", who is TBD).
- [ ] Performance criterion confirmed with a number (Q11; +10% is an assumption).
- [ ] Test data identified in Dev (a KPI with 2 calculators, Increase and Decrease, baseline 0) (Q16).
- [ ] Dependency confirmed: KPI Reconciliation addon published in Dev (Q14).
- [x] Context, scope in/out, roles, Gherkin AC with negative cases, numbered rules, slices of 1–2 days.
- [x] UI: N/A (no UI change).

## Touch list (from 02-design.md)
Not designed yet. Likely candidates (from the spec, section 6):
| Module | Elements | Change |
|---|---|---|
| CVP_CalculatorRunner_BL | `RecalculateAll` (maybe `CalculateResult`) | likely: hook at the end of the run |
| CVP_VF_Relationships_CS | `CalculatorKPIReconciliation` | likely: read only |
| CVP_BenefitAnalysis_CS | new summary entity + wrapper | likely (leaning, ADR) |
| CVP_Automation_AnalysisBenefits_BL | callers of `RecalculateAll` | likely: reference refresh / verification |
| UseCaseValueProposition | callers of `RecalculateAll`; popup unchanged | likely: reference refresh / verification |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| — | 01-spec.md | 0.1 | — (pending developer + PO) | — |

## Overlap check
2026-12-04 — no other feature folder exists under `projects/*/features/`; no feature `In development`
touches the candidate modules. Repeat when the design's touch list is ready.

## Prod / Pre-prod reads
none

## Definition of Done
Not started.

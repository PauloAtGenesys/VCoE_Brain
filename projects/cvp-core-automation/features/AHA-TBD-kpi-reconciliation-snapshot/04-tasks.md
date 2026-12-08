# AHA-TBD — Tasks

Based on: 01-spec.md v0.1 (Draft), 02-design.md v0.1 (Draft). **Not approved: do not start development.**
Every task that edits a module needs the developer's explicit approval of the scope; every publish needs a
separate "yes"; `os-reviewer` runs before every publish (team rules).

## Slice 0 — Pre-checks (read only, no approval needed)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 0.1 | Confirm Q14: `CVP_CalculatorRunner_BL` is published in Dev (Service Studio shows version 0, no application) and who owns its unsaved changes; `oml studio versions` and `oml studio changes` | CVP_CalculatorRunner_BL | — | Owner and publish state recorded in 00-feature.md | To do |
| 0.2 | Check that `CVP_VF_BusinessPerformance_CS` does not reference `CVP_BenefitAnalysis_CS` (cycle check for the new FK) | CVP_VF_BusinessPerformance_CS | references | Result recorded in 02-design §2; if it does, switch to the ADR-01 fallback | To do |
| 0.3 | os-qa-tester: SQL Sandbox queries Q-VOL, Q-DQ1, Q-DQ2 and baseline capture (T-REG) on a chosen Dev analysis (Q16) | — (SQL Sandbox) | — | Evidence in `evidence/` | To do |
| 0.4 | Decisions recorded: Q2 (KR-02), Q6 (stale rows), Q7 (failure) | — | spec, design | Spec/design versions raised and approved | To do (blocking) |

## Slice S1a — Storage + calculation + hook (R1, R3, R4 parity)
| # | Task | Module | Elements | Done when | Approval | Status |
|---|---|---|---|---|---|---|
| 1.1 | Create entity `BenefitAnalysisKPISummary` (folder SummaryEntities, attributes/FKs/delete rules per design §3.1, unique index `UX_BAKPISummary_Key`, descriptions) | CVP_BenefitAnalysis_CS | entity, index, reference to CVP_VF_BusinessPerformance_CS | TrueChange 0 errors; reviewer checks §3.1 | Scope approval | To do |
| 1.2 | `BenefitAnalysisKPISummary_CreateOrUpdate` (private, TC-ACT-04 audit) and `BenefitAnalysisKPISummary_DeleteByAnalysis` (public) in folder SummaryEntitiesAPIs | CVP_BenefitAnalysis_CS | 2 server actions | TrueChange clean | Scope approval | To do |
| 1.3 | `BenefitAnalysisKPISummary_Calculate` (public, read only) implementing design §4.3 exactly (one aggregate, sort, 50-row cap per KPI with warning, 3 levels) | CVP_BenefitAnalysis_CS | server action + aggregate | Reviewer line-by-line check against §4.2 | Scope approval | To do |
| 1.4 | `BenefitAnalysisKPISummary_Refresh` v1: Calculate → read existing rows once → upsert by key | CVP_BenefitAnalysis_CS | server action | TrueChange clean | Scope approval | To do |
| P1 | Review → merge (developer) → publish CS | CVP_BenefitAnalysis_CS | — | Published; no consumer change; T-REG unchanged | "yes" to publish | To do |
| 1.5 | `RecalculateAll`: add `BenefitAnalysisKPISummary_Refresh(BenefitAnalysisId)` between the outer For Each Target and the End node; refresh reference to CS | CVP_CalculatorRunner_BL | RecalculateAll | TrueChange clean; signature unchanged | Scope approval (after 0.1) | To do |
| P2 | Review → merge → publish BL | CVP_CalculatorRunner_BL | — | Published | "yes" to publish | To do |
| 1.6 | os-qa-tester: T-PAR (3 levels), T-DIR, T-B0, T-ONE, T-KR02, T-NEG, T-AUTO (EOP run), T-REG, T-PERF | — | — | Pass/fail per AC with evidence | — | To do |

Not for deployment beyond Dev until S1b is done (no failure handling yet: any summary error rolls back the run).

## Slice S1b — Idempotency, concurrency, stale rows, failure (R2, R4 failure) — blocked by Q6, Q7
| # | Task | Module | Elements | Done when | Approval | Status |
|---|---|---|---|---|---|---|
| 2.1 | `_Refresh` v2: `GetBenefitAnalysisForUpdate` lock at start (raise NotFound per TC-ACT-03/TC-OTHER-02 if missing); after upserts delete rows not in the computed set (if Q6 = delete) | CVP_BenefitAnalysis_CS | BenefitAnalysisKPISummary_Refresh | TrueChange clean | Scope approval | To do |
| P3 | Review → merge → publish CS | CVP_BenefitAnalysis_CS | — | Published | "yes" | To do |
| 2.2 | New private `KPISummary_RefreshSafe` (handler AllExceptions, Abort Transaction = No, Log Error = Yes, then `_DeleteByAnalysis`) per Q7 decision; `RecalculateAll` calls it instead of `_Refresh` | CVP_CalculatorRunner_BL | KPISummary_RefreshSafe, RecalculateAll | TrueChange clean | Scope approval | To do |
| P4 | Review → merge → publish BL | CVP_CalculatorRunner_BL | — | Published | "yes" | To do |
| 2.3 | os-qa-tester: T-IDEM, T-CHG, T-STALE, T-CONC, T-FAIL, regression of S1a scenarios | — | — | Pass/fail with evidence | — | To do |
| 2.4 | Regression index (`projects/cvp-core-automation/regression.md`) for both modules; `aha-card.md`; DoD checklist | — | docs | Ready for deploy recorded | — | To do |

Publish after each slice step (review → merge → publish → tests). Publish order is always CS before BL.

## Follow-ups (separate cards, not this feature)
- S0: fix KR-02 (all KPIs of a calculator reconciled) — before S2/S3.
- KR-16: capability join multiplies improvements (PO, Q18) — before S2/S3.
- KR-15/KR-09: Core cycle VF_Relationships_CS ↔ BenefitAnalysis_CS; move `CalculatorKPIReconciliation`.
- Optional backfill action/timer (Q9) before S2 if the first export must be complete.
- S4: popup and PDF use `BenefitAnalysisKPISummary_Calculate` (KR-01, KR-05, KR-06, KR-07).

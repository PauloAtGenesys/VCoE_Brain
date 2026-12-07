# ADR-02: One server-side KPI summary calculation owned by CVP_BenefitAnalysis_CS, refreshed at the end of RecalculateAll
Status: Accepted — pending team review
Date: 2026-12-04   Decided by: proposed by os-architect; to be confirmed by the developer at design approval   Feature: AHA-TBD (kpi-reconciliation-snapshot)

## Context
The popup math (baseline = first row's Initial; Improvement = Σ(Result−Initial) for Increase, Σ(Initial−Result)
otherwise; Result = baseline ± Improvement) is implemented twice client-side (KPIReconciliationDetails and
KPIReconciliationDetailsPDF, KR-07). The stored summary must equal the popup (BR6) and this feature must not
change the popup (BR11). `RecalculateAll` (CVP_CalculatorRunner_BL, Service Action, own transaction) processes
one calculator at a time; `CalculateResult` sees only one calculator x level, so the summary can only be
computed after the outer calculator loop. Automation runs have no user session, so a role check on a write
action would block them.

## Options considered (with trade-offs)
1. **Duplicate** the math in CVP_CalculatorRunner_BL — fastest, but a third copy that can drift from the popup and PDF.
2. **Shared in CVP_CalculatorRunner_BL** (`Calculate`) + public value-taking wrapper in CS — logic in a `_BL` as the
   baseline prefers; but a public action that accepts KPI values without a role check, and no row lock
   (`Get<Entity>ForUpdate` is not available to consumers of a read-only entity).
3. **Shared in CVP_BenefitAnalysis_CS**: `BenefitAnalysisKPISummary_Calculate(BenefitAnalysisId)` (read) and
   `BenefitAnalysisKPISummary_Refresh(BenefitAnalysisId)` (write, no values in, row lock, upsert, stale delete);
   value wrapper private — the owner of the data keeps it consistent; any caller (RecalculateAll, backfill, S4 UI)
   uses one action; costs: derivation logic in a `_CS`.
For the popup: migrate in S1 (violates BR11, extra UI regression) vs **introduce the shared function now and migrate
the popup/PDF in S4**.

## Decision
Option 3. `RecalculateAll` calls the refresh as its last node (after the outer For Each). The popup and the PDF
block stay unchanged in S1; S4 replaces their client math with `_Calculate` (and fixes KR-01, KR-05, KR-06).
Until then, parity is ensured by reproducing the block's aggregate and math exactly (design §4.2–4.3) and by the
QA parity test at all three levels.
Pending (spec questions, to be appended here when decided): Q6 stale rows (recommended: delete) and Q7
failure behaviour (recommended: keep the run, log, invalidate the analysis's summary).

## Consequences (positive, negative, follow-ups)
- (+) One server implementation; no public action that accepts values; concurrent runs serialised per analysis.
- (+) Summary is atomic with the per-calculator values of the same run (same transaction).
- (−) Until S4 two implementations exist (client popup and server); drift risk covered by the parity test in regression.
- (−) Business derivation in a `_CS` (small, documented deviation from the baseline's `_CS` = entities + CRUD).
- (−) Public refresh without a role check (automation has no user); mitigated because it takes only an id.
- Follow-ups: S4 card (UI uses the shared function); KR-16 (capability join double counting) and KR-02 must be
  decided with the PO before S2/S3 export the values.

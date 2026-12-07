# ADR-01: KPI reconciliation summary stored in CVP_BenefitAnalysis_CS, one row per analysis x KPI x benefit level
Status: Accepted — pending team review
Date: 2026-12-04   Decided by: proposed by os-architect; to be confirmed by the developer at design approval   Feature: AHA-TBD (kpi-reconciliation-snapshot)

## Context
The KPI-level view of the KPI Reconciliation popup (Initial Value, Result Value per KPI) exists only in the
browser. The EOP and RV pipelines need it stored per benefit analysis, KPI and benefit level (spec BR1).
The per-calculator values live in `CVP_VF_Relationships_CS.CalculatorKPIReconciliation` (master-data module,
KR-09). Verified in Dev: `CVP_VF_Relationships_CS` references `CVP_BenefitAnalysis_CS` (BenefitAnalysis,
BenefitAnalysisCalculatorRecAndImp, BenefitAnalysisStatus) and `CVP_BenefitAnalysis_CS` references
`CVP_VF_Relationships_CS` (CalculatorMeasure, CalculatorFunctionalUseCase, CalculatorTransformation): a
pre-existing Core cycle (KR-15). `CVP_BenefitAnalysis_CS` already holds per-analysis snapshots in folder
`SummaryEntities` (BenefitAnalysisCapability, BenefitAnalysisValueDriver, BenefitAnalysisSolution).

## Options considered (with trade-offs)
1. **CVP_VF_Relationships_CS**, next to CalculatorKPIReconciliation — close to the source, but puts more
   transactional data in master data and deepens the existing cycle (§1 BLOCKER).
2. **CVP_BenefitAnalysis_CS**, folder SummaryEntities — owner of the analysis concept, existing summary
   precedent, Delete rule possible on the analysis FK; adds one reference to CVP_VF_BusinessPerformance_CS
   (PerformanceMetric) that must be checked for cycles.
3. New module (e.g. `CVP_KPIReconciliation_CS`) — clean ownership, but one more module and deployment unit
   for one entity; it would still need both BenefitAnalysis_CS and VF modules.

Granularity: (a) one row per level (BR1) vs (b) one row per KPI with Initial/Result x Conservative/Likely/Optimistic
(team triplet pattern TC-ENT-07). (a) gives a simple key and level-as-data for consumers; (b) has 1/3 of the rows.

## Decision
Option 2, granularity (a): entity `BenefitAnalysisKPISummary` (BenefitAnalysisId, PerformanceMetricId,
BenefitLevelId, InitialValue, ResultValue Decimal(37,8), CreatedOn/By, UpdatedOn/By), unique index on
(BenefitAnalysisId, PerformanceMetricId, BenefitLevelId), Delete rule **Delete** on BenefitAnalysisId,
Protect on PerformanceMetricId and BenefitLevelId, Public + Expose Read Only.
Fallback if CVP_VF_BusinessPerformance_CS turns out to reference CVP_BenefitAnalysis_CS: store
`PerformanceMetricId` as Long Integer without FK (documented weak link) to avoid a new cycle.

## Consequences (positive, negative, follow-ups)
- (+) No new cycle; ownership by concept; deleting an analysis is not blocked by the new rows (KR-11 avoided).
- (+) Consumers (S2/S3) filter by `BenefitLevelId`.
- (−) Deviates from TC-ENT-07 (Observed) and from the legacy `BenefitAnalysiId` spelling (follows the SummaryEntities spelling instead).
- (−) 3x rows compared with the triplet layout (tens per analysis).
- Follow-up: KR-15/KR-09 card to move CalculatorKPIReconciliation into CVP_BenefitAnalysis_CS and break the cycle.

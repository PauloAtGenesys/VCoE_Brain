# AHA-TBD — Persist KPI Reconciliation summary (snapshot) — Technical Design

Status: **Draft** (NOT approved)
Version: 0.1
Approved by: — (developer) — pending
Based on: 01-spec.md v0.1 (Draft, not approved; blocking questions Q2, Q6, Q7 still open)
Author: os-architect, 2026-12-04. Model inspected read-only in Dev (development environment #3). Nothing edited, saved, merged or published.

> This design is a proposal. Every decision below is a recommendation for the developer, who decides.
> Where a blocking spec question is still open (Q2, Q6, Q7) the design gives options and a recommendation
> and marks the affected tasks as "blocked by Qn".

## 0. Touch list
| Module | Layer | Elements (new / changed) | Change | Certainty |
|---|---|---|---|---|
| CVP_BenefitAnalysis_CS | Core (`_CS`) | NEW entity `BenefitAnalysisKPISummary` (folder `SummaryEntities`) + unique index `UX_BAKPISummary_Key` | New table | certain |
| CVP_BenefitAnalysis_CS | Core | NEW server actions (folder `SummaryEntitiesAPIs`): `BenefitAnalysisKPISummary_Calculate` (public, read), `BenefitAnalysisKPISummary_Refresh` (public, write; input = Id only), `BenefitAnalysisKPISummary_DeleteByAnalysis` (public), `BenefitAnalysisKPISummary_CreateOrUpdate` (private) | New logic | certain |
| CVP_BenefitAnalysis_CS | Core | NEW reference to `CVP_VF_BusinessPerformance_CS` (`PerformanceMetric`, `PerformanceMetricImpactionDirection`); new use of `CVP_VF_Relationships_CS.CalculatorKPIReconciliation`, `CalculatorPerformanceMetric`, `CapabilityCalculator` and `CVP_VF_Capability_CS.Capability` (modules already referenced) | References | certain (cycle check of BusinessPerformance_CS: see §2, not verified) |
| CVP_CalculatorRunner_BL | Core (`_BL`) | CHANGED service action `RecalculateAll`: one node before the End node of the outer loop; NEW private server action `KPISummary_RefreshSafe` (S1b) | Hook | certain |
| CVP_CalculatorRunner_BL | Core | Refresh reference to `CVP_BenefitAnalysis_CS` | Reference | certain |
| UseCaseValueProposition | End-user | none (popup, PDF block, `RecalculateAllAndClientSessionSave` unchanged; `RecalculateAll` signature unchanged) | none | certain |
| CVP_Automation_AnalysisBenefits_BL | Core (automation) | none (`BenefitAnalysis_Session_Execute` unchanged) — verification only | none | certain |
| CVP_VF_Relationships_CS | Core | none (read only: `CalculatorKPIReconciliation`, `CalculatorPerformanceMetric`, `CapabilityCalculator`) | none | certain |
| CVP_VF_BusinessPerformance_CS | Core | none (new consumer: `CVP_BenefitAnalysis_CS`) | none | likely |

## Architecture decisions in this design
| ADR | Decision | Status |
|---|---|---|
| [adr/01-kpi-summary-entity-in-benefitanalysis-cs.md](../../../../adr/01-kpi-summary-entity-in-benefitanalysis-cs.md) | New entity `BenefitAnalysisKPISummary` in `CVP_BenefitAnalysis_CS`, one row per analysis x KPI x benefit level, Delete rule `Delete` on the analysis | Accepted — pending team review |
| [adr/02-shared-kpi-summary-calculation.md](../../../../adr/02-shared-kpi-summary-calculation.md) | One server-side implementation of the popup math, owned by `CVP_BenefitAnalysis_CS` (`_Calculate` + `_Refresh(BenefitAnalysisId)`), called at the end of `RecalculateAll`; popup/PDF migrate later (S4), not in S1 | Accepted — pending team review |
| (no ADR yet) | Failure behaviour of the summary write (Q7) | Proposal in §4.5; ADR to be written when the developer + PO decide |

---

## 1. Summary & Key Decisions
**What.** At the end of every `CVP_CalculatorRunner_BL.RecalculateAll` (UI and automation), compute for the
analysis, for each reconciled KPI and each of the 3 benefit levels, the KPI Initial Value and Result Value
**exactly as the `KPIReconciliationDetails` block does** (BR2–BR6, BR11) and upsert them into a new entity.

**Key decisions (recommendations):**
1. **Storage** (ADR-01): `CVP_BenefitAnalysis_CS.BenefitAnalysisKPISummary`, folder `SummaryEntities` (next to
   `BenefitAnalysisCapability`, `BenefitAnalysisValueDriver`, `BenefitAnalysisSolution`, which are the existing
   per-analysis summary snapshots). One row per (analysis, KPI, `BenefitLevel`) as BR1 says; unique index on the key.
   Not in `CVP_VF_Relationships_CS`: it is master data and it already has a Core cycle with `CVP_BenefitAnalysis_CS` (KR-15).
2. **One shared server implementation** (ADR-02): `BenefitAnalysisKPISummary_Calculate(BenefitAnalysisId)` returns
   all KPIs x 3 levels; `BenefitAnalysisKPISummary_Refresh(BenefitAnalysisId)` calculates and persists. The popup and
   the PDF block are **not** touched in S1 (BR11); they can call `_Calculate` in S4 (fixes KR-05/06/07 there).
3. **Hook placement:** after the outer `For Each` over calculators in `RecalculateAll` (its `Target` today goes
   straight to the End node), so every calculator and every level has been processed (BR8). `CalculateResult`
   is the wrong place: it runs once per calculator x level and only sees one calculator.
4. **Write API safety:** the only public write action takes **only `BenefitAnalysisId`** and derives every value
   server-side from stored data, so no caller can inject values; the value-taking `_CreateOrUpdate` is private (R3, NFR4).
5. **Idempotency and concurrency:** read existing rows once, upsert by key, lock the analysis row with
   `GetBenefitAnalysisForUpdate` (only possible inside the owning `_CS`), unique index as safety net (R2, NFR2/3).
6. **Q6 (stale rows):** recommend **delete** rows of KPIs no longer reconciled (snapshot = current state).
7. **Q7 (failure):** recommend **keep the recalculation, log the error and invalidate the analysis's summary**
   (delete its rows) — never silent, never wrong data, no regression of the existing feature. Developer + PO decide.
8. **KR-02:** S1 keeps parity (summary only for KPIs that have reconciliation rows); recommend an S0 fix card before S2/S3.
   Computing from the `CalculatorPerformanceMetric` definitions is not viable (it would re-run the formula engine).

## 2. Architecture Canvas Placement
| Module | Layer | New/existing | Responsibility in this feature |
|---|---|---|---|
| UseCaseValueProposition | End-user | existing | Triggers `RecalculateAll` via `RecalculateAllAndClientSessionSave` (folder `CalculationsScreen`); popup unchanged |
| CVP_Automation_AnalysisBenefits_BL | Core (automation BL) | existing | `BenefitAnalysis_Session_Execute` (service action) calls `RecalculateAll` (EOP via `EOP_BenefitAnalysis_Run`) |
| CVP_CalculatorRunner_BL | Core `_BL` | existing | Runs the calculators; **new**: calls the summary refresh at the end |
| CVP_BenefitAnalysis_CS | Core `_CS` | existing | Owns the benefit analysis concept; **new**: summary entity, calculation and refresh |
| CVP_VF_Relationships_CS / CVP_VF_Calculator_CS / CVP_VF_Capability_CS / CVP_VF_BusinessPerformance_CS | Core `_CS` (master data) | existing | Read-only sources |

Verified references (Dev, 2026-12-04):
- `CVP_CalculatorRunner_BL` → `CVP_BenefitAnalysis_CS`, `CVP_VF_Relationships_CS`, `CVP_VF_Calculator_CS`, `CVP_VF_Transformation_CS`, `CVP_VF_Measure_CS`, `CVP_VF_Channel_CS`, `CVP_VF_BusinessPerformance_CS`, `CVP_System_CS` (from `RecalculateAll`/`CalculateResult`).
- `CVP_BenefitAnalysis_CS` → `CVP_VF_Relationships_CS` (`CalculatorFunctionalUseCase`, `CalculatorMeasure`, `CalculatorTransformation`), `CVP_VF_Calculator_CS`, `CVP_VF_Capability_CS`, `CVP_VF_Transformation_CS`, `CVP_VF_Measure_CS`, `CVP_VF_Channel_CS`, `CVP_Collaboration_CS`, … (from its data model). **No reference to `CVP_VF_BusinessPerformance_CS` today.**
- `CVP_VF_Relationships_CS` → `CVP_BenefitAnalysis_CS` (`BenefitAnalysis`, `BenefitAnalysisCalculatorRecAndImp`, `BenefitAnalysisStatus`) and → `CVP_VF_BusinessPerformance_CS`.
- **KR-15 (BLOCKER §1, pre-existing, not introduced here):** `CVP_VF_Relationships_CS` ↔ `CVP_BenefitAnalysis_CS` is a Core cycle. This design does **not** deepen it (no new element in `CVP_VF_Relationships_CS`, no new use of it in a way that adds a module reference).
- **Not verified:** whether `CVP_VF_BusinessPerformance_CS` references `CVP_BenefitAnalysis_CS` (the navigator could not open more modules: "Open from Environment dialog did not open"). Task 0.2 checks it before any edit; if it does, the new FK to `PerformanceMetric` would create a cycle and the fallback is a plain `Long Integer` attribute `PerformanceMetricId` without FK (documented in ADR-01).

```mermaid
flowchart TD
  UI[UseCaseValueProposition<br/>End-user] -->|service action RecalculateAll| CR[CVP_CalculatorRunner_BL<br/>Core BL]
  AB[CVP_Automation_AnalysisBenefits_BL<br/>Core BL automation] -->|service action RecalculateAll| CR
  CR -->|server action BenefitAnalysisKPISummary_Refresh NEW| BA[CVP_BenefitAnalysis_CS<br/>Core CS]
  CR --> REL[CVP_VF_Relationships_CS]
  BA -->|read CalculatorKPIReconciliation, CalculatorPerformanceMetric, CapabilityCalculator| REL
  BA -->|NEW: PerformanceMetric, ImpactionDirection| BP[CVP_VF_BusinessPerformance_CS]
  BA --> CAP[CVP_VF_Capability_CS]
  BA --> CAL[CVP_VF_Calculator_CS]
  REL -. pre-existing cycle KR-15 .-> BA
```
Only downward / same-layer-acyclic edges are added (`CR → BA` already exists; `BA → BP` is new).

## 3. Data Model
### 3.1 New entity `BenefitAnalysisKPISummary` (CVP_BenefitAnalysis_CS, folder `SummaryEntities`)
Description: "KPI-level reconciliation snapshot of a benefit analysis: baseline (Initial Value) and Result Value per KPI and benefit level, computed with the same rules as the KPI Reconciliation popup. Written only by BenefitAnalysisKPISummary_Refresh (end of RecalculateAll)."
Public = Yes, Expose Read Only = Yes (TC-ENT-05). Id Long Integer auto-number (TC-ENT-01).

| Attribute | Type | Mandatory | FK / Delete rule | Notes |
|---|---|---|---|---|
| Id | Long Integer, auto | yes | — | |
| BenefitAnalysisId | BenefitAnalysis Identifier | yes | **Delete** | Derived data, no meaning without the analysis (Q13, avoids KR-11). Spelled as in the other `SummaryEntities` (`BenefitAnalysisCapability.BenefitAnalysisId`), not the legacy `BenefitAnalysiId` (see Observed conventions) |
| PerformanceMetricId | PerformanceMetric Identifier (CVP_VF_BusinessPerformance_CS) | yes | Protect | KPI master data is not deleted in normal operation |
| BenefitLevelId | BenefitLevel Identifier (static, CVP_BenefitAnalysis_CS) | yes | Protect | Conservative / Likely / Optimistic — the same static entity the popup (`ClientSessionControl.Analysis_BenefitLevel`) and EOP (`Setting_BenefitLevel = Entities.BenefitLevel.Likely`) use |
| InitialValue | Decimal (37,8) | yes | — | KPI baseline (BR3). Same precision as `CalculatorKPIReconciliation` (A5 confirmed) |
| ResultValue | Decimal (37,8) | yes | — | Baseline +/- combined improvement (BR4, BR5). No rounding (rounding is display only in the popup) |
| CreatedOn | DateTime | yes | — | `CurrDateTime()` |
| CreatedBy | User Identifier | no | Protect | `GetUserId()`; NullIdentifier in automation runs (no session) — Q12 |
| UpdatedOn | DateTime | yes | — | Set on every refresh = "computed at" for consumers |
| UpdatedBy | User Identifier | no | Protect | As CreatedBy |

Indexes:
- `UX_BAKPISummary_Key` **unique** on (BenefitAnalysisId, PerformanceMetricId, BenefitLevelId) — business key (BR1, BR7, NFR3); it also serves the FK and the per-analysis reads (leading column).
- `IX_BAKPISummary_PerformanceMetricId` on PerformanceMetricId (FK; S2/S3 may query by KPI). Optional.

No soft delete (`Is_Active`): it is a snapshot, not history (A2/Q8). No Improvement / % / evidence level (Q4 decided; Q3 open → a later attribute, non-breaking).

**Granularity decision (ADR-01).** One row per level (BR1) instead of one row per KPI with three
Initial/Result pairs (the team's TC-ENT-07 triplet pattern):
- For: matches the spec and the consumer contract (S2/S3 filter `BenefitLevelId = <level>`; EOP uses Likely today); the level is data, not column choice; simple unique key; adding a level would need no schema change.
- Against: 3x rows (still tiny: reconciled KPIs x 3 per analysis), deviates from TC-ENT-07 (Observed, deviation is not a defect).

### 3.2 Read-only sources (verified)
- `CVP_VF_Relationships_CS.CalculatorKPIReconciliation`: `BenefitAnalysiId`, `CalculatorId`, `PerformanceMetricId`, `ImpactExpression|ResultExpression|RecExpression` x `Conservative|Likely|Optimistic` Decimal(37,8), `CreatedOn`. Public; no indexes, no unique key (KR-08).
- `CVP_VF_Relationships_CS.CalculatorPerformanceMetric`: `CalculatorId`, `PerformanceMetricId` (mandatory), `isCalculated`, `MeasureId`, `ReconciliationExpressionId`, `ImpactExpressionId`, `ResultExpressionId`, `ImpactDirectionId` (static `PerformanceMetricImpactionDirection`), `ExpressionUnit` Text(32), audit, `Is_Active`.
- `CVP_BenefitAnalysis_CS.BenefitAnalysisCalculator` (`BenefitAnalysiId`, `CalculatorId`, `IsActive`), `BenefitAnalysisMeasure` (`BenefitAnalysiId`, `MeasureId`, `Value` Decimal(37,8)), static `BenefitLevel` (records Conservative order 1, Likely 2, Optimistic 3; auto-number Ids → always use `Entities.BenefitLevel.<X>`, never numbers).
- Note: `RecalculateAll` uses a different static entity for the level (`CVP_VF_Transformation_CS.TransformationValueType`). The summary does not need a mapping because it reads the `Conservative/Likely/Optimistic` columns directly by `BenefitLevel` identifier, exactly as the popup does.

```mermaid
erDiagram
  BenefitAnalysis ||--o{ BenefitAnalysisKPISummary : "Delete"
  PerformanceMetric ||--o{ BenefitAnalysisKPISummary : "Protect"
  BenefitLevel ||--o{ BenefitAnalysisKPISummary : "Protect"
  BenefitAnalysis ||--o{ BenefitAnalysisCalculator : has
  BenefitAnalysis ||--o{ CalculatorKPIReconciliation : "per calculator x KPI (source)"
  CalculatorPerformanceMetric }o--|| PerformanceMetric : links
  BenefitAnalysisKPISummary {
    LongInteger Id PK
    Identifier BenefitAnalysisId FK
    Identifier PerformanceMetricId FK
    Integer BenefitLevelId FK
    Decimal InitialValue
    Decimal ResultValue
    DateTime CreatedOn
    Identifier CreatedBy
    DateTime UpdatedOn
    Identifier UpdatedBy
  }
```

## 4. Logic
### 4.1 Current flow (verified in Dev)
**`CVP_CalculatorRunner_BL.RecalculateAll`** — **Service Action** (inputs `BenefitAnalysisId` mandatory, `IsVoiceOnly`, `IsDigitalOnly`; outputs `HasError`, `ErrorMessage` — never assigned, KR-17). No exception handler.
1. `If IsVoiceOnly or IsDigitalOnly` → one of `GetCalculatorsByBenefitAnalysiId` / `GetVoice…` / `GetDigital…` (BenefitAnalysisCalculator ⋈ Calculator, filter BA + `IsActive`, sort `Calculator.Id`, **Max 50**) → assign `BenefitAnalysisCalculatorSturture`.
2. `GetTransformationValueTypes` (active, by Order) = the 3 levels.
3. **Outer `For Each` BenefitAnalysisCalculatorSturture** (per calculator): `GetMeasures` → `GetTransformation` → `GetCalculatorPerformanceMetricsByCalculatorId` (no Max, sort `ExpressionUnit`, no `Is_Active` filter) → `GetCalculationStepsByCalculatorId` → build `CalculatorStructureRecord` →
   **inner `For Each` GetTransformationValueTypes.List** (per level): ListClear / ListAppendAll measures + transformations / ListDistinct → **`CalculateResult`** with `PerformanceMetricId/RecExprecion/ImpactExpression/ResultExpression = GetCalculatorPerformanceMetricsByCalculatorId.List.Current…` (no loop over KPIs → **KR-02**) → Switch on level → `…Total = CalculateResult.Result*12` → back to inner loop. Inner loop end → `BenefitAnalysisCalcTransf_ValuesAndTotalsUpdate` → back to outer loop.
4. **Outer loop `Target` → End node.** ← the hook goes here (BR8).

**`CalculateResult`** (private server action, per calculator x level): `For Each CalculationStepsList` → `SimpleCalculation` →
`If TypeOfCalculationId in (Reconciliation, Impact)` → `CVP_BenefitAnalysis_CS.BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate`;
then `If Current.Id = ImpactExpression` → `CVP_VF_Relationships_CS.CalculatorKPIReconciliationUpdateValues(IsImpactExpression=True)`;
`If Current.Id = ResultExpression` → `…UpdateValues2` (both flags False = Result); `If Current.Id = RecExprecion` → `…UpdateValues3(IsRecExpression=True)`; `ListAppend2` results. It writes one column (level x kind) per call: it never sees other calculators.

**Transactions.** `RecalculateAll` is a Service Action called from other modules, so it runs in **its own transaction**,
committed when it returns. A server action called inside it (the new refresh) joins that transaction:
the summary is atomic with the per-calculator values of the same run.

**Callers (verified):**
- UI: `UseCaseValueProposition.RecalculateAllAndClientSessionSave` (server action, folder `CalculationsScreen`): `ExerciseActivityLogNavigation` → `SaveClientSessionControl` → `RecalculateAll(ClientSessionControl.BenefitAnalysisId)` (client-supplied id: same IDOR class as KR-01, pre-existing). Other UI callers not enumerated (`getReferrers` does not resolve referenced service actions).
- Automation: `CVP_Automation_AnalysisBenefits_BL.BenefitAnalysis_Session_Execute` (service action, folder `AnalysisSessionProcessAPIs`): `ValuePropositionLoadData("BenefitId")` → `RecalculateAll(BenefitId)` → `CalculateCapabilities` / `CalculateValueDrivers` / `CalculateValuesSolution`. Called by `CVP_Automation_EOP_BL.EOP_BenefitAnalysis_Run` (sets `Setting_BenefitLevel = Likely`, HurdleRate 10, Duration 5). `RecalculateAll` itself is level-independent (it always computes the 3 levels), so storing the 3 levels serves EOP and RV whatever level they export.
- RV: **not verified** (navigator could not open `CVP_Automation_RV_BL`). Q15 stays open; by the recon it uses `BenefitAnalysis_Session_Execute` too.

### 4.2 Popup logic to reproduce (verified, `KPIReconciliation` + `KPIReconciliationDetails`; `KPIReconciliationDetailsPDF` has identical aggregate filters, joins and assignments — line diff of logic: only `Fetch = AtStart` and an extra `KPIName` input)
UI state the block depends on: `ClientSessionControl.BenefitAnalysisId`, `ClientSessionControl.Analysis_BenefitLevel` (one level at a time), `SelectedKPI` (first KPI by name on load, then clicked), and database row order (no sort).

**KPI list** (`KPIReconciliation.GetPerformanceMetrics`, Max 50): BenefitAnalysisCalculator ⋈ CalculatorPerformanceMetric ⋈ PerformanceMetric, filter BA + `BenefitAnalysisCalculator.IsActive`, group by PM Id/Name, sort KPIName. (No `Calculator.Is_Active` and no reconciliation filter: a KPI can be listed and show an empty detail.)

**Detail rows** (`KPIReconciliationDetails.GetBenefitAnalysisCalculatorsByBenefitAnalysiId`, Max 50, no sort):
```
FROM Calculator C
 INNER CalculatorPerformanceMetric CPM ON C.Id = CPM.CalculatorId
 INNER CapabilityCalculator CC         ON C.Id = CC.CalculatorId
 INNER Capability CAP                  ON CC.CapabilityId = CAP.Id
 LEFT  BenefitAnalysisCalculator BAC   ON BAC.CalculatorId = C.Id
 LEFT  BenefitAnalysisMeasure BAM      ON BAM.MeasureId = CPM.MeasureId
 LEFT  CalculatorKPIReconciliation CKR ON C.Id = CKR.CalculatorId
 LEFT  PerformanceMetric PM            ON CKR.PerformanceMetricId = PM.Id
 LEFT  EngagementChannel EC            ON PM.EngagementChannel = EC.Id
WHERE BAC.BenefitAnalysiId = @BA AND BAC.IsActive
  AND CPM.PerformanceMetricId = @KPI
  AND C.Is_Active
  AND If(CPM.MeasureId <> NullIdentifier(), BAM.BenefitAnalysiId = @BA, True)
  AND CKR.BenefitAnalysiId = @BA AND CKR.PerformanceMetricId = @KPI
```
(The WHERE turns the LEFT joins on BAC and CKR into inner joins.)

**Math** (data action `GetBenefitAnalysisCalculatorsByBenefitAnalysiIdOnA`, level L = session level;
nested `If`: `L = Conservative → …Conservative`, `L = Likely → …Likely`, **else → …Optimistic**):
```
Init(r, L) = If(r.CPM.isCalculated, r.CKR.RecExpression<L>, r.BAM.Value)
Res(r, L)  = r.CKR.ResultExpression<L>
first      = List.Current before/after the loops = row 0 (DB order; KR-06)
if first.CPM.ImpactDirectionId = Increase:  ImprovementMath = Σ_r (Res(r,L) - Init(r,L))
else:                                         ImprovementMath = Σ_r (Init(r,L) - Res(r,L))
Value      = Init(first, L)                                   -- "Initial Value" card
Result     = Increase(first) ? Value + ImprovementMath : Value - ImprovementMath   -- "Result Value" card
%          = Value <> 0 ? Round(ImprovementMath / Value * 100, 2) : ImprovementMath   (not stored)
display    = FormatDecimal(x, If(first.CPM.ExpressionUnit = "secs", 0, 2))         (not stored)
```
Note (useful for tests): for any direction, `Result = Value + Σ (Res - Init)`; the direction only changes the sign of the displayed Improvement and %.

### 4.3 Server algorithm `BenefitAnalysisKPISummary_Calculate` (must reproduce 4.2 exactly; BR6, BR11)
Server action, CVP_BenefitAnalysis_CS, Public = Yes, Function = No. Input `BenefitAnalysisId` (BenefitAnalysis Identifier, mandatory). Output `KPISummaryList` (List of `BenefitAnalysisKPISummary` records, Id = NullIdentifier). Description required.
```
1. Aggregate GetKPISummarySourceRows (ONE query per analysis, no N+1):
   same sources, joins and filters as 4.2 but for ALL KPIs:
     replace "CPM.PerformanceMetricId = @KPI AND CKR.PerformanceMetricId = @KPI"
     by      "CKR.PerformanceMetricId = CPM.PerformanceMetricId"
   (drop EngagementChannel/PM: LEFT 1:1 joins without filters, they cannot change the row set)
   Sort: CPM.PerformanceMetricId, Calculator.Id, CapabilityCalculator.Id, CalculatorKPIReconciliation.Id
   Max Records: 5000 (guard; see 8)
2. For Each row, grouped by CPM.PerformanceMetricId (rows are sorted by KPI):
     keep at most the first 50 rows of the KPI   (popup Max Records = 50)
3. For each KPI group G (≥1 row) and each L in [Conservative, Likely, Optimistic] (Entities.BenefitLevel.*):
     first = G[0]
     Init(r) = If(r.isCalculated, RecExpression<L>, BAM.Value)        -- level-specific columns chosen by L
     Res(r)  = ResultExpression<L>
     Imp     = If(first.ImpactDirectionId = Entities.PerformanceMetricImpactionDirection.Increase,
                  Σ(Res - Init), Σ(Init - Res))
     Initial = Init(first)
     Result  = If(Increase(first), Initial + Imp, Initial - Imp)
     append { BenefitAnalysisId, PerformanceMetricId = G.key, BenefitLevelId = L, InitialValue = Initial, ResultValue = Result }
4. KPIs with no detail row: no output (spec R1 negative; the popup would show 0 / 0 for such a listed KPI).
```
Parity caveats (all pre-existing behaviour, reproduced on purpose, BR11):
- **Row order / "first row" (KR-06):** the popup has no sort; the server sorts by Calculator.Id. Values only differ if rows of the same KPI disagree on Initial or direction (BR3 says they do not). QA query Q-DQ1 (§13 hooks) checks this on Dev data.
- **Duplicated rows (new KR-16):** the INNER join to `CapabilityCalculator`/`Capability` repeats a calculator once per capability, so its improvement is summed N times; duplicated `CalculatorKPIReconciliation` rows (KR-08) are summed too. Reproduced for parity; question for the PO (Q18 proposed).
- **Max 50 rows per KPI:** reproduced as "first 50 in server order"; when hit, the selection can differ from the popup (undefined order). Logged as a warning (`LogMessage`, module log) so it is visible.
- Null decimals are 0 in OutSystems (both sides).

### 4.4 `BenefitAnalysisKPISummary_Refresh` and wrappers
| Action | Module / visibility | Inputs → outputs | Responsibility |
|---|---|---|---|
| `BenefitAnalysisKPISummary_Refresh` | CS, **Public** | `BenefitAnalysisId` → — | (S1b) `GetBenefitAnalysisForUpdate(BenefitAnalysisId)` (row lock, serialises concurrent runs; raises `BenefitAnalysisNotFound` TC-OTHER-02/TC-ACT-03 style if empty) → `_Calculate` → aggregate `GetKPISummariesByBenefitAnalysisId` (existing rows, one query) → for each computed row: find existing by (KPI, level) in memory (`ListIndexOf`), set Id → `_CreateOrUpdate` → (S1b, Q6) delete existing rows whose key is not in the computed set |
| `BenefitAnalysisKPISummary_CreateOrUpdate` | CS, **private** | `BenefitAnalysisKPISummary` record → `BenefitAnalysisKPISummaryId` | TC-ACT-01/04: `New BenefitAnalysisKPISummary?` → `Assign CreatedBy and CreatedOn` → `Assign UpdatedBy and UpdatedOn` → CreateOrUpdate → `Assign BenefitAnalysisKPISummary Identifier`. Validates mandatory keys |
| `BenefitAnalysisKPISummary_DeleteByAnalysis` | CS, **Public** | `BenefitAnalysisId` → — | Deletes the analysis's rows (used by the Q7 "invalidate" path; harmless: no values in) |
| `KPISummary_RefreshSafe` | CalculatorRunner_BL, private | `BenefitAnalysisId` → — | (S1b, if Q7 = recommendation) calls `_Refresh`; handler AllExceptions: Abort Transaction = **No**, Log Error = **Yes** (message prefix `KPISummary:` + BenefitAnalysisId) → `_DeleteByAnalysis` (invalidate). If the invalidate fails too, the exception propagates (whole run rolls back) |
| `RecalculateAll` (changed) | CalculatorRunner_BL | unchanged signature | New node between the outer `For Each` Target and the End node: S1a `BenefitAnalysisKPISummary_Refresh(BenefitAnalysisId)`; S1b `KPISummary_RefreshSafe(BenefitAnalysisId)`. Runs after the voice/digital branch too: it reads **all** stored reconciliation rows, exactly like the popup, so a voice-only run still yields a full, popup-consistent summary |

Writes per run: (#reconciled KPIs x 3) upserts + stale deletes; reads: 3 queries (lock, source rows, existing rows). Folder `SummaryEntitiesAPIs` (TC-OTHER-01).

### 4.5 Failure behaviour (Q7 — blocking, developer + PO decide)
| Option | Behaviour | Pros | Cons |
|---|---|---|---|
| A. Fail the run | No handler: any summary error rolls back the whole `RecalculateAll` transaction; caller gets the exception | Simplest; always consistent | A bug or bad data in the new code breaks recalculation for users and the EOP/RV pipelines (R4 regression risk); automation marks the account `AnalysisFailed_05b` |
| **B. Keep run, log, invalidate (recommended)** | `KPISummary_RefreshSafe`: handler logs (Log Error) and deletes the analysis's summary rows; `RecalculateAll` results commit; `HasError` untouched | Existing feature unaffected; failure is visible (error log); consumers never read wrong/stale values (no row = not available) | Summary missing until next successful run; S2/S3 must treat "no rows" as "not available" |
| C. Keep run, log only | Handler logs, rows left as they are | Simplest non-blocking | Partial or stale rows stay — the LLM may read wrong numbers |

Not recommended: a separate transaction (Service Action / timer) — it cannot see the uncommitted reconciliation rows of the same run.

## 5. UI Structure
No UI change in S1 (BR11). The popup and `KPIReconciliationDetailsPDF` keep their client-side math.
S4 (future): replace the data action math with a call to `BenefitAnalysisKPISummary_Calculate` (or read the stored rows), add an ownership check (KR-01), sort rows (KR-06), compute once per popup (KR-05).

## 6. Integrations
None in S1 (no Snowflake, no REST). S2/S3 read `BenefitAnalysisKPISummary` (level chosen by the pipeline) and must not copy the TC-ACT-06 SQL concatenation (KI-02).

## 7. Security
- No new screen, no new role. Existing modules define only `Anonymous`/`Registered` (checked in CalculatorRunner_BL and BenefitAnalysis_CS).
- Public write surface: `_Refresh(BenefitAnalysisId)` and `_DeleteByAnalysis(BenefitAnalysisId)` accept no values; values are derived from stored data, so a caller cannot forge KPI numbers. The value-taking `_CreateOrUpdate` is private. Server actions are not reachable from the browser or REST.
- **No role check** in these two actions: automation runs have no user session (SVC REST `Authentication = None`, KI-01), so a role check would block the pipelines. Same pattern as every other wrapper in CVP_BenefitAnalysis_CS (all public, none checks roles). Flagged **MAJOR (accepted deviation, developer to confirm)** against baseline §6; mitigated by "no values in". Not a BLOCKER because nothing sensitive is returned or forged.
- IDOR: the UI path passes the client-supplied `ClientSessionControl.BenefitAnalysisId` into `RecalculateAll` (pre-existing, same class as KR-01). S1 adds no new client entry point; it only refreshes the summary of the analysis being recalculated. Record in known issues; fix in S4/with KR-01.
- Data exposure: nothing new sent to the client. No personal data (audit user ids only).

## 8. Performance & Scalability
- Volumes (not measured — QA query Q-VOL in §13): per analysis ≤ 50 active calculators (RecalculateAll cap); rows per KPI = calculators x capabilities; summary rows = reconciled KPIs x 3 (typically tens).
- Queries added per run: 3 (lock, source rows, existing summary rows); no query inside loops (NFR1). The existing `RecalculateAll` already runs 4 aggregates per calculator and ~3 writes per step x level, so the added cost is expected far below the +10% budget (A6/Q11; measure 5 runs before/after).
- Source aggregate Max Records 5000 as a guard; if reached, log a warning (would also mean the popup truncates).
- Indexes: the unique key covers the summary reads. The source query filters `CalculatorKPIReconciliation.BenefitAnalysiId`, which has **no index** (KR-08); acceptable at current volumes; adding it belongs to the KR-08 card (different module owner).
- Lock duration: `GetBenefitAnalysisForUpdate` is taken at the very end of `RecalculateAll`, so it is held only for the refresh and the commit.

## 9. Mobile/Offline
Not applicable.

## 10. Deployment & Configuration
- Publish order: **1. CVP_BenefitAnalysis_CS** (entity, index, actions; nothing calls them yet — no behaviour change) → **2. CVP_CalculatorRunner_BL** (hook). Consumers (UseCaseValueProposition, AnalysisBenefits_BL) need no republish (`RecalculateAll` signature unchanged; new CS elements are additive).
- Site properties / roles: none. Feature toggle: none proposed (if the developer wants one, a Site Property `KPISummary_IsEnabled` in CalculatorRunner_BL, default True; not recommended for S1).
- Data migration / backfill (Q9): none in S1; rows appear on the next recalculation of each analysis. If S2 needs complete data on day one: a later admin action or chunked timer that calls `_Refresh` per analysis that has `CalculatorKPIReconciliation` rows (commit per chunk, §8 baseline). `_Refresh` needs no recalculation, so the backfill is cheap.
- **Pre-requisite Q14:** `CVP_CalculatorRunner_BL` shows **version "0", application = none, and unsaved changes** in the developer's Service Studio (seen 2026-12-04 before this session opened anything). Confirm it is published in Dev and who owns the unsaved changes before editing it (parallel-work rule).
- Deploy beyond Dev only after S1b (failure handling), never with only S1a.

## 11. Architecture decisions
| # | Decision | Options considered | Choice | ADR |
|---|---|---|---|---|
| 1 | Where the summary lives | CVP_VF_Relationships_CS (next to CalculatorKPIReconciliation) / CVP_BenefitAnalysis_CS / new module | CVP_BenefitAnalysis_CS, folder SummaryEntities | adr/01 |
| 2 | Row granularity | Row per level (BR1) / row per KPI with 3 pairs (TC-ENT-07) | Row per level | adr/01 |
| 3 | Delete rule on BenefitAnalysisId | Protect / Delete / Ignore | Delete | adr/01 |
| 4 | Shared vs duplicated calculation; owner | Duplicate in BL / shared in CalculatorRunner_BL + public value wrapper / shared in CS with Refresh(Id) | Shared in CS, popup migrated in S4 | adr/02 |
| 5 | Concurrency | Unique index only / + row lock on BenefitAnalysis | Lock + unique index | adr/02 |
| 6 | Failure behaviour (Q7) | A / B / C (§4.5) | **Open** — recommendation B | to write after decision |
| 7 | Stale rows (Q6) | Delete / keep / flag | **Open** — recommendation delete | in adr/02 once decided |

## 12. Risks & Technical Debt
| Id | Sev | Risk / debt | Mitigation |
|---|---|---|---|
| R-1 | MAJOR | KR-02: KPIs that are not the first `CalculatorPerformanceMetric` (by `ExpressionUnit`) of a calculator get no reconciliation rows → incomplete summary | Q2: S0 fix card before S2/S3 (loop over KPIs or pass the list to `CalculateResult`; it changes `CalculatorKPIReconciliation` outputs, so it needs its own R4 baseline). The summary picks the fix up with no change. Not viable: computing from definitions (re-running formulas = duplicating `CalculateResult`) |
| R-2 | MAJOR | KR-16 (new): capability join multiplies improvements; summary reproduces it (parity) and S2 would export it | Q18 to PO before S2; fix popup + summary together (shared function makes it one change) |
| R-3 | BLOCKER (pre-existing) | KR-15 Core cycle VF_Relationships_CS ↔ BenefitAnalysis_CS | Not worsened; own card (move `CalculatorKPIReconciliation` to BenefitAnalysis_CS, KR-09) |
| R-4 | MAJOR | `CVP_CalculatorRunner_BL` version 0 / no app / unsaved changes | Q14 before task 1.5 |
| R-5 | MINOR | Order-dependent baseline/direction (KR-06) | Deterministic server sort + QA query Q-DQ1 |
| R-6 | MINOR | Logic in a `_CS` (baseline: `_CS` = entities + CRUD) | ADR-02: derived data of the module's own concept; small, read-only joins to already referenced modules |
| R-7 | INFO | Max 50 truncation in RecalculateAll and in the popup (KR-19) | Logged warning |
| R-8 | MINOR | KR-17: `RecalculateAll.HasError/ErrorMessage` never set; KR-18: `CalculatorPerformanceMetric.Is_Active` ignored in RecalculateAll and popup | Known issues; out of scope |

Out of scope (explicit): popup/PDF change (S4), EOP/RV export (S2/S3), KR-01..KR-19 fixes, backfill, history, Data Evidence Level, Improvement/% storage, rule changes (Q1, Q17).

## 13. Implementation Plan
Two publishable slices (detail in `04-tasks.md`):
- **S1a — storage + calculation + hook (R1, R3, R4 parity):** CS entity/index/wrappers/`_Calculate`/`_Refresh` (upsert) → publish CS → hook in `RecalculateAll` → publish BL → QA parity.
- **S1b — idempotency, concurrency, stale rows, failure (R2, R4 failure; blocked by Q6, Q7):** lock + stale delete in `_Refresh`, `KPISummary_RefreshSafe` → publish CS then BL → QA.

**Test hooks for os-qa-tester (no SQL run by the architect):**
| Hook | What | AC |
|---|---|---|
| T-PAR | For a Dev analysis, open the popup at each of the 3 levels (change session level) and compare Initial/Result cards with the stored rows at display precision (0 dp if unit "secs", else 2) | R1, R4 popup parity |
| T-DIR | KPI with Increase (E2) and with Decrease (E1); check `Result = Initial + Σ(Res-Init)` | R1 |
| T-B0 | Baseline 0 (E3): run completes, Initial 0 | R1 |
| T-ONE | Single calculator (E4) | R1 |
| T-IDEM | Run 3x: row count per (BA, KPI, level) = 1; values unchanged; UpdatedOn advances | R2, NFR2 |
| T-CHG | Change an input → rerun → same rows, new values (E7) | R2 |
| T-STALE | Detach a calculator so a KPI loses its rows → rerun → its rows removed (if Q6 = delete) | R2 (S1b) |
| T-CONC | Two simultaneous runs (UI + `BenefitAnalysis_Session_Execute`) → ≤1 row per key, no deadlock | R2, NFR3 (S1b) |
| T-KR02 | Calculator with 2 KPIs: row only for the first by `ExpressionUnit` (E6) | R1 |
| T-AUTO | EOP run: 3 levels stored, CreatedBy/UpdatedBy null; UI run: user ids | R3, Q12 |
| T-NEG | Analysis with no reconciliation rows → no rows; run unchanged | R1 negative |
| T-REG | Baseline of `CalculatorKPIReconciliation`, `BenefitAnalysisCalculatorTransformation`, summary entities before/after | R4 |
| T-FAIL | Force a failure in `_Refresh` in Dev (e.g. temporarily invalid data) → behaviour per Q7; error log entry present | R4 failure (S1b) |
| T-PERF | 5 runs before/after on the same analysis; ≤ +10% | NFR1 |
| Q-DQ1 | SQL Sandbox: KPIs per analysis whose rows disagree on Initial or ImpactDirection (order risk) | KR-06 |
| Q-DQ2 | SQL Sandbox: calculators in >1 capability for reconciled KPIs (KR-16 impact); KPIs with >50 detail rows | KR-16, KR-19 |
| Q-VOL | SQL Sandbox: rows of `CalculatorKPIReconciliation` per analysis, distinct KPIs per analysis | §8 |

## Overlap check (2026-12-04)
`projects/*/features/*/00-feature.md`: only this feature exists. No feature `In development` touches
CVP_BenefitAnalysis_CS or CVP_CalculatorRunner_BL. **But** CVP_CalculatorRunner_BL has unsaved changes open in
Service Studio on this machine (owner unknown): confirm before editing (R-4).

## Not verified
- RV path and level (Q15): `CVP_Automation_RV_BL` could not be opened (navigator: "Open from Environment dialog did not open").
- `CVP_VF_BusinessPerformance_CS` references (possible cycle with the new FK) — task 0.2.
- Other UI callers of `RecalculateAll` besides `RecalculateAllAndClientSessionSave` (`getReferrers` cannot resolve referenced service actions).
- `CalculatorKPIReconciliationUpdateValues` internals (taken from the assessment, KR-08); OutSystems `For Each` restoring `List.Current` to row 0 (standard platform behaviour, relied on in 4.2).
- Real data (volumes, Q-DQ1/2): no SQL run.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ENT | Per-analysis derived snapshots live in `CVP_BenefitAnalysis_CS` entity folder `SummaryEntities`, named `BenefitAnalysis<Concept>`, FK spelled `BenefitAnalysisId` (correct spelling), no audit attributes, Decimal(…,8) values | BenefitAnalysisCapability, BenefitAnalysisValueDriver, BenefitAnalysisSolution | 3/3 | New (FK spelling inconsistent with TC-ENT-07 legacy `BenefitAnalysiId`, used by 4 other entities in the module) |
| OTHER | Wrapper folders `<Concept>APIs` in CVP_BenefitAnalysis_CS | SummaryEntitiesAPIs; outlier BenefitAnalysisCalculatorRecAndImpAPI (singular) | 2/3 seen | Matches TC-OTHER-01 (one outlier) |
| ACT | CVP_BenefitAnalysis_CS wrappers are Public, without role checks or audit assignment; upsert by business key = aggregate on key + assign + entity CreateOrUpdate | BenefitAnalysisCapability_CreateOrUpdate, BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate | 2/2 inspected | Inconsistency with TC-ACT-04 (audit) and baseline §6 (record, not convention) |
| ACT | Level-specific columns chosen with a Switch / nested If on the level identifier, Optimistic as the fallthrough | RecalculateAll (Switch Optimistic/Likely/Conservative), BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate, KPIReconciliationDetails (nested If, else Optimistic) | 3/3 | Matches TC-ENT-07 (adds the selection pattern) |
| OTHER | Two static entities for the same 3 levels: `CVP_BenefitAnalysis_CS.BenefitLevel` (UI/session, EOP settings) vs `CVP_VF_Transformation_CS.TransformationValueType` (calculation engine) | KPIReconciliationDetails vs RecalculateAll / CalculateResult | 2 modules | Inconsistency (new) |

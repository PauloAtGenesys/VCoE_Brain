# AHA-TBD — Persist KPI Reconciliation summary (snapshot) — Spec

Status: Draft (NOT approved; the card is not `Ready for dev`)
Version: 0.1
Approved by: — (developer) + — (PO) — — (pending)
Source card: card-draft.md (2026-12-04, written from the developer's briefing; the Aha! card does not exist yet)

> The Aha! ID is not known yet. `AHA-TBD` is a placeholder: when the ID arrives, rename the folder
> and replace `AHA-TBD` in every file (requirement IDs keep their `-R<n>` suffix).
> This is a **draft for discussion**: the DoR is not met (see `00-feature.md`) and blocking open
> questions remain (section 11). It must not be used to start development.

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-04 | First draft by os-analyst from the developer's briefing and `docs/01-kpi-reconciliation-assessment.md` | — |

## 1. Context & Goal
**Context.** The Use Case Value Proposition app (module `UseCaseValueProposition`) recently got a
"KPI Reconciliation" addon: a popup on the `Summary` screen (blocks `KPIReconciliation`,
`KPIReconciliationDetails`, `KPIReconciliationRowDetail`, and the PDF twin `KPIReconciliationDetailsPDF`).
For each KPI (`PerformanceMetric`) of a benefit analysis it shows Initial Value, Improvement,
Result Value, % Difference and a Data Evidence Level.

The per-calculator values are already stored (`CVP_VF_Relationships_CS.CalculatorKPIReconciliation`,
written by `CVP_CalculatorRunner_BL.RecalculateAll` -> `CalculateResult` ->
`CalculatorKPIReconciliationUpdateValues`). The **KPI-level summary** (baseline, combined improvement,
result) is computed **only in the browser** and is **not stored anywhere**
(`docs/01-kpi-reconciliation-assessment.md`, sections 1 and 2).

**Problem.** The EOP and RV automation pipelines feed Snowflake for an external LLM. They cannot use
the KPI-level view, because it exists only on screen.

**Goal of this feature (slice S1).** Persist, per benefit analysis x KPI x benefit level, the KPI
**Initial Value** and **Result Value**, every time `RecalculateAll` runs (UI or automation), so that
later features can export them for EOP and RV. Consuming the values in EOP/RV is **out of scope**
here (future slices S2, S3).

**How we know it worked.** After any `RecalculateAll` run, the stored Initial and Result Values of
every reconciled KPI equal the values the popup shows for the same analysis, KPI and level, and
re-running produces no duplicate rows.

## 2. Scope (in / out)
**In scope (S1)**
- Store one KPI summary row per benefit analysis x KPI x benefit level (Conservative, Likely, Optimistic).
- Values: **only** Initial Value (baseline) and Result Value, per KPI. Nothing per calculator. Improvement and % Difference are NOT stored (derivable from the two). Decided by the developer 2026-12-04 (Q4); Data Evidence Level: see Q3.
- Populate the rows at the end of every `RecalculateAll` run, from both entry points: the UI
  (Value Proposition) and the automation (`CVP_Automation_AnalysisBenefits_BL`, used by EOP and RV).
- Re-running updates the same rows (idempotent, no duplicates).
- No change to existing behaviour: existing `RecalculateAll` outputs and the popup stay identical.

**Out of scope**
- S2 — EOP consumption: new `CVP_EOP_*` output table(s), Snowflake procedure, new `EOP_Process_NN` step (future feature).
- S3 — RV consumption: same for RV (future feature; depends on whether RV results reach Snowflake, KI-16).
- S4 — Optional UI refactor so that the popup and the PDF read the stored summary instead of computing it in the browser (future, relates to KR-05, KR-06, KR-07).
- Any change to the popup UI.
- The known issues in `docs/known-issues.md` (KI-01..KI-22) and the addon findings KR-01..KR-14
  (IDOR KR-01, first-KPI-only KR-02, etc.), unless the developer decides otherwise (see Q2 for KR-02).
- Changing the reconciliation math (it is mirrored, not redefined; see BR3–BR5).
- Data Evidence Level persistence, unless Q3 decides to include it.

## 3. Roles & Permissions
| Actor | What it does in this feature | Permission rule |
|---|---|---|
| Value Proposition user (role `Registered`, as today on `Summary`) | Triggers `RecalculateAll` indirectly from the UI | No new permission; no new screen; cannot write the summary directly |
| Automation (EOP / RV pipelines via `CVP_Automation_AnalysisBenefits_BL`) | Triggers `RecalculateAll` without an end user | No new entry point; same call path as today |
| Future consumers (EOP / RV export, S2/S3; UI, S4) | Read the stored summary | Read only. Read-access scoping is designed in S2/S3/S4 |

- **No new public write API** for the summary: rows are written only as part of `RecalculateAll`.
  Any new public action that writes them must check roles server-side (baseline §6).
- Personal data (GDPR): the summary holds business KPI values per analysis, not personal data.
  Audit attributes (if the design adds `CreatedBy`/`UpdatedBy`, TC-ENT-02) hold user ids; for
  automation runs there is no end user (see Q12).

## 4. Requirements and acceptance criteria

### AHA-TBD-R1 — Store the KPI summary when the analysis is recalculated
As the CVP Core Automation pipelines (EOP and RV), I want the KPI Initial Value and Result Value of
each benefit analysis stored for every benefit level, so that a later step can export them to
Snowflake for the LLM without recomputing the browser logic.

```gherkin
Scenario: Summary rows are created for every reconciled KPI and level
  Given a benefit analysis with KPI "K1" reconciled by calculators "C1" and "C2"
  And no summary row exists for that analysis
  When RecalculateAll runs for that analysis
  Then exactly 3 summary rows exist for (analysis, K1): one per level Conservative, Likely, Optimistic
  And each row holds the Initial Value and Result Value computed with BR2-BR5 for its level

Scenario: Increase direction (data example E2)
  Given KPI "First Contact Resolution" with direction Increase, level Likely
  And C1 has Initial 70 and Result 74, C2 has Initial 70 and Result 75
  When RecalculateAll runs
  Then the Likely row for that KPI has Initial Value 70 and Result Value 79

Scenario: Decrease direction (data example E1)
  Given KPI "Average Handle Time" with direction Decrease, level Likely
  And C1 has Initial 300 and Result 280, C2 has Initial 300 and Result 270
  When RecalculateAll runs
  Then the Likely row for that KPI has Initial Value 300 and Result Value 250

Scenario: Baseline 0 does not break the run (data example E3)
  Given KPI "K0" with direction Increase, level Likely
  And C1 has Initial 0 and Result 10, C2 has Initial 0 and Result 5
  When RecalculateAll runs
  Then the run completes without error
  And the Likely row for K0 has Initial Value 0 and Result Value 15
  # % Difference is not stored (Q4 decided); only displayed by the popup

Scenario: Analysis without reconciled KPIs (negative)
  Given a benefit analysis whose calculators have no KPI reconciliation rows
  When RecalculateAll runs
  Then no summary row is created for that analysis
  And RecalculateAll completes exactly as it does today

Scenario: KPI not reconciled because of KR-02 (edge, documents current behaviour)
  Given calculator "C1" is linked to KPIs "K1" (first) and "K2" (second)
  And only K1 receives CalculatorKPIReconciliation rows today (KR-02)
  When RecalculateAll runs
  Then a summary row exists for K1 and none for K2
  # Expected result changes if KR-02 is fixed first (Q2)
```
Business rules: BR1, BR2, BR3, BR4, BR5, BR8

### AHA-TBD-R2 — Re-running the recalculation updates the summary (idempotent)
As the CVP Core Automation pipelines, I want a new recalculation to update the stored summary of that
analysis, so that consumers always read the latest values and never see duplicates.

```gherkin
Scenario: Re-run with changed inputs updates the rows
  Given summary rows exist for (analysis A, K1) at all 3 levels
  And the Result of calculator C2 for K1 changes
  When RecalculateAll runs again for A
  Then there are still exactly 3 summary rows for (A, K1)
  And their Result Values reflect the new calculator values

Scenario: Re-run with unchanged inputs (boundary)
  Given summary rows exist for analysis A
  When RecalculateAll runs again with no input change
  Then the number of summary rows for A is unchanged
  And the Initial and Result Values are unchanged

Scenario: Two runs for the same analysis at the same time (concurrency)
  Given RecalculateAll is triggered twice for analysis A at the same time (e.g. UI and automation)
  When both runs finish
  Then there is at most 1 summary row per (A, KPI, level)

Scenario: Other analyses are not touched (negative)
  Given summary rows exist for analyses A and B
  When RecalculateAll runs for A
  Then the summary rows of B are unchanged

Scenario: KPI no longer reconciled in the analysis (edge, pending Q6)
  Given a summary row exists for (A, K3)
  And after a change K3 has no reconciliation rows in A any more
  When RecalculateAll runs for A
  Then the row for (A, K3) is <removed | kept as is | flagged>   # decided by Q6
```
Business rules: BR1, BR6, BR7

### AHA-TBD-R3 — UI and automated runs both populate the summary
As the business, I want the summary to be filled whatever started the recalculation, so that the data
the LLM later receives does not depend on whether someone opened the app.

```gherkin
Scenario: Run started from the Value Proposition UI
  Given a Registered user recalculates analysis A in the Value Proposition app
  When RecalculateAll finishes
  Then the summary rows for A exist and match BR2-BR5

Scenario: Run started by the automation (EOP)
  Given the EOP pipeline runs the benefit analysis of an account (analysis A)
  When RecalculateAll finishes
  Then the summary rows for A exist for all 3 levels, not only Likely

Scenario: Run started by the automation (RV)
  Given the RV pipeline runs the benefit analysis of an account (analysis A)
  When RecalculateAll finishes
  Then the summary rows for A exist for all 3 levels

Scenario: No direct write from outside the recalculation (authorisation, negative)
  Given a client or REST caller that is not RecalculateAll
  When it tries to create or change a summary row through a public action or endpoint
  Then no such public write action or endpoint exists, or it rejects the call for lack of role
```
Business rules: BR1, BR9

### AHA-TBD-R4 — Existing behaviour is unchanged
As a Value Proposition user and as the pipelines, I want the recalculation and the popup to behave
exactly as before, so that adding the summary carries no regression.

```gherkin
Scenario: RecalculateAll outputs are unchanged
  Given a reference analysis with a captured baseline of RecalculateAll outputs
    (CalculatorKPIReconciliation rows, BenefitAnalysisCalculator values, analysis results)
  When RecalculateAll runs after the change
  Then all those outputs are identical to the baseline

Scenario: Popup parity
  Given analysis A, KPI K1 and level Likely selected in the session
  When the user opens the KPI Improvement popup
  Then the Initial Value and Result Value shown equal the stored Likely row for (A, K1)
  And the popup shows the same values as before the change

Scenario: Summary write fails (negative, pending Q7)
  Given the summary cannot be written (e.g. database error)
  When RecalculateAll runs
  Then the outcome follows the rule decided in Q7 (whole run rolled back, or run kept and failure logged)
  And the failure is never silent
```
Business rules: BR6, BR10

## 5. Business Rules (BR1…)
| ID | Rule | Source |
|---|---|---|
| BR1 | Granularity: one summary row per benefit analysis (`BenefitAnalysis`) x KPI (`PerformanceMetric`) x benefit level (Conservative, Likely, Optimistic). All three levels are stored on every run; the consumer chooses the level. | Developer decision 2026-12-04 |
| BR2 | Per-calculator Initial for level L = `RecExpression<L>` when the KPI link is calculated (`isCalculated`), otherwise `BenefitAnalysisMeasure.Value`. Per-calculator Result for level L = `ResultExpression<L>`. Same as the popup. | Assessment §1 |
| BR3 | KPI Initial Value (baseline) = the Initial of the first calculator row of the KPI. All calculators of a KPI share the same Initial, so the choice of row does not change the value. | Assessment §1; confirmed by the developer 2026-12-04 |
| BR4 | Improvement = sum over the KPI's calculators of (Result - Initial) when the KPI direction is Increase, otherwise sum of (Initial - Result). **[ASSUMPTION — confirm with PO, Q1]**: the additive combination is what the popup does today, not yet confirmed as the business rule. | Assessment §1, KR-06 |
| BR5 | KPI Result Value = baseline + Improvement (Increase) or baseline - Improvement (otherwise). | Assessment §1 |
| BR6 | Parity: for the same analysis, KPI and level, the stored Initial and Result Values equal what the popup shows. The calculation uses **exactly the same logic as the `KPIReconciliation` block** (BR2–BR5): same formula, same inputs, no extra rounding, no new rule (no cap, no overlap correction). Preferably one shared implementation, so UI, PDF and storage cannot drift (design decision). | Developer 2026-12-04 ("exactly the same logic as the block") |
| BR11 | This feature changes **no** calculation rule and does not alter the popup, the PDF block or the existing reconciliation entity logic. The questions about the rule itself (Q1, Q17) are parked for the PO and handled in a later change if needed. | Developer 2026-12-04 |
| BR7 | Re-running `RecalculateAll` for an analysis updates that analysis's rows; never more than one row per (analysis, KPI, level). Treatment of rows for KPIs that are no longer reconciled: **open (Q6)**. | Developer 2026-12-04 |
| BR8 | The summary is computed only after **all** calculators of the analysis have been processed (it needs every calculator of a KPI). | Developer 2026-12-04 (constraint; the HOW belongs to the design) |
| BR9 | The summary is written by every `RecalculateAll` run, whatever the caller (UI, EOP, RV). | Developer 2026-12-04 |
| BR10 | Failure behaviour of the summary write: **open (Q7)**. It must not be silent. | — |

No rule is defined yet for: % Difference and baseline 0 (Q4, Q5), Data Evidence Level (Q3),
history of previous values (Q8), unit/direction/KPI labels in the summary (Q10).

## 6. Data Impact
- **New data (WHAT, not HOW):** a KPI summary per analysis x KPI x level, holding at least Initial
  Value and Result Value, with the keys of BR1. The model (entity name, attributes, indexes, delete
  rules, audit attributes) is defined in `02-design.md` by os-architect.
- **Constraints for the design (not decisions):**
  - Developer's leaning: a new entity in `CVP_BenefitAnalysis_CS` (transactional, per-analysis data),
    not in `CVP_VF_Relationships_CS` (master data; see KR-09). To be decided in the design / ADR,
    including the check for a Core reference cycle.
  - Uniqueness on (analysis, KPI, level) to support BR7 and concurrency (KR-08 shows the existing
    entity lacks it).
  - Deleting a benefit analysis must not be blocked by the new rows (KR-11 shows the Protect issue on
    the existing entity) — rule to be set in the design; see Q13.
  - Value precision: same as `CalculatorKPIReconciliation` values, Decimal(37,8)
    **[ASSUMPTION — confirm in design]**.
  - Team conventions to follow: TC-ENT-01/02/05/07, TC-ACT-01/04 (`_CreateOrUpdate`).
- **Existing data:** `CalculatorKPIReconciliation` and the `RecalculateAll` outputs are read, not changed.
- **Volume:** rows = reconciled KPIs per analysis x 3, per analysis (upserted, not appended). Real
  volumes not measured (no SQL Sandbox query yet).
- **Backfill** of existing analyses: not in scope; rows appear on the next recalculation **[ASSUMPTION — confirm, Q9]**.
- Personal data: none expected (see section 3).

**Likely touch list (candidates for the design, not decided):**
| Module | Likely elements | Why |
|---|---|---|
| CVP_CalculatorRunner_BL | `RecalculateAll`, maybe `CalculateResult` | Hook at the end of the run (BR8) |
| CVP_VF_Relationships_CS | `CalculatorKPIReconciliation` (read) | Source of per-calculator values |
| CVP_BenefitAnalysis_CS | New summary entity + `_CreateOrUpdate` wrapper (leaning) | Storage |
| CVP_Automation_AnalysisBenefits_BL | Callers of `RecalculateAll` (refresh references, verify) | Automated runs (R3) |
| UseCaseValueProposition | Callers of `RecalculateAll` (refresh references, verify); popup unchanged | UI runs (R3), parity (R4) |

Overlap check (2026-12-04): no other feature folder exists under `projects/*/features/`, so no feature
`In development` touches these modules.

## 7. Integrations
- None in S1: no Snowflake write, no REST change.
- S2/S3 will push the summary to Snowflake (pattern TC-ACT-06, which carries the KI-02 SQL concatenation
  conflict) and add an `EOP_Process_NN` / `RV_Process_NN` step (TC-ACT-05).
- Dependency: the automation calls `RecalculateAll` through `CVP_Automation_AnalysisBenefits_BL`
  (Service Actions); the transaction behaviour of that call matters for Q7.

## 8. Non-functional
| ID | Requirement | Measure / test |
|---|---|---|
| NFR1 Performance | Extra writes per run are at most (reconciled KPIs x 3) upserts per analysis, with no query per calculator x KPI beyond what exists today (no N+1). `RecalculateAll` duration grows by no more than **10% [ASSUMPTION — confirm budget, Q11]** on a reference analysis. | Time 5 runs before/after on the same analysis in Dev; count DB writes |
| NFR2 Idempotency | Re-runs never duplicate rows (BR7). | R2 scenarios; count rows per key after 3 runs |
| NFR3 Concurrency | Two simultaneous runs on the same analysis leave at most 1 row per key. | R2 concurrency scenario |
| NFR4 Security | No new public write API or REST endpoint without a server-side role check (baseline §6). The new data is exposed read-only (TC-ENT-05). No new client-side computation or exposure. | Review; R3 authorisation scenario |
| NFR5 Audit / observability | Failures of the summary write are logged (never silent, BR10). Audit attributes per TC-ENT-02 are a design decision (Q12 for automation runs). | Review; R4 failure scenario |
| NFR6 Regression | `RecalculateAll` outputs and the popup are unchanged (R4). | Baseline capture before publish; regression index for the modules touched |

## 9. Slices (vertical, 1–2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| (S0, optional) | KR-02 fix | Every KPI of a calculator gets reconciliation rows | CVP_CalculatorRunner_BL | Developer/PO decision (Q2) | 1 day, separate card |
| **S1 — Persist KPI summary (this feature)** | R1, R2, R3, R4; BR1-BR10; NFR1-NFR6 | After any `RecalculateAll` (UI or automation), summary rows per analysis x KPI x 3 levels exist, match the popup, and are updated on re-run | CVP_BenefitAnalysis_CS (storage), CVP_CalculatorRunner_BL (hook), read from CVP_VF_Relationships_CS; reference refresh in callers | Q1, Q6, Q7 answered; addon published in Dev (Q14) | ~2 days. If the design exceeds 2 days, split into S1a "storage + compute for one analysis" and S1b "idempotency/concurrency + automation run verification" |
| S2 — EOP consumption (future feature) | to be specified | KPI summary (level chosen by EOP, Likely today) in a `CVP_EOP_*` output table, pushed to Snowflake by a new `EOP_Process_NN` step | CVP_Automation_EOP_CS / _BL, CVP_Automation_SVC | S1; LLM team's data contract (Q10) | 1–2 days |
| S3 — RV consumption (future feature) | to be specified | Same for RV (`CVP_REALIZED_VALUE_*`, `RV_Process_NN`) | CVP_Automation_RV_CS / _BL, CVP_Automation_SVC | S1; KI-16 (do RV results reach Snowflake?); RV level (Q15) | 1–2 days |
| S4 — UI reads stored summary (optional, future) | to be specified | Popup and PDF read the stored summary instead of computing in the browser | UseCaseValueProposition, CVP_BenefitAnalysis_CS | S1; addresses KR-05/06/07; KR-01 (IDOR) must be handled in that slice | 1–2 days |

Order: S1 first (foundation). S2 and S3 touch different modules and can run in parallel after S1.
S4 is independent of S2/S3.

## 10. Assumptions
| ID | Assumption | To confirm with |
|---|---|---|
| A1 | The additive sum of per-calculator improvements (BR4) is the business rule. | PO (Q1) |
| A2 | Only the latest values are kept (no history per run). | PO (Q8) |
| A3 | No backfill: existing analyses get rows on their next recalculation. | PO / developer (Q9) |
| A4 | `RecalculateAll` is the only path that changes the per-calculator reconciliation values, so the summary cannot go stale between runs. | Developer / architect |
| A5 | Value precision Decimal(37,8), like `CalculatorKPIReconciliation`. | Architect |
| A6 | Performance budget: at most +10% run time. | PO / developer (Q11) |
| A7 | RV calls `RecalculateAll` through the same `CVP_Automation_AnalysisBenefits_BL` path as EOP (not verified). | Developer (Q15) |
| A8 | The summary is computed at the end of `RecalculateAll`, after all calculators (constraint BR8; the exact placement is the architect's decision). | Architect |

## 11. Open questions
Blocking questions stop the spec from being approved. They are listed first.

| ID | Question | Why it matters | Owner | Blocking? | Status |
|---|---|---|---|---|---|
| Q1 | Is the Improvement of a KPI the **sum** of the per-calculator improvements (BR4)? If not, what is the rule (e.g. compounding, max)? | The stored value is what the LLM will later read; a wrong rule spreads wrong numbers to Snowflake and needs a data fix | PO | **No for S1** (developer decision 2026-12-04: parity with the popup, BR6/BR11); **clarify before S2/S3** (export to the LLM) | Open |
| Q2 | Fix KR-02 (only the first KPI per calculator gets reconciliation rows) before or with S1, or accept incomplete data for now? | Without the fix, KPIs that are not the first of a calculator have no summary: the data is incomplete by design | Developer + PO | **Yes** (scope decision) | Developer decided 2026-12-04: keep parity in S1, fix KR-02 in a separate S0 card before S2/S3 (PO to confirm) |
| Q6 | When a KPI is no longer reconciled in an analysis, should its old summary rows be removed, kept or flagged? | Stale rows would be exported as if current; decides R2's last scenario | PO (rule) + developer | **Yes** | Developer decided 2026-12-04: delete the rows of KPIs no longer reconciled (PO to confirm) |
| Q7 | If the summary write fails, must the whole `RecalculateAll` fail (rollback), or keep the results and log the failure? | Trades data consistency against availability of the existing feature; changes R4's failure AC | Developer + PO | **Yes** | Developer decided 2026-12-04: keep the recalculation, log the error, delete that analysis's summary rows (PO to confirm) |
| Q3 | Must the Data Evidence Level (0–100) also be stored? Only when `DataAndImpactLevelId` is DataEvidenceOnly or BothLevels? | Adding it later means a model change; it is per analysis, not per KPI, so it may belong elsewhere | PO | No | Open |
| Q4 | ~~Store Improvement and % Difference as well, or only Initial and Result (consumers derive the rest)?~~ **DECIDED 2026-12-04 (developer): only Initial and Result per KPI; consumers derive the rest. The automation logic mirrors the popup: which KPIs exist for an analysis and their Initial and Result.** LLM team to be informed. | Fixes the data contract for S2/S3; derived values can drift if formulas change | PO + LLM team | No | Open |
| Q5 | ~~Baseline 0: how should % Difference be represented (empty, 0, not applicable)?~~ **Not applicable to storage** (% is not stored, Q4); only affects the popup display (KR-13). | Division by zero in the popup | PO | No | Closed (n/a) |
| Q8 | Keep only the latest values, or a history per run? | History changes volume, keys and what "idempotent" means | PO | No | Open |
| Q9 | Backfill existing analyses, or fill on the next recalculation only? | Determines whether the first export after S2 is complete | PO + developer | No | Open |
| Q10 | Does the LLM team need KPI name, unit, direction or channel next to the values? | Drives whether S1 stores them or S2 joins them at export time | PO / LLM team | No (for S1) | Open |
| Q11 | What is the acceptable extra run time of `RecalculateAll` (proposed: at most +10%)? | Makes NFR1 testable; automation runs many analyses per batch | PO + developer | No | Open |
| Q12 | Automation runs have no end user: what should audit attributes hold (null, a technical user)? | TC-ENT-02 expects mandatory audit fields; affects the design | Developer / architect | No | Open |
| Q13 | When a benefit analysis or exercise session is deleted, should its summary rows be deleted too? Do the pipelines ever delete them? | A Protect rule would block deletions (KR-11) | Developer / architect | No | Open |
| Q14 | Is the KPI Reconciliation addon (UseCaseValueProposition, CVP_CalculatorRunner_BL, CVP_VF_Relationships_CS) published in Dev? (`listOpenModules` showed version "0".) | S1 builds on it; parity tests need it in Dev | Developer | No (dependency) | Developer 2026-12-04: latest version of CVP_CalculatorRunner_BL published; to re-verify in Dev (task 0.x) |
| Q15 | Does RV call `RecalculateAll` through the same path as EOP, and with which level? (EOP hardcodes Likely in `EOP_BenefitAnalysis_Run`.) | R3's RV scenario and S3 depend on it | Developer | No | Open |
| Q17 | **Double counting between calculators.** The popup sums the improvement of every calculator of a KPI, each measured alone against the same baseline (BR4). If two calculators act on the same underlying effect (e.g. both reduce handled calls through AI), the same gain is counted twice. There is also no cap: the summed improvement can exceed the baseline and give a Result below 0 (e.g. baseline 600 s, improvements 250+250+250 = 750 s, Result -150 s). Is additive correct? Should overlaps be corrected, the sum capped (at 0 or at the baseline), or effects compounded? | The stored Result is what the LLM reads; an overcounted or negative value spreads to Snowflake. Changing the rule later means changing the popup, the PDF and the stored data together | PO | **No for S1** (parity, BR6/BR11); **clarify before S2/S3** | Open (parked for the PO) |
| Q18 | **Capability join duplicates improvements (KR-16).** The popup joins each calculator to `CapabilityCalculator` with an INNER join, so a calculator linked to N capabilities has its improvement counted N times. S1 reproduces it for parity (BR6/BR11). Is that intended, or must each calculator count once? | The stored Result is what the LLM reads; an inflated improvement spreads to Snowflake. A fix must change the popup, the PDF and the shared summary together | PO | **No for S1** (parity); **clarify before S2/S3** | Open (parked for the PO, with Q17) |
| Q16 | Who is the PO for this feature, and which Dev analysis can be used as test data (a KPI with 2 calculators, Increase and Decrease, baseline 0)? | Spec approval needs the PO; tests need known data | Developer / analyst | No | Open |

## Test-relevant data examples
Level Likely unless stated. Values are illustrative and must be reproduced on a real Dev analysis (Q16).

| Ex | KPI (direction) | Calculator rows (Initial -> Result) | Improvement (BR4) | Stored Initial | Stored Result | % (for reference) |
|---|---|---|---|---|---|---|
| E1 | Average Handle Time, secs (Decrease) | C1 300 -> 280; C2 300 -> 270 | (300-280)+(300-270) = 50 | 300 | 300 - 50 = 250 | 50/300 = 16.67% |
| E2 | First Contact Resolution, % (Increase) | C1 70 -> 74; C2 70 -> 75 | (74-70)+(75-70) = 9 | 70 | 70 + 9 = 79 | 9/70 = 12.86% |
| E3 | K0 (Increase), baseline 0 | C1 0 -> 10; C2 0 -> 5 | 15 | 0 | 15 | undefined (Q5) |
| E4 | K1 (Increase), single calculator | C1 50 -> 60 | 10 | 50 | 60 | 20% |
| E5 | E2 at the 3 levels | Conservative / Likely / Optimistic Result expressions differ | per level | 70 (if Initial is level-independent for non-calculated measures) | per level | per level |
| E6 | Calculator with 2 KPIs (KR-02) | C1 -> K1 (first), K2 (second) | — | row for K1 only | — | — |
| E7 | Re-run of E2 after C2 Result 75 -> 77 | C1 70 -> 74; C2 70 -> 77 | 11 | 70 | 81 (same row updated) | 15.71% |

Note on E1/E2 with a "worsening" calculator (e.g. Decrease KPI where C2 goes 300 -> 310): the
improvement contribution is negative (-10) and is summed as is. Whether that is right is part of Q1.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| — | none new (no model inspected for this draft; relies on TC-ENT-07, TC-ACT-01, TC-ACT-05 already recorded) | — | — | — |

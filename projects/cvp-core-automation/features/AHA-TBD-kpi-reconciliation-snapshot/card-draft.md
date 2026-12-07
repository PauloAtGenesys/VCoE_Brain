# AHA-TBD — Card draft (to paste into the empty Aha! card)

Written by os-analyst on 2026-12-04 from the developer's briefing. The Aha! card exists only as an
empty card created to get an ID. When the ID arrives, replace `AHA-TBD` everywhere (folder name too).
Anything inferred is marked `[ASSUMPTION — confirm]`.

## Readiness report (Definition of Ready)
| Section | Status | Comment |
|---|---|---|
| Card ID / status | ❌ | No Aha! ID; status Draft. Nothing can be traced or approved without the ID. |
| 1. Context | ✅ | Clear: KPI summary exists only in the browser; pipelines cannot use it. |
| 2. Goal & business value | ⚠️ | Goal is clear; the business value is indirect (it enables S2/S3). No PO named to confirm the value. |
| 3. Users & roles | ✅ | System actors (UI run, EOP, RV); no new user permission; no new public write. |
| 4. Scope | ✅ | In/out explicit; S2-S4 listed as future slices. |
| 5. Requirements | ⚠️ | R1-R4 with Gherkin and negative cases, but two ACs depend on open questions (Q6 stale rows, Q7 failure). |
| 6. Business rules | ❌ | BR4 (additive improvement) not confirmed by the PO; BR7 and BR10 open. A wrong rule here is stored and later sent to the LLM. |
| 7. Data & integrations | ⚠️ | Granularity decided (analysis x KPI x 3 levels); volumes not measured; storage location is a design decision. |
| 8. UI / UX | ✅ | N/A — no UI change in S1. |
| 9. Non-functional | ⚠️ | Performance budget (+10%) is an assumption; concurrency and security stated. |
| 10. Open questions | ❌ | 4 blocking questions (Q1, Q2, Q6, Q7); several without an answered owner. |
| Slicing | ✅ | S1 fits ~2 days; S2-S4 are separate future features. |
| PO agreement | ❌ | PO not named; nothing agreed yet. |

## Questions for the PO / business (blocking first)
**Calculation rules (blocking)**
- Q1 — Is a KPI's Improvement the sum of the per-calculator improvements? If not, what is the rule? — *Why:* the stored value will feed the LLM; a wrong rule means wrong numbers in Snowflake and a data fix later. — Owner: PO. *Not blocking the first slice (it stores exactly what the popup shows); to clarify before the EOP/RV slices.*
- Q17 — Double counting: when several calculators act on the same underlying effect, the sum counts the same gain more than once, and nothing caps it (the Result can go below 0: baseline 600 s with improvements of 250+250+250 s gives -150 s). Is additive correct? Should overlaps be corrected, the sum capped, or the effects compounded? — *Why:* the stored Result feeds the LLM; changing the rule later means changing the popup, the PDF and the stored data together. — Owner: PO. *Parked; not blocking the first slice.*
- Q6 — When a KPI stops being reconciled in an analysis, remove, keep or flag its old rows? — *Why:* stale rows would be exported as if they were current. — Owner: PO (+ developer).

**Scope and behaviour (blocking)**
- Q2 — Fix KR-02 (only the first KPI per calculator gets data) before/with this feature, or accept incomplete data? — *Why:* without it, some KPIs never get a summary. — Owner: developer + PO.
- Q7 — If saving the summary fails, should the whole recalculation fail, or keep results and log? — *Why:* consistency of stored data vs. availability of the existing recalculation. — Owner: developer + PO.

**Data contract (non-blocking for S1)**
- Q3 — Store the Data Evidence Level too? Only when the analysis shows it? — *Why:* adding it later is a model change. — Owner: PO.
- ~~Q4 — Store Improvement and % Difference, or only Initial and Result?~~ **Decided 2026-12-04 (developer): only Initial and Result per KPI; Improvement and % are derivable.** Inform the LLM team.
- ~~Q5 — Baseline 0: how to represent % Difference?~~ Not applicable to storage (% is not stored).
- Q8 — Latest values only, or history per run? — *Why:* changes volume and keys. — Owner: PO.
- Q9 — Backfill existing analyses, or fill on next recalculation? — *Why:* completeness of the first export. — Owner: PO + developer.
- Q10 — Does the LLM team need KPI name, unit, direction or channel? — *Why:* shapes S2. — Owner: PO / LLM team.
- Q11 — Acceptable extra run time of the recalculation (proposed +10%)? — *Why:* makes the performance criterion testable. — Owner: PO + developer.

**Technical (developer, non-blocking)**
- Q12 audit fields for automation runs; Q13 delete behaviour when an analysis is deleted; Q14 is the addon published in Dev; Q15 RV path and level; Q16 PO name and Dev test data. Details in `01-spec.md` section 11.

## Card (paste into Aha!)
```
FEATURE: AHA-TBD — Persist KPI Reconciliation summary per analysis
PROJECT: CVP Core Automation
STATUS: Draft

1. CONTEXT
The Use Case Value Proposition app has a new "KPI Reconciliation" popup on the Summary screen.
Per KPI it shows Initial Value, Improvement, Result Value, % Difference and a Data Evidence Level.
The per-calculator values are stored, but the KPI-level summary is computed only in the browser
and is not stored. The EOP and RV automation pipelines, which feed Snowflake for the external LLM,
therefore cannot use it.

2. GOAL & BUSINESS VALUE
Store the KPI Initial Value and Result Value of every benefit analysis, for the three benefit
levels, each time the analysis is recalculated (from the app or from the automation). This is the
first step so that a later feature can give the LLM the KPI view that users see in the app.
We know it worked when, after any recalculation, the stored values equal what the popup shows for
the same analysis, KPI and level, and re-running creates no duplicates.

3. USERS & ROLES
- Value Proposition user (Registered): recalculates an analysis as today. No new permission; cannot
  write the summary directly.
- Automation (EOP and RV pipelines): recalculates analyses as today. No new entry point.
- Future consumers (EOP/RV export, app UI): read only.
No new public write action or endpoint without a server-side role check.

4. SCOPE
In scope:
- One summary row per benefit analysis x KPI x benefit level (Conservative, Likely, Optimistic).
- Values: only Initial Value and Result Value per KPI (no per-calculator data; Improvement and % are derivable).
- Filled at the end of every recalculation (RecalculateAll), from the app and from the automation.
- Re-running updates the same rows (no duplicates).
- Existing recalculation results and the popup stay identical.
Out of scope:
- EOP export of the summary (new EOP output table, Snowflake, new process step): future feature.
- RV export of the summary: future feature.
- Changing the popup to read the stored summary: optional future feature.
- Changing the reconciliation formula.
- Known issues KI-01..KI-22 and KR-01..KR-14, unless decided otherwise (see Q2 for KR-02).

5. REQUIREMENTS
AHA-TBD-R1 — Store the KPI summary when the analysis is recalculated
  As the EOP/RV pipelines, I want the KPI Initial and Result Values stored per analysis and level,
  so that a later step can export them without recomputing the browser logic.
  Acceptance criteria:
  - Given KPI K1 reconciled by calculators C1 and C2, when the analysis is recalculated, then
    exactly 3 summary rows exist for (analysis, K1), one per level.
  - Given KPI "Average Handle Time" (Decrease), level Likely, C1 300 -> 280 and C2 300 -> 270,
    when recalculated, then the Likely row has Initial 300 and Result 250.
  - Given KPI "First Contact Resolution" (Increase), level Likely, C1 70 -> 74 and C2 70 -> 75,
    when recalculated, then the Likely row has Initial 70 and Result 79.
  - Given a KPI with baseline 0 (C1 0 -> 10, C2 0 -> 5, Increase), when recalculated, then the run
    completes without error and the row has Initial 0 and Result 15.
  - Given an analysis with no reconciled KPI, when recalculated, then no summary row is created and
    the recalculation behaves as today.
AHA-TBD-R2 — Re-running updates the summary (no duplicates)
  As the pipelines, I want a new recalculation to update the stored summary, so that consumers read
  the latest values only.
  Acceptance criteria:
  - Given rows exist for (A, K1), when a calculator value changes and A is recalculated, then there
    are still 3 rows for (A, K1) with the new values.
  - Given two recalculations of A run at the same time, when both finish, then there is at most
    1 row per (A, KPI, level).
  - Given rows exist for analyses A and B, when A is recalculated, then B's rows are unchanged.
  - Given K3 is no longer reconciled in A, when A is recalculated, then K3's old rows are
    <removed | kept | flagged> (Q6).
AHA-TBD-R3 — App and automation runs both fill the summary
  As the business, I want the summary filled whatever started the recalculation, so that the LLM
  data does not depend on someone opening the app.
  Acceptance criteria:
  - Given a user recalculates A in the app, when it finishes, then A's summary rows exist.
  - Given the EOP (or RV) pipeline recalculates A, when it finishes, then A's rows exist for all
    3 levels, not only Likely.
  - Given a caller other than the recalculation, when it tries to write summary rows, then there is
    no public way to do it, or it is rejected for lack of role.
AHA-TBD-R4 — Existing behaviour unchanged
  As a user and as the pipelines, I want the recalculation and the popup to behave as before, so
  that the change carries no regression.
  Acceptance criteria:
  - Given a reference analysis with captured outputs, when recalculated after the change, then all
    existing outputs are identical.
  - Given analysis A, KPI K1, level Likely, when the popup is opened, then it shows the same
    Initial and Result Values as before and as the stored Likely row.
  - Given saving the summary fails, when the analysis is recalculated, then the outcome follows Q7
    and the failure is logged, never silent.

6. BUSINESS RULES
BR1 — One row per benefit analysis x KPI x benefit level; all 3 levels stored on every run; the
      consumer picks the level (EOP uses Likely today).
BR2 — Per-calculator Initial = reconciliation expression of the level when the KPI is calculated,
      otherwise the measure value; per-calculator Result = result expression of the level (as the popup).
BR3 — KPI Initial Value = Initial of the first calculator row (all calculators of a KPI share it).
BR4 — Improvement = sum of (Result - Initial) per calculator for Increase KPIs, otherwise sum of
      (Initial - Result). [ASSUMPTION — confirm, Q1]
BR5 — KPI Result Value = Initial + Improvement (Increase) or Initial - Improvement (otherwise).
BR6 — Stored values equal the popup values for the same analysis, KPI and level.
BR7 — Re-running updates that analysis's rows; never more than 1 row per key. Stale KPIs: Q6.
BR8 — The summary is computed only after all calculators of the analysis are processed.
BR9 — Every recalculation fills the summary, whatever the caller (app, EOP, RV).
BR10 — Failure of the summary write: Q7; never silent.

7. DATA & INTEGRATIONS
- New: KPI summary per analysis x KPI x level (Initial Value, Result Value). Storage location and
  model are decided in the design (leaning: CVP_BenefitAnalysis_CS).
- Read: per-calculator KPI reconciliation values (already stored).
- Volume: reconciled KPIs x 3 rows per analysis, updated in place. Not measured yet.
- No Snowflake or REST change in this feature.
- No personal data expected.

8. UI / UX
N/A — no UI change. The KPI Reconciliation popup must keep showing the same values.

9. NON-FUNCTIONAL
- Performance: recalculation time grows by at most 10% on a reference analysis
  [ASSUMPTION — confirm, Q11]; no extra query per calculator x KPI.
- Idempotency and concurrency: never more than 1 row per (analysis, KPI, level).
- Security: no new public write action/endpoint without a server-side role check; data read only.
- Audit: failures logged; audit fields for automation runs to be defined (Q12).

10. OPEN QUESTIONS
Q1 — Is KPI Improvement the sum of per-calculator improvements? — Owner: PO — Status: Open (parked; clarify before the EOP/RV slices)
Q17 — Double counting between calculators and no cap on the summed improvement (Result can be < 0)? — Owner: PO — Status: Open (parked; clarify before the EOP/RV slices)
Q18 — A calculator linked to N capabilities has its improvement counted N times (KR-16). Intended? — Owner: PO — Status: Open (parked; clarify before the EOP/RV slices)
Q2 — Fix KR-02 (only first KPI per calculator gets data) before/with this feature? — Owner: Developer + PO — Status: Developer decided (separate card before S2/S3), PO to confirm
Q6 — Rows of KPIs no longer reconciled: remove, keep or flag? — Owner: PO — Status: Developer decided (remove), PO to confirm
Q7 — If saving the summary fails: fail the recalculation or keep and log? — Owner: Developer + PO — Status: Developer decided (keep and log, remove that analysis's rows), PO to confirm
Q3 — Store the Data Evidence Level too? — Owner: PO — Status: Open
Q4 — Store Improvement and % Difference too? — Decided: no, only Initial and Result — Status: Closed
Q5 — Baseline 0: how to represent % Difference? — Not applicable to storage — Status: Closed
Q8 — Latest values only, or history? — Owner: PO — Status: Open
Q9 — Backfill existing analyses? — Owner: PO + Developer — Status: Open
Q10 — Does the LLM need KPI name, unit, direction, channel? — Owner: PO / LLM team — Status: Open
Q11 — Acceptable extra recalculation time (proposed +10%)? — Owner: PO + Developer — Status: Open
Q12 — Audit fields for automation runs (no user)? — Owner: Developer — Status: Open
Q13 — Delete summary rows when an analysis is deleted? — Owner: Developer — Status: Open
Q14 — Is the KPI Reconciliation addon published in Dev? — Owner: Developer — Status: Open
Q15 — Does RV use the same recalculation path, and which level? — Owner: Developer — Status: Open
Q16 — Who is the PO; which Dev analysis is the test data? — Owner: Developer / Analyst — Status: Open

11. ATTACHMENTS / LINKS
- Assessment of the addon: projects/cvp-core-automation/docs/01-kpi-reconciliation-assessment.md
- Known issues: projects/cvp-core-automation/docs/known-issues.md (KR-02, KR-06, KR-08, KR-09, KR-11)
- Draft spec: projects/cvp-core-automation/features/AHA-TBD-kpi-reconciliation-snapshot/01-spec.md
```

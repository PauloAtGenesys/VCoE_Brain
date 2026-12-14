# SBX-002 — CalculatorExport: count only analyses created by users — Technical Design

Status: Approved
Version: 0.1
Author: os-architect
Date: 2026-12-14
Approved by: Paulo Resende (developer) — 2026-12-14 (in conversation); visible effect accepted (table -45% Times Used, Excel -24% in Dev); synthetic data only for mixed / NULL-status cases
Based on: 01-spec.md v0.2 (Approved)
Path: Lite (one module, one slice, no data model change, no UI change)
Real model read: `CalculatorExport` published v25 and `CVP_ValueProposition_CS` published v154 (read-only copies, `oml describe/query`). The real model wins over the KB (differences in section 1.5).

## Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| CalculatorExport | End-User (Reactive Web) | **References**: add `CVP_ValueProposition_CS` elements `ExerciseSession` (entity, full) and `ExerciseStatus` (static entity); the producer is already referenced, only these two elements are new | Needed by the new SQL (`{ExerciseSession}.[SessionStatus]`) and by the two status records |
| CalculatorExport | End-User (Reactive Web) | Advanced SQL `GetCalculatorUsageList` (inside screen data action `GetCalculatorUsage`): **changed** statement; **2 new SQL inputs** `LeadGeneratedStatusId`, `AutomatedStatusId` (type `ExerciseStatus Identifier`) set to `ExerciseStatus.LeadGenerated` / `ExerciseStatus.Automated` in the SQL node | Table: Times Used ignores automation-only analyses |
| CalculatorExport | End-User (Reactive Web) | Advanced SQL `SQL1` (inside server action `GetCalculatorData`): **changed** statement; **2 new SQL inputs** (same names, same values) | Excel: same rule |

Not touched: screen widgets and screen variables, inputs and outputs of `GetCalculatorUsage` and `GetCalculatorData`, structures, roles, site properties, entities of any producer.

## Architecture decisions in this design
| ADR | Decision | Status |
|---|---|---|
| none | No ADR: no new module, no layer change, no new Core dependency direction (CalculatorExport already references `CVP_ValueProposition_CS`). The two choices in section 1 (status as typed SQL inputs, all linked sessions) are implementation choices inside the approved spec | n/a |

## 1. Summary and key decisions
1. **One slice, two statements.** BR1 is added as one derived table `AutomationOnly` (one row per automation-only analysis) that is LEFT JOINed on the analysis id and filtered with `AutomationOnly.BenefitAnalysisId IS NULL`, in `GetCalculatorUsageList` and in `GetCalculatorData.SQL1`. The period predicates, the two switches, the `SFLinked` join, `OPTION (RECOMPILE)`, the sort whitelist and the paging are not changed (current v25 text, including the `CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE)` fix of SBX-001, is the base).
2. **Status values: typed SQL inputs, not a join and not literals.** Two new Advanced SQL inputs of type `ExerciseStatus Identifier`, set in the SQL node to the static records `ExerciseStatus.LeadGenerated` and `ExerciseStatus.Automated`. Why: (a) no magic numbers 10/11 in the text (os-standards §2 / §3, "no literals for business values"); (b) the model checks the record at compile time (a renamed or removed record is a TrueChange error, not a silent wrong number); (c) no extra join and no dependence on the `Label` text (`'Lead-generated'` is translatable text). A join `{ExerciseStatus}` on `Label` was rejected for (c); a join on `Id` would still need the ids as literals. The values are SQL parameters, so the text stays free of `Expand Inline` (no injection surface); with `OPTION (RECOMPILE)` the plan is built with the real values.
3. **Rule over all linked sessions, Salesforce-linked or not** (spec BR1/BR2): an analysis is "created by the automation" as a fact about the analysis, independent of the switches and of the Salesforce link. In the export this means the "all sessions" test also looks at non-Salesforce sessions of an analysis that has a Salesforce-linked session. Justification in section 1.4. In Dev data the alternative gives identical numbers (section 8).
4. **A new reference is needed** (section 1.5): `ExerciseSession` and `ExerciseStatus` are not usable in the module today. Added with `oml apply` through the spec key `references`, with no `removeUnusedDependencies`.

### 1.1 The exact new SQL fragment (BR1)
Derived table (identical text in both statements; only the indentation differs):

```sql
LEFT JOIN (
    -- SBX-002 (BR1): analyses created only by the automation = at least one linked session and ALL linked sessions Lead-generated or Automated.
    -- One row per analysis (GROUP BY), so the join never multiplies rows. A session with NULL status counts as a user session. No linked session: no row here.
    SELECT Link.BenefitAnalysisId
    FROM (
        SELECT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                             THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BenefitAnalysisId,
               CASE WHEN {ExerciseSession}.[SessionStatus] IN (@LeadGeneratedStatusId, @AutomatedStatusId) THEN 1 ELSE 0 END AS IsAutomation
        FROM {ExerciseData}
        INNER JOIN {ExerciseSession} ON {ExerciseSession}.[Id] = {ExerciseData}.[ExerciseSessionId]
        WHERE {ExerciseData}.[Label] = 'BenefitId'
    ) Link
    GROUP BY Link.BenefitAnalysisId
    HAVING MIN(Link.IsAutomation) = 1
) AutomationOnly ON AutomationOnly.BenefitAnalysisId = {BenefitAnalysis}.[Id]
```

Plus one predicate in the existing `WHERE`, after the Salesforce predicate (table) or after the Salesforce `OR` block (export): `AND AutomationOnly.BenefitAnalysisId IS NULL`. Plus a two-line header comment (see the full texts below).

Placement:
- `GetCalculatorUsageList`: right after `) SFLinked ON SFLinked.BenefitAnalysisId = {BenefitAnalysis}.[Id]`.
- `SQL1`: right after `INNER JOIN {ProfileSalesforce} ON ...`, before `WHERE`.

Full proposed statements (exact texts that were tested, with the `@...StatusId` inputs): `evidence/impact/stmt-GetCalculatorUsageList-new.sql` and `evidence/impact/stmt-SQL1-new.sql`. The v25 baselines are `stmt-*-v25.sql` in the same folder (read with `oml describe --sql`; they differ from the SBX-001 evidence `sql-final` only by the To-date fix).

How it satisfies BR1:
| Case | Rows in `Link` | `MIN(IsAutomation)` | In `AutomationOnly`? | Counted? |
|---|---|---|---|---|
| No linked session | none (the `INNER JOIN` on session finds nothing) | no group | no | yes |
| 1 session, Lead-generated or Automated | 1 | 1 | yes | **no** |
| 1 session, other status | 1 | 0 | no | yes |
| 1 session, status NULL | 1 (`NULL IN (...)` is not true, so the CASE gives 0) | 0 | no | yes |
| Several sessions, all 10/11 | n | 1 | yes | **no** |
| Several sessions, at least one other or NULL | n | 0 | no | yes |
| `ExerciseData` row with a `BenefitId` that is not valid JSON or has no session | NULL id / no row | group with NULL id never matches a real id | no | yes |

### 1.2 Row counts and `COUNT(DISTINCT)`
- `AutomationOnly` has at most one row per `BenefitAnalysisId` (`GROUP BY`). A LEFT JOIN to a set with a unique key cannot add rows, and the predicate `IS NULL` only removes whole analyses. So for every (calculator, analysis) pair the rows are either all kept or all removed.
- In the table SQL the base is already one row per (calculator, analysis) link plus the unique `SFLinked`. In `SQL1` the `INNER JOIN {ExerciseData}` / `{ProfileSalesforce}` can already multiply an analysis across several Salesforce-linked sessions; that was the reason for `COUNT(DISTINCT {BenefitAnalysisCalculator}.[BenefitAnalysiId])` and it keeps `TimesUsed` right, because the new join adds no rows and removes an analysis in all its duplicates together. Verified: the export statement gives the same totals as the table with the Salesforce switch (section 8).
- Inside `SQL1` the derived table uses `{ExerciseData}` in its own `FROM`; it does not correlate with the outer `{ExerciseData}` (inner scope), so it is the full set of links, not only the Salesforce-linked ones (this is what section 1.4 needs).

### 1.3 Performance
- Computed once per statement (set-based derived table, same idea as the existing `SFLinked`), not per calculator-analysis row. `ExerciseData` has 18,303 rows in Dev (2,203 with Label `BenefitId`), the session join is on the primary key. The cost of one extra scan of `ExerciseData` is small; the statement keeps `OPTION (RECOMPILE)`.
- Alternative not taken: merge `SFLinked` and `AutomationOnly` into one scan. It would touch the SBX-001 `SFLinked` text (spec: untouched) for a gain that is not needed at this volume. If `ExerciseData` grows a lot, revisit (follow-up, not a debt of this feature).
- Not indexed: `ExerciseData.Label` has no index (only `ExerciseSessionId`); not in scope (producer entity).
- Sandbox timing: no formal timing was taken. The table statements (old and new) each completed 24 period/switch combinations; the export statement in a multi-period wrapper (6 periods) did not finish for either the v25 or the new text (the wrapper re-evaluates the join per period row, so this is a test artefact, not a regression), so it was run with one period (no period). QA compares the screen load time before/after.

### 1.4 Interaction with the Salesforce-linked rule (export)
Two readings for `SQL1` (it counts only Salesforce-linked analyses):
- **A (chosen, spec BR1):** "all linked sessions" = every session in `ExerciseData` for that analysis, Salesforce or not.
- B: "all linked Salesforce sessions" = only the sessions in `ProfileSalesforce`.

A is chosen because: (1) the spec says all linked sessions and the developer decided it (Q3); (2) the table SQL has to use A as well (with the Salesforce switch off there is no Salesforce restriction at all), and BR3 requires the same logic in both statements, so the table with the switch on and the Excel must agree; B would make the Excel differ from the table with the switch on only when an analysis has both a Salesforce session and a non-Salesforce user session; (3) "created by the automation" does not depend on Salesforce. Dev data: A and B give the same numbers (sections 8, variant V3 versus V5), so there is no visible difference today.

### 1.5 References (real model)
- `CalculatorExport` already references `CVP_ValueProposition_CS` (also `CVP_Salesforce_CS`, `CVP_BenefitAnalysis_CS`, `CVP_VF_*`, `CVP_System_CS`, `GenesysGlobalWeb_TH`, `OutSystemsUI`, `Users`, `(System)`). The elements used today are `ExerciseData` and `ProfileSalesforce`; `ExerciseSession` is only present as the identifier type of `ProfileSalesforce.Id` (the module sees only its `Id`, "expose read only: no"), and `ExerciseStatus` is **not** referenced (`oml find ExerciseStatus` finds nothing). `oml studio consumers CVP_ValueProposition_CS --element ExerciseSession|ExerciseStatus` confirms CalculatorExport is not a consumer of either (DataExportTool, InsightsAutomationCheck and TokenAutomationCheck are).
- Proof that the SQL cannot be written without the reference: in the SQL Sandbox (module CalculatorExport, v25) `SELECT ... FROM {ExerciseSession}` fails with "Could not resolve entity or attribute {ExerciseSession}.[Id]".
- **Direction:** CalculatorExport (End-User) to `CVP_ValueProposition_CS` (Core): allowed, and the dependency already exists. No new module dependency, no canvas change.
- **How it is added:** `oml apply` can add references (spec key `references`; used in SBX-001 slice 3 for `GenesysGlobalWeb_TH`). Spec fragment, checked with `oml spec check <spec.json> --module <v25.oml>` (result `ok: true`, names resolve against the pulled producer `CVP_ValueProposition_CS` v154):
  ```json
  { "references": [ { "producer": "<path>\\CVP_ValueProposition_CS.oml", "elements": ["ExerciseSession", "ExerciseStatus"] } ] }
  ```
  The producer file comes from `oml studio pull CVP_ValueProposition_CS --version published --out <file>`. Do **not** use `removeUnusedDependencies` (SBX-001 slice 3 showed it also removes other unused references and elements). **Unverified:** that `apply` accepts a static entity in `elements` (the check resolves the name; the apply itself is the real proof). Fallback if apply refuses: the developer adds both elements in Service Studio, "Manage Dependencies" on `CVP_ValueProposition_CS` (two clicks), then the SQL edit is applied on that saved version. Record the outcome in `06-implementation.md`; if the fallback is needed, add the gap to `docs/oml-command-matrix.md`.
- **Order of publish:** the producer is unchanged and already published; CalculatorExport is published alone. No consumer of CalculatorExport.

### 1.6 Real model versus KB (to fix in the KB when the feature is done)
- `knowledge-base/01-data-model/CVP_ValueProposition_CS.md` line 66 lists `ExerciseStatus` as InProgress 2, InternalApproval 3, CustomerApproval 4, Completed 5, Upgraded 6 ... In the Dev database the static table is: 1 In Progress, 2 Internal Approval, 4 Completed, 5 Customer Approval, 6 Upgraded, 7 Archived, 8 Retired, 9 Abandoned, 10 Lead-generated, 11 Automated. So the ids of the first records in the KB are wrong; ids 10 and 11 (and the labels `Lead-generated`, `Automated`, record names `LeadGenerated`, `Automated`) are right. This design does not depend on the ids (typed inputs).
- The physical table of entity `ExerciseSession` is `OSUSR_25G_VALUEPROPOSITIONSESSION` (the entity was renamed after the table was created). Only relevant for read-only checks in the SQL Sandbox.
- Assumption A1 of the spec is confirmed: `ExerciseSession.SessionStatus` (type `ExerciseStatus Identifier`, optional), records `LeadGenerated` (id 10) and `Automated` (id 11).

## 2. Architecture Canvas Placement
| Module | Layer | New / existing | Responsibility |
|---|---|---|---|
| CalculatorExport | End-User (Reactive Web) | existing, changed | Usage table and export; owns the two Advanced SQL statements |
| CVP_ValueProposition_CS | Core | existing, **unchanged** | Owns `ExerciseSession`, `ExerciseStatus`, `ExerciseData`; two more of its public elements are referenced |

```mermaid
graph LR
  CE[CalculatorExport<br/>End-User] --> VP[CVP_ValueProposition_CS<br/>Core]
  CE --> BA[CVP_BenefitAnalysis_CS<br/>Core]
  CE --> SF[CVP_Salesforce_CS<br/>Core]
```
Only downward arrows; no canvas violation. `CVP_ValueProposition_CS` is not changed, so no Core cycle can appear.

## 3. Data Model
No change. Read: `ExerciseSession.SessionStatus` (ExerciseStatus Identifier, nullable), `ExerciseData.Label/Data/ExerciseSessionId`. Static entity `ExerciseStatus` used through its records.

## 4. Logic
- `GetCalculatorUsage` (screen data action) and `GetCalculatorData` (server action): inputs, outputs, flow unchanged.
- SQL node `GetCalculatorUsageList` and `SQL1`: **two new inputs each**, `LeadGeneratedStatusId` and `AutomatedStatusId`, type `ExerciseStatus Identifier`, values `ExerciseStatus.LeadGenerated` and `ExerciseStatus.Automated` (set in the SQL node parameters; neither action gets new inputs). Description of each new input: "Session status that marks an analysis created by the automation (SBX-002)".
- Statement texts: section 1.1 and the `stmt-*-new.sql` files. Header comments are kept in the statement (project habit from SBX-001).
- No new exceptions; an SQL error would behave as today.

## 5. UI Structure
No change. Table, export button, filters and texts stay as in SBX-001. Optional follow-up for the developer to decide (not in this spec): a short note on the screen saying that analyses created by the automation are not counted; the spec asks for no UI change, so it is not designed here.

## 6. Integrations
None.

## 7. Security
Unchanged: screen role `Registered`; the statements have no user-supplied text (new inputs are static-record values set in the model, no `Expand Inline`); the sort whitelist is unchanged. No new data is returned (the result is only less).

## 8. Performance, scalability and measured impact (Dev, read-only, SQL Sandbox)
Method: `tools/browser/sqlrun.js`, module CalculatorExport (ModuleId 568, Dev), the developer's own session, SELECT/WITH only. Files in `evidence/impact/`. Because the sandbox resolves references from the published v25, the tests replace `{ExerciseSession}` with its physical table `OSUSR_25G_VALUEPROPOSITIONSESSION` and the two inputs with 10 and 11; the rest of the statement text is the proposed text. The `{ExerciseSession}` text itself can be tested only after the references exist (QA, after the publish).

Baseline check: the v25 statements reproduce the SBX-001 numbers (65 calculators / 20,899 uses without switches; 54 / 2,156 with the Salesforce switch): `t-ul-old.csv`, `t2-s1-old.csv`, `i1-impact.csv` V0.

### 8.1 Data profile (`i2-profile.csv`, `t4-status-dist.csv`)
| Metric | Value |
|---|---|
| Analyses in total | 3,145 |
| Analyses with no linked session | 959 (counted, as decided) |
| Analyses with at least one linked session | 2,186 |
| Analyses linked to more than one session | 12 |
| Analyses with mixed sessions (some excluded, some not) | **0** |
| Analyses with a linked session whose status is NULL | 0 (1 session in the whole table has NULL status, not linked to an analysis) |
| Analyses where all sessions are Lead-generated or Automated | 603 |
| `ExerciseData` BenefitId rows without a session / with unparsable data | 0 / 0 |
| Sessions by status | 1: 5,949; 2: 1; 4: 1,316; 10 Lead-generated: 585; 11 Automated: 88; NULL: 1 |

### 8.2 Impact on Times Used (`i1-impact.csv`)
Scope "table, switches off, no period" (every analysis) and scope "Salesforce-linked" (= Excel, and table with the Salesforce switch on). "Uses" = sum of Times Used = distinct (calculator, analysis) pairs.
| Rule variant | Scope | Calculators listed | Sum of Times Used | Uses removed | Analyses counted | Analyses removed |
|---|---|---|---|---|---|---|
| V0 today | all | 65 | 20,899 | 0 | 2,464 | 0 |
| V1 Lead-generated only | all | 65 | 11,926 | 8,973 | 1,890 | 574 |
| V2 Automated only | all | 65 | 20,372 | 527 | 2,436 | 28 |
| **V3 both, all sessions (spec)** | all | 65 | **11,399** | **9,500 (45%)** | 1,862 | 602 |
| V4 both, any session (rejected) | all | 65 | 11,399 | 9,500 | 1,862 | 602 |
| V0 today | Salesforce | 54 | 2,156 | 0 | 264 | 0 |
| V1 Lead-generated only | Salesforce | 54 | 2,156 | 0 | 264 | 0 |
| V2 Automated only | Salesforce | 54 | 1,629 | 527 | 236 | 28 |
| **V3 both, all sessions (spec)** | Salesforce | 54 | **1,629** | **527 (24%)** | 236 | 28 |
| V5 both, all Salesforce-linked sessions only (reading B) | Salesforce | 54 | 1,629 | 527 | 236 | 28 |

Reading: today no calculator disappears in Dev (65 and 54 stay), V3 equals V4 (no mixed analyses) and V3 equals V5 (reading A and B give the same numbers). Lead-generated sessions are never Salesforce-linked in Dev, so only the 28 Automated analyses leave the Excel. The table will drop from 20,899 to 11,399 uses (the headline change the developer will see).

### 8.3 The proposed statements against v25 (`t-ul-*.csv`, `t2-s1-*.csv`, `t-synthetic.csv`)
- Table text, 6 periods x 4 switch combinations: for all 24 rows, calculators and sum agree with `i1-impact` where applicable (no period: 65 / 11,399; Active only 57 / 8,813; Salesforce 54 / 1,629; both 47 / 1,024). Periods before the automation existed give identical numbers to v25 (To 2023-12-31: 1,867 / 200; 2026-12-09 day: 6 / 6; 2024-01-01..2025-08-31: 7,381, 6,815, 1,193, 790), the other periods drop (From 2025-09-01: 11,651 to 2,151; Sep 2025: 6,509 to 1,282). Period and switches therefore still apply on top, unchanged.
- Export text, no period: v25 54 / 2,156 / checksum 323,673, new 54 / 1,629 / checksum 242,532, equal to the table with the Salesforce switch on (same checksum), so table and Excel agree (BR3).
- Synthetic edge cases (`t-synthetic.sql`: no session, NULL status, other status, Lead-generated, Automated, two sessions both excluded, mixed, a session linked by two `ExerciseData` rows): 11/11 OK.
- Not done: an independent correlated NOT EXISTS control on the real data was tried and abandoned (too slow in the sandbox); `i1-impact` (a different formulation, per-analysis counters) plays that role and agrees with the new text.
- Not provable before the publish: the real `{ExerciseSession}` / typed inputs text, TrueChange result, the screen load time.

## 9. Mobile/Offline
Not applicable.

## 10. Deployment and configuration
- Site properties, roles, data migration, feature toggles: none.
- Publish order: `CalculatorExport` only (producer unchanged).
- The numbers on the screen and in the Excel change at publish time (table about -45%, Excel about -24% in Dev): tell the users of the report in the Aha! card ("before / after").
- Prod is not read in this feature. Dev counts above will differ in Prod; the rule is data-independent.

## 11. Architecture decisions
None needing an ADR (see the table at the top).

## 12. Risks and technical debt
| # | Risk | Mitigation |
|---|---|---|
| R1 | `oml apply` may refuse the static entity in `references` | Fallback in 1.5 (Manage Dependencies in Studio); the apply result is reported in `06-implementation.md` |
| R2 | A reference to full `ExerciseSession` makes CalculatorExport a consumer of one more producer element (lifecycle coupling: a rename of `SessionStatus` breaks the SQL at publish) | Accepted: same producer, same app family, TrueChange reports it at the producer's publish; consumers list is visible with `oml studio consumers` |
| R3 | The semantic "NULL status = user" and "no session = user" could hide automation analyses without a status | Decided in the spec (Q2); Dev has 0 analyses in that situation for NULL, 959 without session |
| R4 | Two statements hold the same fragment (duplication) | Kept by BR3 and noted in the statement header comments; an Advanced SQL cannot share a fragment. No debt beyond SBX-001's existing duplication |
| R5 | Reading A vs B differs in Prod if an analysis has a Salesforce session and a non-Salesforce user session | Dev shows none; the developer decided A; QA may check Prod read-only on request |
| R6 | Screen load time with one more scan | Small data volume; QA compares before/after |

## 13. Implementation plan (summary; detail in `04-tasks.md`, not written here)
One slice, 0.5 day, matches spec slice 1:
1. Pull `CalculatorExport` (published, check `oml studio versions` still v25) and `CVP_ValueProposition_CS` (producer file).
2. Build the apply spec: `references` (ExerciseSession, ExerciseStatus), `set` of the two `statement` properties (texts from `evidence/impact/stmt-*-new.sql`) and the two new SQL inputs per node with values `ExerciseStatus.LeadGenerated` / `ExerciseStatus.Automated`; no `removeUnusedDependencies`. `oml spec check` with `--module`.
3. `oml apply` to a staged file; `oml review`, `oml check --diff` (expect saved true, no new errors or warnings).
4. Re-run the sandbox tests on the exact text if the text changed since this design; capture the screen baseline (table and Excel) before the publish.
5. `os-reviewer`; install; the developer merges and publishes; `os-qa-tester` after-checks.
6. Update the KB (`02-apps/backend-tools.md`, `01-data-model/CVP_ValueProposition_CS.md` status ids, `regression.md`).

### Test plan hints for `os-qa-tester`
- Table with no period and switches off: 65 calculators, Times Used sum 11,399 (before: 20,899). Salesforce switch on: 54 / 1,629. Active only: 57 / 8,813. Both: 47 / 1,024. Excel (no period): 54 / 1,629 and equal to the table with the Salesforce switch on, per calculator.
- Period and switches on top: reuse SBX-001 scenarios (From 2025-09-01: 56 / 2,151; Sep 2025: 29 / 1,282; To 2023-12-31 unchanged 51 / 1,867; empty period still shows the empty state and the export toast).
- Per-calculator spot check: a calculator whose uses are mostly Lead-generated drops a lot; compare 3 calculators with a direct SQL count in the SQL Sandbox (after the publish `{ExerciseSession}` resolves).
- Data needs: Dev has Lead-generated (585 sessions) and Automated (88) sessions, analyses without session (959), multi-session analyses (12, all uniform). **No mixed analysis and no analysis with NULL status exist in Dev**: those cases are covered by the synthetic SQL only; if a real end-to-end test is wanted, create two sessions for one analysis with different statuses through the app (developer decision; data change in Dev) or accept the synthetic proof.
- Negative: sort by each column and page 2 still work (whitelist untouched); anonymous access still denied.
- Edge: a calculator used only by automation analyses is not listed (not the case in Dev, 65 stays 65); synthetic or a period where this happens (to check in the empty-period behaviour).

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ENT | Entity physical table name can differ from the entity name after a rename (`ExerciseSession` is `OSUSR_25G_VALUEPROPOSITIONSESSION`); static entity `ExerciseStatus` ids do not follow the KB listing | CVP_ValueProposition_CS → ExerciseSession, ExerciseStatus | 1 entity | none new (inconsistency: KB versus model, not a convention) |
| OTHER | Advanced SQL in the Backend Tools reports takes business status values as typed SQL inputs set from static records, not as literals | CalculatorExport → GetCalculatorUsageList, SQL1 (proposed) | 0 built yet (design) | none new |

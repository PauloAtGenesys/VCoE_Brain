# SBX-002 — CalculatorExport: Times Used counts only user analyses — Implementation Log

Based on: 01-spec.md v0.2, 02-design.md v0.1 (both Approved 2026-12-14).
Status: **STAGED on v26 (second run, section below). Awaiting os-reviewer. NOT installed, NOT published.** The first run (v25) was blocked at the references step; kept below as history.
Module: CalculatorExport (Dev). Published version at pull time: **v25** (still the newest; `oml studio versions`). v25 sha256 `7d8faa881a6b8ac2a0e6bef2d49d96fc05f6b64abaa663520dbf6456fffcedf0`. Producer `CVP_ValueProposition_CS` v154, sha256 `e6ab0dbaa140e96e28d4f8628537673816a91b81e947594eb76ad9ddaced695b`.
Service Studio: a module of the developer was open; I did not open, close, start or stop Studio and did not touch any module. Studio's own MCP server not used. `oml install` and `oml publish` not run.


## Second run: staged on v26 (2026-12-14)
**Base:** the developer added `ExerciseSession` (full entity) and `ExerciseStatus` from `CVP_ValueProposition_CS` in Manage Dependencies and published **CalculatorExport v26** (no logic change). I did not do the dependency step. `oml studio versions` at run time: v26 newest, published (no newer). Re-pulled v26: sha256 `39e6ae3fc6833dc2dcc15ceaa5ccbd243d6fb17c0e7b557d83e1515ceffa8a65` (same as the file given). `oml describe` shows `ExerciseSession` with all attributes now (including `SessionStatus: ExerciseStatus Identifier`).
Studio: no module opened or closed, Studio not started or stopped, Studio MCP not used. `oml install` / `oml publish` not run.

| Step | Command | Result |
|---|---|---|
| Spec check | `oml spec check evidence/apply/apply-spec-sql-only.json --module CalculatorExport_v26.oml` | `ok: true`, 0 problems. The spec needed **no change** (no `references`) |
| Apply | `oml apply CalculatorExport_v26.oml apply-spec-sql-only.json CalculatorExport_v26_staged.oml` | `saved: true`, `newErrors 0`, `reopenNewErrors 0`, `newWarnings 0`, `problems 0`, `baselineErrors 0`; 8 edits |
| Validate | `oml validate <staged>` | 0 errors, 1 warning (v26 has the same one: `oml validate` of v26 gives 0 / 1) |
| Check | `oml check --diff v26 staged` | fixed 0, **introduced 0**, unchanged 1 (the one finding: low, `missing-description`, module CalculatorExport has no description; existed in v26, not mine) |
| Review | `oml review v26 staged --md review_v26.md` | 0 added, 0 removed, 0 recreated, 0 renamed, **2 changed**, 0 risks, 0 new findings. Changes: `GetCalculatorData` step `SQL1` (statement +1,461 chars, two inputs added, two arguments) and screen `CalculatorExport` node `GetCalculatorUsageList` (statement +1,482 chars, two inputs, two arguments). Nothing else |
| SQL diff | `oml describe <v26|staged> GetCalculatorUsageList --sql` and `SQL1 --sql`, `diff` | **0 removed lines** in both; added lines: 18 per statement = header comment lines plus the `AutomationOnly` LEFT JOIN block plus `AND AutomationOnly.BenefitAnalysisId IS NULL`. The only SQL change is the automation block |
| Inputs | `oml describe <staged>` | both nodes: `LeadGeneratedStatusId`, `AutomatedStatusId`, type `ExerciseStatus Identifier`; arguments `Entities.ExerciseStatus.LeadGenerated` / `.Automated` (review output); expand inline false (not set, default) |
Staged file: `C:\Users\presende\AppData\Local\Temp\claude\s\733376980924\scratchpad\sbx2\CalculatorExport_v26_staged.oml`, sha256 `74a9fe1fccf401b55bc9dba2c379b1a834d7e25e1913f372e018e19ce049504c`. Review markdown: `...\sbx2\review_v26.md`. Scratchpad only, not committed.
The `Description` on the two new inputs is still not shown by `oml describe` (unverified whether Studio keeps it; MINOR).

### SQL Sandbox with the REAL `{ExerciseSession}` (v26 published, ModuleId 568, SELECT/WITH only)
`{ExerciseSession}` now resolves in the sandbox. Same wrappers as before (`evidence/sql-real/gen-wrappers-real.py`, copy of `gen-wrappers.py` that keeps `{ExerciseSession}`); only the two status inputs are still the literals 10 and 11 (the sandbox cannot take a typed input; the typed input is proven by the apply). Run: table text 9 periods x 4 switches (`t-ul-new`), Excel text (`t2-s1-new`), full statement with ORDER BY and paging (`f1-default-new`, `f4-sf-active-new`). **All four CSVs are byte-identical to the physical-table runs** in `evidence/sql-final/` (table none/off 65 / 11,399; Salesforce 54 / 1,629, checksum 242,532; default sort 65 rows; Salesforce + active 47 rows). Files: `evidence/sql-real/`. Not run: the sandbox executes the pasted text, not the staged module, so the screen / data action end to end is for QA after the publish.

### Remaining
- `os-reviewer` on the staged file against spec v0.2 / design v0.1, then `oml install` (only after APPROVED), then the developer merges and publishes `CalculatorExport` only.
- Deviations from design: none. The dependency step went through Manage Dependencies, the design's own fallback (R1).

## History: first run (v25), why it was blocked (design risk R1 happened)
`oml apply` with `references` for `CVP_ValueProposition_CS` elements `ExerciseSession` and `ExerciseStatus`:
- `ExerciseStatus` (static entity): **accepted** (`created: reference CVP_ValueProposition_CS.ExerciseStatus`). Static entities work in `elements`.
- `ExerciseSession`: reported **`existing`**, so nothing is added. The module already holds an **Id-only placeholder** of it (needed as the type of `ProfileSalesforce.Id`; `oml describe` of v25 shows `ExerciseSession` with only `Id`, `expose read only: no`). oml does not refresh an existing signature ("Existing signatures are not refreshed", `oml spec "References and aliases"`).
- Tried, same result: `references` with the `module` form (copy from `DataExportTool.oml`, which has the full entity); `oml spec check` of the full spec says `ExerciseSession is an unknown entity` in both SQL nodes; `oml apply` of the full spec: `saved: false`, `newErrors: 6` (`InvalidSQL_UnknownEntity`, all `{ExerciseSession}`), nothing staged.
- Not possible within the rules: `oml references <Module>` (needs the module open in Studio, "does not add references"), `removeUnusedDependencies` (the design forbids it; the placeholder is in use anyway), `delete` of a reference element (refused: "Edits refuse elements of referenced modules"), a physical table name in the SQL (environment-specific, BLOCKER).
- Gap for `docs/oml-command-matrix.md` (not edited by me: `docs/` is a governed path, separate pull request). Proposed row: `oml apply references` cannot upgrade an Id-only reference placeholder to the full entity (reported `existing`); needed: an option to refresh or replace an existing reference element, or a command that adds the entity from the producer `.oml`.

## What the developer has to do (Service Studio, about 2 minutes, no publish)
1. Open `CalculatorExport` (published v25).
2. Menu **Edit > Manage Dependencies** (Ctrl+Q). In the left list select the producer **`CVP_ValueProposition_CS`**.
3. Tick **`ExerciseSession`** (entity; it is shown as not selected or only implicit) **and `ExerciseStatus`** (static entity). Do not change any other element. Click **Apply**.
4. Save the module (Ctrl+S). **Do not publish.** Check the module version in Studio is still based on v25 (nothing newer published by someone else).
5. Tell me "dependencies done". Then, with the Studio MCP server on, I run `oml studio pull CalculatorExport --out <file>` (copy of the open working copy, nothing merged), then `oml apply <that file> evidence/apply/apply-spec-sql-only.json <staged>`, then validate, `oml check --diff`, `oml review`, `os-reviewer`. You close the tab afterwards (or tell me to close it).
Note: after step 3 the references block must not be sent again (the sql-only spec has none).

## Commands run
| Step | Command | Result |
|---|---|---|
| Version check | `oml studio versions CalculatorExport` | newest and published: v25 |
| Pull | `oml studio pull CalculatorExport --version published --out <scratchpad>\sbx2\CalculatorExport_v25.oml` | v25, sha256 above |
| Pull producer | `oml studio pull CVP_ValueProposition_CS --version published --out <scratchpad>\sbx2\CVP_ValueProposition_CS.oml` | v154 |
| Baseline texts | `oml describe <v25> GetCalculatorUsage / GetCalculatorData --sql` compared with `evidence/impact/stmt-*-v25.sql` | identical (the design's baselines are the real v25 texts) |
| Spec check (full) | `oml spec check apply-spec-full.json --module <v25>` | `ok: false`, 2 problems: `ExerciseSession is an unknown entity` (SQL1, GetCalculatorUsageList). The check does not see the references that the same spec adds |
| Apply (full spec) | `oml apply <v25> evidence/apply/apply-spec-full.json <staged>` | `saved: false`, `newErrors: 6` (`InvalidSQL_UnknownEntity`), no file written |
| Apply (references only) | `oml apply <v25> refs-only.json refs_staged.oml` | `saved: true`, 0 errors, 0 warnings; `created: ExerciseStatus`, `existing: ExerciseSession`. Scratch file, not a deliverable |
| Apply (references, module form) | same with `module: CVP_ValueProposition_CS` and `DataExportTool.oml` | `existing: ExerciseSession`, no change |
| Apply (scratch proof of the rest of the spec) | `oml apply refs_staged.oml scratch-test-spec.json scratch_test_staged.oml` (SQL text with the `{ExerciseSession}` lines swapped for a dummy, to prove the other parts only) | `saved: true`, 0 new errors, 0 warnings; `oml export` shows both SQL nodes with params `LeadGeneratedStatusId` and `AutomatedStatusId` of type `ExerciseStatus Identifier`, values `Entities.ExerciseStatus.LeadGenerated` / `.Automated`, `expandInline: false`. Scratch file, **not** a deliverable (its SQL is not the approved text) |
| Not run | `oml validate`, `oml check --diff`, `oml review` of a final staged file, `oml install`, `oml publish`, `oml studio open/close/start/stop` | no final staged file; install/publish by instruction |
Scratch files stay in `C:\Users\presende\AppData\Local\Temp\claude\s\733376980924\scratchpad\sbx2\` (not committed). Spec files and the generator: `evidence/apply/` (`apply-spec-full.json` has my scratchpad path of the producer, `apply-spec-sql-only.json` is the one to use after the manual step, `mkspec.py` builds both from the SQL texts of the design).
The `Description` property I set on the two new SQL inputs ("Session status that marks an analysis created by the automation (SBX-002)") was accepted by apply but is **not shown** by `oml export`; unverified whether Service Studio keeps it. If not, add the description by hand (MINOR).

## SQL Sandbox tests (done BEFORE the apply; SELECT/WITH only; ModuleId 568, Dev, developer's own session)
Texts tested: the **final** `evidence/impact/stmt-GetCalculatorUsageList-new.sql` and `stmt-SQL1-new.sql` (unchanged since the design), with only these test substitutions: `{ExerciseSession}` -> physical table `OSUSR_25G_VALUEPROPOSITIONSESSION` (the sandbox resolves from published v25, which has no full reference), the two status inputs -> 10 and 11, the other `@parameters` -> columns of a VALUES table or `CAST(NULL AS DATETIME)`. Generated SQL: `evidence/sql-final/sql/`, generators `evidence/sql-final/gen-wrappers.py`, `gen-synthetic.py`; results `evidence/sql-final/*.csv|json|png`.

### Old (v25) against new, table text, 9 periods x 4 switch combinations (`t-ul-old.csv` / `t-ul-new.csv`; calculators / sum of Times Used)
| Period | Switches off | Active only | Salesforce only | Both |
|---|---|---|---|---|
| none | 65 / 20,899 -> **65 / 11,399** | 57 / 18,270 -> **57 / 8,813** | 54 / 2,156 -> **54 / 1,629** | 47 / 1,550 -> **47 / 1,024** |
| From 2025-09-01 | 56 / 11,651 -> 56 / 2,151 | 55 / 11,455 -> 55 / 1,998 | 29 / 763 -> 29 / 236 | 28 / 760 -> 28 / 234 |
| Sep 2025 | 29 / 6,509 -> 29 / 1,282 | 25 / 6,499 -> 25 / 1,272 | 0 -> 0 | 0 -> 0 |
| To 2023-12-31 | 51 / 1,867 (unchanged) | 0 (unchanged) | 43 / 200 (unchanged) | 0 (unchanged) |
| day 2026-12-09 | 6 / 6 (unchanged) | 6 / 6 | 0 | 0 |
| 2024-01-01..2025-08-31 | 46 / 7,381 (unchanged) | 46 / 6,815 | 46 / 1,193 | 46 / 790 |
| From 2026-12-10 (empty) | 0 | 0 | 0 | 0 |
| To 9999-12-31, and 1900-01-01 forms | same as "none" in old and new | | | |
All equal the design's evidence (`i1-impact.csv`, `t-ul-*.csv` of the design). Periods before the automation existed give identical numbers old/new. Checksums also match the design (new none/off 1,534,957; Salesforce 242,532).
### Export text (`t2-s1-old.csv` / `t2-s1-new.csv`, no period)
Old 54 / 2,156 (checksum 323,673) -> new **54 / 1,629 (checksum 242,532)**, equal to the table with the Salesforce switch on (same checksum): table and Excel agree (BR3).
### Full table statement with ORDER BY and paging (new text only, `f1` to `f4`)
Default sort 65 rows, TotalCount 65, first row 165 "Reduced Volume of Interactions" 849; `CalculatorName DESC` runs; `TimesUsed` with start index 50 returns 15 rows (65 - 50); Salesforce + Active only 47 rows (= 47 above). Sort whitelist and paging unchanged.
### Synthetic edge cases (no data change; VALUES-based CTEs in place of the tables)
`t-synthetic.csv` (design's predicate shape) 11/11 OK. **New, stronger:** `syn-ul.csv` and `syn-s1.csv` run the **exact text of the `AutomationOnly` derived table** of each statement (with `ExerciseData` / `ExerciseSession` replaced by CTEs `XD` / `XS` holding synthetic rows, JSON included) and both give 15/15 OK and identical results:
no session counted; one session In Progress counted; **NULL status counted**; Lead-generated excluded; Automated excluded; two Lead-generated excluded; Lead-generated + Automated excluded; **mixed Lead-generated + In Progress counted; mixed Automated + NULL counted**; three Automated sessions, one linked twice, excluded; two In Progress counted; a Lead-generated session whose label is not `BenefitId` ignored (counted); invalid-JSON row ignored (counted); Lead-generated session plus an unparsable row excluded; Completed (id 4) counted.
Not testable before the publish: the real `{ExerciseSession}` text and the two typed inputs in the sandbox, TrueChange, screen load time (QA compares before/after).

## Done
Nothing in the model yet (staged file not produced). Evidence, spec files, tasks, this log and the KB updates are done.

## Deviations from design
None. The one design risk that was foreseen (R1, apply refusing the reference) happened; the design's fallback (Manage Dependencies, then apply the SQL edit on the saved version) is what is proposed. The design said apply might refuse the **static entity**; in fact the static entity works and the **entity `ExerciseSession`** is what cannot be added (an Id-only placeholder already exists). The design's statement "`ExerciseSession` is only present as the identifier type" was right; its fallback covers it. The design 1.5 should get one sentence about this when it is next revised (not edited by me).

## TrueChange status
No final staged file, so no validate or check run on the result. The v25 baseline is clean for what I touched (`baselineErrors: 0` in every apply). To be reported after the second apply.

## Manual steps remaining
- Developer: Manage Dependencies as above (ticks `ExerciseSession` and `ExerciseStatus`), save, no publish; tell me.
- After that: I pull the working copy, apply `apply-spec-sql-only.json`, validate / `check --diff` / `review`, then `os-reviewer`, then `oml install` (only after APPROVED), the developer merges and publishes (publish `CalculatorExport` only, producer unchanged).
- Optional: `oml config set author "<name>"` (no author set; Studio would show "Unknown" for what oml creates).

## Deployment notes
Publish `CalculatorExport` only; no site properties, roles, data migration. The numbers on screen and in the Excel drop at publish time (table about -45% Times Used, Excel about -24% in Dev, accepted by the developer): tell the report users in the Aha! card. After Manage Dependencies, `CalculatorExport` becomes a consumer of `ExerciseSession` and `ExerciseStatus` (visible with `oml studio consumers`).

## Notes for QA
- **Deploy marker:** the change is server-side SQL only; the compiled screen script has no new string. Detect the deploy by the numbers: no period, both switches off, table sum of Times Used **11,399** over 65 calculators (v25: 20,899).
- Expected after publish (Dev, values above): none/off 65 / 11,399; Active only 57 / 8,813; Salesforce 54 / 1,629; both 47 / 1,024; From 2025-09-01 56 / 2,151; Sep 2025 29 / 1,282; To 2023-12-31 unchanged 51 / 1,867. Excel (no period) 54 / 1,629 and equal per calculator to the table with the Salesforce switch on. Period and switches must still apply on top.
- Dev has no analysis with mixed or NULL-status sessions: those cases are covered only by the synthetic SQL above. After the publish, `{ExerciseSession}` resolves in the SQL Sandbox: compare three calculators with a direct count.
- Negative checks: sort by each column, page 2, anonymous access still denied, empty period still shows the empty state / export toast.

## Knowledge base (done in this task, as asked; nothing else touched)
- `knowledge-base/02-apps/backend-tools.md`: CalculatorExport row says Times Used excludes Lead-generated and Automated analyses (SBX-002), marked *staged, not published yet*; `ExerciseSession` added to the tables it reads.
- `knowledge-base/01-data-model/CVP_ValueProposition_CS.md`: `ExerciseStatus` ids corrected to the real table (1 In Progress, 2 Internal Approval, 4 Completed, 5 Customer Approval, 6 Upgraded, 7 Archived, 8 Retired, 9 Abandoned, 10 Lead-generated, 11 Automated; the old numbers were the records' `Order`); physical table of `ExerciseSession` (`OSUSR_25G_VALUEPROPOSITIONSESSION`) added.
- To revert the "staged" wording after the publish and add the regression index (`regression.md`) is for the after-publish step.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ENT | A module can hold an Id-only placeholder of a producer entity (needed as an identifier type); `oml apply references` reports it `existing` and does not make it full: adding the full entity needs Manage Dependencies | CalculatorExport → ExerciseSession | 1 | none new (tooling finding, not a team convention) |
| OTHER | none further | | | none new |

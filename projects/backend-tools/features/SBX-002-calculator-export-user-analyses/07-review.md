# SBX-002 — CalculatorExport: Times Used counts only user analyses — Code Review

## Review 1 — 2026-12-14 (os-reviewer)
**Verdict:** APPROVED WITH COMMENTS
**Reviewed:** staged `CalculatorExport_v26_staged.oml` (sha256 `74a9fe1f...504c`, matches the implementation log) against published v26 (`CalculatorExport_v26.oml`); spec v0.2, design v0.1, tasks, implementation log, evidence, KB edits. Read-only `oml` commands only.

## Summary
The staged model implements BR1 exactly, in both statements, with the typed `ExerciseStatus Identifier` inputs bound to the static records. The diff against v26 is only the new block: 0 removed lines, 18 added per statement, and 2 changed elements (`GetCalculatorUsageList`, `GetCalculatorData.SQL1`). `validate` has 0 errors and 1 warning (the same one exists in v26). `check --diff` has 0 introduced. No BLOCKER and no MAJOR. The open points are about performance evidence and KB wording after the publish.

## Verification on the real staged model
| Check | Result |
|---|---|
| BR1 logic | `AutomationOnly` = `GROUP BY` analysis id `HAVING MIN(IsAutomation) = 1`, where `IsAutomation = CASE WHEN SessionStatus IN (@LeadGeneratedStatusId, @AutomatedStatusId) THEN 1 ELSE 0 END`. NULL status: `NULL IN (...)` is UNKNOWN, so the CASE gives 0 and the session counts as a user session. Several sessions: excluded only if all are excluded. No session: no row in the derived table, so the analysis is counted. An unparsable JSON row gives a NULL id and never joins. All as in BR1 |
| Rule in both SQLs, before `COUNT(DISTINCT)` | Yes. `LEFT JOIN ... AutomationOnly` plus `AND AutomationOnly.BenefitAnalysisId IS NULL` in the inner `WHERE` of `Usage` in `GetCalculatorUsageList` and in `SQL1`, before the `GROUP BY` and `COUNT(DISTINCT)`. Text identical in both |
| No row multiplication | The derived table is unique per analysis (`GROUP BY`), so a LEFT JOIN on it adds no rows. In `SQL1` the existing ExerciseData/ProfileSalesforce multiplication is already handled by `COUNT(DISTINCT)` |
| SBX-001 predicates untouched | `diff` v26 to staged: 0 removed lines in both statements. Period start predicate, end predicate `CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE)`, `SFLinked` join, both switches, sort whitelist, `OFFSET/FETCH`, `OPTION (RECOMPILE)` are unchanged. No Expand Inline anywhere |
| New inputs | Both nodes: `LeadGeneratedStatusId` and `AutomatedStatusId`, type `ExerciseStatus Identifier`, mandatory, bound to `Entities.ExerciseStatus.LeadGenerated` / `.Automated` (from the `describe` text and `oml review`). No literal 10/11 in the SQL text. The `IsAutomation` flag is computed only from these two inputs |
| Touch list | `oml review`: 0 added, 0 removed, 2 changed, 0 risks, 0 new findings. The two changes are exactly the two statements with their inputs and arguments. The references `ExerciseSession` (full) and `ExerciseStatus` came through Manage Dependencies, which the design foresaw as its fallback. No other element changed |
| Validate / check | `validate`: 0 errors, 1 warning (v26 has it too: `missing-description` of the module). `check --diff`: fixed 0, introduced 0, unchanged 1 |
| Security | No new input from the user, no concatenation, parameters only. No exposure change: same columns, same screen role `Registered`. The static record Ids come from the model |
| Layers | `CalculatorExport` (End-User) references `CVP_ValueProposition_CS` (Core): allowed. The references are used |
| Evidence | Spot-checked: `sql-real/t-ul-new.csv` (none/off 65 / 11,399, checksum 1,534,957; Salesforce 54 / 1,629, checksum 242,532) and `sql-real/t2-s1-new.csv` (54 / 1,629, checksum 242,532) match the log and the design; table with the Salesforce switch equals the Excel. `f1` has 65 data rows, `f4` has 47. `syn-ul.csv` has 15/15 OK, covering NULL, mixed, one session linked twice, invalid JSON. Visible effect: 20,899 to 11,399 (-45.5%) table and 2,156 to 1,629 (-24.4%) Excel, as accepted |
| KB ids and table | `ExerciseStatus` real ids in the KB match `evidence/impact/t5-status-table.csv` (1 In Progress, 2 Internal Approval, 4 Completed, 5 Customer Approval, 6..11; id 3 unused), and the `Order` values match the staged producer model (Completed 5, Customer Approval 4). `ExerciseSession.SessionStatus: ExerciseStatus Identifier` confirmed in the producer. The physical table name `OSUSR_25G_VALUEPROPOSITIONSESSION` is not in the model, only in the evidence; it is a Dev-only fact and is worded as such. KB edits are limited to the two files, no secrets |

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Performance | `GetCalculatorUsageList`, `SQL1` / `AutomationOnly` | The new derived table scans all `ExerciseData` rows with Label `BenefitId` and parses JSON (`ISJSON` + `JSON_VALUE`) on every execution. This is independent of the period and the switches. In the table it runs on every page, sort and filter refresh, and it repeats the parse the `SFLinked` block already does (one more scan; `SFLinked` is narrowed by the `ProfileSalesforce` join, this one is not). The design argues this is small (18,303 rows, 2,203 `BenefitId` in Dev) but no timing was recorded, before or after. Dev only was measured | QA: record elapsed time of the table load and the export before/after in Dev. Log a follow-up to merge `SFLinked` and `AutomationOnly` into one scan if `ExerciseData` grows (the design already names it). Not blocking at the current volume |
| 2 | MINOR | Maintainability (KB) | `knowledge-base/02-apps/backend-tools.md`, CalculatorExport row | After the publish the wording is wrong: "*staged, not published yet; staged on CalculatorExport v26*" must go. The row also says "Dev v25", which is already stale (v26 is published, the publish makes it v27) | In the after-publish step: remove the staged marker, set the real version number, add the regression index entry (`regression.md`), as the log already plans |
| 3 | INFO | Data / evidence | `evidence/impact` | Small inconsistency between runs: `i1-impact.csv` says 602 analyses excluded, `i2-profile.csv` says 603 (Dev data is live). The sums used for the claims (65 / 11,399 etc.) agree everywhere | None. Mention only if QA numbers differ by a few units |
| 4 | INFO | Testing | `AutomationOnly` | Dev has no analysis with mixed or NULL-status sessions (`i2-profile`); these BR1 cases are proven only by the synthetic text runs (15/15). The sandbox executed pasted text with literals 10/11, not the typed inputs | QA after the publish: direct count for three calculators, as the log says. The typed binding is proven by `oml review` / `describe` |
| 5 | INFO | Maintainability | the two new SQL inputs | `oml describe` does not show the Description set on the two inputs; unverified whether Studio keeps it (already noted in the log) | Check in Service Studio during the merge; add the description by hand if missing |
| 6 | INFO | Data model | `ExerciseStatus` records | The static record `Id` shows blank in the model dump; the real ids (10, 11) come from the database. The typed input binds to the record, so it follows the model, not a literal | None. If Prod ids ever differ from Dev, the binding still holds. Worth confirming when the deploy plan is prepared |
| 7 | INFO | Pre-existing | `GetCalculatorUsage` / `GetCalculatorData` | No server-side role check beyond the screen role (`Registered`); anonymous gets 403. Pre-existing, outside this feature | None here |

## Positive notes
- Minimal, additive change: the diff to v26 has no removed line, and the two statements stay identical to each other as BR3 asks.
- Typed inputs bound to static records instead of the ids 10/11: a renamed or removed record becomes a TrueChange error, not a silent wrong number.
- Strong evidence: old/new matrix of 9 periods x 4 switch combinations, table equal to Excel, synthetic proof of the exact derived-table text, and a re-run with the real `{ExerciseSession}` that is byte-identical to the physical-table runs.
- The KB correction (ids were the `Order` values) is a real fix, backed by the table dump.
- Honest log: the blocked first run, the gap in `oml apply references`, and the unverified items are written down.

## Questions for the author
1. Was the table load time (not only the correctness) compared before/after in Dev? If not, QA should do it (finding 1).
2. Do the Prod `ExerciseStatus` record ids equal Dev (10, 11)? Not needed for the code, only for the Prod numbers expected after deploy.

## Gate
No BLOCKER or MAJOR. `oml install` may proceed (after `oml review` of before/after is shown to the developer). The developer merges and publishes `CalculatorExport` only. Nothing was installed, published or committed by this review.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ACT | Advanced SQL carries a header comment that names the feature id and the rule, and keeps shared rules identical across statements ("Keep this rule identical in ...") | CalculatorExport → GetCalculatorUsageList, GetCalculatorData.SQL1 | 2/2 statements in one module | none new (too little evidence) |

# VAL-64 — Implementation log

Developer role: os-developer (staged files); the developer merged and published in Service Studio. Module: `UseCaseValueProposition`, Dev.

## Slices
| Slice | Source | Staged (sha256 start) | Review | Published |
|---|---|---|---|---|
| S1 (R1, R2, R4 calculators, R5) | published v8565 | `UseCaseValueProposition_S1.oml` (`b7195630…`) | APPROVED (07-review.md) | v8566, 2026-12-08 23:43 UTC |
| S2 (R3, R4 list) | published v8566 | `UseCaseValueProposition_S2.oml` (`64050ca2…`) | APPROVED WITH COMMENTS (finding 1 accepted by the developer) | v8567, 2026-12-09 00:11 UTC |

Specs applied: `spec/s1.json`, `spec/s2.json`. Each slice: `oml spec check` ok, `oml apply` saved with 0 new errors and 0 new warnings, `oml review` 0 risks, `oml check --diff` 0 introduced, `oml validate` 0 errors (124 warnings, all present before). `oml install` only after the developer's explicit "yes" for that command; backups in `evidence/private/working/*.bak`. `oml publish` and `oml references` were never run. The developer merged and published.
Before each slice: `oml studio versions` showed no publication newer than the one pulled (v8565, then v8566); no module was open in Studio at install time.

## Deviations from the first design, and how they were handled
1. **Max. Records is mandatory** on a Reactive aggregate ("Required Property Value: Max. Records must be set"): "no limit" became 100. Spec v0.3, design v0.2, approved by the developer on 2026-12-08. The PO is to be told.
2. **Channel headers:** the model parser rejects `List.Get(...)`, so a header cannot be shown by comparing a row with the previous one. Design v0.3 builds them with a second aggregate `GetKPIChannels` and nested lists. Approved by the developer on 2026-12-09.
3. **Target expression:** several `set` edits on the same widget in one spec overwrite each other (each reads the original text), so the Target expression is written in a single edit with the whole new text. Found by comparing `oml describe` with the intended result before reviewing.
4. **Sort:** an aggregate "group by" cannot take an `If(...)` expression, so a calculated attribute `NoChannelOrder` is grouped as `NoChannel`; the old single sort on `KPIName` was replaced by `NoChannel, ChannelName, KPIName`.

## TrueChange / warnings
No new error and no new warning in either slice. The 124 warnings of the module existed before and are not part of this feature. `oml review` lists 10 to 11 unreadable parts (a GroupBy cast error in other blocks and screens); they are not compared and are unrelated to the touched blocks.

## Service Studio MCP
Not used. All reads and changes went through `oml`. Studio was started by the developer's permit and left open at the developer's request.

## Reads outside Dev
none. Dev reads: Backoffice "Exercise Sessions" page and the SQL Sandbox (SELECT only) to pick test data; the session 7977 was opened (the developer accepted that opening a named session marks it Completed and logs a visit).

## Knowledge base
Updated `knowledge-base/02-apps/value-proposition-of-use-case.md`: new section 3.4 (KPI Improvement popup as of v8567) and an "Updated 2026-12-09" line. No entity, public action, role or integration changed, so the data-model file and `05-open-questions.md` needed no change.

## Notes for QA (deploy markers)
- S1: `Net Difference` in `scripts/UseCaseValueProposition.BlocksSupport.KPIReconciliationDetails.mvc.js`.
- S2: `kpi-list-group` in `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css` and `GetKPIChannels` in the matching `.mvc.js`.

## Team conventions
No new convention (the reviewer's table: none new; the block-level CSS class pattern already exists).

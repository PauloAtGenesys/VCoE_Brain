# AIPI-5 — Implementation Log

Status: Slice S1 BL published (v2). **Slice S2 (capabilities and KPIs) staged, BL only** (see "Slice S2" below). S2 is not installed and not published; `CVP_ExternalInterface` is untouched by S2. Older S1 sections follow and may be stale where a later section says otherwise.
Based on: 01-spec.md v0.3 (approved), 02-design.md v0.3 (approved 2026-12-17). Scope approval: Paulo, 2026-12-17, to modify `CVP_CalculatorCatalog_BL` for S1.

## Done
| Element | Module | Type | Change |
|---|---|---|---|
| Module created (task 1.1) | CVP_CalculatorCatalog_BL | Service module | Created with `oml new --kind Service`, published as v1 by the developer, landed in Independent Modules, moved by the developer to **CVP Core REST** (`oml` has no command to move a module between applications). Task 1.1 is **Done**. |
| Reference `CVP_VF_Calculator_CS` | CVP_CalculatorCatalog_BL | Weak reference (entities) | `Calculator`, `CalculatorStatus`. The model also adds, unavoidably, `CVP_VF_Channel_CS` (EngagementChannel, EngagementChannelType) and `CVP_VF_Journey_CS` (JourneyStage, Journey): they are the types of two foreign keys of `Calculator` (see "For the reviewer") |
| Structures `CalculatorCatalogSTRUCT`, `CalculatorSTRUCT`, `CalculatorCapabilitySTRUCT`, `CalculatorKPISTRUCT`, `CalculatorTransformationSTRUCT`, `TransformationBenchmarkSTRUCT` | CVP_CalculatorCatalog_BL | Structures, public | All six, types and lengths as design §3, **Name in JSON** camelCase (`calculators`, `id`, `name`, `description`, `status`, `isActive`, `capabilities`, `kpis`, `transformations`, `tag`, `numberFormat`, `benchmarks`, `conservative`, `likely`, `optimistic`), description on every structure and attribute. Benchmark values Decimal(37,8). |
| `CatalogUnavailable` | CVP_CalculatorCatalog_BL | User exception | Created. **Not public and without description**: see "Manual steps remaining" |
| `CalculatorCatalog_MaxRecords` | CVP_CalculatorCatalog_BL | Site property | Integer, default 10000, description |
| `GetCalculatorCatalog` | CVP_CalculatorCatalog_BL | Public server action, folder `CalculatorCatalogAPIs` | Final signature: no inputs, output `CalculatorCatalog: CalculatorCatalogSTRUCT`; description. Flow: start clock, aggregate `GetCalculators` (Q1: Calculator with or without CalculatorStatus, no filter, sort Order, Name, Id, Max Records = site property), tripwire (`Length = MaxRecords` then `LogMessage` + raise `CatalogUnavailable` with the fixed message), `For Each` over the list assigning id, name, description, status label, isActive and `ListAppend` to `CalculatorCatalog.Calculators`, then a General-log line with counts (child counts are 0 in S1) and elapsed time. `capabilities`, `kpis`, `transformations` stay empty lists. No aggregate or server call inside the loop (only the in-memory `ListAppend`). |
| Aggregate `GetCalculators` | CVP_CalculatorCatalog_BL | Aggregate in `GetCalculatorCatalog` | As above (Q1) |

Repository files: spec `projects/ai-platform-integration/features/AIPI-5-calculators-api/spec/s1-bl-spec.json` (kept; applies cleanly from the published v1).

## Staged file and oml results
- Source (published v1, pulled 2026-12-17): `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.v1.oml` (sha256 e0f2187b...c49)
- Producer used for the reference: `...\scratchpad\oml\CVP_VF_Calculator_CS.pub1217.oml` (published v83)
- **Staged**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s1.staged.oml`
- `oml spec check ... --module`: `ok: true`. `oml apply`: `saved: true`, `newErrors: 0`, `newWarnings: 1` (rule 7 `PublicServerAction` on `GetCalculatorCatalog`: public on purpose, design §4.2; the developer approved the design). `oml validate`: 0 errors, 1 warning (the same). `oml check --diff`: introduced 0, fixed 0.
- `oml review` (report: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.s1.review.md`): 12 added, 0 removed, 0 renamed, 1 changed (the (System) reference now uses `LogMessage` and `ListAppend`), 1 risk (the public action, expected), 0 new findings. Areas: data 6 (structures), logic 2 (exception, action), settings 1, references 4.
- Before applying: `oml studio tabs` empty; `oml studio versions CVP_CalculatorCatalog_BL` = v1 only; `oml studio changes --since 2026-12-16 --app "CVP Core REST"` = only this module's v1. Task 1.5: none of the six names, `CatalogUnavailable` or `GetCalculatorCatalog` exists in the pulled `CVP_ExternalInterface` v122 (`oml find`, no match).

## Review 1 follow-up: staged file s1b (2026-12-17)
os-reviewer: APPROVED WITH COMMENTS on the s1 file (`07-review.md`, Review 1). Cheap fixes applied as a **new** staged file; the reviewed s1 file is kept.
- **s1b staged**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s1b.staged.oml` (spec: `spec/s1b-bl-spec.json`; the s1 spec is kept).
- **F2**: module description set (`module.description`). **F6**: local `Item` renamed `CalculatorItem`.
- `oml apply` from v1: saved true, newErrors 0, newWarnings 1 (the same `PublicServerAction`). `oml check --diff` v1 vs s1b: introduced 0, fixed 1 (`missing-description`, the module description). `oml review` v1 vs s1b (`...\scratchpad\oml\CVP_CalculatorCatalog_BL.s1b.review.md`): 12 added, 1 changed, 1 risk (public action), 0 new findings, 1 resolved finding.
- **Only differences from the reviewed s1 file: the module description and the local rename.** Proof: `oml inspect --own` of s1 and s1b differs only in `module.description`; `oml describe GetCalculatorCatalog` differs only in `Item` vs `CalculatorItem` (6 lines). Note: `oml review s1 s1b` reports "12 recreated" because each apply from v1 gives the elements new keys; it is not a content difference, so the proof above (inspect and describe diffs) is the one to rely on.
- **F4** (design §0 and `00-feature.md`): the two FK-type references are now listed; S2-S4 may add similar ones.
- **F5** (`00-feature.md`): touch list says the `ValueFramework` stub is deleted in S1; Status = "In development (S1 BL staged and reviewed)".
- **F8**: `04-tasks.md` header says design v0.3 Approved 2026-12-17; the `01-spec.md` v0.3 change-history row says Approved 2026-12-17. No other spec content changed.
- **F3** (log elapsed time in seconds, not ms): **pending developer decision**. The log stays in seconds until the developer decides (design §4.2 says ms; the platform has no ms function).
- Still staged only: no `oml install`, no publish, nothing opened in Studio. Install of s1b waits for the reviewer's confirmation that s1b is covered by the APPROVED verdict.

- Not run (by instruction): `oml install`, `oml publish`, `oml studio open`. No Studio MCP read used.

## Slice S2 — Capabilities and KPIs (staged 2026-12-17, BL only)
Approval: Paulo, 2026-12-17 ("avanca com o S2"), module `CVP_CalculatorCatalog_BL` only. `CVP_ExternalInterface` is not touched: `GetCalculatorCatalog` signature and the six structures are unchanged. Based on 01-spec.md v0.3, 02-design.md v0.4.
- Freshness: `oml studio versions` = v2 published (2026-12-17 11:19), `oml studio tabs` empty. Pulled `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217c.oml` (sha256 a993cfc9...401c).
- Spec: `spec/s2-bl-spec.json` (edits on the existing action; tasks 2.1 and 2.2 applied in one file). **Staged**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s2.staged.oml`
- `oml spec check --module`: ok. `oml apply`: `saved: true`, `newErrors 0`, `newWarnings 0`. `oml validate`: 0 errors, 1 warning (the same `PublicServerAction`, justified). `oml check --diff`: introduced 0, fixed 0. `oml review` (`...\scratchpad\oml\CVP_CalculatorCatalog_BL.s2.review.md`): 7 added, 0 removed, 0 recreated, 0 renamed, 3 changed, 0 risks, 0 new findings.
- No `oml install`, no publish, nothing opened in Studio, no Studio MCP read.

| Element | Module | Type | Change |
|---|---|---|---|
| `GetCalculatorCapabilities` (Q2) | CVP_CalculatorCatalog_BL | Aggregate in `GetCalculatorCatalog` | `CapabilityCalculator` **only with** `Capability`; filter `CapabilityCalculator.Is_Active = True and Capability.Is_Active = True` (BR7); Group By `CalculatorId`, `CapabilityId` (= Capability.Id), `CapabilityName` (= Capability.Name) (distinct, Q16); order groups by `CalculatorId`, `CapabilityName`, `CapabilityId`; Max Records = `Site.CalculatorCatalog_MaxRecords`. A null name stays allowed (no filter on Name). |
| `GetCalculatorKPIs` (Q3) | CVP_CalculatorCatalog_BL | Aggregate | Same shape: `CalculatorPerformanceMetric` **only with** `PerformanceMetric` (BR2), both `Is_Active = True`, group by `CalculatorId`, `KpiId`, `KpiName`, order `CalculatorId`, `KpiName`, `KpiId`, Max Records = site property. |
| Both aggregates run right after `GetCalculators`, before the tripwire | | | 3 DB round trips so far. No query inside any loop. |
| `TruncationTripwire` / `LogTruncation` | | Flow nodes (edited in place) | Condition now also tests Q2 and Q3 (`Length = MaxRecords`); the log text names the level that hit it (Q1 calculators, Q2 capabilities, Q3 KPIs) with `If()`. Still raises `CatalogUnavailable`. |
| Per-calculator assembly | | Flow nodes inside the existing loop (after `BuildItem`, before `AppendItem`) | `ListClear(CapabilityItems)`; `For Each GetCalculatorCapabilities.List` with `If CalculatorId = current calculator Id` then assign `CapabilityItem` (Id, Name) and `ListAppend` to `CapabilityItems`; same for KPIs; then `ListDuplicate` of each local list, and `CalculatorItem.Capabilities` / `.Kpis` = the duplicates. Then the existing `ListAppend(CalculatorItem)`. |
| `LogBuilt` | | Flow node (edited in place) | Counts now show Q2/Q3 row counts (capability links, KPI links); transformations and benchmarks stay 0 until S3/S4. Time still in seconds (F3 pending). |
| Locals `CapabilityItem`, `KpiItem`, `CapabilityItems`, `KpiItems` | | Local variables | New. |
| References | | Weak, entities only | `CVP_VF_Capability_CS` (Capability), `CVP_VF_BusinessPerformance_CS` (PerformanceMetric), `CVP_VF_Relationships_CS` (CapabilityCalculator, CalculatorPerformanceMetric). System-added FK-type references (platform requires them, same as S1 F4): `CVP_System_CS` (brings `NumberFormat` and `NumberPrecision`, the FK types of `PerformanceMetric`), `CVP_VF_Measure_CS`, `CVP_VF_IndustryTaxonomy_CS`, `CVP_VF_ValueDimension_CS` (FK types of `CalculatorPerformanceMetric` / `PerformanceMetric`). The existing `CVP_VF_Calculator_CS` reference changed too: it now also uses `CalculationStep` and `TypeOfCalculation`. **CVP Core REST now depends on the CVP Core System app from S2** (the design expected it from S3). All Core `_CS`, entity-only, the BL has 0 consumers other than CVP_ExternalInterface, so no cycle can form. (System) gains `ListClear` and `ListDuplicate`. |

Nothing removed or renamed. Signature of `GetCalculatorCatalog` and the six structures: identical to v2.

### Review 3 follow-up: staged file s2b (2026-12-17)
os-reviewer: APPROVED WITH COMMENTS on s2 (`07-review.md`, Review 3). **F17**: description of `GetCalculatorCatalog` updated (no longer says the child lists are empty: calculators with active capabilities and KPIs; transformations and benchmarks from S3 and S4; read only; raises `CatalogUnavailable`). **F18**: this file corrected (System reference, Calculator reference, app dependency).
- Freshness redone: BL still v2, no tab open. Spec `spec/s2b-bl-spec.json` (= s2 spec + one `set` Description edit), applied from published v2.
- **s2b staged**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s2b.staged.oml` (s2 kept). apply: saved true, newErrors 0, newWarnings 0; `check --diff` introduced 0; `oml review` v2 vs s2b: 7 added, 3 changed, 0 risks, 0 new findings, plus the line "description changed" on `GetCalculatorCatalog`.
- Proof s2 vs s2b: `oml inspect --own` and `oml describe GetCalculatorCatalog` are byte-identical (they do not print descriptions); the only difference in the v2 review is `description changed` (changeKinds gains `description: 1`). Not installed, not published.

## S2 accepted (2026-12-17)
Paulo accepted S2: `CVP_CalculatorCatalog_BL` v3 published, `CVP_ExternalInterface` republished (DEF-02), QA S2 passed.

## S3 accepted (2026-12-17)
Paulo accepted S3: `CVP_CalculatorCatalog_BL` v4 published (file s3b), `CVP_ExternalInterface` republished. The QA S3 run was still finishing; any defect it reports comes back to the developer role. F29 corrected in the S3b history below (s3 was installed locally into `pub1217d.oml`, s3b into `pub1217e.oml`; neither s3 nor the local installs were published from `pub1217d`).

## Slice S3 / S3b — Transformations (2026-12-17, BL only) — s3b STAGED
History: `s3` (staged earlier, sort by Tag in SQL; **installed locally into `pub1217d.oml`** (F29 correction: never opened in Studio, never merged or published), replaced) -> `s3b` (installed locally into `pub1217e.oml`, then merged and published by the developer as BL v4; Paulo 2026-12-17: natural tag order, design v0.7 D4/R15, spec v0.5). Everything in s3 stays as described below except the Q4 sort and the new function/sort node. `CVP_ExternalInterface` is untouched; after the BL publish the developer republishes it (task 3.P2, DEF-02).
- Freshness redone: BL published v3, `CVP_ExternalInterface` v123, no change by anyone else since 2026-12-17, tabs empty. Pulled `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217e.oml`.
- Spec written: `spec/s3b-bl-spec.json` (Q4 with Group By on six columns and sort `CalculatorId, TransformationId` only; private function `BuildTransformationSortKey` Function = Yes; node `SortTransformations` = `ListSort` after the tripwire's false branch; assembly with `ListDuplicate`; tripwire/log with Q4; description).
- **Earlier blocker resolved (my first conclusion was wrong).** Studio's tutorial module has no `ListSort`, but `oml studio uses ListSort --producer "(System)" --kind Action` shows 9 Dev modules that reference it. I pulled one (`SQL`, published) and passed it in `references` with `"module": "(System)"`, `elements: ["ListSort"]`. No gap in oml; no matrix entry needed (tip for the matrix: use `--kind Action`, the plain query is ambiguous with the client action).
- **s3b STAGED**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s3b.staged.oml` (from published v3, `spec/s3b-bl-spec.json`). `oml spec check --module` ok; `oml apply` saved true, newErrors 0, newWarnings 0; `oml validate` 0 errors, 1 warning (known `PublicServerAction`); `oml check --diff` introduced 0, fixed 0; `oml review` (`...\scratchpad\oml\CVP_CalculatorCatalog_BL.s3b.review.md`): 2 added (aggregate Q4 is part of the action; added = function + reference), 0 removed, 0 recreated, 0 renamed, 3 changed, 0 risks, 0 new findings. References: `CVP_VF_Transformation_CS` added, `CVP_VF_Relationships_CS` and (System) changed (ListSort added to (System)). Not installed, not published, nothing opened in Studio.
- `oml describe`: Q4 ends `order groups by CalculatorId, TransformationId`; `SortTransformations` = `ListSort(By = BuildTransformationSortKey(TransformationTag, TransformationId), List = GetCalculatorTransformations.List)` is the first node of the tripwire's else branch, before `for each GetCalculators.List`; `BuildTransformationSortKey` is `function: true`, `public: false`.
- Key logic, worked example (emulated 1:1 from the function's expressions; 41-character keys; ids are the row numbers in brackets): input order `TR.1[1], TR.2[2], TR.10[3], TR.100[4], ""[5], A[6], TR[7], tr.3[8], TR.02[9], TR.20[10], B.5[11], tr.1[12], ""[13]` sorts to: `""[5], ""[13], A[6], B.5[11], TR[7], TR.1[1], tr.1[12], TR.2[2], TR.02[9], tr.3[8], TR.10[3], TR.20[10], TR.100[4]`. So TR.2 before TR.10 before TR.100, empty first, `TR.02` ties with `TR.2` and goes by Id (here 2 before 9), case-insensitive (`TR.1` and `tr.1` tie, Id decides). `TR` (no number) sorts before `TR.1` because its padded prefix `tr` + spaces is shorter than `tr.`: a number-less tag only comes after the numbered tags of the **same** prefix (for example `TR.` with a dot and no digits).
- R15 (design): `ListSort` compares text with the runtime comparer (ordinal or culture, unverified); digits and spaces sit in fixed positions so both give the same order for today's tags (`TR.<n>`).
- Note: `ListSort` has `Ascending` default True; the node leaves it at the default.

### S3 content
Aggregate `GetCalculatorTransformations` (CalculatorTransformation only with Transformation only with NumberFormat; link and child `Is_Active = True`; Group By DISTINCT on `CalculatorId, TransformationId, TransformationTag, TransformationName, TransformationDescription, NumberFormatLabel`; Max Records = site property); tripwire and truncation log with Q4; `LogBuilt` with the transformation count (benchmarks 0); per-calculator assembly with `ClearTransformationItems`, For Each + If, `ListAppend`, `ListDuplicate`; `AssignChildLists` sets `Transformations` from the duplicate (F22); `Benchmarks` stays `[]` (S4 must duplicate per item); description updated. Signature and the six structures unchanged.
### For the reviewer (s3b)
F7/F22 duplicates; **F21** Group By on the six columns and sort after grouping `CalculatorId, TransformationId` only (merge checklist in 04-tasks 3.R); `SortTransformations` position between the tripwire false branch and `ForEachCalculator`; the function is Function = Yes and not Public; R15.

## Slice S4 — Benchmarks and hardening (staged 2026-12-17, BL only)
Approval: Paulo, 2026-12-17 ("avanca com o S4"), `CVP_CalculatorCatalog_BL` only. Based on 01-spec.md v0.5, 02-design.md v0.7. `CVP_ExternalInterface` is not touched; the developer republishes it after the BL publish (task 4.P2, DEF-02). Decision 4.5: the Q13 scale goes only into `docs/calculators-api-v1.md` (no Swagger change).
- Freshness: BL published v4, `CVP_ExternalInterface` v123, `oml studio changes --since 2026-12-17` shows only our own publications, tabs empty. Pulled `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217f.oml`.
- Spec `spec/s4-bl-spec.json`. **Staged**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s4.staged.oml`
- `oml spec check --module` ok. `oml apply`: saved true, newErrors 0, newWarnings 0. `oml validate`: 0 errors, 1 warning (known `PublicServerAction`). `oml check --diff`: **introduced 1, rule `deep-nesting` (severity low): "GetCalculatorCatalog nests 5 levels deep (limit 4)"** (see "For the reviewer"). `oml review` (`...\scratchpad\oml\CVP_CalculatorCatalog_BL.s4.review.md`): 1 added, 0 removed, 0 recreated, 0 renamed, 1 changed, 0 risks, 1 new finding (the same `deep-nesting`). No install, no publish, nothing opened in Studio.

| Element | Type | Change |
|---|---|---|
| `GetTransformationBenchmarks` (Q5) | Aggregate in `GetCalculatorCatalog`, after Q4 | `TransformationBenchmark` alone; filter `Is_Active = True and CalculatorId <> NullIdentifier() and TransformationId <> NullIdentifier()` (BR5); **no Group By** (BR9: every active row); sort `CalculatorId`, `TransformationId`, `Id` (Q15); Max Records = site property |
| Tripwire, `LogTruncation`, `LogBuilt` | Flow nodes (edited in place) | Tripwire covers Q5; truncation log names Q5 (benchmarks); the built line shows the Q5 row count |
| Benchmark assembly | Flow nodes inside the existing transformation branch, after `BuildTransformationItem`, before `AppendTransformationItem` | `ListClear(BenchmarkItems)`; For Each over Q5 with `If CalculatorId = current calculator and TransformationId = current transformation`; assign `BenchmarkItem` (Conservative, Likely, Optimistic as stored); `ListAppend`; then `ListDuplicate` and `TransformationItem.Benchmarks` = the copy, **before** `ListAppend(TransformationItem)` (F24). No DB call in the loops. Empty result stays `[]` (BR8); a stored 0 is copied as 0 |
| Locals | `BenchmarkItem`, `BenchmarkItems` | New |
| Cache | `GetCalculatorCatalog` property **Cache in Minutes = 5** | **Set by oml** (`edits.set` `CacheInMinutes`; `oml review` shows "cache in minutes (none) -> 5"). No need to cache the aggregates |
| Description | `GetCalculatorCatalog` | No more "In S1 only..." text; says calculators with capabilities, KPIs, transformations (natural tag order) and active benchmarks, cached 5 minutes, raises `CatalogUnavailable` |
| Reference | weak, entity only | `CVP_Benchmark_CS` (TransformationBenchmark). New app edge CVP Core REST -> CVP Core Benchmark only; no reference to `CVP_Benchmark_BL` or `CVP_BenefitAnalysis_CS` |

Nothing removed or renamed. Signature and the six structures unchanged.
- `docs/calculators-api-v1.md` drafted (`projects/ai-platform-integration/docs/`): contract, ordering rule (natural tag order), null/`[]` rules, benchmarks (all active rows, Q15, as stored), **Q13 percentage scale = whole percent (5 means 5 %, not converted)** from `ora-q13` (155 rows, 0.5 to 100), errors, 5-minute cache, BR1 all calculators, `Is_Minimum` not returned, no authentication and CORS (DEF-01). Measured volumes/p95 to be added after QA (4.D1).

### Deviations from design (S4)
None in behaviour. Same loop style as S2/S3 (nested For Each + If, no `ListFilter`). Q5 has no join to the links (design §4.2 note): a benchmark appears only under a transformation item of Q4 with the same pair.

### For the reviewer (S4)
- **`deep-nesting` (low, introduced by `check --diff`, 5 levels, limit 4):** calculator loop > transformation loop > If > benchmark loop > If. It is real nesting, not a TrueChange warning (apply: 0 warnings). Options: accept it as low (the flat alternatives need `ListFilter`, whose row-path semantics on aggregate rows are unverified, or a helper action that cannot take aggregate rows as input), or ask me to restage with a `ListFilter` variant.
- F24: `TransformationItem.Benchmarks` is assigned from the duplicate before `ListAppend(TransformationItem)`; the working list is cleared only before refilling. The shared empty `Benchmarks` list of S3 is no longer reachable.
- F21: Q5 has **no Group By** (BR9); check at merge that none was added and the sort is `CalculatorId, TransformationId, Id`.
- BR5: only `Is_Active = True`; rows with empty CalculatorId or TransformationId left out (6 natural rows, test-data).
- Cost (F38 correction): the design's per-calculator pre-filter of Q5 was **not** done. For each matching transformation item the inner loop compares **every** Q5 row against the pair: about 143 items x about 89 rows = about 13,000 comparisons, in memory, no DB. Acceptable at today's volumes; a pre-filter or cursor merge is the fallback if the Q6 baseline shows a problem.
- Cache: 5 minutes on the action; check the property in the merge.

### Cache effects and notes for QA (S4)
- The cache is per front-end server, in memory, keyed on the action (no inputs). After a data change or a site-property change, **wait more than 5 minutes** (or republish) before testing: the tripwire test (`CalculatorCatalog_MaxRecords` = 1) and QA data edits are not visible earlier. Use a fresh publish or the 5-minute expiry; reset the site property to 10000 afterwards and wait again.
- The kill switch `Calculators_IsEnabled` in `CVP_ExternalInterface` is evaluated **before** the cached BL call, so it stays immediate.
- Errors are not cached: a failing call raises and the next call tries again.
- The General-log line (`Catalogue built: ... N benchmarks in ... s`) is written only on a cache miss (deploy marker: non-zero benchmark count, S3 wrote 0).
- Test: all active rows per pair in row id order, inactive left out, no row gives `[]`, 0 returned as 0 (numeric compare), pairs with several rows, two transformations of one calculator with different benchmark lists (F24), same transformation under two calculators with different rows, S1-S3 re-run. Fixture F4 still needed (zeros, several rows, negative, inactive row for a linked pair). Q6 baseline: record the cold call apart from the cached p95.

## Deviations from design (S3)
None in behaviour. Same as S2: nested For Each + If instead of `ListFilter`.

### For the reviewer (S3)
- F7/F22: every item gets duplicated lists (`Capabilities`, `Kpis`, `Transformations`); no list is mutated after being appended. `TransformationItem.Benchmarks` is still the one shared empty list across all transformation items: harmless now (never written), **S4 must replace it with a per-item duplicated list** before filling it.
- **F21: `oml review` cannot read Group By.** The developer must check at the merge that `GetCalculatorTransformations` shows Group By on the six columns above (and the order after grouping). `oml describe` shows it as `group by` and `order groups by`.
- BR7 filters on link and transformation; the join to `NumberFormat` is only-with because `Transformation.NumberFormatId` is mandatory (numberFormat never null).
- Description (Text 1024) and Name in the Group By: fine for SQL Server; `Tag` empty is stored as an empty string.
- Tripwire message nesting with `If()` now has four levels.

### Notes for QA (S3)
- After the BL publish (v4 expected) and the republish of `CVP_ExternalInterface`, the General-log line shows a non-zero `... transformations` count (S2 wrote 0). Natural data: 143 transformation links (143 distinct), 197 transformations, 1 inactive.
- Test: fields and order (Tag, empty first, then Id; case-insensitive), `numberFormat` never null, inactive transformation or link left out, calculator with none gives `[]`, `benchmarks` is `[]`, two calculators with different lists (F22), S1 and S2 scenarios re-run. Fixtures F1 and F3 still needed for the tie and duplicate cases.

## Deviations from design (S2), none in behaviour
1. **Nested For Each + If instead of `ListFilter`** (design §4.2 step 1). Reason: mapping each aggregate row to `CalculatorCapabilitySTRUCT` needs a loop anyway (the Q2 row type is not the STRUCT), so `ListFilter` plus a loop would walk the data twice. Cost is the same O(C x L) in memory with no DB call. Result and order are identical (Q2/Q3 order kept). If the reviewer prefers `ListFilter`, tell me and I will restage; no contract change either way.
2. Review finding **F7 applied**: `oml`'s own rule says lists are assigned **by reference** (`logic-rules.md`: "copy with ListDuplicate()"). So each calculator gets its lists through `ListDuplicate` of the local working lists, and the working lists are cleared (`ListClear`) only **before** being refilled, never after being appended into the result. The `CalculatorItem` struct is still reused (scalars and these two list references are overwritten each iteration; no list that was already appended is mutated). `Transformations` of every item still points to the same empty list created with `CalculatorItem`: harmless in S2 (never written); **S3 must apply the same duplicate pattern** before filling it.
3. Aggregate output names are explicit (`CapabilityId`, `CapabilityName`, `KpiId`, `KpiName`) to avoid the default group names `Id`/`Name`.

### For the reviewer (S2)
- Check F7: no list is mutated after being appended (`ClearCapabilityItems`/`ClearKpiItems` run before the loops; `AssignChildLists` takes the `ListDuplicate` outputs). QA must use at least 2 calculators with different capabilities/KPIs (2.Q) and one with none (`[]`).
- Q2/Q3: grouped aggregates have no pre-group sort; the order is in "order groups by" (`CalculatorId`, name, id). Names are compared by the database collation (R7). Check the filters are on the link and on the child (BR7), never on the calculator.
- Group By without aggregate functions acts as DISTINCT (Q16). The Max Records applies to the grouped rows.
- The tripwire message uses `If()` to name the level; confirm the text is acceptable.
- No `oml` gap found. Known tooling note: the output of `ListDuplicate` is `DuplicatedList`.
- The extra FK-type references listed above (F4 precedent; accept or reject).

### Notes for QA (S2)
- After the BL is published (v3 expected), `oml studio versions CVP_CalculatorCatalog_BL`. Deploy marker: the General log line of module `CalculatorCatalog` after the first API call shows non-zero `... capability links, ... KPI links` (S1 always wrote `0 capability links, 0 KPI links`). Natural data: 56 capability links (48 distinct items, 8 links to 6 inactive capabilities left out), 53 KPI links (test-data.md).
- Test: capabilities and kpis filled, active link and active child only, distinct, ordered by name then id, no children gives `[]`, two calculators with different lists (F7), empty name gives `null` through the API's `OnResponse` (the BL returns an empty string), S1 scenarios re-run. Fixture F3 (duplicate or inactive links) is still needed from the developer for S2-05 and S2-07.
- Tripwire: `CalculatorCatalog_MaxRecords` = 1 still gives the generic 500; reset to 10000 afterwards.

## Deviations from design
None in behaviour (F3 pending developer decision, see the follow-up section). Two details to know (neither changes the contract):
1. The log line reports elapsed time in **seconds** (`DiffSeconds`), not milliseconds: the platform has no millisecond difference function. Counts are as designed. If ms are wanted for the Q6 baseline, the design needs a decision (QA can use the integration log duration, design §14).
2. The tripwire uses `Length = Site.CalculatorCatalog_MaxRecords` exactly as in the design.

## TrueChange status
0 errors. 1 warning: `PublicServerAction` (rule 7) on `GetCalculatorCatalog`, justified (design §4.2: consumed by `CVP_ExternalInterface`). The (System) reference warnings from `oml apply` (`LogMessage`, `ListAppend` added from the tutorial module) clear when Studio refreshes the reference.

## Manual steps remaining
1. **Make the user exception `CatalogUnavailable` public and give it a description in Service Studio.** `oml` 2.6.0 cannot set Public or Description on a user exception (`IUserException` only has `Name`; verified with `edits.set`). Without it `CVP_ExternalInterface` cannot reference it (task 1.7). Do it during the merge of this slice, before publishing. Suggested description: "The calculator catalogue is temporarily unavailable (AIPI-5). Raised when a level reaches CalculatorCatalog_MaxRecords or by the API's kill switch / handler; the fixed message hides internals." Gap to record in `docs/oml-command-matrix.md` (follow-up F3, governed PR).
2. Task 1.I (`oml install`) after `os-reviewer` APPROVED; the developer merges and publishes.

## Deployment notes
- Publish order S1: `CVP_CalculatorCatalog_BL` first, then `CVP_ExternalInterface` (tasks 1.6 to 1.P2).
- Site property `CalculatorCatalog_MaxRecords` = 10000 (right in every environment). No roles, no data migration.
- Nothing calls `GetCalculatorCatalog` yet: publishing the BL alone has no runtime effect.

## Notes for QA
- Nothing is testable at HTTP level until `CVP_ExternalInterface` publishes the `Calculators` API. After the BL publish, `oml studio versions CVP_CalculatorCatalog_BL` should show v2.
- Deploy marker (a string that exists only in the new compiled module): `Catalogue built:` / `reached CalculatorCatalog_MaxRecords` in the General log of module `CalculatorCatalog` after the first API call.
- C3 tripwire test: set `CalculatorCatalog_MaxRecords` = 1 in Service Center, expect the generic 500, then **reset to 10000**.

## For the reviewer (os-reviewer)
- Public exception: not public yet (manual step 1); check it after the merge.
- The extra weak references `CVP_VF_Channel_CS` and `CVP_VF_Journey_CS` are entity-type dependencies of `Calculator` (`EngagementChannelId`, `JourneyEventId`), added by the model when importing `Calculator`. Not in the design's list for S1; both are Core `_CS`, weak, no cycle risk expected (same app family as the VF modules). Decide whether to accept; the design's reference list should say so.
- `Item` (CalculatorSTRUCT local) is reused across loop iterations: safe in S1 (only scalar fields are assigned). From S2 the list attributes must be reset per iteration (design assembly builds each item's lists from `ListFilter`).
- The flow ends with the log line on the success path only; the tripwire path ends in the raise.
- Aggregate `GetCalculators` is "with or without" CalculatorStatus; the `Status` text is empty when there is none (the API's `OnResponse` turns it into `null`, task 1.7).
- oml learning: `references.elements` order matters for static entities used in a join (`["CalculatorStatus", "Calculator"]` works; the reverse gives `ExpressionUnknownObject`).

## Knowledge base
No KB change yet: the KB is updated at the end of the feature (task 5.1), after the model is published.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| OTHER | Public server actions of a service module grouped in folder `<Concept>APIs` | CVP_CalculatorCatalog_BL → `CalculatorCatalogAPIs` | 1 (applied from the design) | Matches TC-OTHER-01 |
| OTHER | User exception named without the `Exception` suffix | CVP_CalculatorCatalog_BL → `CatalogUnavailable` | 1 (design) | Matches the naming of TC-OTHER-02 (`<Reason>`, no suffix) |
| INT | Contract structures with `STRUCT` suffix and children `<Parent><Child>STRUCT` | CVP_CalculatorCatalog_BL → CalculatorCapabilitySTRUCT, CalculatorKPISTRUCT | 6/6 new | Matches TC-INT-01 |
| other | none else new | | | |

## Decision F3 (2026-12-17)
Paulo accepted that the General-log line gives the elapsed time in whole seconds (DiffSeconds): the platform has no millisecond difference. Q6 timings come from the integration log (milliseconds). Design §4.2 to be corrected in the next design edit.

## Install of S1 BL (2026-12-17)
os-reviewer Review 1 and 1b: APPROVED WITH COMMENTS. `oml install` of s1b over CVP_CalculatorCatalog_BL.v1.oml done; backup `CVP_CalculatorCatalog_BL.v1.oml.20261217-111205.bak` (scratchpad oml folder). Paulo decided (2026-12-17) to publish the BL before the S0 baseline: nothing references the BL, so no existing behaviour changes; the baseline is still mandatory before publishing CVP_ExternalInterface. The file was opened in Service Studio for the developer's Compare-and-Merge (checklist M1-M9 in 07-review.md; M5 mandatory).

## S1, CVP_ExternalInterface half: STOPPED at the M5 check (2026-12-17)
Status: **nothing staged for CVP_ExternalInterface.** Stopped on purpose at the instructed verification (step 3).
- Freshness (task 1.6): `oml studio versions CVP_ExternalInterface` = published v122 (Giuliano, 2026-12-15), nothing newer; `oml studio changes --since 2026-12-17` = only `CVP_CalculatorCatalog_BL` v1 and v2; `oml studio tabs` empty. Pulled: `...\scratchpad\oml\CVP_ExternalInterface.v122.oml` and the BL v2 `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217b.oml`.
- **Blocker:** `oml spec check spec/s1-ei-spec.json --module CVP_ExternalInterface.v122.oml` answers `element 'CatalogUnavailable' is not public` (BL v2). `oml studio search CatalogUnavailable` also finds nothing (it cannot show exceptions). Two possible causes, and oml cannot tell them apart: (a) M5 was not done in Studio before the BL publish; (b) oml cannot see a public user exception at all (`oml spec references` says "User exceptions require a public shareable contract; Service Studio 11.55.92 does not expose one"; the same message appears for `InvalidAPIKey` in `CVP_REST_BL` and `CalculatorNotFound` in `CVP_VF_Calculator_CS`, whose public state I did not verify). The six structures and `GetCalculatorCatalog` pass the check.
- Spec kept: `spec/s1-ei-spec.json` (full intent: reference, site property `Calculators_IsEnabled`, API `Calculators` with `CalculatorsGetList`, kill switch, `AllExceptions` handler, `OnResponse`, settings, delete of `ValueFramework`). Not applied.
- **Dry run in scratch only (not for install):** same spec with `CatalogUnavailable` replaced by a throw-away local exception `DryRunOnlyException`, `--user-approved` for the delete: `saved: true`, newErrors 0, newWarnings 0; `oml check --diff` introduced 0, fixed 0; `oml review`: 4 added (reference to the BL, API `Calculators`, site property, the dry-run exception), 1 removed (`ValueFramework`, risk rule 3 = the approved delete), ConnectedInsights untouched (Custom auth, Allow, DontSend, Internal Yes read back unchanged). Files `dry4b.staged.oml` etc. in the scratchpad.
- **Task 1.8, what oml accepted (read back with `oml query`):** Authentication None, Internal Access No, HttpSecurity SSL, ShowDocumentation Yes, DefaultValueBehavior Send, Description, CORS. **Nothing refused so far**, so no manual REST step is expected.
- **Findings for design (divergence, needs a decision before the real apply):**
  1. `CrossSiteRequests` accepts only `Allow` / `Restrict`. Design "Deny" = **`Restrict`** (terminology only).
  2. Exposed `HTTPResponse` in `OnResponse` has **`ResponseText` but no `StatusCode`** (`Response.StatusCode`, `Status`, `Headers`, `Body` all unknown). The "only status 200" condition of design §4.3 / ADR-03 cannot be written. The draft rewrites every body (`CustomizedResponse = Response`, `ResponseText = Replace(...)`). On the 500 body (`{"Errors":["..."],"StatusCode":500}`) nothing matches `":""`, so the effect is nil; but the design text must say it. Whether `OnResponse` even runs for error responses is for QA (task 1.Q).
  3. The REST API Description is set with `edits set Description` (the `restServices` spec key has no `description`).
- Decision needed from Paulo, in this order: (a) is `CatalogUnavailable` really public in Studio (open BL v2, Exceptions folder)? If not, set Public + description and publish BL v3, then re-run the check. (b) If it is public but oml cannot see it, the reference cannot be created through oml: gap for the matrix (F3); options are the developer adds the reference in Studio during the merge, or the API raises a local exception of `CVP_ExternalInterface` (design change). (c) Accept finding 2 as a design edit.
- Not run: `oml install`, `oml publish`, `oml studio open`. No Studio MCP used.

## Use of Service Studio's MCP server (read only), 2026-12-17
Why: `oml spec check --module` says `CatalogUnavailable` is not public and `oml studio search` cannot index user exceptions (oml tried first). With Paulo's OK, Claude opened `CVP_CalculatorCatalog_BL` (`oml studio open`) and read `getException` / `getUserExceptions` on it. Result: the model API returns only `CreateUserException("CatalogUnavailable")`; it exposes neither the Public flag nor the Description of a user exception. So neither oml nor the MCP can show it. Tab closed (mine, saved).

## S1, CVP_ExternalInterface half: STAGED (2026-12-17, design v0.4 approved by Paulo; supersedes the "STOPPED" section above)
- Freshness re-run: published still **v122**, `oml studio changes --since 2026-12-17` only the BL v1/v2, `oml studio tabs` empty. Same pull used.
- Spec: `spec/s1-ei-spec.json` (v0.4: BL reference = `GetCalculatorCatalog` + six structures, **not** `CatalogUnavailable`; local exception `CalculatorCatalogUnavailable`; handler and kill switch raise it; CORS `Restrict`).
- **Staged**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_ExternalInterface.s1.staged.oml` (source v122.oml). Review report: `...\scratchpad\oml\CVP_ExternalInterface.s1.review.md`.
- `oml spec check --module` ok. `oml apply --user-approved` (only for the approved ValueFramework delete): saved true, newErrors 0, newWarnings 0. `oml validate`: 0 errors, 1 warning (v122 itself has 2). `oml check --diff`: introduced 0, fixed 0.
- `oml review`: added 4 (exception `CalculatorCatalogUnavailable`, API `Calculators`, site property `Calculators_IsEnabled`, reference `CVP_CalculatorCatalog_BL`), removed 1 (`ValueFramework`, 1 method, risk rule 3 = the approved delete), changed 0. ConnectedInsights read back unchanged (Custom, Internal Yes, Allow, DontSend, SSL, OnAuthentication). Folder `BusinessValueCalculators` left as is.
- Calculators read back: Authentication None, Internal Access No, SSL, docs Yes, Send Default Values (Send), CORS Restrict, callbacks only `OnResponse`. Method flow: If `Site.Calculators_IsEnabled` then `GetCalculatorCatalog` and assign Response, else raise `CalculatorCatalogUnavailable`; handler All Exceptions raises it with the fixed message (Log Error / Abort set to defaults of the model, to be checked by the reviewer). `OnResponse`: `CustomizedResponse = Response`, then `ResponseText = Replace(Response.ResponseText, """:""""", """:null")`.
- Deviation (within v0.4): the exception has **no description** (oml cannot set it; nice-to-have, can be added in Studio at the merge).
- Manual Studio steps: none required. Optional: description on `CalculatorCatalogUnavailable`; Public/description of the BL's `CatalogUnavailable`.
- For the reviewer: check the handler's Log Error = Yes and Abort Transaction = Yes (`oml describe` does not show them); the diff is exactly the five items above; the staged `CalculatorCatalogUnavailable` is the only exception raised, so the BL exception is caught by AllExceptions; QA must check whether `OnResponse` runs on error bodies.
- Not run: `oml install`, `oml publish`, `oml studio open`.

## Review 2 follow-up: staged file s1b of CVP_ExternalInterface (2026-12-17)
os-reviewer: APPROVED WITH COMMENTS on the s1 file. F9 and F10 applied as a **new** staged file; the reviewed s1 is kept.
- **s1b**: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_ExternalInterface.s1b.staged.oml`; spec `spec/s1b-ei-spec.json` (= s1 spec plus three `edits.set`). Freshness re-run first: still v122, no newer change, no tab open.
- F9: description on `CalculatorsGetList` and on its output `Response` (Swagger text). F10: freshness note (5 minutes from S4, not cached until then) and the pointer to `docs/calculators-api-v1.md` added to the `Calculators` description.
- `oml apply` from v122 (`--user-approved` for the ValueFramework delete): saved true, newErrors 0, newWarnings 0. `oml check --diff`: introduced 0, fixed 0. `oml review` v122 vs s1b: added 4, removed 1 (ValueFramework, the approved delete), changed 0, same as s1.
- Proof s1 vs s1b: `oml inspect --own`, `describe CalculatorsGetList` and `describe OnResponse` are identical; a ModelQL comparison of API settings, descriptions, exceptions and site properties differs only in the `Calculators` API description and the `CalculatorsGetList` description (the output description is set; read-back below). `oml review s1 s1b` would say "recreated" (new keys), not a content difference.
- Not run: `oml install`, `oml publish`, `oml studio open`.


## Developer notes (F37, 2026-12-17)
- Lists returned by `GetCalculatorCatalog` (for example `Capabilities`, `Kpis`, `Transformations`, `Benchmarks` of each item) are built once and, with the 5-minute action cache, may be shared between calls on the same server. **Future BL consumers must not modify the returned lists in place** (no `ListAppend`, `ListClear` or assignment into them); copy with `ListDuplicate` first. Inside the BL, every list is duplicated before it is assigned and never mutated after being appended (F7, F22, F24).

## Acceptances recorded (2026-12-17, Paulo)
- **F36** (`deep-nesting`, low, 5 levels, limit 4) accepted for v1.
- **F35**: 3.P2 (republish `CVP_ExternalInterface`) and 3.Q (QA S3) are covered by 4.P2 and 4.Q on BL v4/v5; S3 is accepted.
- F33, F34, F37, F38 fixed in the consumer doc and in this log.


## Knowledge base changes (task 5.1, 2026-12-17)
Facts only; inferred or unverified items are marked in the files. Model wins; sources: published models read with `oml`, the QA runs of this feature.
| KB file | Change |
|---|---|
| `02-apps/cvp-core-rest.md` | New section 10: module `CVP_CalculatorCatalog_BL`, REST API `Calculators` (settings, no authentication, kill switch, `OnResponse`), authentication per API, CORS runtime (DEF-01), `ValueFramework` stub deleted, republish rule (DEF-02), measured performance |
| `00-landscape.md` | CVP Core REST row lists `CVP_CalculatorCatalog_BL` and the `Calculators` API |
| `03-integrations.md` | New row "Calculators REST (AIPI-5)" |
| `01-data-model/CVP_VF_Relationships_CS.md` | v265, 33 entities, no reference to `CVP_BenefitAnalysis_CS`, link entities: mandatory audit fields, `Is_Active`, delete rules, no unique index |
| `01-data-model/CVP_VF_Capability_CS.md` | `Capability.Name` optional |
| `01-data-model/CVP_VF_BusinessPerformance_CS.md` | `NumberFormatId`, `NumberPrecisionId`; KPI = PerformanceMetric in the API |
| `01-data-model/CVP_Benchmark_CS.md` | Decimal(37,8), optional FKs, no unique index, 201/179 rows, 90 of 179 not returned, whole-percent scale |
| `01-data-model/CVP_System_CS.md`, `CVP_VF_Transformation_CS.md`, `CVP_VF_Calculator_CS.md` | NumberFormat / NumberPrecision labels; Transformation attributes; Calculator data counts and the FK-type references |
| `02-apps/cvp-core-benchmark.md`, `02-apps/cvp-core-value-framework.md` | Core cycle broken in Dev since 2026-12-08 (PROD not verified); `GetBusinessImpactLevelsForTransformation` has no `Is_Active` filter and no sort; new read-only consumer |
| `04-glossary.md` | AIPI-5 terms (Calculators API, KPI in the API, natural tag order, tripwire, whole-percent scale) |
| `05-open-questions.md` | New #34 to #38 (BR5 90 of 179, A15, R15, ADR-01/02/03 review, CORS runtime) and three answers (cycle, percent scale) |
Also in the project: `CLAUDE.md` modules table (task 1.D2) and `docs/calculators-api-v1.md` section 7 (task 4.D1, QA numbers). `regression.md` already indexes every scenario (no change). Not changed (governed, separate PRs): `.claude/` team conventions (F5), `docs/oml-command-matrix.md` (F3), os-standards section 7 (F2).

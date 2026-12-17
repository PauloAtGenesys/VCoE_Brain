# AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks — Technical Design

Status: Approved
Version: 0.7
Approved by: Paulo Resende (developer) — 2026-12-17 (in conversation), v0.7 transformation ordering (implements his explicit request of 2026-12-17). Earlier: v0.6 approved 2026-12-17 (DEF-02 correction); v0.5 approved 2026-12-17 (DEF-01 wording); v0.4 approved 2026-12-17; v0.3 approved 2026-12-17 (incl. deletion of the ValueFramework stub, R12); v0.2 approved 2026-12-16.
Based on: 01-spec.md v0.1 (approved 2026-12-15, defaults for Q14–Q17); transformation ordering from Paulo's decision of 2026-12-17 (spec v0.5, os-analyst)
Author: os-architect (advisor). The developer decides.

## Change history
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-15 | First draft: new app + `CVP_CalculatorCatalog_API` |
| 0.2 | 2026-12-15 | The developer chose CVP Core REST / `CVP_ExternalInterface`. Re-checked the model (published v122). **Hybrid**: a new REST API `Calculators` in `CVP_ExternalInterface` (thin, S1 only) over a new Core read module `CVP_CalculatorCatalog_BL` in the CVP Core REST app (all query logic, S1–S4). Overlap with Giuliano's new `ValueFramework` API (v121/v122, today) flagged as blocking coordination. See §17. |
| 0.3 | 2026-12-17 | R9 closed: Paulo spoke with Giuliano, who had not started an implementation. Paulo's decision (2026-12-17): **delete** the `ValueFramework` REST API stub (method `BusinessValueCalculatorsGetActiveList`) from `CVP_ExternalInterface` in S1. BR4 unchanged; hybrid unchanged. Re-checked published v122: nothing in the model references the stub. Touch list, R9/R10, LifeTime note, review/QA checks and §16 updated. |
| 0.4 | 2026-12-17 | Tool limits found in S1 (checked 2026-12-17): (1) neither `oml` nor the Studio MCP can read or set Public/Description of a user exception, so the `Calculators` API **does not reference** the BL's `CatalogUnavailable`; it raises a **local** user exception `CalculatorCatalogUnavailable` of `CVP_ExternalInterface` with the same message (500 body unchanged). Making the BL exception public (review M5) becomes optional. (2) CORS "Deny" = oml's `Restrict` (wording). (3) `OnResponse` cannot see the HTTP status: it rewrites every body; harmless for the 500 body; QA checks in S1 whether it runs on error responses. (4) The API description is set with `edits.set Description` (the `restServices` key has no description). Approved by Paulo Resende 2026-12-17. |
| 0.5 | 2026-12-17 | DEF-01 (S1 QA, accepted by Paulo 2026-12-17): the model sets CORS `Restrict`, but the platform answers `Access-Control-Allow-Origin: *` at runtime (to any request with `Origin` and to OPTIONS; ConnectedInsights with Allow behaves the same). **CORS is not a working mitigation**; the setting stays `Restrict` in the model. Remaining mitigations: GET only, no inputs, HTTPS, bounded cost, cache (S4), kill switch, monitoring. Risk accepted with BR4. Confirmed: S2 changes `CVP_CalculatorCatalog_BL` only, not `CVP_ExternalInterface`. Wording only, no model change. |
| 0.6 | 2026-12-17 | DEF-02 (S2, confirmed 2026-12-17): the strong reference `CVP_ExternalInterface -> CVP_CalculatorCatalog_BL` means that after a BL publish the consumer is shown as **(outdated)** in Service Center and **keeps running the old BL** until it is republished (seen: BL v3 published, the API still returned 0 capabilities/KPIs until `CVP_ExternalInterface` was 1-Click published; its version number stayed v123). Correction: **every BL publish (S2, S3, S4) is followed by a republish of `CVP_ExternalInterface`** (or Publish All Consumers). The republish recompiles but does not change ConnectedInsights; QA smoke-tests it each time. The first call after a publish is slow (about 3 s). The contract is unchanged. Approved by Paulo Resende 2026-12-17. |
| 0.7 | 2026-12-17 | Transformation order changed by Paulo (2026-12-17, explicit request): natural tag order (text prefix case-insensitive, then trailing number numerically, then Id; empty first; no trailing number after the numbered of the same prefix *[ASSUMPTION]*). Implemented in memory: Q4 sorts by CalculatorId, Id only, then one `ListSort` by the new private server function `BuildTransformationSortKey` (K10, D4, R15). Aggregate kept (DISTINCT, Max Records, tripwire), no Advanced SQL, no extra round trip, contract and signature unchanged. The staged S3 (`s3`, not published) is replaced by `s3b`. Approved by Paulo Resende 2026-12-17. |

## 0. Touch list
| Module | Layer | Elements (new / changed) | Change | Public? |
|---|---|---|---|---|
| **CVP_ExternalInterface** (existing, app CVP Core REST; **shared module**, last changed by giuliano.da_silva v121–v122 on 2026-12-15) | Core by name; acts as the API entry point (nothing references it: 0 consumers) | **New** REST API `Calculators` (Authentication None, HTTPS, CORS `Restrict` ("Deny"), documentation on, Send Default Values on, Description set with `edits.set`), method `CalculatorsGetList` GET `/v1/calculators`, callback `OnResponse` (of this API only); **local user exception `CalculatorCatalogUnavailable`** (v0.4); site property `Calculators_IsEnabled` (Boolean, default True); new reference `CVP_CalculatorCatalog_BL` (`GetCalculatorCatalog` and the six structures only; **not** its exception) | New, **S1 only** | Exposed REST (external contract). Existing `ConnectedInsights` API **unchanged** |
| | | **Delete** (S1, approved by Paulo on 2026-12-17): REST API `ValueFramework` with its method `BusinessValueCalculatorsGetActiveList` (empty flow, Text output `BusinessValueCalculatorsJSON`) and its own `OnAuthentication`. Also the empty folder `BusinessValueCalculators` (part of the stub; **delete only if Paulo confirms it in the S1 review**, otherwise leave it). Verified in published v122 (2026-12-17 pull): no element in the model calls or references them (`oml find`, `oml find --text`); exposed REST methods cannot be referenced by other modules (`oml studio search`: no public element); **external HTTP callers are unknown**, but the method is an empty stub published on 2026-12-15 that returns nothing | Deleted, **S1 only** | Exposed REST removed (external URL `/CVP_ExternalInterface/rest/ValueFramework/...` stops answering) |
| **CVP_CalculatorCatalog_BL** (new Service module in the **CVP Core REST** app) | Core | Public server action `GetCalculatorCatalog` (S1, changed S2–S4); aggregates `GetCalculators` (S1), `GetCalculatorCapabilities` + `GetCalculatorKPIs` (S2), `GetCalculatorTransformations` (S3), `GetTransformationBenchmarks` (S4); private server function `BuildTransformationSortKey` (S3, v0.7, Function = Yes); public structures `CalculatorCatalogSTRUCT`, `CalculatorSTRUCT`, `CalculatorCapabilitySTRUCT`, `CalculatorKPISTRUCT`, `CalculatorTransformationSTRUCT`, `TransformationBenchmarkSTRUCT` (all in S1, JSON names set); user exception `CatalogUnavailable` (Public/Description optional, v0.4: tools cannot set them; not referenced by the API); site property `CalculatorCatalog_MaxRecords` (Integer, 10000) | New S1, changed S2–S4 | Yes: action, structures (consumer: CVP_ExternalInterface only) |
| | | References (all **weak**, entities only): S1 `CVP_VF_Calculator_CS` plus `CVP_VF_Channel_CS` and `CVP_VF_Journey_CS` (added by the model as the FK types of `Calculator`: `EngagementChannelId`, `JourneyEventId`; not queried; found at S1 implementation, review F4). S2-S4 may add similar FK-type references when a queried entity has foreign keys to other modules; S2 `CVP_VF_Relationships_CS`, `CVP_VF_Capability_CS`, `CVP_VF_BusinessPerformance_CS`; S3 `CVP_VF_Transformation_CS`, `CVP_System_CS` (NumberFormat); S4 `CVP_Benchmark_CS` | New references | n/a |
| `projects/ai-platform-integration/docs/calculators-api-v1.md` (repo) | n/a | Consumer documentation | New (S1, completed in S4) | n/a |
| `projects/ai-platform-integration/CLAUDE.md` (repo) | n/a | Applications and modules table (CVP Core REST: CVP_ExternalInterface, CVP_CalculatorCatalog_BL) | Changed (S1) | n/a |
| KB (repo, by os-developer) | n/a | `02-apps/cvp-core-rest.md` (new module, new API; the `ValueFramework` stub of v121–122 and its deletion in S1), corrections in §15 | Changed | n/a |

Read only (no change): `CVP_VF_Calculator_CS`, `CVP_VF_Capability_CS`, `CVP_VF_BusinessPerformance_CS`, `CVP_VF_Transformation_CS`, `CVP_VF_Relationships_CS`, `CVP_System_CS`, `CVP_Benchmark_CS`, `CVP_REST_BL`, `CVP_REST_CS`.

## Architecture decisions in this design
| ADR | Decision | Status |
|---|---|---|
| [../../adr/01-open-calculators-api-without-authentication.md](../../adr/01-open-calculators-api-without-authentication.md) | D1: the v1 endpoint has no authentication (BR4); departs from os-standards §6 and TC-INT-01; mitigations | Accepted — pending team review |
| [../../adr/02-calculator-catalog-api-module-placement.md](../../adr/02-calculator-catalog-api-module-placement.md) | D2 (v0.2): a thin REST API `Calculators` in `CVP_ExternalInterface` over a new Core read module `CVP_CalculatorCatalog_BL` in CVP Core REST | Accepted — pending team review |
| [../../adr/03-typed-json-contract-with-nulls.md](../../adr/03-typed-json-contract-with-nulls.md) | D3: typed structures, Send Default Values on, empty text turned into `null` in `OnResponse` | Accepted — pending team review |

## 1. Summary & Key Decisions
One open, read-only `GET https://<env host>/CVP_ExternalInterface/rest/Calculators/v1/calculators` returns `{ "calculators": [...] }` as typed JSON. It is built from **five set-based aggregates** (one per level: calculators, capabilities, KPIs, transformations, benchmarks), whatever the number of calculators, and put together in memory. Never one query per calculator or transformation.

| # | Decision | Why |
|---|---|---|
| K1 | **Hybrid (ADR-02 v0.2):** a new REST API `Calculators` in `CVP_ExternalInterface`, holding only the contract settings, the method, `OnResponse` and the kill switch. All query and assembly logic lives in a new Core module `CVP_CalculatorCatalog_BL` in the same app. | The developer's choice of CVP Core REST is honoured. `CVP_ExternalInterface`'s **model** is changed only in S1, so the merge risk with other work is small. But it is **republished after every BL publish** (S2–S4, no model change; DEF-02, v0.6). The 20-reference API module does not grow by 3 more Core references. §7 is respected (no logic in the API). |
| K2 | **Weak references only** from the BL (entities and static entities). One strong reference, `CVP_ExternalInterface -> CVP_CalculatorCatalog_BL`, inside the same app. | Producers can publish freely. **Correction v0.6 (DEF-02):** with this strong reference, a BL publish leaves `CVP_ExternalInterface` *(outdated)* and running the old BL until it is republished, even with an unchanged signature. So each BL publish is followed by **republish `CVP_ExternalInterface`** (1-Click Publish, no model change, or *Publish All Consumers* when publishing the BL). |
| K3 | **The `Calculators` API is separate from `ConnectedInsights` and `ValueFramework`.** Authentication, `OnAuthentication`, CORS, documentation and Send Default Values are **per REST API** (verified: each API has its own `OnAuthentication` callback). | That is how BR4 (no auth) can coexist with the API-key APIs in the same module without touching them. |
| K4 | **No business logic in the API layer.** The BL only filters on `Is_Active`, orders, deduplicates and maps: no calculation, no write. | os-standards §7. |
| K5 | **Typed contract** (A12): the BL's public structures with camelCase *Name in JSON*, used directly as the REST output (no mapping layer). **Send Default Values = Yes on the `Calculators` API only**, so `[]`, `0` and `false` are always sent. Empty text becomes **`null`** in that API's `OnResponse` (R1-AC4) (ADR-03). | The other APIs of the module use *DontSend* (verified) and stay as they are. JSON names in a Core module are accepted: the BL is a dedicated read model of this contract (ADR-02). |
| K6 | **Versioning in the path** `/v1/calculators`. A breaking change is a new method `/v2/calculators` with its own `...V2STRUCT` structures. v1 stays until the consumer has moved. | os-standards §6. Spec §8: adding a field is allowed in v1. |
| K7 | **Errors without internals** (C3): every exception gives HTTP 500 with the platform body `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}`. The detail goes to the Service Center error log only. | Spec §7, A11. |
| K8 | **Load and abuse mitigations** for the open endpoint (ADR-01): GET only and no inputs, HTTPS only, bounded cost (5 queries, max-records tripwire), 5-minute result cache (S4), kill switch site property, monitoring. **CORS is not one of them** (v0.5, DEF-01: the model sets `Restrict`, the platform returns `Access-Control-Allow-Origin: *`). | BR4 accepted risk. |
| K10 (v0.7) | **Transformation order = natural tag order** (Paulo, 2026-12-17): text prefix (case-insensitive), then the trailing number **numerically** (TR.2 before TR.10), then Id; empty Tag first; a tag without a trailing number after the numbered ones of the same prefix *[ASSUMPTION]*. Done **in memory**: Q4 stays an aggregate (DISTINCT, Max Records, tripwire unchanged) and one `ListSort` by a private server function `BuildTransformationSortKey` orders it before the assembly. No Advanced SQL, no extra round trip, contract and signature unchanged. Replaces the Q17 "by Tag as text" order. | §4.2 Transformation order. |
| K9 | **Q14–Q17 defaults** applied as approved: no precision field (Q14); benchmark items have no id and are ordered by row Id (Q15); capabilities, KPIs and transformations distinct per calculator (Q16, extended to transformations, see §13); empty Tag first, ties by Id (Q17/A15). | Spec §11. |

## 2. Architecture Canvas Placement
| Module | Layer | New / existing | Responsibility |
|---|---|---|---|
| CVP_ExternalInterface (app CVP Core REST) | Core by name; in practice the top entry point (0 consumers in Dev, verified) | Existing, new API `Calculators` | REST contract v1, kill switch, error masking, null rewriting. No queries. |
| CVP_CalculatorCatalog_BL (app CVP Core REST) | Core | New | Read model: 5 aggregates, assembly, tripwire, cache, logging. No writes. |
| CVP_VF_Calculator_CS | Core | Existing (read) | Calculator, CalculatorStatus |
| CVP_VF_Capability_CS | Core | Existing (read) | Capability |
| CVP_VF_BusinessPerformance_CS | Core | Existing (read) | PerformanceMetric (KPI) |
| CVP_VF_Transformation_CS | Core | Existing (read) | Transformation |
| CVP_VF_Relationships_CS | Core | Existing (read) | CapabilityCalculator, CalculatorPerformanceMetric, CalculatorTransformation |
| CVP_Benchmark_CS | Core | Existing (read) | TransformationBenchmark |
| CVP_System_CS | Core | Existing (read) | NumberFormat (static) |

```mermaid
flowchart TD
  Consumer["Claude skills (external, HTTPS)"] -->|GET /v1/calculators| EI
  subgraph REST["CVP Core REST app"]
    EI["CVP_ExternalInterface (new API Calculators; existing API ConnectedInsights; ValueFramework stub deleted in S1)"]
    API["CVP_CalculatorCatalog_BL (new)"]
    RBL["CVP_REST_BL (existing)"]
  end
  EI -->|strong: GetCalculatorCatalog| API
  EI -.existing.-> RBL
  subgraph CORE["Core layer (existing, read only, weak references)"]
    CALC["CVP_VF_Calculator_CS"]
    CAP["CVP_VF_Capability_CS"]
    BP["CVP_VF_BusinessPerformance_CS"]
    TR["CVP_VF_Transformation_CS"]
    REL["CVP_VF_Relationships_CS"]
    BEN["CVP_Benchmark_CS"]
    SYS["CVP_System_CS"]
  end
  API --> CALC
  API --> CAP
  API --> BP
  API --> TR
  API --> REL
  API --> BEN
  API --> SYS
```
Only downward edges are added (the BL's edges to the 7 Core producers, and `CVP_ExternalInterface -> CVP_CalculatorCatalog_BL`). Real current references (published, 2026-12-15):
- `CVP_ExternalInterface` (v122) already references `CVP_VF_Relationships_CS`, `CVP_VF_Capability_CS`, `CVP_VF_BusinessPerformance_CS`, `CVP_System_CS` and `CVP_REST_BL` (it no longer references `CVP_REST_CS`, removed in v121/122). **It has 0 consumers.** With the hybrid it gains one reference only (the BL).
- `CVP_CalculatorCatalog_BL` is referenced only by `CVP_ExternalInterface`. None of its 7 producers references CVP Core REST: `CVP_Benchmark_CS` references only VF `_CS` modules (Calculator, Channel, Measure, Transformation, Relationships, stale ExperienceJourney), and `CVP_VF_Relationships_CS` references VF, System, CompetitiveIntel, CustomerStory, Knowledge, Salesforce and ValueProposition `_CS`. **No path leads back, so no module cycle and no app cycle.** The new reference to `CVP_Benchmark_CS` is the only new app-level edge (CVP Core REST -> CVP Core Benchmark). It does not touch `CVP_Benchmark_BL` or `CVP_BenefitAnalysis_CS`, which are on the known cycle path.
- Alternative "build everything inside `CVP_ExternalInterface`": adds `CVP_VF_Calculator_CS`, `CVP_VF_Transformation_CS` and `CVP_Benchmark_CS` (23 Core references). Equally cycle-free, but more coupling (§17).

**Cycle status (model, 2026-12-15):** the published `CVP_VF_Relationships_CS` (v265, 2026-12-10) **no longer references `CVP_BenefitAnalysis_CS`**. `CalculatorKPIReconciliation` and `BenefitAnalysisKPIReconciliation` moved to `CVP_BenefitAnalysis_CS` on 2026-12-08. So the module-level cycle `Benchmark_BL -> Benchmark_CS -> VF_Relationships_CS -> BenefitAnalysis_CS -> Benchmark_BL` described in the KB is **broken at the `VF_Relationships_CS -> BenefitAnalysis_CS` edge** in Dev. The full graph was not re-run (`oml architecture` on all modules is a KB refresh task). Either way, this design does not depend on it.

## 3. Data Model
**No entity, attribute, index, static record or data migration is created or changed** (spec §6). This is a read model over existing entities, verified in the published model on 2026-12-15:

| Entity (module) | Attributes used | Verified facts relevant to the design |
|---|---|---|
| Calculator (CVP_VF_Calculator_CS) | Id, Name (Text 500, mandatory), Description (Text 1024, optional), CalculatorStatusId (optional), Order (Integer, mandatory, default 0), Is_Active (mandatory, default True) | status can be empty, so `status: null` (A10) |
| CalculatorStatus (static) | Label | Idea, Draft, Production, Deprecated (Order 3 like Production), Deprecation (inactive), Deletion (label "Marked for Deletion", inactive). Labels are returned as they are, inactive ones too (BR1). |
| Capability (CVP_VF_Capability_CS) | Id, Name (Text 128, **optional**), Is_Active (mandatory, default True) | a capability name can be empty, so `name: null` (R1-AC4 applies) |
| PerformanceMetric (CVP_VF_BusinessPerformance_CS) | Id, Name (Text 128, optional), Is_Active (mandatory, default True) | also has NumberFormatId / NumberPrecisionId (not in the KB; not used) |
| Transformation (CVP_VF_Transformation_CS) | Id, Tag (Text 10, optional), Name (Text 256, mandatory), Description (Text 1024), NumberFormatId (**mandatory**), Is_Active (mandatory, default True) | `numberFormat` is never null |
| NumberFormat (CVP_System_CS, static) | Label | Currency, Decimal, Integer, Percentage |
| CapabilityCalculator (CVP_VF_Relationships_CS) | CapabilityId, CalculatorId (both mandatory, delete rule Delete), Is_Active (mandatory, default True) | auto indexes on both FKs; no unique index (duplicates possible, Q16) |
| CalculatorPerformanceMetric | CalculatorId, PerformanceMetricId (both mandatory, Protect), Is_Active (mandatory, default True) | auto indexes on both FKs; no unique index |
| CalculatorTransformation | CalculatorId (mandatory, Delete), TransformationId (mandatory, Protect), Is_Active (mandatory, default True) | auto indexes on both FKs; no unique index |
| TransformationBenchmark (CVP_Benchmark_CS) | Id, CalculatorId, TransformationId (both **optional**, Protect), Conservative / Likely / Optimistic (**Decimal 37,8**, optional), Is_Active (mandatory, default True) | only the platform auto indexes (CalculatorId, TransformationId, CreatedBy, UpdatedBy): **no unique index** on (CalculatorId, TransformationId), so BR9 applies |

```mermaid
erDiagram
  Calculator }o--o| CalculatorStatus : CalculatorStatusId
  Calculator ||--o{ CapabilityCalculator : CalculatorId
  Capability ||--o{ CapabilityCalculator : CapabilityId
  Calculator ||--o{ CalculatorPerformanceMetric : CalculatorId
  PerformanceMetric ||--o{ CalculatorPerformanceMetric : PerformanceMetricId
  Calculator ||--o{ CalculatorTransformation : CalculatorId
  Transformation ||--o{ CalculatorTransformation : TransformationId
  Transformation }o--|| NumberFormat : NumberFormatId
  Calculator ||--o{ TransformationBenchmark : "CalculatorId (optional)"
  Transformation ||--o{ TransformationBenchmark : "TransformationId (optional)"
```
Audit attributes (CreatedBy/On, UpdatedBy/On) are not read and not returned (spec §2, GDPR: no user ids leave the platform).

### Response structures (module `CVP_CalculatorCatalog_BL`, public; used directly as the REST output by `CVP_ExternalInterface`)
Naming follows TC-INT-01 (`STRUCT` suffix, children `<Parent><Child>STRUCT`). Every structure and attribute has a Description (it becomes the Swagger documentation). **Name clash check:** `CVP_ExternalInterface` already has 28 `*STRUCT` structures. None is named like these six, but `oml spec check --module` must confirm it in S1.

| Structure | Attribute | Type | Name in JSON | Source |
|---|---|---|---|---|
| CalculatorCatalogSTRUCT | Calculators | List of CalculatorSTRUCT | `calculators` | |
| CalculatorSTRUCT | Id | Long Integer | `id` | Calculator.Id |
| | Name | Text(500) | `name` | Calculator.Name |
| | Description | Text(1024) | `description` | Calculator.Description |
| | Status | Text(50) | `status` | CalculatorStatus.Label (empty when no status) |
| | IsActive | Boolean | `isActive` | Calculator.Is_Active |
| | Capabilities | List of CalculatorCapabilitySTRUCT | `capabilities` | |
| | Kpis | List of CalculatorKPISTRUCT | `kpis` | |
| | Transformations | List of CalculatorTransformationSTRUCT | `transformations` | |
| CalculatorCapabilitySTRUCT | Id / Name | Long Integer / Text(128) | `id` / `name` | Capability |
| CalculatorKPISTRUCT | Id / Name | Long Integer / Text(128) | `id` / `name` | PerformanceMetric |
| CalculatorTransformationSTRUCT | Id, Tag, Name, Description, NumberFormat | Long Integer, Text(10), Text(256), Text(1024), Text(50) | `id`, `tag`, `name`, `description`, `numberFormat` | Transformation, NumberFormat.Label |
| | Benchmarks | List of TransformationBenchmarkSTRUCT | `benchmarks` | |
| TransformationBenchmarkSTRUCT | Conservative, Likely, Optimistic | Decimal(37,8) | `conservative`, `likely`, `optimistic` | TransformationBenchmark |

Ids are typed **Long Integer** in the contract structures, not Entity Identifiers, so the external contract does not depend on producer entity types. Internal action parameters keep Identifier types (os-standards §2).

## 4. Logic
§4.1 and §4.3 are in `CVP_ExternalInterface` (API `Calculators`). §4.2 is in `CVP_CalculatorCatalog_BL`, folder `CalculatorCatalogAPIs` (TC-OTHER-01). Read only: no write, no transaction.

### 4.1 REST method `Calculators.CalculatorsGetList` (GET `/v1/calculators`), in CVP_ExternalInterface
Name: close to the module's `<Concept>GetActiveList` pattern (TC Observed, REST naming), but without "Active": BR1 returns every calculator.
- Inputs: none. Output: `Response` (`CVP_CalculatorCatalog_BL.CalculatorCatalogSTRUCT`, Send In = Body). Typed, not Text: this differs from the module's existing `<Concept>JSON` Text outputs (TC-INT-01 / REST naming, Observed) on purpose (A12, ADR-03).
- Flow: `If not Site.Calculators_IsEnabled` (site property of CVP_ExternalInterface) then raise the local `CalculatorCatalogUnavailable` (kill switch). Otherwise `CVP_CalculatorCatalog_BL.GetCalculatorCatalog`, then assign `Response`.
- Exception handler **AllExceptions** (Log Error = Yes, Abort Transaction = Yes): raise the **local** user exception `CalculatorCatalogUnavailable` (of CVP_ExternalInterface, v0.4) with the fixed message `"The calculator catalogue is temporarily unavailable. Try again later."`. The original exception (stack, SQL, module) stays in the Service Center error log only. The platform answers 500 with `{"Errors":[<that message>],"StatusCode":500}` (C3). The BL's own `CatalogUnavailable` (tripwire) is not referenced: it propagates as an ordinary exception and is caught by AllExceptions, so the body is the same. The kill-switch raise is also inside the handler's scope, so the result is identical. Name `CalculatorCatalogUnavailable` instead of `CatalogUnavailable`: it avoids an ambiguous name if the BL exception is made public later (TC-OTHER-02 shape kept).

### 4.2 Server action `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT` (public, CVP_CalculatorCatalog_BL)
Public server action (strong reference from CVP_ExternalInterface, same app). The signature is fixed from S1: S2–S4 change only its body, so `CVP_ExternalInterface`'s model never changes after S1. It **must still be republished after every BL publish** (DEF-02, v0.6): the strong reference keeps running the old BL until then.
Responsibility: run the five level queries and assemble the tree. **No DB call inside any loop.** Description: "Builds the full calculator catalogue (AIPI-5, v1 contract): active capabilities, KPIs, transformations and benchmarks per calculator. Read only."

Queries (Aggregates, no Advanced SQL, so there is no SQL injection surface and no SQL Sandbox step). Max Records = `Site.CalculatorCatalog_MaxRecords` on each one:

| # | Aggregate (slice) | Sources and joins | Filters | Group By (distinct) | Sort |
|---|---|---|---|---|---|
| Q1 | `GetCalculators` (S1) | Calculator **with or without** CalculatorStatus | none (BR1: all calculators) | n/a | Calculator.Order, Calculator.Name, Calculator.Id |
| Q2 | `GetCalculatorCapabilities` (S2) | CapabilityCalculator **only with** Capability | CapabilityCalculator.Is_Active = True and Capability.Is_Active = True (BR7) | CalculatorId, Capability.Id, Capability.Name (Q16) | CalculatorId, Capability.Name, Capability.Id |
| Q3 | `GetCalculatorKPIs` (S2) | CalculatorPerformanceMetric **only with** PerformanceMetric | both Is_Active = True (BR7) | CalculatorId, PerformanceMetric.Id, PerformanceMetric.Name (Q16) | CalculatorId, PerformanceMetric.Name, PerformanceMetric.Id |
| Q4 | `GetCalculatorTransformations` (S3) | CalculatorTransformation **only with** Transformation **only with** NumberFormat | CalculatorTransformation.Is_Active = True and Transformation.Is_Active = True (BR7) | CalculatorId, Transformation.Id, Tag, Name, Description, NumberFormat.Label (Q16, extended) | CalculatorId, Transformation.Id (deterministic only; the final order is set in memory, v0.7, see *Transformation order*) |
| Q5 | `GetTransformationBenchmarks` (S4) | TransformationBenchmark | Is_Active = True (BR5); CalculatorId <> NullIdentifier(); TransformationId <> NullIdentifier() | n/a | CalculatorId, TransformationId, TransformationBenchmark.Id (Q15) |

Notes:
- Children filter on the **link and the child** being active, and never on the calculator's status or `Is_Active`. Every calculator is returned (BR1), so its children are returned too.
- Q5 does not need to join the link: a benchmark is attached only when its (calculator, transformation) pair is among the active transformations of Q4. Benchmarks of an inactive transformation or link are left out by construction (R2-AC6).
- Group By works as a DISTINCT, so a duplicated link gives one item (Q16).

**Transformation order (v0.7, Paulo 2026-12-17).** Natural tag order. After the tripwire (false branch) and before `ForEachCalculator`, one node `SortTransformations` = `ListSort(GetCalculatorTransformations.List, By = BuildTransformationSortKey(TransformationTag, TransformationId), Ascending = True)` (in the oml spec the By names the attributes bare, not `<List>.Current`). The assembly walks Q4 in that order per calculator, so each calculator's list comes out sorted; the order between calculators in Q4 does not matter.
`BuildTransformationSortKey(Tag: Text, TransformationId: Transformation Identifier) -> SortKey: Text`, private, **Function = Yes**, no DB access, folder `CalculatorCatalogAPIs`, description "Sort key for the natural order of transformation tags (AIPI-5 v0.7)". `SortKey = E + P + N + I`, with `T = ToLower(Trim(Tag))`: **E** = "0" when T = "" (empty Tag first), else "1"; T is split into the **prefix** (everything before the trailing run of digits 0–9) and the **digits** (that run, may be empty); **P** = prefix right-padded with spaces to 10 characters (Tag is Text 10); **N** = "0" + digits left-padded with "0" to 10 when there are digits, else "1" + "0000000000" (no trailing number: after the numbered tags of the same prefix); **I** = Id left-padded with "0" to 19. Fixed width (41), digits and spaces in the fixed positions, so text order of the key = the rule: TR.2 (`1tr.       00000000002…`) before TR.10 (`…00000000010…`); `TR.02` and `TR.2` tie and go by Id; a shorter prefix sorts before a longer one that starts with it (space < any character). Build: a loop from the end of T while `Index("0123456789", Substr(T, i, 1)) <> -1`; padding with `FormatText` (or Substr of a padded literal); the Id with the identifier-to-text conversion (the developer confirms the exact built-ins with `oml spec check`). The digits are compared as zero-padded text, so no `TextToLongInteger`, no overflow and no conversion error on odd data.
Options weighed (v0.7): (a) **calculated attribute in the aggregate sort**: aggregate functions have no last-index/reverse, so the trailing number cannot be found in general; `TextToInteger` on a non-numeric suffix fails in SQL and would turn the whole catalogue into a 500. Rejected. (b) **Advanced SQL** in place of Q4 (`REVERSE`/`PATINDEX`, `TRY_CAST`, `SELECT DISTINCT TOP (@MaxRecords)`): correct and in the database, but adds an SQL element, an output structure, a SQL Sandbox step and SQL-Server-only text, against K-rule "aggregates only"; reviewers read SQL instead of the model. Kept as fallback only. (c) **In-memory sort (chosen)**: oml supports `ListSort` (confirmed on a server, oml#257) and `function: true`; Q4 keeps Group By (DISTINCT, Q16), Max Records and the tripwire as they are; round trips stay 4 in S3 / 5 in S4; cost ~143 keys + one O(n log n) sort, negligible; the key function is small and testable on its own.

Assembly (in memory, server side):
1. For each row of Q1 (in Q1 order): build `CalculatorSTRUCT` (Id, Name, Description, Status = CalculatorStatus.Label, IsActive). Then:
   - `Capabilities` = `ListFilter(Q2, CalculatorId = current Id)` mapped to CalculatorCapabilitySTRUCT (the order of Q2 is kept).
   - `Kpis` = same with Q3.
   - `Transformations` = `ListFilter(Q4, CalculatorId = current Id)`. For each one, `Benchmarks` = `ListFilter(<benchmarks of this calculator>, TransformationId = current)`. First filter Q5 once per calculator into a local list, so the inner filter only walks that calculator's few rows.
2. Append to `CalculatorCatalog.Calculators`.

Cost: 5 DB round trips per call (N+1 free; 4 until S4). v0.7: plus one in-memory `ListSort` of Q4 (n log n, n ≈ 143 today). The in-memory part is O(C x (L2+L3+L4+L5)) comparisons. With hundreds of calculators and thousands of links that is well under a second of CPU. If the Q6 baseline shows otherwise, switch to a cursor merge over lists sorted by CalculatorId (a design note, no contract change).

Tripwire: after the queries, if any list `Length = Site.CalculatorCatalog_MaxRecords`, call `LogMessage` ("Catalogue level <Qn> reached CalculatorCatalog_MaxRecords; response refused to avoid a truncated catalogue") and raise `CatalogUnavailable`. **The API never returns a silently truncated catalogue** (BR1).

Observability: at the end, `LogMessage` (General log, module name `CalculatorCatalog`): "Catalogue built: <C> calculators, <K> capability links, <P> KPI links, <T> transformations, <B> benchmarks in <ms> ms". No personal data. With the cache on (S4) it is written only on a cache miss.

Caching (S4): **Cache in Minutes = 5** on `GetCalculatorCatalog` (whole result, assembly included). If `oml` cannot set the action property, set it on the five aggregates (the assembly then runs per call, which is cheap). Effect: an edit in the Backoffice shows in the API within 5 minutes or less. Per front-end server, in memory.

### 4.3 Callback `OnResponse` (REST service `Calculators`)
The callback receives only `Response.ResponseText`, not the HTTP status (v0.4, verified with `oml`). So it rewrites **every** body: `CustomizedResponse.ResponseText = Replace(Response.ResponseText, """:""""", """:null")`. That turns every `"key":""` into `"key":null`. This is safe: a quote inside a JSON string is always escaped (`\"`), so an unescaped `":""` can only be a key followed by an empty string value. On error bodies this is harmless: the 500 body `{"Errors":["The calculator catalogue ..."],"StatusCode":500}` contains no `":""`, so it passes unchanged. **QA checks in S1 whether `OnResponse` runs on error responses at all** (500 from the kill switch and tripwire, 404/405) and that those bodies are unchanged. Details and fallback in ADR-03.

### 4.4 Exceptions and settings
| Element | Kind | Detail |
|---|---|---|
| CatalogUnavailable | User exception in CVP_CalculatorCatalog_BL | Raised by the BL tripwire (after `LogMessage`). Public = Yes and a Description are **nice-to-have** (v0.4: `oml` and the Studio MCP cannot read or set them; set them in Studio when convenient). Not referenced by the API. |
| CalculatorCatalogUnavailable | User exception, local to CVP_ExternalInterface (v0.4) | Fixed, generic message (above). Raised by the API's kill switch and its AllExceptions handler. Description set in the oml spec if `oml` allows it, otherwise in Studio (nice-to-have). |
| CalculatorCatalog_MaxRecords | Site property of CVP_CalculatorCatalog_BL, Integer, default 10000 | Max Records of every level and the tripwire. Raise it only if a level legitimately grows near it. |
| Calculators_IsEnabled | Site property of CVP_ExternalInterface, Boolean, default True | Kill switch: False answers 500 `CalculatorCatalogUnavailable` without a publish (abuse or incident). |

## 5. UI Structure
None (API only). No screens, blocks or CSS, so the no-inline-styling rule does not apply.

## 6. Integrations
**New exposed REST API `Calculators`** in `CVP_ExternalInterface`. Every setting below is **per REST API**, so `ConnectedInsights` keeps its own (Custom auth, CORS Allow, DontSend). The `ValueFramework` stub is deleted in S1 (§0):

| Property | Value | Note |
|---|---|---|
| URL | `https://<env host>/CVP_ExternalInterface/rest/Calculators/v1/calculators` | Dev: `https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/v1/calculators` |
| Method | `CalculatorsGetList`, GET, URL path `/v1/calculators`, no inputs | the only method of this API |
| Authentication | **None** (BR4, ADR-01). Set explicitly as `none` in the oml spec. This API has **no `OnAuthentication`**; the other two APIs keep their own. | departs from §6 / TC-INT-01 |
| HTTP Security | SSL (HTTPS only) | |
| Internal Access Only | No (external consumer) | |
| Cross-Site Requests (CORS) | `Restrict` in the model (the earlier "Deny"). **At runtime the platform answers `Access-Control-Allow-Origin: *`** (DEF-01, accepted 2026-12-17), so this is not a control. Kept as `Restrict` to record the intent | The consumer calls from a server (skill runtime), not from a browser. QA confirms from the real skill runtime (§8). |
| Show Documentation | Yes | The data is not confidential. The Swagger page is the consumer's contract (with `docs/calculators-api-v1.md`). |
| Send Default Values | **Yes** | needed for `[]`, `0`, `false` (ADR-03) |
| Description | Contract summary, the null/empty rules, the 5-minute freshness (Q13 scale: only in `docs/calculators-api-v1.md`, spec v0.2) | becomes the Swagger text. Set with `edits.set` Description on the REST API (the `restServices` spec key has no description field) |
| Callbacks | `OnResponse` of this API only (§4.3). No `OnAuthentication`. | |

Outbound integrations: none. Timeouts: platform default for exposed REST. The call is cheap (5 queries, cached in S4). Logging level of the exposed REST in Service Center: default in Prod; *Full* only temporarily in Dev for QA.

Error contract:
| Case | HTTP | Body |
|---|---|---|
| Success, with or without calculators | 200 | `{"calculators":[...]}` / `{"calculators":[]}` |
| Any server failure, tripwire, kill switch | 500 | `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}` |
| Other verb (POST/PUT/PATCH/DELETE) or unknown path | platform default (404 / 405) | platform text, no module internals (QA checks C2) |
| Plain HTTP | redirected or refused by the platform (SSL) | |

## 7. Security
- **Authentication: none, by decision** (BR4, ADR-01, accepted by the PO and Paulo on 2026-12-15). `os-reviewer` treats it as a documented exception, not as a defect. Any other §6 gap is still a defect.
- **Authorisation:** no roles. Screen roles: none (no screens). No write path exists, so the "_CS wrapper" rule has nothing to wrap: the API only reads entities that are already Public + Expose Read Only.
- **IDOR / injection:** no input parameter at all, no Advanced SQL. Nothing from the client reaches a query.
- **Data exposure:** only the fields in §3. No audit fields, no user ids, no personal data (spec §6). `CalculatorStatus` labels of inactive statuses are returned on purpose (BR1).
- **Error masking:** no exception text, stack, SQL or module name in responses (§4.1, C3). `OnResponse` rewrites every body but cannot add details; the 500 body has nothing to rewrite (§4.3).
- **Transport:** HTTPS only. CORS: the model says `Restrict`, but the runtime answers `Access-Control-Allow-Origin: *` (DEF-01). Any web page can read the catalogue from a browser; accepted with BR4, because the data is public and no credentials or cookies are involved.
- **Abuse / load** (ADR-01): GET only; the cost per call is bounded (5 queries, max-records tripwire) and cached for 5 minutes (S4); kill switch site property; monitoring through the Service Center integration log (calls, duration) and the General log (one line per cache miss). No rate limit exists in the platform; a gateway is a follow-up if abuse is seen.
- **Secrets:** none (no credentials anywhere).

## 8. Performance & Scalability
- **Volumes (Q6): not measured in this design.** Data was not read: only the model was inspected. Expected order of magnitude *(inferred)*: tens to a few hundred calculators, a few thousand link and benchmark rows. In S1 the developer or QA records the real counts in Dev (Calculator, CapabilityCalculator, CalculatorPerformanceMetric, CalculatorTransformation, TransformationBenchmark, active and total) through the API's own General-log line (§4.2), or with SQL Sandbox counts.
- **Query strategy:** 5 aggregates, one per level, each using the FK auto indexes (CalculatorId on every link and on TransformationBenchmark). No N+1. Assembly in memory.
- **Proposed targets** for the PO to confirm (Q6): uncached p95 ≤ 2 s and cached ≤ 300 ms in Dev at the measured volume; payload size recorded. Until confirmed, QA records the baseline (spec §8).
- **Pagination:** none by decision (spec §2, A2). Replaced by the max-records tripwire, which fails loudly and never truncates silently.
- **Caching:** 5 minutes (S4). The trade-off is freshness (≤ 5 min) against protection from load. Confirm with the PO; 5 is a proposal.
- **Timers / BPT:** none needed.
- **Decimal serialisation:** values come from Decimal(37,8). The JSON number may carry trailing zeros (for example `0.15000000`). It is numerically equal "as stored" (BR6). QA compares numerically.

## 9. Mobile/Offline
Not applicable.

## 10. Deployment & Configuration
| Item | Detail |
|---|---|
| New module | `CVP_CalculatorCatalog_BL`, Service module type, in the **existing app CVP Core REST**. The developer creates it once in Service Studio: **oml 2.6.0 has no command to create a module** (gap, to add to `docs/oml-command-matrix.md` in a separate, governed PR). Then `oml studio pull` of the empty module and `oml apply` per slice. |
| Changed module | `CVP_ExternalInterface`, **S1 only**: new API `Calculators`, site property, reference to the BL. Also the **deletion** of the `ValueFramework` API stub (§0). Before applying: `oml studio versions CVP_ExternalInterface` and `oml studio changes --since <pull date>`, and pull the **latest published** version (v122 or newer). |
| Site properties | `CVP_CalculatorCatalog_BL.CalculatorCatalog_MaxRecords` = 10000; `CVP_ExternalInterface.Calculators_IsEnabled` = True. The defaults are right in every environment. |
| Roles to assign | none |
| Data migration | none |
| Publish order | S1: `CVP_CalculatorCatalog_BL` first, then `CVP_ExternalInterface` (with references refreshed). S2–S4: `CVP_CalculatorCatalog_BL`, then **republish `CVP_ExternalInterface`** (1-Click Publish, no model change, or *Publish All Consumers* when publishing the BL). Until that republish, Service Center shows the dependency *(outdated)* and the API serves the old BL (DEF-02). Each republish recompiles ConnectedInsights without changing it, so QA smoke-tests one ConnectedInsights method each time. **The first call after a publish takes about 3 s** (cold start, seen in S1): QA discards it from timing baselines, and the consumer must not be called in the minutes after a publish with a tight timeout. |
| REST settings `oml` may not set | `CrossSiteRequests`, `ShowDocumentation`, Send Default Values (`DefaultValueBehavior`), `HttpSecurity` on the new API: try a generic `set` in the oml spec first. If it is refused, the developer sets them in Service Studio during the S1 merge, **on the `Calculators` API only** (`os-reviewer` checks that the other two APIs are unchanged). |
| Feature toggle | `Calculators_IsEnabled` (kill switch). The endpoint is not given to the consumer before S4 is published and tested. |
| LifeTime (later, by Paulo) | The **whole CVP Core REST app** (`CVP_ExternalInterface`, `CVP_CalculatorCatalog_BL`, `CVP_REST_BL`, `CVP_REST_CS`) is deployed together, so the BL and the API always travel together and LifeTime republishes consumers in the target environment (no DEF-02 risk there; check that the deployment plan shows both modules). `CVP_ExternalInterface` no longer carries Giuliano's `ValueFramework` stub (deleted in S1, so it never reaches PROD: it was never deployed, v121–122 are Dev only). The tag still carries any later ConnectedInsights change by anyone; check `oml studio changes` on CVP Core REST before tagging. The app gains a dependency on CVP Core Benchmark (already in PROD). Dev is ahead of PROD for `CVP_VF_Relationships_CS`; run `tools/deploy-preflight.js`. Risk R4. |

## 11. Architecture decisions
| Id | Decision | ADR | Status |
|---|---|---|---|
| D1 | No authentication on the v1 endpoint (BR4), with mitigations (GET only, no inputs, HTTPS, bounded cost/tripwire, cache, kill switch, monitoring; CORS is not a mitigation, DEF-01) | `adr/01-open-calculators-api-without-authentication.md` | Accepted — pending team review |
| D2 (v0.2) | Thin API `Calculators` in `CVP_ExternalInterface` (per-API settings, no auth) over a new Core read module `CVP_CalculatorCatalog_BL` in CVP Core REST (entity-only references) | `adr/02-calculator-catalog-api-module-placement.md` | Accepted — pending team review |
| D4 (v0.7) | Transformation order computed in memory (`ListSort` by `BuildTransformationSortKey`), not in SQL | none: implementation choice inside one module, no layer, dependency, contract or security impact | n/a |
| D3 | Typed JSON, Send Default Values on, empty text turned into `null` in `OnResponse` | `adr/03-typed-json-contract-with-nulls.md` | Accepted — pending team review |
(ADR paths are relative to `projects/ai-platform-integration/`.)

## 12. Risks & Technical Debt
| # | Risk / debt | Severity | Mitigation / follow-up |
|---|---|---|---|
| R1 | Open endpoint: anyone with the URL reads the full catalogue; no rate limit (BR4) | Accepted (ADR-01) | §7 mitigations; review after go-live with the integration log; a gateway or API key (v2, reusing `CVP_REST_*`) if abuse appears |
| R2 | `OnResponse` rewrite of `""` to `null` depends on the exposed `Response.ResponseText` and the serialiser's compact output | MINOR | Verified in S1 by QA (R1-AC4 tests). Fallback in ADR-03: spec v0.2 with `""` |
| R3 | **Calculators and API can disagree on benchmarks.** The model shows that `CVP_Benchmark_BL.GetBusinessImpactLevelsForTransformation` reads `TransformationBenchmark` **without `Is_Active` filter and without sort** and takes the first row. The calculators may use an inactive row; the API returns only active rows (BR5) | MAJOR (outside this scope) | Tell the consumer (Q15). Follow-up card: filter `Is_Active` and order by Id in that action, and consider a unique index on (CalculatorId, TransformationId) |
| R4 | LifeTime deploy of CVP Core REST may require producer app deploys (Dev ahead of PROD) | MINOR | §10 |
| R9 | Parallel work in `CVP_ExternalInterface` (Giuliano's `ValueFramework` stub, v121–122) | **Closed 2026-12-17** | Paulo spoke with Giuliano (no implementation started). Decision: delete the stub in S1 and keep BR4 and the hybrid. Remaining duty: the S1 freshness check (`oml studio versions` / `changes`) before applying and before merging |
| R10 | Publishing `CVP_ExternalInterface` in S1 recompiles and republishes ConnectedInsights as it is in the version pulled, and **removes** the `ValueFramework` endpoint | MINOR | Apply on the latest published version. `oml review` and `oml check --diff` must show **only: the `Calculators` API, the local exception `CalculatorCatalogUnavailable`, the site property `Calculators_IsEnabled`, the BL reference, plus the one approved deletion** (the `ValueFramework` API, its method, its `OnAuthentication`, and the folder only if confirmed). QA smoke-tests one ConnectedInsights method with a valid key, and checks that `/rest/ValueFramework/BusinessValueCalculatorsGetActiveList` now answers 404 |
| R12 | Deleting a published exposed REST endpoint is an element deletion (oml rule: ask before deleting elements; no data is involved) | INFO | **Asked and approved:** Paulo, 2026-12-17, explicitly for this API and method. Any other deletion found in the diff is out of scope and blocks the review. Unknown external callers would get 404; accepted, because the stub never returned data |
| R13 | DEF-01: browsers on any origin can read the endpoint (`Access-Control-Allow-Origin: *` at runtime despite `Restrict`); possibly an environment-level setting | Accepted (Paulo, 2026-12-17) | Covered by BR4 (public data, no cookies or credentials). If the data classification changes, CORS must be fixed at environment level together with authentication (ADR-01 follow-up 3) |
| R15 | v0.7: `ListSort` compares text with the runtime's comparer (ordinal or culture: *unverified*). With digits and spaces in fixed positions both give the same order for the current data (all 196 active tags `TR.<n>`). A culture comparer could ignore a hyphen or apostrophe inside a prefix and shift the fixed width | INFO | QA checks TR.2 before TR.10 and the fixtures below; if a future tag has `-` or `'`, re-test. Fallback: option (b) Advanced SQL |
| R14 | DEF-02: forgetting to republish `CVP_ExternalInterface` after a BL publish leaves the API on the old BL silently (no error, outdated in Service Center) | MAJOR if missed | Task `x.P2` after each BL publish (04-tasks); QA's first check after each slice is that the new fields appear. Each republish touches ConnectedInsights (recompile only): smoke test each time |
| R11 | Mixed patterns in one module: two Text-JSON, API-key, CORS Allow APIs next to one typed, open API (CORS `Restrict` in the model, `*` at runtime, DEF-01) | INFO | Accepted. The new API is the pattern to copy. Improving the old APIs is a separate card (KB `cvp-core-rest.md` §8) |
| R5 | Cache: a change can take up to 5 minutes to show; QA tests must account for it (S4) | INFO | Documented in the contract |
| R6 | Baseline os-standards lists `_API` under Foundation, while §7 says `_API` calls `_CS/_BL`; `CVP_ExternalInterface` is Core by name but is an entry point | MINOR (standards) | Proposal for Paulo (governed PR, separate): "an exposed API module that consumes Core is the top entry point" |
| R7 | Text ordering follows the database collation (case-insensitive); empty names and tags sort first | INFO | QA's ordering tests must not assume a case-sensitive order |
| R8 | JSON names (camelCase) on public structures of a Core module | INFO (ADR-02) | Accepted: `CVP_CalculatorCatalog_BL` is the dedicated read model of this contract. A second consumer with another shape gets its own structures |

## 13. Implementation Plan
**Gate before S1:** R9 is closed (2026-12-17, the stub is deleted in S1); record it in `00-feature.md`. Recommended: one developer, in order S1, S2, S3, S4, one publish per slice. S2 and S3 both change `GetCalculatorCatalog`, so running them in parallel means a merge of the same action. **Only S1 touches `CVP_ExternalInterface`.** `04-tasks.md` (from `docs/templates/04-tasks.md`) follows after this design is approved.

| Slice | Elements | Testable result | Mainly covers |
|---|---|---|---|
| S1 — Walking skeleton | **BL:** new module; **all six structures** (JSON names); `GetCalculatorCatalog` with Q1 (final signature); `CatalogUnavailable` (BL-internal); `CalculatorCatalog_MaxRecords`; reference Calculator_CS. **CVP_ExternalInterface:** delete the `ValueFramework` API stub (approved 2026-12-17); new API `Calculators` with all settings, method `CalculatorsGetList`, `OnResponse`, local exception `CalculatorCatalogUnavailable`, `Calculators_IsEnabled`, reference to the BL (action + structures). Consumer doc draft | `GET /v1/calculators` returns every calculator with its own fields, `capabilities`/`kpis`/`transformations` = `[]`, nulls, 500 masking, kill switch | R1-AC1 (own fields, order), R1-AC4 (description, status), R1-AC5, C1–C3, BR1, BR3, BR4 |
| S2 — Capabilities and KPIs | BL model only (**no model change in `CVP_ExternalInterface`**, but it is republished after the BL publish, DEF-02): Q2, Q3, assembly; references Relationships_CS (CapabilityCalculator, CalculatorPerformanceMetric), Capability_CS, BusinessPerformance_CS | lists filled, active only, distinct, ordered | R1-AC1–AC4, BR2, BR3, BR7, Q16 |
| S3 — Transformations | BL model only, then republish `CVP_ExternalInterface` (DEF-02): Q4 (sort CalculatorId, Id), `BuildTransformationSortKey` + `SortTransformations` (v0.7, natural tag order; staged file **s3b** replaces s3, which is not published), assembly; references Relationships_CS (CalculatorTransformation), Transformation_CS, System_CS (NumberFormat) | transformations with numberFormat, `benchmarks` = `[]` | R2-AC1, R2-AC6, R2-AC7, BR3, BR7, Q17 |
| S4 — Benchmarks + hardening | BL model only, then republish `CVP_ExternalInterface` (DEF-02): Q5, assembly; reference Benchmark_CS; Cache in Minutes = 5; Q13 scale checked in Dev and documented in `docs/calculators-api-v1.md` (not in Swagger, spec v0.2) | benchmarks per pair, all active rows, zeros kept; cache works | R2-AC2–AC5, BR5, BR6, BR8, BR9, Q13, Q15 |

Every slice: `oml apply` on the pulled module, `oml review` + `oml check --diff` clean, `os-reviewer` APPROVED, `oml install`, then the developer merges and publishes. Before each slice: `oml studio versions` of every module the slice changes (S1: both, and `oml studio changes --since <pull>` on CVP Core REST).

### Spec changes this design needs (spec v0.2, editorial unless noted)
1. **BR6**: drop "and precision" (Q14 default: no precision field). Editorial.
2. **Q16 extended**: transformations are also distinct per calculator (a duplicated CalculatorTransformation link would otherwise duplicate the transformation and its benchmarks). Needs a PO nod.
3. **Q17 / A15**: ties are broken by Id (determinism), for capabilities and KPIs too (Name, then Id). Empty values sort first; the order is case-insensitive (R7). Editorial.
4. **Q15**: benchmark items are ordered by row Id. Section 8's consistency note should say that the calculators read the first row **whether active or not, in no set order** (R3). Editorial plus consumer note.
5. **R1-AC4 notes for testing**: `Capability.Name` is optional in the model, so it can be null.
6. **A11**: the 500 body is the platform shape `{"Errors":[msg],"StatusCode":500}`. Editorial.
7. **Only if the `OnResponse` rewrite fails in S1** (ADR-03 fallback): R1-AC4 becomes "empty string" instead of `null`. Needs PO approval.

## 14. QA hooks (for os-qa-tester)
- Call in Dev: `curl -i https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/v1/calculators` (no headers, C1). Documentation: `https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/`. Swagger: `.../rest/Calculators/swagger.json`.
- C2: `curl -i -X POST|PUT|PATCH|DELETE <url>`: expect not 2xx, no data change.
- **C3 without changing code:** in Service Center (Dev), set `CalculatorCatalog_MaxRecords` (module CVP_CalculatorCatalog_BL) = 1, so the tripwire raises, then expect 500 with the generic body. Or set `Calculators_IsEnabled` (CVP_ExternalInterface) = False. **Reset both afterwards.** The Error log must hold the detail; the response must not.
- Test data: through the Backoffice Value Framework screens (create, link, deactivate), on dedicated test calculators named with a `QA-AIPI5-` prefix. TransformationBenchmark rows through the Benchmarks app. After S4, wait out the 5-minute cache, or prepare the data before the first call.
- Transformation order (v0.7): in natural data, TR.2 before TR.10 and TR.9 before TR.10 in every calculator; with fixtures on a `QA-AIPI5-` calculator: an empty Tag first; `tr.3` vs `TR.3` and `TR.03` vs `TR.3` tie by Id; `TR.` (no number) after `TR.<n>`; prefix `AB.1` before `TR.1`. Compare with the key rule in §4.2.
- Evidence: the Service Center integration log (duration per call), the General log line (counts, ms) for the Q6 baseline, payload size from `curl -w '%{size_download} %{time_total}'`.
- Regression (S1): `CVP_ExternalInterface` is republished, so smoke-test `ConnectedInsights` (one method, with a valid key: 200; without a key: refused) and check that `/CVP_ExternalInterface/rest/ValueFramework/BusinessValueCalculatorsGetActiveList` answers 404 (stub deleted). Also check that `Calculators` without a key returns 200, proving its auth is independent. Register the scenarios in `projects/ai-platform-integration/regression.md` and under CVP_ExternalInterface.

## 15. Model verification and KB corrections (model wins)
Read only, `oml studio pull --version published` into the scratchpad, 2026-12-15.

| # | KB file | KB says | Model says (published) | Fix |
|---|---|---|---|---|
| 1 | `01-data-model/CVP_VF_Relationships_CS.md`, `02-apps/cvp-core-value-framework.md` | 35 entities incl. `CalculatorKPIReconciliation`, `BenefitAnalysisKPIReconciliation`; Dev working copy of 2026-12-07 | Published **v265** (giuliano.da_silva, 2026-12-10): **33 entities**; both KPI reconciliation entities moved to `CVP_BenefitAnalysis_CS` on 2026-12-08 (element descriptions); **no reference to `CVP_BenefitAnalysis_CS`** any more | Update entity list, producers and "last changed"; remove the possible cycle note |
| 2 | `02-apps/cvp-core-benchmark.md` §6/§7, `03-integrations.md` §3, team-conventions Conflicts "Core cycles" | Cycle `Benchmark_BL -> Benchmark_CS -> VF_Relationships_CS -> BenefitAnalysis_CS -> Benchmark_BL` | The `VF_Relationships_CS -> BenefitAnalysis_CS` edge no longer exists in Dev | Mark it "broken in Dev since 2026-12-08 (verify in PROD, re-run `oml architecture`)"; team-conventions through Paulo |
| 3 | `01-data-model/CVP_VF_Relationships_CS.md` | Common link shape: CreatedBy/UpdatedBy not stated mandatory | On CapabilityCalculator, CalculatorPerformanceMetric, CalculatorTransformation, CreatedBy/UpdatedBy are **mandatory**; Is_Active mandatory, default True; delete rules: CapabilityCalculator Delete/Delete, CalculatorTransformation Delete (Calculator) / Protect (Transformation), CalculatorPerformanceMetric Protect/Protect; only auto indexes | Add |
| 4 | `01-data-model/CVP_VF_Capability_CS.md` | Name Text 128 (mandatory-ness not stated) | `Capability.Name` is **optional** | Add "optional" |
| 5 | `01-data-model/CVP_VF_BusinessPerformance_CS.md` | attribute list without number format | `PerformanceMetric` also has `NumberFormatId` and `NumberPrecisionId` (optional) | Add both |
| 6 | `01-data-model/CVP_Benchmark_CS.md` | Conservative/Likely/Optimistic Decimal(37) | **Decimal(37,8)**; no unique index confirmed (auto indexes only) | Add decimals; mark "no unique index" as verified |
| 7 | `02-apps/cvp-core-benchmark.md` §4 | `GetBusinessImpactLevelsForTransformation`: no max records, first row used | Also **no `Is_Active` filter and no sort** | Add (R3) |
| 8 | `01-data-model/CVP_System_CS.md` | NumberPrecision records | Labels are "Precision 0" ... "Precision 8", `Value` 0,1,2,4,6,8 | Minor |
| 9 | `02-apps/cvp-core-rest.md` §3 | Settings of ConnectedInsights | Confirmed (SSL, Custom auth via `OnAuthentication`, CORS Allow, docs Yes, Internal Access Yes, not versioned). Also: **Send Default Values = DontSend**; outputs are Text **sent in Body**; published version last modified 2026-09-16. "JSON string inside JSON" is still unverified at runtime | Add the two facts; keep the runtime claim *unverified* |
| 10 | `01-data-model/CVP_VF_Calculator_CS.md`, `CVP_VF_Transformation_CS.md` | as written | Confirmed (Calculator.Name mandatory, Order mandatory default 0, CalculatorStatusId optional, statuses and labels; Transformation.Tag optional Text 10, NumberFormatId mandatory) | none |

## 16. Overlap check (2026-12-15, re-run 2026-12-17 for v0.3)
- No other feature in `projects/*/features/*/00-feature.md` has status `In development` and touches `CVP_ExternalInterface` or `CVP_CalculatorCatalog_BL`.
- **R9 closed (2026-12-17).** The published version is still v122 (no change since 2026-12-15, `oml studio changes --since 2026-12-15`). No module tab is open in Studio. Giuliano's `ValueFramework` stub (v121–122) is deleted by AIPI-5 in S1, by Paulo's decision after talking to him.
- Consumers of the changed module: `oml studio consumers CVP_ExternalInterface` = **0** (published references). Its only consumers are external HTTP callers of `ConnectedInsights` (unknown, KB open question 1) and possibly of the `ValueFramework` stub (unknown; it is empty, published on 2026-12-15). What could break: ConnectedInsights does not change (additions only). The `ValueFramework` URL stops answering, which is accepted (R12).
- Others nearby, unchanged: SBX-004 (draft), kpi-reconciliation-snapshot (draft).

## 17. Placement re-check (v0.2): building in CVP Core REST / CVP_ExternalInterface
The developer asked to build AIPI-5 in `CVP_ExternalInterface`. Each v0.1 objection, against the published v122:

| v0.1 objection | Fact in the model | Solvable inside the module without breaking existing consumers? |
|---|---|---|
| API-key `OnAuthentication` vs BR4 (no auth) | `OnAuthentication` is a callback **of each REST API**, not of the module: `ConnectedInsights` and `ValueFramework` each have their own | **Yes.** A **new REST API** `Calculators` with Authentication None and no callback. A new method in an existing API is **not** viable: it would inherit that API's key check |
| CORS Allow | per-API setting (`CrossSiteRequests`) | **In the model only.** `Restrict` on `Calculators`, but at runtime the platform answers `*` for both settings (DEF-01, accepted) |
| No versioning | URL path per method | **Yes.** `/v1/calculators` on the new API |
| Text-in-body JSON, Send Default Values off | per-API (`DefaultValueBehavior`) and per-method output type | **Yes.** Typed output and Send Default Values on, for `Calculators` only; `OnResponse` on that API only |
| One query per row (N+1) in the builders | applies to the existing builders only | **Yes.** New code is set-based (5 queries); the existing builders are not reused |
| 20 Core references, logic in the API module | v122 references 21 modules (20 Core + extension) | **Partly.** Building everything there adds 3 more Core references (Calculator_CS, Transformation_CS, Benchmark_CS) and more logic in a module that already breaks §7. The hybrid adds only 1 reference (the BL) and no logic |
| Shared lifecycle | the whole CVP Core REST app is deployed together; another developer changed it on 2026-12-15 | **Not solvable, only managed:** coordination (R9, closed 2026-12-17: stub deleted), apply on the latest version, S1-only footprint, regression smoke test (R10) |

**Cycle risk:** none, either way (§2): `CVP_ExternalInterface` has 0 consumers, and no producer of the BL references CVP Core REST.

**Options weighed:** (a) keep ADR-02 v0.1 (new app): the cleanest isolation, but against the team's choice and with a second "REST home". (b) Everything in `CVP_ExternalInterface`: viable, but every slice (S1–S4) changes a module another developer is changing today, it grows to 23 Core references, and the logic sits in the API. (c) **Hybrid (recommended, adopted):** a thin API in `CVP_ExternalInterface` (S1) plus `CVP_CalculatorCatalog_BL` in CVP Core REST (S1–S4). It honours the choice, gives `CVP_ExternalInterface` one small change set, and keeps the slices independently publishable and §7 clean. Its cost is one extra module and one strong in-app reference.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ATTR | `Is_Active` mandatory with default True on business and link entities of the Value Framework and Benchmark | Calculator, Capability, Transformation, PerformanceMetric (VF `_CS`); CapabilityCalculator, CalculatorPerformanceMetric, CalculatorTransformation (Relationships_CS); TransformationBenchmark (Benchmark_CS) | 8/8 read | Matches TC-ATTR-01; new evidence for the "`Is_Active` mandatory/default" inconsistency (consistent in these modules) |
| ENT | Static entities Id, Label, Order, Is_Active (+ extra attribute allowed, e.g. `NumberPrecision.Value`) | CVP_VF_Calculator_CS → CalculatorStatus, TypeOfCalculation, TypeOfDependency, CalculatorSource; CVP_System_CS → NumberFormat, NumberPrecision | 6/6 | Matches TC-ENT-03 |
| OTHER | Moved elements record their move in the Description: "Moved from <Module> on <date>." | CVP_BenefitAnalysis_CS → CalculatorKPIReconciliation, BenefitAnalysisKPIReconciliation | 2 (weak) | Inconsistency-level only (below threshold) |
| ENT | Delete rules on calculator link entities differ per link: Delete/Delete, Delete/Protect, Protect/Protect | CapabilityCalculator, CalculatorTransformation, CalculatorPerformanceMetric | 3 patterns in 3 entities | Inconsistency (adds to "Delete-rule mix" in the KB) |
| ENT | Link entities: audit CreatedBy/UpdatedBy mandatory on calculator/capability links, optional on BusinessUseCase links | CVP_VF_Relationships_CS | 3/3 calculator links vs 11/11 BUC links optional | Inconsistency (two shapes in one module) |

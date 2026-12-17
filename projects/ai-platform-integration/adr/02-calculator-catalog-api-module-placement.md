# ADR-02: The calculators API is a thin REST API in CVP_ExternalInterface over a new read module, CVP_CalculatorCatalog_BL
Status: Accepted — pending team review
Date: 2026-12-15 (revised the same day, design v0.2)   Decided by: Paulo Resende (developer), approach proposed by os-architect   Feature: AIPI-5

## Context
The API reads from 7 Core modules: `CVP_VF_Calculator_CS`, `CVP_VF_Capability_CS`, `CVP_VF_BusinessPerformance_CS`, `CVP_VF_Transformation_CS`, `CVP_VF_Relationships_CS`, `CVP_Benchmark_CS` and `CVP_System_CS`. The first proposal (v0.1) was a new application with `CVP_CalculatorCatalog_API`. The developer decided the team wants the API in **CVP Core REST / `CVP_ExternalInterface`**, its existing REST home.

Facts in the published model (v122, 2026-12-15):
- Authentication, the `OnAuthentication` callback, CORS, documentation and Send Default Values are **settings of each REST API**, not of the module. `ConnectedInsights` and the new `ValueFramework` API each have their own `OnAuthentication`.
- `CVP_ExternalInterface` has **0 consumers** inside OutSystems. It references 20 Core modules plus `HTTPRequestHandler`, and its existing builders run one query per row.
- giuliano.da_silva published v121 and v122 **today**. They add the API `ValueFramework`, with API-key auth and an empty `BusinessValueCalculatorsGetActiveList` method: functionally the same need as AIPI-5.
- os-standards §7: exposed APIs call `_CS`/`_BL` and hold no business logic. The known Core cycle runs through `Benchmark_BL` / `BenefitAnalysis_CS`; its `VF_Relationships_CS -> BenefitAnalysis_CS` edge is gone in Dev since 2026-12-08.

## Options considered (with trade-offs)
| Option | Pros | Cons |
|---|---|---|
| A. New method in an existing API (`ConnectedInsights` or `ValueFramework`) | Smallest change | **Not viable:** the method inherits that API's key check (breaks BR4) and its DontSend / CORS Allow settings |
| B. New REST API `Calculators` in `CVP_ExternalInterface`, with the queries and assembly in the same module | One module; the team's choice taken literally | Every slice S1–S4 changes a module another developer is changing now; +3 Core references (23); logic in the API module (§7) |
| C. **Hybrid:** a new REST API `Calculators` in `CVP_ExternalInterface` (contract, settings, `OnResponse`, kill switch) over a new Core Service module `CVP_CalculatorCatalog_BL` in the CVP Core REST app (5 aggregates, assembly, structures, tripwire, cache) | Honours the choice; `CVP_ExternalInterface` changes only in S1; S2–S4 publish the BL alone; +1 reference; §7 clean; reusable by a second consumer | One more module; one strong reference inside the app; the JSON names live on Core structures |
| D. New application + `CVP_CalculatorCatalog_API` (v0.1) | Full lifecycle isolation | Against the team's choice; a second "REST home" |

## Decision
Option C.
- **`CVP_ExternalInterface`:** new REST API `Calculators`, method `CalculatorsGetList`, GET `/v1/calculators`. Authentication None and no `OnAuthentication` (ADR-01), HTTPS, CORS `Restrict` in the model (the platform still answers `Access-Control-Allow-Origin: *` at runtime, DEF-01, accepted 2026-12-17: per-API CORS has no runtime effect in this environment), documentation on, Send Default Values on, its own `OnResponse` (ADR-03), site property `Calculators_IsEnabled`. **`ConnectedInsights` and `ValueFramework` are not changed.**
- **`CVP_CalculatorCatalog_BL`** (Core, app CVP Core REST): public action `GetCalculatorCatalog` (signature fixed in S1), the six public `*STRUCT` structures with camelCase JSON names (used directly as the REST output), exception `CatalogUnavailable` (BL-internal; v0.4: `oml` and the Studio MCP cannot set an exception's Public/Description, so the API raises its own local `CalculatorCatalogUnavailable` with the same message instead of referencing it), and site property `CalculatorCatalog_MaxRecords`. Entity-only (weak) references to the 7 producers.
- **Cycles:** none. `CVP_ExternalInterface` has no consumers, and no producer of the BL references CVP Core REST. The only new app edge is CVP Core REST -> CVP Core Benchmark (entities only). Neither module references `CVP_Benchmark_BL` or `CVP_BenefitAnalysis_CS`.
- **Precondition (blocking S1):** Paulo and Giuliano agree how `ValueFramework.BusinessValueCalculatorsGetActiveList` and AIPI-5's `Calculators` API relate, and record it in `00-feature.md`. Either one open endpoint as specified, or BR4 is reopened with the PO.

## Consequences (positive, negative, follow-ups)
- Positive: one REST home for external consumers. A minimal, additive change to the shared module. Slices S2–S4 do not change the model of `CVP_ExternalInterface`, so they cannot collide with other work in it. A clean contract to copy.
- Negative (DEF-02, 2026-12-17): the strong reference means every BL publish (S2–S4) must be followed by a republish of `CVP_ExternalInterface` (1-Click Publish without model change, or Publish All Consumers); otherwise it shows *(outdated)* and keeps running the old BL. Each republish recompiles ConnectedInsights (no change), so it is smoke-tested each time, and the first call after a publish is slow (about 3 s). In LifeTime the whole app travels together, so the target environment is consistent.
- Negative: the CVP Core REST app is deployed as a whole, so the LifeTime tag carries ConnectedInsights and ValueFramework changes too (coordinate with Giuliano). The module mixes old (Text JSON, key, CORS Allow) and new API styles. The S1 publish republishes the existing APIs, so a regression smoke test is needed.
- Follow-ups: (1) record the "create module" gap in `docs/oml-command-matrix.md`; (2) update `knowledge-base/02-apps/cvp-core-rest.md` (new module, `Calculators` and `ValueFramework` APIs, `CVP_REST_CS` reference removed); (3) a separate card to bring `ConnectedInsights` to the new pattern (versioning, typed output, CORS, set-based builders).
- History: v0.1 of this ADR chose option D; replaced the same day by the developer's placement choice, before any implementation.

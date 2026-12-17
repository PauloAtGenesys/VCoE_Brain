# CVP Core Value Framework

Source: Dev (gcsi-dev), read only via Service Studio MCP, 2026-12-07, os-architect (Wave 2a, full depth). 24 modules, all **Service** type (`_CS` entities + CRUD wrappers, `_BL` logic). Statements marked *(inferred)* or *(unverified)* were not read directly. Data models: [../01-data-model/](../01-data-model/) (`CVP_VF_*_CS.md`). Working notes for the BL modules: [../_raw/cvp-vf-notes.md](../_raw/cvp-vf-notes.md).

**Function (landscape row):** Master-data core of the Value Framework: capabilities, use cases, value drivers, KPIs, measures, calculators, personas, journeys, service offers and the link tables between them; consumed by Backoffice, calculators and the Snowflake sync.

## 1. Purpose
System of record for the **Value Framework** that Genesys Value Engineering uses to build business cases: what the platform can do (Capabilities), the business problems it solves (Use Cases), the value it creates (Value Drivers, KPIs/Performance Metrics, Measures), how that value is computed (Calculators with steps and scenario values), and the sales narrative around it (Personas, ICPs, Journeys, Impact Strategies, Business Outcomes, AI Pillars). It has no UI and no roles: edited through `CVP_Backoffice` (Value Framework section, see [cvp-app-backoffice.md](cvp-app-backoffice.md)); selected rows are pushed to Snowflake through `SP_*` actions of `CVP_SynchronizationSnowflake_BL`.

## 2. Modules
| Module | Owns | Purpose |
|---|---|---|
| CVP_VF_AIPillar_CS | AIPillar | AI pillars used to frame use cases. Also documents the shared CRUD template. |
| CVP_VF_BusinessOutcome_CS | BusinessOutcome (+ level static) | Outcomes at Operational / Organizational / Corporate level. |
| CVP_VF_BusinessPerformance_CS | PerformanceMetric (KPI) + category/level | KPI catalogue, optionally scoped by vertical, value dimension and channel. |
| CVP_VF_BusinessUseCase_CS | BusinessUseCase + pain points, questions, differentiators, resources | Sales storyline use cases; Umbrella vs Vertical. |
| CVP_VF_Calculator_CS | Calculator, CalculationStep, version log, scenario values | Benefit calculator definition and lifecycle. |
| CVP_VF_Capability_CS | Capability, CapabilityArea, statements | Platform capabilities and their grouping. |
| CVP_VF_Channel_CS | EngagementChannel | Channels (voice, digital, ...) |
| CVP_VF_EOP_CS | Capability expression | Text patterns that recognise a capability in EOP data (Automation). |
| CVP_VF_FunctionalUseCase_CS | FunctionalUseCase (+ platform) | Product-level use cases. |
| CVP_VF_IdealCustomerProfile_CS | IdealCustomerProfile | ICPs. |
| CVP_VF_ImpactStrategy_CS | ImpactStrategy | Strategies of impact. |
| CVP_VF_IndustryTaxonomy_CS | Sector > Vertical > BusinessLine | Industry taxonomy. |
| CVP_VF_Journey_CS | Journey, JourneyStage | Customer journey and stages. |
| CVP_VF_Measure_CS | Measure, MeasureCategory/Subcategory | Calculator inputs with unit, format, thresholds. |
| CVP_VF_Persona_CS | Persona | Buyer personas. |
| CVP_VF_ProductTaxonomy_CS | ProductLine, ProductCategory, ProductOffer | Product taxonomy, probably legacy. |
| CVP_VF_Relationships_CS | 35 link entities | All many-to-many links, centralised. |
| CVP_VF_Relationships_BL | none | Attach / CanDetach / DetachFrom / Remove / UpdateLink orchestration, `GetCalculatorsByUseCaseId`. |
| CVP_VF_Services_CS | ServiceOffer, ServiceOfferType | Genesys services with effort and schedule. |
| CVP_VF_StructuralIntegrity_BL | none | Empty stub `Calculator_WideDelete`. |
| CVP_VF_Transformation_CS | Transformation, ValueType, ConfidenceLevel | Impact inputs with scenario type and confidence. |
| CVP_VF_ValueDimension_CS | ValueDimension | Value dimension (used by PerformanceMetric). |
| CVP_VF_ValueDrivers_CS | ValueDriver, ValueDriverCategory | Value drivers (Efficiency, Loyalty). |
| CVP_VF_XOLevel_CS | XOLevel | XO maturity levels. |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Capability / Capability Area | What the Genesys platform does; areas group capabilities | Capability_CS |
| Value Driver | Lever of value; category Efficiency or Loyalty | ValueDrivers_CS |
| KPI / Performance Metric | Business metric with level and category | BusinessPerformance_CS |
| Measure | Operational input of a calculator (unit, format, min/max) | Measure_CS |
| Calculator | Benefit calculator: journey stage + channel, status lifecycle, version log, ordered steps (Reconciliation / Impact / Output) with formula and letter tag, scenarios Conservative / Likely / Optimistic | Calculator_CS, Transformation_CS |
| Transformation | Named impact input with default value, format, optional journey stage; confidence level Validated > Calibrated > Contextualized > BenchmarkBased | Transformation_CS |
| Business Use Case | Sales storyline (scenario, from-to, differentiation); Umbrella vs Vertical | BusinessUseCase_CS |
| Functional Use Case | Product-level use case, linked to service offers, platforms, calculators | FunctionalUseCase_CS |
| Service Offer | Professional-services package with effort hours and schedule | Services_CS |
| XO Level | Maturity level; EOP refers to "XO level 4" | XOLevel_CS |
| EOP | Prospective uplift pipeline fed by capability expressions; meaning of the acronym unverified | EOP_CS |
| Journey / Stage, Channel, Persona, ICP, Impact Strategy, Business Outcome, AI Pillar | Narrative and segmentation master data | respective modules |
| Industry taxonomy | Sector > Vertical > BusinessLine | IndustryTaxonomy_CS |

## 4. Roles and authorisation
No role is defined or checked in any module (only system roles; read from the module settings of the sampled modules, remaining ones assumed the same *(unverified)*). No action checks the caller. Authorisation exists only in the consumer (`CVP_Backoffice` roles). Any app that references a public CRUD wrapper can write master data. **BLOCKER-level gap against os-standards §6**, mitigated only by the consumers being internal.

## 5. How it works
- **CRUD template** (every `_CS`): `<Entity>_CreateOrUpdate`, `_ToggleActive`, usually `_Delete`; sets CreatedBy/On, UpdatedBy/On from the current user and time; `Is_Active` soft-delete flag. No validation, no role checks. Full description in [CVP_VF_AIPillar_CS.md](../01-data-model/CVP_VF_AIPillar_CS.md).
- **Links:** one hub, `Relationships_CS`, holds all link entities (35). `Relationships_BL` implements the behaviour. `AttachX(a,b)`: looks up the link; creates it if missing, else sets `Is_Active = True` (reactivation). `DetachFromX(a,b)`: finds the link, calls `CanDetachX`; allowed -> hard delete, not allowed -> soft deactivate. `CanDetachX` verified for Persona = constant True (no rule implemented). `Remove<B>s(a)`: bulk delete of all links of `a`. No concurrency protection beyond the lookup.
- **Snowflake push:** `Relationships_BL` imports 19 `SP_*` actions of `CVP_SynchronizationSnowflake_BL` (Calculator, CalculatorToValueDriver, Capability, CapabilityExpression, CapabilityToValueDriver, FunctionalUseCase, ServiceOffer, ServiceOfferToCapability, ServiceOfferToFUseCase, ValueDriver); called by Backoffice VF screens.
- **Only read query in a BL:** `GetCalculatorsByUseCaseId(FunctionalUseCaseId optional) -> CalculatorList` (join link x Calculator, no max records).
- **Deletion of a calculator:** `Calculator_Delete` (CS) with delete rules on children; `Calculator_WideDelete` in StructuralIntegrity_BL is an empty stub (Start -> End, Success always False, Public = No).
- No timers, no REST/SOAP, no Advanced SQL, no site properties found in the modules read; Calculator_CS and Relationships_CS were reviewed in full, others by data model and action list. `Transformation_CreateAllTags` body not read (tool error).

### Dependency table (producer / consumer)
| Producer | Consumers seen |
|---|---|
| Relationships_CS (hub) | Relationships_BL; Backoffice VF screens; 6 non-VF Core modules reference it *(from previous run notes; possible Core cycle, to verify with getReferrers)* |
| Relationships_BL | Backoffice (about 45 Attach/DetachFrom/UpdateLink calls); `CVP_SynchronizationSnowflake_BL` reference direction to verify |
| Calculator_CS, Measure_CS, Transformation_CS | Calculator runner and design modules *(inferred; `CVP_CalculatorRunner_BL`, `CVP_ValueDesign_*`)* |
| EOP_CS | `CVP_Automation_EOP_*` (see cvp-core-automation recon) |
| ValueDimension_CS | BusinessPerformance_CS (FK) |
| Journey_CS | Calculator_CS, Transformation_CS, Relationships_CS |
| CVP_System_CS (NumberFormat, NumberPrecision) | Measure_CS, Transformation_CS |
| CVP_SynchronizationSnowflake_BL | imported by Relationships_BL |

## 6. Data owned
About 80 entities across 22 `_CS` modules; static entities with all records are in the per-module files (Transformation: 3 value types and 4 confidence levels; ValueDriverCategory: Efficiency, Loyalty; ServiceOfferType: 6). Identifiers are Long auto numbers; every entity carries CreatedBy/On, UpdatedBy/On and `Is_Active`.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no server-side authorisation in any wrapper or BL action | Any referencing module can create, change or delete master data | Add a VF editor role and check it in each wrapper (or in a `_CS` facade); keep Backoffice role as second line |
| MAJOR | Public one-off data-fix actions (e.g. `Transformation_CreateAllTags`, name-based) | Callable by any consumer, no guard | Make private or remove once run |
| MAJOR | Writes in loops and per-row lookups in Attach/Remove families (N+1) | Cost grows with link count | Bulk queries and a single delete/insert action |
| MAJOR | `Measure`, `MeasureSubcategory`, `ValueDriver` Expose Read Only = No | Consumers can bypass the wrappers and audit stamping | Set to Yes |
| MAJOR | Relationships_CS is a hub of 35 entities with several non-VF Core consumers and producers | Large blast radius per publish, possible Core-to-Core cycle | Verify with getReferrers; split by owning concept or invert dependency |
| MINOR | No validation or uniqueness on links (no known unique index) | Duplicate links under concurrency | Unique index on (A,B) |
| MINOR | `CanDetach` always True | Dead branch, soft-delete path never used | Implement rule or remove |
| MINOR | Hard delete on links vs `Is_Active` elsewhere | Inconsistent delete semantics | Decide one policy |
| MINOR | Copy-pasted attribute and action descriptions ("calculator", "measure", "operational data metric"); typos in names | Misleading documentation | Fix descriptions |
| MINOR | Inconsistent audit types and mandatory flags (Date vs DateTime, mandatory vs optional) | Uneven data quality | Align on template |
| MINOR | `Name` optional in ValueDimension, `Description` mandatory | Unusual | Review |
| INFO | StructuralIntegrity_BL is an empty stub with Text input | Dead module | Implement or delete |
| INFO | ProductTaxonomy_CS likely legacy; ProductOffer has no wrapper | Dead weight | Confirm usage and retire |
| INFO | `Calculator_CS` changed by a timer-style `WhenPublished` pattern noted in earlier run | Unverified | Re-check |

## 8. Open questions
1. What does EOP stand for, and what is "XO level 4"?
2. Is `CVP_VF_ProductTaxonomy_CS` still used?
3. Are `CanDetach` business rules planned (e.g. block detaching a capability used by an active calculator)?
4. Is `CalculatorSource` used by any consumer?
5. `Relationships_CS` was changed recently in Dev: is that change published or Dev-only?
6. Which non-VF Core modules produce to `Relationships_CS`, and is there a cycle?
7. Intended use of `Transformation_CreateAllTags` and of the two Transformation static entities (no FK in the module).
8. Roles and consumers were sampled, not exhaustive: run `getReferrers` per module before any refactoring.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| Module naming | `CVP_VF_<Concept>_CS` for entities, `_BL` for logic | CVP_VF_Calculator_CS, CVP_VF_Relationships_BL | 24/24 | New |
| Entity audit | CreatedBy/CreatedOn/UpdatedBy/UpdatedOn plus `Is_Active` on every server entity | ValueDriver, XOLevel, Transformation | about 22/22 modules read | New |
| CRUD wrapper | `<Entity>_CreateOrUpdate`, `_ToggleActive`, `_Delete` | ValueDriver_*, XOLevel_* | 22/22 modules (some lack Delete) | New |
| Static entity | Id Integer, Label 50, Order, Is_Active; translations on | ValueDriverCategory, TransformationValueType | all static entities read | New |
| FK delete rule | Protect on User and static FKs | Transformation.NumberFormatId | all read | New |
| Links | Many-to-many links centralised in one `_CS`, behaviour in a `_BL` with Attach/DetachFrom/UpdateLink | Relationships_CS/BL | 1/1 | New |
| Soft delete | `Is_Active` flag instead of delete; links reactivated on re-attach | Relationships_BL AttachX | 1/1 read | New |
| Descriptions | Copy-pasted attribute descriptions between modules | XOLevel, ValueDriver, ValueDimension | 4 of 22 | New (inconsistency) |

## Update from AIPI-5 (2026-12-17)
- `CVP_VF_Relationships_CS` v265 has 33 entities and no longer references `CVP_BenefitAnalysis_CS` (moved 2026-12-08): the app-level and module-level cycle through it is broken in Dev (PROD not verified).
- New read-only consumer: `CVP_CalculatorCatalog_BL` (app CVP Core REST) reads Calculator, CalculatorStatus, Capability, PerformanceMetric, Transformation and the three link entities (`CapabilityCalculator`, `CalculatorPerformanceMetric`, `CalculatorTransformation`, all with `Is_Active`). It feeds the public API `Calculators` (see cvp-core-rest.md section 10).
- `Capability.Name` is optional (see 01-data-model/CVP_VF_Capability_CS.md).

# CVP Core Synchronization

Source: local `.oml` snapshot of Dev (folder `CVP Core Synchronization`), read only with `oml`, 2026-12-07, os-architect (Wave 2b, full depth). Builds on the earlier Service Studio recon (`projects/cvp-core-automation/docs/00-recon.md`, Part 2). 3 modules, all **Service** type. Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_Synchronization_CS.md](../01-data-model/CVP_Synchronization_CS.md).

**Function (landscape row):** On-demand push of Value Framework master data (calculators, capabilities and expressions, functional use cases, service offers, value drivers and their link tables) from OutSystems to Snowflake stored procedures, with an activity log (`SyncActivity`).

## 1. Purpose
Keeps a copy of the Value Framework in Snowflake (`PROD_USERDEFINED.CVP.CVP_VF_*` tables, written by stored procedures) so that the AI / analytics side can read it. It is **one-way, OutSystems -> Snowflake, on demand** (`Push`), triggered by editors in the Backoffice and by the link actions of `CVP_VF_Relationships_BL`. There is no timer, no pull, no REST and no UI in these modules; the Backoffice reads the log through `CVP_Backoffice_Synchronization_CW` (see [cvp-app-backoffice.md](cvp-app-backoffice.md)).

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_Synchronization_CS | Core | `SyncActivity` + statics `SyncActivityType` (Timed, OnDemand), `SyncActivityMotion` (Push, Pull, Control); 3 wrappers | Activity log entities |
| CVP_Synchronization_BL | Core | `LogSyncActivityEntry(SyncActivity) -> SyncActivityId` | Writes one log row through the CS wrapper (same transaction as the caller) |
| CVP_SynchronizationSnowflake_BL | Core | 20 Public server actions `SP_<Entity>_<Verb>` in folders `ValueFramework_<Concept>` | Builds a `CALL` statement per entity and runs it through `CVP_Snowflake_BL.RunSnowflakeSQL`, then logs |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Value Framework master data | The entities of [cvp-core-value-framework.md](cvp-core-value-framework.md) that are mirrored: Calculator, Capability (+ `CapabilityEOPExpression` text), CapabilityExpression, FunctionalUseCase, ServiceOffer, ValueDriver and the links Calculator-ValueDriver, Capability-ValueDriver, ServiceOffer-Capability, ServiceOffer-FunctionalUseCase |
| Push | `SyncActivityMotion.Push`: OutSystems writes into Snowflake |
| Sync tag | `VALUE_FRAMEWORK`, the routing key stored in `SyncActivity.Tag` (Text 16) |

## 4. The Snowflake procedures called (the contract)
All use connection tag `"VCOE"` and schema `PROD_USERDEFINED.CVP` (hard-coded). Dates are sent as `TO_TIMESTAMP_NTZ('yyyy-MM-dd HH:mm:ss')`, booleans as `TRUE/FALSE`, texts as quoted literals.

| Action | Procedure (`CALL PROD_USERDEFINED.CVP.`) | Parameters |
|---|---|---|
| SP_Calculator_CreateOrUpdate / _ToggleActive | `CVP_VF_CALCULATOR_CREATEORUPDATE`, `_TOGGLEACTIVE` | id, name, description, IsActive, CreatedOn, UpdatedOn |
| SP_Capability_CreateOrUpdate / _ToggleActive | `CVP_VF_CAPABILITY_CREATEORUPDATE`, `_TOGGLEACTIVE` | id, name, description, EOP expression, IsActive, dates |
| SP_CapabilityExpression_CreateOrUpdate / _Delete | `CVP_VF_EOP_CAPABILITY_EXPRESSION_CREATEORUPDATE`, `_DELETE` | id, capability id, expression, description, dates |
| SP_FunctionalUseCase_CreateOrUpdate / _ToggleActive | `CVP_VF_FUSECASE_CREATEORUPDATE`, `_TOGGLEACTIVE` | id, tag, name, description, IsActive, dates |
| SP_ServiceOffer_CreateOrUpdate / _ToggleActive | `CVP_VF_SERVICEOFFER_CREATEORUPDATE`, `_TOGGLEACTIVE` | id, tag, name, description, type name, effort hours (Text), typical schedule duration (Text), IsActive, dates |
| SP_ValueDriver_CreateOrUpdate / _ToggleActive | `CVP_VF_VALUEDRIVER_CREATEORUPDATE`, `_TOGGLEACTIVE` | id, title, description, category name, IsActive, dates |
| SP_CalculatorToValueDriver_CreateOrUpdate / _Delete | `CVP_VF_CALCULATOR_TO_VALUEDRIVER_CREATEORUPDATE`, `_DELETE` | link id, calculator id, value driver id, description, dates |
| SP_CapabilityToValueDriver_CreateOrUpdate / _Delete | `CVP_VF_CAPABILITY_TO_VALUEDRIVER_CREATEORUPDATE`, `_DELETE` | same shape |
| SP_ServiceOfferToCapability_CreateOrUpdate / _Delete | `CVP_VF_SERVICEOFFER_TO_CAPABILITY_CREATEORUPDATE`, `_DELETE` | link id, service offer id, capability id, dates |
| SP_ServiceOfferToFUseCase_CreateOrUpdate / _Delete | `CVP_VF_SERVICEOFFER_TO_FUSECASE_CREATEORUPDATE`, `_DELETE` | same shape |

Callers (Dev map): `CVP_VF_Relationships_BL` (link actions: the CalculatorToValueDriver, CapabilityToValueDriver, ServiceOffer links) and `CVP_Backoffice_ValueFramework_CW` (entity edits). `_ToggleActive` of Calculator, Capability, FunctionalUseCase, ServiceOffer, ValueDriver and `SP_CapabilityExpression_Delete` have **no caller**: deactivating or deleting in OutSystems is therefore not propagated to Snowflake *(inferred from `oml map brief`; the Backoffice may call by another path)*.

## 5. Authentication and error handling
- **Authentication:** none of its own. Every call uses the shared Snowflake service account of the `SnowflakeConnection` row tagged `VCOE` (user + password in the entity, see [cvp-connector-snowflake.md](cvp-connector-snowflake.md)). The signed-in user is only recorded in `SyncActivity.UserId`.
- **Errors:** the result of `RunSnowflakeSQL` (`Success`) is **never checked**. Each action then writes `SyncActivity.WasSuccess = True` unconditionally. A failed push is logged as successful, and the caller gets no exception.
- **Transaction:** `LogSyncActivityEntry` runs in the caller's transaction; a rollback also deletes the log of a push that already reached Snowflake. Snowflake and OutSystems are not atomic.
- **Escaping:** description-like text has apostrophes removed (`Replace(Trim(x), "'", "")`, so the Snowflake copy silently loses apostrophes), while names and tags are concatenated raw (`CalculatorName`, `CapabilityName`, `FunctionalUseCaseTag/Name`, `ServiceOffer*Name`, `ValueDriverCategoryName`): an apostrophe in a name breaks the statement and is an injection vector.

## 6. Business rules found in logic
- A push carries the full row (create or update are the same call); there is no delta or version check (last write wins in Snowflake).
- Each action writes one `SyncActivity` row: Tag `VALUE_FRAMEWORK`, Type `OnDemand`, Motion `Push`, Description with the entity name and ids; the `Timed` type and `Pull`/`Control` motions are declared but not used.
- Link tables are pushed as separate rows with their own `LinkId`; deleting a link calls the matching `_Delete` procedure.

## 7. Roles and authorisation
No roles, no checks (system roles only). All 20 actions and the 3 CS wrappers are Public. Anyone who references the module can push arbitrary data into the Snowflake VF tables using the shared account. **BLOCKER-level gap against os-standards section 6** (no server-side authorisation), mitigated only by internal consumers.

## 8. Dependencies (producer / consumer)
| Module | Consumes | Consumed by |
|---|---|---|
| CVP_Synchronization_CS | (System) | CVP_Synchronization_BL, CVP_SynchronizationSnowflake_BL, CVP Backoffice (`CVP_Backoffice_Synchronization_CW`) |
| CVP_Synchronization_BL | CVP_Synchronization_CS | CVP_SynchronizationSnowflake_BL (20 calls) |
| CVP_SynchronizationSnowflake_BL | CVP_Snowflake_BL (connector), CVP_Synchronization_BL / _CS | `CVP_VF_Relationships_BL` (Core Value Framework), `CVP_Backoffice_ValueFramework_CW` |

Direction: Value Framework (Core) -> Synchronization (Core) -> Snowflake connector (Foundation-like). The actions take **primitive parameters**, not VF structures, so there is no reference back to the Value Framework and no cycle. Weak point: the VF write path and the Snowflake push are two separate calls made by the consumer, so forgetting the push (as for the toggles) leaves Snowflake stale.

## 9. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No role / server-side authorisation (section 7) | Any consumer can push or delete data in Snowflake | Role check or private actions behind a facade |
| BLOCKER | SQL by string concatenation with unescaped names, tags and category names; apostrophes silently deleted from descriptions | Injection and data loss | One escaping helper (double the apostrophe) or bind parameters in `CVP_Snowflake_BL` |
| MAJOR | `WasSuccess = True` hard-coded; `RunSnowflakeSQL.Success` ignored in 20/20 actions | Failures invisible | Use `Success`, raise a user exception, log the connector message |
| MAJOR | Hard-coded `"VCOE"` and `PROD_USERDEFINED.CVP`; Dev may write to the Prod schema | Not environment aware | Site Properties per environment |
| MAJOR | Toggle / delete not propagated (6 actions without callers) | Snowflake keeps deactivated or deleted items | Call the matching `SP_` from the VF `_ToggleActive` path, or a reconcile timer |
| MAJOR | Dual write not atomic; no retry or outbox | Divergence between OutSystems and Snowflake | Outbox table + timer, or full re-sync action |
| MINOR | Log written in the caller's transaction | Log lost on rollback | Separate transaction or Light BPT |
| MINOR | `SyncActivity` audit and timestamps optional; no purge | Growth; weak data quality | Mandatory audit; retention timer |
| MINOR | Unused declared values (`Timed`, `Pull`, `Control`); no descriptions | Dead model, undocumented API | Remove or document |

## 10. Open questions
1. Who owns the Snowflake procedures `CVP_VF_*` and what do they do on failure (idempotent merge by id)?
2. Is there a full re-sync path (initial load or repair)? None found in these modules.
3. Are the 6 unused toggle / delete actions called from a Backoffice screen that is not in the map?
4. Does Dev write to `PROD_USERDEFINED.CVP` (depends on the Dev `VCOE` connection row)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Actions | Snowflake push actions `SP_<Entity>_<Verb>` (`CreateOrUpdate`, `ToggleActive`, `Delete`; links `SP_<A>To<B>_...`) in folders `ValueFramework_<Concept>` | SynchronizationSnowflake_BL | 20/20 | Matches TC-ACT-07 (folder naming new) |
| Logging | One activity-log write per action through `Log<X>ActivityEntry`, Tag Text(16), Description with ids | LogSyncActivityEntry | 20/20 calls | Matches TC-OTHER-04 |
| Snowflake write | `CALL PROD_USERDEFINED.CVP.CVP_VF_<ENTITY>_<VERB>(...)`, dates as `TO_TIMESTAMP_NTZ('yyyy-MM-dd HH:mm:ss')`, booleans `TRUE/FALSE` | SP_Calculator_CreateOrUpdate | 20/20 | Matches TC-ACT-06 (Contradicts baseline section 6, see deviations) |
| CS wrapper | `SyncActivity_CreateOrUpdate/_Delete/_ToggleActive`, exception `SyncActivityNotFound`, folder `SyncActivityAPIs` | CVP_Synchronization_CS | 3/3 | Matches TC-ACT-01, TC-OTHER-01/02 |
| Statics | `SyncActivityType`, `SyncActivityMotion` follow Id/Label/Order/Is_Active | CVP_Synchronization_CS | 2/2 | Matches TC-ENT-03 |
| Parameters | Entity attributes flattened with the entity name as prefix (`CapabilityIsActive`, `ServiceOfferTag`) instead of passing the entity | SP_* | 20/20 (link actions use `LinkId`, `CreatedOn`) | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| SP_ | Prefix of an action that pushes one entity to a Snowflake stored procedure | Action names |
| Push / Pull / Control | Values of `SyncActivityMotion`: direction (OutSystems -> Snowflake, reverse) or control action | Static entity |
| OnDemand / Timed | Values of `SyncActivityType`: user-triggered vs scheduled sync; only OnDemand is used | Static entity |
| VALUE_FRAMEWORK | Tag written by every Value Framework push | SP_* actions |
| FUSECASE | Snowflake abbreviation of Functional Use Case (`CVP_VF_FUSECASE_*`) | Procedure names |

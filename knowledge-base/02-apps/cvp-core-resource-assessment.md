# CVP Core Resource Assessment

Source: local Dev `.oml` export (last modified 2026-09-16), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b). 1 module (Service). Data model: none (no entities).

**Function (landscape row):** Empty placeholder Core service for the AI Resource Assessment (module `CVPCoreAIResourceAssessment`); holds no entity, action, structure or setting. The functionality sits in the UI app `AIResourceAssessment` (Reactive).

## 1. Purpose
The module exists as the future Core layer of the **AI Resource Assessment** feature. `oml inspect --own` reports only the two system site properties `TenantId` and `TenantName` and the default platform types: **no entities, no static entities, no actions, no structures, no roles, no exceptions, no integrations**. The `kb` map shows no caller and no producer (layer "Foundation" as classified by the map because it holds nothing).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVPCoreAIResourceAssessment | Service | nothing | Placeholder (module name does not follow `CVP_<Concept>_<Suffix>`: no underscore, no `_CS`/`_BL`) |

## 3. Business concepts
None in the model. From the UI app name and the Token Analysis context: *resource assessment of AI products for a customer* (inferred, unverified).

## 4. Business rules found in logic
None.

## 5. Integrations, timers, site properties, roles
None (site properties only `TenantId`, `TenantName`).

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | none | |
| Consumed by | none in the map; the UI `AIResourceAssessment` may hold its own data *(unverified, not analysed in this wave)* |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MINOR | Module name does not follow the team convention `CVP_<Concept>_<Suffix>` (TC-MOD-01) and has no layer suffix | Inconsistent naming; unclear layer | Rename or retire |
| MINOR | Empty module published as an application of its own | Dead weight in the factory, an extra deploy unit | Retire or fill it |
| INFO | The app is in the PROD list, so it is deployed empty | | Confirm with the owner |

## 8. Open questions
1. Is this the planned home for the data of `AIResourceAssessment` (UI)? Who owns it?
2. Can it be retired?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | One Core module without underscores and without suffix | CVPCoreAIResourceAssessment (same style as `CVPCoreAuthentication_*`) | 1 here | Contradicts TC-MOD-01 (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Resource Assessment | AI resource assessment feature; no data in this module | module and UI app names |

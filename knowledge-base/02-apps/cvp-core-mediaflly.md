# CVP Core Mediaflly

Source: local Dev `.oml` export (last modified 2026-08-31), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_Mediaflly_CS.md](../01-data-model/CVP_Mediaflly_CS.md).

**Function (landscape row):** Core data holder for the Mediafly integration: one entity, MediaflyAnalysisProfile (analysis name, Mediafly id, Salesforce account and opportunity ids, country, region, operation size, industry); no logic, no consumers in the map.

## 1. Purpose
**Mediafly** is a sales-enablement platform; this app stores the **profile of a business-benefit analysis started from Mediafly**: analysis name, external `MediaflyId`, 18-digit Salesforce account and opportunity ids, country and region, operation size, industry and a completeness flag. There is no integration, action or import logic in this module: the data is written by whichever UI/BL calls the generated entity actions *(inferred)*. The app/module name is spelled **Mediaflly** (double l) while entity and attributes use **Mediafly**.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_Mediaflly_CS | Service (`_CS`, Core) | MediaflyAnalysisProfile | Analysis profile |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Mediafly analysis profile | Header of a "Business Benefit" analysis (entity description) imported or launched from Mediafly |
| Completeness flag | Whether the profile has all data needed to run the analysis *(inferred)* |

## 4. Business rules found in logic
None (no actions).

## 5. Integrations, timers, site properties, roles
No REST/SOAP consumed or exposed in this module. Site properties `TenantId`, `TenantName`. No roles.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | none | |
| Consumed by | none in the map | consumers *(unverified)*; probably a UI/Automation module that builds benefits from a Mediafly request |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No wrapper, no role/ownership check: account and opportunity data written directly by any consumer; Public entity | os-standards §3, §6 | Add `MediaflyAnalysisProfile_CreateOrUpdate/_Delete` with audit and role checks; Expose Read Only |
| MAJOR | No audit attributes, no `Is_Active` | Cannot trace who created a profile | Add audit |
| MAJOR | `Region`, `Country`, `Industry` as free Text 50 instead of the Region static and the industry taxonomy | Inconsistent reporting, no join with Value Framework | Use `CVP_System_CS.Region` and `CVP_VF_IndustryTaxonomy_CS` |
| MINOR | `MediaflyId` Integer, not unique indexed; Salesforce ids as Text 50 (18 expected); no description on attributes | Duplicates, wrong format accepted | Unique index, Text 18 |
| MINOR | Module name typo "Mediaflly" | Searchability | Rename the app/module label (data-safe: only module rename affects references) |

## 8. Open questions
1. Which module imports Mediafly requests and how is it authenticated?
2. Is `OperationSize` the number of agents or interactions (unit)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Salesforce ids | 18-digit ids stored as text attributes named `...EighteenDigitId` / `Account18Digit` / `ACCOUNT_18DIGIT_ID` | MediaflyAnalysisProfile.AccountEighteenDigitId | 3 spellings across apps | New (inconsistency) |
| Entity without audit | No CreatedBy/On | MediaflyAnalysisProfile | 1/1 | Contradicts TC-ENT-02 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Mediafly | Sales-enablement platform that originates the analysis request | MediaflyId |
| Business Benefit | Type of analysis the profile belongs to | entity description |

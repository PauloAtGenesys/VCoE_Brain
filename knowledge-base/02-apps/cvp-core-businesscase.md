# CVP Core BusinessCase

Source: local Dev `.oml` export (last modified 2026-08-04), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_BusinessCase_CS.md](../01-data-model/CVP_BusinessCase_CS.md).

**Function (landscape row):** System of record for the Business Case header (account, opportunity, status) and the catalogue of its 31 sections grouped in five pillars; consumed by the Business Case UI and Connected Insights.

## 1. Purpose
Holds one record per **Business Case** (name, Salesforce account and opportunity ids, status Creation / Under Review / Completed) and a static map of the sections the business case UI shows (Dashboard, Profile, Collaboration, Strategic Goals, Cost Analysis, Business Benefits Analysis, The Bottom Line...), grouped in General, Business Deliverability, Technical Feasibility, Financial Viability and Summary. The content of each section is owned by other apps (Cost Analysis, Benefit Analysis, Collaboration) *(inferred)*.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_BusinessCase_CS | Service (`_CS`, Core) | BusinessCase; statics BusinessCaseStatus, BusinessCaseScreenGroups, BusinessCaseScreens; 4 wrappers; 3 exceptions | Business case header and section catalogue |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Business Case | Account + opportunity with a lifecycle status; the container of the pillars |
| Pillars (screen groups) | General, BusinessDeliverability, TechnicalFeasibility, FinancialViability, Summary |
| Screen (section) | One of 31 ordered sections; `Module` and `ScreenName` filled only for Dashboard and CostAnalysis |

## 4. Business rules found in logic
- New business cases always start in status **Creation** (the create path overwrites any status passed in).
- `BusinessCase_ChangeStatus` accepts any status for an existing case (no transition rules, no completeness check); missing case raises `BusinessCaseNotFound`.
- Delete is a hard delete (`BusinessCase_Delete`); soft delete via `_ToggleActive`.
- Account and opportunity are stored as text plus 18-char Salesforce ids; no validation of the id format or of existence.

## 5. Integrations, timers, site properties, roles
None. Site properties `TenantId`, `TenantName`. No roles, REST, SOAP, SQL or timers. Salesforce data enters through the UI or another module *(unverified)*.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Produces to | (System) only | no other producers |
| Consumed by | `CVP_BusinessCase` (UI, referenced by the string "/CVP_BusinessCase" in the static records) | the module itself is not in the analysed folder |
| Consumed by | `ConnectedInsights` (UI) | reads BusinessCase per the project map |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No role/ownership check in `BusinessCase_CreateOrUpdate/_ChangeStatus/_Delete/_ToggleActive`; no filter by owner (IDOR if a consumer passes an id from the client) | os-standards §6 | Check role and that the caller owns/collaborates on the case |
| MAJOR | No state-machine for status (Completed can go back to Creation) | Business rule missing | Define allowed transitions |
| MINOR | Unused exceptions `CostAnalysisNotFound`, `GroupAlreadyExists` | Copied from another module | Remove |
| MINOR | Hardcoded UI routes as text in static records (`Module`, `ScreenName`), 29 of 31 empty | Silent drift when screens rename | Link by static identifier in the UI |
| MINOR | Hard delete with no check of dependent section data | Orphans in other apps | Soft delete only, or a `CanDelete` check |
| INFO | Account name stored as text beside the Salesforce id | Duplicated data | Accept or resolve through Salesforce mirror |

## 8. Open questions
1. Which module owns the section data (costs, benefits) and how is it linked (no FK here)?
2. Is `BusinessCaseScreens` used to build the menu and permissions?
3. Who is allowed to move a case to Completed?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CRUD wrapper | `<Entity>_CreateOrUpdate/_Delete/_ToggleActive` with API-style descriptions ("API to ...") | BusinessCase_* | 4/4 | Matches TC-ACT-01 |
| Not-found exception | `<Entity>NotFound` | BusinessCaseNotFound | 1/1 used | Matches TC-OTHER-02 |
| Status as static entity | `<Entity>Status` static with Order and Is_Active | BusinessCaseStatus | 1/1 | Matches TC-ENT-03 |
| Section catalogue | Static entity listing UI sections grouped by a static group entity | BusinessCaseScreens/ScreenGroups | 1/1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Business Case | Customer-specific justification of a Genesys investment, in five pillars | BusinessCase entity, screen groups |
| Business Deliverability / Technical Feasibility / Financial Viability | Pillars of the business case | BusinessCaseScreenGroups |

# CVP_BusinessCase_CS — data model

Source: local `.oml` (Dev export, last modified 2026-08-04), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core BusinessCase ([../02-apps/cvp-core-businesscase.md](../02-apps/cvp-core-businesscase.md)). Service module.
Purpose: header record of a **Business Case** (account + opportunity + status) and the static catalogue of its screens/sections. The content of each section lives in other apps (Cost Analysis, Benefits, Collaboration...) and is tied together by the business case id *(inferred)*.
Limits: Expose Read Only, Delete Rule and indexes are not reported by `oml inspect` (*unverified*).

## Entities
| Entity | Public | Attributes | Notes |
|---|---|---|---|
| BusinessCase | yes | Id Long Integer; BusinessCaseStatusId (BusinessCaseStatus Id, **mandatory**); Name Text 256 mandatory; Account Text 256 mandatory; AccountSFDCId Text 18 mandatory; Opportunity Text 256; OpportunitySFDCId Text 18; CreatedBy, UpdatedBy User Id; CreatedOn, UpdatedOn mandatory DateTime; Is_Active Boolean mandatory | Description in model: "Entity with the Customer Value Platform Business Case Data". 18-character Salesforce ids stored as text; no FK to any account entity |

## Static entities (Public; Integer Id, Label Text 50, Order, Is_Active)
| Entity | Extra attributes | Records |
|---|---|---|
| BusinessCaseStatus | none | Creation(1), UnderReview(2), Completed(3) |
| BusinessCaseScreenGroups | none | General(1), BusinessDeliverability(2), TechnicalFeasibility(3), FinancialViability(4), Summary(5) |
| BusinessCaseScreens | BusinessCaseScreenGroupId (-> ScreenGroups), Module Text 50, ScreenName Text 150 | 31 sections ordered 1..31: Dashboard(1), Profile(2), Collaboration(3), ActivityLog(4), Attachments(5), TrainingContent(6), Settings(7) in General; TheCustomer, StrategicGoals, BusinessChallenges, FunctionalCapabilities, CustomerExperience, EmployeeExperience, PersonasAndOutcomes, OpportunityAreas, AssociatedRisk in BusinessDeliverability; ImplementationPhases, FunctionalUseCases, Customizations, ExecutionTimeline, TransformationRequirements, AbilityToExecute, SuccessAndSupport, ChangeManagement, PersonalizedEvolution in TechnicalFeasibility; InvestmentDetails, CommercialConditions, CostAnalysis, BusinessBenefitsAnalysis in FinancialViability; SummaryOfAlignment, TheBottomLine in Summary. `Module`/`ScreenName` are filled only for Dashboard (`/CVP_BusinessCase`, `/Dashboard`) and CostAnalysis (`/CVP_BusinessCase`, `/CostAnalyses`); the other 29 have no link yet |

```mermaid
erDiagram
  BusinessCase }o--|| BusinessCaseStatus : BusinessCaseStatusId
  BusinessCaseScreens }o--o| BusinessCaseScreenGroups : BusinessCaseScreenGroupId
```

## Logic (folder of 4 Public wrappers)
- `BusinessCase_CreateOrUpdate(BusinessCase) -> BusinessCaseId`: on create sets CreatedBy/On, UpdatedBy/On **and forces `BusinessCaseStatusId = Creation`** (any status passed in is overwritten); on update sets UpdatedBy/On.
- `BusinessCase_ChangeStatus(BusinessCaseId, BusinessCaseStatusId)`: loads the record; if missing raises `BusinessCaseNotFound`; else saves with the new status. No transition rules (any status to any status), no role check.
- `BusinessCase_Delete(BusinessCaseId)`: hard delete through the entity action.
- `BusinessCase_ToggleActive(BusinessCaseId)`: soft delete flag.
User exceptions: `BusinessCaseNotFound`, `CostAnalysisNotFound` (unused here, copied), `GroupAlreadyExists` (unused here). Site properties: `TenantId`, `TenantName`. No roles, no timers, no REST.
Read by `ConnectedInsights` (a UI module) per the project map.

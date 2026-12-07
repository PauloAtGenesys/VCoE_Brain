# CVP_VF_BusinessUseCase_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: business-level use cases (sales storyline: scenario, what-if, best fit, from-to, differentiation, storyboard) with their pain points, discovery questions, differentiation statements and linked resources. A use case may be "Umbrella" (agnostic, vertical-independent) or "Vertical" (a vertical-specific variant pointing to its agnostic parent).

## Entities (all Public, Expose Read Only = Yes; audit attributes CreatedBy/UpdatedBy = User Identifier, Protect; CreatedOn/UpdatedOn mandatory DateTime; Is_Active mandatory Boolean default True)
### BusinessUseCase
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto | PK | |
| Tag | Text 10 | Yes | short code |
| Name | Text 256 | Yes | |
| Scenario, WhatIf, BestFit, FromTo, Differentiation, Summary, StoryboardNarrative, StoryboardSteps | Text 2048 each | No | storyline fields |
| BusinessUseCaseTypeId | BusinessUseCaseType Id | No | FK static, Protect |
| SalesforceVerticalId | `CVP_System_CS/SalesforceVertical` Id | No | FK, Protect |
| AgnosticBusinessUseCaseId | BusinessUseCase Id | No | **self FK** (vertical variant -> umbrella parent), Protect |
| Created*/Updated*/Is_Active | as above | | |
`Differentiation` (text 2048) coexists with the child entity `BusinessUseCaseDifferentiation` *(inferred: legacy vs normalised)*.

### BusinessUseCaseDifferentiation: Id, BusinessUseCaseId (FK Protect, mandatory), Statement (Text 256, mandatory), audit.
### BusinessUseCaseDiscoveryQuestion: Id, BusinessUseCaseId (FK Protect, mandatory), Description (Text 256, mandatory), audit.
### BusinessUseCasePainPoint: Id, BusinessUseCaseId (FK Protect, mandatory), Description (Text 256, mandatory), audit.
### BusinessUseCaseResource: Id, Name (Text 128, mandatory), Description (Text 512), URL (Text 256), BusinessUseCaseResourceType (FK static, Protect, mandatory), audit. No FK to BusinessUseCase: links are many-to-many in `CVP_VF_Relationships_CS` *(inferred)*.

### Static entities (Id Integer auto, Label Text 50, Order, Is_Active; Public, read only, translations on)
| Entity | Records (Identifier -> Label, Order) |
|---|---|
| BusinessUseCaseType | Umbrella (1), Vertical (2) |
| BusinessUseCaseResourceType | Document (1), Video (2), CustomerStory "Customer Story" (3), CVPTool "CVP Tool" (4), External (5), InternalResource "Internal Resource" (6), GenieUseCase "Genie Use Case Link" (7), GenieAsset "Genie Asset" (7), GenieHub "Genie Hub" (7). Three records share Order 7 |

```mermaid
erDiagram
  BusinessUseCase }o--o| BusinessUseCaseType : BusinessUseCaseTypeId
  BusinessUseCase }o--o| SalesforceVertical : SalesforceVerticalId
  BusinessUseCase }o--o| BusinessUseCase : AgnosticBusinessUseCaseId
  BusinessUseCaseDifferentiation }o--|| BusinessUseCase : BusinessUseCaseId
  BusinessUseCaseDiscoveryQuestion }o--|| BusinessUseCase : BusinessUseCaseId
  BusinessUseCasePainPoint }o--|| BusinessUseCase : BusinessUseCaseId
  BusinessUseCaseResource }o--|| BusinessUseCaseResourceType : BusinessUseCaseResourceType
```
All delete rules Protect.

## Logic
Template CRUD (see [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md)) x5: `BusinessUseCase_*`, `BusinessUseCaseDifferentiation_*`, `BusinessUseCaseDiscoveryQuestion_*`, `BusinessUseCasePainPoint_*`, `BusinessUseCaseResource_*` (`_CreateOrUpdate/_Delete/_ToggleActive`). None referenced inside the module. Roles: system only.
Producers: CVP_System_CS (SalesforceVertical).

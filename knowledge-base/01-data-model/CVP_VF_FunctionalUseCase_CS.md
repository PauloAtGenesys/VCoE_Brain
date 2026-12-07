# CVP_VF_FunctionalUseCase_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **Functional Use Cases**: product-level (platform / app-template) use cases with business context, challenge, solution, business flow, instructional video and documentation links. Complements `BusinessUseCase` (sales-level) in `CVP_VF_BusinessUseCase_CS`.

## Entities
### FunctionalUseCase (Public, read only; folder `FunctionalUseCases`; label attribute Tag)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| Tag | Text 5 | No | label attribute |
| Name | Text 256 | Yes | |
| Description | Text 1024 | No | |
| BusinessContext, Challenge, Solution, Summary, BusinessFlowDescription | Text **8192** each | No | large text (NVARCHAR(MAX)-class) |
| InstructionalVideoURL, DocumentationURL | Text 256 | No | external URLs stored as data |
| isAppTemplate | Boolean | No | default False; **camelCase `isAppTemplate`** deviates from `Is<Name>` convention |
| CreatedBy | User Id | **Yes** | Protect (mandatory, unlike peers) |
| CreatedOn | DateTime | Yes | |
| UpdatedBy / UpdatedOn | User Id / DateTime | No | |
| Is_Active | Boolean | Yes | default True |
No static entities, no relations other than User.

```mermaid
erDiagram
  FunctionalUseCase }o--|| User : "CreatedBy (Protect)"
  FunctionalUseCase }o--o| User : "UpdatedBy (Protect)"
```

## Logic and timers
| Element | Detail |
|---|---|
| FunctionalUseCase_CreateOrUpdate | "API to create or update a Functional Use Case" |
| FunctionalUseCase_ToggleActive | "API to change whether the functional use case is active or not". **No `_Delete`.** |
| BootstrapFunctionalUseCases (server action) | Seeds the table from an Excel file **only if the table is still empty**. Referenced by the timer below. Resource/Excel details not inspected *(unverified)*. |
| Timer `BootstrapFunctionalUseCases` | Schedule **WhenPublished**, timeout 20 min, priority Normal: runs on every publish of the module (idempotent by the empty-table check). |
Site properties: none. Roles: system only.

# CVP_VF_Persona_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: buyer/stakeholder **Personas** ("Narrative" section) with job description, motivations and KPIs they care about.

## Entities
### Persona (Public, read only)
Id (Long, auto), Name (Text 64), JobDescription (Text 512), Motivations (Text 512), KPIs (Text 512; free text, **not** a relation to the KPI/PerformanceMetric entities), CreatedBy/UpdatedBy (User Id, Protect), CreatedOn/UpdatedOn (DateTime, mandatory), Is_Active (Boolean, mandatory, default True). All text attributes optional. No other FKs; links to use cases live in `CVP_VF_Relationships_CS` (e.g. `BusinessUseCaseAttachPersona` actions seen in Backoffice).

```mermaid
erDiagram
  Persona }o--o| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic
Template CRUD: `Persona_CreateOrUpdate/_Delete/_ToggleActive`. Not referenced inside the module. Roles: system only.

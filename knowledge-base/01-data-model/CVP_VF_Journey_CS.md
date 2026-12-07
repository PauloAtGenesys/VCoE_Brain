# CVP_VF_Journey_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **Customer journeys** (optionally vertical-specific) and their **stages** (steps). A Calculator is attached to a journey stage (`Calculator.JourneyEventId -> JourneyStage`).

## Entities (Public, read only; Id Long auto; Name Text 128 optional; Description Text 1024 optional; CreatedBy/UpdatedBy User Id Protect; CreatedOn/UpdatedOn mandatory; Is_Active mandatory default True)
| Entity | Extra attributes | FK |
|---|---|---|
| Journey | VerticalId (IndustryVertical Id, optional) | `CVP_VF_IndustryTaxonomy_CS/IndustryVertical`, Protect |
| JourneyStage | Step (Text 5, optional; ordinal label), JourneyId (Journey Id, **mandatory**) | Journey, Protect |

```mermaid
erDiagram
  Journey }o--o| IndustryVertical : VerticalId
  JourneyStage }o--|| Journey : JourneyId
```

## Logic
`Journey_CreateOrUpdate/_Delete/_ToggleActive`, `JourneyStage_CreateOrUpdate/_ToggleActive`, and **`Event_Delete`** (name left over from the former "JourneyEvent" entity; presumably deletes a JourneyStage *(inferred, not opened)*). No `JourneyStage_Delete`. Not referenced inside the module. Roles: system only.
Naming drift: Calculator FK `JourneyEventId` -> JourneyStage; Backoffice labels "Journey Stages".

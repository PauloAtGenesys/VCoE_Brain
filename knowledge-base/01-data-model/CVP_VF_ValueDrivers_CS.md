# CVP_VF_ValueDrivers_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Service module. Last-changed date not captured.
Purpose: **Value Drivers**, the business levers through which Genesys capabilities create value, classified as Efficiency or Loyalty. Linked to Calculators and Capabilities in `CVP_VF_Relationships_CS` (`CalculatorValueDriver`, `CapabilityValueDriver`). Pushed to Snowflake via `SP_ValueDriver_*` (`CVP_SynchronizationSnowflake_BL`).

## Entities
### ValueDriver (Public, **Expose Read Only = No**)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| Title | Text 128 | Yes | (no label attribute set) |
| Description | Text 512 | No | |
| ValueDriverCategoryId | ValueDriverCategory Id | Yes | Protect |
| CreatedBy / UpdatedBy | User Id | No | Protect |
| CreatedOn / UpdatedOn | DateTime | **No** | (mandatory in other VF modules) |
| Is_Active | Boolean | Yes | default True |
Attribute descriptions say "calculator" (copy-paste).

### ValueDriverCategory (static, Public, read only, translations; Id Integer, Label 50, Order, Is_Active)
| Order | Identifier |
|---|---|
| 1 | Efficiency |
| 2 | Loyalty |

```mermaid
erDiagram
  ValueDriver }o--|| ValueDriverCategory : ValueDriverCategoryId
```

## Logic
`ValueDriver_CreateOrUpdate`, `ValueDriver_Delete`, `ValueDriver_ToggleActive` (no descriptions). Template as in [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md). Bulk removal of drivers from links is in `CVP_VF_Relationships_BL` (`Remove*`). Roles: system only (not retrieved).
Deviation: `ExposeReadOnly = No` lets consumers write directly to the entity, bypassing the wrapper (MAJOR-ish, cf. Measure).

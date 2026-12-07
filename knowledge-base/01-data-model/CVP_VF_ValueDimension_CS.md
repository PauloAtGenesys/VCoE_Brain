# CVP_VF_ValueDimension_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Service module. Last-changed date not captured.
Purpose: **Value Dimension**: a named category of value (name + description). No FK to or from other entities in this module; consumers unverified *(inferred: grouping of value, possibly related to ValueDriver)*.

## Entities
### ValueDimension (Public, read only; multi-tenant inherited)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| Name | Text 256 | **No** | label attribute; optional name is odd |
| Description | Text 1024 | **Yes** | |
| CreatedBy / UpdatedBy | User Id | No | Protect |
| CreatedOn / UpdatedOn | **DateTime** | Yes | (Transformation_CS uses Date for the same pair) |
| Is_Active | Boolean | Yes | default True |
Attribute descriptions say "measure" (copy-paste from Measure_CS).

```mermaid
erDiagram
  ValueDimension }o--o| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic
`ValueDimension_CreateOrUpdate`, `ValueDimension_ToggleActive` (no descriptions). **No Delete wrapper.** Template as in [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md). Roles: system only (not retrieved).

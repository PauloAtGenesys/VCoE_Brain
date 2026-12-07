# CVP_VF_XOLevel_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Service module. Last-changed date not captured.
Purpose: **XO Level** (Experience Orchestration maturity level): a named level with a short brief and a long description. Linked to Calculators and Capabilities in `CVP_VF_Relationships_CS` (`CalculatorXOLevel`, `CapabilityXOLevel`). The expansion "XO" is inferred; EOP uses "XO level 4" (see `CVP_VF_EOP_CS`).

## Entities
### XOLevel (Public, read only)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| Name | Text 50 | Yes | (no label attribute set) |
| Brief | Text 1024 | No | |
| Description | Text 4096 | No | |
| CreatedBy / UpdatedBy | User Id | No | Protect |
| CreatedOn / UpdatedOn | DateTime | No | |
| Is_Active | Boolean | Yes | default True |
Attribute descriptions say "calculator" (copy-paste). No FKs besides User.

```mermaid
erDiagram
  XOLevel }o--o| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic
`XOLevel_CreateOrUpdate`, `XOLevel_Delete`, `XOLevel_ToggleActive` (no descriptions). Template as in [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md). Bulk removal in `CVP_VF_Relationships_BL`. Roles: system only (not retrieved).

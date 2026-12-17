# CVP_VF_Transformation_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-08-04 Paulo Resende. Service module.
Purpose: **Transformation** = a named, tagged impact input (default value, number format/precision) that can be tied to a Journey Stage. Used with the three scenario types (Conservative / Likely / Optimistic) and with confidence levels (how well an impact percentage is substantiated). Exact consumer unverified *(inferred: calculators / EOP uplift inputs)*.

## Entities
### Transformation (Public, read only)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | description says "operational data metric" (copy-paste) |
| Tag | Text 10 | No | label attribute |
| Name | Text 256 | Yes | |
| Description | Text 1024 | No | |
| DefaultValue | Decimal(37,8) | No | |
| NumberFormatId | NumberFormat Id (CVP_System_CS, static) | Yes | Protect |
| NumberPrecisionId | NumberPrecision Id (CVP_System_CS, static) | No | Protect |
| JourneyStageId | JourneyStage Id (CVP_VF_Journey_CS) | No | Protect |
| CreatedBy / UpdatedBy | User Id | No | Protect |
| CreatedOn / UpdatedOn | DateTime | Yes | |
| Is_Active | Boolean | Yes | default True |

### TransformationValueType (static, Public, read only, translations; Id Integer, Label 50, Order, Is_Active)
Conservative (1), Likely (2), Optimistic (3). All active.

### TransformationConfidenceLevel (static, Public, read only, translations; Id Integer, Label 50, Order, Description 256, Is_Active)
| Order | Identifier | Description |
|---|---|---|
| 1 | Validated | Impact percentage confirmed using customer data, operational analysis, or agreed validation. |
| 2 | Calibrated | Benchmark adjusted through customer discovery, process context, and stakeholder input. |
| 3 | Contextualized | Benchmark adjusted using industry, region, company size, or use-case characteristics. |
| 4 | BenchmarkBased | Standard benchmark applied with limited customer-specific adjustment. |

```mermaid
erDiagram
  Transformation }o--|| NumberFormat : NumberFormatId
  Transformation }o--o| NumberPrecision : NumberPrecisionId
  Transformation }o--o| JourneyStage : JourneyStageId
```
Neither static entity is referenced by `Transformation` inside this module (no FK): scenario values per transformation presumably live elsewhere *(unverified)*.

## Logic
Server actions (all Public): `Transformation_CreateOrUpdate`, `Transformation_Delete` (its description says "change whether active": copy-paste of ToggleActive), `Transformation_ToggleActive`, and **`Transformation_CreateAllTags`** (no description; non-template, probably a one-off data-fix that generates Tags for existing rows *(inferred from name; body not read: getServerAction call failed with a session-token error)*). Template wrappers as described in [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md). Roles: system only (not retrieved for this module).

## AIPI-5 verification (2026-12-15)
`Transformation`: `Tag` optional Text 10 (Dev tags are all `TR.<n>`), `Name` mandatory Text 256, `Description` Text 1024, `NumberFormatId` **mandatory**, `Is_Active` mandatory default True. Read by `CVP_CalculatorCatalog_BL`; the API orders transformations by natural tag order (text prefix, then number numerically, then Id).

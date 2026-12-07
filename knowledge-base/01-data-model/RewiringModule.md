# RewiringModule — data model

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: Backend Tools ([../02-apps/backend-tools.md](../02-apps/backend-tools.md)). Last modified (file header): 2026-09-16. Reactive (CrossDevice) module.
Purpose: scratch / safety-copy tables for the one-off "rewiring" of calculators to transformations and for resetting benchmark values. **Not** a system of record.

## Entities (all private except TransformationBenchmarkBackup)
All have Id (Long Integer, auto) and CreatedBy/UpdatedBy (User Identifier, mandatory), CreatedOn/UpdatedOn (Date Time, mandatory), Is_Active (Boolean, mandatory), unless noted.

| Entity | Attributes | FKs and delete rules |
|---|---|---|
| CalculatorTrBackup | CalculatorId, TransformationId, Is_Minimum (Boolean) | Calculator (`CVP_VF_Calculator_CS`) **Delete**, Transformation (`CVP_VF_Transformation_CS`) **Delete** |
| CalculationStepDependencyBackup | CalculationStepId, TypeOfDependencyId, DependsOnCalculationStepId, DependsOnCalculatorMeasureId, DependsOnTransformationId | CalculationStepId **Delete**; DependsOnTransformationId (to CVP_VF_Relationships_CS `CalculatorTransformation`) **Ignore**; others Protect |
| CalculatorTransformationMatrix | CalculatorName (Text 300), TransformationTag (Text 300), Is_Minimum | none (names, not FKs) |
| TransformationBenchmarkBackup (**Public**) | CalculatorId, TransformationId, Conservative/Likely/Optimistic (Decimal 37), CreatedOn/UpdatedOn are **Date** (not DateTime) | Protect (not shown); no mandatory FKs; no CreatedBy mandatory |

```mermaid
erDiagram
  CalculatorTrBackup }o--|| Calculator : "Delete"
  CalculatorTrBackup }o--|| Transformation : "Delete"
  CalculationStepDependencyBackup }o--|| CalculationStep : "Delete"
  CalculationStepDependencyBackup }o--o| CalculatorTransformation : "Ignore"
  TransformationBenchmarkBackup }o--o| Calculator : "Protect"
  TransformationBenchmarkBackup }o--o| Transformation : "Protect"
```
Observation: backup tables with FK **Delete** to Core entities lose their rows when the Core row is deleted, which defeats a backup. Use Ignore or store plain values.

Structure: `TransformationBenchmarkStructure` (TransformationBenchmarkId, Conservative, Likely, Optimistic).

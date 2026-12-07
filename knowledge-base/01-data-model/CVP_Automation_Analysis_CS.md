# CVP_Automation_Analysis_CS — data model

Source: local `.oml` (Dev export, last modified 2026-09-22), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Automation ([../02-apps/cvp-core-automation.md](../02-apps/cvp-core-automation.md)). Service module.
Purpose: **configuration of the analyses** (which Measures receive volumes and with which formula) plus the **structures** exchanged by the three analysis BL modules (Benefits, Tokens, Insights).
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*; the recon found MeasureId Delete Rule = Ignore).

## Entities (Public; Id Long Integer; **no audit attributes, no Is_Active**)
| Entity | Attributes | FK |
|---|---|---|
| EOP_AnalysisVolumeInputConfig | MeasureId (optional); Formula Text 128 mandatory | `CVP_VF_Measure_CS.Measure` |
| RV_AnalysisVolumeInputConfig | MeasureId (optional); Formula Text 128 mandatory | Measure |
| ConfigurationAnalysisSalaryInput | MeasureId (optional) | Measure (marks the Measure that takes the salary input) *(inferred)* |
Wrappers: `<Entity>_CreateOrUpdate` and `<Entity>_Delete` (no ToggleActive). The Formula is a text expression evaluated by the EOP/RV BL to compute a Measure value from telemetry volumes *(inferred; evaluation not read)*.

```mermaid
erDiagram
  EOP_AnalysisVolumeInputConfig }o--o| Measure : MeasureId
  RV_AnalysisVolumeInputConfig }o--o| Measure : MeasureId
  ConfigurationAnalysisSalaryInput }o--o| Measure : MeasureId
```

## Structures (Public)
- Settings: `BenefitAnalysisSettings` (BenefitLevel, HurdleRate, ImplementationDuration, ScheduleDuration, PaybackMethod, CurrencyType, CurrencySymbol, each wrapped as `Setting_*`/`Settings_*` with a `HasValue` flag), `ConnectedInsightsSettings` (FileExtension, isAutomation, Package, UserLevel, UserType, ViewAccess with `Has_*` flags).
- Session: `SessionControl` (benefit level, hurdle rate, durations, ExerciseType app category/name/id, ProductTaxonomy and KnowledgeHub flags, BenefitAnalysisId, AnalysisTypeId, PaybackMethod, CurrencyTypeId...), `SessionControlAnalysisInsights` (PackageId, ViewAccessId, UserAccessRights, FileExtension...).
- Results: `CalculatorValues` (annual, five-year value, time to value, capability link text, TransformationValues), `SummaryStructure`, `ValueByCapabilityStructure` (volume, token, cost counts), `CustomerStoryDetails`, `ValueProposition` (BenefitId), `InputStructure` (MeasureId, Value), `PackageIdStructure`; placeholders `BusinessUseCaseDetails.Temp`, `SettingStructure.Attribute1`.
Site properties `TenantId`, `TenantName`. No roles.

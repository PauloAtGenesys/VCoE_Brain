# ConnectedInsights — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect), 2026-12-07, os-architect (Wave 3). App: Connected Insights ([../02-apps/connected-insights.md](../02-apps/connected-insights.md)). Reactive End-User module. It owns a single private static entity. All business data (Package, PackageContent, Theme, ...) belongs to `CVP_ConnectedInsights_CS` ([CVP_ConnectedInsights_CS.md](CVP_ConnectedInsights_CS.md)).

## Static entities
### AppStep (private)
| Attribute | Type | Mand. |
|---|---|---|
| Id | Integer | Yes |
| Label | Text(50) | Yes |
| Order | Integer | Yes |
| Is_Active | Boolean | Yes |

Label / Order By / Is Active attributes are set (matches TC-ENT-03).

| Record | Label | Order | Is_Active |
|---|---|---|---|
| Step1 | "Step1" | 1 | True |
| Step2 | "Step2" | 1 | True |
| Step3 | "Step3" | 1 | True |
| Step4 | "Step4" | 1 | True |
| Step5 | "Step5" | 1 | True |
| Step6 | "Step6" | 1 | True |
| Step7 | "Step7" | 1 | True |

Notes: **every record has Order = 1**, so the sort order is undefined. The only consumer is the block `ProgressBarBlock` (input `CurrentAppStepId`). `oml map` finds no flow that reads it, and an entity with the same name exists in `ai_value_calculator` (copy-paste origin, *inferred*).

```mermaid
erDiagram
  AppStep {
    int Id PK
    text Label
    int Order
    bool Is_Active
  }
```

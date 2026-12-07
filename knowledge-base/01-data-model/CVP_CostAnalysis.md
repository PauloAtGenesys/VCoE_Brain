# CVP_CostAnalysis — data model

Source: Dev (gcsi-dev) `.oml` read only with `oml`, 2026-12-07, os-architect (Wave 3). App: CVP App Cost Analysis ([../02-apps/cvp-app-cost-analysis.md](../02-apps/cvp-app-cost-analysis.md)).
Purpose: UI navigation only. Business data is owned by `CVP_CostAnalysis_CS` ([CVP_CostAnalysis_CS.md](CVP_CostAnalysis_CS.md)) and `CVP_ValueProposition_CS` ([CVP_ValueProposition_CS.md](CVP_ValueProposition_CS.md)).

| Entity | Kind | Public | Attributes | Records |
|---|---|---|---|---|
| TotalCostNavigatorItem | Static | Yes | `Id` Integer, `Label` Text(50) mandatory, `Order` Integer mandatory, `Is_Active` Boolean mandatory | Dashboard 1, AnalysisSessions "Analysis Sessions" 2 |

Structures: `DummyAccount` (SFDCId, Account), `DummyOpportunity` (SFDCId, Opportunity, SFDCAccountId) in folder `DummyData`: test leftovers, not used by any screen read *(inferred)*.

```mermaid
erDiagram
  TotalCostNavigatorItem {
    int Id PK
    text Label
    int Order
    bool Is_Active
  }
```

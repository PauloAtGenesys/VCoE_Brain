# CVP_CompetitiveIntel — data model

Source: Dev (gcsi-dev) `.oml` read only with `oml`, 2026-12-07, os-architect (Wave 3). App: CVP App Competitive Intel ([../02-apps/cvp-app-competitive-intel.md](../02-apps/cvp-app-competitive-intel.md)).
Purpose: UI navigation only. Business data is owned by `CVP_CompetitiveIntel_CS` ([CVP_CompetitiveIntel_CS.md](CVP_CompetitiveIntel_CS.md)), `CVP_EnhancedWire_CS` ([CVP_EnhancedWire_CS.md](CVP_EnhancedWire_CS.md)), `CVP_ConnectedInsights_CS` ([CVP_ConnectedInsights_CS.md](CVP_ConnectedInsights_CS.md)) and `CVP_Salesforce_CS` ([CVP_Salesforce_CS.md](CVP_Salesforce_CS.md)).

| Entity | Kind | Public | Attributes | Records |
|---|---|---|---|---|
| CompetitiveIntelBackofficeNavigatorItem | Static | Yes | `Id` Integer, `Label` Text(50) mandatory, `Order` Integer mandatory, `Is_Active` Boolean mandatory | Categories 1, Statements 2, Landmines 3, BattleCards "BattleCards" 4, Resources 5, EnhancedWire "Enhanced Wire" 6, FieldEngagement "Field Engagement" 7, ClosedPipeline "Closed Pipeline" 8, Themes 9 (**Is_Active = False**) |

Structure: `IntelCategoriesTierStructure` (IntelCategory, IntelCategoryTier records) used by the landmine category cascade.
Structure: `OpportunityTypeOption` (private; `Value` Text, `IsSelected` Boolean), added 2026-12-14 (v417) for the Closed Pipeline opportunity-type filter. Server action `GetOpportunityTypeFilterItems() -> Items: List of OpportunityTypeOption` (grouped aggregate over `Pipeline.OpportunityType`, non-empty, alphabetical; public, no consumer outside `ClosedPipeline`). Unverified: no index on `Pipeline.OpportunityType` (small table today).

```mermaid
erDiagram
  CompetitiveIntelBackofficeNavigatorItem {
    int Id PK
    text Label
    int Order
    bool Is_Active
  }
```

# CVP_Mediaflly_CS — data model

Source: local `.oml` (Dev export, last modified 2026-08-31), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Mediaflly ([../02-apps/cvp-core-mediaflly.md](../02-apps/cvp-core-mediaflly.md)). Service module. The product name in the data (`MediaflyId`, `MediaflyAnalysisProfile`) is spelled "Mediafly"; the module/app name has a double "l" (typo).
Purpose: profile of an **analysis imported from Mediafly** (sales-enablement tool): account, opportunity, region, size and industry of the customer for which a business-benefit analysis is built.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entity
| Entity | Public | Attributes |
|---|---|---|
| MediaflyAnalysisProfile | yes (label attribute AnalysisName; description "Business Benefit") | Id Long Integer; AnalysisName Text 100; MediaflyId Integer (external id, not unique-indexed); AccountEighteenDigitId Text 50; OpportunityEighteenDigitId Text 50 (Salesforce 18-digit ids, sized 50); Country Text 50; Region Text 50 (free text, not the Region static); OperationSize Decimal(37,8); Industry Text 50 (free text, not the industry taxonomy); CompletenessFlag Boolean |
All attributes are optional; **no audit attributes, no Is_Active**; no FK. Not read or written by any flow in the project map (consumer UI *unverified*).

```mermaid
erDiagram
  MediaflyAnalysisProfile
```
No server actions (generated entity actions only), no structures with content, no integration (no REST/SOAP) in this module: the import from Mediafly, if any, is elsewhere. Site properties `TenantId`, `TenantName`. No roles.

# CVP_VF_ProductTaxonomy_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **product taxonomy**: Product Line > Product Category, plus Product Offer. Not clearly consumed: no Backoffice section for it is listed in `cvp-app-backoffice.md` (Platform -> Capability Areas, Capabilities, AppFoundry; Services -> Offers come from `CVP_VF_Capability_CS`/`CVP_VF_Services_CS`) *(inferred: possibly legacy)*.

## Entities (Public, read only; Id Long auto; CreatedBy/UpdatedBy User Id Protect; CreatedOn/UpdatedOn mandatory; Is_Active mandatory default True)
| Entity | Attributes | FK |
|---|---|---|
| ProductLine | Name (Text 128, label), Description (Text 512) | - |
| ProductCategory | Name (Text 128, label), Description (Text 512), ProductLineId (optional) | ProductLine, Protect |
| ProductOffer | Name (Text **50**, mandatory), Description (Text 512) | none (not linked to line/category) |

```mermaid
erDiagram
  ProductCategory }o--o| ProductLine : ProductLineId
```

## Logic
`ProductLine_CreateOrUpdate/_ToggleActive`, `ProductCategory_CreateOrUpdate/_ToggleActive`. **No Delete wrappers, and no wrapper at all for `ProductOffer`** (entity can only be written through its entity actions by consumers, which is allowed for public read-only entities only inside this module: effectively un-writable from outside *(inferred)*). Not referenced inside the module. Roles: system only.

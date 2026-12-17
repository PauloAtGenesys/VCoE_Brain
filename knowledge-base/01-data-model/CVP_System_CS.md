# CVP_System_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Core System`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Core System ([../02-apps/cvp-core-system.md](../02-apps/cvp-core-system.md)). Module type: Service (Core Service `_CS`). 28 entities: 24 static (shared reference lists) and 4 server entities. All Public. Referenced by about 54 applications (from the Dev map), the widest producer in the landscape.

## Server entities
### Deployment (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| VendorId | Vendor Identifier | No | FK `Vendor`, delete rule Protect |
| OfferId | Offer Identifier | No | FK `Offer`, delete rule Protect |
| OfferTierId | OfferTier Identifier | No | FK `OfferTier`, delete rule Protect |
| DeploymentTypeId | DeploymentType Identifier | No | FK `DeploymentType`, delete rule Protect |
| CommercializationId | Commercialization Identifier | No | FK `Commercialization`, delete rule Protect |
Indexes: AutoIndex_OfferTierId, AutoIndex_OfferId, AutoIndex_DeploymentTypeId, AutoIndex_VendorId, AutoIndex_CommercializationI


### SalesforceIndustry (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Name | Text 250 | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy


### SalesforceVertical (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Name | Text 250 | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy


### SalesforceVertical_Translation (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| SalesforceVerticalId | SalesforceVertical Identifier | No | FK `SalesforceVertical`, delete rule Protect |
| Name | Text 250 | Yes |  |
| LanguageCode | Text 50 | Yes |  |
Indexes: AutoIndex_SalesforceVertical


## Static entities (summary; records are not reproduced in full)
| Static entity | Records | Attributes (besides Id) | First records |
|---|---|---|---|
| ActiveFilterOptions | 2 | Label, Order, Is_Active | Active, Inactive |
| Commercialization | 5 | Label, Order, Is_Active | PPU, PartnerPPU, Perpetual, Rental, Subscription |
| Country | 247 | Label, Code, IsConsentRequired, RegionId, IsActive | Afghanistan, Albania, Algeria, AmericanSamoa, Andorra, Angola, ... |
| CustomerMaturityStage | 4 | Label, Order, Is_Active | Consistent, Defined, Differentiated, Ramdom |
| CustomerType | 2 | Label, Order, Is_Active | CurrentCustomer, NewLogo |
| DeploymentType | 7 | Label, Order, Is_Active | Cloud, Hosted3rd, HostedAWS, HostedAzure, HostedGoogle, HostedPartner, ... |
| FileExtension | 2 | Label, Order, Is_Active | PDF, PPTX |
| IndustryForLeadgen | 40 | Name | AerospaceDefense, Agriculture, AutomotiveTransport, Banking, Beverages, BusinessServices, ... |
| JobFunction | 19 | Label, Order, Is_Active | Claims, Collections, ContactCenterManagement, CustomerExperience, CustomerService, Finance, ... |
| JobLevel | 12 | Label, Order, Is_Active | Analyst, Clevel, Consultant, Director, Engineer, Manager, ... |
| LevelOfLicensing | 5 | Label, Order, Is_Active | Communicate, GCX1, GCX2, GCX3, GCX4 |
| LinkFilterOptions | 2 | Label, Order, Is_Active | Linked, Unlinked |
| NumberFormat | 4 | Label, Order, Is_Active | Currency, Decimal, Integer, Percentage |
| NumberPrecision | 6 | Label, Value, Order, Is_Active | Precision_0, Precision_1, Precision_2, Precision_4, Precision_6, Precision_8 |
| Offer | 17 | Label, Order, Is_Active, Is_Internal | ACD, Aura, CXone, Choice, CloudCX, DX, ... |
| OfferTier | 4 | Label, Order, Is_Active, OfferId | Tier1, Tier2, Tier3, Untiered |
| OperationSize | 9 | Label, Order, Is_Active, RangeStart, RangeEnd | AboveFiveThousand, DontKnow, FiftyOneToOneHundred, FiveHundredOneToOneThousand, OneHundredOneToTwoHundredFifty, OneThousandOneToFiveThousand, ... |
| Platform | 23 | Name, VendorId, Is_Active, ComplexityLevel | AlcatelLucent, Asterisk, AvayaNortel, Cisco, GenesysChoice, GenesysCloudCX, ... |
| Region | 6 | Label, Order, Is_Active | ALL, APAC, EMEA, LATAM, NORAM, UNKNOWN |
| ScheduleDuration | 2 | Label, Value, Order, Is_Active | FiveYear, ThreeYear |
| State | 84 | Abbreviation, Name, CountryId | Alabama, Alaska, Alberta, AmericanSamoa, Arizona, Arkansas, ... |
| TranslatedLanguage | 9 | Label, LanguageCode, Language, Order, Is_Active | Brazil, France, Germany, Italy, Japan, Korea, ... |
| TypeOfLicensing | 3 | Label, Order, Is_Active | Concurrent, Named, Neither |
| Vendor | 9 | Name, Is_Active | AlcatelLucent, Asterisk, Avaya, Cisco, EigthbyEight, Genesys, ... |

Notes on the statics: 19 of 24 follow `Id`/`Label`/`Order`/`Is_Active` (TC-ENT-03). Exceptions (5): `Country` (247 records; `Label`, `Code`, `IsConsentRequired`, `RegionId`, `IsActive` **without underscore**), `IndustryForLeadgen` (`Name` only), `Platform` (`Name`, `VendorId`, `Is_Active`, `ComplexityLevel`), `State` (`Abbreviation`, `Name`, `CountryId`), `Vendor` (`Name`, `Is_Active`). Record identifiers contain typos: `CustomerMaturityStage.Ramdom`, `Vendor.EigthbyEight`.

Relationships between statics (from record attributes): `Country.RegionId -> Region`, `State.CountryId -> Country`, `OfferTier.OfferId -> Offer`, `Platform.VendorId -> Vendor`; server entity `Deployment` links Vendor, Offer, OfferTier, DeploymentType, Commercialization (all Protect, optional).

```mermaid
erDiagram
  Country }o--|| Region : "RegionId (static attr)"
  State }o--|| Country : "CountryId (static attr)"
  OfferTier }o--|| Offer : "OfferId (static attr)"
  Platform }o--|| Vendor : "VendorId (static attr)"
  Deployment }o--o| Vendor : VendorId
  Deployment }o--o| Offer : OfferId
  Deployment }o--o| OfferTier : OfferTierId
  Deployment }o--o| DeploymentType : DeploymentTypeId
  Deployment }o--o| Commercialization : CommercializationId
  SalesforceVertical_Translation }o--o| SalesforceVertical : SalesforceVerticalId
```

## Logic and notes
Public server actions (folders `IndustryAPIs`, `VerticalAPIs`, TC-OTHER-01): `Industry_CreateOrUpdate/_Delete/_ToggleActive` (on `SalesforceIndustry`), `Vertical_CreateOrUpdate/_Delete/_ToggleActive` (on `SalesforceVertical`), `VerticalAddTranslation(SalesforceVerticalTranslation)` (plain entity upsert; no audit or validation). Template wrappers stamp audit as elsewhere; no role checks. Exceptions `IndustryNotFound`, `VerticalNotFound`, `PlatformNotFound`, `VendorNotFound` (the last two have no matching wrapper: dead). Service action `GetHostName() -> HostName`: reads the **platform** `Parameter` entity row `Name = "DefaultDnsName"` (returns "" if absent); 8 call sites in calculators, ValueProposition and CustomerAdvocacy to build absolute links.

- `SalesforceIndustry` and `SalesforceVertical` hold the industry **sector** and **vertical** names that come from Salesforce (via Snowflake): they are Salesforce master data stored in the shared System module, not in `CVP_Salesforce_CS`. `CVP_System_BL.GetIndustryId/GetVerticalId` create them on the fly when a name is unknown (blank or 3 characters or less is mapped to `Other`).
- `SalesforceVertical_Translation` (Name, LanguageCode Text 50): translations of vertical names; no FK to `TranslatedLanguage` static (uses a free LanguageCode).
- `Deployment` has no audit, no wrapper, no mandatory attribute.
- Dev map: `Industry_Delete`, `_ToggleActive`, `Vertical_Delete`, `_ToggleActive`, `VerticalAddTranslation` have no caller.
- Indexes: auto indexes only (FKs).

## AIPI-5 verification (2026-12-15)
`NumberFormat` (static): labels Currency, Decimal, Integer, Percentage; the Calculators API returns the label as `numberFormat` (never null: `Transformation.NumberFormatId` is mandatory). `NumberPrecision` labels are "Precision 0" to "Precision 8" (Value 0, 1, 2, 4, 6, 8); not returned by the API.

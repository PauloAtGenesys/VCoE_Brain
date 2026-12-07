# CVP Core System

Source: local `.oml` snapshot of Dev (folder `CVP Core System`), read only with `oml` (inspect / describe / query / map), 2026-12-07, os-architect (Wave 2b, full depth). 3 modules: `CVP_System_CS` (**Service**), `CVP_System_BL` (**Service**), `CVP_System_LIB` (**Reactive**, `CrossDevice`). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_System_CS.md](../01-data-model/CVP_System_CS.md).

**Function (landscape row):** Shared reference data of the whole CVP family (countries, regions, states, industries and verticals from Salesforce, operation sizes, offers, platforms, vendors, number formats, job levels...) plus Salesforce-name lookups and number-format / phase-two helpers; the most widely referenced producer (about 54 applications).

## 1. Purpose
One module for "things everybody needs": 24 static lists and 4 server entities in `CVP_System_CS`, lookup-by-label actions in `CVP_System_BL` (used by the Salesforce ingestion), and a small Reactive library `CVP_System_LIB` with a number formatter and a feature toggle read by the theme. No UI, no roles, no integration.

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_System_CS | Core | 28 entities (24 static + 4 server: `Deployment`, `SalesforceIndustry`, `SalesforceVertical`, `SalesforceVertical_Translation`), 7 server actions, 1 service action, exceptions `IndustryNotFound`, `VerticalNotFound`, `PlatformNotFound`, `VendorNotFound` | Shared master data |
| CVP_System_BL | Core | `GetCountryId`, `GetRegionId`, `GetOperationSizeId`, `GetIndustryId`, `GetVerticalId` (all Public, returns `Success`, `Id` Long Integer) | Resolve a Salesforce text to a local id; creates industry/vertical if unknown |
| CVP_System_LIB | Foundation by name (`_LIB`) | `FormatNumber` (client action), `GetIsPhaseTwo` (server action), site property `IsPhaseTwo` | UI helper and toggle |

## 3. Business concepts
| Concept | Meaning (as modelled) |
|---|---|
| Region, Country, State | `Region`: ALL, APAC, EMEA, LATAM, NORAM, UNKNOWN. `Country`: 247 records with ISO-like `Code`, `RegionId` and `IsConsentRequired` (marketing consent). `State`: 84 US/Canada/Australia states with `CountryId` |
| Offer, OfferTier, Platform, Vendor, DeploymentType, Commercialization, `Deployment` | Genesys / competitor product catalogue used by calculators and TCO apps: 17 offers (ACD, Aura, CXone, Choice, CloudCX, DX, Digital, Engage, InContact, MulticloudCX...) with `Is_Internal`, 4 tiers, 23 platforms (Genesys CloudCX 1-4, Cisco, Avaya/Nortel, Asterisk...) with `ComplexityLevel` and `VendorId`, 9 vendors, 7 deployment types (Cloud, OnPremises, HostedAWS/Azure/Google/3rd/Partner), 5 commercialization models (PPU, PartnerPPU, Perpetual, Rental, Subscription). `Deployment` combines vendor, offer, tier, deployment type and commercialization |
| Licensing | `LevelOfLicensing` (Communicate, GCX1-GCX4), `TypeOfLicensing` (Concurrent, Named, Neither) |
| Customer profile | `CustomerType` (CurrentCustomer, NewLogo), `CustomerMaturityStage` (Consistent, Defined, Differentiated, Ramdom [sic]), `OperationSize` (9 ranges of agents with `RangeStart`/`RangeEnd`, plus DontKnow) |
| Lead-gen lists | `IndustryForLeadgen` (40), `JobFunction` (19), `JobLevel` (12) |
| Salesforce industry / vertical | **Server** entities `SalesforceIndustry`, `SalesforceVertical`, `SalesforceVertical_Translation`: master data that comes from Salesforce through Snowflake, kept here instead of in `CVP_Salesforce_CS` |
| UI helpers | `NumberFormat` (Currency, Decimal, Integer, Percentage), `NumberPrecision` (0, 1, 2, 4, 6, 8), `ActiveFilterOptions`, `LinkFilterOptions`, `FileExtension` (PDF, PPTX), `ScheduleDuration` (3 / 5 years), `TranslatedLanguage` (9 locales) |

## 4. Business rules found in logic
- **Resolve by label:** `GetRegionId`, `GetCountryId`, `GetOperationSizeId` match the static `Label` exactly; no match returns `Success = False` (callers leave the FK empty). Region `North America` is not a label: the caller maps it to `NORAM`.
- **Industry / vertical auto-create:** `GetIndustryId` / `GetVerticalId`: a blank name or one of 3 characters or fewer is replaced by `"Other"`; if no row with that name exists a new `SalesforceIndustry` / `SalesforceVertical` row is created (through `Industry_CreateOrUpdate` / `Vertical_CreateOrUpdate`). So the lists grow with whatever text Snowflake sends; no normalisation (case, spaces) or dedup beyond equality.
- `GetHostName` (service action): reads the platform entity `Parameter` where `Name = "DefaultDnsName"` and returns its value (empty if absent); used to build absolute links (8 call sites in 4 applications: Backoffice ValueProposition CW, Customer Advocacy, Value Propositions, Value of AI calculator).
- `FormatNumber` (client): by `NumberFormat` returns an integer (no decimals), decimal (given precision), currency (`$` symbol fixed, thousands `,`, decimal `.`) or percent (`Number / 100`); anything else falls back to integer. The currency symbol and separators are literals (not locale-aware).
- `GetIsPhaseTwo` returns the site property `IsPhaseTwo`; read by the Genesys Spark theme `GenesysSpark_TH`.

## 5. Integrations and settings
No REST/SOAP, timers or Advanced SQL. Site property: `CVP_System_LIB.IsPhaseTwo` (Boolean, default empty/False, not secret, tenant-inherited): feature toggle for a "phase two" look-and-feel *(inferred from name and the theme being its only consumer)*. The platform `Parameter` entity row `DefaultDnsName` is an external dependency of `GetHostName` (must be maintained per environment).

## 6. Roles and authorisation
No roles, no checks. The four server entities are Public with Expose Read Only = Yes; the statics are Public. Writers (`Industry_*`, `Vertical_*`) are Public with no role check, so any consumer can change the shared industry/vertical lists. Only 2 consumers write them (Backoffice Salesforce CW, `CVP_System_BL`). **MAJOR against os-standards section 6** (no server-side authorisation on writes); the data is not sensitive.

## 7. Dependencies (producer / consumer)
| Module | Consumes | Consumed by (Dev map) |
|---|---|---|
| CVP_System_CS | (System) | **54 applications / 99 modules**: Backoffice (7 modules), Value Proposition (BL, CS, CW), Benchmark, Operational Model, Token Analysis, Customer Advocacy (Quote/Story/Video/SuccessTheme/WhyGenesys), Lead (LeadCapture, LeadManagement), Automation (EOP, RV, PIPELINE, Analysis*), Calculator Runner / Builder, Value Framework (BusinessUseCase_CS, Calculator_CS, Measure_CS, Transformation_CS, Relationships), Salesforce, REST, Fair Use, Workforce, Knowledge, Connected Insights, and ~25 end-user and TCO apps. Heaviest statics: Country (42 apps), Region (45), OperationSize (38), SalesforceVertical (30), NumberFormat (19), NumberPrecision (18), Offer (15) |
| CVP_System_BL | CVP_System_CS | `CVP_Salesforce_BL` only (12 calls) |
| CVP_System_LIB | CVP_System_CS (`NumberFormat` static) | CVP Backoffice, `CVP_Backoffice_ValueFramework_CW`, `CVP_CalculatorBuilder_CW`, `WebLeadGenerationCapabilityUseCase` (`FormatNumber`, 17 calls); `GenesysSpark_TH` (`GetIsPhaseTwo`) |

**Dependency direction problem:** `CVP_System_LIB` (a `_LIB`, Foundation) references `CVP_System_CS` (Core): an upward reference (see deviations). Also a Foundation theme (`GenesysSpark_TH`) depends on this library, so the theme transitively depends on Core.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | `CVP_System_LIB` (Foundation) references `CVP_System_CS` (Core) to use the `NumberFormat` static in `FormatNumber` | Upward reference, rule 1 of section 1; makes the theme's `GetIsPhaseTwo` chain depend on Core | Move `NumberFormat` (and `NumberPrecision`) statics into a Foundation module (the LIB itself) and let `CVP_System_CS` use them, or change `FormatNumber` to take the format as Integer/Text |
| MAJOR | God module: 28 entities, 54 consuming applications, mixes business statics (offers, platforms, licensing), UI helpers (formats, filters), Salesforce master data and lead-gen lists | Blast radius of every change; any new static republishes 99 consumers | Split by concept: `CVP_Geo_CS` (Region, Country, State), `CVP_Offer_CS` (Offer ... Deployment), UI statics into the LIB, Salesforce industry/vertical into `CVP_Salesforce_CS` |
| MAJOR | Salesforce master data (`SalesforceIndustry`, `SalesforceVertical`, translations) lives here; `CVP_System_BL` is Salesforce ingestion logic | Wrong owner; System then depends on Salesforce semantics | Move to `CVP_Salesforce_CS`/`_BL` (the only consumer of the BL is Salesforce) |
| MAJOR | Auto-creation of industries/verticals from unvalidated Snowflake text | Garbage values become master data; no dedup | Create only on an explicit admin action, or normalise (trim, case) and cap the list |
| MAJOR | Unauthorised writes (`Industry_*`, `Vertical_*`) | Section 6 | Role check or make private behind a facade |
| MINOR | Static shapes outside TC-ENT-03: `Country` (`IsActive` without underscore), `IndustryForLeadgen`, `Platform`, `State`, `Vendor` | Inconsistent templates | Align on `Label`/`Order`/`Is_Active` |
| MINOR | Typos in record identifiers (`Ramdom`, `Eigthby...`); dead exceptions `PlatformNotFound`, `VendorNotFound` | Naming quality | Rename (careful with consumers) or leave and document |
| MINOR | `FormatNumber` literals (`$`, `,`, `.`); duplicate identifier conversion pattern `IntegerToIdentifier` / `LongIntegerToIdentifier` around every lookup (Integer ids returned as Long) | Fragile typing | Return `Region Identifier` etc. directly |
| MINOR | `Deployment` has no wrapper, no audit, all attributes optional; `SalesforceVertical_Translation` has a free `LanguageCode` instead of a FK to `TranslatedLanguage` | Weak model | Add template or retire if unused |
| INFO | Large static `Country` list (247) is loaded per consumer app; fine for statics | None | None |

## 9. Open questions
1. Is `Deployment` used by any consumer (it has no wrappers)?
2. Where does `CVP_Backoffice_Salesforce_CW` use `Industry_*` and `Vertical_*` (manual edit of the lists)?
3. Which UI uses `GetHostName` and does every environment have the `DefaultDnsName` parameter?
4. What is "phase two" and when will `IsPhaseTwo` be removed?
5. Are the Offer / Platform / Vendor lists maintained against a product catalogue elsewhere?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Statics | `Id` Integer, `Label`, `Order`, `Is_Active` | NumberFormat, Region, Offer, JobLevel | 19/24 | Matches TC-ENT-03 (5 outliers, see deviations) |
| Server entities | Audit attributes plus `Is_Active` on SalesforceIndustry / SalesforceVertical, none on `Deployment` and the translation | System_CS | 2/4 | Matches TC-ENT-02 partially |
| Actions | `<Entity>_CreateOrUpdate/_Delete/_ToggleActive` in `IndustryAPIs`, `VerticalAPIs`; exception `<Entity>NotFound` | Industry_*, Vertical_* | 2/2 entities (entity named `SalesforceIndustry`, wrapper named `Industry_`) | Matches TC-ACT-01, TC-OTHER-01/02; wrapper/entity names differ |
| BL | `Get<Entity>Id(<Entity>Name) -> Success, Id` returning a Long Integer (not an Identifier) | GetRegionId, GetCountryId, GetOperationSizeId, GetIndustryId, GetVerticalId | 5/5 | New |
| Static usage | Callers reference static records as `Entities.<Static>.<Record>` | Salesforce_BL, AccessRights_LIB | many | Matches TC-ENT-03 |
| Module naming | `CVP_System_<CS|BL|LIB>`; `_LIB` uppercase | CVP_System_* | 3/3 | Matches TC-MOD-01, TC-MOD-02 |
| Dead code | Declared exceptions for entities without wrapper (`PlatformNotFound`, `VendorNotFound`) | System_CS | 2/4 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| NORAM / EMEA / APAC / LATAM | Genesys sales regions (statics `Region`); Salesforce text "North America" maps to NORAM | Region static, GetAccountDetails |
| OperationSize | Size of a customer contact-centre operation as a range of agents (1-5, 6-50, ... above 5000) | Static with `RangeStart`/`RangeEnd` |
| GCX1-GCX4 / Communicate | Genesys Cloud licensing levels | `LevelOfLicensing` |
| PPU | Pay-per-use commercialization model | `Commercialization` |
| CloudCX / MulticloudCX / Engage / CXone / InContact / Aura / DX / Choice | Product offers (static `Offer`); precise meaning per product not verified | `Offer` records |
| ComplexityLevel | Attribute of `Platform` (migration or TCO complexity, meaning inferred) | Platform static |
| IsPhaseTwo | Site property toggling a phase-two UI in the theme | CVP_System_LIB |
| IsConsentRequired | Country flag for marketing consent (GDPR-type) | Country static |

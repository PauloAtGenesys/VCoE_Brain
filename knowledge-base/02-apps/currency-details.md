# Currency Details

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (Reactive web, `CurrencyDetails`), last modified 2026-09-16. Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Internal read-only viewer to look up, per country, the locales and the currency number format stored by CVP Service Currency.

## 1. Purpose
Support tool to check the data of [CVP Service Currency](cvp-service-currency.md): choose a country and see its locales and the currency format (separators, patterns, symbol). One screen, no writes.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| CurrencyDetails | Reactive Web (CrossDevice) | End-User | 1 screen `Home`, 9 template blocks (layout, menu, title), `DoLogin`/`DoLogout`, no entities |

## 3. Business concepts
Currency format, Locale: see [cvp-service-currency.md](cvp-service-currency.md).

## 4. Roles and authorisation
Screen `Home`: role **Registered** (any logged-in platform user). No custom roles.

## 5. How it works
### Screens and flows
| Screen | Roles | What the user does |
|---|---|---|
| Home | Registered | Picks a country (`GetCountries`, active countries, Max 1500 from `CVP_System_CS`), sees the locales of the country (`GetLocales`, filtered by the country when selected) and, on locale selection, the currency record (`GetCurrencyById`, on demand). Actions `LinkCountryChanged`, `LinkLocaleChanged`. |
| Common flow | | `OnException` global handler (TC-SEC-01) |

### Integration, settings, theme
- Producers called: `CVP_Currency` entities `Currency`, `Locale` (read as entities, not through the Service Actions), `CVP_System_CS.Country/Region`.
- Theme: `GenesysGlobalWeb_TH` (layout `LayoutGlobalWebGrey` / `LayoutTopMenu`), logo from `GenesysGlobalWeb_LIB`, OutSystems UI.
- Site Properties: platform `TenantId`, `TenantName` only. External systems: none. Data created: none.

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_Currency | Currency, Locale |
| Consumes | CVP_System_CS | Country, Region |
| Consumes | GenesysGlobalWeb_TH / _LIB, OutSystemsUI, Users | theme, login |
| Consumed by | none | end-user app |

## 6. Data owned
None.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MINOR | Home / GetCountries | `Max Records` 1500 is a large bound for a dropdown but acceptable (about 250 countries). | none |
| MINOR | Home | Any Registered user can open it; low risk (reference data) but still no role. | Add a viewer role if the app is shared outside the team. |
| MINOR | layers | An End-User app reads another app's entities directly (`CVP_Currency.Currency`) while the service also exposes Service Actions: two access paths. | Use one. |

## 8. Open questions
1. Is it published in PROD or Dev-only (landscape row says PROD list)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Template | Internal tools keep the OutSystems template `Common` flow with `OnException`, `DoLogin`, `DoLogout` | CurrencyDetails, CustomerStoriesJSON, FairUseBackOffice | 3/3 here | Matches TC-SEC-01 |
| Theme | End-user apps use `GenesysGlobalWeb_TH` layouts | CurrencyDetails, FairUseAllocations, EmissionsEvaluator | 10/14 end-user modules of Wave 3 | Matches TC-MOD-02 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Country Data | Excel master file of country currency formats | CVP_Currency resources |

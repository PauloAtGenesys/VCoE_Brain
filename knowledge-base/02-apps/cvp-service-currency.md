# CVP Service Currency

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (Service), last modified 2026-09-16. Data model: [../01-data-model/CVP_Currency.md](../01-data-model/CVP_Currency.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Country-to-currency service: stores the number/currency format of each country and its locales and exposes Service Actions to get a country's currency format, list its locales, or format a decimal as a localized currency string; viewed in the Currency Details app.

## 1. Purpose
Central answer to "how is money written in country X": decimal and group separators, group size, patterns, symbol, and whether the symbol is a prefix. Source data is the Excel resource `Country Data.xlsx` bundled in the module (92 KB). The module has no UI.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| CVP_Currency | Service | Core-ish shared service (reads `CVP_System_CS`) | 2 entities (Currency, Locale), 2 structures, 2 server actions, 3 service actions, 1 timer |

## 3. Business concepts
| Concept | Meaning (as modelled) |
|---|---|
| Currency format | The set of separators, patterns and symbol that one country uses (`Currency` entity) |
| Locale | A language/region variant of a country with an RFC 4646 tag, pointing to a currency format |
| Symbol prefix | Whether the currency symbol comes before the number (derived: the symbol is not found in the positive pattern) |

## 4. Roles and authorisation
No roles. Service Actions have platform-level protection only; no input validation or ownership checks. The data is public reference data, so risk is low.

## 5. How it works
| Element | Kind | Inputs / outputs | What it does |
|---|---|---|---|
| GetCurrencyByCountry | Service Action | CountryId (Country Id) / CurrencyData | Aggregate locale by country, returns the locale's Currency record *(first locale only)* |
| GetLocalesByCountry | Service Action | CountryId / List of Locales (Name, RFC4646) | Lists the country's locales |
| FormatCurrencyByCountry | Service Action | CountryId, Decimal / FormatedCurrency (Text) | Gets the locale of the country, then calls `GetCurrencyFormattedByLocale` of the Forge component **FormatCurrency** |
| UpdateLocaleRecord | Server action (public) | locale (Locale) | Upsert a Locale through the generated `CreateOrUpdateLocale` |
| ConfigureIsPrefix | Server action (private) + Timer (same name) | | For every Currency sets `IsSymbolPrefix = (Index(PositivePattern, CurrencySymbol) = 0)` and updates it row by row (timeout 20 min, priority Normal). One-time data fix *(inferred; no schedule recorded in `oml`)*. |

### Dependency table (producer / consumer)
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_System_CS ([CVP Core System](cvp-core-system.md)) | `Country`, `Region` |
| Consumes | FormatCurrency (Forge) | `GetCurrencyFormattedByLocale` |
| Consumed by | CurrencyDetails ([currency-details.md](currency-details.md)) | entities `Currency`, `Locale` (direct entity reads) |
| Consumed by | any other module | none found: the three service actions are unused in the map (`unusedPublic`) |

## 6. Data owned
`Currency`, `Locale` (see data-model file). Excel `Country Data.xlsx` as a resource. Site properties: platform only.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MINOR | Currency, Locale | No audit attributes (CreatedOn/By, UpdatedOn/By), no `Is_Active` (TC-ENT-02 / TC-ATTR-01). | Add if the data is ever edited by users. |
| MINOR | Locale.CurrencyId | Delete rule **Delete**: removing a Currency removes its locales. | Protect, unless it is deliberate. |
| MINOR | ConfigureIsPrefix | Updates row by row in a loop without chunking or `CommitTransaction`; fine for a few hundred rows, but a timer should be resumable (section 8 of standards). | Run once and then delete the timer, or batch. |
| MINOR | GetCurrencyByCountry | Reads `GetLocaleByCountryId.List.Current` without a check for an empty list: a country with no locale returns an empty/default `CurrencyData` or raises on the first access *(inferred)*. | Return an explicit "not found" output or exception. |
| MINOR | Service actions | The three service actions have no consumer today (map `unusedPublic`): dead API or consumers not in the analysed set. | Check referrers before removing. |
| INFO | module name | `CVP_Currency` has no `_CS` / `_BL` / `_IS` suffix although it owns entities: not consistent with TC-MOD-01. | Optional rename. |

## 8. Open questions
1. Who loads `Country Data.xlsx` into the tables and when (no bootstrap found)? Is the timer still scheduled in Service Center?
2. Why is Currency Details (the only consumer) reading the entities directly instead of the service actions?
3. Is the Forge `FormatCurrency` component licensed/maintained (it is the only formatting engine)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Service actions | Lookup facades are Service Actions named `<Verb><Thing>By<Key>` | GetCurrencyByCountry, GetLocalesByCountry, FormatCurrencyByCountry | 3/3 | New (weakly matches TC-ACT-07) |
| Entities | Reference tables with `Id` Long Integer and no audit | Currency, Locale | 2/2 | Contradicts TC-ENT-02 (reference data, low risk) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| RFC4646 | IETF language tag (e.g. `en-US`) stored in `Locale.RFC4646` | CVP_Currency.Locale |
| IsSymbolPrefix | True when the currency symbol precedes the amount | CVP_Currency.Currency |

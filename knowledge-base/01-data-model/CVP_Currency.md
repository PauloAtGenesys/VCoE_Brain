# CVP_Currency — data model

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: CVP Service Currency ([../02-apps/cvp-service-currency.md](../02-apps/cvp-service-currency.md)). Last modified (file header): 2026-09-16. Service module.
Purpose: per-country currency formatting rules (separators, patterns, symbol) and the locales of each country, loaded from the resource `Country Data.xlsx` (92 KB).

## Entities
### Currency (Public; Expose Read Only not shown by `oml`: unverified)
Id (Long Integer, auto), DecimalDigits (Integer), DecimalSeparator (Text 50), GroupSeparator (Text 50), GroupSize (Text 50, e.g. "3;2"), NegativePattern (Text 50), PositivePattern (Text 50), NegativeSign (Text 50), CurrencySymbol (Text 50), NativeDigits (Text 50), IsSymbolPrefix (Boolean; computed by timer `ConfigureIsPrefix`). All optional. No audit attributes, no `Is_Active`.

### Locale (Public)
Id (Long Integer, auto), SystemCountryId (Country Identifier, **FK to `CVP_System_CS.Country`**, optional, delete rule Protect = default), CurrencyId (Currency Identifier, FK to Currency, **delete rule Delete**), LocaleName (Text 50, mandatory), RFC4646 (Text 50, mandatory; e.g. language tag). No audit attributes.

```mermaid
erDiagram
  Locale }o--|| Currency : "CurrencyId (Delete)"
  Locale }o--o| Country : "SystemCountryId (Protect) CVP_System_CS"
```

## Structures (public)
`CurrencyData` (same 10 attributes as Currency without Id; output of `GetCurrencyByCountry`), `Locales` (Name, RFC4646).

## Logic
`UpdateLocaleRecord(locale)` (public server action; wraps the module's own `CreateOrUpdateLocale`, no validation or role check). Timer `ConfigureIsPrefix` (see app file). Entity wrappers `CreateOrUpdateCurrency/Locale`, `UpdateCurrency` are system-generated.
Data: loaded from the Excel resource through bootstrap / manual import *(inferred; no bootstrap action found)*.

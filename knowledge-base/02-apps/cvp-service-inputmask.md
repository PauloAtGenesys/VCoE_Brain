# CVP Service InputMask

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (Reactive Library `InputMaskReact`), last modified 2026-03-27. Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Reactive library of input-mask blocks (currency, number, percentage, date, free text) that format an input field while the user types; the most widely used UI helper of the CVP calculators (16 consumer modules).

## 1. Purpose
Looks like the Forge component "Input Mask Reactive" *(inferred from block names and descriptions)* (blocks that apply a JavaScript mask to an OutSystems Input by its runtime id). The CVP apps use it for money, number and percentage fields of the calculators and the Fair Use projection. No data, no server logic, no roles.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| InputMaskReact | Reactive Library | Foundation | 10 public blocks (5 current, 5 deprecated/custom), 3 client actions, 3 private structures, 2 UI flows (`InputMaskReactFlow`, `DEPRECATED`) |

## 3. Business concepts
None.

## 4. Roles and authorisation
No roles (library).

## 5. How it works
| Element | Inputs (summary) | Purpose |
|---|---|---|
| MaskCurrency / CustomMaskCurrency | InputId, DecimalDigits, PrefixText, SuffixText, DecimalSeparator, GroupSeparator, AlwaysShowDecimalDigits, UseNumericInput | Currency mask; Custom variant is used by `UseCaseValueProposition` |
| MaskNumber | InputId, DecimalDigits, DecimalSeparator, GroupSeparator, AlwaysShowDecimalDigits, UseNumericInput | Number mask |
| MaskPercentage | InputId, DecimalDigits, DecimalSeparator, AlwaysShowDecimalDigits, UseNumericInput | Percentage mask |
| MaskDate | InputId, Dateformat (yyyy-mm-dd, mm-dd-yyyy, dd-mm-yyyy, `/` variants, half formats) | Date mask |
| MaskText | InputId, MaskPattern (9 numeric, a alpha, * alnum, ip / mac / url presets, optional `[...]`, quantified `{n,m}`), jitMasking, UnMask, UseNumericInput | Free-text pattern |
| Deprecated_MaskCurrency/Number/Percentage/Text | same without `UseNumericInput` | Kept for old consumers |
| InputMask_RemoveInputMask(InputId) | | Removes the mask and the placeholder |
| InputMask_GetServerDateFormat | output DateFormat | Reads the Service Center date format (function) |
| DEPRRECATED_InputMask_SetValue(InputId, Value) | | Deprecated (typo in name) |

### Dependency table (producer / consumer)
| Direction | Module | What |
|---|---|---|
| Consumes | none | no producer references |
| Consumed by | CVP_Backoffice, CVP_Backoffice_ValueFramework_CW ([CVP App Backoffice](cvp-app-backoffice.md)) | MaskNumber |
| Consumed by | CVP_Workforce_CW ([CVP Core Workforce](cvp-core-workforce.md)) | MaskCurrency, MaskNumber, MaskPercentage |
| Consumed by | CVP_Benchmarks ([CVP App Benchmarks](cvp-app-benchmarks.md)), CVP_CompetitiveIntel ([CVP App Competitive Intel](cvp-app-competitive-intel.md)), CustomerIntent ([CVP Customer Intent](cvp-customer-intent.md)) | currency / percentage / number |
| Consumed by | AIResourceAssessment, CXEvolutionTCO, CloudCXTCO, PureBridgeTCO, WebLeadGenerationCapabilityUseCase, ai_value_calculator, UseCaseValueProposition | masks |
| Consumed by | FairUseAllocations, FairUseBillProjection ([fair-use-allocations.md](fair-use-allocations.md), [fair-use-bill-projection.md](fair-use-bill-projection.md)), EmissionsEvaluator ([cloud-evolution-emissions.md](cloud-evolution-emissions.md)) | MaskNumber, MaskCurrency, MaskPercentage |

## 6. Data owned
None. Site properties: platform `TenantId` / `TenantName` (multi-tenant "No").

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MINOR | Deprecated_* blocks and `DEPRRECATED_InputMask_SetValue` | Deprecated elements are still public and sit beside the current ones; no consumer reference to them was found in the sampled references (only `MaskX`, one `CustomMaskCurrency`). | Confirm with `getReferrers`, then remove in the next version. |
| MINOR | module name | No `CVP_` prefix, `React` suffix instead of `_LIB` (TC-MOD-01 / TC-MOD-02). It is a Forge copy, so renaming is not worth the breakage. | Keep; document as exception. |
| INFO | version | `11.55.44.64393` (March 2026) and no update source recorded. | Check the Forge version for fixes. |

## 8. Open questions
1. Is this the unmodified Forge component or a team fork? (cannot be seen in the `.oml`).
2. Do any consumers still reference the deprecated blocks?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| UI | Calculator inputs are masked with `MaskCurrency` / `MaskNumber` / `MaskPercentage` by InputId in the screen `OnReady` *(inferred)* | AIResourceAssessment, CVP_Workforce_CW, FairUseBillProjection | 16 consumer modules reference the masks | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Input mask | Client-side formatting of an input as the user types | InputMaskReact blocks |

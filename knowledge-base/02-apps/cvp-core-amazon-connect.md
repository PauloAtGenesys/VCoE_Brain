# CVP Core Amazon Connect

Source: local Dev `.oml` export (last modified 2026-08-04), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_AmazonConnect_CS.md](../01-data-model/CVP_AmazonConnect_CS.md).

**Function (landscape row):** AWS Amazon Connect price book (per region) and the structures of the Amazon Connect cost-comparison analysis (usage lines, discounts, porting, telephony); no logic in the module, no consumers in the map.

## 1. Purpose
Supports a **competitive cost comparison with Amazon Connect**: given a customer's operation (phone numbers, % toll-free, inbound/outbound minutes, chats, chatbot turns, recordings storage, Lambdas, Lex, Contact Lens, WFM) estimate the monthly Amazon Connect cost. The prices per AWS region are data (`ConnectCharges`); everything else is a set of Public structures defining the calculation inputs and results (`AmazonOperations`, `AmazonConnect`, `AmazonStaticCosts`, `AWSConnectCharges`, `AmazonAnalysisSummary`, `Discounts`). The calculation itself is not here *(it must be in a UI or BL elsewhere; unverified)*.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_AmazonConnect_CS | Service (`_CS`, Core) | ConnectCharges; 8 structures | AWS price book and analysis contract |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Connect charges (per region) | Unit prices: toll-free and DID day charges and usage, outbound, app usage, S3, Lambda, Lex, Contact Lens (first 5M / beyond), chat, WFM |
| Corporate discount | Customer-specific discount rate on the AWS prices |
| Porting numbers | Whether the customer ports its numbers to Connect (changes carrier and app rates) |
| Concurrent or Named | Licence type of the Genesys side being compared |

## 4. Business rules found in logic
None (no actions). The rate fields in `AWSConnectCharges` (`AwsTF_PerMin`, `CarrierSwitchedTermRatePerMin`, `AppDIDRatePerMin`) show that telephony cost depends on porting and carrier choice.

## 5. Integrations, timers, site properties, roles
None. AWS prices are manual data, not read from an AWS API. Site properties `TenantId`, `TenantName`. No roles.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | CVP_FairUse_CS | 4 elements (currency/region statics, probably `AvailabilityZones`) |
| Consumes | CVP_System_CS | 3 statics |
| Consumed by | none in the map | consumer UI/BL *(unverified)* |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No wrapper and no role check for `ConnectCharges`: price data editable by any consumer via generated entity actions | os-standards §3, §6 | Add `ConnectCharges_CreateOrUpdate/_Delete` with role check |
| MAJOR | No audit attributes, no `Is_Active`, no history of prices | A price change cannot be traced to a user or date | Add audit; version prices |
| MAJOR | Core module depends on `CVP_FairUse_CS` only for currencies | Unnecessary coupling to an unrelated concept | Move currency/region to `CVP_System_CS` |
| MINOR | No unique index on `AWSRegion`; decimal(37,8) on all prices | Duplicates; excessive precision | Unique index |
| MINOR | Dropdown lists as structures (`HasCorporateDiscount`, `IsPorting`, `UserType`) instead of static entities | Not data-driven | Static entities |
| MINOR | No descriptions | os-standards §2 | Add |

## 8. Open questions
1. Where is the Amazon Connect cost computed and who maintains the price book?
2. Is the price book refreshed periodically from AWS?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Calculation contract | Public structures model inputs/results of an analysis in the `_CS` | AmazonOperations, AmazonAnalysisSummary | 8/8 | New (same as FairUse, TokenAnalysis) |
| Price data | Reference prices as entity rows (`ConnectCharges`) instead of statics or code | ConnectCharges | 1/1 | New |
| Entity without audit | Lookup/price entity with no audit and no Is_Active | ConnectCharges | 1/1 | Contradicts TC-ENT-02 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| DID | Direct Inward Dialling number | DIDDayCharge |
| TF | Toll-free number | TFDayCharge |
| Contact Lens | AWS Connect analytics service priced by minutes | ContactLensF5/P5 |
| Lex | AWS conversational (voice/chat bot) service | Lex |
| WFM | Workforce management | WFM |

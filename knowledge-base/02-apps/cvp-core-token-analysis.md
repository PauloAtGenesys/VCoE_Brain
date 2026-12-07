# CVP Core Token Analysis

Source: local Dev `.oml` exports (last modified 2026-12-04 and 2026-12-07), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 2 modules (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_TokenAnalysis_CS.md](../01-data-model/CVP_TokenAnalysis_CS.md).

**Function (landscape row):** Calculation engine of the AI Token Analysis: converts a customer's interaction volumes and AI product choices into AI units, Genesys tokens and cost (per currency), with per-unit price tables for Named and Concurrent licensing; called by the Automation (EOP) token analysis and the value apps.

## 1. Purpose
Genesys Cloud AI products are sold by **consumption tokens**. This app estimates, for a customer, how many sessions/interactions each AI product (Virtual Agent / Voicebot / Chatbot, Agentic Virtual Agent, Agent Copilot, Agent Assist, Predictive Engagement and Routing, Social Listening and Messaging, Speech and Text Analytics, AI Translate, AI Summary and Insight, AI Scoring / Virtual Supervisor, Navigator) would consume, converts units to tokens with the price table of the licence type, converts tokens to cost in the customer's currency and nets the entitlement of CX4 and the Fair Use allotment. Inputs and results are kept per **Value Proposition session**.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_TokenAnalysis_CS | Service (`_CS`, Core) | 4 entities (none used by a flow), 7 statics, about 20 Public structures | Price tables, parameter and result structures |
| CVP_TokenAnalysis_BL | Service (`_BL`, Core) | 19 Public actions | Volume, token, cost and total calculation; load/save of each block as JSON |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Token / AI unit | Consumption currency of Genesys AI; units per product converted by `TokenConversion` |
| Licence type | Named vs Concurrent, each with its own price table (`ConsumptionPricingPerUnit*`) |
| CX4 entitlement | Tokens included in CX4, subtracted from the total |
| Fair Use allotment | Included Navigator delegations beyond which cost applies (`FairUseAllotment`) |
| Product toggle | 11 booleans selecting which AI products are in scope |
| Input source | Customer, Assumption, Industry benchmark, Genesys default |

## 4. Business rules found in logic
- **CalculateVolume(LicenseVolume, LicenseParameters, ProductToggle)** (about 140 lines of Set): derives per product the sessions/interactions from monthly voice and digital volumes, web visits and percentages (self-service share, containment, bounce rate, % via Predictive Engagement, % social posts escalated or moved to private, VA vs chatbot split, agentic share); outputs `CalculatedParameters`, `AISummary` (units) and `AgenticVACalculatedParameters`. Every product is zero when its toggle is off.
- **CalculateToken**: units divided by the token price (voice/digital bots, Predictive Routing, Social, STA, AI Translate, AI Summary, AI Scoring) or multiplied (Copilot, Agent Assist, STA agents, Agentic sessions). Copilot = 0 on platform CX4; Speech and Text Analytics agents = 0 on CX3 and CX4; AI Summary/Insight = 0 when Agent Assist/Copilot is on; Predictive Engagement tokens fixed at 0. **CX4 entitlement subtraction = 30 x agents for Named, 39 x agents for Concurrent** (literals).
- **CalculateCost(currency, tokens)**: multiplies every token line by a **hard-coded currency ratio**: USD 1, Canada 1.1, Australia 1.3, Europe 0.8, England 0.7, Japan 120, New Zealand 1.4, Brazil 4, South Africa 14.2. The conditions appear as one nested chain; as rendered by `oml` each test sits under the previous one, so whether the chain works as an else-if is *unverified*.
- **CalculateTotals(cost, tokens, TypeOfAgent, platform)**: sums the products according to the agent type (the Agent Assist branch is disabled: `AgentAssist_DISABLED`) and, for CX4, subtracts the entitlement from tokens and cost.
- **LoadTokenPricing(licensing)**: reads the active price statics (Named or Concurrent) and maps each record id to a `TokenConversion` field with a switch (code change needed when a product is added).
- **Persistence**: the 12 Save/Load actions use `CVP_ValueProposition_BL.ValuePropositionSaveData/LoadData` with labels "License Volume", "License Voicebot/Chatbot/AAandCopilot", "Social Listening", "Social Messaging", "Speech And Text Analytics", "Supervisor Copilot", "Virtual Supervisor", "ProductToggle", "Calculated Parameters" (+ "...VA Chatbot", "...Social Plus", "Agentic VA Calculated Parameters"), "AI Units", "AI Tokens", "AI Costs" (TC-OTHER-03: JSON in ExerciseData per session). `LoadCalculatedParameters` merges three payload versions (legacy plus VA Chatbot, Social Plus).

## 5. Integrations, timers, site properties, roles
None: no REST, SQL, timers, site properties (only `TenantId`, `TenantName`), no roles, no checks.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | CVP_ValueProposition_BL / _CS | session data save/load (2 BL and 4 CS elements) |
| Consumes | CVP_FairUse_CS | Navigator Fair Use allotment (1) |
| Consumes | CVP_System_CS | 5 statics (TypeOfLicensing, Platform, LevelOfLicensing, NumberFormat...) in BL, 26 in CS |
| Consumes | CVP_VF_Capability_CS | Capability (TokenAnalysisCapability) |
| Consumed by | `CVP_Automation_AnalysisTokens_BL` (CVP Core Automation) | 23 calls (Load*, Calculate*) |
| Consumed by | UI apps | the 4 entities and the Save/Load actions are not called by other UI modules in the map *(UI aggregates not mapped, unverified)* |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No role/ownership check in any BL action; `SessionId` comes from the caller and is used to load and overwrite another session's data (IDOR) | os-standards §6 | Validate that the caller may access the session in `ValuePropositionLoadData/SaveData` |
| MAJOR | Currency ratios hard-coded in `CalculateCost`, CX4 entitlements 30/39 and platform conditions hard-coded | Business values in code; stale when rates change | Currency/FX table or `CVP_Currency` service, Site Properties/static for entitlements |
| MAJOR | Unit prices in static entity records; new product needs a record and a `switch` branch | Code publish for price change | Price entity with admin wrapper, mapped by Tag |
| MAJOR | Four entities (`TokenAnalysis*`) with no wrapper and no consumer; two private | Dead data model; writes would bypass audit | Remove or add wrappers |
| MAJOR | Very long actions (CalculateVolume about 140 statements, CalculateCost nine nested Ifs) | Maintainability, risk of wrong branches | Split by product, lookup table instead of nested Ifs |
| MINOR | Typos: `Delagations`, `Mintues`, `AgentAssist_DISABLED` in a static with spaced label, `CalculatedParametersVAChatbot.ChatInteractionsQueuedToAgentSocialListeningChatbo` truncated name | Readability | Rename |
| MINOR | Commented-out code (Predictive Engagement tokens) | Dead code | Remove or restore |
| INFO | Structures with 60+ fields serialised as JSON blobs per label | Schema changes need versioned loaders (already merging 3 versions) | Add a version field |

## 8. Open questions
1. Are `TokenAnalysis`, `TokenAnalysisConfiguration` and `TokenAnalysisInput` used by a UI (not in the map)?
2. Where do the currency ratios come from, and are they aligned with `CVP_Currency` and Fair Use `AvailabilityZones`?
3. Why are Agent Assist and Copilot handled differently on CX4 (0 tokens) and what is the source of 30/39?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Session data as JSON | `Save<Block>` / `Load<Block>` call `ValuePropositionSaveData/LoadData` with a Label | SaveToken, LoadCost | 12/12 | Matches TC-OTHER-03 |
| Action naming | `Calculate<X>`, `Load<X>`, `Save<X>` verb-first | CalculateToken | 19/19 | New |
| Static entity | Label/Order/Is_Active, price attribute `Price` Decimal(37,8) | ConsumptionPricingPerUnitNamed | 7/7 | Matches TC-ENT-03 |
| Entities in `_CS` | Not all Public: 2 of 4 private | TokenAnalysisConfiguration | 2/4 private | Contradicts TC-ENT-05 |
| Calculation contract | Large Public structures for inputs/results in the `_CS` | LicenseParameters, AISummary | about 20 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Token (AI token) | Unit of AI consumption pricing | TokenConversion, AITotals |
| Agentic Virtual Agent | Virtual agent with generative/agentic behaviour, separate session pricing | AgenticVirtualAgentSessions |
| Navigator | Genesys AI delegation product with a Fair Use allotment | CalculatedParametersNavigator |
| CX4 entitlement | Tokens included in CX4 per agent | CX4EntitlementSubtraction |
| Predictive Engagement (PE) / Predictive Routing (PR) | Genesys products referenced in the volume model | CalculatedParameters |

# CVP Value Analysis API and MCP: requirements spec (draft v0.2)

Product Owner: Desiree Koh | Engine owner: Value CoE | Build: OutSystems, CVP Core REST app, module `CVP_ExternalInterface`
Status: **Draft. Not approved. Not Ready for dev.** Version 0.2 (2026-12-22), changes from v0.1 listed in section 12.
Audience: Value CoE, CVP developers, Sales AI.

## 1. Purpose

Let agents acting for Genesys sellers create, change and read AI Capabilities value analyses (today: value.genesys.com, ExerciseType=20) programmatically, with the same numbers the UI produces. The existing UI stays as is and is the reference for the numbers.

## 2. Decisions

| # | Decision | Consequence |
|---|---|---|
| 1 | The API is built in OutSystems, as a new REST API in `CVP_ExternalInterface` (CVP Core REST app), next to `ConnectedInsights` | New REST API with its own versioned path, typed responses and structured errors. It does not reuse the API-key check of `ConnectedInsights` for the final version. |
| 2 | Consumers are **agents** (through MCP) | The MCP layer is part of the MVP, not optional. |
| 3 | Same engine and same store as the UI: `CVP_CalculatorRunner_BL` and the Benefit Analysis data (PO decision 2026-12-22) | One set of numbers. The numbers of Benefit Analysis are the official ones. Parity tests compare API results with the UI. |
| 4 | **Inputs can change after creation.** Results are recalculated on every change | Replaces v0.1 "results never change after creation". |
| 5 | An analysis **keeps the model version it was created with, for its whole life** (PO decision), including when its inputs change | Old model versions must be kept as long as analyses that use them exist. See open item 5. |
| 6 | Visibility: **every analysis is visible to anyone who has access through Okta** and has the URL | Replaces "own analyses by default". No owner-only filtering in the MVP. |
| 7 | The creator of each analysis is recorded (Okta user) | Needs the user's identity to reach the API through the MCP layer. Blocked until Okta is in place (open item 1). |
| 8 | UI link format `SessionId` / `Key` is kept for API-created analyses | The `Key` is a link for the UI only, never a credential for the API. |
| 9 | No Salesforce write-back | `externalRef` is stored as an opaque value only. No Salesforce credentials in CVP. |
| 10 | Benchmark ranges may be exposed | Impact ranges and benchmark labels are part of the calculator data returned. |
| 11 | Retention: customer names and inputs are kept **forever** (PO decision). Privacy / Legal approval: TBD | Not blocking development. Treated as blocking before Prod. |
| 12 | **No rate limits, quotas or sweep detection for now** (PO decision) | The model-protection risk in section 10 is accepted by the PO for now. Revisit before Prod. |
| 13 | The existing UI stays as is | |

## 3. Engine

The engine is `CVP_CalculatorRunner_BL` (service action `RecalculateAll`, which runs the Conservative, Likely and Optimistic scenarios and writes the results into the analysis). Developers confirm that it fits the API (task 0.1).

| Item | Requirement |
|---|---|
| Single engine | UI and API call the same engine. No re-implementation. |
| Parity tests | Golden-input tests compare API results with the Benefit Analysis results the UI shows. |
| Model version | Every analysis stores the model version it was created with. It keeps that version when inputs change. Version scheme: **open**. Whether the Value Framework can keep several versions of a calculator: **open**. |

## 4. Authentication and access

| Area | Requirement |
|---|---|
| Authentication | Okta. **Not available today**: the platform has no Okta connection. Who registers the app and which group gets access: **open (later)**. |
| Interim (Dev only, needs PO and developer OK) | Slices 1 to 4 may be built behind an API key, as `ConnectedInsights` does today. The creator field stays empty. Nothing goes to Prod before Okta. |
| Authorization | Any user with Okta access can read and change any analysis (decision 6). |
| MCP | Calls run as the signed-in user so the creator can be recorded (decision 7). The existing `MCPServer` app calls tools with one stored key, so it cannot do this as it is: developers decide how identity passes through (open item 6). |
| Link keys | The UI's `Key` URL parameter is not a credential for the API. |

## 5. Endpoints

All under a versioned path in the new REST API in `CVP_ExternalInterface`.

| Endpoint | Purpose | MVP |
|---|---|---|
| `GET /v1/calculators` | List calculators: stable IDs, group, description, inputs, impact ranges, overlaps | Yes (card `AIPI-5` (done in Dev)) |
| `GET /v1/calculators/{calculatorId}` | One calculator in detail | Yes |
| `POST /v1/analyses` | Create an analysis | Yes |
| `GET /v1/analyses/{analysisId}` | Read an analysis with input provenance and the UI link | Yes |
| `PATCH /v1/analyses/{analysisId}` | Change calculators, inputs or impact levels | Yes |
| `GET /v1/analyses/{analysisId}/results` | Results for all three levels, totals, present value | Yes |
| `GET /v1/analyses` | List analyses | Phase 2 |
| Export (PDF, PPT, JSON) | Seller-facing exports | Phase 2 |

## 6. Functional requirements

| ID | Requirement |
|---|---|
| F1 | Stable calculator IDs. Display names repeat across groups and are not keys. |
| F2 | Shared inputs (inbound calls, IVR completion %) are set once and apply to every selected calculator that uses them. |
| F3 | Every input in a response carries `source`: `default`, `user` or `benchmark`. |
| F4 | **An input set by a user is kept for the life of the analysis (its `SessionId`), including after a reload. It is never changed silently.** Only defaults the user has not set recompute when another input changes, and the response says which ones changed and why. (v0.1 evidence: in the UI, IVR completion went from 20% to 56.8% after a reload.) |
| F5 | Out-of-range inputs return an error that names the field, min and max. No silent clamping. |
| F6 | Results return Conservative, Likely and Optimistic for each calculator, with impact %, annual benefit, three-year value, and totals and present value at the stated hurdle rate. |
| F7 | Totals say whether they are netted. MVP totals are simple sums (`netted: false`) and responses include overlap warnings for known pairs. Netted totals are phase 2. |
| F8 | `customerName` is required. `externalRef` is optional and never validated against or written to Salesforce. |
| F9 | Realization-start months and impact level can be overridden per calculator. |
| F10 | Every response includes `modelVersion` and the tool disclaimer text. |
| F11 | **Every change to an analysis recalculates its results, using the analysis's own model version.** |
| F12 | The creator (Okta user) is stored on each analysis once Okta is in place. |
| F13 | The response carries the UI link (`SessionId` / `Key`) so a seller can open the analysis in the UI. |

## 7. Non-functional requirements

| Area | Requirement |
|---|---|
| Model protection | None for now (decision 12). Responses still contain results only, never formulas or intermediate math. |
| Audit | Log creator, calculators, inputs, defaults used, model version, timestamp. **Open: PO to confirm whether it is wanted now that limits are out.** |
| Determinism | The same inputs on the same model version give the same outputs. |
| Errors | Structured errors with a machine-readable code and the failing field. |
| Availability and latency | Targets: **open (TBD)**. |
| Data handling | Customer names and inputs kept forever. Privacy / Legal approval **TBD**. |

## 8. Phasing

| Phase | Scope |
|---|---|
| 0 | Check that `CVP_CalculatorRunner_BL` fits the API. Check how model versions can be kept. |
| 1 (MVP) | Calculators, create, read, change, results (in Dev behind the interim key until Okta). MCP: `list_calculators`, `create_analysis`, `update_inputs`, `get_results`, `get_summary`. Okta, creator and audit when Okta is available. |
| 2 | Netted totals, listing, export, revenue-based calculators (for example patient access appointment capture). |

## 9. MCP requirements

| Requirement | Detail |
|---|---|
| Provenance | Every result states which inputs are user-supplied versus defaults, so an agent cannot present defaults as customer data. |
| Overlap warnings | Returned in every results and summary response. Tool descriptions state that totals are not netted. |
| Identity | Tool calls run as the signed-in user (decision 7). |
| Safety | All MVP tools create, change or read analyses in CVP. No tool writes outside CVP. |
| Discovery | `list_calculators` supports keyword and group filters so an agent can shortlist calculators for a use case. |

## 10. Risks

| Risk | Mitigation / status |
|---|---|
| API and UI diverge | Same engine, parity tests against Benefit Analysis. |
| Model extraction through repeated calls | **Accepted by the PO for now** (no limits, open visibility). Revisit before Prod. |
| Old model versions cannot be kept | Task 0.2 checks this first. Could be the largest cost of the project. |
| Okta is not available | Blocks creator, MCP identity and Prod. Interim key in Dev only. |
| Customer names visible to everyone with Okta access and kept forever | Needs Privacy / Legal review (open item 4). |
| One calculator dominates results (observed: AVA containment was about 99.6% of a three-calculator total) | Return a per-calculator share of total and a dominance note. |
| Cost-only calculators understate patient access value | Phase 2 revenue-based calculators. |
| New references from `CVP_ExternalInterface` to Benefit Analysis and Calculator Runner create an app cycle | Developers check before design (the KB already lists known cycles). |

## 11. Open items

| # | Item | Owner | Blocking |
|---|---|---|---|
| 1 | Okta: who registers the app and issues tokens, and which group gets access. Draft IT request when the PO asks | PO / Genesys IT | Yes: creator, MCP identity, Prod |
| 2 | Latency and availability targets | PO | Not for slicing; yes for "done" |
| 3 | Audit log: wanted now? | PO | No |
| 4 | Retention of customer names, forever: Privacy / Legal approval | PO / Legal | Before Prod |
| 5 | Model version scheme. Can the Value Framework keep several versions of a calculator? Where is the model version stored? | Value CoE / developers | Yes: slices 2 to 4 |
| 6 | How user identity passes through the MCP layer | Developers / Paulo | Yes: MCP and creator |
| 7 | App cycle check for the new references in `CVP_ExternalInterface` | Developers | Before design |
| 8 | Why IVR completion changed from 20% to 56.8% on reload (cause in the model) | Developers | No |

## 12. Changes from v0.1

- Build moved into OutSystems: `CVP_ExternalInterface`, CVP Core REST app.
- Engine: `CVP_CalculatorRunner_BL`, not a new service. The "extract the engine" phase 0 is reduced to a check.
- Inputs can change after creation, results recalculate (F11). Old "results never change" removed.
- F4 reworded: user-set inputs are kept for the life of the analysis (`SessionId`).
- Visibility: all analyses visible to anyone with Okta access. The creator is recorded (F12).
- Model version kept for the life of the analysis.
- No rate limits, quotas or sweep detection for now. Risk accepted by the PO.
- Retention forever, Privacy / Legal approval TBD.
- Okta not available: interim Dev-only key option added.
- `openapi.yaml` and `mcp-tools.json` (v0.1 drafts) still need these changes (visibility, F4, F11, F12, no limits): not updated yet.

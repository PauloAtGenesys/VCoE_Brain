# AHA-TBD (Value Analysis API and MCP) — Tasks

Based on: `projects/ai-platform-integration/docs/value-analysis-api-spec-v0.2.md` (draft, not approved), design: not written yet.
Status: **Proposal. Not Ready for dev.** Sizes are proposals for the developers (S up to 0.5 day, M 1, L 2, XL more than 2 = split). Modules are expected, not a design: the developer owns the design.
Product Owner: Desiree Koh. Aha! cards: one per slice (PO decision).

Blocking before sprint: open items 5 (model versions) and 6 (MCP identity) in the spec, and Okta (open item 1) for slice 5.

## Slice 0 — Checks before building (gate)
| # | Task | Module | Elements | Done when | Size / confidence | Status |
|---|---|---|---|---|---|---|
| 0.1 | Check that `RecalculateAll` fits the API (inputs, three scenarios, results written to the analysis) | CVP_CalculatorRunner_BL | RecalculateAll | Written yes/no with gaps | S / Medium | To do |
| 0.2 | Check how model versions can be kept for the life of an analysis: does the Value Framework version its calculators, and where would the model version be stored? | CVP_VF_Calculator_CS, Benefit Analysis | (to find) | Written answer with options and a size estimate. Spec open item 5 closed | M / Low | To do |
| 0.3 | App cycle check for `CVP_ExternalInterface` referencing Benefit Analysis and Calculator Runner | CVP_ExternalInterface | references | Written yes/no | S / Medium | To do |
| 0.4 | Find the cause of IVR completion going from 20% to 56.8% on reload | Benefit Analysis | (to find) | Cause written. Spec open item 8 closed | S / Low | To do |

## Slice 1 — Calculators catalogue (card `AIPI-5` (done in Dev; the list endpoint exists, check whether `GET /v1/calculators/{id}` and the MCP tool are still wanted))
| # | Task | Module | Elements | Done when | Size / confidence | Status |
|---|---|---|---|---|---|---|
| 1.1 | `GET /v1/calculators` and `GET /v1/calculators/{id}`: stable IDs, group, description, inputs, benchmark impact ranges, overlaps | CVP_ExternalInterface | new REST API | AIPI-5 criteria pass (list endpoint done); structured errors | M / Medium | To do |
| 1.2 | MCP tool `list_calculators` with keyword and group filters | MCP layer (to decide) | tool | An agent gets a shortlist | S / High | To do |

## Slice 2 — Create and read an analysis (F1, F2, F3, F8, F10, F13)
| # | Task | Module | Elements | Done when | Size / confidence | Status |
|---|---|---|---|---|---|---|
| 2.1 | `POST /v1/analyses`: calculators, shared inputs set once, `source` on every input, `customerName` required, `externalRef` stored only, model version stored | CVP_ExternalInterface, Benefit Analysis | new REST API | Created analysis opens in the UI; results match the UI | L / Low | To do |
| 2.2 | `GET /v1/analyses/{id}`: inputs with provenance, model version, UI link (`SessionId` / `Key`) | CVP_ExternalInterface | new REST API | Every input shows default, user or benchmark | M / Medium | To do |
| 2.3 | Input validation: errors name the field, min and max, no silent clamping (F5) | CVP_ExternalInterface | new REST API | Out-of-range test returns a structured error | M / High | To do |

## Slice 3 — Change an analysis (F4, F9, F11)
| # | Task | Module | Elements | Done when | Size / confidence | Status |
|---|---|---|---|---|---|---|
| 3.1 | `PATCH /v1/analyses/{id}`: change inputs. User-set inputs are kept for the life of the analysis (`SessionId`). Untouched defaults recompute and the response lists them | CVP_ExternalInterface | new REST API | IVR 20% to 56.8% case no longer happens; a user-set value survives a reload | L / Low | To do |
| 3.2 | Recalculate on every change using the analysis's own model version | CVP_CalculatorRunner_BL, CVP_ExternalInterface | RecalculateAll | An old-version analysis keeps its version after a change | L / Low (depends on 0.2) | To do |
| 3.3 | Add or remove calculators, per-calculator impact level and realization-month overrides | CVP_ExternalInterface | new REST API | Overrides show in the results | M / Medium | To do |

## Slice 4 — Results and summary (F6, F7)
| # | Task | Module | Elements | Done when | Size / confidence | Status |
|---|---|---|---|---|---|---|
| 4.1 | `GET /v1/analyses/{id}/results`: three levels, totals, present value, `netted: false`, overlap and dominance warnings, provenance, disclaimer | CVP_ExternalInterface | new REST API | Numbers match Benefit Analysis in the UI (golden inputs) | L / Medium | To do |
| 4.2 | MCP tools `create_analysis`, `update_inputs`, `get_results`, `get_summary` | MCP layer (to decide) | tools | An agent runs the full flow | M / Medium | To do |
| 4.3 | Parity tests: golden inputs, API vs Benefit Analysis UI | tests | | Results match for every calculator | M / Medium | To do |

## Slice 5 — Okta, creator, audit (blocked until Okta exists)
| # | Task | Module | Elements | Done when | Size / confidence | Status |
|---|---|---|---|---|---|---|
| 5.1 | Okta sign-in for the API and the MCP server | CVP_ExternalInterface, MCP layer | authentication | Calls without a valid token get 401. Group rule set when decided | L / Low | Blocked (Okta) |
| 5.2 | User identity reaches the API through the MCP layer; creator stored on each analysis (F12) | MCP layer, CVP_ExternalInterface | | Creator shown on the analysis | L / Low | Blocked (5.1, spec open item 6) |
| 5.3 | Audit log (only if the PO confirms it) | CVP_ExternalInterface | | Each field in the spec is logged | M / Medium | Blocked (PO decision) |

## Not tasked
- Rate limits, quotas, sweep detection: none for now (spec decision 12). Revisit before Prod.
- Phase 2: netted totals, list analyses, export, revenue-based calculators.

Publish after each slice (review → merge → publish → tests).

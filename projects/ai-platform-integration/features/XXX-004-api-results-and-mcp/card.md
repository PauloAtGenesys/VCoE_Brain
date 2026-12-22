FEATURE: XXX-004 — Value Analysis API: results, summary and MCP tools
PROJECT: AI Platform Integration
PRODUCT OWNER: Desiree Koh
STATUS: Draft

1. CONTEXT
Agents need the results of an analysis (Conservative, Likely, Optimistic) and a summary with warnings, in one flow with create and change.
Totals can double count calculators that share the same call volume, and one calculator can dominate (AVA containment was about 99.6% of a three-calculator total).
Spec: docs/value-analysis-api-spec-v0.2.md. Depends on XXX-002 and XXX-003.

2. GOAL & BUSINESS VALUE
An agent reads trustworthy results and can tell the seller what is a default, what overlaps and what dominates.
Success measure: results match Benefit Analysis in the UI for the golden inputs (Q5) within the agreed tolerance, and an agent can run create, change and read through MCP.

3. USERS & ROLES
Agents acting for Genesys sellers. Anyone who can call the API can read any analysis. Authentication: interim API key in Dev. Production mechanism: XXX-005.

4. SCOPE
In scope (three deliveries, A, B and C):
- A: GET /v1/analyses/{id}/results.
- B: MCP tools create_analysis, update_inputs, get_results, get_summary.
- C: Parity tests against Benefit Analysis.
Out of scope:
- Netted totals, export, list analyses (phase 2). MCP tools for calculators and their inputs (decided with the MCP work).
- Soft-benefit warning (no calculator has a soft benefit today).
- Identity pass-through and creator (XXX-005).

5. REQUIREMENTS
XXX-004-R1 — Get results (A)
  As an agent, I want results for all three levels, so that I report the level the seller asked for.
  Acceptance criteria:
  - Given an analysis, when I get its results, then each calculator shows impact %, annual benefit and three-year value for Conservative, Likely and Optimistic, with the inputs used and each input's source (BR1, BR2).
  - Given the golden inputs, when I get results, then they match Benefit Analysis in the UI for every calculator (BR3).
  - Given the analysisId does not exist, when I get results, then I get 404.
  - Given no valid API key (interim, Dev), when I call the API, then I get 401 and no data.

XXX-004-R2 — Totals and present value (A)
  As an agent, I want totals and present value, so that I can give the seller one figure per level.
  Acceptance criteria:
  - Given an analysis, when I get results, then totals show annual benefit, three-year value and present value for each level, using the hurdle rate and currency of the existing system (BR8), and the response shows the rate and currency used.
  - Given the totals are simple sums, when I get results, then netted is false (BR4).

XXX-004-R3 — Warnings (A)
  As an agent, I want warnings, so that I do not overstate the value.
  Acceptance criteria:
  - Given two calculators known to overlap are selected, when I get results, then an overlap warning (code overlap) names both (BR5).
  - Given one calculator is more than the dominance threshold of the total, when I get results, then a dominance warning (code dominance) names it and shows its share (BR6).
  - Given no overlap and no dominance, when I get results, then the warnings list is empty, not missing.
  - Given any input uses a default, when I get results, then a default_inputs_used warning is returned and provenance.illustrative is true.

XXX-004-R4 — MCP tools (B)
  As an agent, I want MCP tools for create, change, results and summary, so that I run the full flow without calling the API by hand.
  Acceptance criteria:
  - Given the MCP server, when I list tools, then create_analysis, update_inputs, get_results and get_summary are listed with descriptions that say totals are not netted.
  - Given I call get_summary, when the analysis exists, then it returns the totals per level (annual benefit, three-year value, present value), the warnings and the illustrative flag.
  - Given a tool call fails validation, when it returns, then the error names the failing field.
  - Given the analysis does not exist, when I call a tool, then the error says so and names the analysisId.

XXX-004-R5 — Parity tests (C)
  As the Value CoE, I want the API checked against Benefit Analysis, so that both show the same numbers.
  Acceptance criteria:
  - Given the golden inputs, when the tests run, then API and UI results match for every calculator within the tolerance.
  - Given one calculator differs beyond the tolerance, when the tests run, then the report names the calculator, the level and both values.

6. BUSINESS RULES
BR1 — Every response carries the model version, currency and disclaimer text.
BR2 — Every number shows which inputs are user-set and which are defaults.
BR3 — Benefit Analysis numbers are the official ones.
BR4 — MVP totals are simple sums (netted false). Netted totals are phase 2.
BR5 — Overlap warnings come from the known overlap pairs of each calculator (list: Q2).
BR6 — Dominance threshold: <value, Q1>.
BR7 — Responses contain results only, never formulas or intermediate math.
BR8 — The hurdle rate and currency are the ones the existing system uses. The agent does not send them [ASSUMPTION — confirm the currency].

7. DATA & INTEGRATIONS
Benefit Analysis data, CVP_CalculatorRunner_BL, CVP_ExternalInterface, the MCP layer (existing MCPServer app or a new one, to decide by the developers).

8. UI / UX
N/A — API only. Example results JSON to be attached.

9. NON-FUNCTIONAL
Response time: TBD (Q3). No rate limits for now.

10. OPEN QUESTIONS
Q1 — At what share of the total is a calculator dominant (for example 80%)? — Owner: PO — Open (TBD, BLOCKING)
Q2 — List of known overlapping calculator pairs? — Owner: Value CoE — Open (TBD, BLOCKING)
Q3 — Latency target? — Owner: PO — Open (TBD)
Q4 — Which currency does the existing system use for results? — Owner: developers — Open
Q5 — Golden inputs and rounding tolerance? — Owner: Value CoE — Open (TBD, BLOCKING for R5)
Answered 2026-12-22: hurdle rate: not sent by the agent. Summary content: totals per level. Soft benefit: none today.

11. ATTACHMENTS / LINKS
- Spec v0.2, F6, F7, F10; tasks 4.1 to 4.3; mcp-tools.json draft (v0.1, needs updating)

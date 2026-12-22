FEATURE: XXX-006 — Value Analysis API: inputs of a calculator
PROJECT: AI Platform Integration
PRODUCT OWNER: Desiree Koh
STATUS: Draft

1. CONTEXT
An agent that creates or changes an analysis (XXX-002, XXX-003) must know which inputs a calculator has, their defaults and their allowed range.
The calculators API delivered in AIPI-5 returns description, capabilities, KPIs and transformation benchmarks, but no inputs.
Spec: docs/value-analysis-api-spec-v0.2.md. New card created from the PO's answer of 2026-12-22.

2. GOAL & BUSINESS VALUE
An agent asks for one calculator and gets every input it can send, with default and range, so that it builds valid create and change calls.
Success measure: for each calculator, the inputs returned match the inputs the UI shows (names, defaults, min, max).

3. USERS & ROLES
API consumers: agents acting for Genesys sellers (through MCP). Read-only. Same access rule as the calculators API of AIPI-5 (Q2).

4. SCOPE
In scope:
- One read-only endpoint in the Calculators API (CVP_ExternalInterface), returning the inputs of one calculator.
Out of scope:
- Creating or changing analyses (XXX-002, XXX-003), results (XXX-004), the MCP tool for it (decided with the MCP work in XXX-004).

5. REQUIREMENTS
XXX-006-R1 — Get the inputs of a calculator
  As an agent, I want the inputs of one calculator, so that I can send valid values when I create or change an analysis.
  Acceptance criteria:
  - Given a calculator exists, when I call the endpoint with its id, then each input shows a stable id, name, unit or format, default value, minimum, maximum and whether it is shared with other calculators (BR1, BR2, BR3).
  - Given a calculator has no inputs, when I call the endpoint, then I get 200 and an empty list, not a missing field.
  - Given the calculator id does not exist, when I call the endpoint, then I get 404 with a structured error.
  - Given an input is inactive (BR4), when I call the endpoint, then it is not returned.

XXX-006-R2 — Show which inputs are filled from benchmarks
  As an agent, I want to know which inputs get their value from the benchmark database, so that I do not present them as customer data.
  Acceptance criteria:
  - Given an input takes its value from the benchmark database, when I call the endpoint, then it is flagged with source=benchmark.
  - Given an input has a plain default, when I call the endpoint, then it is flagged with source=default.

6. BUSINESS RULES
BR1 — Input ids are stable and are the names an agent sends in XXX-002 and XXX-003.
BR2 — Minimum, maximum and default are returned as stored, with no rounding or clamping.
BR3 — "Shared" means the same input is used by more than one calculator, so it is set once on an analysis.
BR4 — Only active inputs are returned.
BR5 — source=benchmark means the value comes from the benchmark database.

7. DATA & INTEGRATIONS
Calculator measures and their defaults (inferred: Value Framework calculator measures; to confirm, Q1). Benchmark database (CVP Core Benchmark).
Read through CVP_CalculatorCatalog_BL, as in AIPI-5.

8. UI / UX
N/A — API only. Example response JSON to be attached.

9. NON-FUNCTIONAL
Response time: TBD (Q3). Read-only. No personal data.

10. OPEN QUESTIONS
Q1 — Which entity holds the inputs, defaults, minimum and maximum, and where does the "shared" flag come from? — Owner: developers — Open
Q2 — Same access as AIPI-5 (open, no authentication, ADR-01) or behind the Dev key and the Prod mechanism of XXX-005? — Owner: PO + Paulo — Open (BLOCKING)
Q3 — Latency target? — Owner: PO — Open

11. ATTACHMENTS / LINKS
- Spec v0.2; docs/calculators-api-v1.md (AIPI-5)

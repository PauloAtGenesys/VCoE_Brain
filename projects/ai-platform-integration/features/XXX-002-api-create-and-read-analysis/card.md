FEATURE: XXX-002 — Value Analysis API: create and read an analysis
PROJECT: AI Platform Integration
PRODUCT OWNER: Desiree Koh
STATUS: Draft

1. CONTEXT
Agents cannot create a value analysis today; only the UI can. Sellers' agents need to create one and read it back with the same numbers the UI shows.
Spec: docs/value-analysis-api-spec-v0.2.md. Depends on XXX-001 (checks, R2 model version) and XXX-006 (inputs of a calculator).

2. GOAL & BUSINESS VALUE
An agent creates an analysis for a customer and the seller opens the same analysis in the UI.
Success measure: for the golden inputs (Q4), the API and the UI show the same input values and the same results.

3. USERS & ROLES
Agents acting for Genesys sellers. Anyone who can call the API can create and read any analysis (spec decision 6).
Authentication: interim API key in Dev (agreed 2026-12-22). Production mechanism: XXX-005.

4. SCOPE
In scope:
- POST /v1/analyses and GET /v1/analyses/{id} in the new REST API in CVP_ExternalInterface.
- Shared inputs set once, source on every input, model version stored, UI link returned.
Out of scope:
- Changing an analysis (XXX-003), results (XXX-004), authentication and creator (XXX-005), the inputs endpoint (XXX-006), listing and deleting analyses, Salesforce write-back.

5. REQUIREMENTS
XXX-002-R1 — Create an analysis
  As an agent, I want to create an analysis for a customer with selected calculators, so that the seller gets a value analysis without using the UI.
  Acceptance criteria:
  - Given valid calculator IDs and a customerName, when I create an analysis, then I get 201 with analysisId, modelVersion and the UI link (SessionId and Key) (BR1, BR4, BR5).
  - Given I send no value for an input, when the analysis is created, then that input uses its default and shows source=default.
  - Given I send a shared input, when the analysis is created, then it applies to every selected calculator that uses it (BR2).
  - Given I send no impact level, when the analysis is created, then the system default level is used and shown in the response.
  - Given customerName is missing or longer than 200 characters, or a calculator ID does not exist, when I create an analysis, then I get 400 with the field name and nothing is created (BR1).
  - Given I send more than 12 or no calculators, when I create an analysis, then I get 400 and nothing is created (BR5).
  - Given I send externalRef (maximum 64 characters) [ASSUMPTION — confirm, Q2: used as idempotency key], when an analysis with the same externalRef already exists, then I get 200 with that analysis and nothing is created.
  - Given I send externalRef that is new, when the analysis is created, then it is stored as given and never checked against or written to Salesforce (BR3).
  - Given no valid API key (interim, Dev), when I call the API, then I get 401 and no data.

XXX-002-R2 — Read an analysis
  As an agent, I want to read an analysis with the source of each input, so that I never present a default as customer data.
  Acceptance criteria:
  - Given an analysis exists, when I read it, then every input shows value and source (default, user or benchmark) and the response shows modelVersion, customerName, externalRef, the UI link and the disclaimer text (BR6, BR7).
  - Given an analysis created through the API, when the seller opens the UI link, then the UI shows the same inputs (BR8).
  - Given the analysisId does not exist, when I read it, then I get 404 with a structured error.

XXX-002-R3 — Reject invalid inputs
  As an agent, I want a clear error for a bad input, so that I can correct it.
  Acceptance criteria:
  - Given an input outside its minimum or maximum, when I create an analysis, then I get 400 naming the field, min and max, the value is not changed to fit and nothing is created.
  - Given an input that is not a number, when I create an analysis, then I get 400 naming the field and nothing is created.
  - Given an input name the calculator does not use, when I create an analysis, then I get 400 naming the field.

6. BUSINESS RULES
BR1 — customerName is required, maximum 200 characters. name is optional, maximum 120 characters.
BR2 — Shared inputs are set once on the analysis and apply to every selected calculator that uses them.
BR3 — externalRef is optional, maximum 64 characters, opaque. No Salesforce credentials and no write-back.
BR4 — The analysis stores the model version at creation and keeps it for life.
BR5 — Minimum 1 and maximum 12 calculators per analysis.
BR6 — No silent clamping of inputs. source is default, user or benchmark (benchmark = value from the benchmark database).
BR7 — Every response carries the model version and the disclaimer text.
BR8 — The analysis is stored in the same store as the UI, so the UI shows it.

7. DATA & INTEGRATIONS
Benefit Analysis data and CVP_CalculatorRunner_BL (shared with the UI). New REST API in CVP_ExternalInterface. Input definitions from XXX-006.

8. UI / UX
N/A — API only. The analysis must open in the existing UI through the SessionId / Key link. Example request and response JSON to be attached.

9. NON-FUNCTIONAL
Response time: TBD (Q3). No rate limits for now (PO decision). Customer names stored forever (PO decision). Privacy / Legal approval: not required (PO, 2026-12-22).

10. OPEN QUESTIONS
Q1 — How is the model version stored and kept? — Owner: developers (XXX-001-R2) — Open (BLOCKING, answered by XXX-001)
Q2 — Is externalRef the idempotency key (same externalRef returns the same analysis)? Can a seller have several analyses for one opportunity? — Owner: PO — Answered: yes, idempotency key (2026-12-22). Confirm the scope: same externalRef only, or externalRef + customerName
Q3 — Latency and availability targets? — Owner: PO — Open (TBD)
Q4 — Golden inputs for the parity check? — Owner: Value CoE — Open (TBD)
Answered 2026-12-22: interim API key in Dev: yes. Input catalogue: new API, card XXX-006. Impact level: not sent, the system default applies. source=benchmark: value from the benchmark database.

11. ATTACHMENTS / LINKS
- Spec v0.2; tasks 2.1 to 2.3; openapi.yaml draft (v0.1, needs updating)

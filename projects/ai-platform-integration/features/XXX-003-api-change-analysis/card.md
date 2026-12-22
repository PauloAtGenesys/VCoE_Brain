FEATURE: XXX-003 — Value Analysis API: change an analysis
PROJECT: AI Platform Integration
PRODUCT OWNER: Desiree Koh
STATUS: Draft

1. CONTEXT
Sellers refine an analysis as they learn customer numbers. In the UI, an input the user did not touch can change on reload (IVR completion went from 20% to 56.8%), and inputs set by hand are not reliably kept.
The API must not behave like this. Spec: docs/value-analysis-api-spec-v0.2.md. Depends on XXX-001 (R2, R4), XXX-002 and XXX-006.

2. GOAL & BUSINESS VALUE
An agent changes inputs, calculators and impact levels on an existing analysis, and the results follow.
Success measure: a value set by a user is the same after a reload, and every recomputed default is reported with its cause.

3. USERS & ROLES
Agents acting for Genesys sellers. Anyone who can call the API can change any analysis, including analyses created in the UI.
Authentication: interim API key in Dev. Production mechanism: XXX-005.

4. SCOPE
In scope:
- PATCH /v1/analyses/{id}: inputs, add or remove calculators, impact level and realization-month overrides.
- Recalculation on every change, on the analysis's own model version.
Out of scope:
- Creating (XXX-002), results and totals (XXX-004), listing, deleting, changing the UI, resetting an input to its default.

5. REQUIREMENTS
XXX-003-R1 — Change inputs and keep them
  As an agent, I want to change an input and have it stay as set, so that the seller's numbers are not replaced.
  Acceptance criteria:
  - Given an analysis, when I change an input, then it is saved with source=user and stays the same on every later read, including after a reload (BR1).
  - Given I change an input that other defaults depend on, when the change is saved, then only inputs I have not set recompute and the response lists each one with the input that caused it (BR2).
  - Given an input outside its minimum or maximum, when I send it, then I get 400 naming the field, min and max and nothing is saved (BR3).
  - Given two changes arrive for the same analysis, when both are saved, then the last one wins and each response shows the values saved (BR7).
  - Given the analysisId does not exist, when I change it, then I get 404.

XXX-003-R2 — Recalculate on the analysis's own model version
  As the Product Owner, I want a changed analysis to keep its model version, so that old analyses are not moved to a new model by mistake.
  Acceptance criteria:
  - Given an analysis created on model version A while the current model is B, when I change an input, then results are recalculated on A (BR4).
  - Given the model version of the analysis can no longer be run, when I change an input, then I get a structured error and nothing is saved.
  - Given an analysis created in the UI, when I change it, then the version rule from XXX-001-R2 applies and the response shows the version used.

XXX-003-R3 — Change calculators and overrides
  As an agent, I want to add or remove calculators and override impact level or realization months, so that I can model what the seller wants.
  Acceptance criteria:
  - Given an analysis, when I add a calculator, then its inputs appear with defaults (source=default) and shared inputs already set apply to it.
  - Given an analysis, when I remove a calculator, then its results are no longer part of it and inputs shared with other calculators are kept.
  - Given I override the impact level of one calculator, when I read the analysis, then the override shows and the other calculators are unchanged.
  - Given I remove the last calculator or add a 13th, when I send it, then I get 400 and nothing changes (BR5).
  - Given realization months below 0 or above 36, when I send them, then I get 400 naming the field and nothing is saved (BR8).

6. BUSINESS RULES
BR1 — An input set by a user is kept for the life of the analysis (SessionId). It changes only when a user changes it.
BR2 — Only defaults the user has not set recompute, and every recomputed default is reported with the input that caused it.
BR3 — No silent clamping of inputs.
BR4 — Recalculation always uses the model version stored on the analysis.
BR5 — An analysis has at least 1 and at most 12 calculators.
BR6 — Every change recalculates the three levels before the response is returned.
BR7 — A change is saved completely or not at all. Concurrent changes: the last one wins.
BR8 — Realization months: 0 to 36 [ASSUMPTION — confirm: whole months].

7. DATA & INTEGRATIONS
Benefit Analysis data and CVP_CalculatorRunner_BL (RecalculateAll). New REST API in CVP_ExternalInterface.

8. UI / UX
N/A — API only. The changed analysis must show the same values in the existing UI.

9. NON-FUNCTIONAL
Response time: TBD (Q3). No rate limits for now.

10. OPEN QUESTIONS
Q1 — What causes the IVR 20% to 56.8% change on reload? — Owner: developers (XXX-001-R4) — Open (BLOCKING, answered by XXX-001)
Q2 — Can the engine run an old model version, and which version do UI-created analyses use? — Owner: developers (XXX-001-R2) — Open (BLOCKING, answered by XXX-001)
Q3 — Latency target? — Owner: PO — Open (TBD)
Answered 2026-12-22: the API can change UI-created analyses: yes. Reset an input to default: no. Concurrent changes: last one wins. Realization months: 0 to 36. Separate UI fix card: not planned.

11. ATTACHMENTS / LINKS
- Spec v0.2, F4, F9, F11; tasks 3.1 to 3.3

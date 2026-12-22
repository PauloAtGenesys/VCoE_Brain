FEATURE: XXX-001 — Value Analysis API: feasibility checks before building
PROJECT: AI Platform Integration
PRODUCT OWNER: Desiree Koh
STATUS: Ready for review

1. CONTEXT
The Value Analysis API (XXX-002 to XXX-006) reuses the Benefit Analysis engine and store. Three things are unknown and decide the size
and design of those cards and block the sprint. The calculators catalogue (AIPI-5) is done and is not part of this.
Decision to feed: go or no-go and sizing of XXX-002 to XXX-004. Spec: docs/value-analysis-api-spec-v0.2.md.

2. GOAL & BUSINESS VALUE
Remove the biggest unknowns before the team commits to a sprint.
Success measure: each check has a written answer (yes/no or options) with a size estimate (S up to 0.5 day, M 1 day, L 2 days,
XL more than 2 days), delivered before XXX-002 starts, and spec open items 5 and 7 are closed.

3. USERS & ROLES
Paulo Resende answers. The Product Owner decides on the options. No end users.

4. SCOPE
In scope:
- Three written checks (R1 to R3), answered in one findings note kept with the feature and summarised in Aha!.
- Finding the cause of the IVR change (R4), because XXX-003 needs it.
Out of scope:
- Building any API, changing any module, choosing the final design, fixing the UI (no UI fix is planned).

5. REQUIREMENTS
XXX-001-R1 — Does the engine fit the API? (spec task 0.1)
  As the Product Owner, I want to know if CVP_CalculatorRunner_BL (RecalculateAll) can serve the API as it is, so that we do not build a second engine.
  Acceptance criteria:
  - Given the Runner and the Benefit Analysis data, when the check is done, then a written yes/no covers inputs, the three scenarios and the results stored in the analysis.
  - Given a gap exists, when the check is done, then each gap has a proposed fix and a size.
  - Given RecalculateAll has no authorisation check today, when the check is done, then the note states how the API will prevent reading or recalculating another analysis by id.

XXX-001-R2 — Can an analysis keep its model version for life? (task 0.2, closes open item 5)
  As the Product Owner, I want to know how model versions can be kept, so that old analyses never change when the model changes.
  Acceptance criteria:
  - Given the Value Framework today, when the check is done, then it states whether calculators and benchmarks are versioned and where a model version would be stored.
  - Given it is not versioned, when the check is done, then it gives options with a size estimate and says how many existing analyses (including those created in the UI) would be affected.

XXX-001-R3 — Is there an app cycle? (task 0.3, closes open item 7)
  As a developer, I want to know if CVP_ExternalInterface can reference Benefit Analysis and Calculator Runner without a cycle, so that the design is possible.
  Acceptance criteria:
  - Given the dependency map, when the check is done, then a written yes/no says whether the new references create a cycle.
  - Given a cycle is created, when the check is done, then the note names the apps in it and one way to avoid it.

XXX-001-R4 — Why did IVR completion change from 20% to 56.8% on reload? (task 0.4)
  As the Product Owner, I want the cause, so that the API rule "user-set inputs are kept" can be built correctly.
  Acceptance criteria:
  - Given the UI behaviour observed, when the check is done, then the cause is written with the module and element involved.
  - Given the cause cannot be reproduced, when the check is done, then the note says what was tried and what is still unknown.

6. BUSINESS RULES
BR1 — Read-only: nothing is changed in any module during these checks.
BR2 — Findings are facts; anything not verified is marked unverified.
BR3 — Every finding names the module and element it comes from.

7. DATA & INTEGRATIONS
CVP Core Calculator Runner, Benefit Analysis, Value Framework, CVP_ExternalInterface (knowledge-base/02-apps/).

8. UI / UX
N/A — no screens.

9. NON-FUNCTIONAL
N/A — checks only.

10. OPEN QUESTIONS
Q1 — Who does the checks and by when? — Owner: PO — Answered: Paulo (2026-12-22), before XXX-002 starts
Q2 — If R2 finds no versioning, options only or a go/no-go before sprint planning? — Owner: PO — Open (not sure). Default: options only

11. ATTACHMENTS / LINKS
- Spec v0.2; tasks 0.1 to 0.4 (R1 to R4) in features/AHA-TBD-value-analysis-api/04-tasks.md

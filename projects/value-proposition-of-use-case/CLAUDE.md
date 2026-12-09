# Project: Value Proposition of Use Case

Aha! project: Value Proposition of Use Case (card prefix `VAL-`). Product Owner: <TBD>. Main developers: Paulo Resende.

## Context
Project of the **Value Proposition of Use Case** calculator (module `UseCaseValueProposition`). First feature: VAL-64, adjustments to the **KPI Improvement popup**: for each KPI
of a business-value analysis it shows the baseline, the combined improvement, the projected result and the
% difference, by calculator. Existing code base; new features are built on top of it.
Environment knowledge: [knowledge-base/02-apps/value-proposition-of-use-case.md](../../knowledge-base/02-apps/value-proposition-of-use-case.md).

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| Value Proposition of Use Case | UseCaseValueProposition | End-User (Reactive Web) | Popup `PopUpKPI` on `Summary`; blocks `KPIReconciliation`, `KPIReconciliationDetails`, `KPIReconciliationDetailsPDF` |

## Project rules
None yet beyond the team CLAUDE.md.

## Environments and test data
- Dev: https://gcsi-dev.outsystemsenterprise.com
- Pre-prod / Prod: read only, only when the developer asks.
- Test users and data: <TBD>

# Architecture Decision Records

Any developer can take an architecture decision (new module, cross-module dependency, shared
entity, integration, canvas layer change). Record it here; the team reviews it later.

File name: `<nn>-<slug>.md` (next free number). Status: `Accepted — pending team review` →
`Confirmed` | `Superseded by <nn>` | `Follow-up: <AHA-ID or task>`.

## Template
```
# ADR-<nn>: <decision>
Status: Accepted — pending team review
Date: YYYY-MM-DD   Decided by: <developer>   Feature: <AHA-ID>

## Context
## Options considered (with trade-offs)
## Decision
## Consequences (positive, negative, follow-ups)
```

## Index
| ADR | Decision | Status | Feature |
|---|---|---|---|
| [01](01-kpi-summary-entity-in-benefitanalysis-cs.md) | KPI summary entity in CVP_BenefitAnalysis_CS, one row per analysis x KPI x level | Accepted — pending team review | AHA-TBD kpi-reconciliation-snapshot |
| [02](02-shared-kpi-summary-calculation.md) | Shared KPI summary calculation (`_Calculate` / `_Refresh`) in CVP_BenefitAnalysis_CS | Accepted — pending team review | AHA-TBD kpi-reconciliation-snapshot |

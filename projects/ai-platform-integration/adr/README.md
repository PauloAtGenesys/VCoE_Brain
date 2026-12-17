# Architecture Decision Records: AI Platform Integration

Project-level ADRs. Template and status rules: [../../../adr/README.md](../../../adr/README.md).

## Index
| ADR | Decision | Status | Feature |
|---|---|---|---|
| [01](01-open-calculators-api-without-authentication.md) | Calculators API v1 without authentication (BR4), with mitigations | Accepted — pending team review | AIPI-5 |
| [02](02-calculator-catalog-api-module-placement.md) | Thin REST API `Calculators` in `CVP_ExternalInterface` over a new read module `CVP_CalculatorCatalog_BL` (CVP Core REST); revised from a new app on the same day | Accepted — pending team review | AIPI-5 |
| [03](03-typed-json-contract-with-nulls.md) | Typed JSON, Send Default Values on, empty text sent as null via `OnResponse` | Accepted — pending team review | AIPI-5 |

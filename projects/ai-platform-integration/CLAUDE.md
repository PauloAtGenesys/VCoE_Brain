# Project: AI Platform Integration

Aha! project: AI Platform Integration. Product Owner: Desiree. Main developers: Paulo Resende.

## Context
Exposes CVP Value Framework content (calculators, capabilities, KPIs, transformation benchmarks) to the company's Claude skills through read-only APIs, so the skills stop keeping manual copies.

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| CVP Core REST | CVP_ExternalInterface | Core (API entry point) | REST API `Calculators` v1 (AIPI-5, open, no authentication by ADR-01) next to `ConnectedInsights` (API-key). The `ValueFramework` stub was deleted by AIPI-5 |
| CVP Core REST | CVP_CalculatorCatalog_BL | Core (read model, Service) | `GetCalculatorCatalog` (cached 5 min), read only, entity-only references to the Value Framework and Benchmark `_CS` modules. After every publish of this module, republish `CVP_ExternalInterface` (DEF-02) |
| Source data | CVP Core Value Framework, CVP Core Benchmark | Core | Read only (see [knowledge-base/02-apps/](../../knowledge-base/02-apps/)). Consumer guide: [docs/calculators-api-v1.md](docs/calculators-api-v1.md) |

## Project rules
None yet beyond the team CLAUDE.md. Regression index: [regression.md](regression.md).

## Environments and test data
- Dev: https://gcsi-dev.outsystemsenterprise.com
- Pre-prod / Prod: read only, only when the developer asks.

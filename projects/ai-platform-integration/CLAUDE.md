# Project: AI Platform Integration

Aha! project: AI Platform Integration. Product Owner: Desiree. Main developers: Paulo Resende.

## Context
Exposes CVP Value Framework content (calculators, capabilities, KPIs, transformation benchmarks) to the company's Claude skills through read-only APIs, so the skills stop keeping manual copies.

### Value Analysis API and MCP (next work, Draft)
Lets agents (through MCP) create, change and read AI Capabilities value analyses (value.genesys.com, ExerciseType=20) with the same numbers the UI produces. Spec (draft v0.2, not approved): [docs/value-analysis-api-spec-v0.2.md](docs/value-analysis-api-spec-v0.2.md). Tasks: [features/AHA-TBD-value-analysis-api/04-tasks.md](features/AHA-TBD-value-analysis-api/04-tasks.md). Cards (Draft, placeholder IDs until Aha! assigns them): `XXX-001` checks, `XXX-002` create and read, `XXX-003` change, `XXX-004` results and MCP, `XXX-005` authentication and creator (Okta dropped), `XXX-006` inputs of a calculator. The calculators catalogue slice is AIPI-5 (done).

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| CVP Core REST | CVP_ExternalInterface | Core (API entry point) | REST API `Calculators` v1 (AIPI-5, open, no authentication by ADR-01) next to `ConnectedInsights` (API-key). The `ValueFramework` stub was deleted by AIPI-5 |
| CVP Core REST | CVP_CalculatorCatalog_BL | Core (read model, Service) | `GetCalculatorCatalog` (cached 5 min), read only, entity-only references to the Value Framework and Benchmark `_CS` modules. After every publish of this module, republish `CVP_ExternalInterface` (DEF-02) |
| Source data | CVP Core Value Framework, CVP Core Benchmark | Core | Read only (see [knowledge-base/02-apps/](../../knowledge-base/02-apps/)). Consumer guide: [docs/calculators-api-v1.md](docs/calculators-api-v1.md) |

Planned for the Value Analysis API (to confirm in design): `CVP_ExternalInterface` (new REST API next to `Calculators` and `ConnectedInsights`), `CVP_CalculatorRunner_BL` (engine, `RecalculateAll`; Benefit Analysis numbers are the official ones), CVP Core Benefit Analysis (shared store with the UI), MCP layer (existing MCPServer app or new, to decide).

## Project rules
Regression index: [regression.md](regression.md). Value Analysis API rules (PO decisions, 2026-12-22):
- Every analysis keeps its model version for life. Inputs can change after creation and results recalculate.
- A user-set input is kept for the life of the analysis (`SessionId`). Defaults recompute only for untouched inputs and the response says so.
- No rate limits for now. Nothing goes to Prod before XXX-005 (authentication) and a review of this decision. The app will not be registered in Okta (PO, 2026-12-22). Privacy / Legal approval: not required (PO, 2026-12-22).
- Interim in Dev only (needs PO and developer OK): API key, as `ConnectedInsights` does.

## Environments and test data
- Dev: https://gcsi-dev.outsystemsenterprise.com
- Pre-prod / Prod: read only, only when the developer asks.

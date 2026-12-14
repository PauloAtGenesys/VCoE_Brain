# Project: CVP Competitive Intel

Aha! project: CVP Competitive Intel (card prefix: <TBD>). Product Owner: Desiree (surname <TBD>). Main developers: Paulo Resende.

## Context
Backoffice of the Competitive Intelligence (CI) team: authoring of the intel library (categories, statements, landmines,
proof resources) and the **Enhanced Wire** editorial workflow over closed Salesforce pipeline (import closed deals, request,
approve and retire wires). Existing code base; new features are built on top of it.
Environment knowledge: [knowledge-base/02-apps/cvp-app-competitive-intel.md](../../knowledge-base/02-apps/cvp-app-competitive-intel.md),
[knowledge-base/02-apps/cvp-core-competitive-intel.md](../../knowledge-base/02-apps/cvp-core-competitive-intel.md),
[knowledge-base/02-apps/cvp-core-enhanced-wire.md](../../knowledge-base/02-apps/cvp-core-enhanced-wire.md).

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| CVP App Competitive Intel | CVP_CompetitiveIntel | End-User (Reactive Web) | Screen `Backoffice` (9 navigator items). Block `ClosedPipeline` is the Closed Pipeline tab |
| CVP Core Competitive Intel | CVP_CompetitiveIntel_CS / _BL | Core (Service) | Library entities and logic |
| CVP Core Enhanced Wire | CVP_EnhancedWire_CS / _BL | Core (Service) | Wire entities and workflow |
| CVP Core Salesforce | CVP_Salesforce_CS / _BL | Core (Service) | Pipeline, Opportunity, Account mirror |

## Project rules
None yet beyond the team CLAUDE.md.

## Environments and test data
- Dev: https://gcsi-dev.outsystemsenterprise.com/CVP_CompetitiveIntel/Backoffice
- Pre-prod / Prod: read only, only when the developer asks.
- Test users and data: <TBD>

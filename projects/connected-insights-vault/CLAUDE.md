# Project: Connected Insights Vault

Aha! project: Connected Insights Vault (CIV). Product Owner: Desiree Koh. Main developers: Paulo Resende.

## Context
Customer stories and the Connected Insights vault content that sellers present, mostly as PowerPoint slides. First feature: CIV-35, a talk track field on the customer story (back office, Part 1). The request came from Di He on 2026-09-22 (Project Solstice).

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| Customer Advocacy | CVP_CustomerAdvocacy | End-user / back office | Backoffice > Customer Stories, `CustomerStoryDetail` popup (see [knowledge-base/02-apps/cvp-app-customer-advocacy.md](../../knowledge-base/02-apps/cvp-app-customer-advocacy.md)) |
| Customer Advocacy core | CVP_CustomerStory_CS | Core | `CustomerStory` entity and wrappers (see [knowledge-base/01-data-model/CVP_CustomerStory_CS.md](../../knowledge-base/01-data-model/CVP_CustomerStory_CS.md)) |

Layers and consumers to be confirmed by the design of CIV-35. `CustomerStory` is read by about 11 apps: check the touch list against the KB.

## Project rules
None yet beyond the team CLAUDE.md. Regression index: [regression.md](regression.md).

## Environments and test data
- Dev: https://gcsi-dev.outsystemsenterprise.com
- Pre-prod / Prod: read only, only when the developer asks.

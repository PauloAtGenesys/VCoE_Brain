# Project: IBD (Impact by Design)

Aha! project: <TBD>. Product Owner: <TBD>. Main developers: <TBD>.

## Context
IBD (Impact by Design) is an existing code base that is **still in development and not yet
released**. It supports a study workflow: survey takers answer surveys through a dedicated front
end, and the collected data feeds the final phase of the study analysis (to be built).
New features are built on top of the existing code. The developer is the main source of business
knowledge (no documentation available yet): ask and record answers in `docs/`.
Baseline of the existing model: [docs/00-baseline.md](docs/00-baseline.md) (Draft v0.2, 2026-12-09, pending the developer's review).

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| CVP App Value Discovery | `CVP_ValueDiscovery` | End-User (Reactive Web) | Analyst console: studies, survey takers, form inspection, backoffice |
| CVP Core Value Discovery | `CVP_ValueDiscovery_CS`, `CVP_ValueDiscovery_BL` | Core (Service) | All IBD data and logic |
| CVP IBD Survey Taker | `IBDSurveyTaker` | End-User (Reactive Web) | Front end for survey takers; will also host the final study-analysis phase |
| CVP Core Authentication | `CVPCoreAuthentication_BL`, `_CS` | Core | E-mail one-time code and session for survey takers (shared) |

## Project rules
None yet beyond the team CLAUDE.md.

## Decisions recorded
- 2026-12-09 (developer): the survey OTP is meant to be off for now. Submit must mark the survey taker as finished and make it visible to the study lead. The final analysis phase (a report plus screens to evaluate results) is not built and will be a later piece of work. Details: [docs/00-baseline.md](docs/00-baseline.md) section 8.

## Environments and test data
- Dev, Pre-prod, Prod: all exist. Not yet released: only the skeleton is being tested in Prod.
- Pre-prod / Prod: read only, and only when the developer explicitly asks.
- URLs: <TBD>
- Test users by role (no passwords) and test data: <TBD>

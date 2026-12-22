# Project: environment-foundation

Aha! project: none yet (internal IDs `ENV-nnn`, as FLR-001 does for flare-theme). Product Owner: Gio. Main developer: Paulo Resende.

## Context
Cross-cutting Foundation modules used by **every application of the OutSystems environment**, not owned by one product: security (identity and enforcement) and access rights (policy). Business-agnostic: no `CVP_` prefix, no business role or group literal in code.

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| Security (new, name to confirm in design) | Security_LIB | Foundation | Identity and enforcement: current user, type and level, role checks, guards |
| Access (new, name to confirm in design) | Access_LIB | Foundation | Policy by thresholds: permission key to minimum level and allowed types; granted keys of the current user, cached per session |

Seed: `CVP_AccessRights_LIB` (see `knowledge-base/02-apps/cvp-access-rights.md`). Decisions: `../flare-theme/adr/05-security-and-access-rights-two-layers.md` (ADR 05, decisions 1 to 10) and `../flare-theme/docs/security-and-access-rights-draft.md` (v0.3).

## Project rules
- The Flare theme references neither module; it only receives permission keys as data.
- Out of scope here: the back-office navigation module and the Flare `Menu` block (separate features); migrating the 9 consuming applications (planned, not done here).

## Environments and test data
Dev: https://gcsi-dev.outsystemsenterprise.com. Test users by type and level (to define in the test plan; no passwords in the repository).

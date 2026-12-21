# ADR-03: Server-side `Registered` check in `CustomerStory_CreateOrUpdate`
Status: Accepted — pending team review (proposed by os-architect; the developer confirms or rejects it when approving the design)
Date: 2026-12-15   Decided by: Paulo Resende (developer), on approval of the design   Feature: CIV-35

## Context
`CVP_CustomerStory_CS.CustomerStory_CreateOrUpdate` has no server-side authorisation (KB `cvp-app-customer-advocacy.md` §7). Under os-standards §6, a missing check on a write action is a BLOCKER, and team rules say a BLOCKER cannot be accepted in review. The PO decided not to create an editor role, so any signed-in user may edit stories (Q4, Q8). CIV-35 changes this wrapper (talk track validation), so `os-reviewer` will review it. Callers (`oml studio uses`, 2026-12-15): only `CVP_CustomerAdvocacy.CustomerStoryDetail` (screens with role `Registered`), plus the producer's own `CustomerStory_ToggleActive`, which no module calls. No timer or anonymous path calls the wrapper.

## Options considered (with trade-offs)
| Option | Pros | Cons |
|---|---|---|
| A. **Add `CheckRegisteredRole(GetUserId())` at the start of the wrapper; raise the built-in Not Registered exception when false** (recommended) | Enforces on the server exactly the level the spec chose; one node; no behaviour change for today's callers; removes the §6 finding for this wrapper | Not a real editor role (still out of scope); a future timer caller would need a user context |
| B. Leave it as is (known gap, accepted by the PO) | No extra change | The reviewer is likely to raise it as a BLOCKER on a changed element, which cannot be accepted |
| C. Create the editor role now | Closes the gap properly | Out of scope by the PO's decision (Q4, Q8) |

## Decision
Option A, if the developer confirms it. It does not change requirements: R1-AC9 already says users who are not signed in see nothing.

## Consequences (positive, negative, follow-ups)
- Positive: the server enforces the accepted security level; the review has a clean answer to §6 for the changed wrapper.
- Negative: the other story child wrappers (callouts, quotes, ...) still have no check, so the module stays inconsistent until the roles card.
- Follow-up: the editor role and the checks in all wrappers (KB open question 1), as a separate card.

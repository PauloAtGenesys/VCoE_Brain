# AHA-TBD — Closed Pipeline: filter by opportunity type

| Field | Value |
|---|---|
| Project | CVP Competitive Intel |
| Aha! card | none (skipped by the developer on 2026-12-11: small change) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree (CI) |
| Status | **Published in Dev 2026-12-14 (S1.3, CVP_CompetitiveIntel v418).** Look matches the other filters and a click outside closes the panel. QA: T0-T18 PASS (T-OVERLAP accepted). Review 3: APPROVED WITH COMMENTS. **Next: closing tasks (KB, DoD, conventions), manual test script, optional aha-card** |
| Path | Lite (small UI change; approvals, review and tests still apply) |

## Touch list (from 02-design.md v0.3)
| Module | Elements | Change |
|---|---|---|
| CVP_CompetitiveIntel | New structure `OpportunityTypeOption`; new server action `GetOpportunityTypeFilterItems` | Options of the filter (private, no consumer) |
| CVP_CompetitiveIntel | Block `ClosedPipeline` | New multi-select dropdown filter (native widgets) "Opportunity Type": local, options source, where line in `GetClosedPipeline`, reset in `OnClearFilters`, new container in `FiltersParameters` |

Not touched: Core modules, entities, other blocks, screens, roles.

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-11 | 01-spec.md | 1.0 | Paulo Resende (developer) + Desiree (PO, approval relayed by the developer) | conversation |
| 2026-12-11 | 02-design.md | 0.1 | Paulo Resende (developer) | conversation |
| 2026-12-11 | 02-design.md | 0.2 (native checkbox list instead of DropdownTags) | Paulo Resende (developer) | conversation |
| 2026-12-11 | 02-design.md | 0.3 (dropdown-style panel instead of the always-visible list) | Paulo Resende (developer) | conversation |
| 2026-12-14 | 02-design.md | 0.4 (look as the other filters; close on outside click) | Paulo Resende (developer) | conversation |

## Overlap check
2026-12-11 — no feature `In development` in the team repo. Published `CVP_CompetitiveIntel` is v416 (Giuliano, 2026-09-23): nothing newer. No module open in Studio.

## Prod / Pre-prod reads
none

## Definition of Done
Filled in below (section Definition of Done).

## Where we stopped (2026-12-14)
All slices published and closed (S1.2 v417, S1.3 v418). Left only: commit and pull request (when the developer asks; project/KB work needs no review by Paulo, but `.claude/skills/os-standards/team-conventions.md` is governed: put it in a separate pull request to Paulo), and the untested items of `08-manual-test-script.md`.

## Definition of Done (2026-12-14)
- [x] Spec 1.0 approved by the developer and the PO (Desiree, relayed)
- [x] Design approved by the developer (v0.4), with the touch list
- [x] ADR in `adr/` (ADR-01, Accepted — pending team review)
- [x] Every task in `04-tasks.md` done
- [x] TrueChange: 0 errors; the 31 warnings are the same as v416 (`06-implementation.md`)
- [x] Follows `os-standards`; no inline styles; deviations: none new (older filters' labels noted as inconsistency)
- [x] Advanced SQL: none
- [x] `os-reviewer` APPROVED WITH COMMENTS (Review 3); no open BLOCKER; MINOR/INFO comments listed in `aha-card.md` (the developer decides if accepted: **to confirm**)
- [x] Every acceptance criterion has a passing test with evidence (`05-test-plan.md`)
- [x] Regression re-run and index created (`projects/cvp-competitive-intel/regression.md`)
- [x] Before/after evidence in `evidence/private/visual/`
- [x] Manual test script handed over (`08-manual-test-script.md`)
- [x] Applied with `oml apply`, reviewed, installed after APPROVED, merged and published by the developer (v417, v418)
- [x] `aha-card.md` written, ready for deploy
- [x] Follow-ups and risks recorded
- [ ] Feature folder committed and its pull request merged (not done: no commit without the developer's request)
- [ ] Untested items of the manual script run by the developer

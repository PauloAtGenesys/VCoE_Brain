# AHA-TBD — Implementation log

| Slice | Version live in Dev | What | Checks |
|---|---|---|---|
| S1 / S1.1 | not published | checkbox list version | superseded by the dropdown design; Review 1 CHANGES REQUESTED (accessible name) |
| S1.2 | CVP_CompetitiveIntel v417 (2026-12-11) | dropdown-style panel from native widgets, structure `OpportunityTypeOption`, server action `GetOpportunityTypeFilterItems`, key filter | `oml apply` saved, 0 new errors/warnings; Review 2 APPROVED WITH COMMENTS; QA 10/11 (T-OVERLAP, plus look not matching other filters, found by the developer) |
| S1.3 | CVP_CompetitiveIntel v418 (2026-12-14) | CSS copied from `WinLossDropdown`, backdrop button + `CloseOpportunityType` | `oml apply` saved, 0 new errors/warnings, `oml check --diff` 0 introduced; Review 3 APPROVED WITH COMMENTS; QA T0-T18 PASS |

Backups of the working copy: `evidence/private/working/*.bak`. Specs: `spec/s1.json` (S1.2), `spec/s2.json` (S1.3, a delta on v417).
Decision record: `adr/01-native-multiselect-and-click-away-backdrop.md`.
Studio MCP server: not used. TrueChange: validate 0 errors, 31 warnings (the same 31 as v416, none new).

## Knowledge base changes (same feature, per CLAUDE.md)
- `knowledge-base/02-apps/cvp-app-competitive-intel.md`: Closed Pipeline row, business rule, observed conventions.
- `knowledge-base/01-data-model/CVP_CompetitiveIntel.md`: structure `OpportunityTypeOption` and server action `GetOpportunityTypeFilterItems`.
- `.claude/skills/os-standards/team-conventions.md`: TC-UI-04, TC-CSS-02, one inconsistency (needs Paulo's PR review).

## Lessons
- A new control must be compared with its neighbours' computed styles before the preview, not after the publish (memory: ui-consistency-with-existing).

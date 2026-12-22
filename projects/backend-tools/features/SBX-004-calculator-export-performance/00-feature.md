# SBX-004 — CalculatorExport: performance in Prod

| Field | Value |
|---|---|
| Project | backend-tools |
| Aha! card | none (SBX id, as SBX-001 to SBX-003) |
| Developer (owner) | Paulo Resende |
| Product Owner | none |
| Status | Card review (spec Draft 0.1, not approved) |
| Path | Lite |

Branch `sbx-004-calculator-export-performance`, stacked on SBX-003 (CalculatorExport v28 is the baseline).

## Touch list (from 02-design.md)
Not designed yet. Expected (inferred, from the spec): module `CalculatorExport`, the Advanced SQL `GetCalculatorUsageList` (table) and `GetCalculatorData.SQL1` (Excel). No UI, entity, role or other-module change expected.

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| none yet | 01-spec.md | 0.1 (Draft) | pending: Paulo Resende (no PO) | conversation |

## Overlap check
2026-12-15: no feature `In development` other than this one touches CalculatorExport. SBX-001, SBX-002 and SBX-003 (Done in Dev, in Prod as Backend Tools 1.48) changed the same two SQLs: this feature builds on them.

## Prod / Pre-prod reads
2026-12-15: none made by Claude. Facts about Prod (90 s, one DataBaseException) were reported by the developer. Any further read (for example a timing of the screen data action) only when the developer asks, and is recorded here.

## Definition of Done
To be filled in at the end (copy of docs/definition-of-done.md).

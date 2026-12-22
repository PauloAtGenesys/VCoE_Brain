# XXX-006 — Value Analysis API: inputs of a calculator

| Field | Value |
|---|---|
| Project | AI Platform Integration |
| Aha! card | XXX-006 (placeholder; to be created in Aha!, then rename this folder) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree Koh |
| Status | **Card review** (Draft, 2026-12-22). Card: [card.md](card.md). Not started |
| Path | Lite (proposed: one read endpoint, same pattern as AIPI-5) |

## Touch list (expected, from the card; the design confirms it)
| Module | Elements | Change |
|---|---|---|
| CVP_ExternalInterface (CVP Core REST) | `Calculators` REST API: new method for the inputs of one calculator | Additive; republish after the BL (DEF-02) |
| CVP_CalculatorCatalog_BL | New read action and structures for calculator inputs | New action, read only |
| CVP Core Value Framework, CVP Core Benchmark (`_CS`) | Calculator measures, defaults, ranges, benchmark source | Read only (entity references) |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| (none yet) | | | | |

## Overlap check
2026-12-22: card stage only. Re-check against features In development before the design. The Value Analysis API cards (XXX-002 to XXX-005) change the same module (`CVP_ExternalInterface`): do them in sequence. XXX-006 changes the `Calculators` API and `CVP_CalculatorCatalog_BL`: republish `CVP_ExternalInterface` after every publish of the BL (DEF-02).

## Prod / Pre-prod reads
None.

## Definition of Done
To fill in at the end, from docs/definition-of-done.md.

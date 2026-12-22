# XXX-003 — Value Analysis API: change an analysis

| Field | Value |
|---|---|
| Project | AI Platform Integration |
| Aha! card | XXX-003 (placeholder; to be created in Aha!, then rename this folder) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree Koh |
| Status | **Card review** (Draft, 2026-12-22). Card: [card.md](card.md). Not started |
| Path | Full (proposed: recalculation on the stored model version) |

## Touch list (expected, from the card; the design confirms it)
| Module | Elements | Change |
|---|---|---|
| CVP_ExternalInterface (CVP Core REST) | `Analyses` v1: `PATCH /v1/analyses/{id}` | Additive |
| CVP Core Benefit Analysis, CVP_CalculatorRunner_BL | Change inputs and calculators, `RecalculateAll` on the analysis's own model version | Expected, depends on XXX-001-R2 and R4 |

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

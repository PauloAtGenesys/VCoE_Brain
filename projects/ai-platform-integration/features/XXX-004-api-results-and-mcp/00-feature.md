# XXX-004 — Value Analysis API: results, summary and MCP tools

| Field | Value |
|---|---|
| Project | AI Platform Integration |
| Aha! card | XXX-004 (placeholder; to be created in Aha!, then rename this folder) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree Koh |
| Status | **Card review** (Draft, 2026-12-22). Card: [card.md](card.md). Not started |
| Path | Full (proposed: three deliveries A results, B MCP tools, C parity tests) |

## Touch list (expected, from the card; the design confirms it)
| Module | Elements | Change |
|---|---|---|
| CVP_ExternalInterface (CVP Core REST) | `Analyses` v1: `GET /v1/analyses/{id}/results`, totals, warnings | Additive |
| MCP layer (existing MCPServer app or a new one, to decide) | Tools `create_analysis`, `update_inputs`, `get_results`, `get_summary` | Expected |
| Tests (new `_Tests` module or scripts, to decide) | Parity tests API vs Benefit Analysis UI | New |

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

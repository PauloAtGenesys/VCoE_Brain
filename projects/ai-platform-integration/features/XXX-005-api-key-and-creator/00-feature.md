# XXX-005 — Value Analysis API: API key and creator

| Field | Value |
|---|---|
| Project | AI Platform Integration |
| Aha! card | XXX-005 (placeholder; to be created in Aha!, then rename this folder) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree Koh |
| Status | **Card review** (Draft, 2026-12-22). Card: [card.md](card.md). Not started |
| Path | Full (proposed: security and cross-app identity) |

## Touch list (expected, from the card; the design confirms it)
| Module | Elements | Change |
|---|---|---|
| CVP_ExternalInterface (CVP Core REST) | API key check on `Analyses` v1 (as `ConnectedInsights`), creator on create | Expected |
| MCP layer (MCPServer app) | Forward the signed-in person's identity from the token to the tool call | Expected, depends on Q1 and Q2 of the card |
| CVP Core Benefit Analysis | Creator attribute on the analysis | Expected, additive |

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

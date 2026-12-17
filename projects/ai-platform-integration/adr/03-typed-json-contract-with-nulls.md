# ADR-03: Typed JSON contract, Send Default Values on, empty text sent as null
Status: Accepted — pending team review
Date: 2026-12-15   Decided by: Paulo Resende (developer), proposed by os-architect   Feature: AIPI-5

## Context
The spec (approved v0.1) requires a typed JSON object (A12), empty lists always present as `[]` (R1-AC2, R2-AC4, R2-AC7), `0` returned as stored (R2-AC5) and **missing text as `null`** (R1-AC4). The existing ConnectedInsights API returns Text built with `JSONSerialize` and uses **Send Default Values = DontSend** (verified in the model). With DontSend, OutSystems omits every attribute equal to its default: `[]`, `0`, `false` and `""` would all disappear. With Send Default Values on, empty text is sent as `""`; OutSystems cannot serialise a Text attribute as `null`.

## Options considered (with trade-offs)
| Option | Pros | Cons |
|---|---|---|
| A. Typed structures, Send Default Values = Yes, and an `OnResponse` callback that replaces `":""` with `":null` in the response body (recommended) | Meets the spec as approved; Swagger shows the real schema; one small, testable rewrite | Depends on the exposed `Response.ResponseText` and the compact serialiser output (verify in S1) |
| B. Typed structures, Send Default Values = Yes, empty text as `""` | Simplest; no callback | Changes R1-AC4: needs spec v0.2 and PO approval |
| C. Build the JSON in Advanced SQL (`FOR JSON`, `INCLUDE_NULL_VALUES`) and return Text | Native nulls; one DB round trip | Text output (Swagger shows a string, possible double encoding, A12), SQL to maintain, the ConnectedInsights anti-pattern |

## Decision
Option A, applied to the `Calculators` REST API of `CVP_ExternalInterface` only (Send Default Values and `OnResponse` are per-API; `ConnectedInsights` and `ValueFramework` keep DontSend and Text). The structures are the public `*STRUCT` structures of `CVP_CalculatorCatalog_BL` (ADR-02). It is safe because a JSON string cannot contain an unescaped quote: the only place where an unescaped `":""` appears is a key followed by an empty string value. **`OnResponse` cannot see the HTTP status** (design v0.4: it receives only `ResponseText`), so every body is rewritten. That is harmless for errors: the 500 body `{"Errors":[...],"StatusCode":500}` contains no `":""`. QA verifies in S1 whether `OnResponse` runs on error responses at all, and that error bodies are unchanged.
**Fallback:** if S1 shows that `OnResponse` cannot read or replace the body, drop the callback and take option B. That needs spec v0.2 (R1-AC4: empty string) approved by the PO before S1 is closed.

## Consequences (positive, negative, follow-ups)
- Positive: the contract is exactly the approved example; consumers parse once.
- Negative: a small post-processing step that reviewers must know about. Every empty text becomes `null`, including `tag` and `status` (consistent with A10 and R1-AC4).
- Follow-ups: QA tests nulls on description, status, capability name, KPI name and tag, and that `0`, `false` and `[]` survive. Any future `v2` structures follow the same rule.

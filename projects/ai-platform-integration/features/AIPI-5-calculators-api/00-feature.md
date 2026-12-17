# AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks

| Field | Value |
|---|---|
| Project | AI Platform Integration |
| Aha! card | AIPI-5 (https://genesysvcoe.aha.io/features/AIPI-5) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree |
| Status | **Done (Dev) with risks** (2026-12-17): S1 to S4 accepted by Paulo, BL v5 and CVP_ExternalInterface republished in Dev, QA S4 READY WITH RISKS; see the Definition of Done below for what is unmet or waived. Not deployed (LifeTime by a person) |
| Path | Full |

## Card readiness (2026-12-15)
Verdict: READY FOR DEV. The PO (Desiree) confirmed every assumption on the card (BR1, BR4, BR8 and the rest) and Paulo accepted that the endpoint has no authentication (BR4, Q2). Q12 answered (AIPI-5, AI Platform Integration). Q9 skipped, default in BR8 confirmed. Open, non-blocking: Q4, Q5, Q6, Q7, Q8, Q13 (default assumptions apply; Q6 and Q13 are checked in Dev by the developer).

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| CVP_CalculatorCatalog_BL (new, CVP Core REST) | Read logic: `GetCalculatorCatalog` action, structures, `CatalogUnavailable` (BL-internal, not referenced by the API; Public/Description optional, design v0.4), site property `CalculatorCatalog_MaxRecords`, entity-only references to 7 Core modules (plus `CVP_VF_Channel_CS` and `CVP_VF_Journey_CS`, FK types of `Calculator`, S1) | New, S1-S4 |
| CVP_ExternalInterface (existing, CVP Core REST) | New REST API `Calculators` (method `CalculatorsGetList`, `OnResponse`, CORS `Restrict`, description via `edits.set`), **local user exception `CalculatorCatalogUnavailable`** (design v0.4), kill switch `Calculators_IsEnabled`, reference to the new BL (action + structures) | Additive only, S1 only, plus the **deletion of the `ValueFramework` stub API** (method `BusinessValueCalculatorsGetActiveList`, its `OnAuthentication`) in S1 (design v0.3, R12, approved by Paulo 2026-12-17). ConnectedInsights unchanged |
| Project docs | `docs/calculators-api-v1.md`, project `CLAUDE.md` modules table | S1, S4 |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-15 | 01-spec.md | 0.1 | Paulo Resende (developer) + Desiree (PO, as reported by the developer) — with the defaults for Q14–Q17 | conversation |
| 2026-12-16 | 02-design.md | 0.2 | Paulo Resende (developer), hybrid: `Calculators` API in CVP_ExternalInterface over new CVP_CalculatorCatalog_BL; ADR-01/02/03 `Accepted — pending team review` | conversation |
| 2026-12-17 | 01-spec.md | 0.2 | Paulo Resende (developer) + Desiree (PO, as reported by the developer), incl. CH4 (Q16 for transformations) and Q13 scale only in docs/calculators-api-v1.md | conversation |
| 2026-12-17 | 02-design.md | 0.3 | Paulo Resende (developer), incl. deletion of the ValueFramework stub in S1 (R12) | conversation |
| 2026-12-17 | 01-spec.md | 0.3 | Paulo Resende (developer) + Desiree (PO, as reported by the developer), incl. CH10–CH15, CH13/CH14 confirmed by the developer | conversation |
| 2026-12-17 | 02-design.md | 0.4 | Paulo Resende (developer): local exception `CalculatorCatalogUnavailable` in CVP_ExternalInterface (the BL exception is not referenced; M5 optional), CORS "Deny" = oml `Restrict`, `OnResponse` rewrites every body (no status available; QA checks error responses), API description via `edits.set` | conversation |
| 2026-12-17 | 02-design.md | 0.5 | Paulo Resende (developer): wording change after DEF-01 (CORS `Restrict` in the model, Allow-Origin `*` at runtime; CORS not a mitigation; risk accepted with BR4) | conversation |
| 2026-12-17 | 01-spec.md | 0.5 | Paulo Resende (developer) incl. v0.4 CORS note and CH17 ordering by the number after the text; Desiree (PO) to be informed, not yet recorded | conversation |

## Overlap check
2026-12-16: no feature is `In development`. Live work on `CVP_ExternalInterface`: giuliano.da_silva published v121 and v122 on 2026-12-15 (new `ValueFramework` API with an empty method `BusinessValueCalculatorsGetActiveList`, Text output) and `CVP_REST_BL` v11. Same need as AIPI-5 (R9). **R9 closed 2026-12-17:** Paulo spoke to Giuliano; he could not start the implementation. Decision (Paulo): the `ValueFramework` stub may be deleted and AIPI-5 builds the endpoint its own way (`Calculators` API, open, BR4 unchanged). 2026-12-17 check: `CVP_ExternalInterface` still v122, no tabs open in Studio.

## Accepted defects
| Date | Defect | Decision | Who | Why |
|---|---|---|---|---|
| 2026-12-17 | DEF-01 (MAJOR, S1): `Access-Control-Allow-Origin: *` at runtime although the model sets CORS `Restrict` (same as ConnectedInsights with Allow) | Accepted, not fixed. CORS removed from the mitigations (design v0.5, ADR-01) | Paulo Resende (developer), in conversation | Data public by BR4; no credentials or cookies; browser reads expose nothing a direct call does not |

## Prod / Pre-prod reads
none

## Definition of Done (docs/definition-of-done.md), 2026-12-17
Result: **not every item is fully met, so the feature is "Done (Dev) with risks"**. Legend: [x] met, [~] met with a recorded waiver or risk, [ ] not met.

### Spec and design
- [~] `01-spec.md` approved by the developer and the PO; the approved version is the one implemented. Spec v0.5 (the implemented one) is approved by Paulo; **the PO (Desiree) approval of v0.5 is not recorded** (earlier versions: approved with Desiree "as reported by the developer"). Open for the PO: BR5 question (90 of 179 active benchmark rows are not returned, 05-open-questions #34) and the A15 tag rule (#35).
- [x] `02-design.md` approved by the developer with the touch list (v0.7, 2026-12-17).
- [~] Every architecture decision has an ADR in `adr/` (ADR-01, 02, 03), all `Accepted - pending team review` (follow-up F7).

### Implementation
- [x] Every slice task in `04-tasks.md` is done (S1 to S4; 3.P2 and 3.Q covered by 4.P2 and 4.Q, F35). Close-out tasks 5.1 to 5.4 and 5.6 done in this step; 5.5 (deployment prep) only when Paulo asks.
- [x] TrueChange: 0 errors. Warnings: `PublicServerAction` on `GetCalculatorCatalog` (justified, public on purpose); `deep-nesting` low (5 levels, limit 4) accepted by Paulo (F36). See `06-implementation.md`.
- [~] Follows `os-standards` and the team conventions; deviations justified: **no authentication on the endpoint** (BR4, ADR-01, a documented exception to section 6), DEF-01 CORS, nested For Each + If instead of `ListFilter`, log time in seconds (F3). Governed follow-ups F2, F3, F5 are not done yet.
- [x] Advanced SQL: none used (aggregates only), so no SQL Sandbox step. (QA used the SQL Sandbox read only for the oracle.)

### Quality
- [~] `os-reviewer`: Reviews 1 to 6 **APPROVED WITH COMMENTS**, no open BLOCKER or MAJOR; accepted findings recorded (F36 `deep-nesting`, F4 FK-type references, F35 task status; Paulo, 2026-12-17).
- [~] `os-qa-tester`: S1 to S4 run in Dev with evidence. Every acceptance criterion has a passing test **except** R2-AC5 and BR8 zero (no 0 in the data), BR9 / Q15 order (max one row per pair), the A14 empty decimal, and the manual script **M-S3-ORDER** (R15, ListSort natural tag order, **unproven at runtime**). **Waived by Paulo 2026-12-17** (fixtures F1, F3, F4, F5 and M-S3-ORDER NOT VERIFIABLE). Risk: low for zero, null and values (they pass through unchanged), medium for the tag order with two or more transformations whose numbers differ in digit count.
- [~] Regression: S1 to S3 and the ConnectedInsights smoke (R10) re-run in S4, PASS except known or obsolete lines; scenarios indexed in `regression.md`.
- [x] Evidence in `evidence/` and `qa/` (personal data only in `evidence/private/`, git-ignored). No visual (API only).
- [~] Manual test script handed to the developer (M-S3-ORDER and F4, `05-test-plan.md` 4b); not run (waived).
- Accepted defects: **DEF-01** (CORS `*` at runtime, MAJOR, accepted), **DEF-03** (cached p95 346 to 394 ms against a 300 ms proposal, MINOR, accepted, no model change); DEF-02 (republish rule) closed, now a standing publish rule.

### Delivery
- [x] Change made with `oml apply` (staged), reviewed by `os-reviewer`, installed after APPROVED; merged and published in Dev by the developer (BL v5, CVP_ExternalInterface republished).
- [x] `aha-card.md` written. Marked "ready for deploy" **with risks** (see the file).
- [x] Follow-ups and risks recorded (`04-tasks.md` F1 to F7, `02-design.md` section 13, `aha-card.md`).
- [ ] Feature folder committed and its pull request merged (not done: no commit without the developer's request). Governed changes (F2, F3, F5) need separate pull requests.

Not met or open, in short: PO approval of spec v0.5; BR5 and A15 questions to the PO; R15 tag order and fixtures waived; ADR-01/02/03 pending team review; DEF-01 and DEF-03 accepted; commit and pull request; governed follow-ups F2, F3, F5; no deployment (the whole CVP Core REST app must go together, and `CVP_ExternalInterface` must be republished or deployed with the BL, DEF-02).

---

## Card (Draft, to paste into Aha!)

```
FEATURE: AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks
PROJECT: AI Platform Integration
STATUS: Ready for dev

1. CONTEXT
The company's Claude skills have no single, governed way to get the catalogue of Value Framework calculators together with the capabilities and KPIs they cover and the benchmark impact levels (Conservative / Likely / Optimistic) they use. Today this data can only be read inside OutSystems (Backoffice, Benchmarks app) or copied by hand.

2. GOAL & BUSINESS VALUE
One read-only API call returns every calculator with its description, capabilities, KPIs and, for each of its transformations, the benchmarks.
Success measure: [Confirmed by PO, 2026-12-15] the Claude skills read the calculator list and benchmarks from this API and no longer keep a manual copy.

3. USERS & ROLES
- API consumer (system): the company's Claude skills. Read-only. No end-user screens.
- No authentication (data is not confidential — decision on Q2).

4. SCOPE
In scope:
- List all calculators with id, name, description, status, capabilities and KPIs.
- For each calculator, its transformations with all active benchmarks (Conservative / Likely / Optimistic).
Out of scope:
- [Confirmed by PO, 2026-12-15] Creating or editing calculators, links or benchmarks through the API.
- [Confirmed by PO, 2026-12-15] Calculation formulas, steps, measures (inputs) and results.
- [Confirmed by PO, 2026-12-15] Measure benchmarks, cost-per-agent and salary benchmarks.
- [Confirmed by PO, 2026-12-15] Confidence level (not stored on benchmarks) and fallback to Transformation.DefaultValue.
- [Confirmed by PO, 2026-12-15] Filters and paging in v1.

5. REQUIREMENTS
AIPI-5-R1 — Get the list of calculators with capabilities and KPIs
  As an API consumer, I want the list of calculators with description, capabilities and KPIs, so that I can show or reuse the catalogue without maintaining my own copy.
  Acceptance criteria:
  - Given calculators exist, when I call the API, then I get 200 and one item per calculator (BR1) with id, name, description, status, isActive, a list of capabilities (id, name) and a list of KPIs (id, name), ordered by BR3.
  - Given a calculator has no active capability or no active KPI (BR7), when I call the API, then that list is empty ([]), not missing.
  - Given a capability, KPI or its link to the calculator is inactive (BR7), when I call the API, then it is not returned.
  - Given a calculator or KPI has no description/name, when I call the API, then that field is null [Confirmed by PO, 2026-12-15].
  - Given no calculator exists, when I call the API, then I get 200 and an empty list.

AIPI-5-R2 — Include transformation benchmarks
  As an API consumer, I want each calculator to list its transformations with their benchmarks, so that I know the impact levels the calculator uses in each scenario.
  Acceptance criteria:
  - Given a calculator has active transformations (BR7), when I call the API, then each transformation shows id, tag, name, description, number format and a list of benchmarks, ordered by BR3.
  - Given a transformation has active benchmark rows for that calculator (BR5), when I call the API, then every active row is returned, each with its Conservative, Likely and Optimistic values as stored (BR6) (BR9).
  - Given a benchmark is inactive (BR5), when I call the API, then it is not returned.
  - Given a transformation has no active benchmark row, when I call the API, then it is listed with an empty benchmarks list ([]) [Confirmed by PO, 2026-12-15].
  - Given a benchmark value is 0, when I call the API, then 0 is returned as stored [Confirmed by PO, 2026-12-15].
  - Given a transformation or its link to the calculator is inactive (BR7), when I call the API, then it is not returned.
  - Given a calculator has no active transformation, when I call the API, then its transformation list is empty ([]).

6. BUSINESS RULES
BR1 — All calculators are returned, whatever their status or Is_Active; status and isActive are in the payload so the consumer can filter (Q3).
BR2 — "KPI" = PerformanceMetric linked through CalculatorPerformanceMetric. Fields returned: id, name [Confirmed by PO, 2026-12-15].
BR3 — Ordering: calculators by Order then Name; capabilities and KPIs by Name; transformations by Tag [Confirmed by PO, 2026-12-15].
BR4 — Access: open, read-only endpoint, no authentication (Q2) [Confirmed by PO and accepted by Paulo, 2026-12-15].
BR5 — Only active benchmarks are used (TransformationBenchmark.Is_Active = True). A benchmark belongs to a calculator x transformation pair.
BR6 — Benchmark values are returned as stored (decimal), with the transformation's number format and precision; percentage scale to be documented (Q13).
BR7 — Only active records and active links are returned: Capability, PerformanceMetric, Transformation and their links to the calculator with Is_Active = True (Q10: yes).
BR8 — Missing benchmark: no active row means an empty benchmarks list; a stored 0 is returned as 0 [Confirmed by PO, 2026-12-15].
BR9 — If a calculator x transformation pair has several active benchmark rows, all are returned (Q11).

7. DATA & INTEGRATIONS
Source (read only): CVP Core Value Framework — Calculator (CVP_VF_Calculator_CS), Capability (CVP_VF_Capability_CS), PerformanceMetric (CVP_VF_BusinessPerformance_CS), Transformation (CVP_VF_Transformation_CS), links CapabilityCalculator, CalculatorPerformanceMetric, CalculatorTransformation (CVP_VF_Relationships_CS); CVP Core Benchmark — TransformationBenchmark (CVP_Benchmark_CS); number formats from CVP_System_CS.
Not returned: audit fields.
Volume: <number of calculators and transformations — Q6>.
Consumer: company Claude skills.

8. UI / UX
N/A — API only. The example response JSON (section 11) is the contract.

9. NON-FUNCTIONAL
- Performance: response in <= <X> s for <N> calculators (Q6).
- Security: read-only; HTTPS only; no internal error details in responses; versioned endpoint (v1).
- Data classification: not confidential (Q2). Personal data: none [Confirmed by PO, 2026-12-15].

10. OPEN QUESTIONS
Q1 — Consumer: company Claude skills — Answered
Q2 — Authentication: none, data not confidential — Answered (accepted by Paulo, 2026-12-15)
Q3 — All calculators, status in payload — Answered
Q4 — KPI fields beyond id and name? — Owner: PO — Open (non-blocking)
Q5 — Filters and sort order? — Owner: PO — Open (non-blocking)
Q6 — Number of calculators and transformations; response-time target? — Owner: PO + developer — Open (non-blocking)
Q7 — Capability description, area or link text? — Owner: PO — Open (non-blocking)
Q8 — Measure benchmarks too? — Owner: PO — Open (non-blocking)
Q9 — Skipped; default in BR8 confirmed by PO, 2026-12-15
Q10 — Inactive children left out — Answered
Q11 — Show all active rows — Answered
Q12 — Aha! ID and project: AIPI-5, AI Platform Integration — Answered
Q13 — Are percentages stored as 0.15 or 15? — Owner: developer — Open (non-blocking)

11. ATTACHMENTS / LINKS
- Example response JSON, to be agreed with the consumer. Draft shape [Confirmed by PO, 2026-12-15]:
  { "calculators": [ { "id": 12, "name": "...", "description": "...", "status": "Production", "isActive": true,
      "capabilities": [ { "id": 3, "name": "..." } ],
      "kpis": [ { "id": 7, "name": "..." } ],
      "transformations": [ { "id": 41, "tag": "A", "name": "...", "description": "...",
          "numberFormat": "Percentage",
          "benchmarks": [ { "conservative": 0.05, "likely": 0.10, "optimistic": 0.15 } ] } ] } ] }
```

# AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks

| Field | Value |
|---|---|
| Project | AI Platform Integration |
| Aha! card | AIPI-5 (link to add) |
| Developer (owner) | Paulo Resende |
| Product Owner | <name — to confirm> |
| Status | Card review (Draft, not Ready for dev) |
| Path | Full |

## Card readiness (2026-12-15)
Verdict: NOT READY. Pending: PO confirmation of every `[ASSUMPTION — confirm]` (BR1, BR4, BR8 mainly), Paulo's OK that the endpoint has no authentication, PO name, Aha! link. Answered by the developer: Q1, Q2, Q3, Q10, Q11, Q12; Q9 skipped (default in BR8).

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| (design not started) | | |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|

## Overlap check
Not done yet (no design).

## Prod / Pre-prod reads
none

## Definition of Done
Filled in at the end (docs/definition-of-done.md).

---

## Card (Draft, to paste into Aha!)

```
FEATURE: AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks
PROJECT: AI Platform Integration
STATUS: Draft

1. CONTEXT
The company's Claude skills have no single, governed way to get the catalogue of Value Framework calculators together with the capabilities and KPIs they cover and the benchmark impact levels (Conservative / Likely / Optimistic) they use. Today this data can only be read inside OutSystems (Backoffice, Benchmarks app) or copied by hand.

2. GOAL & BUSINESS VALUE
One read-only API call returns every calculator with its description, capabilities, KPIs and, for each of its transformations, the benchmarks.
Success measure: [ASSUMPTION — confirm] the Claude skills read the calculator list and benchmarks from this API and no longer keep a manual copy.

3. USERS & ROLES
- API consumer (system): the company's Claude skills. Read-only. No end-user screens.
- No authentication (data is not confidential — decision on Q2).

4. SCOPE
In scope:
- List all calculators with id, name, description, status, capabilities and KPIs.
- For each calculator, its transformations with all active benchmarks (Conservative / Likely / Optimistic).
Out of scope:
- [ASSUMPTION — confirm] Creating or editing calculators, links or benchmarks through the API.
- [ASSUMPTION — confirm] Calculation formulas, steps, measures (inputs) and results.
- [ASSUMPTION — confirm, Q8] Measure benchmarks, cost-per-agent and salary benchmarks.
- [ASSUMPTION — confirm] Confidence level (not stored on benchmarks) and fallback to Transformation.DefaultValue.
- [ASSUMPTION — confirm, Q5] Filters and paging in v1.

5. REQUIREMENTS
AIPI-5-R1 — Get the list of calculators with capabilities and KPIs
  As an API consumer, I want the list of calculators with description, capabilities and KPIs, so that I can show or reuse the catalogue without maintaining my own copy.
  Acceptance criteria:
  - Given calculators exist, when I call the API, then I get 200 and one item per calculator (BR1) with id, name, description, status, isActive, a list of capabilities (id, name) and a list of KPIs (id, name), ordered by BR3.
  - Given a calculator has no active capability or no active KPI (BR7), when I call the API, then that list is empty ([]), not missing.
  - Given a capability, KPI or its link to the calculator is inactive (BR7), when I call the API, then it is not returned.
  - Given a calculator or KPI has no description/name, when I call the API, then that field is null [ASSUMPTION — confirm].
  - Given no calculator exists, when I call the API, then I get 200 and an empty list.

AIPI-5-R2 — Include transformation benchmarks
  As an API consumer, I want each calculator to list its transformations with their benchmarks, so that I know the impact levels the calculator uses in each scenario.
  Acceptance criteria:
  - Given a calculator has active transformations (BR7), when I call the API, then each transformation shows id, tag, name, description, number format and a list of benchmarks, ordered by BR3.
  - Given a transformation has active benchmark rows for that calculator (BR5), when I call the API, then every active row is returned, each with its Conservative, Likely and Optimistic values as stored (BR6) (BR9).
  - Given a benchmark is inactive (BR5), when I call the API, then it is not returned.
  - Given a transformation has no active benchmark row, when I call the API, then it is listed with an empty benchmarks list ([]) [ASSUMPTION — confirm, Q9].
  - Given a benchmark value is 0, when I call the API, then 0 is returned as stored [ASSUMPTION — confirm, Q9].
  - Given a transformation or its link to the calculator is inactive (BR7), when I call the API, then it is not returned.
  - Given a calculator has no active transformation, when I call the API, then its transformation list is empty ([]).

6. BUSINESS RULES
BR1 — All calculators are returned, whatever their status or Is_Active; status and isActive are in the payload so the consumer can filter (Q3).
BR2 — "KPI" = PerformanceMetric linked through CalculatorPerformanceMetric. Fields returned: id, name [ASSUMPTION — confirm, Q4].
BR3 — Ordering: calculators by Order then Name; capabilities and KPIs by Name; transformations by Tag [ASSUMPTION — confirm, Q5].
BR4 — Access: open, read-only endpoint, no authentication (Q2) [ASSUMPTION — confirm exposure with Paulo].
BR5 — Only active benchmarks are used (TransformationBenchmark.Is_Active = True). A benchmark belongs to a calculator x transformation pair.
BR6 — Benchmark values are returned as stored (decimal), with the transformation's number format and precision; percentage scale to be documented (Q13).
BR7 — Only active records and active links are returned: Capability, PerformanceMetric, Transformation and their links to the calculator with Is_Active = True (Q10: yes).
BR8 — Missing benchmark: no active row means an empty benchmarks list; a stored 0 is returned as 0 [ASSUMPTION — confirm, Q9 skipped].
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
- Data classification: not confidential (Q2). Personal data: none [ASSUMPTION — confirm].

10. OPEN QUESTIONS
Q1 — Consumer: company Claude skills — Answered
Q2 — Authentication: none, data not confidential — Answered (confirm exposure with Paulo)
Q3 — All calculators, status in payload — Answered
Q4 — KPI fields beyond id and name? — Owner: PO — Open (non-blocking)
Q5 — Filters and sort order? — Owner: PO — Open (non-blocking)
Q6 — Number of calculators and transformations; response-time target? — Owner: PO + developer — Open (non-blocking)
Q7 — Capability description, area or link text? — Owner: PO — Open (non-blocking)
Q8 — Measure benchmarks too? — Owner: PO — Open (non-blocking)
Q9 — Skipped; default in BR8, confirm — Owner: PO
Q10 — Inactive children left out — Answered
Q11 — Show all active rows — Answered
Q12 — Aha! ID and project: AIPI-5, AI Platform Integration — Answered
Q13 — Are percentages stored as 0.15 or 15? — Owner: developer — Open (non-blocking)

11. ATTACHMENTS / LINKS
- Example response JSON, to be agreed with the consumer. Draft shape [ASSUMPTION — confirm]:
  { "calculators": [ { "id": 12, "name": "...", "description": "...", "status": "Production", "isActive": true,
      "capabilities": [ { "id": 3, "name": "..." } ],
      "kpis": [ { "id": 7, "name": "..." } ],
      "transformations": [ { "id": 41, "tag": "A", "name": "...", "description": "...",
          "numberFormat": "Percentage",
          "benchmarks": [ { "conservative": 0.05, "likely": 0.10, "optimistic": 0.15 } ] } ] } ] }
```

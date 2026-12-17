# AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks — Spec

Status: Approved
Version: 0.5
Approved by: Paulo Resende (developer), 2026-12-17 (in conversation), for v0.5 incl. the v0.4 CORS note (DEF-01 accepted) and CH17 (ordering by the number after the text, requested by him). PO (Desiree): to be informed, approval not yet recorded. Earlier: v0.4 was not approved separately (see change history); v0.3 was approved on 2026-12-17, v0.2 on 2026-12-17 and v0.1 on 2026-12-15 (see change history).
Source card: `00-feature.md`, section "Card" (STATUS: Ready for dev, 2026-12-15)
Aligned with: `02-design.md` v0.3 (Approved by Paulo Resende, 2026-12-17) and the spec gaps found by QA in `05-test-plan.md` (§7, "Limits of the plan", item 7)

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-15 | First draft from the Ready-for-dev card (os-analyst) | Paulo Resende + Desiree (PO), 2026-12-15, defaults for Q14–Q17 |
| 0.2 | 2026-12-16 | Aligned with design v0.2 (os-analyst). **CH1** BR6: "and precision" dropped (Q14 default, no precision field); mapping row updated. **CH2** BR3: deterministic ties (capabilities and KPIs by Name then Id; transformations by Tag, empty first, then Id; benchmark items by row Id); A15, Q15 and Q17 updated. **CH3** Capability name can be null (`Capability.Name` optional in the model): R1 testing note and mapping row. **CH4** Q16 extended to transformations (one item per distinct id), `[ASSUMPTION — confirm with PO]`, not approved. **CH5** Section 8 and BR9 note: the calculators read benchmarks through `GetBusinessImpactLevelsForTransformation` with no `Is_Active` filter and no sort; known limitation, follow-up card, out of scope. **CH6** 500 body shape fixed (section 7 error table, C3, A11). **CH7** Endpoint URL and placement (`Calculators` API in `CVP_ExternalInterface` over `CVP_CalculatorCatalog_BL`, app CVP Core REST): sections 7, 8, 11 (D2). **CH8** Slices S1–S4 updated to the design's element mapping and modules; S1 gate R9 (one endpoint agreed with Giuliano). **CH9** Risk noted: R1-AC4 may have to become "empty string" if the `OnResponse` rewrite fails in S1 (needs PO approval; no change now). No other acceptance criterion changed. | Paulo Resende (developer) + Desiree (PO, as reported by the developer), 2026-12-17 (in conversation), including CH4 (Q16 for transformations) and the Q13 scale documented only in `docs/calculators-api-v1.md`. CH9 not triggered |
| 0.3 | 2026-12-17 | Aligned with design v0.3 and the QA spec gaps in `05-test-plan.md` (os-analyst). **CH10** `ValueFramework` stub (API `ValueFramework`, method `BusinessValueCalculatorsGetActiveList`, in `CVP_ExternalInterface`, by Giuliano) is deleted in S1 (Paulo's decision 2026-12-17; R9 closed; design R12): section 7 placement, new contract scenario C4, S1 row and gate, section 11 risks. **CH11** Null rule made explicit for every contract text field (ADR-03): calculator description and status, capability name, KPI name, transformation tag and description; notes under R1 and R2 and the "Missing text values" contract row. **CH12** Plain HTTP: "refused or redirected to HTTPS, with no data" (the platform may redirect). **CH13** HEAD, OPTIONS and TRACE defined as not supported, platform default, no data and no internal details, `[ASSUMPTION — confirm]`. **CH14** Objective definition of "no internal details", with QA's forbidden-words list copied from `05-test-plan.md` (TC-S1-11). **CH15** Notes on what is not or only partly testable: R1-AC5 (not producible in shared Dev), C3 (real database failure simulated only), the p95 targets (design proposals, not spec requirements until Q6). No acceptance criterion wording changed. | Paulo Resende (developer) + Desiree (PO, as reported by the developer), 2026-12-17 (in conversation), incl. CH10–CH15 and the CH13/CH14 points confirmed by the developer |
| 0.4 | 2026-12-17 | Aligned with QA defect DEF-01 (MAJOR, accepted by Paulo 2026-12-17; `05-test-plan.md` §6, design v0.5) (os-analyst). **CH16** The model sets CORS Restrict, but the environment returns `Access-Control-Allow-Origin: *` on any request with an `Origin` header and on an OPTIONS preflight: section 7 HEAD/OPTIONS/TRACE row corrected (QA records status and headers, does not assert CORS); section 8 security-risk row notes that CORS is not an effective mitigation at runtime (data public by BR4, no cookies). No acceptance criterion wording changed. | Pending: developer + PO |
| 0.5 | 2026-12-17 | **CH17** Ordering by number after the text, requested by Paulo 2026-12-17; Desiree to be informed. Transformations are now ordered by the Tag's text prefix (case-insensitive), then by its trailing number **numerically** (TR.2 before TR.10), then by Id; empty Tag first; tags with no trailing number after the numbered ones of the same prefix, by text then Id `[ASSUMPTION — confirm]`. Fact (Paulo, Dev, 2026-12-17): all 196 active transformation tags are `TR.<number>`, 196 distinct, none empty. Updated: BR3, A15, Q17, R2 ordering note (R2-AC1 wording unchanged), S3 slice, the transformation mapping row (collation note), section 8 documentation row, and the contract example tag. (os-analyst) | Pending: developer + PO |

Legend: **[Card]** = fact from the card. **[Confirmed by PO 2026-12-15]** = assumption on the card that the PO confirmed. **[ASSUMPTION — confirm]** = inferred by os-analyst, not on the card. **[KB]** = fact from `knowledge-base/` (Dev, 2026-12-07); **[KB, unverified]** = the KB marks it as inferred or not checked, and it was not checked in the model for this spec. **[Design v0.2]** = fact verified in the published model by `os-architect` for `02-design.md` v0.2 (2026-12-15).

> Model not inspected for this spec (instruction: do not touch the Service Studio model). v0.1 model facts come from the KB; v0.2 corrections come from the model verification in `02-design.md` §3 and §15 (the model wins over the KB).

## 1. Context & Goal
**Context [Card].** The company's Claude skills have no single, governed way to get the catalogue of Value Framework calculators together with the capabilities and KPIs they cover and the benchmark impact levels (Conservative / Likely / Optimistic) they use. Today the data can only be read inside OutSystems (Backoffice, Benchmarks app) or copied by hand.

**Goal [Card].** One read-only API call returns every calculator with its description, capabilities, KPIs and, for each of its transformations, the benchmarks.

**Success measure [Confirmed by PO 2026-12-15].** The Claude skills read the calculator list and benchmarks from this API and no longer keep a manual copy.

## 2. Scope (in / out)
**In scope [Card]**
- List all calculators with id, name, description, status, isActive, capabilities and KPIs (R1).
- For each calculator, its transformations with all active benchmarks (Conservative / Likely / Optimistic) (R2).

**Out of scope [Confirmed by PO 2026-12-15]**
- Creating or editing calculators, links or benchmarks through the API (the API is read-only).
- Calculation formulas, steps, measures (inputs) and results.
- Measure benchmarks, cost-per-agent and salary benchmarks.
- Confidence level (not stored on benchmarks) and fallback to `Transformation.DefaultValue`.
- Filters and paging in v1.
- Also out (from the card's "Not returned"): audit fields (CreatedBy/On, UpdatedBy/On).

## 3. Roles & Permissions
| Actor | Access | Source |
|---|---|---|
| API consumer (system): the company's Claude skills | Read-only, one GET operation | [Card] |
| Authentication | **None**: open endpoint, data not confidential (BR4, Q2) | [Confirmed by PO and accepted by Paulo, 2026-12-15] |
| End users / screens | None (API only) | [Card] |

Authorisation scenarios: none apply, because the endpoint is open by decision (BR4). Instead the test plan covers that (a) the call works without credentials and (b) the API offers no write operation (see section 7).

**Standards conflict, needs a recorded decision (see section 11, D1).** `os-standards` §6 requires authentication on exposed REST APIs, and nothing overrides §6. The team's only authenticated REST API uses a header API key (TC-INT-01, Observed). BR4 departs from both. The decision is valid business-wise (data not confidential), but `os-reviewer` will raise it. It must be recorded as an ADR (`Accepted — pending team review`) with the risk accepted by Paulo, so the review is not blocked at the end.

## 4. Requirements and acceptance criteria
The requirements and acceptance criteria are copied from the card without changes to their meaning. AC ids (`R1-AC1`…) are added for traceability to the test plan.

### AIPI-5-R1 — Get the list of calculators with capabilities and KPIs
As an API consumer, I want the list of calculators with description, capabilities and KPIs, so that I can show or reuse the catalogue without maintaining my own copy.

```gherkin
Scenario: R1-AC1 List all calculators
  Given calculators exist
  When I call the API
  Then I get 200 and one item per calculator (BR1)
  And each item has id, name, description, status, isActive, a list of capabilities (id, name) and a list of KPIs (id, name)
  And the items are ordered by BR3

Scenario: R1-AC2 Calculator without active capabilities or KPIs (negative)
  Given a calculator has no active capability or no active KPI (BR7)
  When I call the API
  Then that list is empty ([]), not missing

Scenario: R1-AC3 Inactive capability, KPI or link is left out (negative)
  Given a capability, KPI or its link to the calculator is inactive (BR7)
  When I call the API
  Then it is not returned

Scenario: R1-AC4 Missing description or name (edge)  [Confirmed by PO 2026-12-15]
  Given a calculator or KPI has no description/name
  When I call the API
  Then that field is null

Scenario: R1-AC5 No calculators (edge)
  Given no calculator exists
  When I call the API
  Then I get 200 and an empty list
```
Business rules: BR1, BR2, BR3, BR4, BR7.
Notes for testing: `Calculator.Name` is mandatory [KB], so R1-AC4 applies in practice to the calculator description, the KPI name (`PerformanceMetric.Name` is optional [KB]) and the capability name (`Capability.Name` is optional in the model, so it can be null [Design v0.2]) (v0.2, CH3).
Null rule for all text fields (v0.3, CH11): the contract sends every empty text value as `null` (ADR-03: the `OnResponse` callback turns every `"key":""` into `"key":null`). The text fields of the contract that can be empty are: calculator `description` and `status` (A10), capability `name`, KPI `name`, transformation `tag` and transformation `description`. Calculator `name`, transformation `name` (both mandatory) and `numberFormat` (mandatory FK) are never empty in practice. R1-AC4 covers the calculator, KPI and capability fields; the transformation fields are covered under R2 (note below). A whitespace-only value is not empty and is returned as stored.
Testability (v0.3, CH15): R1-AC4 for the capability name is only verifiable if a capability with an empty name exists or can be created in Dev; otherwise QA reports it as NOT VERIFIABLE (test plan, limit 6). R1-AC5 cannot be produced in the shared Dev database (calculators cannot be removed); QA verifies it by static analysis of the model plus indirect evidence (empty lists serialise as `[]`), and reports it as "PASS by static analysis", never as "PASS by run" (TC-S1-05).
Risk (v0.2, CH9): R1-AC4 relies on the design's `OnResponse` rewrite of empty text to `null` (ADR-03). If that rewrite fails in S1, the ADR-03 fallback would return `""` instead of `null`, which changes R1-AC4. That change needs the PO's approval and a new spec version; **R1-AC4 is not changed now**.

### AIPI-5-R2 — Include transformation benchmarks
As an API consumer, I want each calculator to list its transformations with their benchmarks, so that I know the impact levels the calculator uses in each scenario.

```gherkin
Scenario: R2-AC1 Transformations of a calculator
  Given a calculator has active transformations (BR7)
  When I call the API
  Then each transformation shows id, tag, name, description, number format and a list of benchmarks
  And the transformations are ordered by BR3

Scenario: R2-AC2 Active benchmark rows
  Given a transformation has active benchmark rows for that calculator (BR5)
  When I call the API
  Then every active row is returned, each with its Conservative, Likely and Optimistic values as stored (BR6) (BR9)

Scenario: R2-AC3 Inactive benchmark is left out (negative)
  Given a benchmark is inactive (BR5)
  When I call the API
  Then it is not returned

Scenario: R2-AC4 Transformation without benchmarks (edge)  [Confirmed by PO 2026-12-15]
  Given a transformation has no active benchmark row
  When I call the API
  Then it is listed with an empty benchmarks list ([])

Scenario: R2-AC5 Benchmark value 0 (boundary)  [Confirmed by PO 2026-12-15]
  Given a benchmark value is 0
  When I call the API
  Then 0 is returned as stored

Scenario: R2-AC6 Inactive transformation or link is left out (negative)
  Given a transformation or its link to the calculator is inactive (BR7)
  When I call the API
  Then it is not returned

Scenario: R2-AC7 Calculator without active transformations (edge)
  Given a calculator has no active transformation
  When I call the API
  Then its transformation list is empty ([])
```
Business rules: BR3, BR5, BR6, BR7, BR8, BR9.
Ordering note for R2-AC1 (v0.5, CH17): "ordered by BR3" means, for transformations, prefix of the Tag (case-insensitive), then its trailing number as a number, then Id. Example: `TR.1`, `TR.2`, `TR.10`, `TR.11` (not `TR.1`, `TR.10`, `TR.11`, `TR.2`). In Dev every active tag is `TR.<number>` (196 distinct, none empty, Paulo 2026-12-17), so the empty-Tag and no-number cases are checked only if test data for them exists or can be created.
Null rule (v0.3, CH11): an empty transformation `tag` or `description` is returned as `null`, key present, by the same contract rule as R1-AC4 (ADR-03; section 7, "Missing text values"). QA tests it in TC-S3-08.

## 5. Business Rules
Numbered as on the card.

| Id | Rule | Source |
|---|---|---|
| BR1 | All calculators are returned, whatever their status or `Is_Active`; `status` and `isActive` are in the payload so the consumer can filter (Q3). | [Card] |
| BR2 | "KPI" = `PerformanceMetric` linked through `CalculatorPerformanceMetric`. Fields returned: id, name. | [Confirmed by PO 2026-12-15] |
| BR3 | Ordering: calculators by `Order` then `Name`; capabilities and KPIs by `Name`, ties by Id; transformations by `Tag` as follows: empty Tag first; then by the text prefix (everything before the trailing number, case-insensitive), then by the trailing number **numerically** (`TR.2` before `TR.10`), then by Id; a tag with no trailing number sorts after the numbered tags of the same prefix, ordered by text then Id `[ASSUMPTION — confirm]`; benchmark items of a transformation by row Id. Other text order follows the database collation (case-insensitive). | [Confirmed by PO 2026-12-15]; ties, empty Tag and benchmark order: v0.2, CH2 (Q15/Q17 defaults, design v0.2); numeric tag order: v0.5, CH17 (Paulo 2026-12-17, Desiree to be informed) |
| BR4 | Access: open, read-only endpoint, no authentication (Q2). | [Confirmed by PO and accepted by Paulo, 2026-12-15] |
| BR5 | Only active benchmarks are used (`TransformationBenchmark.Is_Active = True`). A benchmark belongs to a calculator x transformation pair. | [Card] |
| BR6 | Benchmark values are returned as stored (decimal), with the transformation's number format; the percentage scale is to be documented (Q13). | [Card]; "and precision" dropped in v0.2 (CH1, Q14 default: no precision field) |
| BR7 | Only active records and active links are returned: `Capability`, `PerformanceMetric`, `Transformation` and their links to the calculator with `Is_Active = True` (Q10: yes). | [Card] |
| BR8 | Missing benchmark: no active row means an empty benchmarks list; a stored 0 is returned as 0. | [Confirmed by PO 2026-12-15] |
| BR9 | If a calculator x transformation pair has several active benchmark rows, all are returned (Q11). | [Card] |

Clarifications from the KB that the rules depend on (no new rule):
- BR5 / BR9: `TransformationBenchmark` has no unique index on (CalculatorId, TransformationId) and `TransformationBenchmarkCreateNewRecords` has no duplicate check [KB], so several rows per pair are possible. Both FKs are optional [KB]: a row with an empty CalculatorId or TransformationId belongs to no pair and is never returned. The calculators themselves read benchmarks differently (no `Is_Active` filter, no sort): see section 8, "Consistency with the calculators" (v0.2, CH5).
- BR7 applies to the three link entities `CapabilityCalculator`, `CalculatorPerformanceMetric`, `CalculatorTransformation`, which all carry `Is_Active` (common link shape) [KB, unverified per entity].
- BR1: `status` is the calculator's `CalculatorStatus`. Its records are Idea, Draft, Production, Deprecated, Deprecation (inactive), Deletion "Marked for Deletion" (inactive) [KB]. `CalculatorStatusId` is optional [KB], so a calculator may have no status (see A10).

## 6. Data Impact
- **Read only.** No entity, attribute, static record or index is created, changed or deleted. No data migration. Expected: no new entities (checked against the KB: every field of the contract maps to an existing attribute, table below).
- **Personal data (GDPR): none** [Confirmed by PO 2026-12-15]. The audit attributes (`CreatedBy`/`UpdatedBy` hold User ids) are **not** returned [Card], so no user data leaves the platform.
- **Audit:** the card asks for no audit of calls. [ASSUMPTION — confirm] Platform logs are enough; no call log is built (see A9).

Mapping of the contract to the source model [KB]:

| Contract field | Source entity.attribute | Module (owner) | Notes |
|---|---|---|---|
| calculators[].id | Calculator.Id (Long) | CVP_VF_Calculator_CS | |
| .name | Calculator.Name (Text 500, mandatory) | CVP_VF_Calculator_CS | |
| .description | Calculator.Description (Text 1024, optional) | CVP_VF_Calculator_CS | null when empty (R1-AC4) |
| .status | CalculatorStatus label via Calculator.CalculatorStatusId (optional) | CVP_VF_Calculator_CS | label vs identifier: A10 |
| .isActive | Calculator.Is_Active | CVP_VF_Calculator_CS | |
| ordering | Calculator.Order (mandatory, default 0), then Name | CVP_VF_Calculator_CS | BR3 |
| capabilities[].id, .name | Capability.Id, Capability.Name (Text 128, optional [Design v0.2]) via CapabilityCalculator | CVP_VF_Capability_CS, CVP_VF_Relationships_CS | BR7 on both; name null when empty (R1-AC4, CH3) |
| kpis[].id, .name | PerformanceMetric.Id, PerformanceMetric.Name (Text 128, optional) via CalculatorPerformanceMetric | CVP_VF_BusinessPerformance_CS, CVP_VF_Relationships_CS | BR2, BR7 |
| transformations[].id, .tag, .name, .description | Transformation.Id, Tag (Text 10, optional), Name (Text 256, mandatory), Description (Text 1024) via CalculatorTransformation | CVP_VF_Transformation_CS, CVP_VF_Relationships_CS | BR7. Ordering (v0.5, CH17): the tag prefix compares case-insensitively (database collation, design R7), but the trailing number compares **numerically**, not as text, so plain collation order of `Tag` no longer meets BR3 |
| .numberFormat | NumberFormat label via Transformation.NumberFormatId (mandatory). Records: Currency, Decimal, Integer, Percentage | CVP_System_CS | |
| (precision) | Transformation.NumberPrecisionId (optional) -> NumberPrecision (Precision_0 … Precision_8) | CVP_System_CS | not returned (Q14 default, BR6 v0.2, CH1) |
| benchmarks[].conservative, .likely, .optimistic | TransformationBenchmark.Conservative / Likely / Optimistic (Decimal 37, optional) filtered by CalculatorId + TransformationId + Is_Active | CVP_Benchmark_CS | BR5, BR6, BR8, BR9 |

Data notes:
- The benchmark Decimal attributes are optional [KB]. In OutSystems an empty decimal reads as 0, so "no value entered" and "0" cannot be told apart; both are returned as 0 (consistent with BR8) [ASSUMPTION — confirm, developer checks in Dev].
- `CVP_VF_Relationships_CS` was being edited in Dev on 2026-12-07 and the KB may describe an unpublished working copy [KB]. Confirm the three link entities in the published version before the design.

## 7. Integrations
**Exposed REST API (new).** One consumer: the company's Claude skills [Card]. No outbound integration. Placement (design v0.2, ADR-02, CH7): a new REST API `Calculators` in the existing module `CVP_ExternalInterface` (app CVP Core REST), thin, over a new Core read module `CVP_CalculatorCatalog_BL` in the same app. The existing `ConnectedInsights` API of `CVP_ExternalInterface` is **not changed**. The empty `ValueFramework` REST API stub (method `BusinessValueCalculatorsGetActiveList`, added by Giuliano in v121–v122, never returned data) is **deleted in S1**, by Paulo's decision of 2026-12-17 after talking to Giuliano (design v0.3, R9 closed, R12). Nothing in the model references it; unknown external callers get 404, which is accepted (v0.3, CH10).

### Contract (v1)
| Item | Value | Source |
|---|---|---|
| Operation | One GET operation that returns the full calculator list | [Card] (one read-only call) |
| Versioning | Versioned path, v1 | [Card] (section 9) |
| Transport | HTTPS only | [Card] |
| Authentication | None (BR4) | [Card] |
| Request parameters | None (no filters, no paging in v1) | [Confirmed by PO 2026-12-15] |
| Response body | A typed JSON object with a root `calculators` array, shape below. It must not be a JSON document encoded inside a string (the existing ConnectedInsights API does that, and its consumers must parse twice [KB]) | [Card] shape; [ASSUMPTION — confirm] typed object |
| Field naming | camelCase as in the example | [Confirmed by PO 2026-12-15] |
| Empty lists | Always present as `[]`, never missing | R1-AC2, R2-AC4, R2-AC7 |
| Missing text values | `null`, key present, for every empty text field: calculator `description`, `status`; capability `name`; KPI `name`; transformation `tag`, `description` (ADR-03) | R1-AC4; v0.3 CH11 |
| Numbers | Benchmarks as stored decimals, no rounding or scaling | BR6 |
| Endpoint URL | `GET https://<env host>/CVP_ExternalInterface/rest/Calculators/v1/calculators` (Dev: `https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/v1/calculators`); REST API `Calculators`, method `CalculatorsGetList` | Design v0.2 §6 (CH7) |

Example response, the agreed contract [Card, Confirmed by PO 2026-12-15]:
```json
{ "calculators": [ { "id": 12, "name": "...", "description": "...", "status": "Production", "isActive": true,
    "capabilities": [ { "id": 3, "name": "..." } ],
    "kpis": [ { "id": 7, "name": "..." } ],
    "transformations": [ { "id": 41, "tag": "TR.2", "name": "...", "description": "...",
        "numberFormat": "Percentage",
        "benchmarks": [ { "conservative": 0.05, "likely": 0.10, "optimistic": 0.15 } ] } ] } ] }
```

### Errors (HTTP status)
The card requires "no internal error details in responses". It gives no status codes. Proposed, for confirmation:

**Definition of "no internal details" (v0.3, CH14).** A response (status line, headers other than `Server` / `X-Powered-By`, and body) of any status (200, 404, 405, 500 or other) contains none of: exception messages or exception class names, stack traces, module, action, entity or table names, SQL text, file paths, server or host names other than the public host. Objective check: none of the following strings appears in the body or in the headers, case-insensitive (QA's forbidden-words list, `05-test-plan.md` TC-S1-11, `qa/security.ps1`):
`Exception`, `StackTrace`, ` at ` (stack frame), `CVP_`, `OSUSR`, `SELECT`, `SQL`, `System.`, `.cs`, `Server Error`, `Runtime`, and any file path (for example `C:\`, `D:\`, `/bin/`, `\bin\`, `.dll`, `.aspx`). `Server` and `X-Powered-By` headers are recorded, not failed. Allowed occurrences: the public URL path itself (it contains `CVP_ExternalInterface`, for example in a redirect `Location` header), and catalogue data values in a 200 body (for example a calculator name that contains "SQL"). [ASSUMPTION — confirm] (developer + QA) that this list is complete enough; file-path patterns added by os-analyst from QA's "file paths".

| Case | HTTP status | Body | Source |
|---|---|---|---|
| Success, with or without calculators | 200 | Contract above (`{"calculators": []}` when none) | R1-AC5 |
| Unexpected server error (for example a database timeout) | 500 | `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}` (platform shape, fixed generic message); no exception text, stack trace, module or SQL details | [Card] no internal details; [ASSUMPTION — confirm] code 500; body shape from design v0.2 (CH6) |
| Verb other than GET, or unknown path | Platform default (405 / 404), no internal details | | [ASSUMPTION — confirm] |
| HEAD, OPTIONS, TRACE | Not supported by the API: platform default status (for example 404 / 405, or the platform's own answer to an OPTIONS preflight), **no catalogue data** in the body and no internal details. CORS: the model sets CORS Restrict (the "Deny" setting), but the environment returns `Access-Control-Allow-Origin: *` on an OPTIONS preflight and on any request with an `Origin` header (DEF-01, accepted by Paulo 2026-12-17). QA records the status and headers, does not assert a specific code and does not assert CORS | | [ASSUMPTION — confirm] (developer) (v0.3, CH13); CORS wording v0.4 (CH16) |
| Plain HTTP (not HTTPS) | Refused, or redirected to HTTPS (for example 301 / 302 / 308), by the platform; in both cases **no catalogue data** is sent over HTTP | | [Card] HTTPS only; wording v0.3 (CH12) |

Additional contract scenarios for the test plan (proposed, [ASSUMPTION — confirm]):
```gherkin
Scenario: C1 No credentials needed (BR4)
  Given I send no authentication header
  When I call the API with GET
  Then I get 200 and the contract body

Scenario: C2 Read-only (negative)
  Given the API is published
  When I call it with POST, PUT, PATCH or DELETE
  Then no data changes and I do not get 2xx

Scenario: C3 Server error without internal details (negative)
  Given the server cannot read the data
  When I call the API
  Then I get 500 and the body has no exception message, stack trace or module name
  And the body is {"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}
```
(v0.2, CH6: the last step of C3 states the body shape from design v0.2; C3 is a proposed contract scenario, not a card AC.)
"No exception message, stack trace or module name" in C3 is checked with the definition of "no internal details" above (v0.3, CH14).
Testability of C3 (v0.3, CH15): "the server cannot read the data" is simulated in Dev with the max-records tripwire and the kill switch (design §14); a real database timeout or outage is not tested.

```gherkin
Scenario: C4 ValueFramework stub removed (negative)  [Paulo's decision 2026-12-17, design v0.3]
  Given S1 is published
  When I call /CVP_ExternalInterface/rest/ValueFramework/BusinessValueCalculatorsGetActiveList
  Then I get 404 and no internal details
  And the ConnectedInsights API behaves as before (with a valid key: 200; without a key: refused)
```
(v0.3, CH10: C4 is a contract and regression scenario from the design's S1 change, not a card AC.)

## 8. Non-functional
| Area | Requirement | Source / status |
|---|---|---|
| Performance | Response in <= X s for N calculators: target not set yet (Q6). Until Q6 is answered, QA records the measured response time and the number of calculators and transformations in Dev as the baseline. Note (v0.3, CH15): the targets in the design and the test plan (uncached p95 <= 2 s, cached <= 300 ms) are **design proposals, not spec requirements**; until the PO confirms them under Q6, results are a baseline, not pass/fail. The cold p95 rests on few samples (a bound, not a statistic) and client-side times include the tester's network | [Card] (Q6 open) |
| Security: definitions | "No internal error details" is defined objectively in section 7 (CH14); plain HTTP gives no data (refused or redirected, CH12); HEAD, OPTIONS, TRACE: section 7 (CH13) | v0.3 |
| Performance constraint (for the architect, not a design) | The payload must be built without one query per calculator or per transformation (N+1). The existing ConnectedInsights API runs 9 to 13 queries per row [KB] and is the anti-pattern to avoid | os-standards §4 / §7 |
| Security | Read-only; HTTPS only; no internal error details; versioned (v1) | [Card] |
| Security risk (open endpoint) | Anyone who knows the URL can call it, and each call reads the full catalogue (no paging). Risk of load or abuse, no rate limit. Accepted with BR4; to note in the ADR (D1). CORS and the public documentation page are design choices for the architect. CORS is **not an effective mitigation at runtime**: the environment answers `Access-Control-Allow-Origin: *` despite CORS Restrict in the model (DEF-01, accepted by Paulo 2026-12-17); acceptable because the data is public by BR4 and the API uses no cookies (v0.4, CH16) | [ASSUMPTION — confirm] risk acceptance covers this |
| Data classification | Not confidential (Q2). Personal data: none | [Card], [Confirmed by PO 2026-12-15] |
| Stability of the contract | Changes to field names or shape need a new version (v2); adding a field is allowed in v1 [ASSUMPTION — confirm] | os-standards §6 versioning |
| Documentation | The contract (this section 7 plus the percentage scale from Q13) is documented for the consumer, including the ordering of transformations with an example: `TR.1`, `TR.2`, `TR.10` (numeric after the text prefix, BR3) | [Card] BR6; ordering example v0.5 (CH17) |
| Architecture constraint (for the architect) | Known Core cycle `CVP_Benchmark_BL -> CVP_Benchmark_CS -> CVP_VF_Relationships_CS -> CVP_BenefitAnalysis_CS -> CVP_Benchmark_BL` [KB]. The new API reads from both Benchmark and Relationships; its placement must not add to the cycle. Exposed APIs hold no business logic (§7). Resolved in design v0.2 (§2, ADR-02): the chosen placement adds no cycle | [KB], os-standards §1, §7 |
| Consistency with the calculators (known limitation, out of scope) | The existing calculators read benchmarks through `CVP_Benchmark_BL.GetBusinessImpactLevelsForTransformation`, which reads `TransformationBenchmark` with **no `Is_Active` filter and no sort** and takes the first row [Design v0.2, R3]. The API returns only active rows (BR5), all of them (BR9), ordered by row Id (BR3). So the API can return different rows than the calculators use (the calculators may even use an inactive row). This is a **known limitation**: fixing that action is a **follow-up card, out of scope** of AIPI-5. The consumer is told (Q15, consumer documentation) | [Design v0.2] (CH5), BR5, BR9 |

## 9. Slices (vertical, 1–2 days each)
R1 alone is about 2 days, at the limit. It is split into a walking skeleton (endpoint + calculator fields) and capabilities/KPIs, so the riskiest part (a new exposed endpoint, its placement and the BR4 decision) is published and tested first. R2 is split the same way.

Modules and elements follow `02-design.md` v0.2 §0 and §13 (v0.2, CH8).

**Gate before S1 (R9): closed on 2026-12-17 (v0.3, CH10).** Paulo spoke with Giuliano, who had not started an implementation. Decision (Paulo, 2026-12-17): AIPI-5's open `Calculators` API is the one endpoint (BR4 unchanged), and Giuliano's empty `ValueFramework` stub (API `ValueFramework`, method `BusinessValueCalculatorsGetActiveList`, `CVP_ExternalInterface` v121–v122) is **deleted in S1** (design v0.3, R12: element deletion asked and approved). Remaining duty: the freshness check (`oml studio versions` / `changes`) before applying and before merging S1.

| Slice | Requirements / AC | Delivers (testable end to end) | Modules and elements (design v0.2) | Depends on | Size |
|---|---|---|---|---|---|
| S1 — Walking skeleton: endpoint v1 + calculators | R1-AC1 (calculator fields id, name, description, status, isActive and BR3 order; `capabilities`, `kpis`, `transformations` present as `[]`), R1-AC4 (description, status), R1-AC5 (static analysis, CH15); C1, C2, C3, C4; BR1, BR3, BR4 | `GET /v1/calculators` published in Dev returning every calculator with its own fields in the contract shape, nulls, 500 without internal details, kill switch. Also (v0.3, CH10): the `ValueFramework` URL answers 404 and `ConnectedInsights` is unchanged (C4) | **CVP_CalculatorCatalog_BL** (new module, app CVP Core REST; the developer creates it in Service Studio): the six public structures, `GetCalculatorCatalog` with aggregate `GetCalculators` (final signature), `CatalogUnavailable`, `CalculatorCatalog_MaxRecords`; weak reference `CVP_VF_Calculator_CS` (Calculator, CalculatorStatus). **CVP_ExternalInterface** (only slice that touches it): new REST API `Calculators`, method `CalculatorsGetList`, `OnResponse`, site property `Calculators_IsEnabled`, reference to the BL; **deletion** of the `ValueFramework` REST API stub and its method `BusinessValueCalculatorsGetActiveList` (v0.3, CH10; any other deletion in the diff is out of scope). Consumer documentation draft | Gate R9 (closed 2026-12-17); ADR-01 (D1); design approved | M (1 day) |
| S2 — Capabilities and KPIs | R1-AC1 (capabilities and KPIs lists, ordered by Name then Id), R1-AC2, R1-AC3, R1-AC4 (KPI and capability name); BR2, BR3, BR7; Q16 | Each calculator lists its active capabilities and KPIs through active links, one per distinct id | **CVP_CalculatorCatalog_BL only**: aggregates `GetCalculatorCapabilities`, `GetCalculatorKPIs`, assembly; weak references `CVP_VF_Relationships_CS` (CapabilityCalculator, CalculatorPerformanceMetric), `CVP_VF_Capability_CS` (Capability), `CVP_VF_BusinessPerformance_CS` (PerformanceMetric) | S1 | M (1 day) |
| S3 — Transformations | R2-AC1 (transformation fields and order: Tag prefix, then trailing number numerically, then Id, e.g. `TR.2` before `TR.10`, v0.5 CH17; `benchmarks` present as `[]`), R2-AC6, R2-AC7; BR3, BR7; Q16 (extended, approved with v0.2), Q17 | Each calculator lists its active transformations with id, tag, name, description, numberFormat, in numeric tag order | **CVP_CalculatorCatalog_BL only**: aggregate `GetCalculatorTransformations`, assembly; weak references `CVP_VF_Relationships_CS` (CalculatorTransformation), `CVP_VF_Transformation_CS` (Transformation), `CVP_System_CS` (NumberFormat) | S1 | M (1 day) |
| S4 — Benchmarks + hardening | R2-AC2, R2-AC3, R2-AC4, R2-AC5; BR5, BR6, BR8, BR9; Q13 (percentage scale checked in Dev and documented), Q15 | Each transformation lists all active benchmark rows of its calculator x transformation pair, values as stored, ordered by row Id; 5-minute cache | **CVP_CalculatorCatalog_BL only**: aggregate `GetTransformationBenchmarks`, assembly, cache; weak reference `CVP_Benchmark_CS` (TransformationBenchmark); consumer documentation completed | S3 | M (1 day) |

Total: about 4 developer-days (4 x M). Estimates are proposals for the developers.
Order and parallel work: S1 first (foundation and riskiest, and the only slice that changes the shared module `CVP_ExternalInterface`). S2–S4 change only `CVP_CalculatorCatalog_BL`, and S2 and S3 both change `GetCalculatorCatalog`, so running them in parallel means a merge of the same action. Recommended: one developer, in order S1, S2, S3, S4, publishing after each slice. Until S4 is published, the endpoint returns empty benchmark lists: do not hand it to the consumer before S4.

## 10. Assumptions
| Id | Assumption | Status |
|---|---|---|
| A1 | Success measure: the Claude skills read the list and benchmarks from this API and drop their manual copy | Confirmed by PO 2026-12-15 |
| A2 | Out of scope: writes; formulas, steps, measures and results; measure, cost-per-agent and salary benchmarks; confidence level and DefaultValue fallback; filters and paging in v1 | Confirmed by PO 2026-12-15 |
| A3 | Missing description or name is returned as null (R1-AC4) | Confirmed by PO 2026-12-15 |
| A4 | KPI = PerformanceMetric via CalculatorPerformanceMetric, fields id and name (BR2) | Confirmed by PO 2026-12-15 |
| A5 | Ordering as BR3 | Confirmed by PO 2026-12-15 |
| A6 | Open endpoint, no authentication (BR4) | Confirmed by PO and accepted by Paulo 2026-12-15 |
| A7 | No active benchmark row = empty list; stored 0 = 0 (BR8, R2-AC4, R2-AC5) | Confirmed by PO 2026-12-15 |
| A8 | Personal data: none; example JSON shape is the contract | Confirmed by PO 2026-12-15 |
| A9 | No call log or audit of API calls beyond platform logs | [ASSUMPTION — confirm] (PO + developer) |
| A10 | `status` carries the `CalculatorStatus` label (example "Production"; note the label of `Deletion` is "Marked for Deletion"); `null` when the calculator has no status | [ASSUMPTION — confirm] (PO) |
| A11 | HTTP 500 with a generic message on unexpected errors, body `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}` (v0.2, CH6); platform defaults for wrong verb or path (section 7) | [ASSUMPTION — confirm] (developer) |
| A12 | The response is a typed JSON object, not a JSON string inside JSON | [ASSUMPTION — confirm] (developer + consumer) |
| A13 | `numberFormat` carries the NumberFormat label (Currency, Decimal, Integer, Percentage), as in the example | [ASSUMPTION — confirm] (PO) |
| A14 | An empty benchmark decimal and a stored 0 both return 0 (platform behaviour) | [ASSUMPTION — confirm] (developer, in Dev) |
| A15 | Transformations with an empty Tag come first; then by Tag prefix (case-insensitive), trailing number numerically, then Id; equal tags ordered by Id (v0.2, CH2; v0.5, CH17; BR3). Tags with no trailing number go after the numbered ones of the same prefix, by text then Id | Numeric order requested by Paulo 2026-12-17 (Desiree to be informed); no-number placement [ASSUMPTION — confirm] (PO), see Q17 |

## 11. Open questions (non-blocking only; blocking ones stop the spec)
None of these blocks S1. Each has a default that applies until answered.

| Id | Question | Owner | Default applied | Why it matters |
|---|---|---|---|---|
| Q4 | KPI fields beyond id and name? | PO | id, name only (BR2) | Adding fields later is a non-breaking change in v1 |
| Q5 | Filters and sort order? | PO | No filters; order BR3 | Filters would add request parameters to the contract |
| Q6 | Number of calculators and transformations; response-time target? | PO + developer | No target; QA records a Dev baseline (section 8) | Without a number the performance requirement is not testable; developer checks the volume in Dev |
| Q7 | Capability description, area or link text? | PO | id, name only | Same as Q4 |
| Q8 | Measure benchmarks too? | PO | No (out of scope) | Would be a new requirement (R3) |
| Q13 | Are percentages stored as 0.15 or 15? | Developer | Values returned as stored (BR6); the developer checks in Dev during S4 and documents the scale for the consumer | A wrong reading makes the skills show 100x the impact |
| Q14 (new) | BR6 says "with the transformation's number format **and precision**", but the confirmed JSON example has no precision field. Add `numberPrecision` (for example 2) or drop "precision" from BR6? | PO + consumer | Follow the confirmed example: `numberFormat` only, no rounding | Spec and contract disagree; the consumer may round values wrongly |
| Q15 (new) | With several active rows per pair (BR9) the benchmark items carry no id or label, so the consumer cannot tell them apart, and the calculators use only the first row (section 8). Should each benchmark item carry an id, or should the consumer be told which one the calculators use? | PO + consumer | Contract as the example (no id); benchmark items ordered by row Id (BR3, v0.2 CH2). The calculators' own read is a known limitation (section 8, CH5) | Two rows with different values and no way to choose between them |
| Q16 (new) | The link wrappers have no duplicate check [KB]: the same capability or KPI may be linked twice to a calculator. Return it once (distinct by id) or once per link? **v0.2 (CH4):** the same applies to transformations (a duplicated `CalculatorTransformation` link would duplicate the transformation and its benchmarks) | PO; developer checks in Dev if duplicates exist | [ASSUMPTION — confirm] Once per distinct id for capabilities and KPIs. **Transformations: one item per distinct id. Approved by the PO with spec v0.2 (CH4), 2026-12-17** | Duplicated items in the catalogue |
| Q17 (new) | `Transformation.Tag` is optional [KB]. Where do transformations without a tag go, and how are equal tags ordered? | PO | A15 (v0.2: empty Tag first, ties by Id; v0.5, CH17: prefix, then trailing number numerically, then Id; no-number tags after numbered ones of the same prefix [ASSUMPTION — confirm]). In Dev all 196 active tags are `TR.<number>` | Ordering (BR3) is tested exactly; undefined ties make the test flaky; text order put TR.10 before TR.2 |

**Decisions needed before or during the design** (not open business questions):
- **D1 — Record BR4 as an ADR** (`Accepted — pending team review`): no authentication on an exposed REST API departs from os-standards §6 and TC-INT-01. Include the load/abuse risk (section 8). Owner: Paulo / os-architect. Needed before S1 is reviewed, so `os-reviewer` can treat it as a documented, accepted exception and not as a defect.
- **D2 — Module placement:** decided in `02-design.md` v0.2 (ADR-02, `Accepted — pending team review`): a thin REST API `Calculators` in `CVP_ExternalInterface` over a new Core read module `CVP_CalculatorCatalog_BL`, both in the CVP Core REST app (v0.2, CH7).

**Risks carried from the design that affect this spec (v0.2, updated v0.3):**
- **R9 (gate for S1): closed 2026-12-17** (section 9). BR4 stays as approved.
- **R12 (v0.3, CH10):** deleting the published `ValueFramework` stub is an element deletion; asked and approved by Paulo on 2026-12-17 for that API and method only. Unknown external callers get 404 (accepted: the stub never returned data).
- **R1-AC4 fallback (CH9):** if the `OnResponse` rewrite fails in S1, R1-AC4 would have to become "empty string" instead of `null`. Needs PO approval; no change now.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | Model not inspected for this spec (KB, design v0.3 and test plan only). BR4 contradicts TC-INT-01 (Observed) and baseline §6: reported as decision D1, not as a convention | | | |

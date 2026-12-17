FEATURE: AIPI-5 — API: list of calculators with description, capabilities, KPIs and transformation benchmarks
STATUS: Done in Dev — ready for deploy, with risks (see RISKS)

SUMMARY
A new read-only REST API, `GET /CVP_ExternalInterface/rest/Calculators/v1/calculators`, returns the full calculator catalogue in one call: every calculator with its status, active capabilities, active KPIs and, per transformation, all active benchmark rows (conservative, likely, optimistic). Typed JSON, `null` for empty text, `[]` for empty lists, cached for 5 minutes. No authentication (decision BR4).

BUSINESS VALUE
The company's Claude skills read the calculator list and benchmarks from one governed source and no longer keep a manual copy. The consumer guide is in `projects/ai-platform-integration/docs/calculators-api-v1.md`.

WHAT CHANGED
- CVP_CalculatorCatalog_BL (new Service module, CVP Core REST, v5) — public action `GetCalculatorCatalog` (cache 5 min, tripwire at 10,000 rows per level), five read-only aggregates, natural tag order function, 6 public structures, site property `CalculatorCatalog_MaxRecords`.
- CVP_ExternalInterface (v123, republished after each BL publish) — new REST API `Calculators` (no authentication, `OnResponse` null rewrite, kill switch `Calculators_IsEnabled`, generic 500). The empty `ValueFramework` stub API was deleted (decision Paulo, the owner had not started it). `ConnectedInsights` unchanged.
- Project docs: consumer guide, ADR-01/02/03, regression index, KB files updated.

BEFORE / AFTER
- Before: calculators, capabilities, KPIs and benchmarks could only be read inside OutSystems or copied by hand; `ValueFramework` returned an empty Text method.
- After (Dev, 2026-12-17): `GET .../v1/calculators` returns 222 calculators (147 active, 75 inactive), 48 capability items, 53 KPI items, 143 transformation items, 89 benchmark items; 98,242 B (16,742 B gzipped). Example item: `{"id":12,"name":"...","description":null,"status":"Production","isActive":true,"capabilities":[...],"kpis":[...],"transformations":[{"id":41,"tag":"TR.2","numberFormat":"Percentage","benchmarks":[{"conservative":5.00000000,"likely":10.00000000,"optimistic":15.00000000}]}]}`. Percentage values are whole percent (5 means 5 %).

TEST RESULTS
- AIPI-5-R1 (lists, ordering, nulls): PASS on live data against an independent SQL oracle (222 calculators), S1 and S2 runs.
- AIPI-5-R2 (transformations, benchmarks): PASS for fields, number format, inactive left out, `[]`, benchmark rows equal to the oracle (267 values), isolation per calculator; NOT VERIFIABLE (no data): benchmark value 0, empty decimal, several rows per pair; natural tag order proven only by review, not at runtime (R15, waived by Paulo).
- Security: no internal details in error bodies (generic 500), HTTPS only, kill switch and tripwire verified and reset.
- Performance (Dev, from outside the datacentre): cached median about 270-285 ms, p95 346-394 ms (proposal 300 ms, DEF-03 accepted); cache miss about 750 ms; first call after a publish about 3 s; 20 parallel cached calls median 1.1-1.2 s.
- Regression: S1 to S3 and the ConnectedInsights smoke re-run, PASS (known or obsolete lines recorded).

REVIEW
os-reviewer: APPROVED WITH COMMENTS (Reviews 1 to 6, 2026-12-17). Accepted findings (Paulo, 2026-12-17): F36 deep-nesting (low), F4 FK-type references, F35 task status. Accepted defects: DEF-01 (CORS `*` at runtime), DEF-03 (cached p95).

DEPLOYMENT NOTES
- The **whole CVP Core REST app** deploys together (`CVP_ExternalInterface`, `CVP_CalculatorCatalog_BL`, `CVP_REST_BL`, `CVP_REST_CS`). Run `tools/deploy-preflight.js` first. Deploy by a person in LifeTime (Claude never deploys).
- `CVP_ExternalInterface` has a strong reference to the BL: after the deployment it must be republished or deployed in the same plan, otherwise it keeps running the old BL (DEF-02).
- Site properties (defaults are right in every environment): `CalculatorCatalog_MaxRecords` = 10000 (BL), `Calculators_IsEnabled` = True (EI). No roles, no data migration.
- The user exception `CatalogUnavailable` public flag and description cannot be set with oml (tool gap, F3); the API does not reference it. Check in Studio that it is set if wanted (nice-to-have, *not verified*).
- Not deployed to Pre-prod or Prod. Nothing was read in Pre-prod or Prod.

RISKS & FOLLOW-UPS
- Open endpoint without authentication by decision (ADR-01, BR4); no rate limit; CORS `*` at runtime despite the model (DEF-01).
- R15: the natural tag order (ListSort) is unproven at runtime; manual script M-S3-ORDER waived. Today all tags are `TR.<n>`.
- BR5 question to the PO: 90 of 179 active benchmark rows are not returned (pair not an active link). A15 tag rule is an assumption.
- PO approval of spec v0.5 is not recorded.
- The calculators (`GetBusinessImpactLevelsForTransformation`) read the first benchmark row without an active filter; the API reads active rows only (R3).
- Follow-ups: F1 card to filter `Is_Active` in that action and consider a unique index; F2 os-standards section 7 (Paulo, governed PR); F3 oml-command-matrix gaps (module move, user exception Public/Description) (governed PR); F4 KB cycle re-check in PROD; F5 team-conventions update and the "separate PRs" convention (governed PR); F6 improvement card for the old APIs; F7 team review of ADR-01/02/03.

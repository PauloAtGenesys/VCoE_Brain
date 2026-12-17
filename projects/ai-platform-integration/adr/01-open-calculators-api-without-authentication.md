# ADR-01: The calculators API v1 has no authentication (BR4)
Status: Accepted — pending team review
Date: 2026-12-15   Decided by: Paulo Resende (developer) with Desiree (PO), recorded by os-architect   Feature: AIPI-5

## Context
AIPI-5 exposes `GET /CVP_ExternalInterface/rest/Calculators/v1/calculators` (a new REST API in CVP Core REST, ADR-02) to the company's Claude skills. It returns the catalogue of Value Framework calculators with capabilities, KPIs, transformations and benchmark levels. The PO classified the data as **not confidential** and holding **no personal data** (Q2, spec §6). On 2026-12-15 the PO confirmed BR4, "open, read-only endpoint, no authentication", and Paulo accepted it.

This departs from:
- **os-standards §6**: exposed REST APIs need authentication (Basic over HTTPS minimum, token preferred). Nothing overrides §6, so this ADR is the explicit, owned exception.
- **TC-INT-01 (Observed)**: the team's only authenticated REST (`CVP_ExternalInterface.ConnectedInsights`) uses the header API key `CVP_AppId` / `CVP_AppKey`, validated against `CVP_REST_CS.API_Key`.

Load and abuse risk: anyone who knows the URL can call it. Each call reads the full catalogue (no paging by decision), and the platform has no rate limit.

## Options considered (with trade-offs)
| Option | Pros | Cons |
|---|---|---|
| A. No authentication (BR4) + cost controls | Zero setup for the consumer; no secret to store in the skills; matches the data classification | §6 exception; anyone can read and load the endpoint |
| B. Reuse the API key of `CVP_REST_*` (TC-INT-01) | Team pattern; Backoffice already issues keys | Keys stored in clear text in `API_Key` (MAJOR in the KB); a strong reference into another app; a secret has to live in every skill; the PO decided it is not needed |
| C. Basic auth / OAuth | Standard | More setup than the data needs; the same secret-distribution problem |

## Decision
Option A. The `Calculators` REST API has `Authentication = None` and no `OnAuthentication`, set explicitly in the oml spec so the decision is visible in the model. Authentication is a per-API setting, so the API-key protection of `ConnectedInsights` and `ValueFramework` in the same module is unaffected. The following **mitigations are mandatory** in the design:
1. **Read only, no inputs:** one GET method, no parameters, no Advanced SQL. There is no injection or IDOR surface, and no write exists.
2. **HTTPS only** (HTTP Security = SSL).
3. ~~CORS Deny~~ **Not a mitigation (DEF-01, 2026-12-17):** the model sets Cross-Site Requests = `Restrict`, but the platform answers `Access-Control-Allow-Origin: *` at runtime (to any request with an `Origin` header and to OPTIONS; ConnectedInsights with Allow behaves the same). Any web page can read the catalogue from a browser. Accepted by Paulo on 2026-12-17 under this ADR: the data is public and no credentials or cookies are involved. The setting stays `Restrict` to record the intent.
4. **Bounded cost per call:** 5 set-based queries whatever the size (no N+1), with Max Records = `CalculatorCatalog_MaxRecords` and a tripwire that refuses (500) rather than truncating.
5. **Cache:** the result is cached for 5 minutes (S4). Repeated calls are served from memory, not from the database.
6. **Kill switch:** the site property `Calculators_IsEnabled` (CVP_ExternalInterface). False answers 500 without a publish.
7. **No internal details** in errors (generic message through the local exception `CalculatorCatalogUnavailable` of `CVP_ExternalInterface`, design v0.4); no personal or audit data in the payload.
8. **Monitoring:** Service Center integration log (calls, duration) and one General-log line per cache miss.
The **remaining mitigations** are 1, 2, 4, 5, 6 and 8 (GET only, no inputs, HTTPS, bounded cost, cache, kill switch, monitoring) plus 7 (no internal details).
9. **No paging** stays a cost decision: the payload is the full catalogue, and the cache is what controls its cost.

## Consequences (positive, negative, follow-ups)
- Positive: the consumer integrates with a plain GET; no secret management.
- Negative: the catalogue is readable by anyone who knows the URL, including from a browser on any origin (DEF-01). A burst of calls costs at most one build per 5 minutes per front-end, plus serialisation bandwidth. There is no per-client visibility (no identity).
- `os-reviewer` must treat "no authentication" on the `Calculators` API as this documented exception, still raise any other §6 gap, and check that the other APIs of the module keep their authentication.
- Note: on 2026-12-15 Giuliano added a `ValueFramework` API with API-key auth and an empty calculators method to the same module. If the team merges the two endpoints, this ADR applies only if the merged endpoint stays open (otherwise BR4 is reopened with the PO).
- Follow-ups: (1) review the integration log one month after go-live. (2) If abuse or a confidentiality change appears, v2 adds authentication (preferably a hashed token, not the clear-text `API_Key` model) or an API gateway with a rate limit. (3) If the data classification changes (for example customer-specific benchmarks), this ADR is void and authentication becomes mandatory.

# Calculators API v1 (AIPI-5) - consumer guide

Status: Complete for v1 (S4 published and tested in Dev, 2026-12-17). Owner: team VCoE. Source of truth: `features/AIPI-5-calculators-api/01-spec.md` v0.5 and `02-design.md` v0.7.

## 1. Endpoint
| Item | Value |
|---|---|
| URL (Dev) | `https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/v1/calculators` |
| Other environments | same path, other host (confirmed at deployment) |
| Method | `GET` only, no parameters, no paging (the full catalogue in one response) |
| Authentication | **None** (decision BR4, ADR-01). Anyone who knows the URL can call it. Do not rely on it for confidential data: the catalogue holds no personal or confidential data |
| Transport | HTTPS only |
| CORS | The model sets "Deny", but the environment answers `Access-Control-Allow-Origin: *` to requests with an `Origin` header (DEF-01, accepted). Call it server to server; do not depend on CORS either way |
| Documentation page | Swagger of the API in the environment |

## 2. Response (200)
```json
{ "calculators": [ {
    "id": 12, "name": "...", "description": "...", "status": "Production", "isActive": true,
    "capabilities": [ { "id": 3, "name": "..." } ],
    "kpis": [ { "id": 7, "name": "..." } ],
    "transformations": [ { "id": 41, "tag": "TR.2", "name": "...", "description": "...",
        "numberFormat": "Percentage",
        "benchmarks": [ { "conservative": 5, "likely": 10, "optimistic": 15 } ] } ] } ] }
```
- Every calculator is returned, **active or not** (BR1). Use `isActive` and `status` to filter on your side. Inactive statuses (for example `Deprecated`) are returned as they are.
- `Is_Minimum` is not returned in v1.
- Capabilities, KPIs, transformations and benchmarks include **only active records and active links** (BR5, BR7). One item per distinct capability, KPI or transformation per calculator, even if the link is duplicated in the data.

## 3. Ordering (stable, repeatable)
| List | Order |
|---|---|
| calculators | `Order`, then name, then id |
| capabilities, KPIs | name, then id |
| transformations | **natural tag order**: empty tag first; text prefix, case-insensitive; then the number after the text **numerically**; then id. Example: `TR.1`, `TR.2`, `TR.10`, `TR.100` (not `TR.1`, `TR.10`, `TR.100`, `TR.2`). `TR.02` and `TR.2` are equal and then go by id. A tag without a trailing number comes after the numbered tags of the same prefix (a spec assumption, not confirmed by the business). Note that `TR` and `TR.1` have different prefixes (`tr` and `tr.`), so `TR` sorts **before** `TR.1` |
| benchmarks | row id (the items carry no id) |

Name comparison follows the database collation (case-insensitive).

## 4. Empty values
- An empty text is returned as **`null`**. This applies to: `description` and `status` of a calculator (`status` is `null` when the calculator has no status), `name` of a calculator, `name` of a capability, KPI and transformation, and `tag` and `description` of a transformation. `numberFormat` is never `null`.
- A list with no items is `[]`, never `null` (capabilities, KPIs, transformations, benchmarks; and `calculators` when there are none).
- Booleans and numbers are always present (`false`, `0`). A benchmark value stored as 0 is returned as `0`. A value that was never entered (null in the database) also comes back as `0`; the API cannot tell the two apart.

## 5. Benchmarks
- Each transformation of a calculator lists **all active benchmark rows** of that calculator x transformation pair (BR9), in row id order. There may be more than one row; there is no uniqueness rule in the data. A pair with no active row gives `[]` (BR8).
- Values are returned **as stored**, three scenarios per row: `conservative`, `likely`, `optimistic` (decimal, up to 8 decimals; JSON may carry trailing zeros, for example `0.15000000`; compare numerically).
- **Percentage scale (Q13): whole percent.** For transformations whose `numberFormat` is `Percentage`, the stored value `5` means **5 %** (not `0.05`). Probe on Dev data (2026-12-17): 155 percentage rows with values from 0.5 to 100. The API **does not convert** anything. For `Currency`, `Decimal` and `Integer` the value is the number itself.
- Items without id: do not use a benchmark as a key.
- Note for consumers that also read the same data through the calculators: the calculators (`GetBusinessImpactLevelsForTransformation`) read the first benchmark row **without** an active filter and without an order, so the calculator screens and this API may differ when a pair has inactive or several rows. This API returns only active rows.

## 6. Errors
| Case | Status | Body |
|---|---|---|
| Success | 200 | the contract above, `{"calculators":[]}` when there are none |
| Any server failure, kill switch, catalogue too large (`CalculatorCatalog_MaxRecords` reached) | 500 | `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}` (fixed text, no internal details) |
| Other verb or unknown path | platform default (404 / 405) | platform text |
| Plain HTTP | refused or redirected to HTTPS | no data over HTTP |

The catalogue is never returned truncated: if any level reaches its limit (10000 rows) the call fails with 500 instead.

## 7. Freshness and performance
Measured in Dev by QA on 2026-12-17 (BL v5, from a QA machine outside the datacentre; times include the network).

**Freshness:** the result is **cached for 5 minutes** per front-end server (measured about 5 min 3 s, build to build). A change in the Backoffice can take up to 5 minutes to appear; different servers may differ briefly inside that window. Values keep **8 decimals** in the raw JSON (for example `45.00000000`): valid JSON numbers, compare numerically. Percentage values use the **whole-percent scale** (5 means 5 %), see section 5.

| Item | Measured value |
|---|---|
| Volumes | 222 calculators; 48 capability items (56 active links); 53 KPI items; 143 transformation items; 89 benchmark items returned (179 active benchmark rows read, 90 not shown because the pair is not an active calculator-transformation link) |
| Payload | 98,242 B uncompressed; 16,742 B with `Accept-Encoding: gzip` (already works; send the header) |
| Cached call, 50 sequential (two runs) | median 269 and 284 ms; p95 346 and 394 ms; max 432 and 517 ms. The network floor of the QA machine is about 215 ms (it can be higher later in the day), so the server share is small |
| 20 parallel cached calls | median 1.1 to 1.2 s; p95 1.2 to 1.7 s |
| Cache miss (rebuild) | about 750 ms median (4 samples: 666 to 1701 ms). A bound, not a p95 |
| First call after a publish | about 3 s (platform start, not a cache miss) |
| Headroom | the largest level has 222 rows against the 10,000-row safety limit (2.2 %) |

Design target was a cached p95 of 300 ms; the measured 346 to 394 ms was **accepted by Paulo on 2026-12-17** (network dominated, no model change). Plan for a typical cached response of about 0.3 s plus network, and use gzip.

An operational kill switch exists (site property `Calculators_IsEnabled` of `CVP_ExternalInterface`): when False the API answers 500 immediately, even with the cache on.

## 8. Versioning
The path carries the version (`/v1/`). Additive changes (new fields) can appear in v1; consumers must ignore unknown fields. A breaking change gets `/v2/`.

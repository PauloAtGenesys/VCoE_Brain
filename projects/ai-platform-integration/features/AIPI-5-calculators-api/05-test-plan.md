# AIPI-5 — Calculators API v1 — Test Plan & Cases

Status: S0 baseline and S1 executed (Dev, 2026-12-17). S2 to S4 not run.
Version: 0.2 — 2026-12-17
Author: os-qa-tester
Based on: `01-spec.md` v0.2 (Approved 2026-12-17), `02-design.md` v0.2 (Approved) and `04-tasks.md`. Design v0.3 (deletion of Giuliano's `ValueFramework` stub) is being written by os-architect and is **not** read here: the plan only adds the regression checks it implies (TC-S1-16, TC-S1-17).
Model: not touched. Read only (`oml studio pull --version published` then `describe`) for the static checks.

## 1. Scope & Strategy

### 1.1 What is tested
One open, read-only `GET /v1/calculators` (REST API `Calculators` in `CVP_ExternalInterface`, logic in `CVP_CalculatorCatalog_BL`) delivered in four slices. API only: **no UI, no Playwright**. Tests are `curl.exe` / PowerShell scripts plus SQL Sandbox queries used as an independent oracle.

### 1.2 Levels and types
| Level | What | How |
|---|---|---|
| Smoke (per slice, first) | 3 to 6 checks, about 2 minutes: the slice is alive and the previous slice did not break | `qa/smoke-sN.ps1` |
| Functional / contract | Every AC, BR, C1 to C3, Q16, Q17 | `qa/core-sN.ps1` + `qa/compare-catalog.ps1` against the oracle |
| Data (oracle) | Expected result per calculator computed in SQL, independent of the API (no shared code path with the aggregates) | SQL Sandbox, `qa/oracle/*.sql` |
| Negative / error | C2, C3, error masking, wrong path, tampering | `qa/core-s1.ps1`, `qa/security.ps1` |
| Security (open endpoint) | GET only, no write methods, no internal details, CORS Deny, HTTPS only, kill switch, no extra fields (no audit or user data) | `qa/security.ps1` + static `oml describe` |
| Performance | Q6 volumes, p95 <= 2 s uncached, <= 300 ms cached, payload size, 5-minute cache | `qa/perf.ps1`, `qa/cache.ps1` |
| Static | REST settings of `Calculators`, other two APIs unchanged, no `OnAuthentication` on `Calculators`, no aggregate in a loop | `oml studio pull --version published`, `oml describe` / `inspect` |
| Regression (R10) | `ConnectedInsights` still works with a valid key, refused without; `ValueFramework` stub gone after S1 | `qa/regression-r10.ps1` |
| Manual (developer) | What automation cannot do: see 4b | checklist |

### 1.3 Environment and how to call it (Dev only)
Base: `https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators`. No login and no headers are needed (BR4), so there is **no session to keep** for the API. The only login is the SQL Sandbox session, reused from `.auth/` (one login per run, `sqlrun.js`).

```powershell
# PowerShell (use curl.exe, not the curl alias)
$u = 'https://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/v1/calculators'
curl.exe -sS -i $u                                   # C1: no headers, status + headers + body
curl.exe -sS -o evidence\private\run\body.json -D evidence\private\run\headers.txt `
  -w "%{http_code} %{size_download} %{time_total}`n" $u   # status, bytes, seconds
curl.exe -sS -i -X POST   $u -H "Content-Type: application/json" -d "{}"   # C2 (also PUT, PATCH, DELETE)
curl.exe -sS -i http://gcsi-dev.outsystemsenterprise.com/CVP_ExternalInterface/rest/Calculators/v1/calculators   # plain HTTP
curl.exe -sS -i $u -H "Origin: https://evil.example"                       # CORS Deny: no Access-Control-Allow-Origin
curl.exe -sS -i -X OPTIONS $u -H "Origin: https://evil.example" -H "Access-Control-Request-Method: GET"
curl.exe -sS -i "$u/../swagger.json"                 # Swagger: .../rest/Calculators/swagger.json
```
Documentation page: `.../rest/Calculators/`. The same commands work in Git Bash with `curl`.

**How to trigger C3 without changing code** (Service Center, Dev; QA reads the values before, the developer or QA with the developer's OK changes them):
1. Note the current values (expected `CalculatorCatalog_MaxRecords` = 10000 in module `CVP_CalculatorCatalog_BL`; `Calculators_IsEnabled` = True in `CVP_ExternalInterface`).
2. **C3a (tripwire):** Service Center > Factory > Modules > `CVP_CalculatorCatalog_BL` > Site Properties: `CalculatorCatalog_MaxRecords` = `1`, save. Call the API: expect 500 with the generic body. From S4 on, wait **more than 5 minutes after the last successful call** first, otherwise the cache hides the tripwire.
3. **C3b (kill switch):** `CVP_ExternalInterface` > Site Properties: `Calculators_IsEnabled` = `False`, save. Call: expect 500 with the generic body, **immediately, also when the result is cached** (the switch is checked before the BL call).
4. **Reset both** to the values noted in step 1, call again and expect 200 (TC-S1-10). Never leave a run without this check. The C3 window is short (about 3 minutes); the other two APIs are not affected.
5. Read the Service Center Error log (read only, `SC_` credentials from `config.env`, never printed): the entry must hold the detail (exception text, module); the HTTP response must not.

Expected 500 body (exact, after JSON parse): `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}`.

### 1.4 Smoke-first and fast execution
1. **One login** (SQL Sandbox only), **one script run per slice**, results appended to `evidence/results.jsonl` after each case (PASS/FAIL, evidence path).
2. Order per slice: **smoke** (stop and report if any smoke fails: the slice is not testable) then **core**, then, only in the full regression before "Done" (after S4), **extra**.
3. **Oracle first, API second, within minutes.** Dev data is live: each oracle run records `MAX(UpdatedOn)` of the seven tables before and after the API call. If it moved, re-run both. From S4, run the oracle **before** the first API call after at least 5 idle minutes, so the cached body is not older than the oracle.
4. **Parallel only when independent:** oracle queries (read only) and the R10 regression (other API) may run in parallel with each other. **Never in parallel:** C3 (changes site properties), cache tests, performance tests (timing would be polluted). Say in each report which runs were parallel.
5. **Tested assumptions** are checked in S1 before the rest (table 1.7), because three of them can force a spec change (CH9).

### 1.5 Test data
- **Natural Dev data first.** Baseline survey (TC-B-05, TC-B-07) finds which edge cases already exist (duplicate links, inactive records, empty names/tags, benchmark pairs with several rows, zero values, null decimals, null FKs). Only the missing ones are created.
- **Fixtures** (prefix `QA-AIPI5-`, created by the developer in Backoffice and Benchmarks app, because SQL Sandbox is read only and no write path is allowed for QA). Needed only if the natural data lacks the case; **all fixture calculators are set `Is_Active = False`** so no end user sees them (BR1 returns them anyway):

| Fixture | Content | Used by |
|---|---|---|
| F1 `QA-AIPI5-FULL` | Order 9990, status Production, description set; 3 capabilities (two with the same name, one differing only in case), 2 KPIs, 3 transformations (empty Tag, "A", "a") with benchmarks | S2-01..03, S3-01..03, S4-01 |
| F2 `QA-AIPI5-EMPTY` | no status (if allowed), empty description, no links of any kind | S1-04, S2-04, S3-05 |
| F3 `QA-AIPI5-LINKS` | inactive link to active child; active link to inactive child (capability, KPI, transformation); duplicate active links on one capability, one KPI, one transformation; one pair with one active and one inactive link | S2-05, S2-07, S3-04, S3-06, X-cases |
| F4 `QA-AIPI5-BENCH` | Percentage transformation: 3 active rows, 1 inactive, 1 all zeros, 1 empty decimals, a pair with no rows, a row with empty CalculatorId or TransformationId, the same transformation also under another calculator | S4-01..08 |
| F5 `QA-AIPI5-TEXT` | Name of 500 chars, description of 1024 chars, capability name of 128, Tag of 10, transformation name of 256, quotes and `":""` inside a name, accents and emoji, whitespace-only description | S1-X03, S2-X02, S3-X01 |
| F6 `QA-AIPI5-INACTIVE` | `Is_Active = False`, status Deprecation (inactive), with active children | S1-03, S2-09 |

- Every record created is listed in `qa/test-data.md` (id, entity, purpose, created by, date). Cleanup is one step: deactivate (soft delete) everything in that list. Nothing is hard-deleted.

### 1.6 Entry and exit criteria
**Entry per slice:** `os-reviewer` APPROVED for the slice; the developer said "published"; baseline (S0) captured; oracle SQL validated (TC-B-05).
**Exit (feature):** every `core` and `smoke` case PASS; `extra` run once after S4; no open BLOCKER or MAJOR defect (MINOR accepted only by the developer, recorded); performance targets met or accepted by the PO (Q6); Q13 scale documented and equal to the data; R10 regression PASS; both site properties verified back at default; test fixtures deactivated; the regression index updated.

### 1.7 Assumptions to test first (tested assumptions)
| # | Assumption (source) | Checked by | If it fails |
|---|---|---|---|
| T1 | `OnResponse` rewrite turns every empty text into `null` (ADR-03, CH9) | S1-04 | Stop: decision for the PO, R1-AC4 would become `""` (spec v0.3) |
| T2 | Send Default Values = Yes gives `[]`, `0`, `false` (ADR-03) | S1-SMK-03, S4-04 | DEFECT (MAJOR) |
| T3 | Raising `CatalogUnavailable` gives the platform body `{"Errors":[msg],"StatusCode":500}` (A11) | S1-08, S1-09 | Spec A11 to correct |
| T4 | Auth none really means no key is needed and a bogus key is ignored (BR4) | S1-06 | DEFECT (BLOCKER if it needs a key) |
| T5 | Wrong verb and path return platform 405/404 without internals (spec 7) | S1-07, S1-11 | DEFECT |
| T6 | Plain HTTP is refused or redirected without data (spec 7) | S1-12 | Spec wording to decide (redirect vs refuse) |
| T7 | Decimal(37,8) is serialised as a JSON number, possibly `0.15000000` (design 8) | S4-06 | Compare numerically either way |
| T8 | An empty decimal reads as 0 (A14) | S4-05 | Spec A14 to correct |
| T9 | Cache is per front-end server and lasts 5 minutes (design 4.2) | S4-12, S4-X06 | Document in consumer doc |

## 2. Traceability Matrix
Counts: smoke + core + extra (each case counted once under the main item it proves; a case may serve several rows). TC ids are `TC-<slice>-<n>`; `SMK` = smoke, `X` = extra, `B` = baseline.

| Item | Statement | Test cases | Smoke / core / extra |
|---|---|---|---|
| R1-AC1 | List all calculators, fields, order | S1-SMK-01, S1-SMK-02, S1-SMK-03, S1-01, S1-02, S2-SMK-02, S2-SMK-03, S2-01, S2-02, S2-03, S2-08, S2-10, S1-X06 | 5 / 7 / 1 |
| R1-AC2 | No capabilities or KPIs gives `[]` | S1-SMK-03, S2-04 | 1 / 1 / 0 |
| R1-AC3 | Inactive capability, KPI or link left out | S2-05, S2-09, S2-X01 | 0 / 2 / 1 |
| R1-AC4 | Missing description or name is `null` | S1-04, S2-06, S3-08, S1-X03 | 0 / 3 / 1 |
| R1-AC5 | No calculators gives 200 and empty list | S1-05 (static plus indirect, see 4 and limits) | 0 / 1 / 0 |
| R2-AC1 | Transformation fields and order | S3-SMK-02, S3-SMK-03, S3-01, S3-02, S3-03, S3-07, S3-09, S3-X01, S3-X02 | 2 / 5 / 2 |
| R2-AC2 | Every active benchmark row with its three values | S4-SMK-02, S4-SMK-03, S4-01, S4-07 | 2 / 2 / 0 |
| R2-AC3 | Inactive benchmark left out | S4-02 | 0 / 1 / 0 |
| R2-AC4 | Transformation without benchmark gives `[]` | S4-03 | 0 / 1 / 0 |
| R2-AC5 | Value 0 returned as 0 | S4-04, S4-05, S4-X03 | 0 / 2 / 1 |
| R2-AC6 | Inactive transformation or link left out | S3-04, S4-08, S3-X04 | 0 / 2 / 1 |
| R2-AC7 | No transformations gives `[]` | S3-05 | 0 / 1 / 0 |
| C1 | No credentials needed | S1-SMK-01, S1-06 | 1 / 1 / 0 |
| C2 | Read only: write verbs not 2xx, no data change | S1-SMK-04, S1-07 | 1 / 1 / 0 |
| C3 | 500 without internal details, exact body | S1-08, S1-09, S1-10, S1-11, S4-13, S2-X03, S3-X03, S4-X07 | 0 / 5 / 3 |
| BR1 | All calculators whatever status or Is_Active | S1-SMK-02, S1-03, S2-09, S4-X05 | 1 / 2 / 1 |
| BR2 | KPI = PerformanceMetric via link, id and name | S2-02, S2-10 | 0 / 2 / 0 |
| BR3 | Ordering and ties | S1-02, S2-03, S3-03, S4-07, S3-X02, S1-X06 | 0 / 4 / 2 |
| BR4 | Open, read-only, no authentication | S1-SMK-01, S1-06, S1-15 | 1 / 2 / 0 |
| BR5 | Only active benchmarks; pair calculator x transformation | S4-01, S4-02, S4-08, S4-X05 | 0 / 3 / 1 |
| BR6 | Values as stored, number format, scale (Q13) | S4-06, S4-09, S4-X03, S4-X04 | 0 / 2 / 2 |
| BR7 | Only active records and links | S2-05, S3-04, S2-09, S3-06 | 0 / 4 / 0 |
| BR8 | No row = `[]`, stored 0 = 0 | S4-03, S4-04, S4-05 | 0 / 3 / 0 |
| BR9 | Several active rows are all returned | S4-01, S4-07 | 0 / 2 / 0 |
| Q13 | Percentage scale | TC-B-06, S4-09, S4-10 | 0 / 3 / 0 |
| Q14 | No precision field | S1-14 | 0 / 1 / 0 |
| Q15 | Benchmark items without id, ordered by row Id, consumer note | S4-07, S4-10 | 0 / 2 / 0 |
| Q16 | Distinct items per calculator (capabilities, KPIs, transformations) | S2-07, S3-06, S2-X01, S3-X04 | 0 / 2 / 2 |
| Q17 | Empty Tag first, ties by Id | S3-03, S3-X02 | 0 / 1 / 1 |
| Q6 / NFR | Volumes, p95 uncached <= 2 s, cached <= 300 ms, payload, tripwire headroom | TC-B-05, S1-18, S2-12, S3-11, S4-11, S4-14, S4-16, S4-X01, S4-X02 | 0 / 7 / 2 |
| Security | Open endpoint hardening | S1-11, S1-12, S1-13, S1-14, S1-15, S1-X01, S1-X02, S1-X04 | 0 / 5 / 3 |
| R10 regression | ConnectedInsights ok, ValueFramework stub gone | S1-SMK-05, S1-16, S1-17, S2-11, S3-10, S4-15, TC-B-01..B-04 | 1 / 8 / 0 |

Cases per slice: **S0 baseline 7** (all core) | **S1 33** (6 smoke, 18 core, 9 extra) | **S2 19** (3 / 12 / 4) | **S3 18** (3 / 11 / 4) | **S4 28** (4 / 16 / 8). **Total 105** (80 smoke+core, 25 extra).

## 3. Test Cases
Priority P1 (blocks the slice) / P2 / P3. Class: SMK smoke, C core, X extra. "Oracle" means the SQL Sandbox result for the same moment (section 4). Numeric comparison of benchmark values uses a tolerance of 1e-8 (Decimal 37,8, trailing zeros allowed). Ordering comparisons compare the **sequence of ids** with the oracle `ORDER BY` of the database (same collation, case-insensitive).

### S0 — Baseline (before S1 is published)
| TC-ID | Title | Type | Pri | Class | Steps | Expected |
|---|---|---|---|---|---|---|
| TC-B-01 | ConnectedInsights baseline | Regression | P1 | C | With a valid Dev key (env vars `CVP_QA_APPID`, `CVP_QA_APPKEY`, supplied by the developer, never printed): call the 3 GET methods; then without key; then with a wrong key. Record status, size, top-level shape, JSON-in-string yes/no, duration | 200 with key; refused without and with a wrong key. Saved as the reference for R10 |
| TC-B-02 | ValueFramework API baseline | Regression | P1 | C | `GET .../rest/ValueFramework/BusinessValueCalculatorsGetActiveList` without key and with a key; swagger page | Record what Giuliano's stub does today (expected: empty method behind API key) so TC-S1-17 can prove it is gone |
| TC-B-03 | Calculators does not exist yet | Baseline | P2 | C | `GET $u` | 404, no data (proves the later 200 is the new API) |
| TC-B-04 | Static baseline of CVP_ExternalInterface | Static | P1 | C | `oml studio pull CVP_ExternalInterface --version published --out ...`, `oml describe` of the REST APIs (auth, CORS, SSL, Send Default Values, callbacks, methods) saved to `evidence/baseline-ei-describe.txt` | File saved with the version number. Used by TC-S1-15 to prove only additions |
| TC-B-05 | Oracle validation, data survey, Q6 volumes | Data | P1 | C | Run `ora-0-tables.sql` (physical table names, DB collation), `ora-survey.sql` (counts total and active per entity; duplicate links; inactive records; empty names, tags, descriptions; benchmark pairs with several rows; zero and null decimals; null FKs; calculators without status), then ora-1..5 once and cross-check totals | Volumes recorded (Q6). List of natural edge cases and the fixtures still missing written to `qa/test-data.md`. Headroom of each level vs `CalculatorCatalog_MaxRecords` (10000) recorded |
| TC-B-06 | Q13 early probe: percentage scale | Data | P2 | C | `ora-q13.sql`: min, max, count of Conservative/Likely/Optimistic for transformations whose NumberFormat = Percentage | Scale (fractions <= 1 or whole percent) stated with evidence; mixed scale reported as a finding to the developer and PO |
| TC-B-07 | Fixture plan | Data | P2 | C | Compare natural edge cases (B-05) with fixtures F1..F6 | List of fixtures to request from the developer (manual script 4b) |

### S1 — Walking skeleton (R1-AC1 own fields, R1-AC4, R1-AC5, C1 to C3, BR1, BR3, BR4)
**Smoke (run first, about 2 min):**
| TC-ID | Title | Pri | Steps | Expected |
|---|---|---|---|---|
| TC-S1-SMK-01 | Open GET works, typed JSON | P1 | `curl.exe -sS -i $u` no headers | 200; `Content-Type` JSON; body parses to an object (not a JSON string); root `calculators` is an array (R1-AC1, C1, BR4, A12) |
| TC-S1-SMK-02 | Count equals the database | P1 | Count items; compare with `SELECT COUNT(*) FROM Calculator` | Equal (BR1: all calculators, active or not) |
| TC-S1-SMK-03 | Item shape and empty lists | P1 | First item and one item with no links | Keys `id,name,description,status,isActive,capabilities,kpis,transformations`; the three lists are present as `[]` at S1 (R1-AC2 shape, T2) |
| TC-S1-SMK-04 | Write verbs are rejected | P1 | `POST $u` | Not 2xx (C2) |
| TC-S1-SMK-05 | R10 quick check | P1 | `ConnectedInsights` one method with valid key; `ValueFramework` method URL | 200 with key; ValueFramework returns 404 (stub deleted, design v0.3) |
| TC-S1-SMK-06 | Swagger and doc page load | P2 | `.../Calculators/swagger.json` and `.../rest/Calculators/` | 200; only the `Calculators` API is described |

**Core:**
| TC-ID | Title | Type | Pri | Steps | Expected |
|---|---|---|---|---|---|
| TC-S1-01 | Own fields of every calculator | Functional | P1 | `compare-catalog.ps1 -Level calculators` vs ora-1 | Every row: id, name, description, status label (CalculatorStatus.Label), isActive equal to the oracle; no extra, no missing (R1-AC1) |
| TC-S1-02 | Order Order, Name, Id | Boundary | P1 | Compare id sequence with ora-1 `ORDER BY Order, Name, Id`; data needs ties on Order and on Name differing in case only (fixture F1 or natural) | Identical sequence (BR3) |
| TC-S1-03 | All calculators returned, status and null status | Functional | P1 | Check inactive calculators, statuses Deprecation and "Marked for Deletion", a calculator without status | All present (BR1); `status` = label as stored (A10); `null` when no status |
| TC-S1-04 | Empty text becomes `null` (T1) | Negative | P1 | Calculator F2 (empty description, no status); raw body scan | `"description":null` and `"status":null`, key present; **no `":""` anywhere in the raw body** (R1-AC4) |
| TC-S1-05 | No calculators (R1-AC5) | Static + indirect | P2 | The shared Dev DB cannot be emptied. `oml describe` of `GetCalculatorCatalog`: empty `Calculators` list assigned unchanged, Send Default Values on; indirect proof: F2 shows `[]` instead of a missing key | Empty list serialises as `{"calculators":[]}`. Verdict "PASS by static analysis plus indirect evidence", never "PASS by run" |
| TC-S1-06 | C1: no credentials, bogus credentials ignored | Security | P1 | GET with no headers; with `CVP_AppId`/`CVP_AppKey` wrong; with `Authorization: Basic xx` | 200 and the same body each time (T4, BR4) |
| TC-S1-07 | C2: other verbs rejected, no data change | Security | P1 | POST, PUT, PATCH, DELETE, HEAD, OPTIONS, TRACE with body `{}` and `{"id":1}`; oracle counts and `MAX(UpdatedOn)` before and after | Not 2xx for POST/PUT/PATCH/DELETE (405 or 404, record HEAD/OPTIONS/TRACE); no internals in the body; counts and `MAX(UpdatedOn)` unchanged |
| TC-S1-08 | C3a: tripwire | Negative | P1 | Section 1.3 step 2 | 500; body equals the fixed generic JSON (T3); no exception text, stack, module or SQL words; Service Center Error log holds the detail |
| TC-S1-09 | C3b: kill switch | Negative | P1 | Section 1.3 step 3 | Same 500 and body immediately |
| TC-S1-10 | C3c: reset and recovery | Negative | P1 | Section 1.3 step 4 | Properties back to 10000 and True; next call 200 with the normal body (a failure is not cached or stuck) |
| TC-S1-11 | Error masking on every error body | Security | P1 | Scan 404, 405, 500 bodies and headers with `security.ps1` forbidden-words list: `Exception`, `StackTrace`, ` at `, `CVP_`, `OSUSR`, `SELECT`, `SQL`, `System.`, `.cs`, `Server Error`, file paths, `Runtime` | None found; `Server`/`X-Powered-By` headers only recorded |
| TC-S1-12 | HTTPS only | Security | P1 | `curl.exe -i http://...` | No data over HTTP: refused or redirect (301/302/308) to https with no body data (T6) |
| TC-S1-13 | CORS Deny | Security | P1 | Requests with `Origin: https://evil.example`, plus OPTIONS preflight | No `Access-Control-Allow-Origin` header on 200 or on preflight |
| TC-S1-14 | Only contract fields, no audit or user data | Security | P1 | Collect every key name of the whole tree and compare with the allowed set | Only contract keys; no `createdBy`, `updatedOn`, user id, `numberPrecision` (spec 2, Q14, GDPR) |
| TC-S1-15 | Static settings of API `Calculators` | Static | P1 | Pull published `CVP_ExternalInterface`, `describe`, diff with TC-B-04 | New: API `Calculators` (auth none, no `OnAuthentication`, SSL, CORS Deny, docs Yes, Send Default Values Yes, one GET `/v1/calculators`, `OnResponse`), site property `Calculators_IsEnabled`, reference to the BL. `ConnectedInsights` and `ValueFramework`(or its removal) unchanged apart from design v0.3 (BR4, R10) |
| TC-S1-16 | R10: ConnectedInsights unchanged | Regression | P1 | As TC-B-01 | Same results as baseline: 200 with key, refused without or with a wrong key, same shape |
| TC-S1-17 | R10: ValueFramework stub is gone | Regression | P1 | `GET .../rest/ValueFramework/...` with and without key; its swagger; static `describe` | 404 (no such API) in all cases; `Calculators` still 200 without key (independent auth) |
| TC-S1-18 | Performance baseline (uncached) | Performance | P2 | `perf.ps1 -N 30` sequential, first call after publish reported separately (warm-up); record `time_total`, bytes, gzip bytes; trivial request to swagger.json for the network floor | p50, p95, max, payload size recorded; p95 <= 2 s (Q6 proposal). Volumes from TC-B-05 |

**Extra:**
| TC-ID | Title | Pri | Steps | Expected |
|---|---|---|---|---|
| TC-S1-X01 | Parameter tampering | P2 | `?id=1`, `?name='; --`, `?pageSize=-1`, 8 KB query string, header injection attempts | Same 200 body as without parameters, no 5xx (no inputs exist, IDOR and injection n/a) |
| TC-S1-X02 | Path variants | P2 | `/v1/calculators/`, `/V1/Calculators`, `/v2/calculators`, `/v1/calculators/1`, `/v1` | 404 or platform default, no internals; record the behaviour of the trailing slash |
| TC-S1-X03 | Text edge and boundary values | P2 | Fixture F5: name 500 chars, description 1024, quotes and `":""` inside a name, accents, emoji, whitespace-only description | Values returned exactly; the `":""` inside a name is NOT turned into `null` (escaped in JSON); whitespace-only returned as is (not null); JSON stays valid |
| TC-S1-X04 | Content negotiation | P3 | `Accept: application/xml`, `text/html`; `Accept-Encoding: gzip` | JSON or a clean 406; no internals; gzip works if offered |
| TC-S1-X05 | Concurrency | P3 | 20 parallel GETs once (no cache at S1) | All 200, identical bodies |
| TC-S1-X06 | Determinism | P2 | 5 sequential calls, compare byte for byte | Identical (stable ordering, BR3) |
| TC-S1-X07 | Swagger schema vs contract | P3 | Read `swagger.json` | Field names and types equal the contract, every field has a description |
| TC-S1-X08 | Error log clean | P3 | Service Center Errors read only after the run | No new errors except the C3 ones |
| TC-S1-X09 | General log line | P3 | Read the "Catalogue built: C calculators ... ms" line | Counts equal the oracle; no personal data |

### S2 — Capabilities and KPIs (R1-AC1 lists, R1-AC2, R1-AC3, R1-AC4, BR2, BR3, BR7, Q16)
**Smoke:** TC-S2-SMK-01 re-run S1 smoke (SMK-01..05). TC-S2-SMK-02 a calculator known to have links shows non-empty `capabilities` and `kpis`. TC-S2-SMK-03 total number of capability items and KPI items equals the oracle counts (ora-2, ora-3 distinct).

**Core:**
| TC-ID | Title | Type | Pri | Steps | Expected |
|---|---|---|---|---|---|
| TC-S2-01 | Capabilities per calculator | Functional | P1 | `compare-catalog.ps1 -Level capabilities` vs ora-2 | Same ids and names per calculator (R1-AC1) |
| TC-S2-02 | KPIs per calculator | Functional | P1 | vs ora-3 | Same ids and names; source is PerformanceMetric through CalculatorPerformanceMetric (BR2) |
| TC-S2-03 | Order Name then Id, case-insensitive | Boundary | P1 | Fixture F1: two capabilities with the same name, one differing in case | Sequence equals oracle (BR3, R7) |
| TC-S2-04 | No capabilities or KPIs gives `[]` | Negative | P1 | F2 and natural calculators | `"capabilities":[]`, `"kpis":[]`, never missing (R1-AC2) |
| TC-S2-05 | Inactive link or child left out | Negative | P1 | F3: inactive link; inactive capability; inactive KPI | Not returned (R1-AC3, BR7) |
| TC-S2-06 | Missing capability or KPI name is `null` | Edge | P2 | Natural or fixture capability with empty Name (optional in model) and KPI with empty Name | `"name":null`, item still present (R1-AC4, CH3). NOT VERIFIABLE if no such record can be created |
| TC-S2-07 | Duplicate link gives one item | Edge | P1 | F3 duplicate active links (or natural duplicates from B-05) | Once per distinct id (Q16) |
| TC-S2-08 | No crossing between calculators | Functional | P1 | A capability and a KPI linked to two calculators | Appears under both, and under no other (assembly filter) |
| TC-S2-09 | Inactive calculator keeps its active children | Functional | P2 | F6 | Calculator returned with children (BR1, BR7) |
| TC-S2-10 | Only `id` and `name` in items | Contract | P2 | Key scan of items | Exactly two keys each (BR2, Q4, Q7) |
| TC-S2-11 | Regression bundle | Regression | P1 | Re-run S1-01, 02, 03, 04, 06, 08 and 10 | PASS as in S1 (no change to `CVP_ExternalInterface` after S1) |
| TC-S2-12 | Performance uncached | Performance | P2 | `perf.ps1 -N 30` | p95 <= 2 s; payload size recorded |

**Extra:** TC-S2-X01 one active and one inactive link on the same pair gives the item once. TC-S2-X02 capability name of 128 chars intact. TC-S2-X03 boundary of the tripwire: `CalculatorCatalog_MaxRecords` = number of capability links gives 500, = that number + 1 gives 200 (needs the largest level set higher; reset after). TC-S2-X04 General log line counts equal the oracle.

### S3 — Transformations (R2-AC1, R2-AC6, R2-AC7, BR3, BR7, Q16 extended, Q17)
**Step 0 (lesson of DEF-02):** after the BL publish, the developer republishes `CVP_ExternalInterface`; QA checks Service Center > CVP_ExternalInterface > Dependencies shows no "(outdated)" and the General log line has the new counts, before any smoke.

**Smoke:** TC-S3-SMK-01 re-run S1 and S2 smoke. TC-S3-SMK-02 a calculator with transformations shows id, tag, name, description, numberFormat and `benchmarks` present. TC-S3-SMK-03 total transformation items equal the oracle (ora-4 distinct).

**Core:**
| TC-ID | Title | Type | Pri | Steps | Expected |
|---|---|---|---|---|---|
| TC-S3-01 | Transformation fields | Functional | P1 | `compare-catalog.ps1 -Level transformations` vs ora-4 | id, tag, name, description equal (R2-AC1) |
| TC-S3-02 | numberFormat | Contract | P1 | Every item | Never null; one of Currency, Decimal, Integer, Percentage; equals NumberFormat.Label (A13) |
| TC-S3-03 | Order Tag (empty first) then Id | Boundary | P1 | F1 tags empty, "A", "a"; natural data | Sequence equals oracle with empty Tag first, case-insensitive, ties by Id (BR3, Q17, A15) |
| TC-S3-04 | Inactive transformation or link left out | Negative | P1 | F3 | Not returned (R2-AC6, BR7) |
| TC-S3-05 | No transformations gives `[]` | Edge | P1 | F2 | `"transformations":[]` (R2-AC7) |
| TC-S3-06 | Duplicate transformation link | Edge | P1 | F3 | One item (Q16 extended, approved by the PO with spec v0.2, 2026-12-17) |
| TC-S3-07 | `benchmarks` placeholder | Contract | P2 | Every transformation | `"benchmarks":[]` present at S3 |
| TC-S3-08 | Empty description or tag | Edge | P2 | Natural or fixture | `null` (per ADR-03; spec R1-AC4 names only description and name of calculator, KPI, capability: result recorded and sent to the analyst) |
| TC-S3-09 | No crossing between calculators | Functional | P1 | A transformation under two calculators | Under both, none other |
| TC-S3-10 | Regression bundle | Regression | P1 | S1 and S2 core bundles | PASS |
| TC-S3-11 | Performance uncached (last uncached slice) | Performance | P1 | `perf.ps1 -N 30` | p95 <= 2 s; this is the uncached reference for S4 |

**Extra:** TC-S3-X01 Tag of 10 chars, name of 256 intact. TC-S3-X02 tags "a" and "A" tie broken by Id. TC-S3-X03 tripwire boundary on the transformations level. TC-S3-X04 mixed active and inactive link on one pair gives one item.

### S4 — Benchmarks and hardening (R2-AC2 to AC5, BR5, BR6, BR8, BR9, Q13, Q15, cache)
**Step 0 (lesson of DEF-02):** after the BL publish, the developer republishes `CVP_ExternalInterface`; QA checks Service Center > CVP_ExternalInterface > Dependencies shows no "(outdated)" and the General log line has the new counts, before any smoke.

**Smoke:** TC-S4-SMK-01 re-run S1 to S3 smoke. TC-S4-SMK-02 a transformation with benchmarks shows `conservative`, `likely`, `optimistic`. TC-S4-SMK-03 total benchmark items equal the oracle (ora-5). TC-S4-SMK-04 two calls within one minute return the same body and the second is faster (cache alive).

**Core:**
| TC-ID | Title | Type | Pri | Steps | Expected |
|---|---|---|---|---|---|
| TC-S4-01 | All active rows per pair | Functional | P1 | `compare-catalog.ps1 -Level benchmarks` vs ora-5 | Every active row of each calculator x transformation pair, three values each (R2-AC2, BR5, BR9) |
| TC-S4-02 | Inactive benchmark left out | Negative | P1 | F4 | Not returned (R2-AC3) |
| TC-S4-03 | No active row gives `[]` | Edge | P1 | F4 pair without rows | `"benchmarks":[]` (R2-AC4, BR8) |
| TC-S4-04 | Value 0 returned as 0 | Boundary | P1 | F4 row with zeros | `0` for each, key present, not null (R2-AC5, T2) |
| TC-S4-05 | Empty decimal | Boundary | P2 | F4 row with empty decimals | `0`, not null or missing (A14, T8) |
| TC-S4-06 | Values as stored | Data | P1 | All benchmark values vs oracle | Equal within 1e-8, no rounding, no scaling, `numberFormat` label alongside (BR6, T7) |
| TC-S4-07 | Several rows per pair, ordered by row Id | Boundary | P1 | F4 pair with 3 rows | All three, in ascending row Id (BR9, BR3, Q15); items carry no id (contract) |
| TC-S4-08 | Pair scoping | Security-like | P1 | F4: row for calculator A x T; T under calculator B; row with empty CalculatorId or TransformationId; row for a pair whose link or transformation is inactive | Shown only under A; never under B; null-FK rows and inactive-pair rows never returned, no error (BR5, R2-AC6) |
| TC-S4-09 | Q13 percentage scale | Data | P1 | `ora-q13.sql` vs API values of Percentage transformations vs the statement in `docs/calculators-api-v1.md` | API equals stored values; the doc states the scale that the data shows; mixed scale = finding (BR6) |
| TC-S4-10 | Consumer documentation | Documentation | P2 | Read `docs/calculators-api-v1.md` against observed behaviour | URL, GET only, no auth, null and `[]` rules, 500 body, versioning, 5-minute freshness, scale (Q13), Q15 note (benchmarks without id; the calculators read the first row whether active or not, R3), volumes. Statements equal what the tests observed |
| TC-S4-11 | Cached response time | Performance | P1 | `perf.ps1 -N 50` inside one 5-minute window after a warm call | p95 <= 300 ms client side; record the server time from the Service Center integration log |
| TC-S4-12 | Cache lifetime | Functional | P1 | The developer deactivates one `QA-AIPI5-` benchmark at a known time (manual 4b); poll every 30 s | Old body until the cache expires; new body visible by 5 min 30 s at the latest (T9). QA records the first poll showing the change |
| TC-S4-13 | Errors and kill switch with cache | Negative | P1 | After a cached 200: kill switch False, then True; wait over 5 min, tripwire (C3a), reset | Kill switch gives 500 immediately while cached; tripwire 500 after expiry; after reset 200 (failure not cached) |
| TC-S4-14 | Performance uncached (cold) and Q6 record | Performance | P1 | `perf.ps1 -Cold -N 6` with 5 min 30 s spacing (runs in the background, about 30 min, alone) | Max of 6 cold calls <= 2 s as upper bound for p95, together with S3-11 (same queries plus one). Payload size and volumes recorded in the Q6 table. The N is small and said so |
| TC-S4-15 | Full regression | Regression | P1 | S1 to S3 core and R10 smoke | PASS |
| TC-S4-16 | Tripwire headroom | Data | P2 | Largest level (probably benchmarks) vs 10000 | Documented headroom; flag if above 50% |

**Extra:**
| TC-ID | Title | Pri | Steps | Expected |
|---|---|---|---|---|
| TC-S4-X01 | 20 parallel cached calls | P3 | once | All 200, identical, p95 within target |
| TC-S4-X02 | Stampede at expiry | P3 | 10 parallel calls right after expiry | All 200, no 500 |
| TC-S4-X03 | Decimal extremes | P3 | Natural or fixture large and 8-digit-fraction values | Exact within 1e-8 (R2-AC5, BR6) |
| TC-S4-X04 | Negative values | P3 | If any exist | Returned with sign |
| TC-S4-X05 | Inactive calculator with benchmarks | P2 | F6 | Calculator and benchmarks returned (BR1, BR5) |
| TC-S4-X06 | Several front-end servers | P3 | 20 calls spread over 10 minutes | If bodies differ, differences vanish within 5 min (T9); documented |
| TC-S4-X07 | Tripwire boundary at benchmarks level | P3 | MaxRecords = count and count + 1 | 500 then 200; reset |
| TC-S4-X08 | Swagger completeness | P3 | `swagger.json` | Schema and descriptions include the scale and freshness |

## 4. Automation
No Playwright UI scenario and no `visual-scenario.json`: the feature has no screen. Everything below lives in `projects/ai-platform-integration/features/AIPI-5-calculators-api/qa/` and is written at baseline time (task 0.3 follow-up); raw responses go to `evidence/private/<run>/` (git ignores `**/evidence/private/`), only summaries (counts, status, timings, hashes) go to `evidence/results.jsonl` and §5.

| File | Purpose |
|---|---|
| `qa/lib.ps1` | `Invoke-Api` (curl.exe wrapper: status, headers, body, `time_total`, size), `Write-Result` (append PASS/FAIL line to `evidence/results.jsonl` as each case ends), forbidden-words scan |
| `qa/smoke-s1.ps1` .. `smoke-s4.ps1` | The smoke cases of each slice |
| `qa/core-s1.ps1` .. `core-s4.ps1`, `qa/extra.ps1` | Core and extra cases |
| `qa/compare-catalog.ps1 -Level calculators\|capabilities\|kpis\|transformations\|benchmarks` | Builds the expected tree from the oracle CSVs and compares it with the API JSON (ids, names, order, nulls, numeric tolerance 1e-8); prints the first differences |
| `qa/security.ps1` | C2 verbs, tampering, HTTP, CORS, forbidden words, key whitelist |
| `qa/perf.ps1 -N n [-Cold]` | Sequential timing, p50 / p95 / max, bytes, gzip bytes, network floor from `swagger.json` |
| `qa/cache.ps1` | Polling for TC-S4-12, TC-S4-13 |
| `qa/c3.ps1` | Interactive: prompts "set property to X, press Enter", then calls and checks the exact 500 body, then verifies the reset |
| `qa/regression-r10.ps1` | ConnectedInsights with key / without / wrong key; ValueFramework 404; Calculators 200 |
| `qa/oracle/ora-0-tables.sql` .. `ora-5-benchmarks.sql`, `ora-survey.sql`, `ora-q13.sql` | SQL Sandbox queries (below) |
| `qa/run-oracle.ps1` | Runs the oracle files with `node tools/browser/sqlrun.js <moduleId> <file.sql> --out evidence/private/oracle --name <prefix>`, one login (session in `.auth/`), and records `MAX(UpdatedOn)` before and after |
| `qa/test-data.md` | Every record created, with purpose and cleanup state |

**SQL oracle (SQL Sandbox, SELECT/WITH only; `sqlrun.js` refuses anything else).** The physical tables are `OSUSR_<id>_<Entity>`: `ora-0` finds them through `sys.tables` (Dev is expected to be SQL Server; adapt if not) and the module id for `sqlrun.js` is confirmed first (568 was used for SBX-001; *unverified* for these tables). Logic only, written independently from the aggregates:
```sql
-- ora-1 calculators (BR1, BR3): all rows
SELECT c.Id, c.Name, c.Description, s.Label AS Status, c.Is_Active, c."Order"
FROM Calculator c LEFT JOIN CalculatorStatus s ON s.Id = c.CalculatorStatusId
ORDER BY c."Order", c.Name, c.Id;
-- ora-2 capabilities (BR7, Q16 distinct, BR3)
SELECT DISTINCT cc.CalculatorId, k.Id, k.Name
FROM CapabilityCalculator cc JOIN Capability k ON k.Id = cc.CapabilityId
WHERE cc.Is_Active = 1 AND k.Is_Active = 1
ORDER BY cc.CalculatorId, k.Name, k.Id;
-- ora-3 same with CalculatorPerformanceMetric / PerformanceMetric
-- ora-4 transformations (Q16 distinct, Q17: empty Tag first)
SELECT DISTINCT ct.CalculatorId, t.Id, t.Tag, t.Name, t.Description, nf.Label
FROM CalculatorTransformation ct JOIN Transformation t ON t.Id = ct.TransformationId
JOIN NumberFormat nf ON nf.Id = t.NumberFormatId
WHERE ct.Is_Active = 1 AND t.Is_Active = 1
ORDER BY ct.CalculatorId, t.Tag, t.Id;
-- ora-5 benchmarks (BR5, BR9): only pairs that are active transformations of the calculator
SELECT b.Id, b.CalculatorId, b.TransformationId, b.Conservative, b.Likely, b.Optimistic
FROM TransformationBenchmark b
WHERE b.Is_Active = 1 AND b.CalculatorId IS NOT NULL AND b.TransformationId IS NOT NULL
  AND EXISTS (SELECT 1 FROM CalculatorTransformation ct JOIN Transformation t ON t.Id = ct.TransformationId
              WHERE ct.CalculatorId = b.CalculatorId AND ct.TransformationId = b.TransformationId
                AND ct.Is_Active = 1 AND t.Is_Active = 1)
ORDER BY b.CalculatorId, b.TransformationId, b.Id;
```
The survey query counts per entity (total, active) and uses `GROUP BY ... HAVING COUNT(*) > 1` for duplicate links and for pairs with several benchmark rows. `ora-q13` returns `MIN`, `MAX` and counts of the three value columns for Percentage transformations. A zero decimal and an empty decimal are both 0 in OutSystems; the survey also lists `IS NULL` counts so A14 is checkable.

**Independence of the oracle:** it is the only source of expected values. If it disagrees with the API and the SQL is wrong, the SQL is fixed and the case re-run; the API is never used to "correct" the oracle.

### Parallel and sequential
Parallel allowed: oracle runs with R10 regression (different resources, read only). Sequential only: C3, cache, performance, anything that changes a site property.

## 4b. Manual test script (developer)
What automation cannot do or must not do without you. About 20 minutes in total, spread over the slices.
- [ ] **Before S2:** create the fixtures in `qa/test-data.md` that natural data does not cover (Backoffice Value Framework screens and Benchmarks app), prefix `QA-AIPI5-`, calculators `Is_Active = False`. Some states (duplicate links, empty Capability name, empty CalculatorId on a benchmark, no status) may not be creatable through the screens: tell QA which ones, they are then reported NOT VERIFIABLE.
- [ ] **During S1, S2 (tripwire boundary) and S4:** set the site properties in Service Center on QA's "go" (section 1.3) and reset them; confirm the reset value on screen. Or approve QA doing it (the Service Center write is not read only).
- [ ] **S4 cache test (TC-S4-12):** deactivate one `QA-AIPI5-` benchmark when QA says "now" and tell QA the time.
- [ ] **Valid test API key for ConnectedInsights:** give QA a Dev key (AppId and Key) through the environment variables `CVP_QA_APPID` and `CVP_QA_APPKEY` for the R10 regression. Never paste it into files.
- [ ] **CORS from the real skill runtime:** call the endpoint from the Claude skill (server side) in Dev and confirm it works with CORS Deny (design 6; a browser would be blocked, which is intended).
- [ ] **Swagger and documentation page** read for sense and spelling (`.../rest/Calculators/`), and the Q13 percentage scale statement against what the Benchmarks app shows.
- [ ] **Consumer sanity:** hand the S4 payload to the skill owner (Giuliano or the consumer) once and confirm they can parse it without a second JSON decode and that benchmarks without an id are acceptable (Q15).
- [ ] **Giuliano:** confirm the `ValueFramework` stub deletion (R9) is the agreed outcome and nobody called it.
- [ ] **After the run:** cleanup of the QA fixtures (deactivate), check both site properties are at default.

### 4b-S1. Manual script after S1 (what automation did not cover)
- [ ] **DEF-01 CORS:** open the REST API `Calculators` in Service Studio (Cross-Site Requests) and decide: fix the setting (then QA re-runs TC-S1-13) or accept `Access-Control-Allow-Origin: *` and change spec 7, design 6 and ADR-01. Check also whether the environment adds the header globally.
- [ ] **Swagger and doc page:** read `.../rest/Calculators/` and `swagger.json` for sense and spelling (all properties have a description; QA did not judge the wording).
- [ ] **Real consumer:** call the endpoint from the Claude skill runtime in Dev (server side): 200, parses without a second JSON decode, `null` for missing text is acceptable, `[]` lists are empty until S2.
- [ ] **BR5 question to the PO** (observation 2 in section 6): 90 of 179 active benchmark rows have no matching active calculator-transformation link and will not be returned.
- [ ] **Fixtures** before S2, S3 and S4: see `qa/test-data.md` (duplicate and mixed links, zero and multi-row benchmarks, texts at the limit, empty tag); calculators `QA-AIPI5-...` inactive.
- [ ] **First call after a long idle** (for example tomorrow morning): note the time (the first call after the publish was 3.2 s).
- [ ] **Giuliano:** confirm the ValueFramework stub removal is the agreed outcome (nobody called it: it never returned data and now answers 404).

### 4b-S3. Manual script M-S3-ORDER (developer, Dev only; QA reads the result with `qa/s3.js`)
Needed because no calculator has more than one transformation. Use one test calculator and active transformations that already exist (tags `TR.<n>`), through the existing calculator maintenance screens or the data tools you normally use. Note the ids and clean up afterwards (inactivate or delete the test links).
1. Link one calculator to the active transformations with tags **TR.2, TR.9, TR.10, TR.100** (any order of creation). Expected API order: TR.2, TR.9, TR.10, TR.100 (text order would put TR.10 and TR.100 first).
2. If you can create fixtures (F1/F3, Dev only): empty tag first; `tr.3` and `TR.3` (case-insensitive tie, by Id); `TR.03` with `TR.3` (numeric tie, by Id); `TR.` after the numbered `TR.<n>`; `AB.1` after all `TR.*`; the same transformation linked twice (one item); one inactive link and one inactive transformation (not returned).
3. Tell QA "fixtures ready" with the calculator id; QA calls the API and compares with the oracle order, then you remove the fixtures.
Not testable without those: empty tag, no-number tag, case ties, duplicates, inactive link or transformation (S3-03, 04, 06, 08 tag, X02, X04).

### 4b-S4. Manual script F4 (developer, Dev only; QA re-runs `qa/s4.js core` and compares in a few minutes)
No tester record was created (QA has no write path). Use one test calculator `QA-AIPI5-BENCH` (Is_Active = False is fine: BR1 returns it) linked to active transformations, through the Benchmarks and Value Framework screens or the data tools you normally use. Note ids in `qa/test-data.md`.
1. Pair A: **one row 0 / 0 / 0** (R2-AC5, BR8). Expected API: `0` numbers, never null.
2. Pair B: **three active rows** with different values (create them in the order 2nd, 1st, 3rd): all three returned, in ascending row Id (BR9, Q15), items without id.
3. Pair C: one **inactive** row next to **two active** rows: only the active ones (R2-AC3).
4. Pair D: a row with a **negative** value and one with **8 decimals** (BR6).
5. Pair E: a row with an **empty decimal** if the screen allows it (A14: expected 0).
6. Pair F: a row with empty CalculatorId or TransformationId, if possible: never returned, no 500.
7. The **same transformation** also linked to a second calculator with different rows: each shows only its own (already shown naturally, optional).
8. **Cache data-edit (S4-12):** when QA says "now", deactivate one of these rows, tell QA the time; QA polls every 30 s and reports the first poll that shows the change (expected within 5 min 30 s).
9. Tell QA "fixtures ready" with the calculator id; afterwards deactivate everything (soft delete).
Manual M-S3-ORDER (section 4b-S3) stays open for S3-03 (R15).

## 4c. Regression
`projects/ai-platform-integration/regression.md` is empty today. After S1 the scenarios below are re-run for every later slice and for any feature that touches `CVP_ExternalInterface` or `CVP_CalculatorCatalog_BL`.

| Module in the touch list | Scenarios re-run | Result |
|---|---|---|
| CVP_ExternalInterface (S1 only; shared with Giuliano) | `qa/s1.js core` (R10 part: ConnectedInsights 3 methods with key / without key / wrong key; ValueFramework 404; Calculators 200 without key) and static `oml query` of the REST APIs | PASS 2026-12-17 (v123) |
| CVP_CalculatorCatalog_BL (S1 to S4) | `qa/s1.js smoke` and `qa/s1.js core` against `qa/run-oracle.js`; `qa/c3.js` for C3; S2 and S3 compare scripts later | S1 PASS 2026-12-17 (BL v2) except DEF-01 |
| CVP_ExternalInterface, CVP_CalculatorCatalog_BL (S4, BL v5) | `qa/s4.js all` (needs oracle: `ORA_DIR=oracle-s4 node qa/run-oracle.js 555`, all five levels; smoke, benchmarks vs ora-5, isolation, Q13, R10, S1 verbs/HTTP, cached perf N=50), `qa/s4cache.js` (kill switch with warm cache, tripwire, reset; resets both site properties), `qa/s4poll.js` plus `qa/sclog.js` (cache lifetime from the General log), `qa/s4cold.js` (cold calls); S1, S2, S3 scripts re-run | S4 PASS 2026-12-17 (BL v5), see section 5 |
| CVP_VF_Calculator_CS, CVP_VF_Relationships_CS, CVP_VF_Capability_CS, CVP_VF_BusinessPerformance_CS, CVP_VF_Transformation_CS, CVP_System_CS, CVP_Benchmark_CS (read only, no change) | Not changed by this feature; when another feature changes one of them, run the oracle compare of the matching level | not run |

**Proposed lines for `projects/ai-platform-integration/regression.md` (proposal only, file not edited):**
```
| CVP_ExternalInterface | features/AIPI-5-calculators-api/qa/regression-r10.ps1 (ConnectedInsights with / without / wrong key, ValueFramework stub gone, Calculators 200 without key; needs CVP_QA_APPID and CVP_QA_APPKEY env vars) | AIPI-5 | R10 regression, BR4 independence of authentication |
| CVP_ExternalInterface | features/AIPI-5-calculators-api/qa/security.ps1 (verbs, tampering, HTTP, CORS, forbidden words, key whitelist) | AIPI-5 | C2, C3 body, BR4, error masking |
| CVP_CalculatorCatalog_BL | features/AIPI-5-calculators-api/qa/smoke-s4.ps1 (runs smoke S1 to S4) | AIPI-5 | R1-AC1, R2-AC2, cache alive |
| CVP_CalculatorCatalog_BL | features/AIPI-5-calculators-api/qa/core-s1.ps1 .. core-s4.ps1 with compare-catalog.ps1 against qa/oracle/*.sql (SQL Sandbox) | AIPI-5 | R1-AC1..AC4, R2-AC1..AC7, BR1..BR9; numbers depend on live Dev data, the oracle is re-run each time |
| CVP_CalculatorCatalog_BL | features/AIPI-5-calculators-api/qa/c3.ps1 (tripwire and kill switch, then reset) | AIPI-5 | C3; changes site properties, reset required |
| CVP_CalculatorCatalog_BL | features/AIPI-5-calculators-api/qa/perf.ps1 and cache.ps1 | AIPI-5 | Q6 targets, 5-minute cache |
```

## 5. Verification Results
### S0 baseline (run 2026-12-17, Dev, before S1; read-only)
Script: `qa/baseline-s0.js` (Node; reads the key from `~/.claude/tools/browser/config.env`, never prints or saves it; 14 GET calls in one run). Summary without secrets: `evidence/baseline-s0.json`. Raw bodies/headers (key redacted): `evidence/private/s0/` (git-ignored). Static: `evidence/baseline-ei-describe.txt`.
Versions at baseline: **CVP_ExternalInterface published v122** (2026-12-15, giuliano.da_silva); **CVP_CalculatorCatalog_BL published v2** (2026-12-17, paulo.resende).
Deviation from the plan: the key came from `config.env` (`ConnectedInsights_API_appid` / `_key`, AppId CINavigator) instead of `CVP_QA_APPID` / `CVP_QA_APPKEY`; auth headers are `CVP_AppId` / `CVP_AppKey`. Wrong-key case = valid AppId + wrong key.

| TC | Result | Evidence (summary) |
|---|---|---|
| TC-B-01 ConnectedInsights | PASS | With key: all 3 GET return **200**, `Content-Type: text/plain; charset=utf-8`, body is a JSON **array** (not JSON-in-string). CustomerStories 14 items, 40179 B, 16.5 s (first call, cold); CompetitiveLandmines 24 items, 20270 B, 1.7 s; BusinessUseCases 12 items, 10719 B, 4.5 s. Item keys per method in the json (e.g. CustomerStories: AccountName, CalloutList, CapabilityList, ChallengeList, CommonAccountName, Country, CustomerStoryURL, Id, IndustrySector, IndustryVertical, IsGlobal, OperationSize, QuotesList, Region, ResourcesList, Status, StoryDescription, StoryTitle). Canonical hashes (prefix): 522384d6ae75 / c0a0eb4e22ae / 0edc4b341375. **Without key and with wrong key: HTTP 500**, `application/json`, 105 B, body `{"Errors":["Invalid authentication, credentials may have expired or been deactivated."],"StatusCode":500}` (refused, but as 500 not 401: matches the KB; S1-16 must expect 500, not 401/403). |
| TC-B-02 ValueFramework stub | PASS (recorded) | Without key: 500 with the InvalidAPIKey body (105 B). **With a valid key: 500, 71 B, `{"Errors":["OnAuthentication action not implemented"],"StatusCode":500}`**. So the stub never returns data, even with a valid key (its OnAuthentication is empty). Swagger `.../ValueFramework/swagger.json`: 200, one path `/BusinessValueCalculatorsGetActiveList`, no definitions. S1-17 target: after S1 this URL must be 404. |
| TC-B-03 Calculators absent | PASS | `GET .../rest/Calculators/v1/calculators`: **404**, IIS HTML page (text/html), no data. Also `.../Calculators/swagger.json`: 500 IIS HTML (not found), so S1-SMK-06 baseline is "not 200". |
| TC-B-04 Static baseline | PASS | `evidence/baseline-ei-describe.txt`, v122: REST APIs `ConnectedInsights` (Authentication Custom, SSL, CORS Allow, docs Yes, Send Default Values off (DontSend), callback OnAuthentication, 3 GET) and `ValueFramework` (same settings, 1 GET, OnAuthentication present). Note: `ConnectedInsights` has CORS **Allow**; the new API must stay Deny (TC-S1-13). |
| TC-B-05 Oracle and survey | PASS (completed 2026-12-17 after S0) | `qa/oracle/ora-0..5`, `ora-survey.sql`, `ora-q13.sql` written and validated in the SQL Sandbox (module 555, SQL Server; physical tables resolved through `ossys_Entity`, for example `OSUSR_r39_Calculator`, `OSUSR_09f_ProductCapability1` for Capability, `OSUSR_y8h_Transformation`, `OSUSR_mxi_TransformationBenchmark`). The Sandbox grid truncates at 100 rows: `qa/run-oracle.js` pages with OFFSET/FETCH. Volumes (Q6): calculators 222 (147 active), capability links 56, KPI links 53, transformation links 143, transformations 197, benchmarks 201 (179 active, 89 returned by the BR5 rule). Largest level 222 vs tripwire 10000: headroom 2.2 %. Cross-checks equal. Details in `qa/test-data.md`. |
| TC-B-06 Q13 percentage scale | PASS | 155 active Percentage rows, values 0.5 to 100, every row has a value above 1: the stored scale is **whole percent** (5 means 5 %). No mixed scale. |
| TC-B-07 Fixture plan | PASS | `qa/test-data.md`: natural data covers calculators (empty name, description, status; ties; inactive); fixtures still needed for duplicate and mixed links, zeros, multi-row pairs, texts at the limit, empty tag. |

Baseline S0 result: B-01 to B-07 PASS (B-05 to B-07 closed on the S1 run day).

### S1 execution (Dev, 2026-12-17 about 12:03 to 12:20 UTC; CVP_ExternalInterface v123 published 11:56Z, CVP_CalculatorCatalog_BL v2)
Run order: smoke (all PASS) then core, then extra; C3 last (changes site properties). One sequential run, no parallel run, no load test. Scripts in `qa/` (`s1.js`, `c3.js`, `lib.js`, `run-oracle.js`), results line by line in `evidence/results.jsonl` (the file also holds superseded FAIL lines from script bugs, explained there). Raw bodies under `evidence/private/` (git-ignored). Oracle: SQL Sandbox, taken minutes before the API calls; `MaxUpdatedOn` and all counts identical before and after the run. Service Center (Dev) read and two site properties changed and reset (see `qa/test-data.md`). No secret written anywhere.

| TC | Class | Result | Evidence (summary) |
|---|---|---|---|
| S1-SMK-01 | smoke | PASS | 200, `application/json; charset=utf-8`, 66049 B, typed object (no JSON-in-string), `calculators` is an array |
| S1-SMK-02 | smoke | PASS | 222 items = oracle 222 |
| S1-SMK-03 | smoke | PASS | every item has exactly `id,name,description,status,isActive,capabilities,kpis,transformations`, in that order; the three lists are `[]` in all 222 |
| S1-SMK-04 | smoke | PASS | POST gives 405, 73 B |
| S1-SMK-05 | smoke | PASS | ConnectedInsights with key 200; ValueFramework URL 404 |
| S1-SMK-06 | smoke | PASS | `swagger.json` 200, one path `/v1/calculators`; doc page 200 |
| S1-01 | core | PASS | 222 of 222 calculators equal the oracle on id, name, description, status label, isActive (whitespace-normalised); none extra or missing |
| S1-02 | core | PASS | id sequence equals the oracle `ORDER BY Order, Name, Id`; natural data has 5 shared Order values and 10 Order+Name ties, so the tie-break by Id is exercised. Case-only name ties not present naturally (would need F1) |
| S1-03 | core | PASS | 75 inactive calculators returned (BR1); 4 with `status: null`; labels Idea 74, Draft 79, Production 47, Deprecated 12, "Marked for Deletion" 6 |
| S1-04 | core | PASS | T1 holds: no `":""` in the raw body; 5 names and 83 descriptions are `null` (equal the oracle), keys present |
| S1-05 | core | PASS (static plus indirect, not by run) | BL v2 flow: list only appended to; Send Default Values on; live body shows `[]` for empty lists, so an empty catalogue serialises as `{"calculators":[]}`. A real empty catalogue cannot be produced in shared Dev |
| S1-06 | core | PASS | no headers, bogus `CVP_AppId`/`CVP_AppKey` and a bogus Basic header give byte-identical 200 bodies (T4) |
| S1-07 | core | PASS | POST, PUT, PATCH, DELETE (bodies `{}` and `{"id":1}`) and TRACE give 405; HEAD gave 405 through the test client; OPTIONS 200 with empty body; oracle counts and `MaxUpdatedOn` unchanged |
| S1-08 | core | PASS | C3a tripwire (`CalculatorCatalog_MaxRecords` = 1): 500 on the first call after the change, 101 B, body exactly `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}`, `application/json`; no forbidden words; Error log holds message, module `CVP_ExternalInterface`, stack and request URL; General log holds "Catalogue level Q1 (calculators) reached CalculatorCatalog_MaxRecords..." (T3 holds) |
| S1-09 | core | PASS | C3b kill switch (`Calculators_IsEnabled` = False): same 500 and same body on the first call; ConnectedInsights stayed 200 during it |
| S1-10 | core | PASS | both properties reset with "Use Default" (values 10000 and True verified in Service Center); next call 200, body byte-identical to the pre-test body (failure not cached, no S1 cache) |
| S1-11 | core | PASS with observation | 404 body is the IIS stock page (heading "Server Error", no path, stack or module); 405 body `{"Message":"The requested resource does not support http method 'POST'."}`; 500 body exact generic JSON; no `Server` or `X-Powered-By` header. The plan's word list matches the IIS heading "Server Error": the list is too broad for the stock page (spec gap 7d). 1.Q: whether `OnResponse` runs on error responses cannot be told from the bodies (none holds `":""`); harmless either way |
| S1-12 | core | PASS | `http://` gives 403 Forbidden, no data (refusal, T6: spec wording "refused" is right) |
| S1-13 | core | **FAIL (DEF-01)** | `Access-Control-Allow-Origin: *` on GET with an `Origin` header and on the OPTIONS preflight (also on `swagger.json`); none without `Origin`. Model value is `Restrict` |
| S1-14 | core | PASS | only the contract keys appear in the tree; no audit, user or precision field |
| S1-15 | core | PASS | published v123 read with `oml query`: `Calculators` = Authentication None, SSL, Internal Access No, CORS Restrict, docs Yes, Send Default Values Send, only `OnResponse`, one GET `/v1/calculators`; `Calculators_IsEnabled` present; `ConnectedInsights` unchanged vs v122; `ValueFramework` API gone. Output in `evidence/s1-ei-v123-describe.txt` |
| S1-16 | core | PASS | ConnectedInsights with key: CustomerStories 14 items (40179 B, same as baseline), CompetitiveLandmines 24 (20270 B), BusinessUseCases 12 (10719 B), all 200 JSON arrays; without key and with a wrong key: 500 with the baseline body (not 401, as in the baseline) |
| S1-17 | core | PASS | `ValueFramework/BusinessValueCalculatorsGetActiveList`: 404 without key and with key; its `swagger.json` not 200; Calculators 200 without key |
| S1-18 | core | PASS (small sample) | 10 sequential GETs: min 231, median 243, max 313 ms (p95 313 ms, target <= 2000); 66049 B; gzip 12384 B; network floor (swagger.json) about 210 ms. First call after the publish was 3.2 s (developer's smoke, cold start). N = 10 instead of 30 by instruction |
| S1-X01 | extra | PASS | `?id`, SQL-injection `?name`, `?pageSize=-1`, header injection: same 200 body; a 4 KB query string gets an IIS stock 404 (no 5xx) |
| S1-X02 | extra | PASS | `/v1/calculators/`, `/v1/Calculators`, `/V1/calculators` all 200 (platform is case-insensitive, trailing slash accepted); `/v2/calculators`, `/v1/calculators/1`, `/v1` 404 |
| S1-X03 | extra | NOT VERIFIABLE | needs fixtures F5 (500/1024 chars, quotes, emoji, whitespace-only) |
| S1-X04 | extra | PASS | `Accept: application/xml` gives 406 JSON; `text/html` gives 200 JSON; no internals |
| S1-X05 | extra | NOT RUN | 20 parallel calls skipped: no load test |
| S1-X06 | extra | PASS | 5 sequential bodies byte-identical |
| S1-X07 | extra | PASS | swagger lists the six structures; all properties have a description |
| S1-X08 | extra | PASS | Error log: only entries caused by the tests |
| S1-X09 | extra | PASS | "Catalogue built: 222 calculators, 0 capability links, ..." equals the oracle |

**S1 totals:** 33 cases: 6 smoke (6 PASS); 18 core (17 PASS, 1 FAIL); 9 extra (7 PASS, 1 NOT VERIFIABLE, 1 NOT RUN). Plus S0 closure B-05 to B-07 (3 PASS).

**Acceptance criteria and rules covered by S1:**
| Item | Status | Evidence |
|---|---|---|
| R1-AC1 (own fields; lists come in S2) | PASS | S1-01, S1-02, SMK-01..03 |
| R1-AC2 (empty lists are `[]`) | PASS for S1 (all lists are `[]` and present) | SMK-03; the real content test is S2-04 |
| R1-AC3 | NOT IN S1 | S2 |
| R1-AC4 (empty name/description is null) | PASS | S1-04 |
| R1-AC5 (no calculators gives 200 and empty list) | PASS by static analysis plus indirect evidence only | S1-05 |
| C1 / BR4 (no credentials) | PASS | S1-06 |
| C2 (read only) | PASS | S1-07 |
| C3 (500 without internal details, exact body) | PASS | S1-08, 09, 10, 11 |
| BR1 (all calculators) | PASS | SMK-02, S1-03 |
| BR3 (order Order, Name, Id) | PASS | S1-02, X06 |
| Security (HTTPS, CORS Deny, key whitelist) | HTTPS PASS, key whitelist PASS, **CORS FAIL** | S1-12, 14, 13 |
| R10 regression | PASS | S1-16, S1-17, SMK-05 |
| Q14 | PASS | S1-14 |
| Q6 (S1 part) | PASS (small sample) | S1-18, TC-B-05 |

### S2 diagnosis (Dev, 2026-12-17 about 12:36 to 12:45 UTC; BL v3 published 12:35:13, CVP_ExternalInterface v123 unchanged) - S2 tests NOT run, blocked
Result: **S2 is not testable yet. Cause: `CVP_ExternalInterface` still runs against the OLD `CVP_CalculatorCatalog_BL` (marked "outdated" in Service Center). It needs a 1-Click Publish after BL v3.**
| Check | Evidence | Finding |
|---|---|---|
| API after the publish | GET `/v1/calculators`: 200, 66049 B, 222 calculators, 0 capabilities, 0 KPIs in all (12:36:24Z) | Identical to S1 |
| General log (Service Center, Dev) | Lines at 12:35:37, 12:35:38, 12:35:43, 12:35:54, 12:36:23 (after BL v3 at 12:35:13): "Catalogue built: 222 calculators, 0 capability links, 0 KPI links, 0 transformations ..." | v3 builds that text from `GetCalculatorCapabilities.List.Length`; v2 had it as a literal. Both print the same text, so the line alone cannot tell the versions apart; it only shows the counts are 0 |
| Error log | No new error after 12:13 (C3 runs). No exception from the BL | Not an exception |
| Service Center, module `CVP_ExternalInterface`, tab Dependencies | Producer `CVP_CalculatorCatalog_BL (CVP Core REST)` shows **(outdated)**; Status "This Module has outdated dependencies. You should publish it to avoid running outdated code." Last published 11:57:05 | **Root cause**: the strong reference is bound to the BL version the EI was published against (v2) |
| Versions (`oml studio versions`) | BL published v3 (12:35:01 uploaded, 12:35:13 deployed); EI published v123 (11:56:38) | EI was not republished after BL v3 |
| Oracle ora-2 / ora-3 re-run (SQL Sandbox module 555) | Capabilities: 56 active links, 48 distinct pairs with an active capability, 48 calculators. KPIs: 53 active links, 53 pairs, 53 calculators (d1.sql counts: cpm 53/53, pm 34/34, cc 56, join 48) | The data exists, so "0 links" is not the data. (A first oracle run gave empty KPI rows because the Sandbox session had expired; a re-login fixed it. Lesson: `run-oracle.js` does not detect an expired session, check the row count against `d1.sql`) |
| Published BL v3 read-only (`oml describe/flow`) | `GetCalculatorCatalog`: Q2 = CapabilityCalculator only with Capability, where both Is_Active = True, group by CalculatorId/CapabilityId/CapabilityName; Q3 same with PerformanceMetric; assembly: per calculator ListClear, loop capability/KPI lists with `CalculatorId = Calculator.Id`, ListAppend, ListDuplicate, assigned to the item; General-log line with the real list lengths | Filters, joins, Group By and assembly look correct and match the oracle logic. No defect found in v3 by static reading |
Minimal fix (recommendation for the developer, not applied): republish `CVP_ExternalInterface` (1-Click Publish in Service Studio, no change needed), or "Publish All Consumers" on the BL module page in Service Center. Then check that the dependency is no longer "(outdated)", call the API, and look for a General-log line with non-zero counts (expected 48 capability links and 53 KPI links: Q2 and Q3 are grouped, so the log counts distinct pairs, not the 56 raw link rows). Say "published" and QA runs the S2 smoke and core cases.
Process note: `06-implementation.md` says "`CVP_ExternalInterface` is not touched by S2". True for the model, but a changed producer behind a strong reference still needs the consumer republished. Add "republish the consumer" to the S2/S3/S4 publish steps.
Evidence (private, no secrets): `evidence/private/s2diag/` (Service Center General and Errors lists, BL page and EI Dependencies screenshots, d1.sql counts). BL v3 was pulled read-only to the session scratchpad.

### S2 execution (Dev, 2026-12-17 12:46 to 12:55 UTC; BL v3, CVP_ExternalInterface v123 republished by the developer, no model change) - run sequential, one oracle refresh first
Pre-check: Service Center EI > Dependencies: producer `CVP_CalculatorCatalog_BL` no longer "(outdated)" (0 occurrences of "outdated" on the page). General log 12:46:12: "Catalogue built: 222 calculators, 48 capability links, 53 KPI links, 0 transformations, 0 benchmarks in 0 s" = oracle distinct pairs (TC-S2-X04). Evidence `evidence/private/s2diag/after/`. Oracle refreshed (ora-1 222, ora-2 48, ora-3 53). Script `qa/s2.js` (results in `evidence/results.jsonl`).
| TC | Result | Evidence |
|---|---|---|
| SMK-01a..d (200 JSON 70149 B, count 222 = oracle, S1 keys unchanged, POST 405, ConnectedInsights 200, ValueFramework 404) | PASS | results.jsonl |
| SMK-02 non-empty lists (48 calculators with capabilities, 53 with KPIs) | PASS | |
| SMK-03 totals 48 = ora-2, 53 = ora-3 | PASS | |
| S2-01 capabilities per calculator, ids, names and sequence, all 222 | PASS | |
| S2-02 KPIs per calculator (PerformanceMetric), all 222 | PASS | |
| S2-03 order Name then Id, case tie | PARTIAL: sequence equals oracle, but every calculator has at most 1 capability and 1 KPI, so the in-list order and F1 (case tie) are NOT VERIFIABLE | needs fixture F1 plus a calculator with several links |
| S2-04 no links gives `[]`, never null or missing (174 and 169 calculators) | PASS | |
| S2-05 inactive link or child | PARTIAL: inactive child PASS naturally (56 active links, 48 pairs returned: the 8 links without an active capability are left out); inactive link and inactive KPI NOT VERIFIABLE (cc 56/56 and cpm 53/53 active, pm 34/34 active) | needs F3 |
| S2-06 null child name | NOT VERIFIABLE (no empty capability or KPI name exists) | needs a fixture |
| S2-07 / Q16 duplicate links give one item | NOT VERIFIABLE (no duplicate active link exists; no repeated id in any list; DISTINCT/Group By is correct by static reading of Q2/Q3) | needs F3 |
| S2-08 no crossing, F7 (13 distinct capabilities, 8 shared by several calculators, 13 different lists; 11 distinct KPIs) | PASS | |
| S2-09 inactive calculator keeps active children (4 = oracle 4) | PASS | |
| S2-10 items have exactly `id`, `name` (101 items) | PASS | |
| BR7 / BR2 | PASS (BR7 verified for the inactive-child half only, see S2-05) | |
| S2-11 regression S1 core (S1-01, 02, 03, 04, 06, 07, 12, 14, 16, 17, 18) | PASS. S1-11 (stock IIS 404 heading) and S1-13 (CORS, DEF-01 accepted) same as S1 | results.jsonl |
| C3 tripwire (MaxRecords=1) and kill switch (IsEnabled=False): exact 500 body, no internal details, ConnectedInsights 200 during it; both reset by Use Default (10000 / True), API 200, body identical to before | PASS (TC-S1-08, 09, 10) | |
| S2-12 performance, 10 sequential GETs: min 262, median 336, max 383 ms, p95 383 <= 2000; payload 70149 B (S1 66049 B); first call after the republish 2.8 s (developer) | PASS | |
| R10 ConnectedInsights with the key (200: 14, 24, 12 items; no key and wrong key 500 with baseline body), ValueFramework 404 | PASS | |
| X01 (F3) | NOT VERIFIABLE | |
| X02 | PARTIAL (longest name 36 chars; 128 needs F5) | |
| X03 / X04 | X04 PASS (General log line equals the oracle); X03 not applicable to S2 | |
| X06 determinism, 5 calls | PASS | |
Count: 20 PASS, 3 PARTIAL, 3 NOT VERIFIABLE (S2-06, S2-07, X01), 0 new FAIL (the S1-13 FAIL is the accepted DEF-01).

### S3 execution (Dev, 2026-12-17 about 14:00 to 14:12 UTC; BL v4 published 13:51Z with ListSort natural tag order, CVP_ExternalInterface republished 13:53:25) - sequential run
Step 0: Service Center EI > Dependencies shows no "(outdated)" (0 occurrences); General log 13:53:44: "Catalogue built: 222 calculators, 48 capability links, 53 KPI links, 143 transformations, 0 benchmarks" (= SQL distinct active pairs 143, d2.sql). Evidence `evidence/private/s3diag/`. Oracle: ora-4 (143 rows, run 12:04) and ora-1..3 (12:48) reused: the SQL Sandbox answered about 100 times slower, so the refresh was not finished; totals were re-checked with `d2.sql` (143 active links = 143 distinct pairs = 143 after the NumberFormat join) and the API equals them. Script `qa/s3.js`; oracle order computed in JS from the spec (independent of the BL).
| TC | Result | Evidence |
|---|---|---|
| SMK-01a..c (200, 91753 B, 222 = oracle, S1 keys, capabilities 48, KPIs 53, POST 405, ConnectedInsights 200) | PASS | results.jsonl |
| SMK-02 item keys id, tag, name, description, numberFormat, benchmarks | PASS | |
| SMK-03 143 items = ora-4 = SQL (F25: none lost by the NumberFormat Only With) | PASS | |
| S3-01 id, tag, name, description, numberFormat equal ora-4 for all 222 calculators | PASS | |
| S3-02 numberFormat never null (Percentage, Integer, Decimal) | PASS | |
| **S3-03 natural order (BR3/CH17), R15 ListSort comparer** | **NOT VERIFIABLE on live data**: no calculator has more than one transformation (143 links on 143 calculators, one each; all 196 active tags are `TR.<n>`; no empty tag). Per-calculator order is the only order the API exposes, so the ListSort result cannot show. The list equals the oracle trivially | manual script M-S3-ORDER |
| S3-03b QA oracle key on the 129 live tags: numeric order, differs from text order | PASS (tests the QA key only, not the BL) | |
| S3-04 inactive link or transformation left out | NOT VERIFIABLE (all 143 links active; the 1 inactive transformation has no link); API = SQL distinct active pairs shows no wrong inclusion | F3 |
| S3-05 `[]` for calculators without transformations (79); two calculators with different lists (F7) | PASS | |
| S3-06 / Q16 duplicate transformation link | NOT VERIFIABLE (143 links = 143 pairs) | F3 |
| S3-07 `benchmarks` is `[]` in all 143 items | PASS | |
| S3-08 empty description is null (137 = oracle 137); empty tag | PASS for description; empty tag NOT VERIFIABLE (none exists) | |
| S3-09 no crossing; 143 links use 129 distinct transformations (14 shared by several calculators) and each appears exactly under its oracle calculators (S3-01) | PASS | |
| S3-10 regression: S2 bundle (smoke and core, 48/53 items), S1 core, C1, C2, C3 tripwire (MaxRecords=1) and kill switch with exact 500 body, both reset (10000, True), API 200 and identical body | PASS (S1-11 stock 404 heading and S1-13 CORS DEF-01 same as before) | |
| S3-11 performance, 1 warm-up then 10 GETs: min 458 / median 476 / max 519 ms, p95 519 <= 2000; payload 91753 B (S2 70149 B). S2 bundle run: p95 1058 ms (one slow sample) | PASS | |
| R10 ConnectedInsights with the key (200: 14, 24, 12; no key and wrong key 500 baseline), ValueFramework 404 | PASS | |
| Q4 tripwire isolated | NOT RUN: Q1 (222) reaches MaxRecords before Q4 (143) at any value up to 222 | general tripwire passed |
| X01 (10-char tag, 256-char name) | PARTIAL: longest natural tag 6, name 96 | F5 |
| X02 tags "a" vs "A"; X04 mixed active and inactive link | NOT VERIFIABLE | F1, F3 |
| X06 determinism | PASS | |
Count (S3 only): 14 PASS, 1 PARTIAL, 6 NOT VERIFIABLE (S3-03, S3-04, S3-06, X02, X04, empty-tag part of S3-08), 1 NOT RUN, 0 new FAIL. S2 and S1 re-runs: no new failures.
Note: the S3 run above was valid for BL v4 (payload 91753 B). BL v5 (S4) was published at 14:36Z; a later re-run of `qa/s3.js` shows TC-S3-07 as FAIL only because benchmarks are now filled (89 items): superseded, not a defect. The ora-1 oracle file was corrupted once by a stalled paging run (36540 rows) and regenerated (222 rows); the S3 results were re-confirmed with it (smoke and S1-01/02/04 PASS).
**R15 answer:** whether `ListSort` orders like the oracle for all calculators is **unproven**. For all 222 calculators the lists equal the oracle, but every list has at most one item, so any comparer passes. The BL key (reviewed by hand in Review 5) is untested at runtime.

### S4 execution (Dev, 2026-12-17 about 14:58 to 15:40 UTC; BL v5 published, CVP_ExternalInterface republished) - sequential runs, no parallel run except the 20-call burst of TC-S4-X01
Step 0: the General log line after the republish reads "Catalogue built: 222 calculators, 48 capability links, 53 KPI links, 143 transformations, **179 benchmarks**" (new BL code is live behind the EI; the old line had 0 benchmarks). The log count 179 equals the SQL count of the Q5 filter (active rows, both FK set; `qa/oracle/ora-s4-counts.sql`): **F39 PASS**. Oracle refreshed fully (`ORA_DIR=oracle-s4 node qa/run-oracle.js 555`: ora-1 222, ora-2 48, ora-3 53, ora-4 143, ora-5 89 rows). Scripts `qa/s4.js`, `qa/s4cache.js`, `qa/s4poll.js`, `qa/s4cold.js`, `qa/sclog.js`; results line by line in `evidence/results.jsonl`; raw data in `evidence/private/s4/` (git-ignored). No secret written.
Run hygiene (lesson): the SQL Sandbox session had expired, so `run-oracle.js` silently reused stale page files (an early "ora-5: 89 rows" was a stale file, and a stale ora-4 page overwrote `ora-4-transformations.all.json` with 53 rows). Fixed by `node ~/.claude/tools/browser/shot.js <SQL url> --relogin`; every oracle file used below was re-created after the re-login and checked against `ora-s4-counts.sql`. Another run-oracle process (not started by QA) wrote the same files in parallel and was left alone; QA used a separate folder (`oracle-s4`).

| TC | Class | Result | Evidence (summary) |
|---|---|---|---|
| S4-SMK-01 (S1-S3 smoke part) | smoke | PASS | 200, 98,242 B, 222 calculators = ora-1, key set unchanged, capabilities 48, KPIs 53, transformations 143 = oracle, POST 405, ConnectedInsights 200 |
| S4-SMK-02 | smoke | PASS | benchmark item keys exactly `conservative,likely,optimistic` (no id, Q15) |
| S4-SMK-03 | smoke | PASS | 89 benchmark items = ora-5 (89, restricted to Q4 pairs) |
| S4-SMK-04 | smoke | PASS | three calls give the same body (sha 8c868a4b0b8e); repeats 249 and 257 ms |
| S4-01 (R2-AC2, BR5, BR9) | core | PASS | 143 transformation items, 89 pairs with one row each: count, order and the three values equal ora-5 for every pair; no oracle pair missing in the API, no extra item |
| S4-02 (R2-AC3) | core | PASS on live data | 16 inactive benchmark rows belong to active links; those 16 pairs have no active row, and the API shows `[]` for all 16 (`ora-s4-inactive.sql`). No inactive row leaks. The F4 fixture (inactive row next to active rows of the same pair) was not created |
| S4-03 (R2-AC4, BR8) | core | PASS | 54 transformation items without an active row return `"benchmarks":[]` (key present, never null); includes the 16 pairs above |
| S4-04 (R2-AC5 zero) | core | **NOT VERIFIABLE** | no active row holds a 0 (SQL: 0 of 179); needs F4 |
| S4-05 (A14 empty decimal) | core | **NOT VERIFIABLE** | no active row holds a NULL decimal (0 of 179); needs F4. The API typing is proven for the 267 present values: numbers, never string or null |
| S4-06 (BR6 values as stored) | core | PASS | all 267 values equal ora-5 within 1e-8; raw body: 267 numeric tokens, 0 strings, 0 null, 0 scientific notation. Raw tokens keep 8 decimals (`45.00000000`, `0.15` style values appear as `0.15000000`): valid JSON numbers, compare numerically (T7; the line TC-S4-06b says "trimmed", which is wrong, see results.jsonl note) |
| S4-07 (BR9, Q15 order) | core | **NOT VERIFIABLE** | 0 pairs have more than one active row (max 1); needs F4 |
| S4-08 (BR5 isolation, F24) | core | PASS (isolation), fixtures not created | 13 transformations are linked to several calculators; 11 of them have rows and show **different rows per calculator**; each calculator shows only its own rows (0 leaks). The other 90 of 179 active rows (pair is not an active link) never appear (observation 2 stays for the PO). Empty-FK rows: none exist among active rows (SQL: 0) |
| S4-09 (Q13) | core | PASS | 81 Percentage items with rows, 243 values, min 0.5, max 100, 81 of 81 items hold a value above 1: **whole percent**, equal to the stored values, no conversion; Integer 7 rows, Decimal 1 row. Matches `docs/calculators-api-v1.md` |
| S4-10 (doc vs behaviour) | core | PASS with notes | URL, GET only, no auth, null and `[]` rules, 500 body, 5 min cache, kill switch, Q13 and Q15 statements equal what was observed. Notes for 4.D1 below |
| S4-11 (cached p95 <= 300 ms) | core | **FAIL (target), see DEF-03** | 50 sequential cached GETs, two runs: min 229 / median 269 / p95 346 / max 432 ms and min 232 / median 284 / p95 394 / max 517 ms. Network floor from this machine (swagger.json): median 215 to 218 ms, p95 244 to 310 ms. Server share is small (about 50 to 70 ms median). Payload 98,242 B (gzip 16,742 B) |
| S4-12 (cache lifetime) | core | PASS (lifetime), data-edit variant NOT VERIFIABLE | polling every 10 s: one build at 15:00:46 and the next at 15:05:49 (General log), about **5 min**, all calls in between served from the cache. Editing a QA benchmark needs the developer (manual script F4) |
| S4-13 (kill switch, tripwire, recovery) | core | PASS, with a finding | kill switch with warm cache (entry age 55 s): 500 after 352 ms, exact generic body, ConnectedInsights 200; reset to True: 200, body identical. Tripwire (`CalculatorCatalog_MaxRecords` = 1): 500 **at once** (entry age 140 s), exact body, no internal detail; General log "Catalogue level Q1 (calculators) reached CalculatorCatalog_MaxRecords..."; reset by Use Default (10000 and True read back): 200 at once (failure not cached), next call 279 ms (cache re-armed). **Finding:** changing a site property of the BL module flushes the BL cache immediately, so the tripwire does not need the 5-minute wait the review expected (Review 6, "Cache"); the EI property (kill switch) does not flush it. The wait-over-5-minutes variant was therefore not needed and not run |
| S4-14 (cold calls) | core | PASS | cache miss (rebuild) client side, 4 samples: 666 ms (after the tripwire reset), 731 ms (poll at expiry), 1701 ms and 768 ms (qa/s4cold.js, one call every 5 min 10 s; the series was stopped after two samples by instruction); range 666 to 1701 ms, median about 750 ms, all well under the 2 s bound. N is small: a bound, not a p95. The 3.2 s after a publish is the platform start, not a miss | |
| S4-15 (regression S1-S3 + R10) | core | PASS | `s1.js core`, `s2.js all`, `s3.js all`: all PASS except three known or stale lines (S1-11 IIS stock 404 heading, S1-13 DEF-01 accepted, S1-14 stale whitelist superseded by S1-14r PASS) and S3-07 (the S3 placeholder check "benchmarks must be []", obsolete). ConnectedInsights 200 with key (14, 24, 12 items), 500 baseline body without key and with a wrong key, ValueFramework 404, verbs 405, http 403 |
| S4-16 (tripwire headroom) | core | PASS | largest level is Q1 = 222 of 10,000 (2.2 %); Q5 reads 179 of 10,000 (1.8 %) |
| S4-X01 (20 parallel cached) | extra | PASS | all 200, one distinct body; latency rises with concurrency: median 1.1 to 1.2 s, p95 1.2 to 1.7 s (under the 2 s bound) |
| S4-X03 / X04 | extra | NOT VERIFIABLE (X03 partial) | max value 100, min 0.15, 8 decimals present; no negative value, no extreme value (F4) |
| S4-X05 (inactive calculator with benchmarks) | extra | NOT VERIFIABLE | none of the 75 inactive calculators has benchmarks (F6/F4) |
| S4-X06 (several front ends) | extra | NOT RUN | every Error log line came from one server (E3RFX-DV5JXG); only one front end seen |
| S4-X02, X07 | extra | NOT RUN | stampede at expiry and tripwire boundary at the benchmark level were not run (no change to Dev data or properties beyond the C3 pair) |
| S4-X08 (swagger completeness) | extra | PARTIAL | `swagger.json` lists `TransformationBenchmarkSTRUCT` with `conservative`, `likely`, `optimistic` ("as stored"); it does not say whole percent or the 5-minute freshness (the consumer doc does). MINOR, see observation 6 |

**S4 totals (35 cases):** 4 smoke (4 PASS); 16 core (11 PASS, 1 FAIL target (DEF-03, MINOR), 3 NOT VERIFIABLE (S4-04, 05, 07), S4-12 data-edit variant NOT VERIFIABLE, S4-14 PASS | cache miss (rebuild) client side, 4 samples: 666 ms (after the tripwire reset), 731 ms (poll at expiry), 1701 ms and 768 ms (qa/s4cold.js, one call every 5 min 10 s; the series was stopped after two samples by instruction); range 666 to 1701 ms, median about 750 ms, all well under the 2 s bound. N is small: a bound, not a p95. The 3.2 s after a publish is the platform start, not a miss |); 8 extra (1 PASS, 3 NOT VERIFIABLE, 1 PARTIAL, 3 NOT RUN). Service Center (Dev) read (General and Errors, read only) and two site properties changed and reset (see `qa/test-data.md`).

**Acceptance criteria and rules after S4:**
| Item | Status | Evidence |
|---|---|---|
| R2-AC2 (every active row with three values) | PASS | S4-01, SMK-03 |
| R2-AC3 (inactive row left out) | PASS (live data: 16 inactive rows) | S4-02 |
| R2-AC4 (no row gives `[]`) | PASS | S4-03 |
| R2-AC5 (value 0 returned as 0) | NOT VERIFIABLE (no zero in the data); typing proven for 267 values | S4-04, S4-06 |
| BR5 (pair calculator x transformation, active only) | PASS (isolation, 11 shared transformations with different rows); empty-FK and inactive-pair fixtures not created | S4-08 |
| BR6 (values as stored, Q13) | PASS | S4-06, S4-09 |
| BR8 (no row `[]`, stored 0 is 0) | `[]` PASS, 0 NOT VERIFIABLE | S4-03, S4-04 |
| BR9 (several active rows all returned) | NOT VERIFIABLE (max 1 row per pair) | S4-07 |
| Q15 (benchmark items without id, row Id order) | items without id PASS; order NOT VERIFIABLE | SMK-02, S4-07 |
| Cache (5 min, errors not cached, kill switch before the cache) | PASS | S4-12, S4-13, SMK-04 |
| Q6 / NFR | volumes recorded; cached p95 above the 300 ms proposal (DEF-03); uncached under 2 s | S4-11, S4-14, S4-16 |

**Q6 table for docs 4.D1 (measured in Dev, from the QA machine, 2026-12-17):**
| Item | Value |
|---|---|
| Rows per level | calculators 222; capability items 48 (56 active links); KPI items 53; transformation items 143; benchmark items returned 89 (179 active rows read by Q5, 90 not shown because the pair is not an active link) |
| Payload | 98,242 B uncompressed; 16,742 B with `Accept-Encoding: gzip` |
| Cached call (50 sequential, two runs) | median 269 and 284 ms; p95 346 and 394 ms; max 432 and 517 ms. Network floor of this machine 215 to 218 ms median |
| 20 parallel cached calls | median 1.1 to 1.2 s; p95 1.2 to 1.7 s |
| Cache miss (rebuild) | cache miss (rebuild) client side, 4 samples: 666 ms (after the tripwire reset), 731 ms (poll at expiry), 1701 ms and 768 ms (qa/s4cold.js, one call every 5 min 10 s; the series was stopped after two samples by instruction); range 666 to 1701 ms, median about 750 ms, all well under the 2 s bound. N is small: a bound, not a p95. The 3.2 s after a publish is the platform start, not a miss |
| First call after a publish | 3.2 s (developer, S1) and 2.8 s (S2): platform start, not a cache miss; not re-measured |
| Cache | 5 min per front end (measured about 5 min 3 s, build to build); a BL site property change flushes it at once |
| Headroom vs 10,000 (tripwire) | largest level 222 (2.2 %) |

Notes for the consumer doc (4.D1, not edited by QA): (a) replace "cold start about 3 s, a single sample" with the measured cache-miss times above, and say the 3 s case is the first call after a publish; (b) state the payload (98 kB, about 17 kB gzipped) and the volumes; (c) the raw values carry 8 decimals (`45.00000000`), already said ("compare numerically"); (d) a Backoffice edit can take up to 5 minutes to show: measured lifetime agrees; the data-edit case itself was not run; (e) a change of a BL site property is not a Backoffice edit and clears the cache at once (operations note, not for consumers).

## 6. Defects
| ID | Severity | Element | Description | Expected vs actual |
|---|---|---|---|---|
| DEF-01 | MAJOR | REST API `Calculators` (CVP_ExternalInterface v123), setting Cross-Site Requests = Restrict | The environment answers `Access-Control-Allow-Origin: *` to any request that carries an `Origin` header, and to the OPTIONS preflight, although the model value is `Restrict` ("Deny"). `ConnectedInsights` (Allow) answers the same, so no runtime difference between the two settings was seen. The CORS Deny mitigation of ADR-01 / design K8 does not hold at runtime | Expected (spec 7, design 6, TC-S1-13): no `Access-Control-Allow-Origin` header. Actual: `*` (evidence: S1-13 line in `evidence/results.jsonl`, command `curl.exe -i -H "Origin: https://evil.example" <url>`). The data is public by BR4 and no credentials or cookies are involved, so the practical exposure is that any web page can read the catalogue from a browser; the cause may be an environment-level setting, not the model. Decision for the developer and the architect: check the setting in Service Studio, or accept `*` and correct spec, design and ADR-01 |
| DEF-02 | MAJOR (process, not code) | Publish procedure S2, `CVP_ExternalInterface` (strong reference to `CVP_CalculatorCatalog_BL`) | After BL v3 (S2) was published, the EI was not republished: Service Center showed the producer as "(outdated)" and the API still returned empty `capabilities` and `kpis` (222 calculators, 66049 B) | **CLOSED 2026-12-17 12:47Z.** The developer republished `CVP_ExternalInterface` (1-Click Publish, no model change, still v123). Re-test: dependency no longer "(outdated)"; General log "48 capability links, 53 KPI links"; API 70149 B with lists equal to ora-2 and ora-3 (S2 execution above). **Lesson: after every BL publish (S3, S4 too) the developer must republish `CVP_ExternalInterface`; QA checks the Dependencies tab for "(outdated)" first.** |
| DEF-03 | MINOR | Cached response time, REST API `Calculators` (TC-S4-11) | Cached GETs from the QA machine: p95 346 and 394 ms (two runs of 50), max 517 ms; the proposed target in the plan was p95 <= 300 ms. About 215 ms of that is the network floor of this machine (swagger.json median 215 to 218 ms), so the server share is about 50 to 70 ms at the median. The 300 ms figure is a design proposal, not a spec requirement (spec 8 sets no target until Q6 is answered) | Expected p95 <= 300 ms client side. Actual p95 346 to 394 ms. Proposal: the PO and developer accept "p95 below 500 ms from outside the datacentre" and state it in the consumer doc, or measure from a server in the same region |

**DEF-01 decision:** **Accepted by Paulo Resende (developer), 2026-12-17, in conversation.** Why: the data is public by BR4, the endpoint uses no credentials or cookies, so a browser on any origin can read only what any caller can read anyway. CORS is not counted as a mitigation (design v0.5, ADR-01). TC-S1-13 expected result changes to "Allow-Origin `*` is accepted" once the spec note is added. Status: Accepted (not fixed).

Observations (no defect, for the analyst and the team):
1. **Spec wording 7d:** the forbidden-words list is mine; the stock IIS 404 page contains the heading "Server Error". Confirm the definition of "no internal details".
2. **BR5 and the data (for S4, PO question):** 90 of the 179 active benchmark rows (50 %) have a calculator and transformation pair that is not an active calculator-transformation link, so the API will not return them. Confirm this is the intended meaning of BR5.
3. **Platform behaviour:** `/v1/Calculators`, `/V1/calculators` and a trailing slash also return 200 (case-insensitive). Document the canonical URL for consumers.
4. **Log volume:** every call writes a General log line "Catalogue built ..." (no cache until S4). Consider the volume once the consumer polls.
5. **Cold start:** the first call after a publish took 3.2 s (developer's smoke); later calls 230 to 310 ms. Test the first call after an idle night in the S4 cold-run (TC-S4-14).

5. (S4) Observation 2 still stands: 90 of 179 active benchmark rows are not returned because the pair is not an active calculator-transformation link. Confirm BR5 with the PO.
6. (S4) `swagger.json` describes benchmark values only as "as stored": it does not say whole percent or the 5-minute freshness. Optional improvement of the structure descriptions.
7. (S4) A site property change of the BL (`CalculatorCatalog_MaxRecords`) flushes the BL cache at once (tripwire 500 at entry age 140 s). Review 6 expected the cached 200 to survive until expiry. Harmless and good for operations; document it.
8. (S4) `run-oracle.js` does not detect an expired SQL Sandbox session and silently reuses stale page files (found twice: a stale 89-row ora-5 and a stale 53-row ora-4 overwrite). Add a freshness check (modification time of the page json). Another process wrote the same oracle files at the same time: do not run two oracle refreshes together.
9. (S4) Only one front-end server (E3RFX-DV5JXG) appeared in the logs, so the per-front-end cache difference (T9) could not be seen.
10. (S4) The log line says "in 0 s": too coarse to read the server time of a rebuild; the client side time of a cache miss is the only measure (Q6).

## 7. Exit Assessment
**S4 (benchmarks + cache, BL v5 + EI republished), 2026-12-17: READY WITH RISKS (acceptable for the slice, decision for the developer).** No BLOCKER or MAJOR defect open (DEF-01 accepted, DEF-02 closed); one new MINOR (DEF-03: cached p95 346 to 394 ms against a 300 ms proposal, network dominated).
**Waiver (2026-12-17, Paulo Resende, developer, in conversation):** NOT VERIFIABLE accepted for fixtures F1, F3, F4, F5 and manual script M-S3-ORDER; R15 (natural tag order, ListSort) stays unproven at runtime and the F4 cases (S4-04, 05, 07, X03, X04, X05, data-edit S4-12) stay NOT VERIFIABLE. QA does not wait for fixtures. The manual scripts stay in 4b-S3 and 4b-S4 for later.
- Passed with live data: every benchmark item equals the independent oracle (89 rows, 267 values, order, no extra, no missing); R2-AC2, AC3 (16 inactive rows), AC4 (54 empty lists, 16 of them with only inactive rows); BR5 isolation (11 shared transformations with different rows, no leak); BR6 and Q13 (whole percent, equal to stored); cache (about 5 min measured, one rebuild per window, errors not cached, kill switch immediate with a warm cache, tripwire and recovery, log count 179 = SQL); R10 and S1 to S3 regression. Both site properties verified back at default (10000, True).
- **NOT VERIFIABLE (need the developer):** R2-AC5 and BR8 zero (S4-04), empty decimal A14 (S4-05), several rows per pair BR9 and Q15 order (S4-07), negative and extreme values (X03, X04), inactive row next to active rows of the same pair and empty-FK rows (S4-02, S4-08 fixtures), inactive calculator with benchmarks (X05), data-edit cache test (S4-12), and from earlier slices M-S3-ORDER (S3-03, R15 ListSort), F3 (S2-05, S2-07, S3-04, S3-06, X04), F1 (S2-03, S3-X02), F5 (S1-X03, S2-X02, S3-X01), S2-06. **Fixtures:** QA has no write path (the SQL Sandbox is SELECT only by design, `sqlrun.js` refuses anything else, and plan 1.5 gives fixture creation to the developer); no QA-AIPI5 record was created. The manual scripts M-S3-ORDER (4b-S3) and F4 (4b-S4) are ready.
- Risk if the fixtures are never run: the BL logic for zero, null decimal, several rows (order by row Id) and the ListSort tag order is proven only by static review (Reviews 5 and 6), not at runtime. The values pass through unchanged (Review 6), so the risk is low for zero, null and values, medium for the tag order.
- Cold call: cache miss (rebuild) client side, 4 samples: 666 ms (after the tripwire reset), 731 ms (poll at expiry), 1701 ms and 768 ms (qa/s4cold.js, one call every 5 min 10 s; the series was stopped after two samples by instruction); range 666 to 1701 ms, median about 750 ms, all well under the 2 s bound. N is small: a bound, not a p95. The 3.2 s after a publish is the platform start, not a miss
- Before "Done": the developer runs M-S3-ORDER and F4 (about 15 minutes) or records the waiver; decide DEF-03 and BR5 (observation 2) with the PO; the consumer doc 4.D1 gets the Q6 table above; rerun `qa/s4.js all` once after any fixture change.
**S3 (transformations, BL v4 + EI republished), 2026-12-17: ACCEPTED for what live data can show, with ONE open risk (R15, S3-03).** Fields, numberFormat, counts (143), `[]`, null description, `benchmarks: []`, no crossing, performance and the S1/S2 regression all pass; no new defect. The new natural-order code (ListSort with `BuildTransformationSortKey`) is untested at runtime because no calculator has two transformations. Recommended before S4 or "Done": the developer runs M-S3-ORDER (links two or more existing active transformations to one calculator in Dev; no new transformation is needed) and QA re-checks in a few minutes. If the developer waives it, record the waiver.

**S2 (capabilities and KPIs), Dev BL v3 + EI republished, 2026-12-17: can be ACCEPTED.** All 6 smoke and every core case that natural data allows pass (lists equal the independent oracle for all 222 calculators, `[]` for the rest, inactive child left out, no crossing, 2 keys per item, p95 383 ms, S1 regression, C3 tripwire and kill switch with reset, R10). Not verifiable for lack of fixtures: in-list order and case tie (F1, S2-03), inactive link and inactive KPI (F3, S2-05), duplicate links Q16 (F3, S2-07), null child name (S2-06), 128-char name (F5). Request F1, F3 and F5 from the developer before the full regression; these are risk-accepted for S2 if the developer agrees. S3 and S4 publish steps must include "republish `CVP_ExternalInterface` and check the Dependencies tab".

**S1 (walking skeleton), Dev v123 / BL v2, 2026-12-17: can be accepted with one MAJOR defect to decide (DEF-01).** All 6 smoke and 17 of 18 core cases pass; the content of all 222 calculators equals the independent SQL oracle (fields, order, status, null rewrite, empty lists); C1, C2, C3 and the R10 regression pass; both site properties are back at default and the API answers 200. The one failure is the CORS header (DEF-01): a hardening item that is not a functional blocker for S1, but the security statement in spec, design and ADR-01 is not true at runtime until the developer either fixes the setting or changes the statement. Not assessed here: S2 to S4 (child lists, benchmarks, cache) and the feature exit (extra cases, fixtures, Q6 targets for cached calls).
Test design status: 105 cases planned (80 smoke and core, 25 extra).

### Limits of the plan (untestable or only partly testable)
1. **R1-AC5 (no calculators):** cannot be produced in shared Dev. Static analysis plus indirect evidence only (TC-S1-05).
2. **Real database failure for C3:** simulated by the tripwire and the kill switch; a real timeout or database outage is not tested.
3. **Q16 for transformations** was approved by the PO with spec v0.2 (2026-12-17): TC-S3-06 and TC-S3-X04 expect "one item". No longer a limit.
4. **Performance targets** (p95 <= 2 s, <= 300 ms) are design proposals, not spec requirements (spec 8 sets no target until Q6 is answered). Results are a baseline until the PO confirms. The cold (uncached) p95 in S4 rests on six samples; it is a bound, not a statistic. Client-side times include the network from the tester's machine.
5. **Cache lifetime "<= 5 minutes"** is checked as "visible within 5 min 30 s", per front-end server; an exact upper bound cannot be proved.
6. **Fixtures that may not be creatable** (duplicate links, empty Capability name, benchmark with empty FKs, calculator without status): the SQL survey may find natural examples; otherwise those cases are NOT VERIFIABLE and the risk is stated in §5.
7. **Spec gaps found while designing tests (for os-analyst):** (a) R1-AC4 names description and name only, but ADR-03 also turns an empty transformation `tag` and description into `null` (TC-S3-08); (b) the spec says plain HTTP is "refused" while the platform may redirect (TC-S1-12 accepts a redirect without data; decide the wording); (c) no behaviour is defined for HEAD, OPTIONS and TRACE (recorded, not asserted); (d) "no internal details" has no objective definition: the forbidden-words list in `security.ps1` is my interpretation, to be confirmed; (e) spec v0.2 and tasks do not yet mention the deletion of the `ValueFramework` stub (design v0.3): tests TC-S1-SMK-05 and TC-S1-17 assume it is deleted in S1.
8. **No rate limit** exists (accepted risk, ADR-01): abuse protection beyond cache, tripwire and kill switch is not testable.
9. **SQL Sandbox table names and module id** are not verified (TC-B-05 step ora-0); DB engine and collation assumed SQL Server, case-insensitive (design R7).

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | Test design only; the model was not inspected for this file | | | |

# AIPI-5 — QA test data register

## Records created in Dev
None. S1 ran on natural Dev data only (the SQL Sandbox is read only and QA creates no records).

## Configuration touched in Dev (Service Center site properties, S1 C3 run, 2026-12-17 about 12:12 to 12:13 UTC)
| Property | Module | Default | Set to | Reset | Verified after |
|---|---|---|---|---|---|
| CalculatorCatalog_MaxRecords | CVP_CalculatorCatalog_BL | 10000 | 1 | Use Default (value 10000) | Service Center shows 10000 (Use Default disabled), API 200 |
| Calculators_IsEnabled | CVP_ExternalInterface | True | False | Use Default (value True) | Service Center shows True (Use Default disabled), API 200, body identical to the pre-test body |

## Natural edge cases found by `oracle/ora-survey.sql` (2026-12-17, Dev)
| Case | Count | Covers |
|---|---|---|
| Calculators total / active / inactive | 222 / 147 / 75 | BR1, S1-03 |
| Calculators without status | 4 | R1-AC4 status null (S1-03, S1-04) |
| Calculators with empty name | 5 | R1-AC4 name null |
| Calculators with empty description | 83 | R1-AC4 description null |
| Order values shared by several calculators / ties on Order+Name | 5 / 10 | BR3 ordering (S1-02) |
| Statuses | Idea 74, Draft 79, Production 47, Deprecated 12, Marked for Deletion 6, none 4 | S1-03 |
| Capability links (all active) / distinct capability items | 56 / 48; 8 active links point to 6 inactive capabilities | S2 R1-AC3 |
| KPI links (all active) | 53 | S2 |
| Transformation links (all active) / distinct | 143 / 143; transformations 197 (1 inactive) | S3 |
| Benchmark rows total / active / returned by the BR5 rule | 201 / 179 / 89 | S4 |
| Active benchmark rows whose pair is not an active calculator link | 90 (finding, see 05-test-plan §6) | S4 BR5 |
| Benchmark rows with an empty CalculatorId and TransformationId | 6 | S4-08 |
| Percentage rows (Q13) | 155, values 0.5 to 100 (whole percent) | S4-09 |

## Natural data does NOT cover (fixtures to request from the developer before S2/S3/S4)
| Fixture | Missing case | Needed by |
|---|---|---|
| F1 | Capability/transformation names and tags tied or differing only in case; empty Tag (0 exist) | S2-03, S3-03 |
| F3 | Duplicate active links (0 exist), a pair with one active and one inactive link (0), an inactive link to an active child | S2-05, S2-07, S3-04, S3-06 |
| F4 | Benchmark with zeros, with an empty decimal (0 and 0 exist), a pair with several active rows (0), a negative value (0), a row for a pair that is linked and inactive | S4-02, S4-04, S4-05, S4-07 |
| F5 | Texts at the limit (name 500, description 1024, quotes, emoji, whitespace-only); natural max name 74, description 568 | S1-X03, S2-X02, S3-X01 |
| Empty capability or KPI name | 0 exist (not creatable through screens, maybe) | S2-06 |
All fixture calculators `QA-AIPI5-...` with `Is_Active = False`. Cleanup: deactivate (soft delete).

## S4 run, 2026-12-17 (BL v5)
**Records created in Dev: none.** QA has no write path (SQL Sandbox is SELECT only; fixtures are created by the developer, plan 1.5). Fixtures F1, F3, F4, F5 and the empty-name capability or KPI were NOT created: the cases that need them are NOT VERIFIABLE (05-test-plan section 5, S4).

**Configuration touched in Dev (Service Center site properties, `qa/s4cache.js`, about 15:00 UTC):**
| Property | Module | Default | Set to | Reset | Verified after |
|---|---|---|---|---|---|
| Calculators_IsEnabled | CVP_ExternalInterface | True | False | Use Default | Service Center read back True, API 200, body identical |
| CalculatorCatalog_MaxRecords | CVP_CalculatorCatalog_BL | 10000 | 1 | Use Default | Service Center read back 10000, API 200 at once |

**Natural benchmark data (SQL, 2026-12-17, `oracle/ora-s4-counts.sql` and `ora-s4-inactive.sql`):** rows 201, active 179, Q5 filter 179 (= General log "179 benchmarks"), active with empty FK 0, inactive 22 (16 belong to active links, none of those pairs has an active row), active zero 0, active null decimal 0, negative 0, pairs with more than one active row 0, active links 143, inactive links 0. Returned by the API: 89 rows on 89 pairs (BR5: 90 active rows belong to pairs that are not active links).

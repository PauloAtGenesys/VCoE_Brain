# AIPI-5 — Code Review

Reviewer: os-reviewer (separate agent; real model inspected with `oml` only, read-only).
Reference documents: 01-spec.md v0.3 (Approved), 02-design.md v0.3 (Approved), ADR-01/02/03, 04-tasks.md (S1), 06-implementation.md, os-standards, team-conventions.md, knowledge-base/README.md.

---

## Review 1 — Slice S1, BL half (`CVP_CalculatorCatalog_BL`), staged, before install (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS
(no BLOCKER, no MAJOR. Condition: the developer must do merge-checklist item M5 (make `CatalogUnavailable` Public and give it a description) in Service Studio before publishing. Without it, task 1.7 cannot reference the exception, and that becomes a BLOCKER for the API half.)

### Scope and evidence
- Staged: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s1.staged.oml`
- Source: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.v1.oml`. Still the latest published version: `oml studio versions` = v1 only, published 2026-12-17 10:40 UTC by the developer. `oml studio tabs` = none open. `oml studio consumers` = 0.
- Spec applied: `projects/ai-platform-integration/features/AIPI-5-calculators-api/spec/s1-bl-spec.json`
- Commands run: `oml inspect`, `oml describe` (structures, action, exception, site property, producer `Calculator`/`CalculatorStatus`), `oml flow GetCalculatorCatalog`, `oml query` (attribute `NameInJSON` / `Description`, module description, `UserException` field list), `oml validate` (0 errors, 1 warning), `oml check` (1 low finding), `oml check --diff v1 staged` (introduced 0, fixed 0), and the `oml review` report (12 added, 0 removed, 1 changed; 1 risk: public action).

### Summary
The staged BL matches design §3/§4.2/§4.4 and the S1 rows of the spec and tasks. It has the six public structures with the correct types, lengths and camelCase JSON names, and a description on every structure and attribute. `GetCalculatorCatalog` has its final signature. The aggregate takes every calculator (BR1), sorts by Order, Name, Id, and takes Max Records from the site property. The tripwire logs and raises `CatalogUnavailable`, nothing queries the database inside the loop, and the General-log line holds no personal data. The open items are small: a tool gap on the user exception (Public and Description, to be set at merge), a missing module description, the log line in seconds instead of ms, two extra FK-type references (accepted), and stale feature-status documents.

### Spec / design conformance (S1, BL side)
| Item | Expected (spec / design) | Real staged model | Result |
|---|---|---|---|
| 6 structures, names, public | design §3, TC-INT-01 | `CalculatorCatalogSTRUCT`, `CalculatorSTRUCT`, `CalculatorCapabilitySTRUCT`, `CalculatorKPISTRUCT`, `CalculatorTransformationSTRUCT`, `TransformationBenchmarkSTRUCT`, all `public: true` | OK |
| Types / lengths | Id Long Integer; Name 500 / Description 1024 / Status 50; capability and KPI Name 128; Tag 10, Name 256, Description 1024, NumberFormat 50; benchmarks Decimal(37,8) | Same (`oml inspect`) | OK |
| JSON names | `calculators`, `id`, `name`, `description`, `status`, `isActive`, `capabilities`, `kpis`, `transformations`, `tag`, `numberFormat`, `benchmarks`, `conservative`, `likely`, `optimistic` | Same (`NameInJSON` on all 24 attributes) | OK |
| Descriptions | every structure and attribute | 6/6 structures, 24/24 attributes | OK |
| `GetCalculatorCatalog` signature | public, no inputs, output `CalculatorCatalog: CalculatorCatalogSTRUCT`, folder `CalculatorCatalogAPIs` | Same; description on the action and the output | OK (frozen from now on, see S2–S4 gate) |
| Aggregate `GetCalculators` (Q1) | Calculator with or without CalculatorStatus, no filter (BR1), sort Order, Name, Id, Max Records = site property | `Calculator with or without CalculatorStatus on Calculator.CalculatorStatusId = CalculatorStatus.Id order by Calculator.Order, Calculator.Name, Calculator.Id max Site.CalculatorCatalog_MaxRecords`, no filter | OK (BR1, BR3) |
| Tripwire | `Length = MaxRecords` → `LogMessage` + raise `CatalogUnavailable` with the fixed message | Same; the raise ends that path | OK (C3, BL side) |
| No query in the loop | design §4.2 | the For Each body is an Assign and `ListAppend` only | OK |
| General-log line | counts and duration, module `CalculatorCatalog`, no personal data | counts (child counts 0 in S1) + `DiffSeconds` "s" | OK, but in seconds (F3) |
| Fields mapped | Id, Name, Description, Status label, IsActive only | Same; no audit fields (CreatedBy/UpdatedBy) and no other attribute assigned | OK (spec §6, no personal data) |
| Child lists | `[]` in S1 | not assigned (empty lists) | OK (R1-AC1 shape, R1-AC2 shape) |
| R1-AC5 (no calculators) | 200 + empty list | For Each over an empty list leaves `Calculators` empty, then logs. Static analysis only (CH15) | OK |
| Null for empty text (CH11) | BL returns "", the API's `OnResponse` turns it into `null` (ADR-03) | Description = stored value; Status = "" when there is no status (with-or-without join). Nothing to do in the BL; the API half covers it | OK for the BL; checked in the S1 API review / QA |
| Business logic | mapping only (K4) | mapping only; no write, no transaction | OK |
| `CatalogUnavailable` | public user exception, with description (design §0, §4.4) | exists; **not Public, no description** (oml 2.6.0: `UserException` has only `Name`; confirmed with `oml query --fields UserException` and `oml spec exceptions`) | F1 |
| Site property | `CalculatorCatalog_MaxRecords`, Integer, 10000, description | Same | OK |
| References | weak, entities only; S1: `CVP_VF_Calculator_CS` (Calculator, CalculatorStatus) | that one, **plus** `CVP_VF_Channel_CS` (EngagementChannel, EngagementChannelType) and `CVP_VF_Journey_CS` (Journey, JourneyStage); (System) now also uses LogMessage, ListAppend | F4 (accepted) |
| Layering / cycle | no `CVP_Benchmark_BL`, `CVP_BenefitAnalysis_CS`; nothing references the BL | none of those; 0 consumers | OK |
| Outside the touch list | nothing else | `oml review`: 0 removed, 0 renamed; the only "changed" item is the (System) reference | OK |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F1 | MINOR (mandatory merge condition) | Correctness / Architecture | CVP_CalculatorCatalog_BL → `CatalogUnavailable` | The user exception is **not Public and has no description**, but the design says public (§0, §4.4). `oml` 2.6.0 cannot set either (tool gap, verified). **Effect on task 1.7:** `CVP_ExternalInterface` cannot reference it, so neither the kill switch nor the `AllExceptions` handler of §4.1 can raise it, and the 1.7 apply (`oml spec check --module`) fails. Inside the BL it works today: the tripwire raises it and any consumer's `AllExceptions` catches it. | The developer sets **Public = Yes** and the **Description** in Service Studio during this merge, before publishing (merge checklist M5). Suggested description is in `06-implementation.md`, manual step 1. After the publish, and before 1.7: pull the published v2 and confirm with `oml studio search CatalogUnavailable` (or with `oml spec check --module` on the 1.7 spec) that it is public. If it is not, stop: that is a BLOCKER for 1.7. Record the gap in `docs/oml-command-matrix.md` (F3 follow-up, governed PR). |
| F2 | MINOR | Maintainability | CVP_CalculatorCatalog_BL → module | The module has no Description (`oml check`: missing-description; `Root.Description = null`). It is a new Core module with public elements; consumers and the Architecture Dashboard need it. `oml` can set it (`module.description`). | Before install, add `"module": { "description": "Core read model of the calculator catalogue (AIPI-5, API v1). Read only: builds CalculatorCatalogSTRUCT for CVP_ExternalInterface.Calculators. No writes." }` to `s1-bl-spec.json`, re-apply from v1 and re-run `oml review` / `check --diff`. Or set it in Studio at merge (M6). |
| F3 | MINOR | Correctness (observability) / design conformance | `GetCalculatorCatalog` → `LogBuilt` | Design §4.2 asks for elapsed time "in <ms> ms". The model logs `DiffSeconds(...)` " s", an integer number of seconds, so most calls will log `0 s`, which is useless for the Q6 baseline. The deviation is documented (06, deviation 1), and the platform has no built-in millisecond difference. | Accept it, and correct design §4.2 to "in <s> s (integer seconds)" (editorial). QA takes durations for Q6 from the Service Center integration log (ms) of the REST call (design §14). The developer records the acceptance below. |
| F4 | MINOR (accepted, documentation only) | Architecture / touch list | References `CVP_VF_Channel_CS`, `CVP_VF_Journey_CS` | Not in the S1 reference list (design §0, task 1.3). They are **platform-required FK types** of `Calculator`: `JourneyEventId: JourneyStage Identifier`, `EngagementChannelId: EngagementChannel Identifier` (verified in the producer, published v83), plus their own FK types (`Journey`, `EngagementChannelType`). They are entity-only (weak) references to Core `_CS` modules of the **same app as `CVP_VF_Calculator_CS`** (CVP Core Value Framework, KB `00-landscape.md`), so there is no new app-level edge. Both are leaf master-data modules (KB), and the BL has 0 consumers, so no cycle is possible. | **Accept.** Add both to design §0 / 06 "references" as automatic FK-type dependencies, and expect the same in S2–S4 (for example `Transformation.JourneyStageId` → `CVP_VF_Journey_CS`, already present). Do not try to remove them (`removeUnusedDependencies` would break the entity import). |
| F5 | MINOR | Process / documentation | `00-feature.md` | The status is still "Spec v0.3 and design v0.3 approved", not `In development` (task 0.4 is To do), although S1 is staged. The parallel-work overlap rule depends on that status. Its touch list also still says "Additive only … ConnectedInsights and ValueFramework unchanged", which contradicts design v0.3 (ValueFramework stub deleted in S1). | Set `In development` and correct the touch-list row before install (or at the latest before the BL publish). |
| F6 | NIT | Maintainability | `GetCalculatorCatalog` → local `Item` | Generic name (baseline §2: meaningful local names). | Optionally rename it to `CalculatorItem` in S2, when the action is touched anyway. |
| F7 | NIT (note for S2) | Correctness (future) | `GetCalculatorCatalog` → `Item` reused across iterations | Safe in S1: only scalar fields are assigned, all overwritten each iteration. From S2, records with **list attributes** are reused: appending a record may share the nested list instance between appended items (*unverified* for the O11 generated code). If S2 fills `Item.Capabilities` in place (ListAppend / ListClear), every calculator could end up with the same or cleared children. | In S2, give each calculator a **newly built** list (for example, build into a local list that is assigned and then re-created, or append the calculator first and fill `CalculatorCatalog.Calculators[last].Capabilities`). Never `ListClear` a list that was already appended. QA: at least 2 calculators with **different** capabilities/KPIs (2.Q). S2 review will check it. |
| F8 | NIT | Documentation | `04-tasks.md` header; `01-spec.md` change history; `GetCalculatorCatalog` description | The 04-tasks header says design v0.3 "Draft, approval pending" (approved 2026-12-17). The spec v0.3 change-history row says "Pending: developer + PO" while the header says Approved. The action description says "In S1 only the calculator fields are filled". | Fix the two document headers (editorial). In S4, drop the "In S1 only…" sentence from the action description. That changes the description only, not the signature, so it needs no consumer refresh. |

Accepted without a finding:
- `oml review` risk / TrueChange warning rule 7 `PublicServerAction` on `GetCalculatorCatalog`: public on purpose (design §4.2, consumer `CVP_ExternalInterface`, same app). The action is read-only, returns no sensitive data (catalogue master data, no user ids) and has no inputs (no IDOR or injection surface). No role check is needed: BR4 / ADR-01 make the endpoint open.
- Logging with `LogMessage` (General log) instead of an activity-log entity (TC-OTHER-04, Observed): deviating from an Observed convention is INFO only, and the design chose it.
- The tripwire uses `=` rather than `>=`: design-exact and correct, because Max Records caps the length. A value of 0 or below fails safe (it raises).

### Security (os-standards §6)
No inputs, no Advanced SQL, no secrets, no personal data in the output or the log lines. The error message is fixed and generic. Read only, no transaction effect. Nothing to report.

### Performance (§4)
1 aggregate, no N+1, bounded by the site property, and the in-memory assembly is O(n). Only used attributes are fetched (the platform optimises server-side aggregates). One General-log line per call until the S4 cache: accepted in design §4.2 / ADR-01.

### S2–S4 gate (for the next reviews)
The signature of `GetCalculatorCatalog` (no inputs, output `CalculatorCatalog: CalculatorCatalogSTRUCT`) and the six structures must stay **identical** in S2–S4. Any change to them is a MAJOR finding (it forces a republish of `CVP_ExternalInterface`). The reviewer compares them with `oml describe` against this S1 version.

### Merge checklist for the developer (Service Studio Compare-and-Merge, BL)
The diff must show **only**:
- M1. **Added**, 6 public structures with the attributes above (24 attributes, JSON names set): `CalculatorCatalogSTRUCT`, `CalculatorSTRUCT`, `CalculatorCapabilitySTRUCT`, `CalculatorKPISTRUCT`, `CalculatorTransformationSTRUCT`, `TransformationBenchmarkSTRUCT`.
- M2. **Added**: public server action `GetCalculatorCatalog` in folder `CalculatorCatalogAPIs` (no inputs; output `CalculatorCatalog`; locals `Item`, `StartTime`; flow StartClock → GetCalculators → TruncationTripwire → (True) LogTruncation → Raise / (False) ForEachCalculator [BuildItem → AppendItem] → LogBuilt → End). Open `GetCalculators`: with-or-without join on `CalculatorStatusId`, **no filter**, sorts Order, Name, Id ascending, Max Records `Site.CalculatorCatalog_MaxRecords`.
- M3. **Added**: user exception `CatalogUnavailable`; site property `CalculatorCatalog_MaxRecords` (Integer, default 10000).
- M4. **References**: added `CVP_VF_Calculator_CS` (Calculator, CalculatorStatus), `CVP_VF_Channel_CS` (EngagementChannel, EngagementChannelType), `CVP_VF_Journey_CS` (Journey, JourneyStage). (System) changed: now also LogMessage, ListAppend. **No other** added, removed or changed element (the template `Attachment` structure and the System entities stay as in v1).
Then, before publishing:
- M5. **Set `CatalogUnavailable` Public = Yes and fill its Description** (F1). Mandatory.
- M6. Set the module Description, unless F2 was re-applied with `oml`.
- M7. If Studio shows warnings on the (System) reference, refresh it (Manage Dependencies). TrueChange must show **0 errors and only 1 warning** (public server action).
- M8. Confirm the module is in the app **CVP Core REST** (moved by the developer at task 1.1).
- M9. Publish, then say "published". Then os-developer pulls the published v2 and confirms that `CatalogUnavailable` is public before task 1.6/1.7.

### Must be fixed before install
Nothing blocking. Recommended before install: F2 (re-apply with the module description, cheap with `oml`) and F5 (feature status and touch list). F1 is fixed at merge (M5), because `oml` cannot do it.

### Positive notes
- Set-based design respected: one query, no DB call in the loop, Max Records from a site property, and a tripwire that fails loudly instead of truncating (BR1).
- The contract is complete in S1 (all six structures, JSON names, descriptions that become the Swagger text), so S2–S4 stay BL-only.
- No personal data or audit fields are read into the output. The error message is generic. The log lines are useful and safe.
- Clean `oml` run: `check --diff` introduced 0, `validate` 0 errors, the review shows nothing outside the touch list. The deviations (seconds, extra references, the exception gap) were declared honestly in `06-implementation.md`.
- Naming matches TC-OTHER-01 (`<Concept>APIs` folder), TC-OTHER-02 (exception without the `Exception` suffix) and TC-INT-01 (`STRUCT` suffix, `<Parent><Child>STRUCT`).

### Questions for the author
1. F3: do you accept logging in seconds (design §4.2 corrected), with Q6 durations taken from the integration log? Record who, when and why below.
2. F4: do you accept the two FK-type references? (Recommended: yes, documentation only.)

### Acceptances (to be filled by the developer)
| Finding | Accepted by | Date | Reason |
|---|---|---|---|
| | | | |

### Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ENT | Calculator FKs to Journey and Channel are named after the old concept: `JourneyEventId` points to `JourneyStage`; `EngagementChannelId` to `EngagementChannel` | CVP_VF_Calculator_CS → Calculator.JourneyEventId, EngagementChannelId | 1 entity (already in the KB) | Inconsistency only (FK not named `<Entity>Id`, baseline §2) |
| OTHER | Public server actions in a `<Concept>APIs` folder | CVP_CalculatorCatalog_BL → CalculatorCatalogAPIs | 1 new | Matches TC-OTHER-01 |
| OTHER | User exception without the `Exception` suffix | CVP_CalculatorCatalog_BL → CatalogUnavailable | 1 new | Matches TC-OTHER-02 (naming pattern) |
| INT | Contract structures with the `STRUCT` suffix, children `<Parent><Child>STRUCT` | CVP_CalculatorCatalog_BL → 6 structures | 6/6 | Matches TC-INT-01 |
| — | none new beyond these | | | |

---

## Review 1b — Slice S1, BL half, re-check of `CVP_CalculatorCatalog_BL.s1b.staged.oml` (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS (the Review 1 verdict covers s1b; this is a narrow re-check, read-only, `oml` only)

- Scope: F2 and F6 only. `oml review` s1 vs s1b was not used, because new keys make it report "recreated".
- `oml inspect --own` s1 vs s1b: the only difference is the module **Description**, which is new: "Core read model of the calculator catalogue (AIPI-5)… Read only…". **F2 resolved.**
- `oml describe GetCalculatorCatalog` s1 vs s1b: the only difference is that local `Item` is renamed `CalculatorItem` in its declaration, the 5 assigns and the `ListAppend` element. Signature, aggregate, tripwire and log lines are unchanged. **F6 resolved.** F7 (S2 note) still applies to `CalculatorItem`.
- `oml validate` s1b: 0 errors, 1 warning (the intended public action, as before). `oml check --diff v1 s1b`: introduced 0, fixed 1 (missing-description). `oml check` s1b: 0 findings.
- Still open: F1, F3, F4, F5 and F8. In the merge checklist, M6 is now done in the model, so skip it. **M5 is still mandatory at merge:** set `CatalogUnavailable` Public = Yes and its Description in Service Studio before publishing (`oml` cannot set them).

### Observed conventions
none new

---

## Review 2 (CVP_ExternalInterface, S1) — staged, before install (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS
(no BLOCKER, no MAJOR. Two MINOR findings are cheap to fix with `oml` before install, or the developer can accept them. Install may go ahead once they are fixed or accepted.)

Reference documents: 01-spec.md v0.3 (approved; CORS wording fix on line 219), 02-design.md v0.4 (approved 2026-12-17), ADR-01/02/03, 04-tasks.md (1.7, 1.8, 1.R2), 06-implementation.md, os-standards, team-conventions.md, knowledge-base/README.md.

### Scope and evidence
- Staged: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_ExternalInterface.s1.staged.oml`
- Source: `...\scratchpad\oml\CVP_ExternalInterface.v122.oml` (published v122; freshness checked by os-developer at task 1.6, not re-checked here because the review is offline).
- Spec applied: `projects/ai-platform-integration/features/AIPI-5-calculators-api/spec/s1-ei-spec.json`
- Commands run, all read-only: `oml review v122 staged` (4 added, 1 removed, 0 recreated, 0 renamed, 0 changed; 1 risk = rule 3, the approved deletion; 0 new findings), `oml check --diff` (introduced 0, fixed 0, unchanged 6), `oml check` (6 low `missing-description`, all pre-existing), `oml validate` (staged 0 errors / 1 warning; v122 0 errors / 2 warnings), `oml describe Calculators`, `oml describe CalculatorsGetList`, `oml flow Calculators/CalculatorsGetList`, `oml flow Calculators/OnResponse`, `oml flow` of the 4 ConnectedInsights flows in both files (identical hashes), `oml find CatalogUnavailable`, and `oml query` on RestService, RestServiceAction, ExceptionHandlerNode, RaiseExceptionNode, IfNode, Assignment, UserExceptions, SiteProperties, References, Folders.

### Summary
The staged module contains exactly the approved change and nothing else. It adds the typed, open `Calculators` API with the design §6 settings, the kill switch, the AllExceptions masking handler (Log Error Yes, Abort Yes, confirmed with `oml query`), the `OnResponse` null rewrite, the local exception and the site property. It references the BL for the action and the six structures only. The `ValueFramework` stub is deleted, as approved. `ConnectedInsights` is unchanged. The open points are documentation only: the REST method and its output have no description (Swagger text), and the API description does not mention the 5-minute freshness.

### Spec / design conformance (S1, API side)
| Item | Expected (design v0.4 / tasks 1.7–1.8) | Real staged model | Result |
|---|---|---|---|
| Diff vs v122 | only: API `Calculators` + local exception + site property + BL reference + deletion of `ValueFramework` | `oml review`: added `CalculatorCatalogUnavailable`, `Calculators`, `Calculators_IsEnabled`, reference `CVP_CalculatorCatalog_BL`; removed `ValueFramework` (1 method, its `OnAuthentication`, "6 steps"); **0 changed**, 0 renamed | OK |
| Deletion approval | R12, Paulo, 2026-12-17, this API and method only | only `ValueFramework` removed; the deleted method used nothing (`oml describe` on v122: no calls, no entities, no structures), so no reference became unused | OK, approval recorded (R12) |
| `ConnectedInsights` | unchanged | Custom auth, Internal Access Yes, CORS Allow, DontSend, SSL, docs Yes, callback `OnAuthentication`; the flows of `OnAuthentication` and the 3 methods are byte-identical in `oml flow` (v122 vs staged) | OK |
| `Calculators` settings | Auth None, no `OnAuthentication`, Internal Access No, SSL, docs Yes, Send Default Values on, CORS `Restrict` | `Authentication: None`, `InternalAccess: No`, `HttpSecurity: SSL`, `ShowDocumentation: Yes`, `DefaultValueBehavior: Send`, `CrossSiteRequests: Restrict`, `Interoperability: No`, callbacks: `OnResponse` only | OK (auth: ADR-01 exception, F11) |
| Method | `CalculatorsGetList`, GET `/v1/calculators`, no inputs, output `Response: CalculatorCatalogSTRUCT` (Body) | `HTTPMethod: GET`, `URLPath: /v1/calculators`, 0 inputs, 0 locals, output `Response` of type `CalculatorCatalogSTRUCT`; URL `/CVP_ExternalInterface/rest/Calculators/v1/calculators` | OK (C1, C2) |
| Kill switch | `If Site.Calculators_IsEnabled`, False raises the local exception | `IfNode IsEnabled` `Site.Calculators_IsEnabled`; False → raise `CalculatorCatalogUnavailable`; True → `GetCalculatorCatalog` → assign `Response = GetCatalog.CalculatorCatalog` → End | OK |
| Site property | `Calculators_IsEnabled`, Boolean, True, description | Boolean, default `True`, description set, not secret | OK |
| AllExceptions handler | Log Error Yes, Abort Yes, raises the local exception with the fixed message | `ExceptionHandlerNode OnAnyError`: `Exception` = the module's `AllExceptions` key (`...*VI1iiDkgT0Szaid0LqgP_w`), `LogError: true`, `AbortTransaction: true`, enabled; target raise of `CalculatorCatalogUnavailable` (`...*hsSXiHHHZkeDdsYv+forpg`) | OK (C3) |
| Error message / body | `"The calculator catalogue is temporarily unavailable. Try again later."`; 500 `{"Errors":[...],"StatusCode":500}` | both raise nodes carry exactly that literal; no expression joins `ExceptionMessage` or any internal value, so no detail can leak. The 500 body shape comes from the platform (QA confirms in 1.Q) | OK |
| BL `CatalogUnavailable` not referenced | design §4.1, v0.4 | reference `CVP_CalculatorCatalog_BL`: server action `GetCalculatorCatalog` + the 6 structures, no entities; `oml find CatalogUnavailable` = no element of that name; the only exception raised is the local one | OK |
| `OnResponse` | `Replace(Response.ResponseText, """:""""", """:null")` (3 quotes, colon, 5 quotes) | Assign `NullEmptyText`: `CustomizedResponse = Response`; `CustomizedResponse.ResponseText = Replace(Response.ResponseText, """:""""", """:null")`. Literal 1 = `":""`, literal 2 = `":null` | OK (R1-AC4; risk F12) |
| Folder `BusinessValueCalculators` | left in place unless Paulo confirms | still there, empty (it was already empty in v122) | OK (F15) |
| References | no new Core reference beyond the BL | the 22 references of v122 are all still there, plus `CVP_CalculatorCatalog_BL` (23). (System) unchanged (`oml review`: 0 changed) | OK |
| Layering / cycle | BL does not reference EI | BL has 0 consumers before this change, and it references only `_CS` entity modules (Review 1). EI → BL → `_CS`: no cycle | OK (§1) |
| Logic in the API | none (§7) | 1 If, 1 call, 1 assign; mapping and queries are in the BL | OK |
| No inline styling | n/a | no UI in the change | n/a |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F9 | MINOR | Maintainability / API docs | CVP_ExternalInterface → `Calculators.CalculatorsGetList` and its output `Response` | No Description on the REST method or on its output (`oml query`: `Description: null` on both). This is the public contract: Swagger shows no operation or response text. Design S2–S4 does not republish this module, so the gap stays until v2 if it is not fixed now. (`oml check` does not flag REST methods, so it reports 0.) | Before install, add `edits.set` Description on `CalculatorsGetList` (for example "Returns the full calculator catalogue, v1 contract. No inputs. 500 with a generic message if the catalogue is unavailable or the kill switch is off.") and on `Response` if `oml` accepts it. Re-apply from v122 and re-run `oml review` / `check --diff`. Or set it in Studio at the merge (M-EI6). |
| F10 | MINOR | Design conformance (docs) | CVP_ExternalInterface → `Calculators` Description | Design §6 asks the API description to cover the contract summary, the null/empty rules **and the 5-minute freshness**. The staged text has the first two, not the freshness. The cache arrives in S4, but S4 does not republish this module. | Add one sentence now, e.g. "From v1 release (S4) the data may be up to 5 minutes old.", in the same re-apply as F9. Or accept that the freshness is only in `docs/calculators-api-v1.md` and correct design §6 (record the acceptance below). |
| F11 | INFO (accepted exception) | Security | CVP_ExternalInterface → `Calculators` | Authentication None and no `OnAuthentication`. This departs from os-standards §6 (exposed APIs authenticated) and from TC-INT-01 (API key, Observed). It is the **accepted ADR-01 exception** (BR4, decided with the PO; status Accepted — pending team review). Mitigations present in S1: GET only, no inputs (no IDOR, no injection surface), HTTPS only, CORS `Restrict`, Internal Access No by design, kill switch, BL max-records tripwire, generic errors, no personal data in the output (Review 1). Still to come: the 5-minute cache (S4). | No change. Keep the endpoint out of the consumer's hands until S4 is published and tested (design §12 feature toggle). |
| F12 | INFO (risk, QA) | Correctness | `Calculators.OnResponse` | The rewrite runs on **every** body. The expression is right and safe on valid compact JSON: a quote inside a JSON string is always escaped, so an unescaped `":""` can only be a key with an empty value. Two dependencies: (a) the serialiser writes no space after the colon (if it ever wrote `": ""`, the rewrite would stop, safely, and `""` would come back); (b) whether `OnResponse` runs on 500/404/405 at all. | QA 1.Q: R1-AC4 (empty Description/Status → `null`), and the 500 body from the kill switch and the tripwire exactly `{"Errors":["The calculator catalogue is temporarily unavailable. Try again later."],"StatusCode":500}`; 404 and 405 bodies unchanged. ADR-03 fallback if (a) fails. |
| F13 | INFO (QA / monitoring) | Correctness / observability | `CalculatorsGetList` → `OnAnyError` | The kill-switch raise is inside the handler's scope (as designed), so while `Calculators_IsEnabled = False` every call writes an Error-log entry (Log Error = Yes). The platform may also log the re-raised user exception, giving two entries per failure (*unverified*). Neither leaks to the response. | QA 1.Q notes the number of Error-log entries per failed call. Monitoring should expect this volume when the switch is off. No model change. |
| F14 | INFO | Maintainability | `CalculatorCatalogUnavailable` | No description (oml 2.6.0 cannot set one on a user exception, as in Review 1, F1). It is local and not public, so this is a nice-to-have (design §4.4). | Optional: set it in Studio at the merge (M-EI6). Record the gap in `docs/oml-command-matrix.md` (task F3, governed PR). |
| F15 | INFO | Maintainability | folder `BusinessValueCalculators` (Server Actions) | Empty, and already empty in v122. Left in place as task 1.7 says. | Paulo decides: delete it in a later slice (needs his explicit OK, element deletion), or leave it. Not part of this review's scope. |
| F16 | INFO | Maintainability (pre-existing) | CVP_ExternalInterface (module, 3 `BusinessUseCase…STRUCT`, `URL_ConnectedInsights`, …) | 6 pre-existing `missing-description` findings, unchanged by this slice (`check --diff`: unchanged 6). | Out of scope. Separate card with the other old-API improvements (R11, KB `cvp-core-rest.md` §8). |

Not findings (checked):
- The raise nodes have no name (`RaiseError[0]`, `RaiseError[1]`): `RaiseExceptionNode` has no Name in the model API, so the spec names `RaiseDisabled` / `RaiseGeneric` cannot be stored. Cosmetic.
- The order of the ConnectedInsights methods differs between `oml query` outputs; that is enumeration order only (`oml review`: 0 changed; flows identical).
- Abort Transaction = Yes has no effect today (read only), and is the right default.

### Security (os-standards §6)
Open endpoint by ADR-01 (F11). No inputs, no SQL, no secrets, no personal data. The only error text is a fixed literal; the original exception stays in the Service Center Error log (Log Error Yes). HTTPS only, CORS Restrict. ConnectedInsights keeps its API-key `OnAuthentication`, so its security is not weakened. Nothing blocking.

### Performance (§4)
One server call per request; all cost is in the BL (bounded, 1 query in S1). `OnResponse` does a single `Replace` over the body: O(n), negligible next to serialisation. Nothing to report.

### Merge checklist for the developer (Service Studio Compare-and-Merge, CVP_ExternalInterface)
Before merging:
- M-EI0. Re-check freshness (task 1.P2): `oml studio changes` shows nothing newer than v122 on CVP_ExternalInterface. If something is newer, stop and re-pull.
- M-EI0b. The S0 baseline (06-implementation.md, install section) must exist before you publish this module.

The diff must show **only**:
- M-EI1. **Added** exposed REST API `Calculators`, with 1 method `CalculatorsGetList` (GET `/v1/calculators`, no inputs, output `Response` of `CalculatorCatalogSTRUCT`) and the callback `OnResponse`. There is **no** `OnAuthentication` under it.
- M-EI2. **Added** user exception `CalculatorCatalogUnavailable`, and site property `Calculators_IsEnabled` (Boolean, default True).
- M-EI3. **Added** reference `CVP_CalculatorCatalog_BL`: `GetCalculatorCatalog` plus the 6 structures. **No** `CatalogUnavailable`, no entities.
- M-EI4. **Removed** REST API `ValueFramework` (method `BusinessValueCalculatorsGetActiveList` and its `OnAuthentication`). Approved by Paulo, 2026-12-17 (R12). Any other removal: stop.
- M-EI5. **Nothing changed** in `ConnectedInsights` (its 3 methods, `OnAuthentication`, settings), in the other references, (System), structures, site properties or folders. The folder `BusinessValueCalculators` is still there.

Manual checks in Studio (open the elements):
- `Calculators` properties: Authentication **None**, HTTP Security **SSL**, Internal Access Only **No**, Documentation **Yes**, Send Default Values **Yes**, Cross-Site Requests **Deny/Restrict**.
- `ConnectedInsights` properties: Authentication **Custom**, Internal Access Only **Yes**, Cross-Site Requests **Allow**, Send Default Values **No**, SSL, `OnAuthentication` present.
- `CalculatorsGetList` flow: `IsEnabled` If → `GetCatalog` → `SetResponse` → End; False → Raise. Handler **All Exceptions**: Log Error **Yes**, Abort Transaction **Yes**, then Raise `CalculatorCatalogUnavailable`. Both raises carry the fixed message.
- `OnResponse`: one Assign, `CustomizedResponse = Response` and `CustomizedResponse.ResponseText = Replace(Response.ResponseText, """:""""", """:null")`.
- M-EI6 (optional, if not done with `oml`): descriptions on `CalculatorsGetList` / `Response` (F9), the freshness sentence (F10), and the description of `CalculatorCatalogUnavailable` (F14).
- TrueChange: **0 errors**, at most 1 warning (as in the staged file). If Studio shows warnings on the BL reference, refresh it (Manage Dependencies).
- Publish, then say "published". QA 1.Q follows (F12, F13, plus the regression: ConnectedInsights with a key 200, without a key refused; `ValueFramework` URL 404; `Calculators` without a key 200).

### Must be fixed before install
Nothing blocking. Recommended: F9 and F10 in one cheap re-apply from v122 (EI is not republished in S2–S4), or record their acceptance below.

### Positive notes
- The diff is exactly the approved scope, and the deletion is limited to the approved API (verified that it used nothing, so no orphan reference).
- Per-API settings isolate BR4 cleanly: ConnectedInsights is byte-identical, and the new API has its own auth, CORS and default-value behaviour.
- Error masking is complete: one fixed literal and no expression that could carry exception text. Log Error Yes keeps the detail for support.
- The local exception (design v0.4) removes the dependency on the BL exception's Public flag, so the earlier blocker is gone without a Studio step.
- Every REST setting was set by `oml` and read back (task 1.8): no manual Studio settings are needed.

### Questions for the author
1. F9 / F10: re-apply with the two descriptions before install (recommended), or accept them?
2. F15: do you want the empty folder `BusinessValueCalculators` deleted in a later slice?

### Acceptances (to be filled by the developer)
| Finding | Accepted by | Date | Reason |
|---|---|---|---|
| R12 (deletion of `ValueFramework`) | Paulo Resende | 2026-12-17 | Stub never returned data; no implementation started (design v0.3, R9/R12) |
| F11 (no authentication) | ADR-01 | 2026-12-17 | BR4, Accepted — pending team review |
| | | | |

### Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| INT | REST methods in CVP_ExternalInterface named `<Concept>GetActiveList`, URL path = method name, GET | ConnectedInsights → BusinessUseCasesGetActiveList, CustomerStoriesGetActiveList, CompetitiveLandminesGetActiveList (and the deleted ValueFramework stub) | 4/4 before this slice | Matches the existing REST naming note (design §4.1); the new `CalculatorsGetList` with `/v1/calculators` deviates on purpose (BR1, versioned path) |
| INT | Each exposed REST API in CVP_ExternalInterface has its own `OnAuthentication` (Custom auth), Internal Access Yes, CORS Allow, DontSend | ConnectedInsights, ValueFramework (v122) | 2/2 before this slice | Matches TC-INT-01; `Calculators` is the ADR-01 exception |
| OTHER | Site properties `<Area>_<Name>` | CVP_ExternalInterface → URL_Server, URL_ConnectedInsights, Calculators_IsEnabled; CVP_CalculatorCatalog_BL → CalculatorCatalog_MaxRecords | 4/4 (excluding the platform TenantId/TenantName) | New (matches baseline §2) |

---

## Review 2b — CVP_ExternalInterface S1, re-check of `CVP_ExternalInterface.s1b.staged.oml` (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS. The Review 2 verdict covers s1b. This is a narrow, read-only re-check with `oml` only.

- Scope: F9 and F10 only. I did not compare s1 and s1b with `oml review`: each apply from v122 gives new keys, so it would report "recreated". The local exception's key differs (`...*hsSXiHHHZkeDdsYv+forpg` in s1, `...*MaYb1N6eBEOopALN8BNwhg` in s1b) for the same reason, and both raises point to the new key.
- s1 vs s1b, compared with `oml inspect --own`, `oml describe CalculatorsGetList`, `oml flow` (CalculatorsGetList, OnResponse) and a ModelQL dump (REST settings, methods, nodes, exceptions, site properties, references): the **only differences are three descriptions**:
  - the `Calculators` API description now also covers freshness: up to 5 minutes, from S4 on, and it points to `docs/calculators-api-v1.md`. **F10 resolved.**
  - `CalculatorsGetList` now has a description. **F9 resolved.**
  - the `Response` output now has a description. **F9 resolved.**
- The settings of `Calculators` are identical to s1: None, Internal No, SSL, docs Yes, Send, Restrict, `OnResponse` only. The flows and the `OnResponse` expression are identical. The `OnAnyError` handler on AllExceptions still has **Log Error = true and Abort Transaction = true**.
- `oml review v122 s1b`: 4 added, 1 removed (`ValueFramework`, risk rule 3, approved under R12), 0 recreated, 0 renamed, 0 changed, 0 new findings. The BL reference uses only `GetCalculatorCatalog` and the 6 structures.
- `ConnectedInsights`: settings unchanged (Custom, Internal Yes, Allow, DontSend, SSL, docs Yes, `OnAuthentication`). The 4 flows are byte-identical to v122.
- `oml validate s1b`: 0 errors, 1 warning. `oml check --diff v122 s1b`: introduced 0, fixed 0, unchanged 6.
- Still open, all INFO: F11 (ADR-01 exception), F12 and F13 (QA 1.Q), F14 (exception description, optional in Studio), F15 (empty folder, Paulo decides), F16 (pre-existing descriptions).
- Merge checklist: **M-EI0 to M-EI6 from Review 2 still apply**. In M-EI6, the F9 and F10 items are now done in the model; only the F14 description is left as optional.

### Observed conventions
none new

---

## Review 3 (BL, S2) — `CVP_CalculatorCatalog_BL`, slice S2 (capabilities and KPIs), staged, before install (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS
(no BLOCKER, no MAJOR. One MINOR (F17) is cheap to fix with `oml` before install, or at the merge. Install may go ahead once F17 is fixed or accepted.)

Reference documents: 01-spec.md v0.3 (approved; v0.4 docs-only CORS note pending, no S2 impact), 02-design.md v0.5 (approved), ADR-01/02/03, 04-tasks.md (2.0–2.Q), 06-implementation.md (Slice S2 section and its deviations), Reviews 1/1b (F4, F7), os-standards, team-conventions.md, knowledge-base/README.md (+ `00-landscape.md`, `01-data-model/CVP_VF_BusinessPerformance_CS.md`).

### Scope and evidence
- Staged: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s2.staged.oml`
- Source: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217c.oml`. Still the latest: `oml studio versions` = published **v2** (2026-12-17 11:19, cache 141 s), `oml studio tabs` = none open.
- Spec applied: `projects/ai-platform-integration/features/AIPI-5-calculators-api/spec/s2-bl-spec.json`
- Commands run, all read-only: `oml validate` (0 errors, 1 warning = the known `PublicServerAction`), `oml check --diff pub1217c s2` (introduced 0, fixed 0), `oml describe GetCalculatorCatalog` (staged and v2), `oml inspect --only references,structures,siteProperties` (both files; structures + site properties byte-identical with `cmp`), `oml query` (action description), `oml inspect --only entities` on the producers `CVP_VF_Relationships_CS`, `CVP_VF_Capability_CS`, `CVP_VF_BusinessPerformance_CS`, `oml inspect --header` on the producers, and the developer's `oml review` report (`...\scratchpad\oml\CVP_CalculatorCatalog_BL.s2.review.md`).

### Summary
The staged body matches design §4.2 for Q2/Q3, the S2 rows of the spec and tasks 2.1/2.2. Two grouped aggregates filter on the link **and** the child `Is_Active` only (never the calculator), group by (CalculatorId, Id, Name) as a DISTINCT, order by CalculatorId, Name, Id, and take Max Records from the site property. The tripwire now covers Q1–Q3 and names the level. F7 is correctly handled: every calculator gets fresh `ListDuplicate` copies, and the working lists are cleared only before being refilled. The contract (signature, six structures, site property) is unchanged. The open points are small: a stale action description, an inaccurate reference note in 06, and accepted FK-type references.

### Spec / design conformance (S2)
| Item | Expected (spec / design) | Real staged model | Result |
|---|---|---|---|
| Q2 `GetCalculatorCapabilities` | CapabilityCalculator **only with** Capability; filter both `Is_Active` (BR7); group by CalculatorId, Capability.Id, Capability.Name (Q16); sort CalculatorId, Name, Id; Max = site property | `CapabilityCalculator only with Capability on CapabilityId = Capability.Id where CapabilityCalculator.Is_Active = True and Capability.Is_Active = True group by CalculatorId, CapabilityId = Capability.Id, CapabilityName = Capability.Name order groups by CalculatorId, CapabilityName, CapabilityId max Site.CalculatorCatalog_MaxRecords` | OK (R1-AC1, R1-AC3, BR3, BR7, Q16) |
| Q3 `GetCalculatorKPIs` | CalculatorPerformanceMetric **only with** PerformanceMetric (BR2); both `Is_Active`; same group/sort | Same shape with `KpiId`, `KpiName` | OK (BR2, BR3, BR7, Q16) |
| No filter on the calculator | design §4.2 note | no reference to `Calculator` or its status in Q2/Q3 | OK (BR1) |
| Null names allowed | `Capability.Name`, `PerformanceMetric.Name` optional | both `Text 128, mandatory: false` in the producers; no filter on Name; STRUCT Name length 128 = source length (no truncation) | OK (R1-AC4, BL returns "") |
| `Is_Active` on the four entities | exists | `Boolean, mandatory` on CapabilityCalculator, CalculatorPerformanceMetric, Capability, PerformanceMetric | OK |
| No query in a loop | design §4.2 | 3 aggregates at the top level (3 DB round trips); loops hold only Assign, If, `ListClear`, `ListAppend`, `ListDuplicate` | OK (§4 N+1) |
| Tripwire | any level `Length = MaxRecords` → log + raise | condition ORs Q1, Q2, Q3; log text names the first level that hit (`If()` chain); raise `CatalogUnavailable`, same fixed message | OK (BR1, C3) |
| Assembly, F7 | new list per calculator, never mutate an appended list | per calculator: `ListClear(CapabilityItems)` → fill → `ListClear(KpiItems)` → fill → `ListDuplicate` ×2 → `CalculatorItem.Capabilities/Kpis = DuplicatedList` → `ListAppend(CalculatorItem)`. The working lists are never appended; the appended lists are never touched again | OK (**F7 resolved**) |
| Calculator A with children, B without | B gets `[]`, not null and not A's list | B: the working list is cleared, duplicated empty, assigned → a new empty list. A's duplicate is a different instance | OK (R1-AC2; static analysis, QA confirms) |
| Order inside a calculator | name, then id (BR3) | the inner For Each walks Q2/Q3 in their sort order and keeps only the current calculator's rows | OK |
| `Transformations` | `[]` in S2 | not assigned; all items share the default empty list of `CalculatorItem` (never written) | OK for S2 (F22: S3 must duplicate) |
| `LogBuilt` | counts and time, no personal data | Q1/Q2/Q3 lengths, 0 transformations, 0 benchmarks, seconds (F3 accepted by Paulo) | OK (F23 wording) |
| Signature + six structures | frozen (S1 gate) | `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT [public]`, same as v2; structures and site properties identical (`cmp`) | OK (no MAJOR) |
| Nothing removed / renamed | | `oml review`: 7 added (references), 0 removed, 0 renamed, 3 changed (`GetCalculatorCatalog`, (System), `CVP_VF_Calculator_CS`) | OK |
| References | Relationships_CS, Capability_CS, BusinessPerformance_CS + FK-type ones (design §0) | those three + `CVP_System_CS`, `CVP_VF_Measure_CS`, `CVP_VF_IndustryTaxonomy_CS`, `CVP_VF_ValueDimension_CS` (new), `CVP_VF_Calculator_CS` now also CalculationStep, TypeOfCalculation; all entity/static only | F19 (accepted), F18 (docs) |
| Layering / cycle | §1 | all producers are Core `_CS` (CVP Core Value Framework, CVP Core System); the BL's only consumer is `CVP_ExternalInterface`, which has 0 consumers: no path back, no cycle | OK |
| Outside the touch list | nothing else | `CVP_ExternalInterface` untouched (S2 is BL only) | OK |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F17 | MINOR | Maintainability | `GetCalculatorCatalog` → Description | The public action's description still says "In S1 only the calculator fields are filled; the child lists are empty." That is now false (capabilities and KPIs are filled). F8 planned to drop it in S4, but from S2 it misleads the consumer's developer. | Before install, add one `edits.set` Description to `s2-bl-spec.json`, e.g. "… Read only. Capabilities and KPIs are filled from S2; transformations and benchmarks are empty until S3/S4. Raises CatalogUnavailable when a level reaches CalculatorCatalog_MaxRecords." Re-apply from pub1217c, re-run `oml review` / `check --diff`. Or set it in Studio at the merge (M-S2-6). Description only, the signature does not change. |
| F18 | MINOR | Documentation | `06-implementation.md`, Slice S2, References row | The note says `CVP_System_CS` is there for "User Identifier of the audit FKs". The model shows it brings **NumberFormat and NumberPrecision** (FK types of `PerformanceMetric.NumberFormatId` / `NumberPrecisionId`); `User` comes from (System). The row also omits that the `CVP_VF_Calculator_CS` reference **changed** (now CalculationStep, TypeOfCalculation, from `CalculatorPerformanceMetric.ReconciliationExpressionId/ImpactExpressionId/ResultExpressionId`). `CVP_System_CS` is in app **CVP Core System**, so CVP Core REST gains that app dependency in S2 (design §0 had it in S3). | Correct the row (editorial). For LifeTime: CVP Core System is already deployed everywhere (widest producer, KB `00-landscape.md`); run `tools/deploy-preflight.js` as planned (R4). |
| F19 | INFO (accepted, F4 precedent) | Architecture | references `CVP_System_CS`, `CVP_VF_Measure_CS`, `CVP_VF_IndustryTaxonomy_CS`, `CVP_VF_ValueDimension_CS` (+ CalculationStep/TypeOfCalculation, PerformanceMetric* statics) | Not queried; platform-required FK types of the queried entities. Verified: CalculatorPerformanceMetric → `MeasureId` (Measure), `*ExpressionId` (CalculationStep), `ImpactDirectionId`; PerformanceMetric → `VerticalId` (IndustryVertical), `ValueDimension`, `NumberFormatId`, `NumberPrecisionId`, `PerformanceMetricCategoryId`, `Level`, `EngagementChannel`. IndustrySector, MeasureCategory/Subcategory and TypeOfCalculation come one FK further (*inferred*). All weak, entity/static only, Core `_CS`, no cycle (above). | **Accept.** No change. Do not remove them (they would break the entity imports). |
| F20 | INFO (deviation accepted) | Performance / design conformance | assembly: nested For Each + If instead of `ListFilter` (06 deviation 1) | Same O(C × (L2+L3)) in-memory cost, no DB call, same order; `ListFilter` would still need a loop to map rows to the STRUCT. At the Dev volume (tens of calculators, ~100 rows) negligible. | Accept. If the Q6 baseline is slow at higher volume, use the design's cursor-merge note (lists are sorted by CalculatorId). Record in design §4.2 at the next edit (editorial). |
| F21 | INFO (tool gap) | Process | `oml review` "unreadable" GroupBy source on Q2/Q3 | `oml review` 2.6.0 cannot read the GroupBy `Source` (InvalidCastException), so the review report does not compare the group-by. `oml describe` shows it correctly (above). | The developer confirms the Group By in the Compare-and-Merge (M-S2-2). Record the gap in `docs/oml-command-matrix.md` (governed PR, with F3 follow-up). |
| F22 | INFO (note for S3) | Correctness (future) | `CalculatorItem.Transformations` | All appended items share the same default empty `Transformations` list. Harmless in S2 (never written). | S3 must build each calculator's transformations (and each transformation's benchmarks in S4) into a working list and assign a `ListDuplicate`, as done here. S3 review checks it. |
| F23 | INFO (QA) | Observability | `LogBuilt` | "capability links" / "KPI links" count the **grouped, active** rows of Q2/Q3, not raw link rows. With the natural data in 06 (56 links, 8 to inactive capabilities) the line should show the distinct active pairs (about 48), not 56. | QA uses the logged numbers as distinct active pairs. Optional wording change in S3 ("active capabilities"). |
| R7 | INFO (known risk) | Correctness | Q2/Q3 sort on Name | Ordering by the DB collation (case-insensitive); empty/null names sort first. Matches BR3 text. | QA ordering tests must not assume case-sensitive order. |

Resolved / checked without a finding:
- **F7** resolved (see the conformance table).
- F3 (seconds) accepted by Paulo (06, "Decision F3"); still in seconds, as agreed.
- The null-name rewrite stays in the API's `OnResponse` (S1, ADR-03); the BL returns `""`. Nothing to do in S2.
- `CapabilityItem` / `KpiItem` are reused, but they hold scalars only and are fully overwritten before each `ListAppend` (records are copied on append).
- The tripwire log text holds only counts and level names: no personal data.

### Security (os-standards §6)
No inputs, no Advanced SQL, no secrets. Only id and name of capabilities and KPIs are returned; no audit fields (`CreatedBy`/`UpdatedBy`) are read into the output. Nothing to report.

### Performance (§4)
3 bounded aggregates, no N+1, only the used attributes fetched (grouped). In-memory work O(C × (L2+L3)), negligible at the expected volume (F20). Nothing to report.

### Merge checklist for the developer (Service Studio Compare-and-Merge, BL, S2)
Before merging: `oml studio versions CVP_CalculatorCatalog_BL` still shows v2 as the latest (nothing newer).
The diff must show **only**:
- M-S2-1. **Changed** `GetCalculatorCatalog`: 4 new locals (`CapabilityItem`, `KpiItem`, `CapabilityItems`, `KpiItems`); 2 new aggregates after `GetCalculators`; tripwire condition and `LogTruncation` / `LogBuilt` messages changed; inside `ForEachCalculator`, after `BuildItem`: ClearCapabilityItems → ForEachCapability [IfCapabilityOfCalculator → BuildCapabilityItem → AppendCapabilityItem] → ClearKpiItems → ForEachKpi [IfKpiOfCalculator → BuildKpiItem → AppendKpiItem] → DuplicateCapabilityItems → DuplicateKpiItems → AssignChildLists → AppendItem. **Input/output parameters unchanged** (no inputs; output `CalculatorCatalog`).
- M-S2-2. Open `GetCalculatorCapabilities` and `GetCalculatorKPIs`: sources joined **Only With**; filter on the link **and** the child `Is_Active = True`, nothing on Calculator; **Group By** CalculatorId, Id (`CapabilityId`/`KpiId`), Name (`CapabilityName`/`KpiName`) and no aggregate functions; sorting CalculatorId, Name, Id ascending; Max Records `Site.CalculatorCatalog_MaxRecords` (F21: oml review could not compare these).
- M-S2-3. **References added**: `CVP_VF_Relationships_CS` (CapabilityCalculator, CalculatorPerformanceMetric), `CVP_VF_Capability_CS` (Capability), `CVP_VF_BusinessPerformance_CS` (PerformanceMetric, PerformanceMetricCategory, PerformanceMetricImpactionDirection, PerformanceMetricLevel), `CVP_System_CS` (NumberFormat, NumberPrecision), `CVP_VF_Measure_CS` (Measure, MeasureCategory, MeasureSubcategory), `CVP_VF_IndustryTaxonomy_CS` (IndustrySector, IndustryVertical), `CVP_VF_ValueDimension_CS` (ValueDimension). **Changed**: `CVP_VF_Calculator_CS` (+ CalculationStep, TypeOfCalculation); (System) (+ ListClear, ListDuplicate).
- M-S2-4. **Nothing else**: the six structures, the site property, `CatalogUnavailable`, the module description and the other references are unchanged. Any removal or rename: stop.
- M-S2-5. TrueChange: **0 errors, 1 warning** (public server action). If Studio flags a reference as outdated or shows warnings, refresh it (Manage Dependencies).
- M-S2-6. If F17 was not re-applied with `oml`: update the description of `GetCalculatorCatalog` (text in F17).
- M-S2-7. Publish, then say "published". `CVP_ExternalInterface` needs **no** republish (signature unchanged).

### What QA must test (2.Q)
- At least **2 calculators with different capability and KPI lists** plus **1 with none** (`capabilities: []`, `kpis: []`, keys present): proves F7 (no shared or leaked list) and R1-AC2.
- R1-AC1: every calculator has `capabilities` and `kpis` with `id` and `name`; the lists match a SQL Sandbox count of active link + active child per calculator.
- R1-AC3 with the **F3 fixtures** (`QA-AIPI5-` calculators): one inactive link with an active child, one active link with an inactive child → both left out; a **duplicated active link** (same calculator, same capability/KPI twice) → one item (Q16). Fixture F3 is still to be provided by the developer.
- BR3 / R7: order by name then id within each calculator, case-insensitive; empty names first.
- R1-AC4: a capability or KPI with an empty name returns `"name": null` (via `OnResponse`); NOT VERIFIABLE if no such row can be created (test plan, limit 6).
- Deploy marker / F23: the General-log line shows non-zero capability and KPI counts equal to the distinct active pairs.
- Tripwire: `CalculatorCatalog_MaxRecords` = 1 → generic 500 (Q1 already hits it); reset to **10000**. Optionally a value between the calculator count and the Q2 count to see "Q2 (capabilities)" in the log.
- Regression: re-run the S1 scenarios (calculator fields, order, status null, 500 body, kill switch).

### Must be fixed before install
Nothing blocking. Recommended: F17 (cheap `oml` re-apply) and F18 (06 editorial).

### Positive notes
- F7 handled exactly as asked: fresh `ListDuplicate` per calculator, working lists cleared only before refilling, and the reasoning is written down in 06.
- Set-based: 3 queries, all bounded, tripwire extended to every level with a log that names the level.
- Explicit group-by output names (`CapabilityId`, `KpiName`, …) make the flow readable and avoid default `Id`/`Name` clashes.
- Contract frozen as required: structures and site properties byte-identical to v2, signature identical.
- Clean `oml` run (0 new errors/warnings, check --diff 0) and the deviations declared honestly.

### Questions for the author
1. F17: re-apply with the corrected description before install (recommended), or accept and do it in Studio / in S4?
2. F20: confirm you accept the nested For Each instead of `ListFilter` (recommended: yes).
3. F3 fixtures: when will the duplicate / inactive link fixtures exist for 2.Q?

### Acceptances (to be filled by the developer)
| Finding | Accepted by | Date | Reason |
|---|---|---|---|
| | | | |

### Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| ENT | VF link entities carry audit attributes and `Is_Active` (mandatory) | CVP_VF_Relationships_CS → CapabilityCalculator, CalculatorPerformanceMetric | 2/2 read here | Matches TC-ACT-09 (soft-deleted links); contradicts TC-ENT-02's "relationship entities have no audit" for the VF family (already noted) |
| ATTR | Some FK attributes in VF entities are not named `<Entity>Id` | CVP_VF_BusinessPerformance_CS → PerformanceMetric.ValueDimension, Level, EngagementChannel | 3/8 FKs of PerformanceMetric | Inconsistency (baseline §2), already in KB |
| — | none new beyond these | | | |

---

## Review 3b — BL S2, re-check of `CVP_CalculatorCatalog_BL.s2b.staged.oml` (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS. The Review 3 verdict covers s2b. This is a narrow, read-only re-check with `oml` only.

- Scope: F17 and F18 only. I did not compare s2 and s2b with `oml review`, because each apply gives the elements new keys.
- **s2 vs s2b.** A field-by-field diff of `oml inspect --own` finds **one difference only**: `serverActions[0].description`. `oml describe GetCalculatorCatalog` is byte-identical, so the flow, locals, aggregates and signature are unchanged. `inspect --only structures,siteProperties,references` is byte-identical.
- **New description** (read with ModelQL): "Builds the calculator catalogue (AIPI-5, v1 contract): calculators with their active capabilities and KPIs; transformations and benchmarks are filled from S3 and S4. Read only. Raises CatalogUnavailable when a level reaches CalculatorCatalog_MaxRecords." The action is still `Public: true`. **F17 resolved.**
- **F18 resolved.** The S2 References row in `06-implementation.md` now says that `CVP_System_CS` brings NumberFormat and NumberPrecision. It also lists the changed `CVP_VF_Calculator_CS` reference (CalculationStep, TypeOfCalculation) and the CVP Core System app dependency from S2.
- **s2b vs published v2:**
  - `oml review` (`...\scratchpad\oml\CVP_CalculatorCatalog_BL.s2b.review.md`): 7 added, 0 removed, 0 recreated, 0 renamed, 3 changed, 0 risks, 0 new findings.
  - Structures and site properties are byte-identical to v2. The signature is unchanged: `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT [public]`.
  - `oml validate`: 0 errors, 1 warning (`PublicServerAction`). `oml check --diff`: introduced 0, fixed 0.
- **Q2 and Q3** (from `oml describe`) are the same as in Review 3:
  - both use Only With;
  - both filter on the link and the child `Is_Active`;
  - both group by CalculatorId, then Id (`CapabilityId` / `KpiId`), then Name (`CapabilityName` / `KpiName`);
  - both order groups by CalculatorId, Name, Id;
  - both take Max Records from `Site.CalculatorCatalog_MaxRecords`.
  `oml review` still cannot read the GroupBy source (F21), so M-S2-2 stays a manual check in Studio.
- Still open, all INFO: F19 (accepted), F20, F21, F22 (for S3), F23 (for QA), R7.
- **The merge checklist is still M-S2-1 to M-S2-7 from Review 3.** M-S2-6 is now done in the model, so skip it.

### Observed conventions
none new

---

## Review 4 (BL, S3) — `CVP_CalculatorCatalog_BL`, slice S3 (transformations), staged, before install (2026-12-17) — SUPERSEDED

> **Superseded by Review 5 (S3b).** The s3 staged file was replaced by s3b (natural tag order, spec v0.5 CH17, design v0.7 D4) and must not be merged or published. Findings F24, F25, F27 and F28 carry over to Review 5. F26 is replaced by the CH17 rule.

**Verdict (s3 only, no longer applicable):** APPROVED WITH COMMENTS
(no BLOCKER, no MAJOR, no MINOR. INFO only. Install may go ahead. Merge condition: the developer checks the Group By of Q4 in the Compare-and-Merge (M-S3-2, F21), and republishes `CVP_ExternalInterface` after the BL publish (DEF-02).)

Reference documents: 01-spec.md v0.3 (approved) + v0.4 (docs-only CORS note), 02-design.md v0.6 (approved), ADR-01/02/03, 04-tasks.md (3.0–3.2), 06-implementation.md (Slice S3), Reviews 1–3b (F7, F17–F23), os-standards, team-conventions.md, knowledge-base/README.md (+ `01-data-model/CVP_VF_Relationships_CS.md`, `CVP_VF_Transformation_CS.md`).

### Scope and evidence
- Staged: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s3.staged.oml`
- Source: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217d.oml`. Still the latest: `oml studio versions` = published **v3** (2026-12-17 12:35 UTC), nothing newer.
- Spec applied: `spec/s3-bl-spec.json`. Review report: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.s3.review.md` (1 added, 0 removed, 0 recreated, 0 renamed, 2 changed, 0 risks, 0 new findings).
- Commands run, all read-only: `oml describe GetCalculatorCatalog` (staged and v3), `oml inspect --only structures,siteProperties` (both files, `cmp`: **byte-identical**), `oml inspect --only references` (both, diffed), `oml validate` (0 errors, 1 warning = known `PublicServerAction`), `oml check --diff pub1217d s3` (introduced 0, fixed 0), `oml query` (action Description, Public), `oml inspect --only entities` on `CVP_VF_Transformation_CS`, `CVP_VF_Relationships_CS`, `CVP_System_CS`, `oml inspect --only references` on `CVP_VF_Transformation_CS`.

### Summary
The staged body matches design §4.2 row Q4, the S3 rows of the spec and tasks 3.1/3.2. Q4 joins link → Transformation → NumberFormat Only With, filters the link and the transformation `Is_Active` only, groups (DISTINCT) on the six columns, orders groups by CalculatorId, Tag, Id and takes Max Records from the site property. The tripwire and both log lines now cover Q4. The assembly follows the F7 pattern, and F22 is resolved: every calculator gets its own `ListDuplicate` of the transformations. The contract is frozen (signature, six structures, site property identical to v3). Only notes for S4 and QA remain.

### Spec / design conformance (S3)
| Item | Expected (spec / design) | Real staged model | Result |
|---|---|---|---|
| Q4 `GetCalculatorTransformations` sources / joins | CalculatorTransformation **only with** Transformation **only with** NumberFormat | `CalculatorTransformation only with Transformation on CalculatorTransformation.TransformationId = Transformation.Id only with NumberFormat on Transformation.NumberFormatId = NumberFormat.Id` | OK |
| Q4 filter | link and transformation `Is_Active = True` (BR7), nothing on the calculator (BR1) | `where CalculatorTransformation.Is_Active = True and Transformation.Is_Active = True`; no `Calculator` in Q4 | OK (R2-AC6, BR7) |
| Q4 Group By | CalculatorId, Transformation.Id, Tag, Name, Description, NumberFormat.Label, no aggregate functions (Q16 extended) | `group by CalculatorId, NumberFormatLabel, TransformationDescription, TransformationId, TransformationName, TransformationTag` (describe lists them alphabetically; same set) | OK (Q16) — F21: confirm in Studio |
| Q4 order | CalculatorId, Tag, Id (Q17: empty Tag first, case-insensitive, R7) | `order groups by CalculatorId, TransformationTag, TransformationId` | OK (BR3, Q17; F26) |
| Q4 Max Records | site property | `max Site.CalculatorCatalog_MaxRecords` | OK |
| No DB call in a loop | 4 round trips | 4 aggregates at the top level; loops hold only Assign, If, `ListClear`, `ListAppend`, `ListDuplicate` | OK (§4 N+1) |
| Tripwire | any of Q1–Q4 at `MaxRecords` → log + raise | condition ORs Q1..Q4; `LogTruncation` names the first level that hit, with "Q4 (transformations)" as the last branch of the `If()` chain; raise `CatalogUnavailable`, same fixed message | OK (BR1, C3) |
| Assembly, F7 / F22 | new list per calculator, never mutate an appended list | per calculator: `ListClear(TransformationItems)` → For Each Q4 [If current calculator → `BuildTransformationItem` → `ListAppend`] → `ListDuplicate(TransformationItems)` → `CalculatorItem.Transformations = DuplicatedList` → `ListAppend(CalculatorItem)`. The working list is cleared only before refilling; the appended list is never touched again | OK (**F22 resolved**) |
| A with transformations, B without | B gets `[]`, not A's list | B: working list cleared, nothing appended, duplicate of an empty list assigned → a new empty list | OK (R2-AC7; static analysis, QA confirms) |
| Fields | id, tag, name, description, numberFormat (STRUCT, spec §7) | `TransformationItem.Id/Tag/Name/Description/NumberFormat` ← `TransformationId/Tag/Name/Description/NumberFormatLabel` | OK (R2-AC1) |
| Lengths | no truncation | STRUCT Tag 10 / Name 256 / Description 1024 / NumberFormat 50 = source `Transformation.Tag` 10, `Name` 256, `Description` 1024, `NumberFormat.Label` 50 | OK |
| `numberFormat` never null | `Transformation.NumberFormatId` mandatory | `NumberFormatId: NumberFormat Identifier, mandatory: true` (producer); `NumberFormat.Label` mandatory; Only With join | OK (F25: data risk only) |
| `Benchmarks` | `[]` in S3 | not assigned; every transformation item keeps the default empty list of `TransformationItem` | OK for S3 (F24 for S4) |
| Empty tag / description | `""` from the BL, `null` via `OnResponse` (ADR-03, CH11) | BL returns the stored value (`""` when empty); the S1 `OnResponse` rewrite applies | OK (QA TC-S3-08) |
| Action description | updated | "… calculators with their active capabilities, KPIs and transformations; benchmarks are filled from S4 (empty lists until then)…", still `Public: true` | OK |
| Signature + six structures + site property | frozen (S1 gate) | `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT [public]`, same as v3; structures and site properties **byte-identical** to v3 (`cmp`) | OK (no MAJOR) |
| Nothing removed / renamed | | `oml review`: 0 removed, 0 renamed; changed = `GetCalculatorCatalog` and the `CVP_VF_Relationships_CS` reference only | OK |
| References | Relationships_CS (+CalculatorTransformation), Transformation_CS (Transformation), System_CS (NumberFormat) | `CVP_VF_Relationships_CS` now CalculatorPerformanceMetric, **CalculatorTransformation**, CapabilityCalculator; **added** `CVP_VF_Transformation_CS` (Transformation, entity only); `CVP_System_CS` unchanged (NumberFormat was already there from S2). No other reference changed | OK — no new FK-type surprises: Transformation's FK types (NumberFormat, NumberPrecision, JourneyStage, User) and CalculatorTransformation's (Calculator, User) were all already referenced |
| Layering / cycle | §1 | `CVP_VF_Transformation_CS` references only (System), `CVP_System_CS`, `CVP_VF_Journey_CS`; it is in CVP Core Value Framework like the other VF producers (no new app edge). The BL's only consumer is `CVP_ExternalInterface` (0 consumers) | OK, no cycle |
| Outside the touch list | BL only | `CVP_ExternalInterface` untouched (republish only, DEF-02) | OK |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F21 | INFO (tool gap, still open) | Process | `GetCalculatorTransformations` | `oml review` 2.6.0 cannot read the GroupBy `Source` of Q4 (InvalidCastException, as for Q2/Q3), so the review report does not prove the Group By. `oml describe` shows it correctly. | Developer verifies M-S3-2 in the Compare-and-Merge. Gap goes in `docs/oml-command-matrix.md` (governed PR). |
| F24 | INFO (note for S4) | Correctness (future) | `TransformationItem.Benchmarks` | All transformation items share the default empty `Benchmarks` list of the reused `TransformationItem` (*inferred* from the record/list reference semantics already noted in S2). Harmless now: nothing writes it, and serialisation only reads it. `ListDuplicate(TransformationItems)` copies the records, not their nested lists (*inferred*), so it does not separate them either. | In S4, build each transformation's benchmarks into a working list, `ListDuplicate` it and assign `TransformationItem.Benchmarks = DuplicatedList` **before** `ListAppend(TransformationItem)`. Never fill `Benchmarks` after the item or the calculator was appended. S4 review checks it. |
| F25 | INFO (data risk, QA) | Correctness | Q4 Only With on `NumberFormat` | Correct by the model (`NumberFormatId` mandatory). If legacy rows have a null/0 `NumberFormatId` (DB enforcement of "mandatory" not verified), the Only With join would **silently** drop those active transformations. | QA: SQL Sandbox count of active links to active transformations, distinct per (calculator, transformation), must equal the logged "transformations" count (06: 143). Any gap → a data issue to raise, not a model change. |
| F26 | INFO (QA) | Correctness | Q4 order on `Tag` (Text 10) | Lexical, case-insensitive (R7), empty first: `A10` sorts before `A2`. That is what BR3 says ("by Tag"). | QA ordering tests must not expect natural/numeric order. Mention it in `docs/calculators-api-v1.md` if tags hold numbers. |
| F27 | INFO (QA) | Observability | `LogBuilt` | "transformations" counts the grouped active (calculator, transformation) pairs, not raw link rows (as F23). | QA reads it as distinct active pairs. |
| F28 | INFO (merge) | Process | references `CVP_VF_Transformation_CS`, `CVP_VF_Relationships_CS` | The producer files used for the apply were pulled on 2026-12-15. If either producer was published since, Studio flags the reference as outdated at the merge. | M-S3-5: refresh it in Manage Dependencies if flagged; TrueChange must stay 0 errors / 1 warning. |

Resolved / checked without a finding:
- **F22** resolved (conformance table).
- F20 (nested For Each + If instead of `ListFilter`) applies to Q4 too; accepted in S2, same cost reasoning. Design §4.2 still describes `ListFilter` (editorial, at the next design edit).
- `TransformationItem` is reused: its scalars are fully overwritten before each `ListAppend` (records are copied on append), and its `Benchmarks` is never written (F24).
- `CalculatorTransformation.Is_Minimum` exists but is not in the spec, so it is correctly not returned (question 1).
- GROUP BY on `Description` (Text 1024 = NVARCHAR(1024), not MAX) is valid on SQL Server.
- Log texts hold counts and level names only: no personal data.

### Security (os-standards §6)
No inputs, no Advanced SQL, no secrets. Only transformation id, tag, name, description and number format label are returned; no audit fields (`CreatedBy`/`UpdatedBy`) or `DefaultValue` are read into the output. Nothing to report.

### Performance (§4)
4 bounded aggregates (one round trip each), no N+1, only grouped columns fetched, using the FK auto indexes on the link. In-memory O(C × (L2+L3+L4)); at the Dev volume (≈143 transformation pairs, tens of calculators) negligible (F20). Nothing to report.

### Merge checklist for the developer (Service Studio Compare-and-Merge, BL, S3)
Before merging: `oml studio versions CVP_CalculatorCatalog_BL` still shows v3 as the latest (nothing newer).
The diff must show **only**:
- M-S3-1. **Changed** `GetCalculatorCatalog`: 2 new locals (`TransformationItem`, `TransformationItems`); new aggregate `GetCalculatorTransformations` after `GetCalculatorKPIs`; tripwire condition, `LogTruncation` and `LogBuilt` messages changed; Description changed; inside `ForEachCalculator`, after `ForEachKpi`: ClearTransformationItems → ForEachTransformation [IfTransformationOfCalculator → BuildTransformationItem → AppendTransformationItem] → DuplicateTransformationItems → DuplicateCapabilityItems → DuplicateKpiItems → AssignChildLists (now 3 assignments, incl. `Transformations`) → AppendItem. **Input/output parameters unchanged** (no inputs; output `CalculatorCatalog`).
- M-S3-2. Open `GetCalculatorTransformations` (F21): sources CalculatorTransformation, Transformation, NumberFormat, both joins **Only With**; filter `CalculatorTransformation.Is_Active = True and Transformation.Is_Active = True`, nothing on Calculator; **Group By** CalculatorId, Transformation.Id (`TransformationId`), Tag (`TransformationTag`), Name (`TransformationName`), Description (`TransformationDescription`), NumberFormat.Label (`NumberFormatLabel`), and **no** aggregate function (Count/Sum/…); sorting CalculatorId, TransformationTag, TransformationId ascending; Max Records `Site.CalculatorCatalog_MaxRecords`.
- M-S3-3. **References**: added `CVP_VF_Transformation_CS` (Transformation only); changed `CVP_VF_Relationships_CS` (+ CalculatorTransformation). **No other** reference added, removed or changed; `CVP_System_CS` unchanged.
- M-S3-4. **Nothing else**: the six structures, the site property, `CatalogUnavailable`, the module description and the other references unchanged. Any removal or rename: stop.
- M-S3-5. TrueChange: **0 errors, 1 warning** (public server action). Refresh a reference flagged outdated (F28).
- M-S3-6. Publish (v4 expected), say "published", then **republish `CVP_ExternalInterface`** (DEF-02, task 3.P2) with no model change, and say "published" again.

### What QA must test (3.Q)
- TC R2-AC1: every calculator has `transformations`; each item has `id`, `tag`, `name`, `description`, `numberFormat` (one of Currency, Decimal, Integer, Percentage) and `benchmarks: []`.
- R2-AC7 / F22: **at least 2 calculators with different transformation lists plus 1 with none** (`transformations: []`, key present). No calculator shows another's list.
- R2-AC6 with the **F3 fixtures** (`QA-AIPI5-`): inactive link + active transformation → left out; active link + inactive transformation → left out.
- Q16 extended (**duplicates**): the same transformation linked twice (active) to one calculator → one item; the same transformation on two calculators → appears under both.
- BR3 / Q17 / R7 with the **F1 fixtures**: transformations with an **empty Tag come first**; equal tags ordered by Id; case-insensitive (`a` and `A` tie, then Id); lexical, not numeric (F26).
- TC-S3-08: empty `tag` and empty `description` return `null`, key present (ADR-03); `numberFormat` and `name` never null.
- F25: logged "transformations" count = SQL Sandbox count of distinct active (calculator, transformation) pairs with an active transformation (expected 143 with natural data).
- Tripwire: optionally set `CalculatorCatalog_MaxRecords` to the Q4 count (above Q1–Q3) → 500 and "Q4 (transformations)" in the General log; reset to **10000**.
- Deploy marker: the General-log line shows a non-zero transformations count after the EI republish.
- Regression: S1 (calculator fields, order, status null, 500 body, kill switch) and S2 (capabilities/KPIs, F7, order, duplicates) scenarios.

### Must be fixed before install
Nothing.

### Positive notes
- F22 done exactly as asked, with the same duplicate-then-assign pattern as S2; the S4 hand-over for `Benchmarks` is written down in 06.
- Set-based: 4 bounded queries, tripwire and log extended to Q4 with the level named.
- Contract frozen: structures and site property byte-identical to v3; reference change minimal (one new entity-only producer, no FK-type surprises).
- Clean `oml` run (validate 0 errors, check --diff 0) and honest notes on the F21 gap.

### Questions for the author
1. `CalculatorTransformation.Is_Minimum` (mandatory Boolean) is not in the contract. Confirm with the PO that the consumer does not need it (adding it later is non-breaking in v1).
2. Are there tags with numbers (`A2`, `A10`)? If so, document the lexical order for the consumer (F26).

### Acceptances (to be filled by the developer)
| Finding | Accepted by | Date | Reason |
|---|---|---|---|
| | | | |

### Observed conventions
none new

---

## Review 5 (BL, S3b) — `CVP_CalculatorCatalog_BL`, slice S3b (transformations, natural tag order), staged, before install (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS
(no BLOCKER, no MAJOR. One MINOR (F29) is about documentation and file hygiene and does not block install. Merge conditions: M-S3b-1 to M-S3b-7 below. The developer republishes `CVP_ExternalInterface` after the BL publish (DEF-02).)

Reference documents: 01-spec.md v0.5 (BR3, A15, Q17, CH17; approved by Paulo 2026-12-17, PO to be informed), 02-design.md v0.7 (§4.2 transformation order, D4, R15, §14), ADR-01/02/03, 04-tasks.md (3.1b, 3.R, 3.Q), 06-implementation.md (Slice S3 / S3b), Reviews 1–4 (F7, F21, F22, F24–F28), os-standards, team-conventions.md, knowledge-base/README.md.

### Scope and evidence
- Staged: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s3b.staged.oml`
- Source: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217e.oml`. It is the published **v3**: md5 equals `pub1217c` and `bl-v3.oml`. `oml studio versions --refresh` shows v3 as the latest (2026-12-17 12:35 UTC). `oml studio changes --since 2026-12-17` shows only Paulo's own publications. `oml studio tabs` shows no module open.
- Spec applied: `spec/s3b-bl-spec.json`. Review report: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.s3b.review.md` (2 added, 0 removed, 0 recreated, 0 renamed, 3 changed, 0 risks, 0 new findings).
- Commands run, all read-only:
  - `oml describe GetCalculatorCatalog` and `BuildTransformationSortKey`, and `oml flow BuildTransformationSortKey`.
  - `oml inspect --only structures,siteProperties` on v3 and s3b: `cmp` says **byte-identical**.
  - `oml inspect --only references` on v3, s3 and s3b, diffed by element.
  - `oml validate`: 0 errors, 1 warning (the known `PublicServerAction`).
  - `oml check --diff v3 s3b`: introduced 0, fixed 0. `oml check s3b`: 0 findings.
  - `oml query` for the Name, Description, Public and Function of the actions and the descriptions of their parameters.
  - `oml studio versions`, `changes`, `tabs`, and md5 of the pulled files.

### Summary
s3b is the s3 content reviewed in Review 4, with three changes:
- Q4 now sorts groups by CalculatorId, TransformationId only.
- A new private function, `BuildTransformationSortKey`, builds the sort key.
- A new node, `SortTransformations` (`ListSort`), sorts Q4 in memory. It is the first node of the tripwire's false branch, before `ForEachCalculator`.

I derived the key by hand for the 13 sample tags. It gives the order the developer reports and meets the CH17 rule for the data in Dev. The contract is frozen: the signature, the six structures and the site property are identical to v3. The only new (System) element is `ListSort`. The open points are a comparer that is not verified (R15, QA), edge cases that cannot occur with today's Text 10 tags, and an inaccurate "never installed" note.

### Spec / design conformance (S3b)
| Item | Expected | Real staged model | Result |
|---|---|---|---|
| Q4 joins and filter | CalculatorTransformation **only with** Transformation **only with** NumberFormat. Link and transformation `Is_Active` (BR7), nothing on the calculator | Same as Review 4 | OK (R2-AC6, BR7) |
| Q4 Group By | the six columns, no aggregate function (DISTINCT, Q16) | `group by CalculatorId, NumberFormatLabel, TransformationDescription, TransformationId, TransformationName, TransformationTag` | OK. F21: confirm in Studio |
| Q4 order | `CalculatorId, TransformationId` only (design v0.7) | `order groups by CalculatorId, TransformationId` | OK (keeps Max Records deterministic) |
| Q4 Max Records | site property | `max Site.CalculatorCatalog_MaxRecords` | OK |
| `SortTransformations` | `ListSort(List = GetCalculatorTransformations.List, By = BuildTransformationSortKey(TransformationTag, TransformationId))`, Ascending default, first node of the false branch, before `ForEachCalculator` | `else: call (System).ListSort(By = BuildTransformationSortKey(TransformationTag, TransformationId), List = GetCalculatorTransformations.List) -> SortTransformations`, then `for each GetCalculators.List`. Ascending is not set, so it defaults to True | OK. Not run on the refused (tripwire) path |
| Sort scope | per-calculator order comes from the global sort | the key has no CalculatorId. The global sort puts every row in key order, and the For Each + If per calculator keeps that relative order. Ties (the same transformation under 2 calculators) belong to different calculators, so an unstable sort does no harm | OK |
| `BuildTransformationSortKey` properties | Function = Yes, **not Public**, no DB access, description | `Function: true`, `Public: false`; nodes are only Assign and If (no aggregate, SQL or action call); description and the 3 parameter descriptions are set | OK |
| Key formula | `E + P + N + I`, `T = ToLower(Trim(Tag))`, a loop from the end over `Index("0123456789", …)`, no `TextToInteger` | `E = If(T = "", "0", "1")`; `P = Substr(Substr(T, 0, Pos + 1) + 10 spaces, 0, 10)`; `N = If(Digits = "", "10000000000", "0" + Substr("0000000000" + Digits, Length(Digits), 10))`; `I = Substr(19 zeros + LongIntegerToText(Id), Length(IdText), 19)`. The loop is guarded by `Pos >= 0` and stops at the first non-digit. There is no conversion to a number | OK (no conversion error, no overflow) |
| Hand-derived sample | `'' '' A B.5 TR TR.1 tr.1 TR.2 TR.02 tr.3 TR.10 TR.20 TR.100` | keys (E\|P\|N, then I): `''` → `0\|10 spaces\|10000000000`; `A` → `1\|a+9sp\|1…`; `B.5` → `1\|b.+8sp\|00000000005`; `TR` → `1\|tr+8sp\|1…`; `TR.1`, `tr.1` → `1\|tr.+7sp\|00000000001` (tie → Id); `TR.2`, `TR.02` → `…00000000002` (tie → Id); `tr.3` → `…3`; `TR.10` / `TR.20` / `TR.100` → `…10` / `…20` / `…100`. Ordinal sort gives the reported order, with the ties in Id order (1 before 12, 2 before 9) | OK (matches 06) |
| Width and limits | 41 characters; Id up to 19 digits | 1 + 10 + 11 + 19 = 41. Long Integer max is 19 digits and Ids are positive. Locals are unbounded Text | OK |
| Assembly F7 / F22 | per-calculator `ListDuplicate`; no list changed after it is appended | as in Review 4 (`ClearTransformationItems` → For Each/If → `ListAppend` → `ListDuplicate` → `AssignChildLists` → `AppendItem`) | OK |
| `Benchmarks` | `[]` | not assigned (F24 carries over to S4) | OK for S3b |
| Tripwire and logs | Q1–Q4; the log names the level | condition ORs Q1..Q4; the `If()` chain ends with "Q4 (transformations)"; `LogBuilt` shows the Q4 count | OK |
| Action description | updated | "… active capabilities, KPIs and transformations; benchmarks are filled from S4 (empty lists until then)…", `Public: true` | OK |
| Contract frozen | signature + 6 structures + site property | `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT [public]`; structures and site properties **byte-identical** to v3 | OK (no MAJOR) |
| Nothing removed or renamed | | `oml review`: 0 removed, 0 renamed | OK |
| References | Transformation_CS added; Relationships_CS + CalculatorTransformation; (System) + ListSort | element diff from v3: (System) **+ListSort only**; with ListSort taken out, the (System) entry equals v3 exactly. `CVP_VF_Relationships_CS` +CalculatorTransformation; `CVP_VF_Transformation_CS` added (Transformation). Nothing removed, no other module | OK. `validate` resolves ListSort (`describe` shows its signature `ListSort(List, By, Ascending = True)`) |
| Layering and cycle | §1 | same as Review 4: no new app edge, no cycle | OK |

### Edge cases of the key (by hand)
- **Prefix longer than the padding:** cannot happen. `Tag` is Text 10, so after `Trim` the prefix and the digits are 10 characters or fewer each. `Substr(…, 0, 10)` and the last-10-digits `Substr` never cut a real character. The function's input `Tag` has no length, though, so this relies on the producer (F31).
- **All-digit tag** (`123`): the loop runs to `Pos = -1` and the `If` stops it before any `Substr(T, -1, 1)`. P is 10 spaces and E = 1. So it sorts after the empty tags and before every tag with a letter prefix, ordered by number. Consistent.
- **Tag with spaces at either end:** `Trim` removes them. `" TR.2 "` equals `TR.2` (tie → Id).
- **Digits in the middle** (`A1B2`): only the **trailing** run counts. Prefix `a1b`, number 2. The digits inside the prefix compare as text. This matches "trailing number" in CH17.
- **Space before the number** (`TR 1`): the prefix `tr ` pads to the same 10 characters as `tr`. So `TR 1` and `TR1` compare by number with each other, and both come before `TR`. This is a reasonable reading of "same prefix". It cannot happen with today's data (all tags are `TR.<n>`) (F31).
- **No number, same prefix** (`TR.`): N = `1…` sorts after every `TR.<n>`, by Id. This is the spec's [ASSUMPTION] in A15. `TR` (no dot) is a **different** prefix (`tr` < `tr.`) and comes before `TR.1` (question 1).
- **Empty tag and null:** a Text attribute is never null in OutSystems (it is stored as `""`), so E = 0 and both go first, by Id.

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F29 | MINOR | Process / documentation | `06-implementation.md` (S3/S3b history); local file `CVP_CalculatorCatalog_BL.pub1217d.oml` | 06 says s3 was "never installed or published". It was not published (v3 is still the latest, no tab open), but `pub1217d.oml` was **overwritten at 12:56:22 UTC with the s3 content**: 128 593 bytes, the same size as `s3.staged`; `describe` shows the s3 Q4 (`order groups by CalculatorId, TransformationTag, TransformationId`); and there is a backup, `pub1217d.oml.20261217-125622.bak`, which is the `oml install` pattern. A stale installed copy of s3 next to s3b could be opened or merged by mistake. | Correct the 06 history: "s3 installed to the local file pub1217d at 12:56, never merged or published". Do **not** open `pub1217d.oml` in Studio. Install **s3b** and merge only that file. At the merge, check that Q4 sorts by CalculatorId, TransformationId (M-S3b-2), which proves it is s3b. |
| F30 | INFO (known risk R15, QA) | Correctness | `SortTransformations` (ListSort text comparer) | Whether `ListSort` compares text ordinally or by culture is *unverified*. The key holds only lower-case letters, `.`, digits and spaces, and the digit and space blocks have a fixed width. Under both comparers, space < `.` < digits < letters, so the order is the same for today's tags and for the samples. A culture comparer may ignore `-` or `'` inside a prefix and change the comparison. | QA: run the natural-data check (TR.2 before TR.10 and TR.9 before TR.10 in every calculator) and the fixture checks below. If a future tag has `-` or `'`, re-test. The fallback is design option (b). No model change. |
| F31 | INFO | Maintainability | `BuildTransformationSortKey` | The fixed widths (prefix 10, digits 10) depend on `Transformation.Tag` being Text 10. If the producer makes `Tag` longer, the key would cut the prefix or the leading digits **without any error** and sort wrongly. Spaces inside the prefix also merge with the padding (`TR 1` ≈ `TR1`). Neither can happen today. | Optional: add "Assumes Tag ≤ 10 characters (Transformation.Tag is Text 10)" to the function description at the next edit. Record the dependency in the KB entry for `CVP_VF_Transformation_CS` (consumers of `Tag`). |
| F32 | INFO (performance) | Performance | `ListSort` By with a function | The key may be computed on every comparison, which is about 2 n log n calls (*inferred* from the generated code). At n ≈ 143 that is about 2 000 calls of a loop of 10 steps or fewer: negligible. At the 10 000-row limit it is about 270 000 calls, still well under a second. | None. Look at it again only if the Q6 baseline is slow (design §4.2 cost note). |
| F21 | INFO (tool gap, still open) | Process | `GetCalculatorTransformations` | `oml review` cannot read the GroupBy source of Q2, Q3 or Q4. | Check M-S3b-2 at the merge. |
| F24 | INFO (carried, for S4) | Correctness (future) | `TransformationItem.Benchmarks` | All transformation items share one empty list. Harmless now. | S4: duplicate per item and assign it **before** `ListAppend(TransformationItem)`. |
| F25 | INFO (carried, QA) | Correctness | Q4 Only With on NumberFormat | Rows with a null `NumberFormatId` would be dropped without any message. | QA compares the count (below). |
| F27 | INFO (carried, QA) | Observability | `LogBuilt` | The "transformations" count is the number of distinct active (calculator, transformation) pairs. | QA reads it that way. |
| F28 | INFO (carried, merge) | Process | the producers `CVP_VF_Transformation_CS` and `CVP_VF_Relationships_CS` | The producer files were pulled on 2026-12-15. | Refresh a reference that Studio flags as outdated. |

Resolved or replaced: **F26** (lexical Tag order) is replaced by the CH17 natural order and implemented. **F22** stays resolved.

Not findings (checked):
- The function runs on the server with no DB access, so a `Function = Yes` server function is allowed in the ListSort By. `validate` reports 0 errors on the node.
- `LongIntegerToText(TransformationId)` accepts the identifier (validate is clean). Ids are positive, so there is no sign character in the key.
- `IsMandatory` on the `Tag` input is fine: an empty `TransformationTag` passes `""`.
- The Q4 sort no longer matters for the output order. It only keeps the Max Records cut deterministic, which the tripwire refuses anyway.

### Security (os-standards §6)
There is nothing new. The function is private, handles only text and has no DB access. No inputs reach the API.

### Performance (§4)
4 round trips, no N+1. One in-memory sort of Q4 (F32). The assembly is unchanged.

### Merge checklist for the developer (Service Studio Compare-and-Merge, BL, S3b)
Before merging: `oml studio versions CVP_CalculatorCatalog_BL` must still show v3 as the latest. The file installed for the merge must be **s3b**, not `pub1217d` (F29).
The diff must show **only**:
- M-S3b-1. **Changed** `GetCalculatorCatalog`:
  - 2 new locals: `TransformationItem` and `TransformationItems`.
  - New aggregate `GetCalculatorTransformations`, after `GetCalculatorKPIs`.
  - Changed: the tripwire condition, the `LogTruncation` and `LogBuilt` messages, and the Description.
  - Node `SortTransformations` on the **False** branch of `TruncationTripwire`, **before** `ForEachCalculator`, not inside it and not on the True branch.
  - Inside `ForEachCalculator`, after `ForEachKpi`: ClearTransformationItems → ForEachTransformation [IfTransformationOfCalculator → BuildTransformationItem → AppendTransformationItem] → DuplicateTransformationItems → DuplicateCapabilityItems → DuplicateKpiItems → AssignChildLists (3 assignments) → AppendItem.
  - No inputs and the same output.
- M-S3b-2. Open `GetCalculatorTransformations` (F21) and confirm:
  - both joins are **Only With**;
  - the filter is `CalculatorTransformation.Is_Active = True and Transformation.Is_Active = True`, with nothing on Calculator;
  - **Group By** has CalculatorId, TransformationId, TransformationTag, TransformationName, TransformationDescription and NumberFormatLabel, with **no** aggregate function;
  - Sorting is **CalculatorId, TransformationId** only (no Tag);
  - Max Records is `Site.CalculatorCatalog_MaxRecords`.
- M-S3b-3. Open `SortTransformations`:
  - Action is (System) `ListSort`;
  - List is `GetCalculatorTransformations.List`;
  - **By** is `BuildTransformationSortKey(TransformationTag, TransformationId)`;
  - Ascending is True or the default.
- M-S3b-4. **Added** server action `BuildTransformationSortKey`:
  - **Function = Yes** and **Public = No**;
  - inputs `Tag` (Text) and `TransformationId` (Transformation Identifier), output `SortKey` (Text);
  - locals T, Digits, IdText, Pos;
  - flow: Normalise → IsPosValid ⇄ IsDigit/TakeDigit → BuildKey → End;
  - the BuildKey expression is as in the conformance table.
- M-S3b-5. **References**:
  - added: `CVP_VF_Transformation_CS` (Transformation);
  - changed: `CVP_VF_Relationships_CS` (+CalculatorTransformation) and (System) (**+ListSort only**);
  - nothing else. If Studio flags a reference as outdated, refresh it (F28).
- M-S3b-6. **Nothing else**: the six structures, the site property, `CatalogUnavailable` and the module description are unchanged. Any removal or rename: stop. TrueChange must show **0 errors and 1 warning** (public server action).
- M-S3b-7. Publish (v4 expected) and say "published". Then **republish `CVP_ExternalInterface`** (DEF-02, task 3.P2) and say "published" again.

### What QA must test (3.Q)
- **Natural order, natural data:** in every calculator, the transformations follow the key rule: TR.2 before TR.10, TR.9 before TR.10, TR.10 before TR.100. Compare each calculator's list with the order computed from the rule (design §14).
- **F1 fixtures** on a `QA-AIPI5-` calculator:
  - an **empty Tag** comes first (two empty tags: by Id);
  - `tr.3` and `TR.3` tie, by Id (**case**);
  - `TR.03` and `TR.3` tie, by Id (**leading zero**);
  - `TR.` (no number) comes after every `TR.<n>`, by Id;
  - `AB.1` comes before `TR.1` (prefix);
  - optionally: an all-digit tag (after the empty tags, before the letter prefixes) and a tag with spaces at the ends (treated as trimmed).
- **R2-AC1 fields:** `id`, `tag`, `name`, `description`, `numberFormat` (Currency, Decimal, Integer or Percentage, never null), `benchmarks: []`. An empty `tag` or `description` comes back as `null` (TC-S3-08).
- **F3 fixtures** (R2-AC6): an inactive link with an active transformation is left out; an active link with an inactive transformation is left out.
- **Duplicates (Q16 extended):** the same transformation linked twice to one calculator gives one item. The same transformation on two calculators appears under both, each in its natural position.
- **R2-AC7 / F22:** 2 calculators with different lists plus 1 with none (`transformations: []`). No calculator shows another calculator's list.
- **F25:** the logged "transformations" count equals the SQL Sandbox count of distinct active (calculator, transformation) pairs with an active transformation (143 expected with natural data).
- **Tripwire (optional):** set `CalculatorCatalog_MaxRecords` to the Q4 count → 500 and "Q4 (transformations)" in the log. Reset it to **10000**.
- **Regression:** the S1 and S2 scenarios, plus the ConnectedInsights smoke test after the EI republish.

### Must be fixed before install
Nothing blocking. Recommended: F29 (correct the 06 history and make sure s3b is the file installed).

### Positive notes
- The design choice (in-memory key, no `TextToInteger`) cannot turn odd data into a 500, and Q4, Max Records and the tripwire stay as they were.
- The key is fixed-width and readable, and the developer worked through it with an example that I could re-derive exactly.
- The (System) `ListSort` reference was added cleanly. Only that element changed, and the developer corrected an earlier "tool gap" conclusion by trying `oml` first.
- The contract is frozen (byte-identical), and the run is clean (0 errors, check --diff 0).

### Questions for the author
1. `TR` (no dot, no number) sorts **before** `TR.1`, because `tr` and `tr.` are different prefixes. Only `TR.` comes after the numbered tags. Is that what the PO expects (A15 [ASSUMPTION])? It cannot happen in today's data.
2. Will you tell Desiree about CH17 (the spec header says "to be informed")? This is needed before the DoD.

### Acceptances (to be filled by the developer)
| Finding | Accepted by | Date | Reason |
|---|---|---|---|
| | | | |

### Observed conventions
none new

---

## Review 6 (BL, S4) — `CVP_CalculatorCatalog_BL`, slice S4 (benchmarks + hardening), staged, before install (2026-12-17)

**Verdict:** APPROVED WITH COMMENTS
(no BLOCKER, no MAJOR. Three MINOR findings: two are about the consumer doc (F33, F34) and one is about the S3 task status (F35). None blocks install. Fix F33 and F34 before the doc goes to the consumer. Answer F35 before 4.Q.)

Reference documents: 01-spec.md v0.5 (R2-AC2–AC5, BR5, BR6, BR8, BR9, Q13, Q15), 02-design.md v0.7 (§4.2, §14, R5), ADR-01/02/03, 04-tasks.md (4.0–4.D1), 06-implementation.md (Slice S4), Reviews 1–5 (F7, F21, F22, F24, F28), `projects/ai-platform-integration/docs/calculators-api-v1.md` (draft), os-standards, team-conventions.md, knowledge-base/README.md (+ `00-landscape.md`).

### Scope and evidence
- Staged: `C:\Users\presende\AppData\Local\Temp\claude\s\619766986843\scratchpad\oml\CVP_CalculatorCatalog_BL.s4.staged.oml`
- Source: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.pub1217f.oml`, published **v4**. Its structures and site properties are byte-identical to s3b.
- Freshness (`oml studio versions --refresh`): BL v4 (13:51 UTC) is the latest. `CVP_ExternalInterface` v123 is the latest. `oml studio tabs`: none open.
- Spec applied: `spec/s4-bl-spec.json`. Review report: `...\scratchpad\oml\CVP_CalculatorCatalog_BL.s4.review.md` (1 added, 0 removed, 0 recreated, 0 renamed, 1 changed, 0 risks, 1 new finding `deep-nesting`).
- Commands run, all read-only:
  - `oml describe GetCalculatorCatalog` (staged and v4).
  - `oml inspect --only structures,siteProperties`: `cmp` against v4 shows **byte-identical**.
  - `oml inspect --only references`: diffed by element.
  - `oml validate`: 0 errors, 1 warning (the known `PublicServerAction`).
  - `oml check --diff v4 s4`: introduced 1 (`deep-nesting`, low), fixed 0.
  - `oml query` on the actions: Description, Public, Function, CacheInMinutes.
  - `oml inspect --only entities,references` on the producer `CVP_Benchmark_CS`.

### Summary
The staged body matches design §4.2 row Q5 and the S4 rows of the spec and tasks.
- **Q5:** reads `TransformationBenchmark` alone. It filters on `Is_Active` and both identifiers not null, has no Group By (BR9), sorts by CalculatorId, TransformationId, Id (Q15), and takes Max Records from the site property.
- **Assembly:** the benchmarks are built per (calculator, transformation) pair. The working list is cleared before each refill, and a `ListDuplicate` copy is assigned **before** `ListAppend(TransformationItem)`, so F24 is resolved.
- **Tripwire and log** cover Q5.
- **Cache in Minutes = 5** is set on `GetCalculatorCatalog`.
- **Contract** (signature, structures, site property) is frozen. The only new reference is the entity-only `CVP_Benchmark_CS`.

The open points are the `deep-nesting` check (accepted as low, F36), a few consumer-doc inaccuracies, and S3 task rows that are still "To do".

### Spec / design conformance (S4)
| Item | Expected | Real staged model | Result |
|---|---|---|---|
| Q5 `GetTransformationBenchmarks` | `TransformationBenchmark` alone; `Is_Active = True`, CalculatorId and TransformationId not null (both optional FKs); **no Group By**; sort CalculatorId, TransformationId, Id; Max Records = site property | `TransformationBenchmark where TransformationBenchmark.Is_Active = True and TransformationBenchmark.CalculatorId <> NullIdentifier() and TransformationBenchmark.TransformationId <> NullIdentifier() order by TransformationBenchmark.CalculatorId, TransformationBenchmark.TransformationId, TransformationBenchmark.Id max Site.CalculatorCatalog_MaxRecords`. It shows no `group by`, and `oml review` lists no unreadable GroupBy for Q5 | OK (BR5, BR9, Q15) |
| Optional FKs | the producer has `CalculatorId` and `TransformationId` optional | the producer shows `mandatory: false` on both; the Decimals are (37,8) and optional | OK (filter needed and present) |
| Values as stored | Conservative / Likely / Optimistic → STRUCT, Decimal(37,8), JSON `conservative`/`likely`/`optimistic` | `BenchmarkItem.Conservative/Likely/Optimistic = …TransformationBenchmark.Conservative/Likely/Optimistic`, with no expression around them. The STRUCT is unchanged (Decimal 37,8, JSON names from Review 1) | OK (BR6, R2-AC2, R2-AC5) |
| No DB call in a loop | 5 aggregates at the top level | Q1–Q5 run before the tripwire. The loops hold only Assign, If, `ListClear`, `ListAppend`, `ListDuplicate` | OK (§4 N+1) |
| Pair matching | each calculator's own rows; the same transformation under two calculators is not mixed | `If Q5.CalculatorId = current calculator.Id and Q5.TransformationId = current Q4 row.TransformationId` | OK |
| F24 | the working list is cleared before refill, and the copy is assigned before `ListAppend(TransformationItem)` | `ClearBenchmarkItems` → For Each Q5 [If → `BuildBenchmarkItem` → `AppendBenchmarkItem`] → `DuplicateBenchmarkItems` → `AssignBenchmarks` (`TransformationItem.Benchmarks = DuplicatedList`) → `AppendTransformationItem`. No list that was already appended is touched again | OK (**F24 resolved**) |
| BR8 | no row → `[]`; a stored 0 → 0 | no match → the working list is cleared and the duplicate of an empty list is assigned → `[]`. Values are copied as they are, so 0 stays 0 (and a DB null reads as 0, spec §6 data note) | OK (R2-AC4, R2-AC5) |
| Row order | by row Id within a pair | Q5 is ordered CalculatorId, TransformationId, Id, and the inner loop keeps that order | OK (Q15) |
| Tripwire and logs | Q1–Q5; the log names the level | condition ORs Q1..Q5; the `If()` chain ends with "Q5 (benchmarks)"; `LogBuilt` shows the Q5 length | OK (F39 on what is counted) |
| Cache | Cache in Minutes = 5 on `GetCalculatorCatalog` | `CacheInMinutes: 5` on `GetCalculatorCatalog`; `null` on `BuildTransformationSortKey` | OK (F37) |
| Description | updated | "Builds the full calculator catalogue (AIPI-5, v1 contract): calculators with their active capabilities, KPIs, transformations (natural tag order) and active benchmarks. Read only. Result cached for 5 minutes. Raises CatalogUnavailable…". `Public: true` | OK (closes F8) |
| Contract frozen | signature + 6 structures + site property | `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT [public]`, the same as v4. Structures and site properties are **byte-identical** to v4 | OK (no MAJOR) |
| Nothing removed or renamed | | `oml review`: 0 removed, 0 renamed | OK |
| References | `CVP_Benchmark_CS` (TransformationBenchmark) only | the element diff from v4 shows only **added `CVP_Benchmark_CS` (TransformationBenchmark)**. No other reference changed: the FK types (Calculator, Transformation, User) were already referenced. No `CVP_Benchmark_BL`, no `CVP_BenefitAnalysis_CS` | OK |
| Layering and cycle | new app edge CVP Core REST → CVP Core Benchmark, no cycle | `CVP_Benchmark_CS` references (System), `CVP_CostAnalysis_CS`, `CVP_System_CS`, `CVP_VF_Calculator_CS`, `CVP_VF_Channel_CS`, `CVP_VF_ExperienceJourney_CS`, `CVP_VF_Measure_CS`, `CVP_VF_Relationships_CS`, `CVP_VF_Transformation_CS` (all Core `_CS`). A reference is not transitive in the BL. Nothing references CVP Core REST (KB `00-landscape.md`; `CVP_ExternalInterface` has 0 consumers), so there is no path back. The known cycle `CVP_Benchmark_BL → … → CVP_BenefitAnalysis_CS` is not entered | OK (F40: design note) |

### Cache (checked)
- **Placement:** the property is on the public BL action, so it applies wherever the action is called, including `CVP_ExternalInterface.CalculatorsGetList`.
- **Key:** the action has no inputs, so there is one entry per front-end server process (in memory). Publishing the BL clears it.
- **Exceptions:** the platform caches only a successful completion. A raised `CatalogUnavailable` (tripwire) or a DB error is not stored, so the next call runs again (TC-S1-10 covers recovery). The only thing that can stay stale for up to 5 minutes is a **successful** result: after QA sets `CalculatorCatalog_MaxRecords = 1`, a call can still return the cached 200 until the entry expires.
- **Kill switch:** it runs before the cached call. In `CalculatorsGetList`, the `If Site.Calculators_IsEnabled` node comes before `GetCalculatorCatalog` (Review 2), so the switch acts at once.
- **Logging:** `LogBuilt` is written only on a miss. This is the intended deploy marker.

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F33 | MINOR | Documentation (consumer contract) | `docs/calculators-api-v1.md` §2 | The doc says "`Is_Minimum` is not returned (the Product Owner confirmed it is not needed)". No such confirmation is recorded in the spec, `00-feature.md` or any review: it was an open question (Review 4 Q1, Review 5). The doc also names an internal attribute the consumer never sees. | Remove the sentence, or record the PO's confirmation (who, date) in `01-spec.md` open questions first. The consumer doc only needs the fields that exist. |
| F34 | MINOR | Documentation (accuracy) | `docs/calculators-api-v1.md` §3, §4, §7 | 1. **§4:** a benchmark value that was **never entered** (DB null) also comes back as `0` (spec §6 data note). The consumer cannot tell "0" from "no value", and the doc does not say so. 2. **§4:** the list "`name` when empty, capability, KPI and transformation `name`" is garbled. The calculator and transformation `name` are mandatory, so in practice only the capability and KPI names can be `null`. 3. **§3:** "A tag without a trailing number comes after the numbered tags of the same prefix" is presented as a rule, but it is a spec [ASSUMPTION] (A15). It also hides that `TR` sorts **before** `TR.1` (`tr` and `tr.` are different prefixes, Review 5). 4. **§7:** "cold start about 3 s" is a single sample (S1-18, the first call after a publish). | 1. Add: "A value that was not entered is also returned as `0`." 2. Rewrite as: "calculator `description` and `status`; capability and KPI `name`; transformation `tag` and `description`." 3. Add the example `TR.9`, `TR.10`, `TR.` and the note that `TR` comes before `TR.1`. Mark the rule "pending PO confirmation" until A15 is confirmed. 4. Say "about 3 s in one Dev measurement; QA figures follow". |
| F35 | MINOR | Process | `04-tasks.md` 3.P2, 3.Q (S4 "Depends on: S3 done") | Task 4.0 is Done on BL v4, but 3.P2 (republish `CVP_ExternalInterface`) and 3.Q (QA of S3) are still **To do**. EI is still v123. That fits a Service Center republish, which does not create a version (*inferred*), so the version number proves nothing either way. If 3.Q was not run, the S3 natural-order and transformation tests would first run on top of S4. | Confirm that 3.P2 was done and update the rows. If 3.Q was not run, run it on v4 before installing s4 (recommended), or record the developer's acceptance to run 3.Q and 4.Q together after the S4 publish. |
| F36 | INFO (accepted, low) | Maintainability | `GetCalculatorCatalog`, `deep-nesting` (5 levels, limit 4) | The nesting is real: calculator loop > transformation loop > If > benchmark loop > If. It is the same regular "clear → loop + If → append → duplicate" pattern at every level, and each node has an explicit name. Each If only filters the loop it sits in, so the depth does not hide a wrong branch, and the logic is correct (see the table). Flattening would need either `ListFilter` (its row-path behaviour on aggregate rows is unverified) or a helper action that cannot take aggregate rows as input. Both add risk for a small readability gain. | **Accept as low.** Record the acceptance below. Revisit only if the action grows again (v2) or if F38 calls for a cursor merge, which would also flatten it. |
| F37 | INFO | Correctness (cache) | the cached result of `GetCalculatorCatalog` | With the cache on, callers may get the **same in-memory object** as the cached entry (*unverified* for the O11 runtime). Today the only consumer assigns it to `Response` and `OnResponse` rewrites only the serialised text, so nothing changes it. | Rule for future consumers: never change the returned lists in place (`ListSort`, `ListAppend`, `ListRemove` on `CalculatorCatalog.Calculators` or children). `ListDuplicate` first. Mention it in the action description at the next edit (description only, no signature change). |
| F38 | INFO (performance) | Performance | benchmark loop | The inner loop walks **all of Q5** for each matching transformation item, so the cost is about pairs × L5. With today's data (about 143 pairs × about 89 rows ≈ 13 000 comparisons, 06) that is negligible, and the 5-minute cache absorbs it. It grows quadratically. Design §4.2 / task 4.2 said "filter Q5 once per calculator". 06 declares the loop style but not this point. | Accept for v1. If the Q6 baseline cold call is slow, or Q5 grows into the thousands, use a cursor merge (Q4 and Q5 are both sorted by CalculatorId, TransformationId after a re-sort) or pre-filter per calculator. Correct 06 "Deviations (S4)" to name it (editorial). |
| F39 | INFO (QA) | Observability | `LogBuilt` / tripwire on Q5 | Q5 counts **every** active row with both ids set, including rows of pairs whose link or transformation is inactive (these are never shown). So the logged "benchmarks" count and the tripwire level are higher than the number of items in the JSON. | QA: compare the log count with the SQL count of the Q5 filter, and compare the JSON item total with the oracle limited to Q4 pairs (ora-5). Both are expected to differ. |
| F40 | INFO | Documentation | 06 S4 References row / brief ("CVP_Benchmark_CS references only VF `_CS` modules") | `CVP_Benchmark_CS` also references `CVP_CostAnalysis_CS` and `CVP_System_CS` (file pulled 2026-12-15). This has no effect: the BL references only `TransformationBenchmark`, and references are not transitive. | Editorial only if a document repeats it. F28 also applies: the producer file is from 12-15, so refresh at the merge if Studio flags it. |
| F21 | INFO (tool gap, still open) | Process | Q2–Q4 Group By | `oml review` cannot read the Group By of Q2–Q4. It has nothing to read on Q5 (no Group By). | Merge checklist M-S4-2. |

Resolved or checked: **F24** resolved. F8 resolved (the action description no longer has S-slice wording). F25, F27 and F28 still apply as in Reviews 4 and 5.

### Consumer doc `docs/calculators-api-v1.md`: other points checked (accurate)
- Endpoint, GET only, no parameters: accurate. HTTPS: accurate. No authentication (BR4, ADR-01): accurate. CORS with DEF-01: matches spec v0.4/v0.5. "Deny" is Studio's name for Restrict.
- BR1 (all calculators, filter on `isActive`/`status`): accurate.
- Active only, one item per distinct capability, KPI or transformation: accurate (Q16).
- Calculator, capability and KPI order: accurate. Benchmarks by row id: accurate (Q15).
- `[]` rules: accurate.
- §5 benchmarks:
  - all active rows per pair and as stored: accurate;
  - Q13 whole percent from ora-q13: accurate (4.4 Done; record it in `00-feature.md` as the task asks, if not done yet);
  - "trailing zeros possible": hedged correctly;
  - the R3 note on the calculators: accurate.
- §6 errors: the 500 body is accurate. "The catalogue is never returned truncated" is accurate, given F39.
- §7 cache per front-end server and the immediate kill switch: accurate (see the Cache section). The doc could add one line: "an error is not cached".

### Security (os-standards §6)
There are still no inputs and no SQL. Only the three decimal values are added to the output, with no ids, audit fields or personal data. The cache holds public catalogue data only. Nothing to report.

### Performance (§4)
5 bounded aggregates, one round trip each, with no N+1. One in-memory sort (Q4). The assembly cost is O(C × (L2 + L3 + L4) + pairs × L5) (F38). The 5-minute cache means the full cost is paid at most once per front-end server per 5 minutes. Nothing blocking.

### Merge checklist for the developer (Service Studio Compare-and-Merge, BL, S4)
Before merging: `oml studio versions CVP_CalculatorCatalog_BL` still shows v4 as the latest, and F35 is answered.
The diff must show **only**:
- M-S4-1. **Changed** `GetCalculatorCatalog`:
  - **Cache in Minutes = 5** (Properties pane);
  - Description changed;
  - 2 new locals: `BenchmarkItem`, `BenchmarkItems`;
  - new aggregate `GetTransformationBenchmarks`, after `GetCalculatorTransformations` and before `TruncationTripwire`;
  - changed: the tripwire condition and the `LogTruncation` / `LogBuilt` messages;
  - inside the True branch of `IfTransformationOfCalculator`, after `BuildTransformationItem`: ClearBenchmarkItems → ForEachBenchmark [IfBenchmarkOfPair → BuildBenchmarkItem → AppendBenchmarkItem] → DuplicateBenchmarkItems → AssignBenchmarks → AppendTransformationItem;
  - no inputs, and the same output.
- M-S4-2. Open `GetTransformationBenchmarks` and confirm:
  - one source, `TransformationBenchmark`, with no join;
  - the filter is `Is_Active = True and CalculatorId <> NullIdentifier() and TransformationId <> NullIdentifier()`;
  - **no Group By** and no aggregate function (BR9);
  - Sorting is **CalculatorId, TransformationId, Id** ascending;
  - Max Records is `Site.CalculatorCatalog_MaxRecords`.
  Also check that Q2–Q4 are unchanged (F21: Group By still present on each).
- M-S4-3. `AssignBenchmarks` sets `TransformationItem.Benchmarks = DuplicateBenchmarkItems.DuplicatedList`, and it sits **before** `AppendTransformationItem` (F24).
- M-S4-4. **Reference added**: `CVP_Benchmark_CS` (TransformationBenchmark only). **No** `CVP_Benchmark_BL`, no `CVP_BenefitAnalysis_CS`, and no other reference added, removed or changed. Refresh it if Studio flags it as outdated (F28, F40).
- M-S4-5. **Nothing else**: the six structures, the site property, `CatalogUnavailable`, `BuildTransformationSortKey` (still Function = Yes, not Public, no cache), and the module description are unchanged. Any removal or rename: stop.
- M-S4-6. TrueChange: **0 errors, 1 warning** (public server action). `deep-nesting` is an `oml check` rule, not a TrueChange warning.
- M-S4-7. Publish (**v5** expected) and say "published". Then **republish `CVP_ExternalInterface`** (DEF-02, task 4.P2; with 4.5 only if you chose the Swagger change) and say "published" again. The first call after that is a cold call.

### What QA must test (4.Q)
- **F4 fixtures** on a `QA-AIPI5-` calculator, with a linked, active transformation:
  - (a) a row with **zeros** (0 / 0 / 0) → `0` returned, compared as numbers (R2-AC5, BR8);
  - (b) **several active rows** for the same pair → all returned, in row Id order (BR9, Q15);
  - (c) a **negative** value → returned as stored (BR6);
  - (d) an **inactive row** for a linked pair → left out, while the active rows of that pair stay (R2-AC3, BR5);
  - (e) optionally, a row with an empty CalculatorId or TransformationId → never shown.
- R2-AC4: a transformation with no active row → `benchmarks: []`.
- **Isolation (F24):** two transformations of one calculator with different rows. The same transformation under **two calculators** with different rows: each shows only its own.
- R2-AC6: a benchmark row of an inactive link or an inactive transformation never appears.
- **Q13:** for the Percentage transformations, values are whole percent (for example 5, not 0.05), equal to the stored values (ora-q13), with no conversion.
- **Totals:** the JSON benchmark item total equals the oracle restricted to Q4 pairs (ora-5). The log count equals the SQL count of the Q5 filter (F39).
- **Cache:**
  - two calls within a minute return the same body, and the second is faster;
  - after a fixture edit, the change shows only after **more than 5 minutes** (or after a republish);
  - for the tripwire test (`CalculatorCatalog_MaxRecords` = 1), **wait more than 5 minutes** after setting it, or republish. Then expect a 500 with "Q1 (calculators)" in the log. Reset to **10000** and expect a 200 at once (an error is not cached);
  - the kill switch (`Calculators_IsEnabled` = False) gives a 500 **at once**, even with a warm cache. Reset to True.
- **Q6 baseline:** keep the cold call (about 3 s) apart from the uncached and cached p95 and the payload size. Record them in the Q6 table.
- **Regression:** S1–S3 (including 3.Q if it was deferred, F35), plus the ConnectedInsights smoke test (R10) after the EI republish.

### Must be fixed before install
Nothing blocking. Before 4.Q: answer F35. Before the doc goes to the consumer (4.D1): F33 and F34.

### Positive notes
- F24 was done exactly as asked: the copy is assigned before the append, and the working list is cleared only before each refill. The S3 hand-over note was honoured.
- Q5 is minimal and correct: no join is needed, the optional FKs are guarded, there is no Group By (BR9), the sort is deterministic, the query is bounded, and the tripwire covers it.
- The cache went in with `oml`, on the right action. The kill switch stays outside it, and errors are not cached.
- The contract was frozen across all four slices, and the reference footprint is minimal (entity-only, no BL modules, no cycle).
- The deviations and the `deep-nesting` finding were declared openly, with options for the reviewer.

### Questions for the author
1. F35: were 3.P2 and 3.Q done on v4?
2. F36: do you accept `deep-nesting` (low) for v1? Record it below.
3. F33: did the PO confirm `Is_Minimum`, and if so, when?

### Acceptances (to be filled by the developer)
| Finding | Accepted by | Date | Reason |
|---|---|---|---|
| | | | |

### Observed conventions
none new


### Author answers and acceptances (Paulo, 2026-12-17)
- F36 (`deep-nesting`, low): **accepted** for v1 by Paulo, 2026-12-17.
- F35: accepted: 3.P2 and 3.Q are covered by 4.P2 and 4.Q (BL v5 published). 04-tasks.md updated.
- F33 (`Is_Minimum` wording), F34 (null-as-0, null-field list, TR ordering note, cold-start sample), F37 (note on lists) and F38 (cost note): fixed by os-developer in `docs/calculators-api-v1.md` and `06-implementation.md`.

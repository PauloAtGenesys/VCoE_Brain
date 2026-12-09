# IBD (Impact by Design): baseline of the existing model

- **Status:** Draft v0.2, pending the developer's review (answers of 2026-12-09 recorded in section 8). Business facts marked *to confirm* come from the model, not from the business.
- **Date:** 2026-12-09. **Author:** os-analyst, with os-architect input (layers and dependencies).
- **Source:** `knowledge-base/` (read from the Dev model with `oml` on 2026-12-07), re-checked against Dev on 2026-12-09. Details and evidence stay in the KB files linked below. This file is the project view, not a copy.
- **Environment:** Dev (`gcsi-dev.outsystemsenterprise.com`). Release state: **not released**, only the skeleton is tested in Prod.

## 1. Re-check against Dev (2026-12-09)
| Module | Published version | Last publish | Changed since the KB read? |
|---|---|---|---|
| IBDSurveyTaker | 1471 | 2026-12-07 04:41 UTC (Linus Ng) | No (KB read the same day, after it) |
| CVP_ValueDiscovery | 528 | 2026-12-07 17:03 UTC (Paulo Resende) | Pulled and compared counts (6 screens, 51 blocks, 6 server actions, 4 structures, 8 UI flows, 2 static entities): same as the KB |
| CVP_ValueDiscovery_CS | 195 | 2026-11-30 | No |
| CVP_ValueDiscovery_BL | 79 | 2026-11-30 | No |
| CVPCoreAuthentication_BL / _CS | 20 / n/a | 2026-09-30 | No |

Not re-read in depth: only counts of `CVP_ValueDiscovery` were compared. The other modules rely on the versions above being unchanged.

## 2. What IBD is
A **study** (`ValueDiscovery`) is an IBD engagement for one customer account. A Genesys analyst configures it, invites customer **survey takers** by e-mail, and the survey takers rate the maturity of their CX/EX in each **discovery scope** of a **framework**. The analyst inspects the answers and extracts them to Excel. The collected data is meant to feed the final phase of the study analysis (**to be built**, planned to live in `IBDSurveyTaker`, see CLAUDE.md of the project).

## 3. Applications, modules and layers
| Application | Module | Type / layer | Role in IBD | KB file |
|---|---|---|---|---|
| CVP App Value Discovery | `CVP_ValueDiscovery` | Reactive Web, End-User | Analyst console (study list, study configuration, survey takers, form inspection, backoffice catalogue) | [cvp-app-value-discovery.md](../../../knowledge-base/02-apps/cvp-app-value-discovery.md) |
| CVP IBD Survey Taker | `IBDSurveyTaker` | Reactive Web, End-User | Customer-side survey and maturity radar summary. No entities | [cvp-ibd-survey-taker.md](../../../knowledge-base/02-apps/cvp-ibd-survey-taker.md) |
| CVP Core Value Discovery | `CVP_ValueDiscovery_CS`, `CVP_ValueDiscovery_BL` | Service, Core | All IBD data (27 entities) and logic | [cvp-core-value-discovery.md](../../../knowledge-base/02-apps/cvp-core-value-discovery.md), [data model](../../../knowledge-base/01-data-model/CVP_ValueDiscovery_CS.md) |
| CVP Core Authentication | `CVPCoreAuthentication_BL`, `_CS` | Service / Reactive, Core | E-mail one-time code and 1-hour session for survey takers | [cvp-core-authentication.md](../../../knowledge-base/02-apps/cvp-core-authentication.md) |

Shared, not owned by IBD: CVP Core Value Proposition (session engine, `ExerciseSession`, `ExerciseType`), CVP Core Collaboration, CVP Access Rights (`IdentifyUserType`), CVP Core Value Framework (industry taxonomy), themes `GenesysSpark_TH` / `GenesysGlobalWeb_TH`.

```mermaid
flowchart TD
  A[CVP_ValueDiscovery<br/>analyst UI] --> CS[CVP_ValueDiscovery_CS / _BL<br/>Core data and logic]
  S[IBDSurveyTaker<br/>survey UI] --> CS
  S --> AUTH[CVPCoreAuthentication_BL]
  AUTH --> CS
  CS --> AUTHCS[CVPCoreAuthentication_CS]
  A --> VP[CVP_ValueProposition]
  S --> VP
  CS --> VP
  A -.e-mail IBDSurveyEmail with link.-> S
```
Canvas: End-User -> Core only, no upward references. **Application-level cycle** Core Value Discovery <-> Core Authentication (the Authentication BL reads `SurveyTaker`). Module level is acyclic.

## 4. Data model (summary)
Full model: [CVP_ValueDiscovery_CS.md](../../../knowledge-base/01-data-model/CVP_ValueDiscovery_CS.md).
- **Catalogue:** `DiscoveryFramework` > `DiscoveryScope` (tier 1-3 through `ParentScopeId`) > `DiscoveryQuestion` (People / Process / Technology). `QuestionTemplate` packages scopes and questions.
- **Engagement:** `ValueDiscovery` (one study, linked to a Value Proposition `ExerciseSession`), `BusinessUnit`, `SurveyTaker` (status Invited / Registered / Locked, access expiry), `DiscoveryAnswer` (maturity level Great..None/NA, notes, flags), `ValueDiscoveryChallenge` / `Goal` / `KPI` with answer links, `ValueDiscoveryInspectionNote`, `ValueDiscoveryDiscoveryQuestion` (analyst notes and score override).
- **Links:** `QuestionTemplateSurveyTaker` (question and answer counters = progress), `SurveyTakerDiscoveryScope` (priority per participant), `ValueDiscoveryQuestionTemplate` (default template), others.
- 5 static entities. No unique indexes known. All entities Public.

## 5. Functional baseline
### 5.1 Analyst console (`CVP_ValueDiscovery`)
1. **My studies** (`ImpactByDesign`): list filtered by creator, create / open / edit a study.
2. **Study configuration:** name, brief, status, account name, primary contact, Salesforce opportunity URL (text only), Genesys lead, target close date (used as survey deadline), default template. Saving creates the `ValueDiscovery` and its Value Proposition session.
3. **Business units**, **survey takers** (single form or Excel import, template assignment, **Send survey** e-mail `IBDSurveyEmail` with the survey link), **survey notes**.
4. **Form inspection:** answers per scope and question, average score, flag for follow-up, highlight, analyst notes and score override, **Extract Survey Data** to Excel.
5. **Backoffice** (framework organisation, questions, question templates, all studies, role levels, role types).

### 5.2 Survey (`IBDSurveyTaker`)
1. The participant opens the e-mailed link (`Key`, `SessionId`, `SurveyTakerId`) -> Welcome -> Email (types e-mail, receives a 12-character code) -> Access (types code) -> Before you begin -> Maturity levels -> **ValueDiscovery** (main survey) -> Summary (radar chart) / Review -> Confirmation.
2. In the survey: step through framework and scope pages, rate each question, mark the "highest priority", record technology used, drag scopes to prioritise, link challenges / goals / KPIs, review and submit.
3. A logged-in Genesys employee skips the code and goes straight to the survey.

### 5.3 Business rules found in the logic (to confirm with the PO)
- Survey **tier** = highest tier among the scopes of the participant's templates; tier 1 shows a video per scope.
- Questions of a survey = active questions of the scopes in the templates linked to the survey taker. A question counts as answered when a maturity level is set. Progress = answers / questions.
- New survey takers receive the study's **default template** and the e-mail is the access key (a `CVPUser` is created if the e-mail is unknown).
- Priorities start from `DiscoveryScope.Order`, drag-and-drop rewrites them.
- **Submission is not recorded (gap, intent known):** Submit, Review and Confirmation only navigate. No status change, no e-mail to the study lead. The intended behaviour is in section 8 (answer 2).

## 6. Roles, integrations, environment
- **Roles:** none defined in any IBD module. `CVP_ValueDiscovery` accepts any Registered user (menu visibility by user type is decided in the theme); `IBDSurveyTaker` has 13 of 14 screens Anonymous.
- **Integrations:** e-mail (OTP and survey invitation), Excel import / export, YouTube iframes. No REST, SOAP, Snowflake, LLM, timers or Advanced SQL in the IBD modules. Salesforce is a text field only.
- **Site property:** `ValueDiscoveryExerciseTypeName` (default "Value Discovery & Design") in `CVP_ValueDiscovery_CS`.
- **Environments / URLs / test users:** to be completed (project CLAUDE.md has `<TBD>`).

## 7. Known problems (from the KB, severity as recorded there)
Details, fixes and evidence are in the KB files. Everything here is **not yet decided or scheduled**: it needs the developer and PO before it becomes a card.

| Sev | Area | Finding |
|---|---|---|
| BLOCKER* | Survey security | *The OTP being off is intended (section 8, answer 1), but the IDOR below stays open.* The one-time code is a UI step only: session validation is disabled (`ValidateSession` not called on executed paths) and server actions trust the ids sent by the client (IDOR on answers, priorities, challenges / goals / KPIs) |
| BLOCKER | Survey security | `OpenValueDiscovery` (Anonymous) lists **all** studies; `NewValueDiscovery` (Anonymous) creates and deletes framework links; Welcome / Review expose account and study names by id |
| BLOCKER | Authentication | OTP stored in clear text, no expiry, no attempt limit, not cleared after use. Public REST `AthenticateUserMethod` always returns `IsUser = True` |
| BLOCKER | Analyst console | IDOR on `IBDDashboard(ValueDiscoveryId)`; no role guards the Backoffice screen (only the menu hides it); `Redirector` is an anonymous open redirect |
| BLOCKER | Core | No role or ownership check in any Core action; PII entities Public; application-level cycle with Authentication |
| MAJOR | Functional gap | Survey submission is not persisted and the study lead is not notified |
| MAJOR | Data | Max Records 50 on question / answer aggregates (silent truncation), no unique indexes (duplicate links, duplicate e-mails) |
| MAJOR | Performance | N+1 queries and saves in survey, summary, form inspection, Excel import and template building |
| MAJOR | Config | `like "%Value Discovery%"` literal instead of the site property; hardcoded default YouTube URL; survey e-mail sender empty in the model; "Impact by Design" menu shown to Partners |
| MINOR | Dead code | `WelcomeLEGACY`, stubs (`DeleteValueDiscoverySession` linked to "Delete Study", `SendReminder`, `RemoveTemplate`), unused boxplot and collaborator blocks |

## 8. Answers and open questions
### Answered by the developer (2026-12-09, not yet reviewed by the PO)
| # | Question | Answer |
|---|---|---|
| 1 | Is the OTP / session check disabled on purpose? | **Yes, the OTP is meant to be off** for now. *To confirm:* is this only until go-live, or permanent? Whatever the answer, the server actions still trust the ids in the URL (IDOR), so the access model without OTP must be decided before the app is released. |
| 2 | What must **Submit** do? | The survey taker's submit must **mark that survey taker as having finished the survey**, and this must be visible to the **study lead** (status on the study side). Business rule, target: `SurveyTaker.SurveyTakerStatus` becomes completed on submit. *To confirm:* the exact status value (the static has only Invited / Registered / Locked, so a new "Completed" is needed), whether the study status also changes when all survey takers finish, whether the study lead also gets an e-mail, and whether answers lock after submit. |
| 6 | What must the final phase of the study analysis deliver? | A **report** and a **set of screens to evaluate the results**. **Not built yet; to be worked on later** as its own card(s). Out of scope of this baseline. *Needs from the PO later:* report content and format, who reads it, scope (one survey taker, one study, across studies), export. |

### Still open
3. Are `NewValueDiscovery`, `OpenValueDiscovery` and `WelcomeLEGACY` still needed?
4. What is the maximum number of questions per survey (Max Records 50)?
5. Who may use the Backoffice? Should Partners see "Impact by Design"?
7. How long may survey takers' personal data and answers be kept?
8. Which Aha! project, PO and developers own IBD? Which URLs and test users exist per environment?
9. Is `IBDSurveyTaker` live for customers in Prod, or only the skeleton?

## 9. How to use this baseline
- Features start from `/os-card` or `/os-feature <AHA-ID>`. The design's touch list must name the modules above and be checked against the open features.
- Every feature that touches these modules updates the KB files in the same feature (team rule).
- Any BLOCKER above that a feature touches must be raised in that feature's design, not fixed silently.

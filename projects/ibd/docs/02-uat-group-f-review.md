# IBD UAT group F: code review (UAT-05, UAT-12, UAT-13, UAT-14, UAT-15 placement)

- **Status:** Review 1, final. **Verdict: CHANGES REQUESTED** (2 MAJOR on UAT-05/UAT-13 behaviour, 1 MAJOR on UAT-12). No BLOCKER introduced by these fixes.
- **Author:** os-reviewer. **Date:** 2026-12-09.
- **Scope:** read-only review of the **published Dev** versions. Nothing was modified, installed or published.
- **Versions reviewed:** `CVP_ValueDiscovery` v528 (Paulo Resende, 2026-12-07 17:03 UTC), `IBDSurveyTaker` v1471 (Linus Ng, 2026-12-07 04:41 UTC). Also read for context: `CVP_ValueDiscovery_CS` v195, `CVP_ValueDiscovery_BL` v79, `CVP_ValueProposition_BL` v327, `CVP_AccessRights_LIB` v21.
- **Method:** `oml studio pull` (published and earlier versions), `oml review` before/after, `oml check --diff`, `oml describe`, `oml flow`, `oml query`. KB read first (`cvp-ibd-survey-taker.md`, `cvp-app-value-discovery.md`). Not executed at runtime: everything below is from the model. Items marked *unverified* need a Dev test.
- **TrueChange / oml check:** `IBDSurveyTaker` 1455 to 1471: 0 introduced, 51 unchanged. `CVP_ValueDiscovery` 525 to 528: 0 introduced, 54 unchanged (all pre-existing, 0 warnings).

## 1. What changed in Dev (evidence of who did what)
| Defect | Implementing change found | Author / version |
|---|---|---|
| UAT-05 | `IBDSurveyTaker` v1456 to v1471 (16 publications, 2026-12-07 00:49 to 04:41). Net diff vs v1455 is **one screen**: `ValueDiscovery` (new `CurrentSectionCount`, `AssignCurrentSectionCount`, output `NumberOfSections`, text "Completion Rate X out of Y", increments in Increment/Decrement/JumpToScope) | Linus Ng |
| UAT-12 | **No change found.** v516 to v528 of `CVP_ValueDiscovery` and v193 to v195 of `_CS` / v77 to v79 of `_BL` contain no edit to the Form Inspection scope/navigator queries (see 3) | none identified |
| UAT-13 | **No change found** in `IBDSurveyTaker` (Welcome, Email, Access untouched in v1455 to v1471). Only related edit: v517 (Linus Ng) changed the ExerciseType filter of the play button in `SurveyTakersList` to `like "%Impact By Design%"` | Linus Ng |
| UAT-14 | `CVP_ValueDiscovery` v526 to v528: `ShowActiveOnly` input on `DiscoveryScopesList` / `DiscoveryQuestionsList`, switch in `AggregateView`, filter `ShowActiveOnly = False or DiscoveryQuestion.Is_Active` | Paulo Resende |

## 2. UAT-05: section numbering (IBDSurveyTaker)
**Expected:** count sections, max 15 (5 + 8 + 2 prioritization pages). **Met for normal Next/Back navigation; not met after "jump to scope" from the review pages.**

How it works (verified in `ValueDiscovery`):
- `InitialLoad` builds `NumberOfSections`: +1 per parent-scope group, and +2 on the last group of each framework (the last section plus the prioritization page). Per framework = parent scopes + 1. For the expected survey that is (5+1) + (8+1) = **15**. The counter is correct for Tier 2 and for Tier 1 (1 group + 1 prioritization per framework).
- `IncrementScopeOnClick` / `DecrementScopeOnClick` change `CurrentSectionCount` by 1 per page, and not on the last prioritization page to Review. Symmetric, consistent.

| # | Sev | Element | Finding | Fix |
|---|---|---|---|---|
| 5.1 | **MAJOR** | `ValueDiscovery/AssignCurrentSectionCount` (called from `JumpToScope`) | The action ignores its input `FrameworkIndexInput`. The `for each` runs over **all** frameworks and adds `ParentScopeConfiguration.Length + 1` for each, then adds `ScopeIndexInput`. After a jump the count is therefore **total sections (15) + scope index**, e.g. "Completion Rate 17 out of 15". The jump is reachable from the review pages (`DiscoveryScopeReviewAllFrameworks`, `DiscoveryFrameworkAllReview`, event `JumpToScope`). The original symptom (a wrong number) comes back on that path, and the max of 15 is broken | Sum only the frameworks **before** the target (`CurrentRowNumber < FrameworkIndexInput`), then add `ScopeIndexInput`. In the `Index not found` branch (`Position = -1`) set the count to 0 |
| 5.2 | MINOR | `CurrentSectionCount` default | Default is 0 (no default value), so the first page shows "0 out of 15" and the last prioritization page shows "14 out of 15"; 15 is never shown (Review shows 14). Decide with the PO whether the label means "completed" or "current page" (current page = start at 1) | Confirm the meaning; if "current", start at 1 and keep the jump formula consistent |
| 5.3 | INFO | `InitialLoad` aggregate `GetDiscoveryQuestions` (Max Records 50) | Sections are derived from the question rows. If a survey has more than 50 active questions, rows are cut silently, sections disappear and `NumberOfSections` is lower than 15. Related to UAT-07/UAT-08 *(volume unverified)* | Verify the number of questions of the Default and Executive templates; raise or remove the limit |
| 5.4 | INFO | `InitialLoad` | The last list row is the only trigger that closes the last framework. If the last row belongs to another tier than the survey tier, the last framework is not closed and not counted *(pre-existing, unverified with data)* | Test with a template that mixes tiers |

**Test in Dev (UAT-05):** (a) Tier 2 survey with 5 + 8 scopes: Next from page 1 to Review, check the label on every page (no gap, max 15 as agreed in 5.2); (b) Back from Review to page 1, the numbers decrease one by one; (c) from Review click each scope (jump) in both frameworks and check the label, then Next/Back after the jump; (d) a Tier 1 survey; (e) a template with fewer scopes.

**Verdict UAT-05: CHANGES REQUESTED** (5.1). Normal navigation is fine.

## 3. UAT-12: duplicate Business Drivers / Functional Capability blocks (CVP_ValueDiscovery)
**Expected:** 2 surveys = 5 blocks, not 10. **Not demonstrably fixed: no change addresses it, and the model still produces duplicates when a study has more than one linked template that contains the same scope.**

Evidence (v528, `oml describe`):
- `TemplateNavigatorTierOneScopes.GetQuestionTemplateTierOneScopes`: `ValueDiscoveryQuestionTemplate` joined to `QuestionTemplateTierOneScope` joined to `DiscoveryScope`, filtered by study and framework, **no group by / distinct**. One row per linked template that holds the scope, so a scope in 2 templates appears twice in the left navigator.
- `DiscoveryScopesList.InitialLoad` and `GetNestedScopes`: same join through `ValueDiscoveryQuestionTemplate`; the scope-id list (`DiscoveryScopeIdListStructure`) is built with `ListAppendAll` and **no `ListDistinct`**. `DiscoveryQuestionsList` is then rendered once per list item, so every duplicated scope id gives a duplicated block.
- `ValueDiscoveryQuestionTemplate` has one row per (study, template): `LinkTemplateToSurveyTaker` checks for an existing row before creating, so two surveys that use **the same template** do not duplicate. Two surveys on **different templates** (Default Level 2 and Executive, as in UAT-07/08) do. The UAT list does not say which case was tested.

| # | Sev | Element | Finding | Fix |
|---|---|---|---|---|
| 12.1 | **MAJOR** | `TemplateNavigatorTierOneScopes`, `DiscoveryScopesList` (+ `GetNestedScopes`) | Duplicates for scopes that exist in 2+ templates linked to the study; no de-duplication in any of the three | Group the aggregate by `DiscoveryScope.Id` (or `ListDistinct` on the id list) in the navigator and in `DiscoveryScopesList` / `GetNestedScopes` |
| 12.2 | MINOR | `DiscoveryQuestionsList.GetDiscoveryQuestionsByDiscoveryScopeId` | Lists **all** questions of the scope, not only those in the study's templates (`QuestionTemplateDiscoveryQuestion` is not joined) *(inferred as unintended; confirm with the PO)* | Join the study's templates when the design says so |
| 12.3 | MAJOR (existing, KB) | `GetNestedScopes`, `DiscoveryScopesList.InitialLoad` | Aggregate inside a loop, one query per scope, plus 2 server calls per question in `DiscoveryQuestionDetail` (see 6). Not introduced by this fix | Separate performance card (KB section 10) |

**Test in Dev (UAT-12):** study with 2 survey takers on the **same** template (expect 5 blocks), then on **two different** templates sharing the scopes (expect 5, currently expected to fail), then 3 survey takers. Check the navigator and the right pane separately. Ask Desiree which scenario she fixed and where (the change is not in the published model).

**Verdict UAT-12: CHANGES REQUESTED.**

## 4. UAT-13: admin / Employee opening a survey URL (IBDSurveyTaker)
**Expected:** Employee skips the code page; limited to Employees; documented path participant list > play button. **Not met reliably, and the bypass is not enforced as a limit.**

Evidence:
- The only Employee shortcut is in `Welcome.GetUserDetails`: `IdentifyUserType(GetUserId())`, and `Employee` navigates to `ValueDiscovery(Key, SessionId)`. Nothing else in the module was changed.
- `IdentifyUserType` (`CVP_AccessRights_LIB` v21) returns Employee for the groups `employeetype.Employee` **and** `employeetype.Contingent Worker`, so it is not limited to Genesys Employees only (contingent workers included).
- The play button (`SurveyTakersList.OpenIBD`) opens `<AppURL>Key=<key>&SurveyTakerId=<id>`. For the Employee branch, `Welcome` navigates **without `SurveyTakerId`**. `ValueDiscovery.InitialLoad` takes the survey taker from the "Session Control" JSON loaded by `SessionId`. `ValuePropositionSaveData` keeps **one row per (ExerciseSessionId, Label)**, and `SessionId` is the **engagement's** session found by `Key`. Session Control is written only by `Email.SendCode` (a participant who typed an e-mail). So an Employee who skips the code gets the survey taker of whoever last used the e-mail step in that engagement (or nothing, if nobody did), not the one chosen in the list.

| # | Sev | Element | Finding | Fix |
|---|---|---|---|---|
| 13.1 | **MAJOR** | `Welcome.GetUserTypeOnAfterFetch` to `ValueDiscovery` | The Employee bypass drops `SurveyTakerId`. The admin may open, and **write answers into**, another participant's survey (data integrity, privacy), or get an empty survey. The "documented path" (play button) does not select the participant in the bypass | Pass `SurveyTakerId` through (screen input on `ValueDiscovery`, or save Session Control for the Employee with the URL `SurveyTakerId` after checking that it belongs to the `Key`'s study) |
| 13.2 | **MAJOR** (existing, KB BLOCKER) | `Email.SendCode` / `ValuePropositionSaveData` (label "Session Control") | Session Control is shared by all participants of one engagement: two participants active at the same time overwrite each other's `SurveyTakerId`, and the next screen loads the wrong participant. Confirmed from the save/load actions; the runtime effect is *unverified*. Not caused by group F but it decides the result of UAT-13 and is a cross-participant data risk | Keep the survey taker in the URL / per-participant session, or label per survey taker (separate card, with the KB BLOCKER about session validation) |
| 13.3 | INFO (KB BLOCKER, baseline decision 2026-12-09) | `ValueDiscovery` and later screens | "Limited to Employees" is a UI redirect only. Anyone with `Key` and the session id can open `ValueDiscovery` directly (OTP not enforced, recorded decision "OTP off for now"). The bypass is therefore not a security control either way. No new general bypass was added by group F | Re-evaluate when the OTP is turned on |
| 13.4 | MINOR | `Welcome.GetUserDetails` | The Employee test also admits Contingent Workers. The Employee only skips the code if logged in **to this module** (separate login, `Common/Login`); an admin not logged in here still goes to Email *(unverified at runtime)* | Decide whether Contingent Workers are allowed; document the login requirement |
| 13.5 | MINOR | `SurveyTakersList.GetExerciseSessionDetails` | Play button uses `ExerciseType.Name like "%Impact By Design%"`; `SendSurveyEmail` uses `like "%Value Discovery%"`; `SurveyTakerSetup` uses `Site.ValueDiscoveryExerciseTypeName`. Three different selectors for the same app URL; the play button may open another URL than the e-mail | Use the site property everywhere |

**Test in Dev (UAT-13):** (a) logged-in Employee on `IBDSurveyTaker` opens the play-button URL for survey taker A: is it A's survey? Repeat with B; (b) after participant B used the e-mail step, repeat for A; (c) anonymous visitor and a Registered non-employee: must still see Welcome > Email; (d) a Contingent Worker (decide if allowed); (e) admin not logged in on `IBDSurveyTaker`. Document the path in the aha card only after 13.1 is fixed.

**Verdict UAT-13: CHANGES REQUESTED** (13.1). I could not find the "fix" the UAT list refers to.

## 5. UAT-14: zero scores of deactivated questions (CVP_ValueDiscovery)
**Expected:** zero scores of deactivated questions do not show; active/inactive filter. **Partly met: the filter works, the default still shows them, and Excel/average logic are not aligned.**

| # | Sev | Element | Finding | Fix |
|---|---|---|---|---|
| 14.1 | MINOR | `AggregateView.ShowActiveOnly` | Default is False, so deactivated questions (and their "0" average) are still shown until the analyst turns the switch on. The text of the defect says "must not show" | Default to True (or confirm with the PO that an explicit switch is enough) |
| 14.2 | MINOR | `DiscoveryQuestionDetail` (Core) and `AverageScore` | `Average = Round(ScoreAvg, 1)` of an aggregate over answers inner-joined to `MaturityLevel`; with no answers the value is 0. So an **active question with no answers also shows 0** (not "-"). Neither block checks `Is_Active` (not needed once the list filters) | Show "-" / hide the number when there are no answers |
| 14.3 | MINOR | `ExtractData`, `AggregateView.GetDiscoveryAnswers` | The export has no `DiscoveryQuestion.Is_Active` filter, so answers to deactivated questions are exported while Form Inspection hides them. Inconsistent view of the same data (the export may be right to keep history: needs a decision) | Decide the rule; add a filter or a column "IsActive" |
| 14.4 | INFO | `PrepareAnswerDataPoints` | Uses "with or without MaturityLevel", so an answer without a level yields `Score = 0` in the data points (zeros in the box plot data) | Filter on `MaturityLevelId <> NullIdentifier()` |
| 14.5 | INFO | `DiscoveryQuestionsList` / `DiscoveryQuestionDetail` | Aggregate Max Records 50 per scope (questions per scope likely below 50, *unverified*) | Check the largest scope |

`ShowActiveOnly` is a Boolean input handled with `False or Is_Active`: correct SQL, parameterised, no security issue. Switch triggers `OnParametersChanged` refresh in `DiscoveryQuestionsList` (verified).

**Test in Dev (UAT-14):** scope with 1 deactivated question that has old answers and 1 active question without answers; switch off / on; compare with the Excel export; check the box plot per question.

**Verdict UAT-14: APPROVED WITH COMMENTS** (the defect behaviour is covered when the switch is on; 14.1 is the point to confirm).

## 6. UAT-15 placement only (no quality review)
`ChartBoxplot` **is placed**: block `ValueDiscoveryBlocksCore/DiscoveryQuestionDetail` embeds it and calls `PrepareAnswerDataPoints` in its `InitialLoad`. Reachable path: `IBDDashboard` > Form Inspection > `AggregateView` > `DiscoveryScopesList` > `DiscoveryQuestionsList` > `DiscoveryQuestionDetail` > `ChartBoxplot`. The triage note "not placed" (and the KB "unused") is wrong for v528; the link by name is between two blocks called `DiscoveryQuestionDetail` in different flows, and the Core one (matching inputs `ValueDiscoveryId`, `QuestionId`, `Statement`) is the one used. Observed for the owner, not a verdict: Q1, median and Q3 are all set to the average and Low/High are fixed 0/5; each question costs 2 server calls (aggregate + `PrepareAnswerDataPoints`). Runtime placement *unverified* (needs a visual check in Dev).

## 7. Security (§6) and performance (§4) summary of the group F changes
- **Security:** the group F edits add no server action, no role change and no new data returned to the client (`NumberOfSections` is an integer). No new BLOCKER. Existing BLOCKERs of the KB (OTP not enforced, IDOR by `SurveyTakerId`, anonymous screens) remain and are the real limit on 13.
- **Performance:** no new server call in the edited paths (`AssignCurrentSectionCount` is a client loop). Existing N+1 stays (12.3).

## 8. Summary and verdicts
| Defect | Verdict | Blocking findings |
|---|---|---|
| UAT-05 | CHANGES REQUESTED | 5.1 (MAJOR: count wrong after a jump) |
| UAT-12 | CHANGES REQUESTED | 12.1 (MAJOR: duplicates remain with 2+ templates; no fix found in the model) |
| UAT-13 | CHANGES REQUESTED | 13.1 (MAJOR: bypass loses `SurveyTakerId`), 13.2 (MAJOR, existing: shared Session Control) |
| UAT-14 | APPROVED WITH COMMENTS | none; 14.1 to 14.3 are MINOR |
| UAT-15 (placement) | Placed and reachable | none |

Any push to Prod waits for these MAJORs, or for the developer's recorded acceptance (who, when, why) of each. BLOCKERs cannot be accepted (none new here).

## Questions for the author
1. UAT-12: which scenario did Desiree test (same template or two different templates), and in which module did she change it? The published model has no change.
2. UAT-05: should the label show completed sections (0 to 14) or current section (1 to 15)?
3. UAT-13: is the admin meant to see the survey **as a participant** (writes answers) or to view only? Should Contingent Workers be allowed?
4. UAT-14: should deactivated questions be hidden by default and excluded from the Excel?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | | | | |

Inconsistency (not a convention): three ways to select the IBD `ExerciseType` (`like "%Impact By Design%"`, `like "%Value Discovery%"`, `Site.ValueDiscoveryExerciseTypeName`) in `SurveyTakersList`, `SendSurveyEmail`, `SurveyTakerSetup` (3 examples).

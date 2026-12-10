# IBD UAT-12 and UAT-13: test run in Dev

- **Status:** Executed in Dev, final. **UAT-12: PARTIALLY REPRODUCED (FAIL for the shared-scope scenario).** **UAT-13: REPRODUCED (FAIL).**
- **Author:** os-qa-tester. **Date:** 2026-12-09.
- **Environment:** Dev only (`gcsi-dev.outsystemsenterprise.com`). Pre-prod and Prod were not touched. No module was changed or published, Service Studio was not used.
- **Versions under test:** `CVP_ValueDiscovery` v528, `IBDSurveyTaker` v1471 (as in `02-uat-group-f-review.md`; not re-checked during the run).
- **Method:** Playwright (headless, the developer's session from `~/.claude/tools/browser`), read-only SQL in the SQL Sandbox (`CVP_ValueDiscovery_CS`, `CVP_ValueProposition_CS`), no SQL that changes data. No e-mail was sent and the "Send survey" button was never clicked. Screenshots and raw output: `projects/ibd/evidence/private/uat-12-13/` (git-ignored; paths below are relative to `projects/ibd/evidence/private/uat-12-13/`).
- **Honesty notes:** (1) Real survey-taker names appear in the existing studies used (read only, e-mails not recorded here). (2) Answers were **not** entered on the ZZ study (see 2.4). (3) The "participant B after A" overwrite of Session Control was **not** run, because it needs the e-mail step (`Email.SendCode`), which sends a code by e-mail.

## 1. Test data
### 1.1 Existing data used (read only)
| Study | Takers | Templates linked to the study | Answers | Used for |
|---|---|---|---|---|
| 37 "Internal test study" | 3 (ids 19, 20, 21) | 1 (template 20, 5 tier-one scopes) | 3 takers with answers (9 / 4 / 3 rows) | UAT-12 (a), (c); UAT-13 |
| 30, 31, 33, 29, 20, 34 | 1 to 3 | 2 to 4 | some | Navigator checked: **empty** (see 2.5) |

Selection query (`q1`, `q2`, `q3`, `q4`, `q5` .csv): only study 37 has `QuestionTemplateTierOneScope` rows besides study 38/39/40 (not used), because the navigator is built from tier-one scopes. No existing study links two templates that both have tier-one scopes, so scenario (b) needed new data.

### 1.2 Data created (all in Dev, to be deleted by the developer)
| What | Id / name | Notes |
|---|---|---|
| Study | **43 "ZZ-QA-UAT12-13 (delete me)"**, account "ZZ QA Account", contact `zz.qa.contact@example.invalid`, Salesforce URL `https://example.invalid/opportunity/zz-qa`, lead "ZZ QA Lead", close date 2027-01-31, status Not Started, **Is Active left off** | Saving creates the Value Proposition `ExerciseSession` **8102** (key `TuMMECDBR8w68OsY`) |
| Business unit | 15 "ZZ QA Unit" | |
| Survey takers | 32 "ZZ QA Taker A", 33 "ZZ QA Taker B", 34 "ZZ QA Taker C" (`zz.qa.taker.a/b/c@example.invalid`, title "ZZ QA", role level Manager, role type "Test Role Type") | `SurveyTakerSetup` also creates a `CVPUser` and a `CVPUserResource` per e-mail (not inspected) |
| Default template of study 43 | template 20 "Internal test template" | Link `ValueDiscoveryQuestionTemplate` (43, 20); taker setup attaches it to A, B, C |
| Extra template on taker B | template 21 "Tier 3 Test" | Link (43, 21), created by "Add Template" on taker B |
| Answers | **none** | |
| Not mine, seen only | study 42 "ZZ-QA-UAT04-import (delete me)" | Created by someone else; left untouched |

No e-mail was triggered: the paper-plane (send) icon was never clicked.

## 2. UAT-12: duplicate blocks in Form Inspection
**Path:** IBD > study > `IBDDashboard` > Execution > Form Inspection. Objective checks per study: the visible items of the left navigator (class `navigaror_scopeName`), then for each item a click and a count of `DiscoveryQuestionDetail` blocks in the right pane. Script output: `fi-s<study>.json`, screenshots `fi-s<study>-nav.png`, `fi-s<study>-scope<n>.png`.

### UAT-12-a: 2 survey takers on the same template
- **Steps:** study 43, Taker A and B on template 20 only (before adding template 21); open Form Inspection; click each scope.
- **Expected:** navigator 5 items (3 Business Drivers + 2 Functional Capabilities), no repeated item.
- **Actual:** 5 items, no duplicate; right pane 2, 1, 1, 1, 1 questions, all distinct.
- **Result: PASS.** Evidence: `fi-s43-phase1.json`. Limit: this study has no answers.

### UAT-12-b: survey takers on different templates sharing scopes
- **Steps:** on study 43 add template 21 "Tier 3 Test" to Taker B (template 20 has tier-one scopes 2, 3, 4, 12, 13; template 21 has 13, 31, 80, 106; they share scope 13 "Self-Service and Automation"). Open Form Inspection.
- **Expected:** 8 distinct items (5 + 4 - 1 shared), "Self-Service and Automation" once.
- **Actual:** **9 items; "Self-Service and Automation" appears twice** in the navigator (both entries open the same right pane). Right pane: each of the two entries shows the same 4 sub-scope blocks (IVR, Speech Recognition, Omnichannel, Adaptability), **not** doubled inside one pane.
- **Result: FAIL (reproduced, navigator level).** Confirms review finding 12.1 for `TemplateNavigatorTierOneScopes`. The right pane did not show 8 blocks for the shared scope, so the "10 blocks" of the UAT text was not reproduced in the pane, only in the navigator. Evidence: `fi-s43-phase2-2takers-2templates.json`, `fi-s43.json`, `fi-s43-nav.png`, `fi-s43-scope4.png`, `fi-s43-scope5.png`, `q9.csv`, `q10.csv`.

### UAT-12-c: 3 survey takers
- **Steps (existing data):** study 37 (3 takers, all with answers, 1 template): navigator and each scope.
- **Actual:** 5 items, no duplicate; right pane 2, 1, 1, 1, 1 questions, all distinct. **PASS.** Evidence: `fi-s37.json`, `fi-s37-nav.png`.
- **Steps (new data):** add Taker C to study 43 (now 3 takers, 2 templates linked): same result as 2-b, 9 items with the shared scope twice. **FAIL (same cause).** Evidence: `fi-s43.json` (last run). Duplication depends on the number of **templates linked to the study**, not on the number of takers or answers.

### 2.4 What this does not cover
- Scenario (b) with **answers** was not run: no existing study has two templates with tier-one scopes, and entering answers on study 43 goes through the survey URL, which is affected by UAT-13 (the survey loads no participant for study 43, see UAT-13-a). The review states the duplication is structural (queries), and the count did not depend on answers in 2-a/2-b, so the risk is low, but it is not proven with answers.
- The right pane of `DiscoveryScopesList` / `GetNestedScopes` (review 12.1) was not shown to duplicate in this data; only the left navigator duplicated.

### 2.5 Side finding (not a UAT-12 item)
Studies 20, 29, 30, 31, 33, 34 show an **empty navigator** ("Please select a scope", no items) in Form Inspection even when they have takers with answers, because their templates have no `QuestionTemplateTierOneScope` rows (query `q4.csv`). Probably old data created before tier-one scopes existed; confirm with the developer whether Form Inspection must support them. Evidence: `fi-s30-nav.png`, `fi-s30.json`.

### UAT-12 verdict
Not fixed for the shared-scope case: **reproducible** with one scope shared by two templates linked to the same study (navigator shows it twice). Not reproducible for the same template and for 3 takers. The reviewer's "no change found" is consistent.

## 3. UAT-13: admin opens a survey from the participant list
**Path:** `IBDDashboard` > Survey Takers > play icon (`i.fa-play-circle`, only this icon was clicked) opens a new tab.

### UAT-13-a: does it skip the code page, and is it that participant's survey?
- **Steps:** logged in as the developer (Reactive login in the same session). Study 37: click play on row 1 (Paulo Resende, taker 19), row 2 (Linus Ng, taker 20), row 3 (Linus, taker 21). Read the survey page (`vals.js`: selected maturity levels and comments) and compare with the DB (`q6.csv`).
- **Expected:** skips the Email page (Employee shortcut) and opens the survey of the chosen participant.
- **Actual:**
  - Skips the Email page: **yes.** All three open `IBDSurveyTaker/ValueDiscovery?SessionId=8012&Key=7GQfymaM83xQokuD`, with **no `SurveyTakerId`** in the URL.
  - Which participant: **the same survey for all three rows.** The page shows the maturity levels Great / Fair and the comment "Test comment", which are the answers of **taker 19** (q170 level 2, comment "Test comment"). Pages for rows 2 and 3 are text-identical to row 1 (`cmp` equal).
  - The participant is not named on screen; the identification is by the answers stored in the DB.
- **Result:** skip = **PASS**; opens THAT participant = **FAIL (reproduced).** Evidence: `u13-s37-r0.png`, `u13-s37-r1.png`, `u13-s37-r2.txt`, `q6.csv`.

### UAT-13-b: cause check (Session Control)
- **Query:** `ExerciseData` for session 8012 (`q7.csv`): one row, label "Session Control", `{"ValueDiscoveryId":37,"Email":"<email>","SurveyTakerId":19}`, last updated 2026-08-24 10:38 (written by an earlier e-mail step).
- **Check by URL:** logged in, `IBDSurveyTaker/Welcome?Key=...&SurveyTakerId=19`, then `=20`, then `=21`: all three redirect to the same `ValueDiscovery` page and show taker 19's answers. The `SurveyTakerId` in the URL is ignored in the Employee path.
- **Result: confirms review findings 13.1 and 13.2.** The admin always gets whoever last used the e-mail step in that engagement. Writing answers as the admin would go to that participant (not executed, to avoid changing existing data).
- **Study with no Session Control (ZZ study 43):** play on Taker A and on Taker B open `ValueDiscovery?SessionId=8102&Key=TuMMECDBR8w68OsY`, both showing "Completion Rate 0 out of 0" and "No questions to show..." (and the text "index 0 is out of range" at the top). No participant is loaded. **FAIL (empty survey).** Evidence: `u13-z43-r0.png`, `u13-z43-r0.txt`, `u13-z43-r1.txt`.

### UAT-13-c: participant B after participant A (shared Session Control)
- **Not run.** It needs the Email step (`Send Code`) for A and B, which sends an e-mail through the authentication module. Not allowed in this run. The only evidence is the stored state in 3-b (one Session Control row per engagement session), which supports the review's reading (the last participant who used the e-mail step wins) but does not prove the overwrite.

### UAT-13-d: non-logged-in browser still sees the Email page
- **Steps:** new browser context without cookies; open `IBDSurveyTaker/Welcome?Key=7GQfymaM83xQokuD&SurveyTakerId=19`; click "Continue Securely" only; do **not** click "Send Code".
- **Expected:** Welcome, then the Email authentication page.
- **Actual:** Welcome page shown, then `Email?Key=...&SurveyTakerId=19&SessionId=8012` with "Please authenticate using your work email below ... Send Code".
- **Result: PASS.** Evidence: `u13-anon-welcome.png`, `u13-anon-after-welcome.png`.

### UAT-13-e: side finding, anonymous direct URL (known baseline item, now confirmed at runtime)
- **Steps:** same anonymous context; open `IBDSurveyTaker/ValueDiscovery?SessionId=8012&Key=7GQfymaM83xQokuD` directly.
- **Actual:** the survey page opens **without any login or code** and shows taker 19's answers ("Great", "Fair", "Test comment") to an anonymous visitor.
- **Result:** confirms review 13.3 (code not enforced; OTP off by decision). Severity per the baseline: BLOCKER in the KB, recorded decision "OTP off for now". It means the Employee shortcut is not a limit on anything. Evidence: `u13-anon-direct-vd.png`.

### UAT-13 verdict
Not fixed as intended. The admin skips the code page, but the play button **does not select the participant**: the survey shown is the participant stored in Session Control (taker 19 in study 37), for every row, and nothing for a study with no Session Control. Anonymous users still get the Email page via the normal link, and can also open the survey directly.

## 4. Summary
| Test | Result |
|---|---|
| UAT-12-a, same template, 2 takers | PASS (no answers on this study) |
| UAT-12-b, 2 templates sharing scope 13 | **FAIL**: navigator shows the shared scope twice (9 items instead of 8) |
| UAT-12-c, 3 takers (study 37 with answers / study 43) | PASS on study 37, FAIL on study 43 (same cause as b) |
| UAT-13-a, skip code page | PASS |
| UAT-13-a, opens that participant | **FAIL** (always taker 19 in study 37; empty in study 43) |
| UAT-13-b, cause check | Confirms 13.1 and 13.2 |
| UAT-13-c, B after A | NOT RUN (would send e-mail) |
| UAT-13-d, anonymous sees Email page | PASS |
| UAT-13-e, anonymous direct URL | Confirms 13.3 (anonymous can read a participant's survey) |

## 5. Follow-ups for the developer
1. Delete the data in 1.2 (study 43, business unit 15, survey takers 32 to 34 and their `CVPUser` / `CVPUserResource` rows, session 8102) when done; the study is inactive.
2. Fix 12.1 (group by `DiscoveryScope.Id` or `ListDistinct`) and 13.1 (pass `SurveyTakerId`), then ask QA to re-run `fi.js`-style checks on study 43 (expect 8 items) and the play-button check on study 37 (expect three different surveys).
3. Decide on the empty navigator of older studies (2.5).
4. Not in this run: UAT-05, UAT-14, and the "index 0 is out of range" text on an empty survey (minor, shows an internal message).

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Test data | QA test records named `ZZ-QA-<topic> (delete me)` | study 42 `ZZ-QA-UAT04-import (delete me)`, study 43 `ZZ-QA-UAT12-13 (delete me)` | 2/2 (one by another run) | none new |

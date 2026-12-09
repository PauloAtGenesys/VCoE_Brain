# IBD UAT defects: triage

- **Status:** Draft, pending the developer's approval of scope. No change has been made to any module.
- **Date:** 2026-12-09. **Author:** os-analyst (cross-check with the KB and the Dev model).
- **Source:** `IBD_UAT_Bugs_List.pdf` (UAT-01 to UAT-15, none verified in Prod). Baseline: [00-baseline.md](00-baseline.md).
- **Evidence:** *Confirmed* = read in the published Dev model (`CVP_ValueDiscovery` v528, pulled 2026-12-09). *KB* = from `knowledge-base/` (2026-12-07). *Hypothesis* = not verified, needs data or a test.

## 1. Summary
| ID | Area | UAT sev | State in the list | My reading | Type of work |
|---|---|---|---|---|---|
| UAT-01 | Survey delivery | Blocker | Open | Cause unknown (mail delivery vs. code) and the real question is a product decision | Investigate, then decide |
| UAT-02 | Survey delivery | Medium | Open | No guard on resend; may be caused by UAT-03 | Decision, then small change |
| UAT-03 | Survey takers | High | Open | **Confirmed:** import has no de-duplication and `DeleteSurveyTaker` is an empty action | Fix (Core + UI) + data cleanup |
| UAT-04 | Survey takers | Medium | Open (unconfirmed) | Name is mapped in the import code; may depend on the Excel column header | Retest first |
| UAT-05 | Survey UX | Medium | Changed in Dev | Check the change in Dev, then push | Verify + deploy |
| UAT-06 | Survey UX | High | Open | Counters-based percentage is fragile; cause needs data | Investigate + fix |
| UAT-07 | Templates | High | To verify | Config or truncation (Max Records 50) | Verify with data |
| UAT-08 | Templates | High | To verify | Same as UAT-07 | Verify with data |
| UAT-09 | Content | Medium | To verify | Content (scope `VideoURL`) or the hardcoded default video | Data, not code |
| UAT-10 | Data | Low | Open | Duplicate catalogue row | Data fix in Backoffice |
| UAT-11 | Export | Medium | Open | **Confirmed:** `ExtractData` has no sort at all | Fix |
| UAT-12 | Form view | High | Fixed in Dev | Verify in Dev, then push | Verify + deploy |
| UAT-13 | Access | Low | Fixed in Dev | Verify, then push or document | Verify + deploy |
| UAT-14 | Form view | Low | Ready in Dev | `ShowActiveOnly` filter exists in v528 | Verify + deploy |
| UAT-15 | Export | High | Ready in Dev | **No spec**; the boxplot block is not placed on any block checked | Needs definition |

## 2. Finding that changes the baseline
The UAT list says the verification code is live and slow (UAT-01) and that a "URL-only bypass" exists. So the code step is **in use**. What is switched off is the **server-side session check** (KB: `ValidateSession` is not called on the executed paths, the gate is client navigation only). The baseline wording "the OTP is meant to be off" is therefore imprecise. **To confirm with the developer:** is it intended that the code is sent and typed, but not enforced? This matters for UAT-01 and UAT-13.

## 3. Defects in detail
### UAT-01 Verification code is slow (Blocker)
- **Path:** `IBDSurveyTaker` Email screen -> `CVPCoreAuthentication_BL.CreateAndSendAuthCode` -> `CVP_ValueProposition_CW.SendAuthCodeMFA` (KB). The mail is sent from a UI module, and the BL calls it.
- **Cause: unknown** *(hypothesis)*: delay in the platform e-mail service, in the action itself (code generation / writes to `CVPUserResource`), or in the receiving mail gateway. Needs timestamps: time of click vs. e-mail send time (Service Center e-mail log) vs. arrival. I cannot read that log.
- **Decision for the PO:** a faster code, or no code for this audience. A "URL-only bypass" is open to anyone with the link (see IDOR in the baseline), so removing the code without another control is a security decision, not only a UX one.
- **Next:** measure; then options (fix the sending path, replace the provider, remove the code with a compensating control).

### UAT-02 No block on resending the same survey (Medium)
- `SendSurveyEmail` sends every time. There is no field recording when or how many times an invitation was sent *(KB, no such attribute known)*. `SendReminder` is an empty stub.
- The 3 copies may come from **duplicate survey taker rows (UAT-03)**: the rule "same e-mail not twice in one study" is not enforced (no unique index).
- **Decision for the PO:** warn (confirm dialog showing the last sent date) or block. Recommended: warn, plus the de-duplication from UAT-03. A warning with a date needs a new attribute (for example `LastInvitationSentOn`) in `CVP_ValueDiscovery_CS`.

### UAT-03 Excel import duplicates survey takers (High)
- **Confirmed:** `ImportSurveyTakersList` loops the rows and calls `SurveyTakerSetup` for each, with no check against existing survey takers of the study.
- **Confirmed:** `SurveyTakersList/DeleteSurveyTaker` is an **empty action**. That is why Trevor could not delete the duplicates.
- **Fix proposal:**
  1. De-duplicate by (study, e-mail, case-insensitive) in the import **and** in `SurveyTakerSetup`, so every path is covered. Add a unique index in the Core entity after the cleanup.
  2. Show a summary after import: created, skipped as duplicates, rejected rows (this also covers the missing validation recorded in the KB).
  3. Implement delete as **deactivate** (`Is_Active = False`), with a confirmation, because answers may exist. Hard delete only when the survey taker has no answers (needs your decision).
  4. One-off cleanup of the existing duplicates in Dev and Prod: **data change, needs your explicit approval**, done after the fix.
- **Touch list:** `CVP_ValueDiscovery` (import, list), `CVP_ValueDiscovery_CS` (`SurveyTakerSetup`, entity index).

### UAT-04 Name not pulled through on import (Medium)
- **Confirmed:** the code maps `ExcelToRecordList1.Current.SurveyTaker.Name`, so the column name in the Excel file must match the template. Likely causes: a different header in the file used by the testers, or an older version. The list says "should be fixed" (unconfirmed).
- **Next:** retest in Dev with the downloaded template. If it fails with the template, I analyse the Excel node mapping. Related improvement: the "Download template" exports only one sample row.

### UAT-05 Section numbering jumps from 2 to 12 (Medium, Linus)
- Changed in Dev. `IBDSurveyTaker` last published v1471 (Linus Ng, 2026-12-07), which may contain it. Proposed rule: number sections, max 15 (5 business areas + 8 functional areas + 2 prioritisation pages).
- **Next:** review the Dev change against the rule, test in Dev, then push.

### UAT-06 Completion percentage mismatch: 4% vs ~85% (High)
- **KB:** the percentage is `AnswersTotalSum / QuestionsTotalSum` over `QuestionTemplateSurveyTaker` counters. `QuestionsTotal` is stored when the survey taker is set up or a template is linked. `AnswersTotal` is +1 / -1 on `SaveQuestionAnswer`, which also runs on `OnParametersChanged` and `OnDestroy`.
- **Hypotheses:** (a) the denominator counts questions the survey does not show (Scope 3, as the testers suspect); (b) the numerator is under-counted by the counter logic. A 4% vs 85% gap is large; (b) alone would not explain it unless saves are lost.
- **Recommendation:** compute progress from the real data (active questions of the survey taker's templates vs. answered `DiscoveryAnswer` rows) instead of stored counters. Needs the template, tier and the counters of one affected survey taker, read with the SQL Sandbox (read only), to confirm the cause before changing anything.

### UAT-07 and UAT-08 Templates missing sections (High, to verify)
- Same symptom class: only some areas appear in the priority sort / functional capability prioritisation.
- **Hypotheses (KB):** (a) the template really lacks those scopes (configuration); (b) the aggregates used to build the list have **Max Records 50** and truncate silently (the baseline lists this as an open risk); (c) priorities are created from the scopes of the template at first load (`SetupSurveyTakerDiscoveryScopePriority`) and a template changed afterwards is not re-synchronised.
- **Next:** for the Default (Level 2) and Executive templates, compare the scopes in the template (`QuestionTemplateDiscoveryScope`, `QuestionTemplateTierOneScope`) with the `SurveyTakerDiscoveryScope` rows of the survey takers who reported it. If the template has them, it is a product defect (b or c). If not, it is configuration.

### UAT-09 Same placeholder video on every section (Medium, Trevor)
- **KB:** the video comes from `DiscoveryScope.VideoURL` of the tier-1 parent; when empty, a **hardcoded default YouTube URL** is used. Most likely the scopes have no URL yet. This is **content** (Backoffice > Framework Organization), not a code defect.
- **Proposal:** the testers' content owner fills the URLs. Separately, move the default video to a site property (already a MAJOR in the KB).

### UAT-10 Duplicate "Web" question (Low)
- Data fix in Backoffice > Discovery Questions: deactivate the April record. Check first that no template or answers reference it (the survey shows active questions only). Not a code change.

### UAT-11 Export order differs from the template order (Medium)
- **Confirmed:** `ExtractData` returns the rows with **no sort**, so the order is the database order and varies between runs.
- **Fix proposal:** sort by framework order, tier-1 scope order, tier-2, tier-3, then question order, then survey taker. Note the scope `Order` is per level, so sorting by the child order alone is not enough. Structure `DataExtractionStructure` holds no order columns now, so they are added to the query (not necessarily to the Excel).
- **Touch list:** `CVP_ValueDiscovery` (`ExtractData`) only.

### UAT-12 Duplicate Business Drivers / Functional Capability blocks with several surveys (High, Desiree)
- Fixed in Dev, pending Prod. Related KB point: `DiscoveryScopesList` / `GetNestedScopes` resolve scopes with a loop, per survey taker or question.
- **Next:** check the Dev fix with 2+ responses (with the QA plan), then push.

### UAT-13 Admin access via survey URL (Low)
- KB: only a logged-in Genesys **Employee** (`IdentifyUserType`) skips the code, through the Welcome screen. If the admin is not logged in on `IBDSurveyTaker`'s side (separate app, local login), the shortcut does not apply. Fixed in Dev per the list.
- **Next:** confirm what "fixed" means, test as admin in Dev, and **document the correct path** (participant list, play button).
- Security note: any "bypass by URL" has to stay limited to Employees. It must not become a general bypass.

### UAT-14 Zeros in Form Inspection (Low)
- **Confirmed in v528:** `DiscoveryQuestionsList` has the input `ShowActiveOnly` and filters `Is_Active`. Remaining check: the **average score** (`AverageScore`) does not filter on the question being active, and both blocks have **Max Records 50**.
- **Next:** test in Dev with deactivated questions, then push.

### UAT-15 Visual boxplot not delivered (High)
- The row has no detail. In v528 the block `ChartBoxplot` has a Highcharts implementation and the action `PrepareAnswerDataPoints` exists, but I did **not find them placed** on the form inspection blocks I checked (`DiscoveryQuestionDetail`, `FormInspectionQuestionDetail`, `DiscoveryScopesList`, `FormInspection`, `SurveyResponses`, `AggregateView`). Not checked: the other blocks.
- **Unknown:** what "export" means here (inside the Excel export, or a view in the app?), what each box shows (per question, per scope, per role level), and who reads it. Needs a definition from the PO / testers before any work. "Ready in Dev" is **unverified**.

## 4. Proposed grouping (for your approval)
Grouping by module reduces the number of publishes.

| Card | Defects | Modules | Notes |
|---|---|---|---|
| A. Survey takers: import, duplicates, delete, resend | UAT-03, UAT-04, UAT-02 | `CVP_ValueDiscovery`, `CVP_ValueDiscovery_CS` | PO decision for UAT-02 (warn or block) and for delete (deactivate or hard delete) |
| B. Export | UAT-11 (+ UAT-15 once defined) | `CVP_ValueDiscovery` | Small |
| C. Completion percentage | UAT-06 | `CVP_ValueDiscovery`, `IBDSurveyTaker`, Core | Investigate first |
| D. Templates and content | UAT-07, UAT-08, UAT-09, UAT-10 | data + possibly `IBDSurveyTaker` | Mostly verification and data; code only if truncation or sync is confirmed |
| E. Code delivery | UAT-01 | `CVPCoreAuthentication_BL`, `IBDSurveyTaker` | Investigation and a PO decision before design |
| F. Already done in Dev | UAT-05, UAT-12, UAT-13, UAT-14 | `IBDSurveyTaker`, `CVP_ValueDiscovery` | Review + QA in Dev, then the push (done by the developer, never by Claude) |

## 5. Rules for these fixes
- They are **bug fixes under an approved spec**: each card gets a short spec with the acceptance criteria (Gherkin) from the "expected" side of each defect, before any change.
- The fixes already in Dev (group F) were not made by this process: `os-reviewer` reviews them and `os-qa-tester` tests them in Dev **before** the push to Prod.
- Data cleanups (UAT-03 duplicates, UAT-10) are data changes: separate approval, backup first.
- Overlap: the Dev publications of `CVP_ValueDiscovery` (v526-528, 2026-12-07) and of `IBDSurveyTaker` (Linus Ng) must be merged first. Ask Linus and Desiree before touching the modules.

## 6. Open points
1. Is "the code is sent but not enforced" the intended state (section 2)?
2. UAT-02: warn or block on resend? UAT-03: deactivate or delete survey takers that have answers?
3. UAT-15: what must the boxplot show and where?
4. UAT-01: can the code be removed for executives, or must it be faster?
5. Owners are TBD in the UAT list for 11 of 15 defects.

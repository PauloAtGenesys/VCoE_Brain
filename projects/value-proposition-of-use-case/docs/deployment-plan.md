# Deployment plan: Value Proposition of Use Case (DRAFT, not yet approved)

| Field | Value |
|---|---|
| Application | Value Proposition of Use Case (module `UseCaseValueProposition`, Reactive Web) and the producer applications below |
| Source | Dev `gcsi-dev.outsystemsenterprise.com`; `UseCaseValueProposition` published **v8569** (2026-12-09 15:37 UTC) |
| Features included | VAL-64 KPI Improvement screen adjustments (v8566 to v8569), plus the Dev changes of Linus Ng and Giuliano daSilva in the producers below (the developer confirmed on 2026-12-09 that they are meant to go live) |
| Prepared | 2026-12-09, from `oml studio` reads of Dev. **Nothing was read in Pre-prod or Prod.** |
| Status | Draft. Open items in section 7 must be closed before the deployer starts. |
| Deployer | A developer in LifeTime (usually Paulo). Claude never deploys. |

## 1. What goes live from VAL-64
| Version | Date (UTC) | Who | Content |
|---|---|---|---|
| v8562, v8563 | 2026-12-07 | Linus Ng | Not VAL-64; content not checked; the developer confirmed they go live |
| v8564, v8565 | 2026-12-08 | Paulo Resende | Before VAL-64 slice 1 |
| v8566 to v8569 | 2026-12-08 / 09 | Paulo Resende | VAL-64 slices 1 to 4: card titles Baseline / Target / Net Difference / Improvement, KPI list grouped by channel, no minus sign in rows and report Target, popup polish (title "Channel: KPI", header renames) |

VAL-64 is UI only in four blocks of `UseCaseValueProposition` (`KPIReconciliation`, `KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`, `KPIReconciliationRowDetail`). No entity, data, role, site property or integration change in this module. No Advanced SQL.

## 2. What has to be deployed
**Method.** Dependency closure of `UseCaseValueProposition` built from the published Dev models (`oml studio pull` + `oml inspect`, 53 modules in 16 applications, 2026-12-09). A module counts as "Dev ahead" when its last Dev publish is later than the PROD last-published date of its application, taken from [knowledge-base/06-prod-crosscheck.md](../../../knowledge-base/06-prod-crosscheck.md) (Service Center screenshots of 2026-12-07, dates only, time zone unknown). It is an **estimate**: LifeTime's comparison of versions decides, and also adds anything missing. LifeTime deploys by **application**, so every module of an application goes with it.

**Applications to deploy, in dependency order (producers first):**
| # | Application | Dev-ahead module(s) (Dev version, last change, by) | PROD last published |
|---|---|---|---|
| 1 | CVP Core Value Framework | `CVP_VF_BusinessPerformance_CS` v35 (12-08, Giuliano), `CVP_VF_Relationships_CS` v263 (12-08, Paulo), `CVP_VF_Relationships_BL` v236 (12-08, Giuliano) | 2026-10-15 |
| 2 | CVP Core Customer Advocacy | `CVP_CustomerStory_CS` v128 (12-08, Giuliano) | 2026-09-22 |
| 3 | CVP Core Salesforce | `CVP_Salesforce_BL` v193 (10-05, Giuliano) | 2026-09-22 |
| 4 | CVP Core Benefit Analysis | `CVP_BenefitAnalysis_CS` v290 (12-08, Paulo) | 2026-10-15 |
| 5 | CVP Core Calculator Runner | `CVP_CalculatorRunner_BL` v127 (12-08, Paulo) | 2026-10-15 |
| 6 | CVP Core Value Proposition | `CVP_ValueProposition_BL` v327, `CVP_ValueProposition_CW` v576 (12-07, Giuliano) | 2026-10-15 |
| 7 | Value Proposition of Use Case | `UseCaseValueProposition` v8569 (12-09, Paulo; includes Linus v8562 and v8563) | 2026-11-13 |

Order between 2, 3, 4: LifeTime computes it (4 depends on 1; 5 on 1 and 4; 6 on 1, 3 and 4; 7 on all). The other 9 applications in the closure (Benchmark, Connected Insights x2, Knowledge, System, Workforce, Genesys Web Theme, InputMask, PDF, HTTP) are not Dev ahead and are not part of the plan.

**Impact outside the closure (decision needed, section 7 item 3).** Applications that consume the changed producers: `CVP App Backoffice` (`CVP_Backoffice_ValueFramework_CW`, `CVP_Backoffice_ValueProposition_CW`), `CVP Core Automation` (`CVP_Automation_*`, `CVP_Automation_SVC`), `Connected Insights` (`ConnectedInsights`, `CVP_ConnectedInsights_CW`), `CVP App Benchmarks`, `CVP App Customer Advocacy`, `CVP Core REST` (`CVP_ExternalInterface`), `Leadgen Value of AI`, `Leadgen Cloud CX TCO`, `Backend Tools` (`DataExportTool`). Giuliano's changes in Backoffice, Calculator Builder and Automation (12-07, 12-08) are **not** in the closure of this app. If they are meant to go live now they are separate deployment items and must be deployed in the same window, because they depend on the new producer versions. LifeTime's validation will list any consumer that breaks.

## 3. Reference refresh (done 2026-12-09, os-developer)
`oml references <Module>` was run on every module of the deployment set and on the modules inside those applications that consume a changed producer: `CVP_VF_BusinessPerformance_CS`, `CVP_VF_Relationships_CS`, `CVP_VF_Relationships_BL`, `CVP_CustomerStory_CS`, `CVP_CustomerStory_BL`, `CVP_Salesforce_BL`, `CVP_BenefitAnalysis_CS`, `CVP_BenefitsAnalysis_CW`, `CVP_CalculatorRunner_BL`, `CVP_ValueProposition_BL`, `CVP_ValueProposition_CW`, `UseCaseValueProposition`. **Result for all 12: "No references needed refreshing", no errors** (validation warnings only, the existing ones). No tab was left unsaved and no module changed, so nothing needs publishing and the versions in section 2 stay as they are. Every tab was closed, and so was Service Studio.
Not refreshed on purpose: consumers outside the deployed applications (`CVP_Benchmark_CS`, `CVP_Knowledge_CW`, `CVP_Workforce_CW`, `CVP_ConnectedInsights_CW`, ...). A refresh there would create a new Dev publish and add those applications to the plan.

## 4. Pre-deployment checks (in Dev, before LifeTime)
| # | Check | Who | Status |
|---|---|---|---|
| 1 | All modules of section 2 published, no unsaved Studio tab | Developers | Open |
| 2 | VAL-64 S4: `os-reviewer` verdict (Review 4 in `07-review.md`) and QA after-checks TC-23 to TC-27 (`05-test-plan.md` 5.6) recorded | os-reviewer, os-qa-tester | Review written; QA after-checks and docs closing **open** |
| 3 | Manual check of the PDF report (titles, Target without "-", rows, renamed headers) | Developer | **Open** (`05-test-plan.md` 5.5) |
| 4 | Product Owner (Marco Penuela) told about R6, R7, BR6 (absolute values hide calculators that work against the KPI direction), ceiling 100 and the first-group selection | Developer | **Open** |
| 5 | Linus Ng and Giuliano daSilva confirm their changes in the modules of section 2 are finished and tested in Dev | Linus, Giuliano | Open (the developer said they go live; own confirmation not seen) |
| 6 | Smoke run in Dev of a full analysis: Welcome, Configuration, Calculations, Summary, KPI popup, PDF download | os-qa-tester | Open |
| 7 | Feature folder committed and pull request merged (`projects/` only); `aha-card.md` updated for v8569 and marked ready for deploy | Developer | Open |

## 5. Deployment steps (LifeTime, by the deployer)
1. In LifeTime open **Deployment Plans**, source **Dev**, target the next environment of the pipeline (Pre-prod first). Add the 7 applications of section 2, each at a tag that contains the Dev version listed (tag first where none exists).
2. Let LifeTime add missing dependencies and compare its list with section 2. Anything extra: ask its owner. Do not remove anything silently.
3. Run the **validation**. Resolve every error (broken consumer, missing producer, data-model change needing approval). Read every data-model warning: the producers changed on 12-07 and 12-08 may contain entity or structure changes that this plan did not inspect (section 7 item 4).
4. Note the target's current version of every application (rollback list, section 7).
5. Agree the time with the PO and with the owners of the consumers in section 2.
6. Deploy. Follow the log to the end.
7. Run the post-deployment checks (section 6).
8. Repeat for Prod after Pre-prod passes and the PO agrees.

## 6. Post-deployment checks (each target environment)
Read only on Pre-prod and Prod, with a test analysis whose data may be seen. Log every read in the feature report.
1. The app opens through its `AppURL` and a `Key`: Welcome, Configuration, Calculations, Summary load without error.
2. `Summary` > **KPI Improvement** popup: list grouped by channel with "No channel" last; selected KPI bold blue; title "Channel: KPI" above the cards; cards Baseline, Target, Net Difference, Improvement; no minus sign in Target and the Improvement column; headers "Contributing capability" and "Benefit or method".
3. Download the PDF report with KPI Improvement on: same titles, Target without sign.
4. Values of one known analysis are the same as before the deploy (BR1).
5. The other `Summary` popups open (Settings, Investment, ROI, Cost of Delay, Benefit Schedule).
6. A consumer smoke test per application listed under "Impact outside the closure" that is in the same window.
7. No new errors in Service Center for the deployed modules in the first hour.

## 7. Open items before approval
1. ~~Reference refresh~~ done, nothing needed refreshing (section 3).
2. ~~Linus's v8562 and v8563, Giuliano's producers~~ the developer confirmed they go live. Their owners' own confirmation is check 5 of section 4.
3. **Giuliano's other apps** (CVP App Backoffice, CVP Core Calculator Builder, CVP Core Automation changed 12-07 and 12-08) and the other consumers: in this window or not? Decision of the developer with Giuliano.
4. **Content of the producer changes** (12-07 and 12-08) was not inspected: entities, structures, public signatures. LifeTime validation and a diff by their owners must confirm there is no data-model change that needs a migration or a specific order.
5. **PROD and Pre-prod versions** are estimated from the KB (2026-12-07 screenshots). The exact ones, and the rollback versions, need a read of LifeTime or Service Center, which only happens when the developer asks for it explicitly. Rollback list: `<to fill from LifeTime before step 6>`.
6. **Rollback** = redeploy the previous tag of every application deployed in the same plan (UI only change in this module, no data change in it). Decision with the deployer, the developer and the PO.
7. Approval of this plan: developer and deployer. Recorded here: `<pending>`.

## 8. LifeTime read (2026-12-09, os-developer; read only, requested by the developer)
Source: LifeTime `gcsi-lt.outsystemsenterprise.com/lifetime/Applications.aspx` (Dev = environment 1, non-production `gcsi-tst` = 2, production `value.genesys.com` = 3), logged in with the developer's own credentials. **Reads in Pre-prod and Prod: the version grid only.** Nothing was tagged, planned or deployed.
| Application | Dev | Pre-prod (tst) | Prod |
|---|---|---|---|
| CVP Core Value Framework | 1.70+ (Dec 8) | **1.71** (Oct 15) | **1.71** (Oct 15) |
| CVP Core Customer Advocacy | 1.39+ (Dec 8) | 1.39 (Sep 22) | 1.39 (Sep 22) |
| CVP Core Salesforce | 1.37+ (Oct 5) | 1.37 (Sep 22) | 1.37 (Sep 22) |
| CVP Core Benefit Analysis | 1.45+ (Dec 8) | 1.45 (Oct 15) | 1.45 (Oct 15) |
| CVP Core Calculator Runner | 1.46+ (Dec 8) | 1.46 (Oct 15) | 1.46 (Oct 15) |
| CVP Core Value Proposition | 1.110+ (Dec 7) | 1.110 (Oct 15) | 1.110 (Oct 15) |
| CVP App Backoffice | 1.376+ (Dec 8) | 1.373 (Dec 4) | 1.375+ (Dec 7, Giuliano) |
| CVP Core Automation | 1.170 (Dec 7) | 1.168 (Dec 4) | 1.169+ (Dec 7, Giuliano) |
| CVP Core Calculator Builder | 1.65+ (Dec 8) | 1.65 (Oct 15) | 1.65 (Oct 15) |
`+` = the environment has changes after that tag. "Value Proposition of Use Case" was not on the pages read; its row still has to be read.
**Findings that block tagging (decisions in the conversation):**
1. **Value Framework: Dev is at tag 1.70 but Pre-prod and Prod already have 1.71.** The next tag LifeTime offers in Dev would be 1.71, the same number as a different version already in Prod. Someone deployed a 1.71 that Dev's tag history does not contain. What is in Prod's 1.71 must be understood before a Dev version replaces it.
2. **Backoffice and Automation were already deployed to Prod on Dec 7 (23:07, Giuliano)** and have untagged changes in Prod (`+`). Part of Giuliano's work is therefore live already, outside the tag flow.
3. Every other application in the plan has a clean next number (Prod = last tag).

## 9. Tags and LifeTime deployment plan (2026-12-09, os-developer; asked by the developer)
**Decision of the developer:** Value Framework goes to **1.72** (Prod and Pre-prod already hold a 1.71 that Dev's tag history does not contain, so Dev's next number would have clashed). Backoffice and Automation were **not** included (the question stayed open).
**Tags created in Dev** (LifeTime > Tag Version; each new number checked against Pre-prod and Prod: none existed):
| Application | New tag | Pre-prod / Prod before |
|---|---|---|
| CVP Core Value Framework | **1.72** | 1.71 / 1.71 |
| CVP Core Customer Advocacy | 1.40 | 1.39 / 1.39 |
| CVP Core Salesforce | 1.38 | 1.37 / 1.37 |
| CVP Core Benefit Analysis | 1.46 | 1.45 / 1.45 |
| CVP Core Calculator Runner | 1.47 | 1.46 / 1.46 |
| CVP Core Value Proposition | 1.111 | 1.110 / 1.110 |
| Value Proposition of Use Case | 1.212 (UseCaseValueProposition v8569) | 1.211 / 1.211 |
**Deployment plan:** LifeTime plan **#1738**, Dev to non-production (`gcsi-tst`), the 7 applications above, saved, **not executed**: https://gcsi-lt.outsystemsenterprise.com/lifetime/Staging_Edit.aspx?StagingId=1738
**Validation (Validate Now):** completed, button changed to CONTINUE. No broken dependency and no application added by LifeTime (still 7). Four applications show a warning triangle (Calculator Runner, Customer Advocacy, Value Framework, Value Proposition): "Some modules have warnings", the existing TrueChange warnings, not errors. **No conflict to resolve.**
**Not done, for the deployer:** Continue, configure, review and Execute. Prod plan (after Pre-prod passes). Sections 4 and 7 (QA S4, PDF check, PO notice, owners' confirmation, Backoffice and Automation decision) are still open.
Plan #1737 in the list is not ours.

## 10. Warnings cleared (2026-12-09, os-developer)
The warning triangles of section 9 were "outdated dependencies" (module published before a newer producer). The developer republished, in this order: `CVP_VF_Relationships_BL` v237, `CVP_CustomerStory_BL` v91, `CVP_ValueProposition_BL` v328, `CVP_ValueProposition_CW` v577, `UseCaseValueProposition` v8570 (`CVP_CalculatorRunner_BL` needed none: no new version). Because the old tags pointed to the old module versions, **new tags** were created and selected in plan #1738:
| Application | Tag in the plan now | Replaces |
|---|---|---|
| CVP Core Value Framework | 1.73 | 1.72 (kept, superseded) |
| CVP Core Customer Advocacy | 1.41 | 1.40 |
| CVP Core Value Proposition | 1.112 | 1.111 |
| Value Proposition of Use Case | 1.213 (UseCaseValueProposition v8570) | 1.212 |
Unchanged: Benefit Analysis 1.46, Calculator Runner 1.47, Salesforce 1.38.
**Result of Validate Now: CONTINUE, 7 applications, no triangle, no dependency added.** Plan #1738 is ready for the developer to review and deploy: https://gcsi-lt.outsystemsenterprise.com/lifetime/Staging_Edit.aspx?StagingId=1738
Anything published in Dev after this point makes the affected tag stale: re-run the loop (rule in `CLAUDE.md`, Environments).

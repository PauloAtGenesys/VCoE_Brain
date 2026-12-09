# Deployment plan: Value Proposition of Use Case (DRAFT, not yet approved)

| Field | Value |
|---|---|
| Application | Value Proposition of Use Case (one module: `UseCaseValueProposition`, Reactive Web) |
| Source | Dev `gcsi-dev.outsystemsenterprise.com`, module published version **v8569** (2026-12-09 15:37 UTC, paulo.resende) |
| Features included | VAL-64 KPI Improvement screen adjustments (slices 1 to 4, v8566 to v8569) |
| Prepared | 2026-12-09, from `oml studio` reads of Dev only. **Nothing was read in Pre-prod or Prod.** |
| Status | Draft. Open items in section 7 must be closed before the deployer starts. |
| Deployer | A developer in LifeTime (usually Paulo). Claude never deploys. |

## 1. What goes live
| Version | Date (UTC) | Who | Content |
|---|---|---|---|
| v8562, v8563 | 2026-12-07 | Linus Ng | **Not part of VAL-64. Content not checked.** Must be confirmed (section 7, item 2). |
| v8564, v8565 | 2026-12-08 | Paulo Resende | Before VAL-64 slice 1 (v8565 is the baseline of the feature) |
| v8566 | 2026-12-08 | Paulo Resende | S1: card titles Baseline / Target / Net Difference / Improvement, channel groups |
| v8567 | 2026-12-09 | Paulo Resende | S2: KPI list grouped by channel, Max. Records 100 |
| v8568 | 2026-12-09 | Paulo Resende | S3: channel header and selected KPI style, no minus sign in rows and report Target |
| v8569 | 2026-12-09 | Paulo Resende | S4: popup polish (channel titles 0.875rem, selected KPI blue, title "Channel: KPI", header renames "Contributing capability" and "Benefit or method"; the two header texts were confirmed in the published model) |

Last known state of the app in Prod: "PROD >= Dev" at 2026-11-13 ([knowledge-base/06-prod-crosscheck.md](../../../knowledge-base/06-prod-crosscheck.md)); Dev's last change then was v8561 (2026-11-05). The exact Prod version is **unverified**.

Scope of VAL-64: UI only in four blocks (`KPIReconciliation`, `KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`, `KPIReconciliationRowDetail`). No entity, data, public action, role, site property or integration changed. No data migration. No Advanced SQL.

## 2. Dependencies (producers)
The module references 40 producer modules (read from the published v8569 with `oml inspect`). 18 applications are listed by `oml studio deps`:
CVP Core Benchmark, CVP Core Benefit Analysis, CVP Core Calculator Runner, CVP Core Connected Insights, Connected Insights, CVP Core Customer Advocacy, CVP Core Knowledge, CVP Core Salesforce, CVP Core System, CVP Core Value Proposition, CVP Core Value Framework, CVP Core Workforce, Genesys Web Theme, CVP Service InputMask, OutSystems Charts, OutSystems UI, CVP Service PDF, CVP Service HTTP. Plus platform and Forge items referenced directly: `(System)`, `Users`, `Text`, `ardoHTTP`, `UltimatePDF`.

**Producers changed in Dev in the last weeks (candidates that Prod may not have yet).** Taken from `oml studio changes`, only modules that `UseCaseValueProposition` references:
| Producer module | Latest Dev version | Last change (UTC) | By |
|---|---|---|---|
| CVP_BenefitAnalysis_CS | 290 | 2026-12-08 21:21 | Paulo Resende |
| CVP_VF_Relationships_CS | 263 | 2026-12-08 21:20 | Paulo Resende |
| CVP_CalculatorRunner_BL | 127 | 2026-12-08 21:18 | Paulo Resende |
| CVP_CustomerStory_CS | 128 | 2026-12-08 15:49 | Giuliano daSilva |
| CVP_VF_BusinessPerformance_CS | 35 | 2026-12-08 15:01 | Giuliano daSilva |
| CVP_ValueProposition_CW | 576 | 2026-12-07 22:54 | Giuliano daSilva |
| CVP_ValueProposition_BL | 327 | 2026-12-07 22:53 | Giuliano daSilva |

Rule for the deployer: **deploy every producer that LifeTime reports as different from the target environment, in the same plan, before `UseCaseValueProposition`.** LifeTime computes the order and lists the missing dependencies. A producer that is ahead in Dev but belongs to work that is not ready (for example Giuliano's automation work) must be agreed with its owner first; the deploy must not carry it by accident.

**Reference refresh.** After the last producer publish (2026-12-08 21:21 UTC), `UseCaseValueProposition` was published four times (v8566 to v8569), so references may already be current, but this is *unverified*: `oml` cannot list outdated references. The refresh (Service Studio "Refresh All references" through `oml references UseCaseValueProposition`) is **pending the developer's confirmation** (section 7, item 1). If it changes anything, it needs a new publish (v8570), its own `oml review` and `os-reviewer` pass, and this plan must be updated to the new version.

## 3. Pre-deployment checks (in Dev, before LifeTime)
| # | Check | Who | Status |
|---|---|---|---|
| 1 | Module published, no unsaved Studio tab, no TrueChange error (existing warnings are not new) | Developer | Open |
| 2 | VAL-64 S4: `os-reviewer` verdict (Review 4 in `07-review.md`) and QA after-checks TC-23 to TC-27 (`05-test-plan.md` 5.6) recorded | os-reviewer, os-qa-tester | Review written; QA after-checks and docs closing **open** (tasks S4.6 to S4.8 still show Open) |
| 3 | Manual check of the PDF report (titles, Target without "-", rows, the two renamed headers) | Developer | **Open** (script in `05-test-plan.md` 5.5) |
| 4 | Product Owner (Marco Penuela) told about R6, R7, BR6 (absolute values hide calculators that work against the KPI direction), ceiling 100 and the first-group selection | Developer | **Open** |
| 5 | Feature folder committed and pull request merged (`projects/` only) | Developer | Open |
| 6 | `aha-card.md` marked ready for deploy and pasted into VAL-64 | Developer | Written for v0.4; update for v8569 |
| 7 | Smoke run in Dev of a full analysis: Welcome, Configuration, Calculations, Summary, KPI popup, PDF download | os-qa-tester | Open |

## 4. Deployment steps (LifeTime, by the deployer)
1. In LifeTime, open **Deployment Plans**, source environment **Dev**, target the next environment of the pipeline (Pre-prod first). Select application **Value Proposition of Use Case** at the Dev tag that contains v8569 (tag it first if there is no tag).
2. Let LifeTime add the missing dependencies. Compare the list with section 2; remove nothing silently, and ask the owner about anything unexpected.
3. Run the **validation**. Resolve every error (missing producer, broken reference, data model change that needs approval). Do not accept a data-model warning without reading it: this feature has none of its own.
4. Back up: note the target's current version of each application in the plan (that is the rollback list, section 6).
5. Choose the time with the PO. The change is UI only, so no maintenance window is needed beyond the normal publish time of the producers.
6. Deploy. Follow the log to the end.
7. Run the post-deployment checks (section 5).
8. Repeat for Prod after Pre-prod passes and the PO agrees.

## 5. Post-deployment checks (each target environment)
Read only on Pre-prod and Prod, using a test analysis whose data may be seen. Log every read in the feature report.
1. The app opens through its `AppURL` and a `Key`: Welcome, Configuration, Calculations, Summary load without error.
2. `Summary` > **KPI Improvement** popup: KPI list grouped by channel with a "No channel" group last; the selected KPI is bold blue; title "Channel: KPI" above the cards; cards named Baseline, Target, Net Difference, Improvement; Target and the Improvement column have no minus sign; table headers "Contributing capability" and "Benefit or method".
3. Download the PDF report with KPI Improvement switched on: same titles, Target without sign.
4. Values of one known analysis are the same as before the deploy (BR1: no calculation changed).
5. Other `Summary` popups still open (Settings, Investment, ROI, Cost of Delay, Benefit Schedule).
6. No new errors in Service Center for the module in the first hour.

## 6. Rollback
- The change is UI only and has no data change, so rollback is a redeploy of the previous version of the application.
- Previous versions: write them here before step 6 of section 4: `UseCaseValueProposition` Prod = `<to fill from LifeTime>`, each producer deployed in the same plan = `<to fill>`.
- Use the LifeTime deployment plan "redeploy previous tag". Do not roll back only a producer if the consumer was deployed in the same plan without checking the others.
- Decision on rollback: the deployer with the developer and the PO.

## 7. Open items before approval
1. **Reference refresh** (asked by the developer): needs the developer's explicit "yes" for the exact command `oml references UseCaseValueProposition`, and the developer's open Studio tab of this module is involved (the command leaves the tab unsaved, then the developer saves, merges and publishes v8570). See the conversation.
2. **v8562 and v8563 (Linus Ng, 2026-12-07)** are in the module history after the last Prod check. Confirm with Linus what they changed and whether they are meant to go live now.
3. **Prod and Pre-prod versions** of the app and of the producers in section 2 are unknown. Reading them (LifeTime or Service Center, read only) needs the developer's explicit request for that environment.
4. **Producers owned by others** (Giuliano daSilva: `CVP_CustomerStory_CS`, `CVP_VF_BusinessPerformance_CS`, `CVP_ValueProposition_CW/BL`) may carry unfinished work. Agree before the plan includes them.
5. Pre-deployment items 2 to 6 of section 3.
6. Approval of this plan: developer (and Paulo as deployer). Record who and when here: `<pending>`.

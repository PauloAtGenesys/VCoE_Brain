# Deployment plan: Backend Tools (ready for the deployer, plan #1744)

| Field | Value |
|---|---|
| Application | Backend Tools (5 modules, Reactive Web) |
| Source | Dev `gcsi-dev.outsystemsenterprise.com` |
| Prepared | 2026-12-11 and 2026-12-14, from `oml studio` reads of Dev and LifeTime (version grid, read only, `SC_*` credentials). Pre-prod and Prod: read of the version grid only. |
| Status | Plan #1744 (Dev to Pre-prod) executed by the developer 2026-12-14 13:57, finished with success. Pre-prod to Prod executed by the developer later the same day (reported by the developer; not re-read in Prod). |
| Deployer | A developer in LifeTime (usually Paulo). Claude never deploys. |

## 1. Modules of the application (Dev, published)
| Module | Dev version | Last publish (Dev) | By |
|---|---|---|---|
| BackendTools | 3 | 2026-03-07 | Giuliano daSilva |
| DataExportTool | 58 | 2026-09-16 | Paulo Resende |
| InsightsAutomationCheck | 32 | 2026-10-07 | Linus Ng |
| TokenAutomationCheck | 19 | 2026-09-16 | Paulo Resende |
| RewiringModule | 200 | 2026-09-16 | Paulo Resende |

No Backend Tools module changed since 2026-10-07, so this plan carries no feature of its own. It exists to put the application in line with the producers it consumes. No module is consumed by another application (KB: "Consumed by: none").

## 2. Direct producers and when they last changed in Dev
Read with `oml studio versions` (2026-12-11). A producer published **after** its consumer's last publish makes the consumer "outdated dependencies" in LifeTime (warning triangle).

**Changed in December (later than every Backend Tools module):**
| Producer | Dev version | Last publish | By | Consumed by |
|---|---|---|---|---|
| CVP_CustomerStory_CS | 129 | 2026-12-10 | Giuliano | DataExportTool, InsightsAutomationCheck, TokenAutomationCheck |
| CVP_VF_Relationships_CS | 265 | 2026-12-10 | Giuliano | RewiringModule, InsightsAutomationCheck, TokenAutomationCheck |
| CVP_VF_BusinessPerformance_CS | 37 | 2026-12-10 | Giuliano | DataExportTool |
| CVP_BenefitAnalysis_CS | 290 | 2026-12-08 | Paulo | BackendTools, InsightsAutomationCheck, TokenAutomationCheck |
| CVP_Automation_AnalysisInsights_BL | 77 | 2026-12-07 | Giuliano | InsightsAutomationCheck |
| CVP_Automation_AnalysisTokens_BL | 91 | 2026-12-07 | Giuliano | TokenAutomationCheck |
| CVP_FairUse_CS | 123 | 2026-12-04 | Linus | TokenAutomationCheck |
| CVP_TokenAnalysis_CS | 54 | 2026-12-04 | Linus | TokenAutomationCheck |

**Changed Sep to Oct, after some consumers:** `CVP_ConnectedInsights_CS` v78 (10-07), `CVP_System_CS` v265 (09-22), `CVP_Automation_Analysis_CS` v24 (09-22), `CVP_Benchmark_CS` v144 (09-16), `CVP_Salesforce_CS` v181 (09-16), `CVP_WhyGenesys_CS` v32 (09-16), `GenesysGlobalWeb_TH` v556 (09-15), `CVP_ValueProposition_CS` v154 (09-14). Whether a given consumer is outdated against them depends on its exact publish time: LifeTime's validation decides.

**Unchanged since 2026-03 to 08:** `CVP_AccessRights_LIB`, `CVP_CompetitiveIntel_CS`, `CVP_CustomerQuote_CS`, `CVP_EnhancedWire_CS`, `CVP_VF_BusinessUseCase_CS`, `CVP_VF_Calculator_CS`, `CVP_VF_Capability_CS`, `CVP_VF_Channel_CS`, `CVP_VF_FunctionalUseCase_CS`, `CVP_VF_Journey_CS`, `CVP_VF_Measure_CS`, `CVP_VF_Transformation_CS`, `CVP_VF_ValueDimension_CS`, `OutSystemsCharts`, `OutSystemsUI`, `Users`.

## 3. Findings that block a spotless plan
1. **Broken references.** `DataExportTool` references `CVP_VF_Vertical_CS` and `RewiringModule` references `CVP_VF_ExperienceJourney_CS`. **Neither module exists in Dev** (`oml studio versions`: "No module named ..."). These are the stale references already noted in the KB (`backend-tools.md` section 7). `oml references` on both modules is needed; it leaves the tab unsaved and the developer republishes. Whether the elements used from them still exist elsewhere (for example `CVP_VF_Journey_CS`) must be checked before: if not, the module has a real compile error that needs a fix first.
2. **Outdated dependencies.** Section 2 predicts that the four modules that consume December producers will show the warning triangle until they are republished. Expected republish order (producers are already published, so consumers only): `BackendTools`, `DataExportTool`, `RewiringModule`, `InsightsAutomationCheck`, `TokenAutomationCheck` (none depends on another).
3. **The producers themselves must be deployed first** (or in the same plan) if Prod is behind them. Section 2 has 8 December producers from the Value Framework, Customer Advocacy, Benefit Analysis, Automation and Fair Use applications. Their applications and Prod versions come from LifeTime (section 5). They overlap with the open decisions of the VAL plan (`projects/value-proposition-of-use-case/docs/deployment-plan.md` sections 7 and 9: Value Framework 1.73, Backoffice and Automation not included).
4. **Security (not a deployment blocker, but it goes to Prod).** The KB lists two BLOCKERs and two MAJORs for this application: Anonymous screens in `RewiringModule`, `InsightsAutomationCheck` and `TokenAutomationCheck`, and `DataExportTool` open to every Registered user. Deploying the application takes those to the target environment. Decision for the developer and Paulo: deploy as it is, or leave the three Anonymous tool modules out of Prod.

## 4. Process (same as VAL, `CLAUDE.md` Environments)
1. Read the version grid in LifeTime (Dev, Pre-prod, Prod): Backend Tools and the applications that own the producers of section 2.
2. Run `oml references` on `DataExportTool` and `RewiringModule` (finding 1); the developer reviews the merge, saves and publishes.
3. Show the list of tags (application, new version, who changed it) and check that no number exists in a later environment. **Wait for the developer's OK before tagging.**
4. Create the tags in Dev, create the plan Dev to Pre-prod, Validate Now. Not executed.
5. For every warning triangle: give the developer the publish order, wait for "published", create new tags, select them, validate again. Repeat until no warning is left.

## 5. Result (2026-12-14, os-developer)
**Starting point.** LifeTime had Backend Tools **1.44** in Pre-prod (Dec 9) and Prod (Dec 10, Giuliano). Dev had a 6th module, `CalculatorExport` (SBX-001, new, not in Pre-prod or Prod), and `InsightsAutomationCheck` v32 (Linus, 7 Oct) newer than Prod's.
**Decisions of the developer (conversation).**
1. `CalculatorExport` must go to Prod, **`SandboxPaulo` must not**. It used that module only for theme and layout, so the module was changed to `GenesysGlobalWeb_TH` blocks and the `OutSystemsUI` theme (SBX-001 spec 1.3, design 0.5, `os-reviewer` Review 3 APPROVED WITH COMMENTS). `CalculatorExport` v25.
2. The whole application goes (LifeTime deploys by application, so `TokenAutomationCheck` and `InsightsAutomationCheck` cannot be left out). `InsightsAutomationCheck` v32 (Linus) goes with it: his own confirmation was **not seen**.
**References refreshed (`oml references`).** `DataExportTool` and `TokenAutomationCheck` changed (references refreshed); `RewiringModule`, `BackendTools`, `InsightsAutomationCheck` needed none. The stale references `CVP_VF_Vertical_CS` (DataExportTool) are gone after the refresh; `CVP_VF_ExperienceJourney_CS` in `RewiringModule` was not reported by LifeTime validation.
**Published in Dev by the developer (2026-12-14).** `DataExportTool` v59, `TokenAutomationCheck` v20, `CalculatorExport` v25, then, to clear the "outdated dependencies" warning, `BackendTools` v4, `RewiringModule` v201, `InsightsAutomationCheck` v33.
**Tags created in Dev (cannot be undone).**
| Tag | State |
|---|---|
| 1.45 | **Stale, unused.** Tagged before LifeTime had synchronised `CalculatorExport` v25, so it holds v24 (needs `SandboxPaulo`). Mistake of os-developer: next time check that the Dev grid shows the new module times before tagging. |
| 1.46 | **Superseded.** Has v25, but `BackendTools`, `RewiringModule` and `InsightsAutomationCheck` were still outdated (warning). |
| **1.47** | **In the plan.** `BackendTools` v4, `CalculatorExport` v25, `DataExportTool` v59, `InsightsAutomationCheck` v33, `RewiringModule` v201, `TokenAutomationCheck` v20. 1.45 to 1.47 did not exist in Pre-prod or Prod (both 1.44). |
**Deployment plan #1744:** Dev to non-production (`gcsi-tst`), 1 application, Backend Tools **1.47**, saved, **not executed**: https://gcsi-lt.outsystemsenterprise.com/lifetime/Staging_Edit.aspx?StagingId=1744
**Validation (Validate Now):** CONTINUE, no error, no warning triangle, **no application added** (the first validation added Sandbox Paulo because of tag 1.45; gone with 1.47).
**Not done, for the deployer:** Continue, configure, review and Execute plan #1744; then the Pre-prod to Prod plan (the tag must exist in Pre-prod first). Anything published in Dev after this point makes tag 1.47 stale.

## 6. Open items
1. Confirmation by Linus Ng that `InsightsAutomationCheck` v32 is finished and tested (it goes live with this plan).
2. `GenesysGlobalWeb_TH` must exist in Prod (`DataExportTool` already depends on it; not verified).
3. Post-deploy checks (Pre-prod, then Prod, read only): the 5 screens open; `CalculatorExport` filter and Excel export; header and menu look as the other Backend Tools screens.
4. Security (section 3, finding 4) goes to the target environment as it is.
5. Rollback: redeploy tag 1.44 of Backend Tools (no data change in the application).

## 7. Second deployment: SBX-002 and SBX-003 (prepared 2026-12-15, os-developer)
**What goes:** `CalculatorExport` v28 (SBX-002 v27: Times Used excludes automation; SBX-003 v28: "Analyses in period"). The other five modules are unchanged since tag 1.47. Pre-prod and Prod have Backend Tools 1.47 (executed 2026-12-14).
**Pre-flight (`deploy-preflight.js`):** no outdated-dependency prediction; same other applications as before; the stale references to `CVP_VF_ExperienceJourney_CS` and `CVP_VF_Vertical_CS` are still listed but LifeTime did not report them on 2026-12-14.
**Tag created in Dev:** **1.48** (`lifetime.js tag 186 --version 1.48`, after `sync` showed LifeTime equal to Dev: CalculatorExport v28, 12:55).
**Deployment plan #1749:** Dev to non-production (`gcsi-tst`), Backend Tools **1.48**, saved, validated: **CONTINUE, 1 application, 0 warning triangles, no application added**, **not executed**: https://gcsi-lt.outsystemsenterprise.com/lifetime/Staging_Edit.aspx?StagingId=1749
**For the deployer:** Continue, review and execute #1749 (Pre-prod), then the Pre-prod to Prod plan for 1.48 (the tag must exist in Pre-prod first). Anything published in Dev after this point makes 1.48 stale. Rollback: redeploy 1.47.
**Open items:** post-deploy checks in Pre-prod then Prod (read only, when the developer asks): the screen shows "Analyses in period: N", Times Used without automation analyses, the Excel has 10 columns.
**Notes:** unsaved draft plans #1747 and #1748 (and maybe #1746) were created while looking for the right source environment (the `Staging_Create` link parameter `SourceEnvironmentId` is 1 for Dev, not 3); they were never saved or executed and can be ignored. `tools/browser/lifetime.js` was fixed locally (the Tag page shows a lone "+" line for a module with untagged changes, which made `sync` and `tag` read the module name wrong); that change is **uncommitted** and goes in a separate pull request to Paulo (`tools/` is a governed path). The tool does not create plans: the plan was created with the `Staging_Create.aspx` link and then handled by `lifetime.js plan`.

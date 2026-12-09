# VAL-64 slice S1 — Code Review

**Verdict:** APPROVED (no BLOCKER, no MAJOR; 0 MINOR on the change itself; pre-existing items listed as INFO/MINOR)

Reviewed: 2026-12-08, `os-reviewer`, Review 1.
Staged file: `evidence/private/staged/UseCaseValueProposition_S1.oml` (sha256 starts `b7195630594dd5b0`, verified).
Source: published v8565 (`UseCaseValueProposition.oml`, scratchpad copy).
Basis: `01-spec.md` v0.3, `02-design.md` v0.2, `04-tasks.md` (1.1-1.4), `05-test-plan.md`, `spec/s1.json`. KB not re-read (no entity or public element changes).

## Summary
S1 does exactly what the touch list says in the two blocks and nothing else. The full text descriptions of both blocks (source vs staged) differ only in the 8 card titles, the Target expression, and Max. Records 50 -> 100 (aggregate and its RefreshData usage). Calculations, `ImprovementMath`, `KPIReconciliationRowDetail` and `KPIReconciliation` (S2) are byte-identical. Validate 0 errors; `check --diff` 0 introduced.

## Evidence per acceptance criterion
| AC | Result | Evidence (`oml describe --depth 20`, source vs staged, line diff of block text) |
|---|---|---|
| R1 titles in popup | Covered | `KPIReconciliationDetails`, card order 1-4: "Initial Value" -> "Baseline", "Improvement" -> "Target", "Result Value" -> "Net Difference", "% Difference" -> "Improvement". Each title sits on the right card: Baseline card holds `FormatDecimal(Value...)`; Target card holds `Abs(ImprovementMath)`; Net Difference holds `Value +/- ImprovementMath`; Improvement holds the `% ` expression with `Round((ImprovementMath / Value) * 100, 2)`. Descriptions ("Pre-deployment baseline", "Combined KPI Improvement", "KPI projected", "Improvement from baseline") unchanged. |
| R2 / BR2 Target without sign | Covered | New expression: `If(ExpressionUnit = "secs", FormatDecimal(Abs(ImprovementMath), 0, ".", ","), FormatDecimal(Abs(ImprovementMath), 2, ".", ",")) + " " + ExpressionUnit`. The `If(ImpactDirectionId = Decrease, "-", "") +` prefix is gone. `Abs` takes a Decimal (`ImprovementMath: Decimal`) and returns Decimal; parentheses balanced; the result is Text, concatenated with `" "` and the unit (unit suffix kept); "secs" branch keeps 0 decimals, other branch 2. Negative improvement gives the absolute value (no "-" and no "--", A5). `ImprovementMath` is not touched (the `set ImprovementMath = TempTotal` is unchanged), so Net Difference and Improvement keep their values and signs (BR1). |
| R4 / BR4 limit 100 | Covered (S1 part) | `GetBenefitAnalysisCalculatorsByBenefitAnalysiId`: `max 50 [on demand]` -> `max 100 [on demand]`; joins, filters and OnAfterFetch unchanged. Second usage `RefreshDataNode in OnParametersChanged` also shows 50 -> 100: it is the same aggregate as seen by `oml review`, consistent (the describe of the action shows only `refresh GetBenefitAnalysisCalculatorsByBenefitAnalysiId`, no separate value). The KPI-list part of R4 is S2. |
| R5 titles in report | Covered | `KPIReconciliationDetailsPDF`: same four renames, same positions; the Target expression still has the `"-"` prefix and no `Abs` (open question 1, intentional); values and descriptions unchanged. |
| BR1 no calculation change | Covered | No diff line in `ImprovementMath`, `TempTotal`, Value, `CalculateTotalMeasureConfidenceLevel`, data evidence level or the Net Difference / % expressions. |
| Scope / touch list | Covered | `oml review`: 2 blocks changed, 0 risks. `KPIReconciliationRowDetail` (13 lines) and `KPIReconciliation` (hash of the full description identical) unchanged. No other element in the review diff. |
| Spec/spec.json | Covered | `spec/s1.json` has 10 edits (8 titles, max records, Target expression), all reflected, none else. |

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | Correctness / scope | `KPIReconciliationDetailsPDF` Target | Popup (no sign) and report (keeps "-" for Decrease KPIs) will disagree on the Target sign. Known, spec open question 1; the PO has not decided. | Keep in `aha-card.md` risks and ask the PO; if yes, a one-line follow-up identical to the popup change. |
| 2 | INFO | Test coverage | Test plan TC-05, TC-10, TC-11, TC-12 | No Dev data for a negative improvement, more than 50 KPIs/calculators, and the report cannot be opened by URL. These are static checks plus a manual step. The static evidence exists in this review (Abs, max 100, 4 titles in the PDF block). | Developer runs manual script step 4 for the report after publishing. |
| 3 | INFO | Tooling | `oml review` | `oml review` reports 10 unreadable parts (GroupBy `InvalidCastException`), among them `BlocksSupport/KPIReconciliation/GetPerformanceMetrics` (S2 block) and `AnalysisAsset/GetPerformanceMetrics`. Not a defect of S1. I covered the S2 block with a full `describe` hash comparison (identical). Other unreadable ones (`ConfigurationView`, `BlocksCalculators` etc.) are not touched by S1 and cannot be compared by `oml review`. | None for S1. Keep the Compare and Merge check by the developer. |
| 4 | INFO | UX consistency | `KPIReconciliationRowDetail` | The row table keeps its own "Improvement" column header, now the same word as the fourth card title (designed, 02-design 3.1, out of scope). | PO question later, not in this card. |
| 5 | INFO | Data volume | `GetBenefitAnalysisCalculatorsByBenefitAnalysiId` | Max. Records 100 is a silent truncation: `OnAfterFetch` sums `ImprovementMath` only over the fetched rows, so a KPI with more than 100 calculators would show a wrong Target without any message. It is the documented ceiling (BR4); Dev maximum today is 8. | None now; revisit if a KPI approaches 100 calculators. |
| 6 | MINOR (pre-existing) | Performance | `GetBenefitAnalysisCalculatorsByBenefitAnalysiIdOnA` (OnAfterFetch) | `OnAfterFetch` calls the server action `CalculateTotalMeasureConfidenceLevel` on every refresh (each KPI click), a heavy server call in OnAfterFetch (os-standards §4); known as KR-05, not changed. | Separate card: move to an aggregate/data action on demand. |
| 7 | MINOR (pre-existing) | Correctness | `GetBenefitAnalysisCalculatorsByBenefitAnalysiIdOnA` | The direction test reads `List.Current...ImpactDirectionId` outside the loop (first row only), and `Value` is set from `List.Current` after the loop; an empty list is not handled explicitly. Test plan TC-04 records that FCR shows the baseline "-" prefix for this reason. Not made worse. | Separate card; read the direction from the KPI, not the current row. |
| 8 | MINOR (pre-existing) | Security | both blocks | `BenefitAnalysisId` comes from the client with no ownership check (team conflict "IDOR vs §6", KR-01). Not introduced or worsened here: no new input, role or entry point; `Summary` stays Registered. | Stays open in the KPI reconciliation assessment. |
| 9 | MINOR (pre-existing) | Maintainability / UI | both blocks | Many `inlineStyle` values (e.g. `margin-top: 20px`, `background-color: var(--gux-grey-50)`) and the typo "KPI Reconcilation:" in the PDF header. The change adds no new inline style. Module has 124 TrueChange warnings before and after (0 new). | Separate clean-up; do not mix into S1. |

No BLOCKER or MAJOR. No deviation from os-standards or Confirmed/Observed conventions introduced: names unchanged, no new element, no literal business value (titles are UI text), security unchanged.

## Positive notes
- Minimal, surgical change set; the `ImprovementMath` variable was deliberately left alone, so BR1 is guaranteed by construction.
- `oml apply` spec and design agree element by element; the design note about the "Improvement" title collision was respected.
- PDF kept on purpose with an explicit open question and a documented difference.
- Check run is clean: `validate` 0 errors, `check --diff` 0 introduced / 0 fixed / 130 unchanged, `review` 0 risks.

## Questions for the author
1. Has `oml studio versions UseCaseValueProposition` been checked for a publication newer than v8565 (design risk: v8563 by another developer)? If there is one, the merge needs care on these two blocks.
2. Any plan to tell the PO about the ceiling of 100 (spec v0.3 says it is "to be told to the PO")?

Not run by me: `oml install`, `oml publish`, `oml references`; no `.oml` file was edited.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | PDF twin block `<Block>PDF` mirrors the on-screen block (same cards, own copy of the expressions) | UseCaseValueProposition -> KPIReconciliationDetails / KPIReconciliationDetailsPDF | 1 pair re-read | Matches TC-UI-03 |

Other: none new.


---

# VAL-64 slice S2 — Code Review (Review 2)

**Verdict:** APPROVED WITH COMMENTS (0 BLOCKER, 0 MAJOR, 2 MINOR on the change, 1 MINOR documentation, rest INFO). Task 2.5 can be closed; `oml install` still needs the developer's explicit "yes".

Reviewed: 2026-12-09, `os-reviewer`, Review 2. S1 section above is unchanged.
Staged file: `evidence/private/staged/UseCaseValueProposition_S2.oml`. Source: published v8566 (scratchpad `after_pub.oml`).
Basis: `01-spec.md` v0.3 (R3, R4, BR3, BR4), `02-design.md` v0.3 (§3.3, §6, §9), `04-tasks.md` (2.1-2.4), `05-test-plan.md` (TC-06..10), `spec/s2.json`. KB: `PerformanceMetric.EngagementChannel` is an optional FK (Protect) in `CVP_VF_BusinessPerformance_CS`; no entity or public element changes, KB not re-read further.

## Summary
S2 changes only the block `KPIReconciliation`, as the touch list says. I ran `oml describe --depth 99` source vs staged for all 176 named elements of the module (blocks, screens, structures, server and client actions, entities, flows): the only difference is `Block:KPIReconciliation` (names that exist twice, e.g. `Structure:`/`ServerAction:`/`ClientAction:`, were compared by their exact path). `KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`, `KPIReconciliationRowDetail` are identical. `validate` 0 errors (124 warnings, same as before), `check --diff` 0 introduced / 0 fixed / 130 unchanged, `review` 1 block changed, 0 risks. The grouping logic is correct for every case I could prove statically; two data-dependent edge cases are listed as MINOR.

## Design v0.3 (§3.3), on its merits
I agree with it. A "header when the channel changes" test needs the previous row, which a Reactive expression cannot read, so a header list plus a filtered inner list is the usual way to do it with one screen's aggregates, without a server action or client-side loop. Cost: two queries and channels x KPIs row evaluations (see finding 5), both small. I would approve v0.3 once finding 7 (text drift) is fixed in the document.

## Evidence per acceptance criterion
| AC | Result | Evidence (staged `describe`, source vs staged) |
|---|---|---|
| R3 groups with channel header | Covered | Outer `List ChannelList` over `GetKPIChannels.List`; each group has `Container ChannelHeader` with style `"kpi-list-group"`, `role="heading"`, `aria-level="3"`, text `If(ChannelName = "", "No channel", ChannelName)`; inner `List KPIList` over `GetPerformanceMetrics.List`. |
| R3 groups sorted by channel, KPIs by name | Covered | `GetKPIChannels`: `order groups by NoChannel, ChannelName`; `GetPerformanceMetrics`: `order groups by NoChannel, ChannelName, KPIName` (old single sort on KPIName removed; `oml review`: "sort KPIName removed ... sort KPIName added"). The inner list is not re-sorted, so it shows the aggregate order. |
| R3/BR3 "No channel" last | Covered statically | `NoChannelOrder = If(EngagementChannel.Id = NullIdentifier(), 1, 0)` over a left join (`with or without`, `Left`): no channel or a dangling/0 FK gives a NULL `EngagementChannel.Id`, so 1, and sorts after every channel. SQL generation of a calculated attribute in a group-by cannot be proven without running it: TC-08 (A2 "Cost Per Contact") must be run (finding 2). |
| R3 selecting a KPI | Covered | `KPIItem` keeps the style expression `"kpi-list-item" + If(...KPIId = SelectedKPI, " kpi-list-item-selected", "")`, `onclick = SelectKPI(NewKPI = GetPerformanceMetrics.List.Current.KPIId)`, bold name; `SelectKPI` and `SelectedKPI` unchanged. Header container has no click handler (not clickable). |
| R3 first KPI selected on open | Covered | `GetPerformanceMetricsOnAfterFetch` unchanged (`SelectedKPI = GetPerformanceMetrics.List.Current.KPIId`, current = first row); first row of the new sort = first KPI of the first group = first KPI displayed. |
| R4/BR4 Max. Records 100 | Covered | `GetPerformanceMetrics` `max 50 -> 100`; the `RefreshQuery` node in `OnParametersChanged` follows (50 -> 100), so a refresh does not cap at 50. `GetKPIChannels` also 100. |
| KPI count unchanged | Covered (static proof) | One row per KPI: the group is `KPIId, KPIName, NoChannelOrder, ChannelName`; `NoChannelOrder` and `ChannelName` come from the many-to-one join `PerformanceMetric.EngagementChannel = EngagementChannel.Id` (join on the channel primary key, at most one channel per KPI, no row multiplication), and are functions of `KPIId`. The left join cannot drop a KPI (the filters are only on `BenefitAnalysisCalculator`, not on `EngagementChannel`). Type changed `List of KPIId, KPIName` -> `List of ChannelName, KPIId, KPIName, NoChannel` (additive). TC-09 compares the count at runtime. |
| Same-name channels | Covered for non-empty names | `GetKPIChannels` groups by `NoChannel, ChannelName` (not Id), so two channels with the same name give one header; each KPI row has exactly one `ChannelName`, so it matches exactly one header: shown once, under it, never twice and never zero times. Exceptions: finding 1. |
| Nested visible condition | Covered | `KPIRow` `visible = GetPerformanceMetrics.List.Current.ChannelName = GetKPIChannels.List.Current.ChannelName`: inside the inner list `GetPerformanceMetrics.List.Current` is the inner row and `GetKPIChannels.List.Current` is the outer channel, so both sides resolve correctly. `KPIItem` (with the click) is inside `KPIRow`, so a hidden row has no click target. |
| Refresh order | Covered | `OnParametersChanged`: Start -> refresh `GetPerformanceMetrics` -> refresh `GetKPIChannels` -> End. Both aggregates are independent (same filters) and are fetched in parallel; order does not matter for correctness. |
| CSS | Covered | New `.kpi-list-group` in the block stylesheet before `.kpi-list-item` (+127 characters); other rules unchanged; theme tokens (`var(--gux-brand-navy)`), no `!important`, no new inline style. |
| Accessibility | Covered for the new part | Header has heading semantics (`role`/`aria-level` set as attributes); text is real text, not an image or colour only. Pre-existing gaps: finding 8. |
| Scope / touch list | Covered | Only `Block:KPIReconciliation` differs (full-module describe comparison above). 1 widget removed (flat list), 1 added (`ChannelList`); aggregate and CSS additions as in `spec/s2.json`; nothing outside the spec. |
| Security | Unchanged | No new input, entry point, role, server action or client variable. The new aggregate uses the same filter on `ClientSessionControl.BenefitAnalysisId` as the existing one (pre-existing IDOR KR-01 stays, finding 9). Only channel name is added to the data sent to the client, which is already shown. |
| os-standards | Covered | Aggregate (not a query in a loop), Max. Records set on both, names (`GetKPIChannels`, `ChannelList`, `ChannelGroup`, `ChannelHeader`, `KPIList`, `KPIRow`, `KPIItem`) follow `Get<Entity>s` / noun naming, no literal business value (the "No channel" label is UI text per BR3). |

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Correctness (data dependent) | `KPIReconciliation` / `KPIRow` visible condition and `ChannelHeader` text | Rows are matched to headers by channel **name text** only. (a) A real channel with an empty name would have `ChannelName = ""` like the "No channel" group: two headers (one wrongly titled "No channel"), and its KPIs would show under both (duplicates). (b) Two channels whose names differ only in case or trailing spaces are merged by the SQL group-by (case-insensitive collation, trailing spaces ignored) but compared as different texts by the `=` in the client expression: the KPI of the non-representative spelling would match no header and **not appear**. Whether such names exist in Dev/PROD is *unverified*; `EngagementChannel.Name` is expected to be unique and mandatory, so this is unlikely. | Cheap hardening: add `NoChannel` to the condition (`... ChannelName = ... and GetPerformanceMetrics.List.Current.NoChannel = GetKPIChannels.List.Current.NoChannel`) and test the header text with `NoChannel = 1`. Optional: group by `EngagementChannel.Id` too and compare ids. Or confirm with one query on `EngagementChannel` that names are unique after trimming and ignoring case. |
| 2 | MINOR | Verification | `NoChannelOrder` (both aggregates) | The "No channel last" rule and the one-row-per-KPI rule rest on a calculated attribute used in a group-by over a left join. Validate/check/review are clean, but they do not run the generated SQL. | Treat TC-08 (A2, "Cost Per Contact"), TC-06 and TC-09 as gating for this slice after publish; if the group never shows or the count changes, revert the slice. |
| 3 | INFO | Tooling | `oml review` | 11 parts "unreadable" (GroupBy `InvalidCastException`) in other blocks/screens, same as S1; the S2 block was covered by the full-module `describe` comparison above. | None. Developer checks Compare and Merge as usual. |
| 4 | INFO | Data volume / truncation | `GetPerformanceMetrics`, `GetKPIChannels` | Both capped at 100 (BR4, documented ceiling). With more than 100 KPIs the tail (the "No channel" group, then last channels) is silently cut; header and rows are cut independently. Dev maximum today: 9 KPIs. | None now; same as S1 finding 5. |
| 5 | INFO | Performance | `KPIReconciliation` lists | Two queries instead of one, and the hidden rows are still iterated: channels x KPIs evaluations of the visible condition (today a few dozen, worst case 100 x 100). Both aggregates run in parallel at block load; no query in a loop, no server action. | None. Revisit only if the numbers grow. |
| 6 | INFO | UI | `ChannelList` style `"list"` / `KPIList` style `"list list-group"` | The original single list used `list list-group`; the nested structure puts `list` on the outer list and `list list-group` on the inner one, inside a wrapper container. Whether OutSystems UI draws separators or spacing differently cannot be judged from the model. | QA reads the TC-06/07 screenshot (spacing between groups, no stray borders); fix in the CSS class if needed. |
| 7 | MINOR | Documentation | `02-design.md` §3.3 | Design text drifts from what was built: it says group by `ChannelId`, `ChannelName` and a calculated attribute `HasNoChannel`, and refers to sort expressions; the build groups by `NoChannel` (calculated `NoChannelOrder`) and `ChannelName` only, with no `ChannelId` (the better choice for merging same-name channels). v0.3 is not yet approved. | Align §3.3 with the built names before the developer approves v0.3; record who/when in the header. |
| 8 | MINOR (pre-existing) | Accessibility | `KPIItem` | Clickable `div` with no keyboard access (`tabindex`/`role="button"`/Enter key) and no `aria-current`/`aria-selected` for the selected KPI; selection is shown by background colour only. Not worsened by S2. | Separate card (follow-up in `aha-card.md`). |
| 9 | MINOR (pre-existing) | Security | `KPIReconciliation` | `BenefitAnalysisId` comes from the client session control without an ownership check (KR-01). S2 adds a second aggregate with the same filter: same exposure, not new data. | Stays open in the assessment. |
| 10 | INFO (pre-existing) | Maintainability / UI | `KPIReconciliation` | Many inline styles in the block (e.g. `margin-right: 0px`, `padding: 0px 20px 0px 0px`) and a hard-coded `#dbeafe` in `.kpi-list-item-selected`; the new class uses theme tokens and no inline style. `GetPerformanceMetricsOnAfterFetch` also resets the selected KPI on every refresh (acceptable here: refresh only happens on input change). | Separate clean-up. |
| 11 | INFO | Test plan | `05-test-plan.md` TC-06 / TC-08 | Data A1 (several channels) and A2 ("Cost Per Contact" without channel) exist in Dev, so the grouping and "No channel last" can be tested at runtime. TC-10 is a static check (no more than 9 KPIs). Add to TC-06: "channel names in the list match the channel master data" and to TC-09: record the KPI count (9) before publishing. | QA runs them after "published". |

## Positive notes
- The old sort was replaced, not duplicated, and the refresh node followed the Max. Records change automatically.
- `NoChannel` is exposed by both aggregates, so finding 1 can be fixed without a new query.
- Selection logic, styles and click handler are untouched; no new inline style, no `!important`, theme tokens used.
- Headers have a real text and heading semantics set in the model.
- The apply spec, review summary and describe diff agree one for one.

## Questions for the author
1. Can you confirm with a quick query (or SQL Sandbox) that `EngagementChannel.Name` is unique ignoring case and trailing spaces, and never empty? If yes, finding 1 can stay as accepted MINOR. Otherwise add the `NoChannel` and Id guard.
2. Is `Fetch` of `GetKPIChannels` still "At start" like `GetPerformanceMetrics`? `oml describe` does not show it; the tree has no on-demand marker, so I assume yes (*unverified*).
3. Was a publication newer than v8566 checked (`oml studio versions UseCaseValueProposition`) before the install?

Not run by me: `oml install`, `oml publish`, `oml references`, any `oml studio` command; no `.oml` file was edited.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Block-specific CSS classes live in the block's own stylesheet (not the theme), kebab-case with a block prefix (`kpi-list-*`) | UseCaseValueProposition -> KPIReconciliation (`kpi-list-group`, `kpi-list-item`, `kpi-list-item-selected`), `app-list-*`, `popup-title` | 1 block re-read, 6 classes | Matches TC-UI (block-level classes, see TC entry on inline styles/classes in CVP_ValueDiscovery); not new |

Other: none new.

## Accepted findings (S2)
- Finding 1 (MINOR, header and rows matched by channel name text only): accepted by Paulo Resende (developer) on 2026-12-09 in conversation. Reason: in Dev the channel names are distinct and non-empty; TC-06 and TC-09 verify it after the publish.

---

# Slice 3 (R6, R7) — Code Review
Date: 2026-12-09. Reviewer: os-reviewer. Reviewed: `evidence/private/staged/UseCaseValueProposition_S3b.oml` against the published v8567 (`evidence/private/working/UseCaseValueProposition_v8567.oml`), spec v0.4, design v0.5, `spec/s3b.json`. Read-only: `oml review`, `describe`, `check --diff`, `validate`. No `oml install`/`publish`/`references`, no Studio, no `.oml` edited.

**Verdict:** APPROVED WITH COMMENTS

## Summary
The staged model contains exactly the four changed blocks of the design touch list and nothing else. Every acceptance criterion of R6 and R7 is met by the real model; the maths (BR1) is untouched; the removed input has no remaining reference. `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged; `oml validate`: 0 errors (the 124 warnings are all pre-existing).

## Evidence per acceptance criterion
| AC | Result | Evidence in the staged model |
|---|---|---|
| R6 channel header | Met | `.kpi-list-group`: 17px, bold, navy token, background `#e6ebf5`, 5px orange left bar, radius 4px. Header container `ChannelHeader` still has `role="heading"`, `aria-level="3"`, no `onclick`. |
| R6 KPI indent | Met | `.kpi-list-item` padding-left 26px (text starts about 12px right of the header text) + transparent 3px left border (no layout shift when selected). BR5 "about 14px" satisfied. |
| R6 selected KPI | Met | `.kpi-list-item-selected`: bold, navy, `border-left-color: #2f6fe0`, `background-color: transparent`. Declared after `.kpi-list-item`, so the border colour wins. Others keep normal weight and a transparent bar. |
| R6 selection logic intact | Met | `describe` of `KPIReconciliation` is identical before/after (only the style sheet differs): style expression `"kpi-list-item" + If(... KPIId = SelectedKPI, " kpi-list-item-selected", "")`, `SelectKPI` and first-KPI selection untouched. Header never gets the selected class. |
| R7 Improvement cell | Met | `FormatDecimal(Abs(Result - If(IsCalculated, Rec, Initial)), 2, ".", ",")`: Decrease 120->90 gives "30.00"; Increase 10->12.5 gives "2.50"; worse 90->120 gives "30.00". Initial and Result cells unchanged. |
| R7 report Target | Met | PDF Target: `If(ExpressionUnit = "secs", FormatDecimal(Abs(ImprovementMath), 0, ...), FormatDecimal(Abs(ImprovementMath), 2, ...)) + " " + ExpressionUnit`; the `"-"` prefix is gone and the same expression shape as the popup (S1). |
| R7 report rows | Met | The report uses the same `KPIReconciliationRowDetail`. |
| BR1 maths | Met | `ImprovementMath`, Net Difference, `% Improvement`, Baseline: no diff lines in `KPIReconciliationDetails`' logic or in the PDF beyond the Target expression and the removed argument. |
| Removed input | Met | `PerformanceMetricImpactionDirectionId`: 0 occurrences in the four blocks of the staged file; both callers pass six arguments (CalculatorName, CapabilityName, Initial, IsCalculated, Rec, Result), matching the block's six inputs. Block is private; the earlier `describe` of all flow nodes found only these two callers. No new warning (the S3 UnusedElement warning is gone). |
| Touch list | Met | `oml review`: 4 changed blocks (`KPIReconciliation`, `KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`, `KPIReconciliationRowDetail`), 0 added/removed/renamed. 1 risk = the intended input delete (rule 3), approved in design v0.5. |
| Security | Unaffected | No new input, query, action or role; IDOR KR-01 unchanged. Output is the same numeric formatting. |

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI / Theme | `KPIReconciliation` style sheet | Two fixed colours (`#e6ebf5` tint, `#2f6fe0` selection blue) instead of theme tokens (A6/design §3.3: "if the theme has tokens, use them"). Developer report says the theme was not readable by name, so no token was checked. Also `#e6ebf5` overlaps nothing in the module but is hard-coded like the old `#dbeafe`. | Check `GenesysSpark_TH`/`GenesysGlobalWeb_TH` for an equivalent token in a follow-up; if none, accept and record. |
| 2 | MINOR | UI / Accessibility | `.kpi-list-group` | `font-size: 17px` is in px; the neighbouring classes in the same sheet use `rem` (e.g. `1.1rem`, `0.95rem`). px does not follow the user's text-size setting. | Use `1.0625rem` (about 17px) or `1.1rem`, as `.app-list-header-opportunity`. |
| 3 | MINOR | Process | `04-tasks.md` S3.0 | Baseline of the popup list, calculator table and report rows is not captured and the slice is staged. After publishing, the "before" is lost (v8567 is the only reference). | Capture the S3.0 baseline with `os-visual-check` before the developer publishes, or accept a before/after from the TC-18..22 screenshots only. |
| 4 | INFO | UI / Accessibility (pre-existing) | `KPIItem` | The selected state is still not exposed to assistive tech (no `aria-current`, no keyboard access); finding 8 of S2 stays open. S3 improves the visual cue (bold + bar, not colour alone, so the WCAG "not by colour alone" point is met) but not the semantics. | Separate card, already in `aha-card.md` follow-ups. |
| 5 | INFO | Contrast (unverified) | `.kpi-list-group` | Navy text on `#e6ebf5` and the 3px `#2f6fe0` bar on white: the value of `--gux-brand-navy` cannot be read through `oml`, so the 4.5:1 text contrast is not verified. A navy brand colour is expected to pass comfortably. | QA/visual check at TC-18. |
| 6 | INFO | Business | `KPIReconciliationRowDetail` | With absolute values the column no longer shows when a calculator works against the KPI direction (BR6, A7: accepted by developer and PO rule). | None; mention to the PO in the notice (spec open point 1). |
| 7 | INFO | Documentation | `02-design.md` §3.3, `04-tasks.md` S3.1 | Design says "module CSS"; the build (as in S2) puts the CSS in the block style sheet of `KPIReconciliation`. Same as S2, consistent with TC-UI conventions. | None, or align the wording. |

No BLOCKER and no MAJOR.

Follow-up 2026-12-09: finding 2 is fixed in the staged file `UseCaseValueProposition_S3c.oml` (`.kpi-list-group` now `1.0625rem`); finding 3 (S3.0 baseline) is being captured separately.

## Positive notes
- Minimal, exact change set; the unused input was removed rather than silenced, and both callers are consistent.
- Selection logic and class names untouched; the bar reserves 3px of transparent border so the list does not jump on selection.
- Selected state uses weight and a bar, not colour alone; heading role and level kept on the header.
- Popup and report now agree on sign; the formulas are simpler (no direction branching).

## Questions for the author
1. Will the S3.0 baseline be captured before the publish (finding 3)?
2. Is there a token for the tint and selection blue in the Genesys themes (finding 1)?

Not run by me: `oml install`, `publish`, `references`, any `oml studio` command; no `.oml` file edited.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Block-specific CSS in the block's own style sheet, kebab-case with a block prefix; mix of `rem` (most) and `px` | UseCaseValueProposition -> KPIReconciliation (`kpi-list-*`, `app-list-*`) | 1 block | none new (matches S2 note) |


---

# Slice 4 (R8) — Code Review (Review 4)
**Verdict:** APPROVED WITH COMMENTS
**Reviewed:** staged `evidence/private/staged/UseCaseValueProposition_S4.oml` against published v8568 (`evidence/private/working/UseCaseValueProposition_v8568.oml`), spec v0.5 (R8, BR1, BR7, A8-A10), design v0.6, `spec/s4.json`, `04-tasks.md` Slice 4, `06-implementation.md` Slice 4 and `05-test-plan.md` 5.6. Read-only `oml review`, `describe` (also `--css`), `check --diff`, `validate`. Reviewed 2026-12-09.

## Summary
The staged model implements every R8 criterion with a minimal change set (3 blocks, no query, formula, signature or role change). No new errors or warnings (`check --diff`: 0 introduced, 0 fixed, 130 unchanged; `validate`: 0 errors, 124 warnings, the same as before). BR1 is untouched. Only minor maintainability and heading-hierarchy comments, none blocking.

## Acceptance coverage (verified in the staged model)
| R8 criterion | Verified | Evidence |
|---|---|---|
| Channel titles about 14px | Yes | `.kpi-list-group` `font-size: 0.875rem`; still bold, tint and orange bar kept |
| Selected KPI bold, `#0774c1`, no bar, no background, indent not shifted | Yes | `.kpi-list-item-selected` = bold + `color: #0774c1` + transparent background, no `border-left-color`; `.kpi-list-item` keeps the 3px transparent left border and the 26px padding, so the text does not move on selection |
| Title `<Channel>: <KPI>` above the cards, KPI name only without channel | Yes | List `SelectedKPITitleList` in the right-hand container, before the `KPIReconciliationDetails` instance; `If(ChannelName = "", KPIName, ChannelName + ": " + KPIName)`; style `kpi-detail-title` (1.25rem bold) |
| Follows selection, right on first open | Yes (static) | Visible on `KPIId = SelectedKPI`; `GetPerformanceMetricsOnAfterFetch` sets `SelectedKPI` from the first row before the render. Runtime proof is TC-23/24 |
| "Channel:" removed from the popup only, kept in the PDF | Yes | `KPIReconciliationDetails`: container with "Channel:" and the channel Expression gone, `EngagementChannel.Name` no longer read; `KPIReconciliationDetailsPDF` still has 1 "Channel:" |
| Header renames in popup and PDF | Yes | "Contributing capability" and "Benefit or method" in both blocks; "Initial / Result / Improvement" unchanged |
| BR1 | Yes | `oml review`: only text, one style sheet, one widget added, one container removed; Target / Net Difference / % expressions identical to v8568 |
| Touch list | Yes | Only the three blocks of the S4 touch list changed; nothing else |

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI / Accessibility | `KPIReconciliation` headings | aria-level hierarchy: the title is `aria-level="2"` but sits in the right pane, which comes **after** the channel headers (`aria-level="3"`) in DOM order, so a screen reader meets level 3 before any level 2. The popup title "KPI Reconciliation" is a plain Text (no heading), so the outline has no level 1 either. Not a regression (S2 already had level 3 without a parent) and the level 2 itself is the right choice for the content title. | Accept for now; in the follow-up on `KPIItem` semantics (already open) give the popup title a heading role and consider moving the channel list under a level 2 label. |
| 2 | MINOR | Maintainability | `KPIReconciliationDetails` | Leftover empty widgets: after removing the "Channel:" container the row still holds an outer Container with one empty child Container (no style, no content). They are invisible and have no height (consistent with the developer's note), but they are dead structure. | Delete the two empty containers in a later cleanup or in the next change to this block (not needed to publish). |
| 3 | MINOR | Maintainability / UI | `KPIReconciliation` style sheet | Fixed colour `#0774c1` is now repeated (`card-value--positive` in `KPIReconciliationDetails`, inline in `KPIReconciliationRowDetail`, and the new selected rule). No token could be read through `oml`. BR7 explicitly asks for the same colour, so this is accepted by spec; the cost is three places to change. Also `#e6ebf5` from S3 is still fixed (S3 finding 1). | Check `GenesysSpark_TH` / `GenesysGlobalWeb_TH` for a matching token in the follow-up. If none, add a single named CSS variable in the theme. |
| 4 | INFO | Design choice | `SelectedKPITitleList` | A List used as a conditional is the cleanest option within scope: it adds no variable, no new query and no change to `SelectKPI` (which receives only the id), and the data comes from the already loaded `GetPerformanceMetrics` (max 100 rows, one row per KPI, one channel per KPI per BR3). Cost is up to 100 invisible containers rendered on each change of selection: negligible. The alternative (local `SelectedKPITitle` text set in `SelectKPI` and in `GetPerformanceMetricsOnAfterFetch`) would need a lookup of the row anyway, so it is not simpler. Not a defect; the intent of the List is only understood by reading the visible condition, so the container name `SelectedKPITitle` and the design note carry it. | None. Optionally add a Description to the List (`Shows only the row of the selected KPI`). |
| 5 | INFO | UI / Layout | Header row of the calculator table | Header cells have no widths in the model; "Contributing capability" and "Benefit or method" are longer than before. The data rows use the same five-column structure, so headers and rows should wrap the same way, but this cannot be proven from the model. | Already planned: QA to check alignment in the popup (TC-27) and the manual check of the report. |
| 6 | INFO | Performance | `KPIReconciliationDetails` aggregate | `GetBenefitAnalysisCalculatorsByBenefitAnalysiId` still left-joins `EngagementChannel`, now with no attribute read from it in this block. Design said not to touch the query. Cost is one extra left join on an indexed FK per KPI selection. | Drop the join in a later cleanup. |
| 7 | INFO | Contrast | `.kpi-list-item-selected` | `#0774c1` on white is about 4.9:1, which passes AA for normal text. The selection is also shown by bold, not by colour alone. | None. |
| 8 | INFO | Process | Staged file location | The staged file is under the repo-root `evidence/private/staged/` (as in earlier slices), not in the feature folder. It is git-ignored, which is right for evidence. | None. |

Security: unaffected (no query, input, role or data exposure change; the title shows channel and KPI names already shown in the list). Architecture: unchanged (End-User block, no new reference). No BLOCKER, no MAJOR.

## Positive notes
- One edit for the whole CSS change; the indent is preserved by keeping the transparent border, so the list does not jump when the selection changes.
- The title reuses the loaded aggregate: no extra server call, no new variable, no new query.
- The "Channel:" line is kept in the report as agreed in A8, so the channel is not lost there.
- `oml apply` was clean (saved, 0 new errors, 0 new warnings) and the developer recorded QA markers for the deploy.

## Questions for the author
1. Is the empty container pair in `KPIReconciliationDetails` (finding 2) to be removed now (one more staged spec) or left for the next change to the block?
2. Is there a Genesys token for `#0774c1` (finding 3)?

## Conditions before the developer's "yes" to `oml install`
None blocking. Re-run `oml studio versions UseCaseValueProposition` to confirm v8568 is still the newest, and keep TC-23..27 (title on first open, no-channel title, selected style, header alignment) for the after-checks.

Not run by me: `oml install`, `publish`, `references`, any `oml studio` command; no `.oml` file edited.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Block-specific CSS in the block's own style sheet (`kpi-detail-title`, `kpi-list-*`); fixed `#0774c1` for the positive/Target blue | UseCaseValueProposition -> KPIReconciliation, KPIReconciliationDetails (`card-value--positive`), KPIReconciliationRowDetail | 3 places | none new (matches S2/S3 note) |

---

# Slice 5 (R9, R10, R11) — Code Review (Review 5)

**Verdict:** APPROVED WITH COMMENTS (no BLOCKER, no MAJOR; 1 MINOR, 3 NIT/INFO)

Reviewed: 2026-12-09, `os-reviewer`, Review 5.
Staged file: `evidence/private/staged/UseCaseValueProposition_S5.oml` (in the feature folder).
Source: published **v8570** pulled by the reviewer (`oml studio versions`: v8570 still the newest; `oml studio tabs` empty; nothing opened or started).
Basis: `01-spec.md` v0.6 (R9, R10, R11, BR8, BR9), `02-design.md` v0.7 section 12, `04-tasks.md` S5.0-S5.6, `05-test-plan.md` TC-28..33, `06-implementation.md` S5, `spec/s5.json`. KB entry for the popup not re-read (no entity, action, role or integration change).

## Summary
`oml review` published vs staged: exactly 2 changed blocks (`KPIReconciliation`, `KPIReconciliationDetails`), 0 risks, 0 new findings. `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. The `describe` of both blocks (published vs staged) differs only in the items of R9, R10 and R11, and the style sheet gained only the two new classes (S1-S4 rules byte-identical). Every acceptance criterion is covered in the model.

## Spec conformance
| Criterion | Covered | Evidence in the staged model |
|---|---|---|
| R9 title in two parts, no ":" | Yes | `SelectedKPITitle` children: Expression `ChannelName`, Container `kpi-detail-title-divider`, Expression `KPIName`; the old `ChannelName + ": " + KPIName` Expression is gone |
| R9 divider decorative | Yes | divider Container has `attr aria-hidden="true"`, no content |
| R9 KPI in `#0774c1` | Yes | `.kpi-detail-title-kpi { color: #0774c1; }` on the KPI Expression |
| R9 no divider and no channel when `ChannelName` is empty | Yes | divider `visible = ChannelName <> ""`; the channel Expression renders empty text for "" (its own Visible is ignored by Reactive, see finding 2) |
| R9 heading role and level kept | Yes | `SelectedKPITitle` still `style="kpi-detail-title" role="heading" aria-level="2"`, same Visible (`KPIId = SelectedKPI`) |
| R9 12 px gaps, no extra space | Yes | divider margin `0 12px` in CSS; both Expressions `marginLeft=0px` (no adaptive margin) |
| R10 left panel `border-right: 1px #c3c6c8` | Yes | `border-color: #c3c6c8; border-style: solid; border-width: 0px 1px 0px 0px; margin-right: 0px; padding: 0px 20px 0px 0px;` (BR8 colour) |
| R10 right panel transparent, 1 px kept (no shift) | Yes | `border-color: transparent; border-style: none none none solid; border-width: 0px 0px 0px 1px; ...` rest unchanged |
| R11 28 px above the line | Yes | `benefit-kpi-chart-container` inline `margin-top: 28px; padding-top: 28px;` (inline padding overrides the class's 15 px on that side only) |
| R11 28 px below the line, header margin 0 | Yes | padding-top 28 + header row `margin-top: 0px` (the 5 px `list-delimiter` margin is further down, under the header, unchanged) |
| R11 empty row gone | Yes | the unnamed empty row Container (and its empty child) is removed; no hidden leftovers |
| Nothing outside the two blocks | Yes | `oml review`: 2 blocks only; the PDF block, `KPIReconciliationRowDetail`, Summary, entities, roles untouched |
| S1-S4 intact | Yes | channel groups, `SelectedKPI`, `GetPerformanceMetricsOnAfterFetch`, `SelectKPI`, `.kpi-list-*`, card expressions and the list/row structure identical in `describe` |

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Maintainability | `KPIReconciliation` style sheet | New fixed colour `#7a8794` (divider) and `#0774c1` (now 4 places: sheet x2, `card-value--positive`, `KPIReconciliationRowDetail`); the older rules of the same sheet use `var(--gux-...)` tokens. Colours are required by the spec (R9, A-values), so accepted for this slice. | Follow-up: map to a `GenesysSpark_TH` token or one theme CSS variable (already noted in design 12.7). |
| 2 | NIT | Correctness / model | `SelectedKPITitle` > channel Expression | `visible = ChannelName <> ""` is set on an Expression, which Reactive ignores (the apply warned). No visual effect (empty text renders nothing); the divider's Visible does the real work. | Drop the property in the merge, or leave it. |
| 3 | INFO | Accessibility | Title | Without ":" a screen reader reads "Inbound Voice Average Handle Time (AHT)" with no pause; the divider is aria-hidden by design (12.4). The aria-level outline remarks of S4 finding 1 still apply. | None now; a visually hidden separator would be a separate decision. |
| 4 | INFO | Process | Source version | Spec A13 and the S5 text say "built on v8569", the real newest published is **v8570** (uploaded 2026-12-09 17:11). The implementation notes already state v8570 and the diff against v8570 shows only S5 changes, so nothing is lost. | Merge note: v8570 is the base; keep the "deploy VAL-64 as one unit" statement. |

Resolved by S5: S4 finding 2 (empty containers left in `KPIReconciliationDetails`) is fixed by the removal.
Security: unchanged (no query, role, input or exposure change; Expressions escaped by default). Architecture: unchanged (End-User block, no reference change). Performance: unchanged (same aggregate, same List).

## Deploy markers (staged model)
Present: CSS `kpi-detail-title-divider`, `7a8794`, `kpi-detail-title-kpi`; inline `border-width: 0px 1px 0px 0px` and `border-color: transparent` (KPIReconciliation); `margin-top: 28px; padding-top: 28px` (KPIReconciliationDetails). Exact spelling in the served `.mvc.js` is for QA after the publish.

## Positive notes
- Smallest possible change: one style-sheet append, three widgets, three inline-style edits and one deletion; one clean `oml apply`.
- Zero-shift design for the right panel (transparent border keeps the 1 px).
- Real model checked against the design before the apply; the empty row was removed after verifying it was empty, not hidden.
- Existing aria heading attributes kept on the container, decorative divider hidden from assistive tech.

## Questions for the author
1. Is v8570 only the S4 closing publish (no other change in these two blocks)? The diff says nothing else differs from the staged file.

## Conditions before the developer's "yes" to `oml install`
None blocking. Re-run `oml studio versions UseCaseValueProposition` right before install to confirm v8570 is still the newest. Keep TC-28..33 for the after-checks (live measures: 28 / 28 px, full-height divider, no shift, long names wrapping), which could not be verified from the model.

Not run by me: `oml install`, `publish`, `references`; no `.oml` edited; Studio not touched.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Block-specific CSS classes in the block's own style sheet, fixed hex colours for the popup (`#0774c1`, `#c3c6c8`, `#7a8794`) next to older `var(--gux-*)` rules | UseCaseValueProposition -> KPIReconciliation style sheet | 3 slices (S3, S4, S5) | none new (matches S2/S3/S4 note) |

---

## Slice 5, second review (v0.8)
**Date:** 2026-12-09. **Reviewer:** os-reviewer. **Scope:** staged `evidence/private/staged/UseCaseValueProposition_S5.oml` (rework: no inline styling, token check) against published v8570 (pulled again; sha256 `cfd51957...7ba4`, identical to the earlier pull; `oml studio tabs` empty, `oml studio versions` newest = 8570).
**Verdict:** APPROVED WITH COMMENTS

### Summary
The four S5 widgets no longer have an inline style or CustomStyle; each has its class and the two style sheets carry the matching rules. No inline style was added anywhere. `oml review`: 2 blocks changed, 0 risks, 0 newFindings; `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. No exact token exists for the three hex colours, so keeping them is acceptable. No BLOCKER or MAJOR.

### Checks and evidence
| Check | Result |
|---|---|
| (1) Inline style on the 4 widgets | `oml export` of the staged blocks: left panel `Container[1]/Container[0]` has only `style "kpi-panel-list"`; right panel `Container[1]/Container[1]` only `"kpi-panel-detail"`; line container `"benefit-kpi-chart-container kpi-detail-line"`; table header row `"kpi-detail-table-header"`. None has `inlineStyle`. Published had 3 inline styles on 3 of them plus a new one in v1; all moved to classes. |
| Inline styles added | None. Staged `inlineStyle` count: KPIReconciliation 5 (all pre-existing, untouched), KPIReconciliationDetails 9 (pre-existing, untouched) = the 14 listed in 06-implementation.md; the paths and values match the published file one to one (the header-row cells, list-delimiter, its row, the confidence row and its Expression, the Tooltip placeholder, the card with `--gux-grey-50`, and the five in KPIReconciliation including the parent `Container[1]` with `border-color: #23272c`). |
| Computed result = approved preview | Left panel: `border-width: 0 1px 0 0`, `#c3c6c8`, solid, `padding: 0 20px 0 0`. Right panel: `border-width: 0 0 0 1px`, `border-style: none none none solid`, `border-color: transparent`, `padding: 0 0 0 20px`, `margin-bottom: 10px` (same box as before, nothing shifts). Line: `margin-top: 28px; padding-top: 28px` (was `margin-top: 20px` inline). Header: `margin-top: 0` plus the same `font-size: 16px; font-weight: bold`. Empty row (`Container[1]/Container[0]`, with one empty child, no content) removed. |
| Selectors | `.benefit-kpi-chart-container.kpi-detail-line` (specificity 0,2,0) beats the base class (0,1,0) whatever the sheet order; the base rule is unchanged (`border-top-style: solid; border-color: var(--gux-grey-40); border-top-width: 1px; padding: 15px` still intact, verified: the new sheet starts with the published text byte for byte). The new rules do not touch `border-top`. Both widget style strings contain the class. The panel classes are single classes (0,1,0); they replace inline declarations, so a theme rule on a plain Container would win only if it existed. See finding 3. |
| (2) Tokens | The file of 299 custom properties read from the live `:root` (`tokens.json` in the scratchpad) contains none of `#0774c1`, `#c3c6c8`, `#7a8794` (hex, in any case, or the equivalent `rgb()`); the nearest are `--color-blue` `#1a79cb`, `--gux-grey-40` `#c3cad4`, `--gux-black-100` `#77828f`, as the developer reported. I could not see the theme module's sheets (not in this module), but the live computed list is the stronger evidence. Keeping the hex is acceptable: the standard asks for a token only where one with the exact value exists. The earlier MINOR is closed. |
| (3) R9, R10, R11 | Title is two parts: channel Expression (visible when `ChannelName <> ""`), divider container (visible when `ChannelName <> ""`, `aria-hidden="true"`, class `kpi-detail-title-divider`), KPI name Expression (class `kpi-detail-title-kpi`, blue). The `": "` concatenation is gone. Heading `role="heading"` and `aria-level="2"` kept on `SelectedKPITitle`. With no channel only the KPI name renders. |
| S1 to S4 intact | `KPIReconciliation` style sheet: the published 941 characters are a prefix of the staged one (+500, only new classes). `KPIReconciliationDetails` sheet: published text is a prefix (+188). `javaScript`, locals, inputs and every other widget identical; `KPIReconciliationDetailsPDF` exports identical to published (`cmp` equal). Selected-KPI class, channel groups and the four cards unchanged. |
| Outside scope | `oml review` lists only the two blocks. Nothing else changed. |
| Deploy markers | All present in the staged sheets: `kpi-detail-title-divider`, `7a8794`, `kpi-detail-title-kpi`, `.kpi-panel-list`, `border-width: 0 1px 0 0`, `.kpi-panel-detail`, `border-color: transparent` (KPIReconciliation); `.benefit-kpi-chart-container.kpi-detail-line`, `margin-top: 28px`, `padding-top: 28px`, `.kpi-detail-table-header` (KPIReconciliationDetails). |
| Security | Unchanged: no query, role, input or exposure change; Expressions keep Escape Content. |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | UI | `KPIReconciliation` sheet | The three S5 colours stay hex (`#0774c1` also appears in `.kpi-list-item-selected` and `.card-value--positive`). No exact token exists. | Accept. If the team wants a token, ask the theme owner to add e.g. `--cvp-kpi-blue` and replace the four places in one change. |
| 2 | INFO | UI / team rule | 14 untouched widgets | 14 inline styles remain on widgets S5 does not touch (5 in `KPIReconciliation`, 9 in `KPIReconciliationDetails`). Reported in 06-implementation.md as follow-up; count and paths verified. `KPIReconciliationDetailsPDF` (unchanged, identical to published) has 16 `inlineStyle` entries, not in the 14 and not mentioned as follow-up. | Open a follow-up card to move them into classes (the new rule applies when a widget is changed). Add the PDF block to that card. |
| 3 | INFO | UI | `.kpi-panel-list`, `.kpi-panel-detail` | Single-class selectors replace inline declarations, which always won before. If the theme sets padding/border on these containers, the result could differ from the preview. I cannot see the rendered page. | QA TC-28..33 on live Dev must check the computed values (1px right border `#c3c6c8`, transparent 1px left border, 20px padding, no shift of the right content). If they differ, raise the selector (`.kpi-panel-list.kpi-panel-list` is not needed; prefer a parent-scoped selector) rather than `!important`. |
| 4 | NIT | Correctness | `SelectedKPITitle` > channel Expression | `visible` on an Expression (ignored by Reactive; carried over from Review 5 finding 2) and `marginLeft: 0px` on both Expressions. Visual result is not affected (an empty Expression renders nothing). | Optional: drop the Expression `visible` and rely on the divider's visibility; confirm `marginLeft` is the widget's margin property and not CustomStyle (it is not an `inlineStyle`). |

### Positive notes
- Rule applied exactly: declarations moved 1:1 into named classes, same computed result, no `!important`.
- The compound selector protects the base class and the existing `border-top` line.
- Token claim backed by the full live list, and the nearest tokens reported with the decision left to the developer.
- Spec v2 and v1 both kept for the diff; deploy markers updated to the new classes.

### Questions for the author
1. `oml export` shows the `groupBy` entries of `GetPerformanceMetrics` in a different order (ChannelName, NoChannel) than published (NoChannel, ChannelName), while `oml review` reports no aggregate change and 11 parts of the module are "unreadable" (GroupBy cast error, tool limitation). Is this an export ordering artefact of the staged save? The grouping result does not depend on the order, but please confirm in Service Studio's compare that the aggregate is shown as unchanged.

### Conditions before the developer's "yes" to `oml install`
None blocking. Re-run `oml studio versions UseCaseValueProposition` right before install (newest must still be 8570). In the Compare and Merge, confirm the aggregate (question 1) is not listed as changed. QA TC-28..33 must verify the computed values and that the four widgets have no `style` attribute in the live DOM.

Not run by me: `oml install`, `publish`, `references`; no `.oml` or spec edited; Studio not opened or started.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CSS | Widget styling in named classes in the block's own style sheet (new team rule 2026-12-09), compound selector on top of a shared class to override its padding/margin | UseCaseValueProposition -> KPIReconciliation (`kpi-panel-list`, `kpi-panel-detail`), KPIReconciliationDetails (`.benefit-kpi-chart-container.kpi-detail-line`) | 4/4 S5 widgets; 14 legacy inline styles remain | New (team rule, not a TC yet) |


---

## Slice 5, third review (v0.9, tokens)
**Date:** 2026-12-09. **Reviewer:** os-reviewer. **Scope:** staged `evidence/private/staged/UseCaseValueProposition_S5.oml` (v3: colour tokens) against published v8570 (pulled again, sha256 `cfd51957...7ba4`, identical to the earlier pulls; `oml studio tabs` empty; `oml studio versions` newest = 8570). Studio not opened or started.
**Verdict:** APPROVED WITH COMMENTS

### Summary
The three colours are now custom properties defined once, with the exact values, in a `:root` block of the `KPIReconciliation` sheet, and used by the four rules that need them (the S5 rules and S4's selected-KPI rule). The only change from v2-hex is that substitution plus the `:root` block: the model (widgets, aggregates, actions, locals, inputs) is identical to v2 (compared by export). `oml review` (published vs staged): 2 blocks changed, 0 risks, 0 newFindings; `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged; `oml validate`: 0 errors (124 warnings = pre-existing). No BLOCKER, no MAJOR.

### Checks and evidence
| Check | Result |
|---|---|
| (1) Definitions | `oml describe Block:KPIReconciliation --css` (staged): exactly one `:root { --ucvp-kpi-accent: #0774c1; --ucvp-panel-line: #c3c6c8; --ucvp-title-divider: #7a8794; }`, after `.kpi-detail-title`. Each name is defined once (grep count: definition + usages only). No other sheet checked (`KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`) contains `ucvp`. |
| Name clash | The live computed `:root` list (299 custom properties, scratchpad `tokens.json`, read in the previous review) has no `--ucvp-*`; prefixes present: `--color-*` 112, `--gux-*` 85, `--space-*`, `--font-*`, `--ggwst-*`, ... No existing token touched (the module has no own web theme; `GenesysWeb_TH` not changed, `oml review` lists only the two blocks). Naming: module prefix (like `--ggwst-*`) + role, not colour: fits the module and team style. |
| (2) Rules and computed colours | Diff v2-hex -> v3 of the `KPIReconciliation` sheet: only `.kpi-list-item-selected` (`color: var(--ucvp-kpi-accent)`), `.kpi-detail-title-divider` (`border-left: 2px solid var(--ucvp-title-divider)`), `.kpi-detail-title-kpi` (`color: var(--ucvp-kpi-accent)`), `.kpi-panel-list` (`border-color: var(--ucvp-panel-line)`) and the `:root` block. Resolved: `rgb(7,116,193)`, `rgb(122,135,148)`, `rgb(195,198,200)` = the old hex, so the approved preview holds. `.kpi-panel-detail` keeps `border-color: transparent` (correct: not a token). Published -> staged diff of the sheet: only additions plus the one S4 line moved to the token. |
| Details sheet | Staged `KPIReconciliationDetails` sheet: v2-hex and v3 are byte-identical (`cmp`); published -> staged adds only `.benefit-kpi-chart-container.kpi-detail-line` (margin/padding) and `.kpi-detail-table-header` (font/margin). No `var(--ucvp-...)` in the Details sheet or its blocks; its 10 `var()` are `--gux-*`. `.card-value--positive { color: #0774c1 }` stays hex: right, because the Details block is also on the report screen where `KPIReconciliation` (and so the `:root`) is not loaded; a token there would lose the colour silently. `KPIReconciliationDetailsPDF`: export byte-identical to published (`cmp`), sheet identical, 0 `ucvp`. No rule in the Details sheet or the PDF block depends on a token of the other sheet. No MAJOR. |
| (3) `var()` with no fallback | Rules and `:root` are in one sheet, delivered together with the block, so they load or fail together. A block's sheet comes with the block wherever it is rendered, and the popup is the block (no other sheet is needed). If the sheet did not load, none of the S5 rules would apply anyway. Residual effect of a missing token: the declaration is dropped (border colour falls to `currentcolor`, text colour inherits), still readable. A fallback hex would keep the duplicate, so omitting it is a fair choice. Runtime proof is TC-33 (`getPropertyValue` not empty). |
| (4) Inline styles | `oml export` staged: the four S5 widgets (left panel, right panel, line container, table header row) have only `style` classes (`kpi-panel-list`, `kpi-panel-detail`, `benefit-kpi-chart-container kpi-detail-line`, `kpi-detail-table-header`), no `inlineStyle`. Counts staged: KPIReconciliation 5, KPIReconciliationDetails 9 = the 14 untouched, same paths and values as published; PDF 16 = published. None added. |
| R9, R10, R11 | Unchanged from the second review: widgets and aggregates equal to v2 (export comparison after sorting `groupBy`: equal). Title in two parts (channel, divider with `aria-hidden`, KPI name), one panel divider, 28/28 spacing line and header margin 0. |
| S1 to S4 intact; scope | Published sheet text is kept; S4's rule only changed to the token with the same value. `javaScript`, locals, inputs, actions unchanged. Only the two blocks and their sheets changed. |
| Deploy markers | All in `06-implementation.md` (v0.9 list) and TC-33 exist in the staged sheets: the three definitions, `color: var(--ucvp-kpi-accent)` (twice), `border-color: var(--ucvp-panel-line)`, `border-left: 2px solid var(--ucvp-title-divider)`, `.kpi-panel-list`, `.kpi-panel-detail`, `border-color: transparent`, `kpi-detail-title-divider`, `kpi-detail-title-kpi`; Details: `.benefit-kpi-chart-container.kpi-detail-line`, `margin-top: 28px`, `padding-top: 28px`, `.kpi-detail-table-header`. TC-28..32 expected colours unchanged. |
| Security | Unchanged: no query, role, input, exposure or Expression change. |
| `GetPerformanceMetrics` GroupBy order (Q1 of review 2) | Same set of columns, different order only. The order differs in every saved version, not just S5: published 8570 `[KPIName, KPIId, ChannelName, NoChannel]`; published 8569 `[KPIId, NoChannel, ChannelName, KPIName]`; staged S4 and S5 `[KPIId, NoChannel, KPIName, ChannelName]`. All other aggregate properties are equal after sorting. Conclusion: export/save-order artifact, not a model change (grouping is a set; the result does not depend on the order). Not changed by S5 itself (S4 staged already had that order). |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | UI | `KPIReconciliation` sheet vs `KPIReconciliationDetails` sheet | `#0774c1` now lives in two places: token `--ucvp-kpi-accent` and the hex in `.card-value--positive` (Details sheet). Intentional (see Details sheet row); a later value change must be made in both. | Accept. Follow-up: when the theme owner can add tokens to `GenesysWeb_TH`, move the three there and drop the `:root` block (then the Details sheet can use it too). Note the pairing in the follow-up card. |
| 2 | INFO | UI | `KPIReconciliation` sheet | `:root` sits in the middle of the sheet (after `.kpi-detail-title`) and the new rules use 2-space indent like the S3/S4 rules; fine. A block-sheet `:root` defines global properties once the block is loaded, but `ucvp` namespacing avoids clashes. | Optional: keep the `:root` at the top of the sheet for discoverability. |
| 3 | INFO | UI / team rule | 14 untouched widgets + PDF block | 14 inline styles remain on widgets S5 does not touch (5 + 9) and 16 on `KPIReconciliationDetailsPDF`; count and paths verified, unchanged. | Follow-up card (include the PDF block). Tokens `--ucvp-panel-line` can replace the `#c3c6c8` in the 3 inline borders of the Details block when they move to classes (only within the KPIReconciliation sheet; in the Details sheet it stays hex). |
| 4 | INFO | Correctness | `GetPerformanceMetrics` | GroupBy order differs from published: export artifact, see table. | In Compare and Merge the aggregate may be listed; it is safe to keep either side. |

### Positive notes
- Tokens named by role and namespaced; values exact; the preview holds by construction (diff v2 -> v3 shows only the substitution).
- The developer correctly kept the hex in the Details sheet and documented why, with a runtime check for the tokens.
- The `oml` diff of v2 vs v3 and the export comparison keep the review cheap and verifiable.

### Questions for the author
None.

### Conditions before the developer's "yes" to `oml install`
None blocking. Re-run `oml studio versions UseCaseValueProposition` right before install (newest must still be 8570). QA TC-28..33 on live Dev must confirm what the model cannot show: the three `getComputedStyle(document.documentElement).getPropertyValue(...)` values are non-empty, computed colours as above, no `style` attribute on the four widgets, and the report screen's `.card-value--positive` still blue.

**Could not verify (no Studio, no live page):** runtime resolution of the tokens and the rendered measures (28/28 px, full-height divider), the absence of `--ucvp-*` in other sheets of the module outside the three blocks (`oml find --text` does not search CSS; the live list from the earlier review was reused, not re-read), and how Service Studio's Compare shows the GroupBy order. `spec/s5.json` was not re-read line by line: its effect was checked on the staged model.

Not run by me: `oml install`, `publish`, `references`; no `.oml` or spec edited; no commit.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CSS | Module-prefixed custom properties named by role, defined in a `:root` block of the block's own sheet when the module has no own theme (new 2026-12-09) | UseCaseValueProposition -> KPIReconciliation sheet (`--ucvp-kpi-accent`, `--ucvp-panel-line`, `--ucvp-title-divider`) | 3/3 new tokens (one module only) | New (weak: single module; sits next to the shared `--gux-*` and `--ggwst-*` prefixes) |

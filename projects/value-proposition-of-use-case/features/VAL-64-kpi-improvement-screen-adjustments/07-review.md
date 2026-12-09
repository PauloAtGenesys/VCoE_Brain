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

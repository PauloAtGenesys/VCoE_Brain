# SBX-001 — Date range filter on CalculatorExport — Code Review

## Review 1 — 2026-12-11 (os-reviewer)
**Verdict:** APPROVED WITH COMMENTS (no BLOCKER, no MAJOR; install allowed)

Reviewed: staged `CalculatorExport_SBX-001_staged.oml` against published v22 (`CalculatorExport_v22.oml`), spec v1.1, design v0.2 (+ v0.3 notes), approved preview a-e, tasks, implementation log and SQL evidence. Read-only `oml` commands only (describe, flow, tree, validate, check --diff, review). Context read: repo CLAUDE.md, os-standards, team-conventions, project CLAUDE.md.

## Summary
The staged model implements every acceptance scenario of R1 and BR1 to BR3, inside the touch list. `oml validate`: 0 errors, 1 pre-existing warning (unused `CalculatorDataStructure`). `oml check --diff`: introduced 0. `oml review`: 1 added, 2 changed (`GetCalculatorData`, screen `CalculatorExport`, plus the new `ValidateDateRange`), 0 risks. The two developer-reported deviations are behaviour-equivalent. Only process and wording comments remain.

## Spec conformance
| Item | Result | Evidence in the real model |
|---|---|---|
| R1 both dates, both ends included (BR2) | OK | both SQLs: `Ref.RefDate >= CAST(@FromDate AS DATE)` and `Ref.RefDate < DATEADD(DAY,1,CAST(@ToDate AS DATE))` |
| BR1 reference date, null handling | OK | `CROSS APPLY` CASE: `UpdatedOn IS NOT NULL AND > '19000101'` else `CreatedOn`; identical text in both SQLs |
| BR3 filter before `COUNT(DISTINCT ...)`, same rule in both | OK | predicates in the `Usage` subquery `WHERE`, before `GROUP BY` |
| SQL1 parentheses around the OR | OK | `WHERE (...OpportunityProfileId IS NOT NULL OR ...AccountProfileId IS NOT NULL) AND (...) AND (...)` |
| `OPTION (RECOMPILE)`: added to SQL1, kept in usage list | OK | |
| Sort whitelist, OFFSET/FETCH, `COUNT(*) OVER ()`, output column order | Unchanged | `oml review` diff shows only added lines in the usage SQL |
| No Expand Inline; typed parameters | OK | `@FromDate`/`@ToDate` Date Time parameters; no substitution of text into the SQL |
| Only From / only To / none | OK | each side is `NULL or <= 1900-01-01 or ...`; none = today's result (evidence: identical row set and md5) |
| Clear | OK | `ClearDatesOnClick`: both `NullDate()`, then `OnFilterChange` (reset validation, Applied = From/To, `StartIndex = 0`, refresh) |
| Invalid period | OK | `OnFilterChange`: invalid -> `ToDateInput.Valid = False` + message, End before `ApplyPeriod` and refresh, so Applied vars and the table are unchanged |
| Export on invalid period | OK | `ExportOnClick` validates first: inline message + Error toast, End; no server call, no `DownloadNode` |
| Empty result: table | OK | If `IsPeriodApplied` (`AppliedFromDate <> NullDate() or AppliedToDate <> NullDate()`) -> "No results for the selected period." else "No items to show..." (two Text widgets) |
| Empty result: export | OK | `GetCalculatorData`: `IsPeriodEmpty` -> `IsEmpty = True` -> End, before `RecordListToExcel1`; `ExportOnClick` shows Info toast and ends; `DownloadNode` only on the False branch |
| No period + no data keeps today's behaviour (Q2) | OK | the If needs a filled date |
| `ExportNote` text | OK | "Export includes only Salesforce-linked usage and follows the selected period." |
| Labels and messages equal to preview (a-e) | OK | From, To, Clear, "From date must not be after To date.", "No results for the selected period." |
| Export uses Applied vars | OK | `GetCalculatorData(FromDate = AppliedFromDate, ToDate = AppliedToDate)`; data action also reads Applied vars |

Touch list: nothing changed outside it (review lists exactly `GetCalculatorData`, the screen with its data action/SQL/actions/widgets, and the new client action). No new reference, entity, role or site property.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Process | `02-design.md` header | Design says "v0.3 note pending developer OK". The two expression deviations are written but not yet approved. They are behaviour-equivalent (see below). | Record the developer's OK (who, date) in the design header before or with the install. |
| 2 | MINOR | Maintainability | `01-spec.md` section 8 | Stale wording "Date pickers from OutSystems UI"; the approved design (Q1) uses a native Input of type Date. | Raise the spec to v1.2 with the corrected sentence (spec is the source of truth), or accept explicitly. |
| 3 | INFO | UX | `ExportOnClick` | On an empty period the "Preparing file..." Info toast is raised before the "No results for the selected period." Info toast. Preview e shows one toast. | Optional: move the "Preparing file..." message after the `IsEmpty` check, or accept. |
| 4 | INFO | Correctness | `IsPeriodApplied`, `IsPeriodEmpty`, SQL | A date before 1900-01-01 (typed in the browser) is treated by the SQL as "no limit" (`<= '19000101'`) but as "period given" by the screen. Result: all data, no wrong empty message. Not realistic. | None. |
| 5 | INFO | UX | Empty-state text | With a period applied and a switch causing the emptiness, the period message is shown (documented in design section 14). | None. |
| 6 | INFO | Process | oml config | No author configured: Studio will show "Unknown" for the new elements. | Optional `oml config set author "<name>"` before install. |
| 7 | INFO | Maintainability | Pre-existing | Unused structure `CalculatorDataStructure` (UnusedElement warning); missing module-level description; no server-side role check in `GetCalculatorData`/data action (known MAJOR in KB). Not introduced and out of scope (spec section 2). | Separate card. |

## Deviations reported by the developer
1. **`<>` instead of `>`** in `IsPeriodEmpty`: the test is "a filled date is present". A date input cannot be less than the null date in practice, so `<> NullDate()` equals `> NullDate()` for every reachable value. The same pattern is used in `IsPeriodApplied` and in `ValidateDateRange`. Equivalent.
2. **`NullDate()` instead of `NullDateTime()`** (defaults of the Date Time inputs and the comparison): `NullDate()` is 1900-01-01 00:00:00 and converts to the Date Time null value. The SQL handles both NULL and 1900-01-01. Equivalent. TrueChange raised nothing.

## Security
No new exposure: two typed date parameters, no Expand Inline, no new data returned (same columns, fewer rows), no id from the client, roles unchanged (`Registered`). The pre-existing missing server-side role check is out of scope (spec section 2) and was not worsened.

## Test evidence check
Spot-checked the CSVs in `evidence/sql-final/`: baseline usage and SQL1 aggregates equal before and after (54 / 2156, same checksum, same row-list md5 claims; NULL and 1900-01-01 versions), period results match the independent control query (for example Sep 2025: 29 / 6509; To 2023-12-31 Salesforce-linked: 43 / 200; one day 2026-12-09: 6 / 6). Statement files `stmt-*-after.sql` match the staged SQL text. The boundary and BR1 cases rely on a synthetic VALUES table with the same predicate text (acceptable; no real row has a null UpdatedOn). Not provable before publish: what the platform sends for `NullDate()` into the parameter; harmless because the SQL handles both, to be confirmed by QA on the real screen.

## UI, naming, accessibility
No `CustomStyle` or inline style on any widget; new widgets use utility classes only (`form-control`, `btn`, `margin-left-*`). Names follow os-standards (`ValidateDateRange` VerbNoun, `ClearDatesOnClick`, `OnFilterChange`, inputs/labels PascalCase). Each new Input has a visible Label bound with `targetWidget`; the error uses the input's own `Valid`/`ValidationMessage`; native date input is keyboard accessible; the Clear button has visible text. Client action and server action parameters have descriptions.

## Positive notes
- Applied-variable pattern keeps the table and export unchanged while a range is invalid.
- Both SQLs carry the same rule and a comment saying so; existing SQL nodes were changed in place, so downstream readers stayed intact.
- Tests were done in the SQL Sandbox before the apply, with an independent control query.
- Scope respected: nothing outside the touch list.

## Questions for the author
- Q-A: Do you accept findings 1 and 2 as MINOR (record in this file), or will you close them before the install?

---

## Review 2: fix slice (2026-12-11, os-reviewer)
**Verdict:** APPROVED WITH COMMENTS (no BLOCKER, no MAJOR; install allowed)

Reviewed: staged `CalculatorExport_SBX-001_fix_staged.oml` (sha256 `ab3171b0...cd702`, equals the hash in `06-implementation.md`) against published v23 (sha256 `c602c344...b6f969`), design v0.4 "Fix slice", `preview-v2/` (f1 to f4, `layout-notes.md`), QA DEF-01/DEF-02, tasks slice 2, SQL evidence. Read-only `oml` commands only (tree, describe --css/--sql, validate, check --diff, review). The module open in Studio was not touched.

### Summary
DEF-01 is exactly the one-line predicate change in both SQLs, with the null-date handling and BR1/BR2/BR3 intact, and the evidence supports equivalence and the 9999-12-31 fix. DEF-02 matches `layout-notes.md` widget by widget, with no inline style and no leftover widgets. `oml validate`: 0 errors, 1 pre-existing warning. `check --diff`: introduced 0. `oml review`: 2 changed, 0 added or removed, 0 risks. One real visual risk remains (finding 1) and is a QA check, not a blocker.

### Verification against the real staged model
| # | Check | Result |
|---|---|---|
| 1 | DEF-01, text diff of both statements (`describe --sql`, v23 vs staged) | **OK.** `diff` shows one line per SQL: `OR Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE)))` becomes `OR CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE))`. `@ToDate IS NULL OR @ToDate <= '19000101'` kept; From predicate, BR1 `CASE` (UpdatedOn else CreatedOn), the Salesforce `WHERE (... OR ...)`, BR3 filter before `GROUP BY`, sort whitelist, OFFSET/FETCH, `OPTION (RECOMPILE)` unchanged. (The "+ blank line" in the review diff is a rendering artefact: the file ends the same way, -2 characters real.) No Expand Inline, typed parameters. |
| 1b | Equivalence | Logically `RefDate < midnight(To)+1` is `date(RefDate) <= To` for every datetime value. Evidence: `c-ul-old/new.csv` (68 rows) and `c-s1-old/new.csv` (17 rows) identical; `c-syn-oldnew.csv` 54 rows, InOld = InNew in all 54 (I recomputed this); full statement row lists share the md5 (`c-ul-*-full-2026` / `-9999.csv`). 9999-12-31: new SQL returns 65 / 20899 (54 / 2156 Salesforce) = no-period numbers; From + To 9999 equals From only; From 2026-12-10 gives 0. The v23 overflow is reproduced in the log. |
| 2 | DEF-02 widget structure | **OK.** `Filters` (kept) > one row container `display-flex flex-wrap align-items-center gap-base margin-bottom-s` > two `display-flex align-items-center filter-switch` containers (Switch + Label, `onChange = OnFilterChange`, variables, label targets unchanged). `Period` (sibling after `Filters`, before `ExportNote`) `display-flex flex-wrap align-items-flex-start gap-base margin-bottom-s` > `FromField`, `ToField` (`period-field display-flex flex-direction-column`: Label `margin-bottom-s` bound with `targetWidget` to its Input, Input `form-control` with same variable and `OnChange = OnFilterChange`, empty `FromMessage` / `ToMessage` `period-message`), `ClearField` `period-clear` > `ClearDatesButton` `btn`, `OnClick = ClearDatesOnClick`. Names, texts ("From", "To", "Clear", the two switch texts), variables and events equal v23. Labels remain bound (accessibility kept). |
| 2b | Inline style / CustomStyle | **None.** No style expression on any widget of the screen (every container carries only the class expression and Visible). |
| 2c | Leftovers of the two-apply approach | **None.** No widget named `...Old` anywhere; the nine removed widgets are exactly the old ones; the five old date widgets are replaced by same-named ones; actions reference the new inputs (their `Valid` / `ValidationMessage` targets resolve, validation is 0 errors). |
| 2d | CSS (screen style sheet, 7 rules) | **Sane.** `flex-wrap`, `align-items-flex-start`, `gap-base` (`var(--space-base)`, token = 16px, exact) are really absent from OutSystemsUI 2.6.8 (I grepped the pulled CSS: no `.gap-*`, no `.flex-wrap`, no `.align-items-flex-start`; `.display-flex`, `.flex-direction-column`, `.align-items-center`, `.margin-bottom-s` exist), so naming them in the screen sheet is correct. `filter-switch`, `period-field` (`flex: 0 1 220px; min-width: 0`), `period-message` (`min-height: 20px`), `period-clear` (`padding-top: 28px`) match the notes. No `!important`, no media query, no hard-coded colour. Sheet is the screen's own (theme module `SandboxPaulo` is outside the touch list: correct). |
| 4 | Touch list | `oml review`: 0 added, 0 removed, 2 changed (`GetCalculatorData.SQL1`; screen: style sheet, widgets, `GetCalculatorUsageList`). Same two as the design touch list. `check --diff`: fixed 0, introduced 0. |
| 5 | Deploy marker | Plausible: `.period-clear` / `.period-field` exist only in the new screen style sheet (v23 has no style sheet: "style sheet added"). Reactive compiles screen CSS into the screen's `.mvc.css`, so the marker is greppable there. QA should confirm on the live URL after publish. |

### Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI (verified by reading the platform CSS, not by rendering) | `ToField` / `FromField`: Input own message vs `ToMessage` / `FromMessage` | The developer's open risk is real. `ToMessage` and `FromMessage` are empty containers (no widget bound), so the message **cannot appear twice**. But the Input's own `span.validation-message` is rendered inside `ToField` directly after the input, so it is a flex item **above** the 20px reserved `period-message` line. Result: when the error appears, `ToField` grows by one message line while the reserved empty line stays below it; the `Period` row and everything below (`ExportNote`, table) move down by about one line (about 16 to 20px), and a blank 20px sits under the message. The preview (f3) drew the message inside the reserved line with no movement. The inputs and Clear stay aligned (`align-items-flex-start`). The OutSystemsUI rule `.form span.validation-message { position:absolute; bottom:-32px; white-space:nowrap }` applies only under an ancestor with class `form`; the Period containers have none, so the message is a normal in-flow span (`font-size-xs`, error colour). Also: at 220px the 36-character message may wrap to two lines on desktop, adding more shift. | Accept (cosmetic, no functional effect) or follow up with a CSS-only fix after a design note: drop the reserved line under the Input and use `period-message` min-height on the Input's own message, or give `period-field` a bottom padding and make the message absolute inside `position: relative` field (new class). Not blocking. |
| 2 | MINOR | UI (QA) | `period-clear` | `padding-top: 28px` is a fixed estimate of label height + gap. Not verifiable without rendering. If the label line is not 20px the Clear button will not sit on the inputs' line. On 375px the notes allow Clear to drop under To; the 28px top padding then stays as an empty strip above it. | QA to check alignment at 1280 and 375 px; adjust the number in a follow-up if off. Already accepted in design v0.4. |
| 3 | INFO | UI | `layout-notes.md` wording vs CSS | `period-field` is `flex: 0 1 220px` (no grow), so on 375px each field is 220px wide on its own line, not "the full row". f4 shows the same, and the layout is fine. | None; fix the wording of the notes if reused. |
| 4 | INFO | Maintainability | `Filters` | Redundant flex wrapper (the container classes of `Filters` and of its single child are both flex rows). Harmless: the child shrink-wraps, wraps inside itself. Follows the approved notes literally. | Optional follow-up: move the row classes to `Filters` and delete the inner container. |
| 5 | INFO | Maintainability | Style sheet | `flex-wrap`, `gap-base`, `align-items-flex-start` reuse utility-style names that OutSystemsUI does not ship in 2.6.8. If a later OutSystemsUI adds same-named utilities, the semantics are the same (no conflict). Side effect noted by the developer: `Filters` (which already carried an inert `flex-wrap`) now really wraps. | None. |
| 6 | INFO | Performance | Both SQLs | `CAST(Ref.RefDate AS DATE)` is applied to a computed `CASE` column, so it was never sargable; `OPTION (RECOMPILE)` unchanged; same cost class as v23. | None. |
| 7 | INFO | Accessibility | Input validation | The platform message is not linked with `aria-describedby`; pre-existing from slice 1, labels are bound. | None. |
| 8 | INFO | Process | oml config | No author configured (Studio will show "Unknown" for new elements); pre-existing remark (Review 1 finding 6). The Compare-and-Merge will show the five date widgets and two switches as removed + added (same names): expected. | None. |

Previous MINORs 1 and 2 of Review 1 (design v0.3 note OK, spec wording): not part of this slice; unchanged.

### What QA must check on screen after publish
1. DEF-01: To = 31/12/9999 in the table and Export: no error, table equals the no-period table.
2. Invalid period at 1280 and 375 px, compared with `preview-v2/f3`, `f4`: message text once only (never twice), inputs aligned, Clear on the inputs' line, **whether the table and `ExportNote` move down when the message appears and by how much**, and whether the message wraps to two lines at 220px.
3. Labels above inputs; clicking a label focuses its input; Tab order switch, switch, From, To, Clear.
4. DOM check: no ancestor with class `form` above `ToField` (otherwise the message is absolutely positioned and the analysis in finding 1 changes); no `style=` attribute on the new widgets from the app (runtime ones aside).
5. Deploy marker: `.period-clear` present in the screen CSS on the live page.
6. Regression: baseline numbers (54 / 2156 default load), sort, paging, Clear, empty-period toasts.

### Positive notes
- Two-apply rename-and-replace left a clean model (0 stray widgets, 0 new findings).
- The three missing utilities were verified in the real theme CSS and named as classes, never inline.
- SQL change is minimal, tested in the SQL Sandbox against v23 (identical over 139 result rows plus 54 synthetic boundary rows) and reproduces the original defect before the fix.
- The open visual risk was declared honestly with a proposed CSS-only remedy.

### Questions for the author
- Q-B: Accept finding 1 as MINOR for this publish (a one-line layout shift on error), or fix it with a follow-up class first? Record who and when if accepted.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Optional date filters: Input (Date) bound to a Date local variable, copied to an "Applied" variable that the data action reads; Clear action resets and re-runs the filter action | CalculatorExport → FromDate/ToDate, AppliedFromDate/AppliedToDate, ClearDatesOnClick | 1 module | New (weak, one module) |
| ACT | Pure client validation action `Validate<Thing>` returning `IsValid` | CalculatorExport → ValidateDateRange | 1 | New (weak) |
| OTHER | none further | | | none new |

---

## Review 3 (SBX-002 theme swap), 2026-12-14 (os-reviewer)
**Scope:** staged `CalculatorExport.staged.oml` vs source v24 (`CalculatorExport.oml`), spec v1.3 / design v0.5: stop using the sandbox theme `SandboxPaulo`, take `LayoutTopMenu` and `Menu` from `GenesysGlobalWeb_TH`, default theme `OutSystemsUI` (as DataExportTool). Read only, with `oml export/describe/inspect/review/check/validate`.
**Verdict:** APPROVED WITH COMMENTS (0 BLOCKER, 0 MAJOR).

### Verification
| # | Check | Result |
|---|---|---|
| 1 | Screen diff v24 vs staged (full `oml export` JSON walk) | Exactly 2 differences: `widgets[0].sourceBlock` `SandboxPaulo.LayoutTopMenu` -> `GenesysGlobalWeb_TH.LayoutTopMenu` and its Header placeholder `Menu` likewise. Style sheet, locals, roles, widgets, actions identical. |
| 2 | Placeholders | Same four arguments with the same content before and after (Header: Menu; Title: "Calculator Export"; Actions: Export button; MainContent: 6 widgets); the new layout has Header, Breadcrumbs, Title, Actions, MainContent, Footer, so every argument binds. |
| 3 | Role access | `roles Registered`, unchanged. |
| 4 | Unchanged logic | `GetCalculatorData` (SQL1, inputs, IsEmpty logic): export JSON identical; `describe` of `GetCalculatorData`, `ValidateDateRange`, `OnException`, `AppCommon`, `MainFlow`, `CalculatorDataStructure` and the screen text (data action, `GetCalculatorUsageList` SQL) byte-identical. |
| 5 | Residual SandboxPaulo use | `grep` of the staged file: 0 hits; no module image (Images empty); `AppCommon` uses only `GenesysGlobalWeb_TH.InvalidPermissions/Login` (already TH in v24). Nothing but the two layout blocks came from SandboxPaulo. |
| 6 | Style sheet / classes | Screen style sheet is self-contained: it defines `flex-wrap`, `align-items-flex-start`, `gap-base`, `filter-switch`, `period-field`, `period-message`, `period-clear`. Every other class on the screen is an OutSystemsUI one (`btn`, `form-control`, `switch`, `table`, `display-flex`, `flex-direction-column`, `align-items-center`, `margin-*`, `font-size-s`, `text-neutral-7`, `table-empty`, `list-updating`, `icon`); the OutSystemsUI theme is kept as default theme and reference. |
| 7 | Inline styling | None: no CustomStyle/inline style on any widget (class names only). |
| 8 | Dependencies after cleanup | OutSystemsUI keeps `OutSystemsUI` (theme) and `Pagination` (the only block the screen uses); (System) keeps its 9 entities; Users keeps `User_GetUnifiedLoginUrl` (used by `OnException`). The removed elements (OutSystemsCharts, unused OutSystemsUI blocks/actions, `(System)` list/login/logout actions, `Users.User_*`) are not used by any action or widget (describe shows none; validate 0 errors). Review/check: 0 findings added or resolved, `check` has the same single low finding as v24 (module without description). |
| 9 | Architecture | End-User module referencing a Foundation theme (`_TH`): allowed, no upward or side reference; removes a dependency on a sandbox app so Prod deploy no longer needs "Sandbox Paulo". `removeUnusedDependencies` also removing the unused OutSystemsCharts is a plus (baseline "reference only what you use"). |
| 10 | Security | No change to roles, SQL, Expand Inline, data exposure or exceptions. |

### Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Maintainability | `AppCommon` description; `team-conventions.md` TC-SEC-01 text | The description still says the flow is named AppCommon "because the SandboxPaulo theme already has a Common flow". After this change it is stale (the module no longer references SandboxPaulo). The name itself can stay. | Follow-up (next apply, or do it together with the next slice): reword to "Global exception handling ... same method as UseCaseValueProposition." The Delivery Lead updates the TC-SEC-01 example text. Not blocking. |
| 2 | INFO | Merge | GenesysGlobalWeb_TH reference | Images appear as `Logo2` / `User2` (DataExportTool has `Logo` / `User`): these are local aliases created while SandboxPaulo's `Logo`/`User` still existed. The module uses no image directly; validate 0 errors. | In the Compare-and-Merge and TrueChange, confirm no "missing element" appears; no action expected. |
| 3 | INFO | UI / QA | Layout look | The Genesys layout differs from the sandbox one (header, `content-top` row, `ThemeGrid_Container` width), and the period-row alignment (`period-clear` padding 28px, 220px fields) was tuned on the sandbox layout. Not verifiable from the model. | After publish, QA repeats items 2 to 4 of the Review 2 checklist (1280 and 375 px: alignment, message shift, no `form` ancestor, no `style=`), plus the menu/title/user info of the new header and the Registered redirect to Login. |
| 4 | INFO | Deploy | Prod readiness | `GenesysGlobalWeb_TH` (and its own producers) must exist in Prod; DataExportTool already depends on it, so it should be, but this was not verified here. | Check at deploy time (LifeTime), Paulo's step. |
| 5 | INFO | KB | `knowledge-base/02-apps/sandbox-paulo.md` | The KB entry lists CalculatorExport under Sandbox Paulo with the SandboxPaulo theme; it must record the app move to Backend Tools / `GenesysGlobalWeb_TH` and the removed references, after publish. | `os-developer` updates the KB file and `06-implementation.md` in the same feature. |
| 6 | INFO | Maintainability | Module | Pre-existing: module has no description (low TrueChange/check finding, same as v24). | Optional. |

### Positive notes
- Minimal, exact change: 2 widget sources + default theme + reference cleanup; the logic, SQL and filter UI are untouched (verified byte-identical).
- The three utility classes were already defined in the screen style sheet, so nothing depended on the sandbox theme.
- Cleanup of the unused OutSystemsCharts reference and of unused element references is a net improvement; the side effect touches references only.

### Questions for the author
- None blocking. Confirm that finding 1 may wait for the next slice (record who and when if accepted).

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | End-User Reactive web tools use `LayoutTopMenu` + `Menu` from `GenesysGlobalWeb_TH` and OutSystemsUI as default theme | DataExportTool → EntityExport; CalculatorExport (after SBX-002) | 2 modules | New (weak); matches TC-SEC-01 use of GenesysGlobalWeb_TH |

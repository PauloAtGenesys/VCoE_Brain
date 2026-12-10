# AHA-TBD — Fix the Excel import of survey takers — Implementation Log (Slice 1)

Status: Slice 1 STAGED in files (revision 2, after 07-review.md CHANGES REQUESTED and the developer's decisions of 2026-12-10), validated with oml, **not installed**. Slice 2 (template, task 2.1) is published as UI v533, see revision 12.
Author: os-developer, 2026-12-10. Scope given by the developer on 2026-12-10: tasks 1.1 to 1.7, modules `CVP_ValueDiscovery_CS` and `CVP_ValueDiscovery`, nothing else.
Source of truth: `01-spec.md` v0.5 (approved), `02-design.md` v0.2 (approved), ADR-01 and ADR-02.
Route: only `oml apply` to staged files. No `oml install|publish|references|studio ...`, no Service Studio UI or MCP. Service Studio was not running.

## Baselines and outputs (all in `C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/ibd/`)
| File | What | sha256 |
|---|---|---|
| `CS_pub.oml` | CVP_ValueDiscovery_CS **v195**, published Dev, pulled 2026-12-09 (baseline) | `92143601cab2be9196caf5320a21d679be5e303da8fccd67dcacda7c5a422423` |
| `CVP_ValueDiscovery.oml` | CVP_ValueDiscovery **v528**, published Dev, pulled 2026-12-09 (baseline) | `6ff7a92f6f4c4a41e48b46aa7b030ffe4c290e83aa1baf0ee6bd41dee741af92` |
| `slice1/CVP_ValueDiscovery_CS.staged1.oml` | CS result (apply of `cs-1.spec.json` on the CS baseline). **To install** | `7656556c4f1dcb9fe6f3d733c5dd7eaa2fd320dc78931b164ee8737d2a1b7f87` |
| `slice1/CVP_ValueDiscovery.staged1.oml` | UI intermediate (`ui-1.spec.json` on the UI baseline). Not for install | `32db68a5acbeb140fb2eed22a2c15efef5c970ce71e893e6ddde7241f8c40405` |
| `slice1/CVP_ValueDiscovery.staged2.oml` | UI result (`ui-2.spec.json` on `staged1`). **To install** | `63aa923a4257bd1fd4687d01b4d4b209b974de434d9bb248f42fcccb50910592` |
| `slice1/cs-1.spec.json` | CS spec | `bd69363b3a1f1d33836c5a826ca24320d6823f5203058bf6b4f53e52da165a7f` |
| `slice1/ui-1.spec.json` | UI spec 1: structures, static entity, site property, `ImportSurveyTakerRow`, `ImportSurveyTakersList` | `253802bf39da3d54f5421f85220319ee134e8155ad7b147810b90070ebdf10cd` |
| `slice1/ui-2.spec.json` | UI spec 2: `SurveyTakersList`, `SurveyTakerForm` | `db07276c03656aac89acf0693d45c5571738381616bbe6ee717565b07a26a593` |
| `slice1/ui-3-handlers.spec.json` | **Draft, not checked, not applied**: the 4 exception handlers (see Manual steps) | `836d4e505440861ca6e6c0776b13abf2a65df58185de4f5d3a7e578d41a978ea` |
| `slice1/review-cs.md`, `slice1/review-ui.md` | `oml review` markdown (CS baseline vs `staged1`; UI baseline vs `staged2`) | `07606318...`, `f94bd83e...` |

Reference path: `ui-1.spec.json` imports `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail` from the **staged CS file** (`references.producer` = `slice1/CVP_ValueDiscovery_CS.staged1.oml`). The staged UI therefore compiles only against a CS that already has those two actions (publish the CS first).

## Done
| Task | Element | Module | Type | Change |
|---|---|---|---|---|
| 1.1 | `SurveyTaker_NormalizeEmail` | CVP_ValueDiscovery_CS | Server action, public, folder `SurveyTakerAPIs` | `ToLower(Trim(Email))`; description on action and parameters |
| 1.1 | `SurveyTaker_Validate` | CVP_ValueDiscovery_CS | Server action, public, folder `SurveyTakerAPIs` | BR3 rules, no query, messages exactly as design 4.1 joined with "; "; description on action and parameters |
| 1.1 | `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` | CVP_ValueDiscovery_CS | User exceptions | Created (oml 2.6.0 cannot set a description on a user exception, see Deviations) |
| 1.2 | `SurveyTakerSetup` | CVP_ValueDiscovery_CS | Server action (signature unchanged) | New first steps: trim Name/Email/Title, `SurveyTaker_Validate`, raise `SurveyTakerInvalid(ErrorMessage)`; then the existing ExerciseType and study checks; new duplicate check before the existing creation logic: aggregate `GetSurveyTakersByValueDiscoveryIdAndEmail` (study, `Id <> CurrentSurveyTakerId`, `ToLower(Trim(Email)) = EmailKey`, max 1, active and inactive), found -> `SurveyTakerEmailAlreadyExists("Email is already in this study.")`. Description added; two locals `CurrentSurveyTakerId`, `EmailKey` |
| 1.3 | `SurveyTakerImportRow` | CVP_ValueDiscovery | Structure | `Name`, `Email`, `Title`, Text, length 2000, descriptions |
| 1.3 | `SurveyTakerImportItem` | CVP_ValueDiscovery | Structure | `DataRowNumber`, `Email`, `Name`, `Outcome` (`SurveyTakerImportOutcome Identifier`), `Reason` |
| 1.3 | `SurveyTakerImportSummary` | CVP_ValueDiscovery | Structure | `CreatedCount`, `SkippedCount`, `RejectedCount`, `HasFileError`, `FileErrorMessage` |
| 1.3 | `SurveyTakerImportOutcome` | CVP_ValueDiscovery | Static entity | `Created` (1), `Skipped` (2), `Rejected` (3); Id, Label, Order, Is_Active created by oml |
| 1.3 | `SurveyTakerImportMaxRows` | CVP_ValueDiscovery | Site property | Integer, default `200`, description |
| 1.4 | `ImportSurveyTakerRow` | CVP_ValueDiscovery | Server action, private | `SurveyTakerSetup`, `CommitTransaction`, Outcome Created. `AllExceptions` handler: abort transaction yes, log error no, `LogMessage` with a fixed text (no value, no exception message), Outcome Rejected, Reason `Unexpected error. The row was not created.` The two specific handlers: **manual** (Manual steps 1) |
| 1.5 | `ImportSurveyTakersList` | CVP_ValueDiscovery | Server action, private | New outputs `Summary`, `Items`; flow as design 4.2 steps 1 to 9 (see traceability). Same name and inputs. Description added. Old nodes kept and reused (see "How the existing flow was rebuilt") |
| 1.6 | `SurveyTakersList` | CVP_ValueDiscovery | Block | Locals `ImportSummary`, `ImportItems`, `IsImporting`, `IsImportDone`; actions `ImportSurveyTakers` (guard, `IsImporting`, result, `StartIndex = 0`, refresh, `AllExceptions` handler), `ClearImportResult` (new), `OnPaginationNavigate` (new), `ToggleImportPopup` (calls `ClearImportResult`); popup: Import and Close buttons rebuilt (`enabled` per design 5), `Upload1.onChange = ClearImportResult`, persistent result area (`role="status"`), result table, `Pagination` block under the table (50 per page, total `GetSurveyTakersByValueDiscoveryId.Count`); CSS classes in the block style sheet |
| 1.7 | `SurveyTakerForm` | CVP_ValueDiscovery | Block | Local `SaveErrorMessage`, message container (`role="alert"`, visible when not empty) at the top of the popup content, reset of the message at the start of `SaveOnClick`, CSS class in the block style sheet. The two exception handlers in `SaveOnClick`: **manual** (Manual steps 2) |

### Traceability (spec/design -> where)
| Spec / design | Built in |
|---|---|
| BR3 row rules, design 4.1 messages | `SurveyTaker_Validate` (Email required, max 250, format; Name required, max 256; Title max 50; joined with "; ") |
| BR4 key and rule | `SurveyTaker_NormalizeEmail`; `SurveyTakerSetup` aggregate; `ImportSurveyTakersList` `ExistingEmails` / `FileEmails` (design 4.2 steps 7, 8) |
| BR6, design 4.2 steps 1-3 | Nodes `File Received?` ... `Template Has Questions?` before `ExcelToRecordList1` (three aggregates, max 1 each) |
| BR2 single file message, design 4.2 steps 4, 6 | `OnImportException` handler (file not read, flag `IsFileRead` False) and node `File Error Headers` (no Email value in any row) |
| Design 4.2 step 5 | `File Has Rows?` (header-only) |
| Design 4.2 step 6 | Loop `NormalizeRows` (trim, drop rows empty after trimming, `HasEmail`), `Any Data Row?`, `Within Row Limit?` (`Site.SurveyTakerImportMaxRows`), `Any Email?` |
| Design 4.2 steps 7-8 | Aggregate `GetSurveyTakersByValueDiscoveryId` (max 10000) before the loops; loop `CollectExistingEmails`; loop `ProcessRows`: validate, existing, duplicate in file, then `ImportSurveyTakerRow`; `Item.DataRowNumber = KeptRows.CurrentRowNumber + 1` (OutSystems row numbers start at 0, the first data row is 1; to be proved by TC-15) |
| R5, BR5, design 5 | `SurveyTakersList` popup (items in this log, row "1.6") |
| R7 unexpected error per row, ADR-02 | `ImportSurveyTakerRow` + `CommitTransaction` + `AllExceptions` handler (abort yes) |
| Spec section 8 no query in a loop | No aggregate and no query in any loop of the UI action; the only calls in loops are `SurveyTaker_NormalizeEmail` (no query), `SurveyTaker_Validate` (no query), `ListAppend`, and `ImportSurveyTakerRow` (the existing per-row `SurveyTakerSetup` work, design section 8) |
| No PII in logs | Two `LogMessage` calls with fixed texts; handlers have Log Error = No |
| Messages | Copied literally from spec BR2/R6/R7 and design 4.2 |

### How the existing flow was rebuilt (oml could not delete branching nodes)
`oml apply` refuses to delete flow nodes with more than one outgoing connector (the old `For Each`), so the old action was transformed in place, keeping the `For Each` and the two nodes that were already there:
- the old `For Each` over the Excel list became `ProcessRows` (its list is now `KeptRows`);
- the old call node `SurveyTakerSetup` was repointed to `ImportSurveyTakerRow` (arguments reset, renamed `ImportSurveyTakerRow`) and is the call in the per-row path;
- the old Excel node keeps its name `ExcelToRecordList1`; its record type is now `SurveyTakerImportRow`;
- everything else was inserted around them. The final model has no leftover node.

## Revision 2 (2026-12-10, after `07-review.md`)
Developer decisions, in conversation, 2026-12-10 (Paulo Resende):
- **F-11:** the developer CONFIRMS the two `PublicServerAction` warnings (`SurveyTaker_NormalizeEmail`, `SurveyTaker_Validate`); public actions are required by the design. `cs-1.spec.json` was re-applied on CS v195 with `--user-approved` on that recorded approval. The report still lists the two warnings (they are informational); `validate` 0 errors, 0 warnings; `check --diff` 0 introduced; `review` 4 added, 1 changed, 2 risks (the two public actions), 0 findings. This replaces the "Open: the developer's yes" line in TrueChange status.
- **F-03 accepted:** a concurrent duplicate may show `Unexpected error`.
- **F-07 accepted:** containers with CSS classes instead of `FeedbackMessage`; the developer checks the look in Dev.
- **F-08 accepted:** own e-mail check, no further tightening.
- **F-04 fixed:** the rebuilt popup buttons now keep the original icon properties (`iconSize = FontSize`, `marginLeft = Adaptive`) and `marginLeft = Adaptive` on both buttons (`ui-2.spec.json`; verified with `oml export`: `FontSize`, `Adaptive`). UI re-applied from v528 in the same order (`ui-1`, `ui-2`): 0 new errors, 0 new warnings, 25 warnings = baseline, `check --diff` 0 introduced, `review` 6 added / 5 changed / 0 risks / 0 findings; the differences vs baseline are the touch list only.
- **F-01, F-02, F-05, F-06 stay as developer Studio steps** (no workaround, no generic UserException handler).
- **F-10 correction:** `oml export` does print Abort Transaction / Log Error; the statement "not readable by oml" in TrueChange status and Manual step 6 is superseded by the reviewer's check (both handlers `abortTransaction: true, logError: false`).
- Published versions re-checked with `oml studio versions <Module> --refresh`: CVP_ValueDiscovery still **v528**, CVP_ValueDiscovery_CS still **v195**.
- Superseded first-revision files are kept in `slice1/v1/`. File names are unchanged: install `slice1/CVP_ValueDiscovery_CS.staged1.oml` and `slice1/CVP_ValueDiscovery.staged2.oml` (hashes in the table above are the new ones).

## Revision 3 (2026-12-10, design change DC-1)
Built on `CVP_ValueDiscovery.staged2.oml` (sha256 `63aa923a...0592`; base UI v528 re-verified unchanged with `oml studio versions CVP_ValueDiscovery --refresh`). Core v196 is published and equals the reviewed staged file. **UI file to install now: `slice1/CVP_ValueDiscovery.staged3.oml`** (sha256 `4ede6e8b8f7e463613db65d1684647a17821062577cf1e47c0fe47dfed3ccab6`); spec `slice1/ui-3.spec.json` (sha256 `20cee6af33e0631c6a4fdc3e1e34da07a7ceb35035b42e0b6f48b1e547b39e9f`), report `ui-3.report.json`, review `review-ui3.md`. `staged2` is kept, not overwritten. The earlier draft `ui-3-handlers.spec.json` is obsolete (it named the two CS exceptions).
- **F-01 / DC-1:** `SurveyTakerForm.SaveOnClick` has one handler `OnSaveUserException`, exception type `UserException` (oml accepts the key `UserException`), Abort Transaction = No, Log Error = No, flow `SaveErrorMessage = OnSaveUserException.ExceptionMessage` -> End, so `Done` is not reached and the popup stays open with the message in `SaveErrorContainer`. Proved with `oml export SurveyTakerForm` (handler `exception: UserException`, `abortTransaction: false`, `logError: false`, next `Show Save Error` -> End).
- **F-06:** static entity `SurveyTakerImportOutcome`: `UseTranslations = true` (spec edit `set` with `useTranslations`; confirmed in the model API code) and `Label` Text length 50 (spec edit `set` with `length`; `oml inspect` shows `length: 50`). Both done with oml; nothing missing.
- `ImportSurveyTakerRow` unchanged. Manual steps 1 (handlers in `ImportSurveyTakerRow`) and 2 (form handlers) are superseded: no Studio step remains for exceptions (F-02 and F-05 closed by DC-1). Deviation 2 stays as the reason for the single `UserException` handler.
- Apply: `saved: true`, 0 new errors, 0 new warnings. `validate` 0 errors, 25 warnings = baseline. `check --diff` (v528 vs staged3) 0 introduced. `review` 6 added, 5 changed, 0 risks, 0 findings; only the touch list plus these two changes.
- Install list now: CS already published (v196); UI `CVP_ValueDiscovery.staged3.oml`.

## Deviations from design
The design is not changed by me. Items 1 to 3 need a decision (design update or acceptance) before the review can approve; items 4 to 9 are build details to be acknowledged.
1. **`EmailAddressValid` does not exist** in the expression set of this oml/Service Studio build (`Unknown function`; also tried `ValidEmail`, `IsEmailValid`, `TextToEmail`). Design 4.1 says "valid (`EmailAddressValid`)". Built instead a format check in `SurveyTaker_Validate` with `Index`, `Replace`, `Length`: exactly one `@`, text before it, no space, no `..`, a dot after the `@` that is not the first and not the last character. So `not-an-email`, `a@b`, `x@@example.invalid`, `4242` give `Email is not valid.`; `a@b.com`, `alex.example@example.invalid` pass. Stricter and looser than the platform function in unknown corners (e.g. quotes, IDN). Test plan TC-12 already says to record the actual. **Needs: design 4.1 update (or the developer's acceptance).**
2. **User exceptions cannot be imported by oml 2.6.0** (`references`: `element 'SurveyTakerInvalid' is not public`; same for existing CS exceptions). Result: the handlers for `SurveyTakerEmailAlreadyExists` / `SurveyTakerInvalid` in `ImportSurveyTakerRow` (design 4.2) and `SurveyTakerForm.SaveOnClick` (design 4.1, task 1.7) are **not built**. See Manual steps. Effect until they exist: on the form a duplicate or invalid e-mail shows the global red toast (as before the change), and in the import a race on the same e-mail would be reported as `Unexpected error` instead of `Already in this study`. The normal duplicate and invalid paths of the import are unaffected (they are decided before the call, design step 8). This is a gap in oml, to be added to `docs/oml-command-matrix.md` (proposed text below).
3. **`FeedbackMessage` is not available in the Reactive OutSystems UI reference** of this module (the producer lists `Alert`, `Notification`, not `FeedbackMessage`). Design 5 says `FeedbackMessage`. Built the same intent with containers and block CSS classes: `survey-taker-import-message` (+ `-success`, `-warning`, `-error`) in `SurveyTakersList`, `survey-taker-form-message` in `SurveyTakerForm`; `role="status"` on the always-present result container, `role="alert"` on the form message; the outcome is always text. The colour tokens (`--color-neutral-1`, `--color-neutral-6`, `--color-success`, `--color-warning`, `--color-error`, `--border-radius-soft`, `--space-s`, `--space-m`) are OutSystems UI names; the theme file could not be read here, so **verify the look in Dev**. Needs the developer's acceptance (or a decision to use the `Alert` block).
4. Extra local `IsFileRead` in `ImportSurveyTakersList`: an exception handler in OutSystems covers the whole action, so the design's "All Exceptions on the Excel node" would also show "The file could not be read" for a later database error. The handler shows the BR2 message only while `IsFileRead` is False, and the "The import was interrupted ..." text (design 5) after that. Logged with a fixed text only.
5. Order of the e-mail messages inside `SurveyTaker_Validate`: empty, then longer than 250, then format (design lists required, not valid, longer). Only one e-mail message is ever returned, so a 251-character address gets `Email is longer than 250 characters.` as test TC-12 expects.
6. Result column "Result": `If(Outcome = Skipped, "Skipped", "Rejected")` instead of reading the static entity label (a record list cannot be indexed by id in an expression without an extra aggregate). The two texts duplicate the labels of `SurveyTakerImportOutcome`.
7. The two user exceptions have **no description** (oml 2.6.0: `IUserException` only takes `Name`). The developer can add them in Studio (Manual steps 3).
8. `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail`: the limits 250 / 256 / 50 are literals that mirror the attribute lengths (stated in the action description); there is no constant mechanism in O11.
9. `Use Translations` of the static entity (TC-ENT-03) was not set (not exposed by the spec key).
10. The old rows of the import popup keep their inline styles (`Text inlineStyle`, container `margin-top`) where I did not touch the widget. The two buttons I rebuilt now use CSS classes (rule 2026-12-09).

## TrueChange status
| Step | Result |
|---|---|
| CS `oml apply` | `saved: true`, `newErrors: 0`, `reopenNewErrors: 0`, `newWarnings: 2` = `PublicServerAction` for `SurveyTaker_NormalizeEmail` and `SurveyTaker_Validate` (oml rule 7: "ask the user"). They are public **by design** (design 4.1, task 1.1); I did not pass `--user-approved` because the yes must come from the developer. **Open: the developer's yes for the two public actions** (the main session, if the developer confirms, re-applies `cs-1.spec.json` with `--user-approved` or accepts the warning) |
| CS `oml validate` | 0 errors, 0 warnings |
| CS `oml check --diff` | 0 introduced, 0 fixed |
| CS `oml review` | 4 added, 1 changed, 2 risks (the two public actions), 0 new findings |
| UI apply 1 | `saved: true`, 0 new errors, 0 new warnings. oml notes: `(System).CommitTransaction` and `(System).LogMessage` were added to the (System) reference "from Service Studio's tutorial module"; Studio refreshes them on the next Manage Dependencies |
| UI apply 2 | `saved: true`, 0 new errors, 0 new warnings |
| UI `oml validate` (staged2) | 0 errors, 25 warnings = the same 25 as the baseline v528 (none new) |
| UI `oml check --diff` (baseline vs staged2) | 0 introduced, 0 fixed. (A first attempt of apply 1 introduced the rule `long-flow` on `ImportSurveyTakersList`, 53 nodes without comment; fixed with four comment nodes and re-applied) |
| UI `oml review` (baseline vs staged2) | 6 added, 5 changed, 0 risks, 0 new findings |
| Not readable by oml | The flags Abort Transaction = Yes and Log Error = No of the handlers `OnRowException` and `OnImportException`: set in the spec and accepted, but `describe`, `tree` and `ModelAPICode` do not print them. Check in Studio (item 6 of Manual steps) |

## Manual steps remaining
1. **Handlers in `ImportSurveyTakerRow`** (after the CS is published): Manage Dependencies of `CVP_ValueDiscovery` -> producer `CVP_ValueDiscovery_CS` -> tick the exceptions `SurveyTakerEmailAlreadyExists` and `SurveyTakerInvalid` -> Apply. In `ImportSurveyTakerRow` add two Exception Handlers, each with **Abort Transaction = Yes** and **Log Error = No**:
   - `SurveyTakerEmailAlreadyExists`: Assign `Outcome = Entities.SurveyTakerImportOutcome.Skipped`, `Reason = "Already in this study"` -> End;
   - `SurveyTakerInvalid`: Assign `Outcome = Entities.SurveyTakerImportOutcome.Rejected`, `Reason = <Handler>.ExceptionMessage` -> End (the message is the validation text raised by the CS, not a database message).
   Alternative: once the UI file with those references is pulled again, `slice1/ui-3-handlers.spec.json` (draft, unchecked) applies items 1 and 2 with oml.
2. **Handlers in `SurveyTakerForm.SaveOnClick`**: two Exception Handlers, `SurveyTakerEmailAlreadyExists` and `SurveyTakerInvalid`, each: Assign `SaveErrorMessage = <Handler>.ExceptionMessage` -> End (no `Done` trigger, so the popup stays open and the container `SaveErrorContainer` shows the message). Same four handlers are in `ui-3-handlers.spec.json`.
3. Optional: add a description to the two user exceptions in the CS.
4. Optional: in the CS, Service Studio shows the author of the new elements as "Unknown" (`oml config set author` not set; I did not set it).
5. Look in Dev: the colours and spacing of the result messages (tokens unverified), the popup at phone width, the result table inside the popup.
6. In Studio, confirm on `OnRowException` and `OnImportException` (AllExceptions): Abort Transaction = Yes, Log Error = No.
7. Verify `CurrentRowNumber` base in the first run (TC-15: first data row must read 1).

### Proposed addition to `docs/oml-command-matrix.md` ("Gaps in oml", needs Paulo's approval; I did not edit it)
5. Import a user exception of a producer module with `references` (oml 2.6.0: `element '<Name>' is not public`, because Service Studio does not expose a shareable contract for user exceptions). A consumer therefore cannot add an exception handler for a producer exception with oml until the exception is already in its references (Manage Dependencies in Studio, or `oml references` plus a re-pull).

## Deployment notes
- Publish order (design 10): 1) `CVP_ValueDiscovery_CS`; 2) `CVP_ValueDiscovery` right after. The staged UI references `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail`, which exist only after the CS is published.
- Site property `SurveyTakerImportMaxRows` = 200 (same in all environments). No role, no data migration, no timer.
- Rollback: republish CS v195 and UI v528.
- Before any `oml install` (main session): `oml studio versions CVP_ValueDiscovery_CS` and `oml studio versions CVP_ValueDiscovery` must still be v195 and v528 (my baselines); `oml studio changes --since 2026-12-09 --app <App>` must show no newer publication of these modules; if newer, pull again and re-apply the same specs (`cs-1`, `ui-1`, `ui-2`, in that order; `ui-1` imports from the staged CS file by absolute path).
- `os-reviewer` on `CVP_ValueDiscovery_CS.staged1.oml` and `CVP_ValueDiscovery.staged2.oml` before install; then the developer's yes for each `oml install` (never run by me).
- The developer must merge in Studio, in this order: install CS file -> merge -> publish CS; install UI file -> Compare-and-Merge (check that the references to `CVP_ValueDiscovery_CS` resolve and add the two exceptions, Manual step 1) -> merge -> publish UI.
- Do not run other UAT groups that touch `CVP_ValueDiscovery` in parallel (design R8).

## Notes for QA
- Deploy markers (strings that exist only in the new build): in the CS, the exception names `SurveyTakerInvalid` / `SurveyTakerEmailAlreadyExists` and the message `Email is already in this study.`; in the compiled `scripts/CVP_ValueDiscovery.<Flow>.SurveyTakersList.mvc.js` (flow name to read from the module) the text ` created, ` and the class `survey-taker-import-result`; in the `SurveyTakerForm` script the class `survey-taker-form-message`.
- Test plan `05-test-plan.md` v0.2 matches: result text exactly `N created, N skipped, N rejected`; reasons `Already in this study`, `Duplicate in the file`, `Unexpected error. The row was not created.`; file messages as in spec BR2/R6/R7.
- Known limits until the manual handlers exist (Manual steps 1 and 2): TC-21 and TC-21b (duplicate through the form) will show the global red toast, not a message inside the popup; the "race" duplicate in an import shows `Unexpected error`. Run TC-21 only after step 2.
- TC-35 (forced database error) still needs the temporary build with the Title limit raised (test plan 4.4); `SurveyTaker_Validate` stops a 51-character title before the save.
- TC-12: record what `a@b.c`, a 250-character address and unusual characters do with my format check (Deviation 1).
- TC-15 verifies `CurrentRowNumber + 1`.
- `GetSurveyTakersTemplate` (slice 2) is unchanged: the template still has the old content.

## KB edits to make AFTER the reviewer approves (not done now)
| File | Exact edit |
|---|---|
| `knowledge-base/02-apps/cvp-app-value-discovery.md` §5.4 | In the Import bullet replace "loops over the rows and calls `SurveyTakerSetup` per row" with: checks the study and its default template (with questions) first, reads the Excel into `SurveyTakerImportRow` (Text only, headers `Name`, `Email`, `Title`, case-sensitive), trims and drops empty rows (max `Site.SurveyTakerImportMaxRows` = 200), validates (`SurveyTaker_Validate`) and de-duplicates by e-mail in memory (study, active and inactive; and inside the file) before any save, saves each valid row with the private `ImportSurveyTakerRow` (`SurveyTakerSetup` + `CommitTransaction`, per-row handler), returns `Summary` + `Items`. Popup shows a persistent result (`role="status"`), Import disabled while running and after an import until another file is chosen. Add "list paginated, 50 per page (`Pagination`, `OnPaginationNavigate`)". Add to the Add/Edit bullet: duplicate or invalid e-mail on save is refused by the CS (message in the popup once the handlers exist). Keep "Download template" as is until slice 2. In §"deviations" (line with N+1 per-row `SurveyTakerSetup`) keep, and note the cap of 200 rows. Add to the structures/site property inventory: structures `SurveyTakerImportRow`, `SurveyTakerImportItem`, `SurveyTakerImportSummary`, static entity `SurveyTakerImportOutcome`, site property `SurveyTakerImportMaxRows` 200. Mark every edit with the date and the Dev version after the publish |
| `knowledge-base/02-apps/cvp-core-value-discovery.md` | Table row of `CVP_ValueDiscovery_CS`: actions 53 -> 55 (Public 50 -> 52), exceptions 9 -> 11. Business rule 2 (`SurveyTakerSetup`): add "first trims and validates (`SurveyTaker_Validate`, raises `SurveyTakerInvalid`), refuses an e-mail already used in the study, active or inactive (`SurveyTakerEmailAlreadyExists`)". Close the deviation note about `SurveyTakerSetup` having no validation (if present) |
| `knowledge-base/01-data-model/CVP_ValueDiscovery_CS.md` | Logic section: add `SurveyTaker_NormalizeEmail(Email) -> NormalizedEmail` and `SurveyTaker_Validate(SurveyTaker) -> IsValid, ErrorMessage` (public, folder `SurveyTakerAPIs`); update the `SurveyTakerSetup` bullet with the new first steps and duplicate check; Exceptions line: add `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` (no description) |
| `knowledge-base/05-open-questions.md` | Add: "oml 2.6.0 cannot import a producer user exception (gap, matrix proposal in 06-implementation.md of AHA-TBD-ibd-import-survey-takers)"; add: "Platform `EmailAddressValid` not available in the oml expression set; own format check in `SurveyTaker_Validate`". No existing question is answered |
| `docs/oml-command-matrix.md` | Gap 5 text above (needs Paulo's approval, outside this feature's touch list) |

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new. The new `_CS` actions `SurveyTaker_Validate` / `SurveyTaker_NormalizeEmail` follow `<Entity>_<Verb>` in folder `SurveyTakerAPIs` (TC-ACT-01, TC-OTHER-01); the new exceptions follow TC-OTHER-02 (no `Exception` suffix) |

## Decision DC-1 (2026-12-10): one User Exception handler in the form
Core v196 was published by the developer (identical to the reviewed staged file, `oml review` = 0 changes) before Review 3a. The exceptions do not show in Manage Dependencies, so the form handles the generic **User Exception** instead of the two specific ones (see `02-design.md`, DC-1). F-02 and F-05 are closed as not applicable. Still manual in Studio on the UI: refresh references, the handler in `SurveyTakerForm.SaveOnClick`, F-06 (Use Translations on `SurveyTakerImportOutcome`). The UI staged file `CVP_ValueDiscovery.staged2.oml` (sha256 63aa923a...0592) was installed to `projects/ibd/evidence/private/working/CVP_ValueDiscovery.oml` (backup `.20261210-140733.bak`) and opened for the developer. Not done: opening `CVPCoreAuthentication_BL` to read the Studio warning "Potential Incompatible Consumer" (`oml studio open` failed with "The node already has a parent"; the developer may open it from the environment).

## Revision 4 (2026-12-10, diagnostic fix for DEF-01, hotfix h1)
Why: QA found DEF-01 (every .xlsx answered with the file-error message). Service Center (Dev) showed `OnImportException` fires on every import but logs nothing about the cause: the handler had Log Error = No and a fixed `LogMessage` text. Approved by the developer in conversation, 2026-12-10, as a diagnostic improvement only. Spec stays v0.5; no behaviour change for the user.
What (module `CVP_ValueDiscovery`, server action `ImportSurveyTakersList`, 1 changed element, nothing else):
- Handler `OnImportException` (AllExceptions): Log Error No -> **Yes** (Errors log gets the exception with stack). Abort Transaction stays Yes.
- Node `LogImportFailure` (`LogMessage`): `Message` = `"ImportSurveyTakersList: the import stopped on an unexpected error: " + OnImportException.ExceptionMessage`.
- Unchanged: user-facing messages, `IsFileRead` logic, `ImportSurveyTakerRow`, every other element.
- `GetExceptionMessage()` does not exist in this oml/OutSystems 11 expression set (`oml spec "Known model behaviour (Reactive)"`); the exception text is read as `<HandlerName>.ExceptionMessage`, here `OnImportException.ExceptionMessage`.
- Privacy note for the reviewer: the exception text can carry data from a database or parser error; it goes to the Dev/Service Center log only. Reconsider before Prod (os-standards 6: no sensitive data in logs).
Base: CVP_ValueDiscovery **v529** published (re-verified with `oml studio versions --refresh`; v529 contains staged3 as merged by the developer). Files in `C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/slice1/h1/`:
| File | sha256 |
|---|---|
| `CVP_ValueDiscovery.v529.oml` (baseline) | `b217ca5d79626b963456e1620ccff7a3b1cf1b838728cb6370ecc93d90bb2d8f` |
| `h1.spec.json` | `4ca6b2757851b13d54983b30d1ffe365881841f431aa008e86ce967339de1b11` |
| `CVP_ValueDiscovery.h1.oml` (**staged, to install after os-reviewer APPROVED**) | `88d8bb69eb30566b04b2b2a80d9c77db73bff218ad180fbfbc722e47e491b71e` |
| `review-h1.md`, `h1.report.json` | oml review / apply report |
Results: `oml spec check` ok; `apply` saved true, 0 new errors, 0 new warnings; `validate` 0 errors, 25 warnings (= baseline); `check --diff` 0 introduced, 0 fixed; `review` 0 added, 0 removed, 1 changed (`ImportSurveyTakersList`: step LogImportFailure Message; step OnImportException log error no -> yes), 0 risks, 0 findings. Verified with `oml export`: `logError: true`, `abortTransaction: true`, the new Message.
Not installed. Next: os-reviewer, then the developer's yes for `oml install`, merge and publish by the developer; then read the new Errors log entry in Service Center to find the DEF-01 cause.

## Revision 5 (2026-12-10, task 1.8, DEF-01 fix, design v0.3 / ADR-03, hotfix h2)
Why: DEF-01 (every .xlsx answered with the file-error message; Service Center Dev 15:51:40, UI v530: `None of the column headers match with the record attributes.` with the structure `SurveyTakerImportRow` as the node's record definition). Developer chose option A (read into the entity, then copy); design v0.3 approved 2026-12-10. Spec stays v0.5.
Base: CVP_ValueDiscovery **v530** published (re-verified with `oml studio versions --refresh`, pulled to `slice1/h2/`). Studio tabs (CS, UI) are open and saved; not touched.
What (module `CVP_ValueDiscovery`, action `ImportSurveyTakersList`, only):
- Node `ExcelToRecordList1` RECREATED, not repointed: a new `excelToRecordList` node (record type the entity `SurveyTaker`, same `File` input, no sheet name, as in v525) inserted after `Template Has Questions?`; the readers (`File Has Rows?`, `NormalizeRows`, `Trim Row`) moved to it; the old node deleted; the new one renamed `ExcelToRecordList1`. Two applies (`h2a`, then `h2b` = the rename) because a rename inside one apply does not update expressions written in the same pass.
- `Trim Row`: copies `Trim(Name)`, `Trim(Email)`, `Trim(Title)` of the node's current record into `SurveyTakerImportRow` (`KeptRow`); `HasEmail` from the trimmed e-mail. Everything after is unchanged.
- `OnImportException`: Log Error Yes -> **No** (back to v529). `LogImportFailure`: fixed text, no `ExceptionMessage` (identical to v529). Diagnostic log of DC-1b removed (review R4-1).
Files in `C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/slice1/h2/`:
| File | sha256 |
|---|---|
| `CVP_ValueDiscovery.v530.oml` (baseline) | `f82df05bc821c25e03c6558fcac444d3bce8ab939a42fc9be0f3af2a44f53521` |
| `CVP_ValueDiscovery_CS.v196.oml` (producer for the `SurveyTaker` reference, not changed) | `72fcf2c6644c299e2c9286f070da774abc6ef8a8f618b45a878cb3708da856d7`  |
| `h2a.spec.json` | `b16b5f092085c4f07c73e861bb8d306d23f924240c3cb931bd6a24c7e8dac914` |
| `h2b.spec.json` | `141770ce2d70b0c12fee21c4cb162afa98b86122333fe434e962953719ff4ce8` |
| `CVP_ValueDiscovery.h2.oml` (**staged, to install after os-reviewer APPROVED**) | `fe429b30c89703f162e324dbf56eb08181f20caa5a238cc5d28e74fdd5155bef` |
| `review-h2.md`, `h2a.report.json`, `h2b.report.json` | review and apply reports |
Results: `oml spec check` ok; both applies `saved: true`, 0 new errors, 0 new warnings; `validate` 0 errors, 25 warnings (= baseline); `check --diff` 0 introduced, 0 fixed (54 unchanged); `review` 0 added, 0 removed, 1 changed (`ImportSurveyTakersList`: new node `ExcelToRecordList1` replaces the old one; `LogImportFailure` Message 106 -> 68 characters; `OnImportException` log error yes -> no), 0 risks, 0 findings. Verified with `oml export`: `logError: false`, `abortTransaction: true`, Message without `ExceptionMessage` (equal to v529), no sheet name, `SurveyTakerImportRow` still present and used.
**NOT MET (task 1.8 criterion (c), design R9):** `oml export` shows the node dataType `List of SurveyTaker`, not `List of SurveyTaker Record` as in v525/v528. oml only resolves an existing list type by name and offers `List of SurveyTaker` for an entity; `List of SurveyTaker Record` is refused ("no ListType named ..."), also against the v525 file; `copy` of the v525 node is refused (`DeserializeInto: Condition is false`). The two types are different model shapes: in v525 the loop reads `Current.SurveyTaker.Name`; in the staged node Studio's own check rejects `Current.SurveyTaker` and accepts `Current.Name`, so the staged loop reads `Current.Name`. Whether the staged node reads the file at runtime is therefore UNVERIFIED and may fail like the structure did (R9: same cause is possible). Developer decision needed before install: (a) install and test in Dev (TC-01 and UAT-04 F1); if it still throws, (b) set the node's Record Definition by hand in Studio (Excel node, Record Definition = entity `SurveyTaker`) and change the four `Trim Row` expressions to `.Current.SurveyTaker.<Attribute>`; record the oml gap in `docs/oml-command-matrix.md` (needs Paulo): "ExcelToRecordList node cannot be created with an entity record definition of the Studio shape (`List of <Entity> Record`)".
Not installed, not published, `oml references` not run.

## Revision 6 (2026-12-10, task 1.8, DEF-01 fix, hotfix h3 replaces h2)
Why: h2 could not give the Excel node the Studio record type `List of SurveyTaker Record` (rev 5, criterion (c)). Lead evidence: the v530 node (fails at runtime) and my h2 node have a different `DataType` than v525 (works).
Findings with `oml query` / `oml spec model-types ExcelToRecordListNode`:
- `Target` is NOT a record definition: the model member is `IActionNode Target`, the **next flow node**. v525 Target = `ForEach1`; v530 and h2 Target = `Mark File Read` (same node, so the same key). The hypothesis about Target is wrong; only the `DataType` differs.
- v525 `DataType` = `2UmDmepsh0WSfJ_D1JexCA*p_m5rBgvFbY4Wz3SiDlhIg` (export: `List of SurveyTaker Record`); v530 `...*qHDo48__vn+S5fWk5pdmMg` (`List of SurveyTakerImportRow`); h2 `...*fKEdiksNTYOu79E_2tEH1w` (`List of SurveyTaker`). `set dataType` takes only a ListType name or an element path to an IListType; names such as `List of SurveyTaker Record`, `{ SurveyTaker: SurveyTaker }[]`, and the list type key are refused (route 2/3/4 tried, no way found).
- Route 1 works in part: `copy` of the **whole action** from a renamed v525 file (`ImportSurveyTakersList` renamed to `ReadFileV525` in a scratch copy) is accepted (`copy` of the node alone was refused). The pasted node has the v525 `DataType` key exactly, and `oml export` shows `List of SurveyTaker Record`.
What (module `CVP_ValueDiscovery`, nothing else; baseline v530):
- New private server action `ReadSurveyTakersFile` (inputs `File`, `ValueDiscoveryId`; output `Rows` = `List of SurveyTakerImportRow`; local `Row`): pasted v525 action, then `ParseFile` (the Excel node, renamed from `ExcelToRecordList1` because the name clashes with the old node in the other action), loop `Copy Row` (`ParseFile.Current.SurveyTaker.Name/Email/Title` into `Row`) and `AppendRow` into `Rows`. The v525 `SurveyTakerSetup` call was removed.
- `ImportSurveyTakersList`: node `ReadRows` (calls `ReadSurveyTakersFile`) replaces `ExcelToRecordList1`; `File Has Rows?`, `NormalizeRows`, `Trim Row` read `ReadRows.Rows`; `OnImportException` Log Error No; `LogImportFailure` fixed text (as v529). `Mark File Read`, trimming and everything after: unchanged.
- DESIGN DEVIATION to be approved: the design says the node is in `ImportSurveyTakersList`; it is now in a private helper action (needed because oml cannot move or copy a node alone). Design v0.3 must be updated (new private action in the touch list) and approved before install.
- Known: the new input `ValueDiscoveryId` of the helper is unused (warning +1, 26 vs 25 baseline; `check --diff` shows 0 introduced). Deleting it needs the developer's yes (oml `needsApproval`); I did not use `--user-approved`.
Files in `C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/slice1/h3/`:
| File | sha256 |
|---|---|
| `CVP_ValueDiscovery.v530.oml` (baseline), `CVP_ValueDiscovery_CS.v196.oml`, `VD_525.oml` (source of the copy, renamed to `VD_525r.oml`) | as in rev 5 / lead's file |
| `rn.json`, `cp.json`, `h3a.spec.json`, `h3a2.spec.json`, `h3b.spec.json`, `h3c.spec.json` (applied in this order) | `eaed24fe...bac`, `f551b02c...438`, `1c25e0fa...3c9`, `c1e1159c...b6c`, `e3731a75...2e2`, `b6c77bc1...c51` |
| `CVP_ValueDiscovery.h3.oml` (**staged, after os-reviewer APPROVED and the design update**) | `d9efe689d143a08bab970637e3870efa4cad3fe0d2251cfc05ab46cdab209682` |
Results: `oml spec check` ok; all applies `saved: true`, 0 new errors (the helper's unused-input warning only); `validate` 0 errors, 26 warnings; `check --diff` 0 introduced, 0 fixed; `review` 1 added (`ReadSurveyTakersFile`), 1 changed (`ImportSurveyTakersList`), 0 risks; `oml export`: `logError: false`, no `ExceptionMessage`, node dataType `List of SurveyTaker Record`. Query on the staged file: `ParseFile` DataType `2UmDmepsh0WSfJ_D1JexCA*p_m5rBgvFbY4Wz3SiDlhIg` (= v525), Target `vjd7WITG+keT0i54nOyYMg*S_sxuXWfBUimoRZQLvLzBw` (the next node `ForEach1` of the helper).
Whether the node reads the file at runtime is still UNVERIFIED until the Dev test (TC-01, UAT-04 F1), but its type is now the one of v525.
Not installed, not published, `oml references` not run. h2 is superseded.

## Revision 7 (2026-12-10, task 1.8, hotfix h4 supersedes h3)
Approvals by the developer (Paulo), in conversation, 2026-12-10: (1) the helper-action design (os-architect updates `02-design.md` to v0.3.1; the "Design deviation" of revision 6 is therefore closed once that version is recorded); (2) explicit yes to delete the unused input `ValueDiscoveryId` of `ReadSurveyTakersFile` and drop the matching argument of the `ReadRows` call. `--user-approved` was used only for that deletion (`h4d.spec.json`).
Re-applied from the same base (v530) to a new path; h3 is untouched. Order: `rn.json`, `cp.json`, `h3a`, `h3a2`, `h3b`, `h4d` (delete, `--user-approved`), `h4c` (same as `h3c` but `ReadRows` args = `File` only).
Files in `.../scratchpad/slice1/h3/`:
| File | sha256 |
|---|---|
| `h4d.spec.json` | `0043d23c2e0c56365152c86f08c137f17b59bb0dfcdc5381ff5fca3370eeb183` |
| `h4c.spec.json` | `8f66b6281c8b41e5e07b9e970b263d7486ef25cdfc59a3f91815dcd795e63623` |
| `CVP_ValueDiscovery.h4.oml` (**staged, after os-reviewer APPROVED**) | `30edebebbd7147aea2d1188fb20d1d886d464d1e3e238fa643629439aa986020` |
Results: `oml spec check` ok; applies saved, 0 new errors, 0 new warnings; `validate` 0 errors, 25 warnings (= baseline); `check --diff` 0 introduced, 0 fixed; `review` 1 added (`ReadSurveyTakersFile`), 1 changed (`ImportSurveyTakersList`), 0 risks; `oml export`: node `List of SurveyTaker Record`, `logError: false`, no `ExceptionMessage`, `ReadRows` args `File` only. Query: node `ParseFile` DataType `2UmDmepsh0WSfJ_D1JexCA*p_m5rBgvFbY4Wz3SiDlhIg` (= v525).
Not installed, not published, `oml references` not run. h3 superseded. Runtime still UNVERIFIED until the Dev test (TC-01, UAT-04 F1).

## Revision 8 (2026-12-10, task 1.8, hotfix h5, review condition R4-1)
v531 was published by the developer from h4, but the published `OnImportException` still has Log Error = Yes and `LogImportFailure` still ends with `+ OnImportException.ExceptionMessage` (QA DEF-02 / TC-53 FAIL). `oml review h4 -> v531` = 1 changed. Probable cause (inferred): the merge kept the v530 side of the handler.
h5 (base: published v531, pulled by the lead to `slice1/h3/CVP_ValueDiscovery.v531.oml`), only these two edits (`h5.spec.json`, sha256 `17121a244a9984acecb33822d725956a0efa963a93d5aff5a4f5ce71aa7fbe7d`): `OnImportException` Log Error No; `LogImportFailure` Message = `"ImportSurveyTakersList: the import stopped on an unexpected error."`.
Staged: `.../scratchpad/slice1/h3/CVP_ValueDiscovery.h5.oml`, sha256 `d7427a4ed7197127a68b3ac2d9000b6122b3ac96cb3e70855a78606eabb0d177`.
Results: apply saved, 0 new errors/warnings; `validate` 0 errors, 25 warnings; `check --diff` 0 introduced; `review v531 -> h5` 1 changed (message 106 -> 68 characters, log error yes -> no), 0 risks; `review h4 -> h5` 0 changes; export: no `ExceptionMessage`, `logError: false`. Not installed, not published, `oml references` not run. The developer should check in Studio after the merge that the handler really took the h5 values.

## Revision 9 (2026-12-10, KB updated)
Docs only: no model change, nothing installed or published, no commit. Facts from the published Dev models (`oml studio pull --version published`, read-only, then `oml describe`/`inspect`/`export`; `oml studio consumers`): UI `CVP_ValueDiscovery` **v532** (from v528), Core `CVP_ValueDiscovery_CS` **v196** (from v195). The model was read, not the docs; it matches the log (`OnImportException` `[no log]` with a fixed message; `ParseFile` typed `List of SurveyTaker Record`).
Files changed in `knowledge-base/`:
| File | Change |
|---|---|
| `02-apps/cvp-app-value-discovery.md` | Update note and counts (8 actions, 7 structures, 3 static entities, 3 site properties); 5.4 list pagination 50, form validation and `OnSaveUserException`, import flow (`ImportSurveyTakersList`, private `ReadSurveyTakersFile`, `ImportSurveyTakerRow`), header matching; section 6 (Excel node moved, site property); section 7 (new Core calls); section 10 (Excel-import MAJOR closed, N+1 note, DEF-02 closed, inline styles) ; section 11 item 6 |
| `02-apps/cvp-core-value-discovery.md` | Table row (55 actions, 11 exceptions), rule 2 `SurveyTakerSetup`, the two new public actions, consumers (confirmed with `oml studio consumers`), Studio warning noted as unverified |
| `01-data-model/CVP_ValueDiscovery_CS.md` | No entity changed (said so); Logic and Exceptions updated, consumers confirmed |
| `01-data-model/CVP_ValueDiscovery.md` | New static entity `SurveyTakerImportOutcome`, three structures, two private actions, site property |
| `05-open-questions.md` | New 29 to 33 (user exception import gap, oml Excel node on a structure, "Potential Incompatible Consumer", `EmailAddressValid`, edit path without validation); "Answered" section (header matching, import validation) |
| `03-integrations.md` | Not affected (no new integration, no new module reference) |
Unverified in the KB: the Studio warning "Potential Incompatible Consumer"; the number of UI calls on the Core (the 19/14 count dates from 2026-12-07); `SurveyTakerImportRow` text length 2000 and static-entity Use Translations (taken from this log, not re-read); the cause of the structure failure of the oml-made Excel node; the public-action count 52 (inferred 50 + 2). No test data, e-mails or secrets were written to the KB.
Not done: `docs/oml-command-matrix.md` gap text (needs Paulo's approval, outside the touch list).

## Revision 10 (2026-12-10, slice 2, task 2.1: clean template, R1 / BR1)
Approved by the developer in conversation ("avança com a slice 2"). Spec v0.5, design v0.3.1 (section 4, `GetSurveyTakersTemplate`). Module `CVP_ValueDiscovery` only. Base: published **v532** (`oml studio versions --refresh`: 532 is the latest; tabs empty), pulled to `.../scratchpad/slice2/CVP_ValueDiscovery.v532.oml`, sha256 `ed628e83f77e9da3a0e3477f3b2f882f646b183a867fe361f0cceb7e76c23454`.
What (only `GetSurveyTakersTemplate`): the aggregate `GetSurveyTakers` (query on `SurveyTaker`) is replaced by `SetExampleRow1` (assign); new locals `TemplateRows: List of SurveyTakerImportRow` and `ExampleRow: SurveyTakerImportRow`; nodes `AppendExampleRow1`, `SetExampleRow2`, `AppendExampleRow2` (`ListAppend`); the `RecordListToExcel` node is now `ExportTemplate` (list `TemplateRows`, selection Name, Email, Title); `DataFile = ExportTemplate`. Rows: `Alex Example` / `alex.example@example.invalid` / `Operations Manager` and `Sam Sample` / `sam.sample@example.invalid` / `IT Director`. No query on `SurveyTaker` remains in the action.
Node type: the `RecordListToExcel` node has **no DataType of its own** (model members: RecordList expression, AttributeSelection), so the DEF-01 problem (Excel node typed from a name) does not apply; its type follows the source list, now a local of the structure `SurveyTakerImportRow`.
oml notes: `replaceNode` with the same kind and name does not change `attributeSelection` and clearing the old list made the selection empty (error "At least one attribute must be selected"), so the node was rebuilt under a new name (`ExportTemplate`) in the same apply and the one reader (`Assign1`) rewritten with `rewrite`. No deletion needing approval, no `--user-approved`. The stored order of the selection is not controllable (the model returned a different order from the one given); column order in the file is therefore a runtime check.
Files in `.../scratchpad/slice2/`:
| File | sha256 |
|---|---|
| `slice2.spec.json` | `3806eb094f965c31c249b33ce0f7be35673309e360a53b4c43d209b712d9ccdd` |
| `CVP_ValueDiscovery.s2.oml` (**staged**) | `8ea835341527fe3b7a85288d0d9e6143cce587cf414143a8946f934e8962246d` |
| `review-s2.md` | `78c63f00194b5410d57877e153c96003b963716341d66ecd219ff3a2438ddec2` |
Results: `oml spec check` ok; apply `saved: true`, 0 new errors, 0 new warnings; `validate` 0 errors, 25 warnings (= baseline); `check --diff` 0 introduced, 0 fixed (54 unchanged); `review` 1 changed (`GetSurveyTakersTemplate`), 0 added/removed, 0 risks, 0 findings; `oml export`/`describe` confirm the flow above.
Untested at runtime (platform assumptions, to smoke-test in Dev first): (1) `RecordListToExcel` accepts a list of a structure and writes headers equal to the attribute names (`Name`, `Email`, `Title`); (2) column order in the file; (3) TC-42 round trip (the file imports through `ParseFile`).
Observation, not changed (outside the touch list; design says `GetSurveyTakersListTemplate` unchanged): the Download node in `SurveyTakersList.GetSurveyTakersListTemplate` uses the file name `SurveyTakersTemplate.xlsx`, while design section 4 and TC-40 say `SurveyTakersImportTemplate.xlsx`. Decision needed: change TC-40 or add the screen action to the touch list.
Not installed, not published, `oml references` not run. KB update (`cvp-app-value-discovery.md`: template no longer reads SurveyTaker) to be done after publish.

## Observed conventions
none new

## Revision 11 (2026-12-10, slice 2: file name decision and column order)
Developer decisions: (1) the file name stays `SurveyTakersTemplate.xlsx` (Download node untouched); `02-design.md` section 4 (one-line note, version stays 0.3.1) and TC-40 in `05-test-plan.md` updated. (2) Column order must read Name, Email, Title.
Column order, routes tried: `AttributeSelection` of the node is exposed by the Model API as an unordered collection (`AddAttributeSelection` / `RemoveAttributeSelection` only; no insert or move). The same staged file read back with `oml query` returned a different order on each read: `Title, Email, Name`, `Title, Name, Email`, `Email, Title, Name`. Giving the selection in different orders in the spec also produced different stored orders (`Name, Email, Title` given -> `Title, Email, Name`; `Title, Email, Name` given -> `Email, Name, Title`; `Email, Title, Name` given -> same). So oml can neither set nor read the stored order; `describe`/`export` do not read the selection. The structure `SurveyTakerImportRow` declares the attributes in the order Name, Email, Title. Whether the file follows the selection order or the structure order is unknown until the Dev smoke test.
No model change was made in this revision, so there is no `s2b`: the staged file stays `slice2/CVP_ValueDiscovery.s2.oml`, sha256 `8ea835341527fe3b7a85288d0d9e6143cce587cf414143a8946f934e8962246d` (checks as in revision 10).
Manual step only if the downloaded file does not read Name, Email, Title: in Service Studio open `GetSurveyTakersTemplate`, select `ExportTemplate`, and reorder the attributes in its property (Record List To Excel, attributes) to Name, Email, Title; then publish. TC-40 must check the header order.

## Revision 12 (2026-12-10, slice 2 published (v533), KB updated)
Docs only, no model change. UI `CVP_ValueDiscovery` **v533** published by the developer = the reviewed `s2` (sha256 `8ea83534…246d`); the lead checked with `oml review` against `s2`: 0 changes (condition 2 of Review 7 met). Review 7: APPROVED WITH COMMENTS (R7-1 to R7-3 INFO). Task 2.1 Done in Dev.
QA (`05-test-run-slice2.md`, Dev, 2026-12-10): TC-40 PASS (file `SurveyTakersTemplate.xlsx`, headers Name, Email, Title in order, 2 fictional rows on example.invalid), TC-41 PASS (static, Review 7), TC-42 PASS (2 created, then 2 skipped; Service Center Dev Errors: no import error). The column order, a platform assumption (revision 11), came out right: the manual reorder in Studio was not needed.
Test data created in Dev: 2 survey takers (`alex.example@example.invalid`, `sam.sample@example.invalid`) in study 44.
Docs updated: `04-tasks.md` (2.1 Done), `00-feature.md` (status, touch list header, Definition of Done), `aha-card.md` (ready for deploy, whole feature), `projects/ibd/regression.md` (TC-40 to TC-42 indexed).
KB updated: `knowledge-base/02-apps/cvp-app-value-discovery.md` (header, section 5.4 Download template: generated, no query on `SurveyTaker`, the old leak of another study's person data removed; section 11 deviation row). `05-open-questions.md`: no question about the template there, nothing to change. Not re-pulled from the model in this step: the statements rest on Review 7, the QA run and the `oml review` 0 changes (the read of the published model itself is *unverified* by this step).
Deploy order: Core v196 first, then UI v533; do not deploy anything older than v532.

## Observed conventions
none new

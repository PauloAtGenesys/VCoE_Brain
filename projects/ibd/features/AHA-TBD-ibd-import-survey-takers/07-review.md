# AHA-TBD — Fix the Excel import of survey takers — Code Review

Status: Review 7 (2026-12-10, slice 2, R1/BR1 template): **APPROVED WITH COMMENTS for install** of `slice2/CVP_ValueDiscovery.s2.oml` (sha256 `8ea83534…246d`). Condition: the pulled copy equals s2 before the publish; header order checked at runtime (TC-40). Slice 1 is done in Dev (v532 = h5, Review 6). Earlier reviews: 6 (h5), 5 (h4), 4 (h1, temporary), 3b, 3, 2, 1.
Author: os-reviewer
Date: 2026-12-10
Scope: Slice 1 (R2 to R7, BR2 to BR6). R1 and BR1 (template) are slice 2 and are not reviewed here.
Reviewed against: `01-spec.md` v0.5 (approved), `02-design.md` v0.2 (approved), ADR-01, ADR-02, `04-tasks.md`, `05-test-plan.md` v0.2, os-standards, `team-conventions.md`. I checked `06-implementation.md` against the model and did not take its claims on trust.

## Files reviewed (read only, oml 2.6.0 on files only)
| Role | File (scratchpad `ibd/`) | Module / version | sha256 (recomputed, matches the log) |
|---|---|---|---|
| CS baseline | `CS_pub.oml` | CVP_ValueDiscovery_CS v195 | `92143601cab2be9196caf5320a21d679be5e303da8fccd67dcacda7c5a422423` |
| CS staged (to install) | `slice1/CVP_ValueDiscovery_CS.staged1.oml` | base v195 | `5ce461c5d6ae07dcabd77685d8750e5a92cc332c5e52c811af1dc7ff0ad7aa81` |
| UI baseline | `CVP_ValueDiscovery.oml` | CVP_ValueDiscovery v528 | `6ff7a92f6f4c4a41e48b46aa7b030ffe4c290e83aa1baf0ee6bd41dee741af92` |
| UI staged (to install) | `slice1/CVP_ValueDiscovery.staged2.oml` | base v528 | `6cdf02d881fd8fee96ff53700902f43153e8b45c1ec268ae7af91bcbf4190eee` |

Commands run: `oml review`, `oml check --diff`, `oml validate`, `oml describe`, `oml export` (actions and blocks, old and new, then a JSON diff), `oml query`, `oml find`. Nothing was applied, installed or published. Service Studio and its MCP were not used.

## Verdict
| Module | Verdict |
|---|---|
| CVP_ValueDiscovery_CS (staged1) | **CHANGES REQUESTED** (F-02: the new exceptions are very probably not Public. Small fix in Studio during the merge) |
| CVP_ValueDiscovery (staged2) | **CHANGES REQUESTED** (F-01: AC R4 scenario "add with the form" is not met) |
| **Overall** | **CHANGES REQUESTED** |

## Summary
The import logic is solid and matches the design closely. BR6 runs before the file is read. Rows are trimmed and empty rows are dropped. BR3 validation and both duplicate checks run before any save. There is no query in the loops, the 200-row cap comes from the site property, and data row numbers are counted over the kept rows. Per-row `CommitTransaction` has handlers that abort the transaction and do not log. Logs and results hold no PII and no exception text. The diff touches only the elements in the touch list. TrueChange is clean: 0 new errors or warnings in both modules, and `check --diff` introduces 0 findings. One problem blocks the verdict. The form duplicate rule (R4, scenario 2) has no handler, so the message appears in the global toast, not inside the popup. Building the handler the design asks for also depends on the two new CS exceptions being Public, and they very probably are not.

## Findings
| # | Severity | Area | Module / Element | Finding | Why | Recommended fix |
|---|---|---|---|---|---|---|
| F-01 | **MAJOR** | Correctness / spec conformance | CVP_ValueDiscovery → `SurveyTakerForm.SaveOnClick` | No handler for `SurveyTakerEmailAlreadyExists` / `SurveyTakerInvalid`. Verified in the exported flow: `SaveOnClick` has no exception handler. A duplicate e-mail goes to the module `OnException` (`All Exceptions -> message Error: ExceptionMessage`). The user sees a red toast "Email is already in this study." that fades. The popup stays open only because the flow stops before `Done`. `SaveErrorContainer` (role alert) is built but nothing ever fills it. | Spec R4 scenario 2 asks for "a message inside the popup", and design 4.1 says the handler "is needed, not optional". TC-21 and TC-21b fail. No data risk: nothing is created. | **Option A (needs no Studio work; preferred if oml accepts it):** with oml, add to `SaveOnClick` one handler for the system `UserException`: Assign `SaveErrorMessage = UserException.ExceptionMessage` -> End. It covers both new exceptions and needs no producer reference. It is a small design deviation the developer must accept, because it also catches `ValueDiscoveryNotFound` / `ExerciseTypeNotFound`, whose messages are fixed and hold no PII. **Option B (as designed):** after F-02, use Manage Dependencies to add both exceptions, then add the two specific handlers (Manual step 2, or `ui-3-handlers.spec.json` on a re-pulled file). Either way, re-review before publish. |
| F-02 | **MAJOR** (to confirm in Studio) | Architecture / correctness | CVP_ValueDiscovery_CS → `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` | The exceptions were created from names only (`cs-1.spec.json`: `"exceptions": [names]`). Their Public flag cannot be read with oml (ModelQL `UserException` has no `Public` field). In O11 a new user exception is **Public = No** by default. oml's refusal (`element 'SurveyTakerInvalid' is not public`) is most likely literally true and not a gap in oml. Supporting evidence: none of the 9 existing CS exceptions is referenced by any consumer (UI, BL, IBDSurveyTaker). | With Public = No, Manual step 1 (Manage Dependencies -> tick the exceptions) shows nothing. The specific handlers of design 4.1 / 4.2 then cannot be built in Studio either. | In Studio, during the CS merge and **before publishing the CS**, set **Public = Yes** on both exceptions and add a Description to each (F-05). If they are already Public, close this finding, record it, and add the `oml references` limitation to the oml matrix as the developer proposed. Otherwise correct the proposed matrix text: the cause is the exception's Public flag, not oml. |
| F-03 | MINOR | Correctness (edge case) | CVP_ValueDiscovery → `ImportSurveyTakerRow` | Only the `AllExceptions` handler exists. If another import or a form save adds the same e-mail between step 7 and the save, the CS safety net raises `SurveyTakerEmailAlreadyExists`. The row is then reported **Rejected, "Unexpected error. The row was not created."** instead of Skipped, "Already in this study". | The data stays correct: no duplicate, and the row is rolled back. Only the reason is wrong, and only in a race. The import cannot reach `SurveyTakerInvalid` because it calls the same `SurveyTaker_Validate` on the same trimmed values first. My check of every non-race path found no case where the UI pre-check and the CS safety net disagree. The UI uses `ToLower(Trim())` in memory, the CS uses `ToLower(Trim())` in SQL, and SQL trims less, so the CS can only find fewer matches. | Add the two specific handlers (Abort Transaction = Yes, Log Error = No) after F-02. The developer may accept this one for this publish: rare and harmless. |
| F-04 | MINOR | UI / scope | CVP_ValueDiscovery → `SurveyTakersList` popup `SaveButton`, `DiscardButton` | The rebuilt buttons changed the icon size from `FontSize` to `Twotimes` and dropped `marginLeft = Adaptive`. Neither change was requested. The inline styles moved to `.survey-taker-import-button` correctly (rule of 2026-12-09). | Visible change outside the spec: the icons are twice their old size. | Set the icon size back to `FontSize` (and `marginLeft` if the spacing changes), or check the look in Dev and record the developer's acceptance. |
| F-05 | MINOR | Maintainability | CVP_ValueDiscovery_CS → the two new exceptions | No Description (oml 2.6.0 cannot set one). | os-standards §2 asks for a description on public elements, and they must become public (F-02). | Add the descriptions in Studio together with F-02. |
| F-06 | MINOR | Conventions | CVP_ValueDiscovery → static entity `SurveyTakerImportOutcome` | `Use Translations` is not set, and the Label length (50) cannot be read with oml. TC-ENT-03 (**Confirmed**) asks for Label Text(50), mandatory, and Use Translations = Yes. | Breaks a Confirmed convention. | In Studio: Label length 50 and Use Translations = Yes. |
| F-07 | MINOR | UI/UX | `SurveyTakersList` result area, `SurveyTakerForm` message | Containers with block CSS classes instead of the design's `FeedbackMessage`. `FeedbackMessage` is not in this module's OutSystemsUI reference (the producer lists `Alert` and `Notification`), so the developer's reason holds. The result is persistent and accessible: an always-present `role="status"` live region, `role="alert"` on the form message, text outcomes, header cells, and Escape Content left at its default (Yes). The colour tokens (`--color-neutral-1/6`, `--color-success/warning/error`, `--border-radius-soft`, `--space-s/m`) are OutSystems UI token names. Whether the Genesys/Spark theme defines them is unverified. | §4 "use OutSystems UI patterns". The `Alert` block would be the pattern. The containers are acceptable and meet the intent. | Accept as built (record the acceptance), or switch to the `Alert` block in a follow-up. Check the look in Dev: if a token is undefined, the border falls back to nothing. |
| F-08 | MINOR | Correctness (validation) | CVP_ValueDiscovery_CS → `SurveyTaker_Validate` (e-mail format) | The custom check replaces `EmailAddressValid`, which does not exist in this expression set. Verified against the spec cases: `not-an-email`, `a@b`, `x@@example.invalid`, `4242`, internal space → `Email is not valid.`. Empty → `Email is required.`. 251 characters → `Email is longer than 250 characters.` (length is checked before format). A 250-character address with a valid shape is accepted. Leading and trailing spaces are trimmed first. `a@b.c` and `alex.example@example.invalid` pass. The check **accepts** some invalid addresses: `.a@b.com`, `a.@b.com`, `a,b@x.com`, `a@b.com>`, and internal tabs or line breaks (only `" "` is tested). | Such addresses would be stored and the survey e-mail would not arrive. Low impact: the analyst types or pastes known addresses. | Accept as a deviation, which design 4.1 needs anyway. Optionally reject `,;<>()[]"\`, tab and line feed, and a dot next to the `@` or at the start. Record the actual behaviour in TC-12. |
| F-09 | INFO | Consistency client / server | `SurveyTakerForm.Input_Email` (inputType Email, maxLength 250) vs `SurveyTaker_Validate` | The client-side e-mail validation of the Input widget and the server check may disagree (for example `a@b`, which the server rejects). A Name of only spaces passes the client mandatory check and the server rejects it after trimming. Until F-01 is fixed, both cases end in the global toast. After F-01, the message appears inside the popup. | The behaviour is safe either way: the server decides. | Test `a@b` and a spaces-only Name in the form (TC-52, TC-12). |
| F-10 | INFO | Studio-only flags, now verified | `ImportSurveyTakerRow.OnRowException`, `ImportSurveyTakersList.OnImportException` | The log says oml cannot read Abort Transaction / Log Error. **That is not correct:** `oml export` prints both. Both handlers have `abortTransaction: true, logError: false`, as ADR-02 asks. The client handler `SurveyTakersList.ImportSurveyTakers.OnImportException` has `logError: true`. It only receives client or communication errors, because the server action catches everything, so it holds no PII. | Matches ADR-02 and the design. | One glance in Studio after the merge is still cheap (checklist item 6). Correct the log line in `06-implementation.md`. |
| F-11 | INFO | Maintainability | `CVP_ValueDiscovery_CS` | 2 `PublicServerAction` warnings (oml rule 7) for `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail`. Design 4.1 and task 1.1 require both to be public. They are pure functions with no data access, so being public adds no security risk. | Need the developer's recorded yes. | Developer: confirm the yes (re-apply with `--user-approved`, or accept the warning) and record it here. |
| F-12 | INFO | Maintainability | `SurveyTaker_Validate` limits 250/256/50; Result column `If(Outcome = Skipped, "Skipped", "Rejected")` | The limits are literals that mirror the attribute lengths, and the form's `maxLength` values (256/250/50) agree. Those are technical limits, not business values. The Result column copies the static entity labels. | Acceptable. | None. If the attribute lengths ever change, change the three literals with them (the action description says so). |
| F-13 | INFO | Diagnostics | `ImportSurveyTakersList` / `ImportSurveyTakerRow` `LogMessage` | Fixed texts only: no exception type, no row number. The design allowed the exception type. This is safer than the design but harder to diagnose. | No PII: correct. | Optional: log `"file read failed"` vs `"after read"` (from `IsFileRead`) and the data row number. Neither is PII. |
| F-14 | INFO | Existing, out of scope | `SurveyTakerSetup`, `ImportSurveyTakersList`, `SurveyTakersList` | No role or ownership check, and `ValueDiscoveryId` comes from the client (IDOR). Recorded as a BLOCKER in the baseline/KB and excluded by spec section 3. **This change does not widen it**: no new endpoint, and the same inputs. | §6 | Access-model work (already tracked). |
| F-15 | INFO | Reference | `CVP_ValueDiscovery` → (System) | oml added `CommitTransaction` and `LogMessage` to the (System) reference "from Service Studio's tutorial module". The UI file references the **staged** CS signatures, so it compiles only against the CS once that is published. | Publish order and the reference refresh. | Publish the CS first, then Manage Dependencies (refresh CS and System) in the UI, and check that the merge shows no outdated or broken reference. |

**Not findings (checked and correct):**
- `ExistingEmails` and `FileEmails` default to `"|"`, so the first e-mail of the study and of the file is found by `Index("|"+key+"|")`.
- `CurrentRowNumber` is 0-based in O11, so `+1` is correct. TC-15 still confirms it.
- The list aggregate already binds `StartIndex`/`MaxRecords` (50). `OnFilter` and `OnSort` reset `StartIndex = 0`. The `Pagination` block is bound to `.Count`.
- `ClearImportResult` does not touch `IsImporting` or `File`, so the double-click guard holds and `Upload1.OnChange` keeps the chosen file.

## Spec / design conformance (slice 1)
| AC / BR | Implemented by (verified in the staged model) | Status |
|---|---|---|
| R2 sc.1 template-made file read | `ExcelToRecordList1` into `SurveyTakerImportRow` (Text 2000: Name, Email, Title) → `NormalizeRows` | Met |
| R2 sc.2, R7 sc.3, BR2 single message | `OnImportException` with `IsFileRead = False` → exact BR2 text | Met (text identical to spec) |
| R2 sc.3 no readable e-mails | `HasEmail` → `Any Email?` False → same BR2 text, before any save | Met |
| R2 sc.4 no data rows | `File Has Rows?` and `Any Data Row?` → `The file has no data rows.` | Met |
| BR2 trim, empty rows ignored | `Trim Row` + `Row Not Empty?` → `KeptRows` | Met |
| R3, BR3 row rules | `SurveyTaker_Validate` (messages exactly as design 4.1, joined with "; "), called per kept row before any save; also inside `SurveyTakerSetup` (server-side for the form) | Met (format check: F-08) |
| R4 sc.1 same file twice | `GetSurveyTakersByValueDiscoveryId` (study, no Is_Active filter, max 10000) → `ExistingEmails` → Skipped `Already in this study` | Met |
| R4 sc.2 duplicate through the form | `SurveyTakerSetup` duplicate query (study, `Id <>` input, `ToLower(Trim(Email))`, active and inactive) → `SurveyTakerEmailAlreadyExists("Email is already in this study.")` | **Not met in the UI: rule enforced, message in toast (F-01, F-02)** |
| R4 sc.3 duplicate in the file | `FileEmails` with the normalised key → Skipped `Duplicate in the file` | Met |
| BR4 key, inactive counted, other study allowed | `SurveyTaker_NormalizeEmail` = `ToLower(Trim())`, same in UI and CS; both queries filter on the study only | Met |
| R5 disabled while running | `IsImporting` guard + `SaveButton.enabled`; `DiscardButton.enabled = not IsImporting`; client handler resets `IsImporting` | Met |
| R5 totals and row details, data row number | `Summary` / `Items`; totals text `N created, N skipped, N rejected`; table Data row / Email / Name / Result / Reason; `DataRowNumber = KeptRows.CurrentRowNumber + 1` | Met |
| R5 list refreshed, paginated 50 | `Show Result` (`StartIndex = 0`) → refresh; `SurveyTakersPagination` + `OnPaginationNavigate` | Met |
| R5 result stays until close (BR5) | Result inside the popup, cleared only by `ClearImportResult` (on Close or on a new file) | Met |
| R5 one import per file | `IsImportDone` + `File = NullBinary()` after the run; `Upload1.OnChange = ClearImportResult` | Met |
| R6, BR6 default template with questions, checked first | `GetDefaultTemplateLink` + `GetTemplateQuestions` before `ExcelToRecordList1`, exact texts of design 4.2 step 3 | Met |
| R6 sc.2 linked to template, questions total | Existing `SurveyTakerSetup` logic (unchanged) | Met (TC-29) |
| R7 sc.1 unexpected error on a row | `ImportSurveyTakerRow`: `SurveyTakerSetup` → `CommitTransaction`; `AllExceptions` (abort Yes, log No) → Rejected `Unexpected error. The row was not created.` | Met (runtime proof TC-35) |
| R7 sc.2 row cap | `Within Row Limit?` with `Site.SurveyTakerImportMaxRows` (Integer, default 200, description) → `The file has N data rows; the maximum is 200.` | Met |
| Spec §8 no query in a loop | Loops call only `SurveyTaker_NormalizeEmail`, `SurveyTaker_Validate` (no query), `ListAppend`, and `ImportSurveyTakerRow` (the existing per-row N+1 of `SurveyTakerSetup`, bounded by the cap, design §8) | Met |
| Design 4.1 `SurveyTakerSetup` order and signature | Trim → Validate → raise `SurveyTakerInvalid` → ExerciseType → study → duplicate query → existing creation, unchanged. Signature unchanged, description updated | Met |
| Design 4.2 step 4 "log the exception type only" | Fixed text, no type | Met, stricter (F-13) |
| Touch list / diff scope | CS: `SurveyTakerSetup`, 2 actions, 2 exceptions. UI: `ImportSurveyTakersList`, `ImportSurveyTakerRow`, 3 structures, static entity, site property, `SurveyTakersList`, `SurveyTakerForm`, references (System) and CS. **Nothing outside the touch list.** `GetSurveyTakersTemplate` is unchanged (slice 2) | Met |

Regression: the only callers of `SurveyTakerSetup` are `SurveyTakerForm.SaveOnClick` (new branch) and `ImportSurveyTakerRow`. The edit branch still calls `SurveyTaker_CreateOrUpdate` and is unchanged. No call was found in `CVP_ValueDiscovery_BL`, `IBDSurveyTaker` or `VP_BL`. The old nodes were reused soundly: the old `For Each` is now `ProcessRows` over `KeptRows`, the old `SurveyTakerSetup` call node is now `ImportSurveyTakerRow` with clean arguments, and `ExcelToRecordList1` now has the record type `SurveyTakerImportRow`. No leftover node.

## Developer's deviations: assessment
| # (log) | Deviation | Assessment |
|---|---|---|
| 1 | Own e-mail format check | Correct for every spec and test-plan case. Accepts some edge cases (F-08). Needs a recorded design 4.1 update or the developer's acceptance. |
| 2 | Exception handlers not built (form and import) | Form: **MAJOR (F-01)**. Import race: MINOR (F-03). The cause is very probably the exceptions' Public flag, not oml (F-02). The staged UI is **safe** to publish: no data or security risk, and the form behaves as before. It does **not** meet R4 scenario 2, so it does not meet the DoD. |
| 3 | Containers instead of `FeedbackMessage` | Acceptable (F-07). Verify the look. |
| 4 | `IsFileRead` | Correct and needed. It also gives the "interrupted" text a meaning on the server side. |
| 5 | Order of the e-mail messages | Correct: length before format matches TC-12. |
| 6 | Result column literals | INFO (F-12). |
| 7 | Exceptions without description | MINOR (F-05). |
| 8 | Limit literals | INFO (F-12). |
| 9 | Use Translations not set | MINOR (F-06). |
| 10 | Untouched inline styles kept | Correct under the 2026-12-09 rule, which applies only to changed widgets. The two rebuilt buttons are clean. |
| TrueChange | CS 0/0 (after apply, 2 oml-rule warnings, F-11); UI 25 warnings = baseline 25; `check --diff` 0 introduced in both | Verified |

## Path to APPROVED
1. Fix F-01 with Option A (oml, now) or Option B (Studio, after F-02). Then run **Review 2** on the new staged file, or on the merged working copy pulled before publish.
2. CS in Studio before its publish: F-02 (Public = Yes) and F-05 (descriptions). F-06 in the UI.
3. Record the developer's decision on F-03, F-04, F-07, F-08 and F-11, accepted or fixed (who, date, why) in this file.

## Checklist for the developer in Service Studio (after install, before publish)
1. **CS:** `SurveyTakerInvalid` and `SurveyTakerEmailAlreadyExists`: Public = Yes, add a Description (F-02, F-05).
2. **CS:** the Compare-and-Merge shows only `SurveyTakerSetup` (changed), `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail` and the 2 exceptions. TrueChange shows 0 errors. Then publish the CS.
3. **UI:** Manage Dependencies: refresh `CVP_ValueDiscovery_CS` (both actions, and both exceptions if Option B) and `(System)` (`CommitTransaction`, `LogMessage`). No outdated or broken reference (F-15).
4. **UI:** handlers (F-01 Option B and F-03): in `SurveyTakerForm.SaveOnClick`, two handlers → `SaveErrorMessage = <Handler>.ExceptionMessage` → End (no `Done`). In `ImportSurveyTakerRow`, `SurveyTakerEmailAlreadyExists` → Skipped / `Already in this study` and `SurveyTakerInvalid` → Rejected / `ExceptionMessage`, both with Abort Transaction = Yes and Log Error = No.
5. **UI:** `SurveyTakerImportOutcome`: Label Text(50), Use Translations = Yes (F-06).
6. **UI:** confirm on `ImportSurveyTakerRow.OnRowException` and `ImportSurveyTakersList.OnImportException`: Abort Transaction = Yes, Log Error = No (already verified with `oml export`, F-10).
7. **UI:** `ImportSurveyTakersList` and `ImportSurveyTakerRow` are **not** Public. Site property `SurveyTakerImportMaxRows` = Integer 200, not secret.
8. **UI:** Compare-and-Merge shows changes only in the touch-list elements (`ImportSurveyTakersList`, `ImportSurveyTakerRow`, 3 structures, static entity, site property, `SurveyTakersList`, `SurveyTakerForm`). TrueChange: 0 errors, and the same 25 warnings as v528.
9. **UI:** look at the popup buttons (icon size, F-04) and the result colours (tokens, F-07).

## What must be tested in Dev (`05-test-plan.md` v0.2)
- **Must pass before "done":** TC-01 to TC-10b (R2/BR2), TC-11 to TC-16 (R3/BR3; TC-12 records F-08 edge cases; TC-15 confirms the base of `CurrentRowNumber`), TC-17 to TC-20 (R4 import), **TC-21 / TC-21b (form duplicate: run only after F-01 is fixed)**, TC-22 to TC-26 (R5, including TC-25b one import per file and TC-26 pagination), TC-27 to TC-30 (R6), TC-31 to TC-34 (R7 file and cap), **TC-35 (ADR-02 forced error: needs the developer's temporary build; this is the only runtime proof that abort-and-continue works with `CommitTransaction`)**, TC-36 (static: no query in loop, no PII in logs), TC-50 to TC-53 (security; IDOR recorded as known, F-14).
- **Regression:** TC-60 to TC-64. TC-61 matters most: create and edit with the form after the CS change.
- **Extra from this review:** in the form, a spaces-only Name and `a@b` (F-09); a race is not testable reliably, so cover F-03 statically.

## Positive notes
- The validation-first flow makes the per-row handler a real safety net, and every rule runs on the server.
- The handlers never put exception text or values into the result or the logs. `ExistingEmails` never leaves the server.
- `IsFileRead` is a sensible improvement on the design: one handler, two correct messages.
- The old nodes were reused cleanly despite the oml limitation on deleting branching nodes, with comments that explain each step.
- The duplicate key has one definition (`SurveyTaker_NormalizeEmail`), used by both the UI and the CS.
- Popup inline styles moved to classes, and the accessibility is good (live region present before the update, header cells, text outcomes).

## Questions for the author
1. F-01: Option A (system `UserException` handler built with oml now) or Option B (Public exceptions plus the specific handlers in Studio)?
2. F-02: do you want the new CS exceptions to be Public, so that other modules (for example a future import channel in the BL) can handle them?
3. F-08: do you accept the custom e-mail check with its known edge cases, or should it reject the extra characters?

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new. New elements match TC-ACT-01 / TC-OTHER-01 (`SurveyTaker_<Verb>` in `SurveyTakerAPIs`) and TC-OTHER-02 (no `Exception` suffix). `SurveyTakerImportOutcome` partly deviates from TC-ENT-03 (F-06) |

Inconsistency noticed (not a convention): none of the 9 user exceptions of `CVP_ValueDiscovery_CS` is handled by name in any consumer read (UI, BL, IBDSurveyTaker). Consumers rely on `AllExceptions` in the global handler.

---

# Review 2 (2026-12-10, os-reviewer)

## Files reviewed (revision 2, read only)
| File (scratchpad `ibd/slice1/`) | sha256 (recomputed, matches the coordinator's and the log's) |
|---|---|
| `CVP_ValueDiscovery_CS.staged1.oml` (base v195) | `7656556c4f1dcb9fe6f3d733c5dd7eaa2fd320dc78931b164ee8737d2a1b7f87` |
| `CVP_ValueDiscovery.staged2.oml` (base v528) | `63aa923a4257bd1fd4687d01b4d4b209b974de434d9bb248f42fcccb50910592` |
| Revision 1, kept in `slice1/v1/` | `5ce46…aa81` (CS) and `6cdf0…0eee` (UI), the files of Review 1 |

## Decisions recorded (developer Paulo Resende, 2026-12-10, in conversation, as reported by the coordinator and in `06-implementation.md` "Revision 2")
| Finding | Decision | Reason |
|---|---|---|
| F-03 (MINOR) | **Accepted** | A concurrent duplicate shows `Unexpected error`. Rare, and the data stays correct |
| F-07 (MINOR) | **Accepted** | Containers with CSS classes instead of `FeedbackMessage`. The look is checked in Dev |
| F-08 (MINOR) | **Accepted** | Own e-mail check with its known edge cases, no further tightening |
| F-11 (INFO) | **Confirmed** | The two public CS actions are wanted (design 4.1). The CS was re-applied with `--user-approved` |
| F-04 (MINOR) | **Fixed** | Verified below |
| F-01, F-02, F-05, F-06 | Open: developer steps in Studio | No oml workaround (Option A, the `UserException` handler, is declined) |

## Checks
1. **F-04 fixed (verified).** I compared `oml export` of `SurveyTakersList` between revision 1 and revision 2. `SaveButton` and `DiscardButton` have `marginLeft = Adaptive` again, and both icons have `iconSize = FontSize` and `marginLeft = Adaptive` again, as in v528. The CSS classes stayed and there is no inline style.
2. **Nothing else changed between revision 1 and revision 2 (verified).**
   - I compared the JSON exports of `ImportSurveyTakersList`, `ImportSurveyTakerRow`, `SurveyTakersList`, `SurveyTakerForm`, `GetSurveyTakersTemplate`, `SurveyTakerSetup`, `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail`, and the `describe` output of the 3 structures, the static entity and the 2 exceptions. The only differences besides F-04 are the order of the 4 comment nodes, the internal indices of 2 refresh nodes and 2 raise nodes, and the element keys. Logic, texts, flags and signatures are identical.
   - The site property is still Integer 200.
   - Handler flags are unchanged: `OnRowException` and `OnImportException` keep `abortTransaction: true` and `logError: false`.
   - `oml review v1 → v2` reports the new elements as "recreated". That is expected, because both revisions were built from the baselines, and it has no effect: revision 1 was never installed or published.
3. **The references match (verified).** In the revision 2 UI, the reference to `CVP_ValueDiscovery_CS` points to the **revision 2** CS keys of `SurveyTaker_Validate` (`…*UxqyDMWWLkm2uOsucD1_hA`) and `SurveyTaker_NormalizeEmail` (`…*elnL8odAKEKRo_2midAaRQ`). So the UI and CS files belong together: install this pair, not a mix with `v1/`.
4. **TrueChange and scope (verified).**
   - CS: `validate` 0 errors and 0 warnings; `check --diff` vs v195 introduces 0 findings.
   - UI: `validate` 0 errors and 25 warnings, the same as v528; `check --diff` vs v528 introduces 0 findings.
   - `oml review` vs baseline: CS 4 added, 1 changed; UI 6 added, 5 changed. The item lists are the same as in Review 1, sorted. The changes stay inside the touch list (Review 1 table "Touch list / diff scope"), and the F-04 widget properties are back to v528.

## Verdict (a): INSTALL gate: **APPROVED FOR INSTALL**, with conditions
Reason: oml cannot build F-01, F-02, F-05 or F-06. They can only be fixed in Service Studio on the installed and merged module, so requiring them before install would block the feature for no gain. Installing does not publish. The staged files are correct, clean (no new errors or warnings), limited to the touch list, and safe: no data or security risk. The remaining gaps are additive Studio steps that do not touch the reviewed logic.

Conditions (all **before** the developer publishes the module concerned):
1. **Order:** install, merge and fix the **CS first**. Do not install the UI file until the CS with F-02 is published, because the UI references the new CS actions and needs the exceptions to be Public before Option B handlers can be added. Install this revision 2 pair only (point 3 above).
2. **CS, before its publish:** F-02 (`SurveyTakerInvalid` and `SurveyTakerEmailAlreadyExists` Public = Yes) and F-05 (a Description on each). Then **Review 3a** on the merged CS copy.
3. **UI, before its publish:** Manage Dependencies (refresh `CVP_ValueDiscovery_CS`, tick both exceptions, refresh `(System)`). Then F-01 (2 handlers in `SurveyTakerForm.SaveOnClick`), F-06 (Label Text(50) and Use Translations = Yes on `SurveyTakerImportOutcome`) and, recommended, the 2 specific handlers in `ImportSurveyTakerRow` (F-03 is accepted, but the handlers are cheap once the exceptions are referenced). Then **Review 3b** on the merged UI copy.
4. No change beyond these items during the merge. Anything else needs a new review.
5. The Studio checklist of Review 1 still applies (items 1 to 9). Item 9 (button icon size) is now only a look check.

## Verdict (b): PUBLISH gate: **CHANGES REQUESTED** (still open: F-01 MAJOR, F-02 MAJOR, F-05 MINOR, F-06 MINOR)
Neither module may be published until Review 3a (CS) or Review 3b (UI) is APPROVED.

### What I will check in Review 3
**3a: CS (merged, saved, not published)**
- Both exceptions are Public = Yes with a non-empty Description. Public is not readable with oml ModelQL, so I will try to confirm it through the UI's Manage Dependencies result in 3b. If that is not possible, a screenshot or the developer's statement is recorded as evidence.
- `oml review CS_pub.oml <merged>` gives the same 4 added and 1 changed as revision 2, plus the descriptions. No other element changed.
- Revision 2 logic is identical: `oml export` of `SurveyTakerSetup`, `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail` matches revision 2.
- `validate` gives 0 errors and `check --diff` 0 introduced.

**3b: UI (merged, saved, not published, after the CS publish)**
- The `CVP_ValueDiscovery_CS` reference holds the two exceptions, and the references to (System) and the CS are not outdated.
- `SurveyTakerForm.SaveOnClick` has handlers for `SurveyTakerEmailAlreadyExists` and `SurveyTakerInvalid`. Each does Assign `SaveErrorMessage = <Handler>.ExceptionMessage` → End, with no `Done` trigger. The existing flow is unchanged.
- `ImportSurveyTakerRow` (if added): `SurveyTakerEmailAlreadyExists` → Skipped / `Already in this study` and `SurveyTakerInvalid` → Rejected / `ExceptionMessage`, each with `abortTransaction: true` and `logError: false`. The `AllExceptions` handler is unchanged.
- `SurveyTakerImportOutcome`: Label length 50, Use Translations = Yes (from `oml describe` / `query` if readable, otherwise the developer's evidence).
- `oml review CVP_ValueDiscovery.oml <merged>`: only the revision 2 items plus the handlers. `oml export` of the touched elements matches revision 2 apart from the new handlers. `validate` gives 0 errors and 25 warnings, and `check --diff` 0 introduced.

### How to give me the merged copy
`oml studio pull` downloads from the **server**: `--version N`, `published` or `latest` are versions that were uploaded or published, so it cannot see a module merged and saved in Studio but not yet published. For that, use **`oml pull`**, which saves the module open in Service Studio to a file (needs Studio 11.55.93+; this is 11.55.100). With the module open and saved in Studio (`oml studio tabs` shows it), run:

```
oml pull CVP_ValueDiscovery_CS --out C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/ibd/slice1/r3/CVP_ValueDiscovery_CS.merged.oml
oml pull CVP_ValueDiscovery --out C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/ibd/slice1/r3/CVP_ValueDiscovery.merged.oml
```
Run the first command after the CS merge and its F-02/F-05 fixes, and the second after the CS publish and the UI fixes. Not run by me. `oml pull` goes through the Studio add-on: if it is refused, the Service Studio MCP server may need to be on (team CLAUDE.md, `oml studio` commands); ask the developer to start it. Send me the paths and the sha256 of the files.

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

## Note of 2026-12-10 (os-analyst, from the developer's decision)
Core published as v196 before Review 3a (content identical to the reviewed file). F-02 and F-05 cannot be done in this Studio (user exceptions show only Name; they are not offered in Manage Dependencies): closed as not applicable, see `02-design.md` DC-1. F-01 is now one User Exception handler in `SurveyTakerForm.SaveOnClick`. Review 3b must check that handler, F-06 and that the references are current. The PUBLISH gate for the UI stays CHANGES REQUESTED until then.

---

# Review 3 (2026-12-10, os-reviewer)

## Files reviewed (read only)
| File (scratchpad `ibd/slice1/`) | What | sha256 (recomputed) |
|---|---|---|
| `CVP_ValueDiscovery.staged3.oml` | UI to install (base v528, built on staged2 with `ui-3.spec.json`) | `4ede6e8b8f7e463613db65d1684647a17821062577cf1e47c0fe47dfed3ccab6` (matches) |
| `CVP_ValueDiscovery.staged2.oml` | UI approved for install in Review 2 | `63aa923a4257bd1fd4687d01b4d4b209b974de434d9bb248f42fcccb50910592` |
| `post/CS_published.oml` | CS as published (reported v196; `oml inspect` does not print the version) | `72fcf2c6644c299e2c9286f070da774abc6ef8a8f618b45a878cb3708da856d7` |
| `CVP_ValueDiscovery_CS.staged1.oml` | CS approved in Review 2 | `7656556c4f1dcb9fe6f3d733c5dd7eaa2fd320dc78931b164ee8737d2a1b7f87` |

## Design change DC-1 and closed findings
`02-design.md` "Design change DC-1" (developer, 2026-12-10) replaces the two specific handlers with **one `UserException` handler** in `SurveyTakerForm.SaveOnClick`. It also closes **F-02 and F-05 as not applicable**: in this Studio a user exception shows only Name (no Public, no Description) and is not offered in Manage Dependencies. That matches what oml showed: `UserException` has no `Public`/`Description` fields in ModelQL. I accept the closure. The Review 1 assumption that a Public flag exists was wrong for this Studio. The `docs/oml-command-matrix.md` proposal should state this as a platform limit, not an oml gap. `ImportSurveyTakerRow` keeps `AllExceptions` (F-03, accepted).

## Checks
1. **Core is published and equal to the reviewed file (verified).**
   - `oml review CVP_ValueDiscovery_CS.staged1.oml post/CS_published.oml` shows 0 changes.
   - `oml export` of `SurveyTakerSetup`, `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail` is identical in both.
   - Process note (INFO): the CS was published before Review 3a, which Review 2 had set as a condition. I checked it afterwards and the published content is what was approved, so there is no impact. Record it in `06-implementation.md`.
2. **staged2 → staged3 diff (verified).**
   - `oml review` lists only `SurveyTakerForm` changed: handler `OnSaveUserException`, Assign `Show Save Error`, End.
   - JSON export diff of `ImportSurveyTakersList`, `ImportSurveyTakerRow`, `SurveyTakersList` and `GetSurveyTakersTemplate`: 0 differences.
   - `SurveyTakerForm`: only the 2 new nodes.
   - `SurveyTakerImportOutcome`: `UseTranslations = true` and `Label` length 50 in staged3. **Correction to Review 1 F-06:** the same values are already in staged2 and in revision 1 (verified now with ModelQL: `UseTranslations: true`, `Label.Length: 50`). F-06 was a false finding: I relied on the developer's log line "Use Translations was not set" and did not read the property myself. The two `set` edits of `ui-3.spec.json` changed nothing. F-06 is closed, and the result is the same.
3. **F-01 on the model (verified).**
   - The handler `OnSaveUserException` catches `UserException`, with `abortTransaction: false` and `logError: false`. It runs `SaveErrorMessage = OnSaveUserException.ExceptionMessage` and then End. `Done` is not on that path, so the popup stays open.
   - The message is shown in `SaveErrorContainer` (inside `PopupContent`, `role="alert"`, visible when `SaveErrorMessage <> ""`). `Clear Save Error` is still the first node of `SaveOnClick`, so a new save clears the old message.
   - **Not silent:** the user always sees the exception's message. Database, communication and security errors are not `UserException`, so they still reach the module `OnException` (toast, logged) as before.
   - **No PII:** the messages that can reach this handler are fixed texts:
     - `SurveyTakerInvalid`: the BR3 rule texts.
     - `SurveyTakerEmailAlreadyExists`: "Email is already in this study."
     - `ValueDiscoveryNotFound`: "ValueDiscovery with identifier 'N' not found.", where N is the study Id the client already sent.
     - `ExerciseTypeNotFound`: "ExerciseType with name '<Site.ValueDiscoveryExerciseTypeName>' not found."
   - **INFO 3-1:** user exceptions raised inside `CVPCoreAuthentication_CS.CVPUserSetup` / `SetResource` were not read (that module is not in the scratchpad). The analyst already saw all these texts in the global toast before this change, so the handler adds no new exposure. Showing `ExerciseTypeNotFound` / `ValueDiscoveryNotFound` texts to the analyst is **acceptable**: they are configuration or Id messages, not secrets and not personal data. Wording is technical but rare.
   - **INFO 3-2:** with `Log Error = No`, these user exceptions are no longer written to the error log, whereas the global handler logged them. That is right for business-rule violations (duplicate, invalid). The cost is a small diagnostic loss for the configuration case (`ExerciseTypeNotFound`). Optional: `LogMessage` with a fixed text. Not required.
   - **Spec:** R4 scenario 2 is now met in the model ("message inside the popup, popup stays open, nothing created"). Runtime proof is TC-21 / TC-21b. Spec BR3 and R3 are unchanged.
4. **TrueChange and scope for the pair (verified).**
   - UI staged3: `validate` 0 errors and 25 warnings (= v528). `check --diff` vs v528 and vs staged2: 0 introduced.
   - `oml review` vs v528: 6 added, 5 changed, 0 risks. These are the touch-list elements of Review 1 plus the form handler, and nothing outside the touch list.
5. **References (verified).** In staged3, the `CVP_ValueDiscovery_CS` reference keys of `SurveyTaker_Validate` (`…*UxqyDMWWLkm2uOsucD1_hA`) and `SurveyTaker_NormalizeEmail` (`…*elnL8odAKEKRo_2midAaRQ`) are the keys in the published CS file. The `UserException` handler needs no producer reference.

## Open findings after Review 3
| # | Severity | Status |
|---|---|---|
| F-01 | MAJOR | **Fixed** (DC-1). TC-21 / TC-21b in Dev |
| F-02, F-05 | MAJOR / MINOR | **Closed, not applicable** (DC-1: platform limit) |
| F-03, F-07, F-08 | MINOR | Accepted by the developer (Review 2) |
| F-04 | MINOR | Fixed (Review 2) |
| F-06 | MINOR | **Closed: false finding**, already met in every revision |
| F-09, F-10, F-11, F-12, F-13, F-14, F-15 | INFO | Unchanged. F-11 confirmed by the developer. F-15: the reference refresh happens at install |
| INFO 3-1, 3-2 | INFO | Recorded above |

No BLOCKER or MAJOR is open.

## Verdict (a): INSTALL gate: **APPROVED** (UI `CVP_ValueDiscovery.staged3.oml`)
Install only this file, with sha256 `4ede6e8b…cab6`. The CS needs nothing more: v196 is published and verified.

## Verdict (b): PUBLISH gate: **APPROVED WITH COMMENTS**, on one condition
No Studio edit is left, so the approval can be given now. **The single condition: Review 3b (short) on the pulled copy, before the publish.** Steps:
1. Install, then the references refresh. `oml references` needs the developer's explicit yes for that exact command, as the team rule requires; it refreshes the references only. Then save in Studio.
2. `oml pull CVP_ValueDiscovery --out C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/ibd/slice1/r3/CVP_ValueDiscovery.merged.oml` (module open and saved). Send me the path and the sha256.
3. I check:
   - `oml export` of `ImportSurveyTakersList`, `ImportSurveyTakerRow`, `SurveyTakersList`, `SurveyTakerForm` and `GetSurveyTakersTemplate` equals staged3.
   - `SurveyTakerImportOutcome`: UseTranslations true, Label 50.
   - The site property is 200.
   - The CS reference keys equal the published v196 keys, and the (System) reference holds `CommitTransaction`, `LogMessage` and `ListClear`.
   - `oml review CVP_ValueDiscovery.oml <merged>` gives the same 6 added and 5 changed.
   - `validate` gives 0 errors and no warning beyond the 25 of v528, and `check --diff` 0 introduced.

   If all are equal, this verdict stands and the developer may publish. Any other difference needs a new review.

After the publish: `os-qa-tester` runs `05-test-plan.md`. TC-21 / TC-21b are now in scope, and TC-35 needs the developer's temporary build. Then the KB updates listed in `06-implementation.md`.

Corrections for `06-implementation.md`: F-06 was already met in revision 1 (the "not set" line was wrong). The Core was published before Review 3a (process note above).

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

---

# Review 3b (2026-12-10, os-reviewer)

## File reviewed (read only)
| File | What | sha256 (recomputed) |
|---|---|---|
| `slice1/r3/CVP_ValueDiscovery.merged.oml` | `oml pull` of the module open in Studio after installing staged3 and running `oml references CVP_ValueDiscovery` (tab not saved yet) | `83b8eec10ce05ee4ca1d6c7a169634f9daceaa733658ef75cdef7fedab6e5150` (matches) |
| `slice1/CVP_ValueDiscovery.staged3.oml` | Approved in Review 3 | `4ede6e8b8f7e463613db65d1684647a17821062577cf1e47c0fe47dfed3ccab6` |

## Checks (the Review 3 list)
| Check | Result |
|---|---|
| `oml export` of `ImportSurveyTakersList`, `ImportSurveyTakerRow`, `SurveyTakersList`, `SurveyTakerForm`, `GetSurveyTakersTemplate` equal to staged3 | **Identical** (5/5) |
| Structures `SurveyTakerImportRow`, `SurveyTakerImportItem`, `SurveyTakerImportSummary` and static entity `SurveyTakerImportOutcome` (`describe`) | **Identical** |
| `SurveyTakerImportOutcome`: UseTranslations, Label length | `true`, `50` |
| Site property `SurveyTakerImportMaxRows` | Default `200` |
| CS reference keys | `SurveyTaker_Validate` `…*UxqyDMWWLkm2uOsucD1_hA` and `SurveyTaker_NormalizeEmail` `…*elnL8odAKEKRo_2midAaRQ`, the same keys as in the published CS file (`post/CS_published.oml`) |
| References vs staged3 | Same set of references. The **only** metadata change is the `CVP_ValueDiscovery_CS` reference hash (`dbc6cde1…` → `0cc52ebf…`): the refresh now points at the published v196 instead of the staged file. The used signatures (names and keys) are unchanged, and (System) is unchanged (`CommitTransaction`, `LogMessage`, `ListAppend` still in its server actions). The file grew by about 290 KB from the refreshed reference signatures. **Harmless:** that is exactly what the refresh should do |
| `oml review staged3 → merged` | **0 changes** |
| `oml review v528 → merged` | 6 added, 5 changed, 0 risks (as expected) |
| `oml validate` | 0 errors, 25 warnings (= v528 baseline; the `hasWarnings: true` of `oml references` is these 25) |
| `oml check --diff` v528 → merged, staged3 → merged | 0 introduced in both |

Apart from the references refresh, nothing differs from staged3.

## Verdict: PUBLISH gate: **APPROVED WITH COMMENTS**
The developer may **save and publish** `CVP_ValueDiscovery` as it is open now.

Comments:
1. Save and publish **without any other edit**. The tab is unsaved, and what I reviewed is the pulled in-memory state. Any change before publishing needs a new review.
2. Accepted or open INFO items stay as recorded: F-03, F-07 and F-08 accepted; F-09, F-12 to F-15 INFO; INFO 3-1 and 3-2.
3. After the publish: `os-qa-tester` runs `05-test-plan.md`. TC-21 / TC-21b (form duplicate, message in the popup) and TC-35 (forced error, needs the developer's temporary build) are the key runtime proofs. Then the KB updates in `06-implementation.md` and the two log corrections from Review 3.

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

---

# Review 4 (2026-12-10, os-reviewer): hotfix h1, diagnostic logging for DEF-01

## Files reviewed (read only, scratchpad `slice1/h1/`)
| File | What | sha256 (recomputed) |
|---|---|---|
| `CVP_ValueDiscovery.v529.oml` | Baseline, published v529 | `b217ca5d79626b963456e1620ccff7a3b1cf1b838728cb6370ecc93d90bb2d8f` (matches) |
| `CVP_ValueDiscovery.h1.oml` | Staged hotfix | `88d8bb69eb30566b04b2b2a80d9c77db73bff218ad180fbfbc722e47e491b71e` (matches) |
| `h1.spec.json` | 2 edits: `set logError: true` on `OnImportException`; `setArgs Message` on `LogImportFailure` | not recomputed |

v529 is what Review 3b approved: `oml review r3/CVP_ValueDiscovery.merged.oml → v529` shows 0 changes.

## Checks
| Check | Result |
|---|---|
| `oml review v529 → h1` | 1 changed (`ImportSurveyTakersList`), 0 added, 0 removed, 0 risks. Items: `LogImportFailure` Message changed; `OnImportException` log error no → yes |
| Export diff of `ImportSurveyTakersList` | Exactly 2 lines: `logError: false → true`, and the Message is now `"ImportSurveyTakersList: the import stopped on an unexpected error: " + OnImportException.ExceptionMessage`. `abortTransaction: true` unchanged. `Assign Import Failure` unchanged, so the user-facing texts and the `IsFileRead` choice are unchanged. No other node changed |
| Other elements | `ImportSurveyTakerRow`, `SurveyTakersList`, `SurveyTakerForm`, `GetSurveyTakersTemplate`: exports identical. The 3 structures and `SurveyTakerImportOutcome`: identical. Site property still 200 |
| Expression | `OnImportException.ExceptionMessage` is the handler's Text output, and Text + Text concatenation is valid. `validate` shows 0 errors, so the name resolves |
| TrueChange | `validate` h1: 0 errors and 25 warnings (= v529). `check --diff` v529 → h1: 0 introduced |
| Docs | `06-implementation.md` revision 4, `02-design.md` Note DC-1b and the `04-tasks.md` note describe exactly this change and match the model |

## Findings
| # | Severity | Area | Finding | Fix / condition |
|---|---|---|---|---|
| R4-1 | MINOR | Security (§6) / design conformance | The exception text now goes to two Service Center logs: the Error log (Log Error = Yes, with stack) and the General log (`LogMessage`). A parser or database error can echo cell values (names or e-mails from the file) or a truncated value. This conflicts with design §7 ("no exception message of a database error"; the Excel read exception "by type only") and ADR-02 ("Not logged: exception messages"). Note DC-1b calls it "not a design change"; it is a **temporary deviation** from §7 and ADR-02. | Acceptable **in Dev, temporarily**, for diagnosis, with these conditions: (1) while it is active, import only test files with fictional data (`example.invalid`, as in the test plan); (2) the **DEF-01 fix must remove it**: Log Error back to No, and either the fixed text again or the exception *type* only, which is the design. That fix gets a new review; (3) **this build is not deployed beyond Dev** (Pre-prod/Prod) with the exception text in the logs; (4) reword DC-1b as "temporary deviation from design §7 / ADR-02, to be reverted with the DEF-01 fix". |
| R4-2 | INFO | Logging | Log Error = Yes alone already writes the message and the stack to the Error log. The extra text in `LogMessage` duplicates it. | Fine for the diagnosis. In the revert, both go back. |
| R4-3 | INFO | Diagnosis tip | The handler covers the **whole** action. When `IsFileRead` is False, the user sees the BR2 file-error text both when the Excel node fails **and** when anything before it fails (the 3 aggregates of steps 1 to 3). The new log separates the two. | Read the logged message and stack before assuming the Excel node is the cause. |

No BLOCKER or MAJOR.

## Verdict: install gate: **APPROVED WITH COMMENTS** (install `CVP_ValueDiscovery.h1.oml`, sha256 `88d8bb69…b71e`)
Conditions: R4-1 (1) to (4). `oml install` still needs the developer's explicit yes. The publish needs no further review when the merged copy equals h1 (`oml review h1 → merged` shows 0 changes).

**Yes, I want the diagnostic log removed again** as part of the DEF-01 fix: the fixed text or the exception type only, and Log Error = No. It must not be deployed beyond Dev.

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

---

# Review 5 (2026-12-10, os-reviewer): DEF-01 fix, hotfix h4 (task 1.8, design v0.3.1 DC-3, ADR-03)

## Files reviewed (read only)
| File | What | sha256 (recomputed) |
|---|---|---|
| `slice1/h3/CVP_ValueDiscovery.h4.oml` | Staged fix | `30edebebbd7147aea2d1188fb20d1d886d464d1e3e238fa643629439aa986020` (matches) |
| `slice1/h2/CVP_ValueDiscovery.v530.oml` | Baseline, published v530 (= h1 of Review 4: `oml review h1 → v530` shows 0 changes) | `f82df05bc821c25e03c6558fcac444d3bce8ab939a42fc9be0f3af2a44f53521` |
| `slice1/h1/CVP_ValueDiscovery.v529.oml`, `ibd/VD_525.oml`, `ibd/CVP_ValueDiscovery.oml` (v528) | References for the Excel node and the logging | as in earlier reviews |

## Checks
| Check | Result |
|---|---|
| `oml review v530 → h4` | 1 added (`ReadSurveyTakersFile`), 1 changed (`ImportSurveyTakersList`), 0 removed, 0 risks (as claimed) |
| `validate` / `check --diff` | 0 errors, 25 warnings (= v530); 0 introduced |
| Excel node | `ReadSurveyTakersFile/ParseFile`: `DataType = 2UmDmepsh0WSfJ_D1JexCA*p_m5rBgvFbY4Wz3SiDlhIg` (`List of SurveyTaker Record`), the **same key** as the node in v525 and v528, which imported files in Dev. v530's failing node had `…*qHDo48__vn+S5fWk5pdmMg` (the structure). `SheetName` is empty (first sheet) and `FileContent = File`, as in v525. Its `Target` key is new: it is the node's own copy, and `validate` resolves it |
| Helper `ReadSurveyTakersFile` | Private. Input `File` (mandatory). Output `Rows: List of SurveyTakerImportRow`. 1 local, `Row`. Flow: `ParseFile` → For Each → Assign `Row.Name/Email/Title = ParseFile.Current.SurveyTaker.Name/Email/Title` → `ListAppend(Rows, Row)`. **No exception handler** (DC-3), so a read error reaches `OnImportException`. **Only the 3 attributes leave the helper**: no mass assignment, and Id, status, foreign keys and audit fields read from a file are never used. No unused input or local (the unused `ValueDiscoveryId` was deleted with the developer's yes, rev 7). Name is VerbNoun, and the action and output have descriptions |
| `ImportSurveyTakersList` vs v529 (the approved, published logic) | Export diff is exactly: `Template Has Questions?` → `ReadRows` (call `ReadSurveyTakersFile(File)`) instead of the node, `File Has Rows?` = `ReadRows.Rows.Length > 0`, `NormalizeRows` over `ReadRows.Rows`, `Trim Row` reads `ReadRows.Rows.Current.*`. **Everything else is identical to v529:** BR6 checks first, `Mark File Read` after the read, trim and drop of empty rows, `HasEmail` → BR2 text, no-data-rows texts, row limit (site property, still 200), validation before save, in-memory duplicates, `ImportSurveyTakerRow` (per-row commit, ADR-02), item tally and BR5 data row number, every message text |
| Logging (Review 4, R4-1) | `OnImportException`: `logError: false`, `abortTransaction: true`. `LogImportFailure` Message = `"ImportSurveyTakersList: the import stopped on an unexpected error."` with no `ExceptionMessage`, exactly as in v529. **R4-1 condition (2) is met: the diagnostic log is removed** |
| Unreadable file | The exception is raised in the helper, so `IsFileRead` is still False and the user gets the single BR2 text. Unchanged |
| Other elements | `ImportSurveyTakerRow`, `SurveyTakersList`, `SurveyTakerForm`, `GetSurveyTakersTemplate`, the 3 structures, the static entity and the site property: exports or describe identical to v530. No widget changed, so no inline style was added |
| Spec BR behaviour | Trim happens once, in `Trim Row` (as before). Rows empty after trimming are dropped by `Row Not Empty?`, and a header-only file gives `ReadRows.Rows` empty → `The file has no data rows.` (TC-09). Lengths: the entity record does not truncate in memory. Evidence: in v528 (same node type) a 60-character Title reached the database and failed there (UAT-04 H4), so `SurveyTaker_Validate` still sees the full value (TC-11, TC-13) |

## Findings
| # | Severity | Area | Finding | Fix / condition |
|---|---|---|---|---|
| R5-1 | MINOR | Spec conformance | With the entity read, **spec BR2 "Other headers are ignored" no longer holds**. A column whose header matches a non-text `SurveyTaker` attribute and holds text (for example `Business Unit` = `Bank`) fails the whole file with the BR2 text (design R10, UAT-04 H7). SCR-9 is still open, and the spec is still v0.5. Not an install blocker: template-made files are not affected, and v528 behaved the same. But team rule 3 (spec is the source of truth) asks for a decision | Before the feature is "done" (DoD): the analyst puts SCR-9 into spec v0.6 with the PO's and the developer's approval, **or** the developer and the PO record R10 as an accepted known limit. Run TC-10b/c/d/e |
| R5-2 | INFO | Docs | `02-design.md` DC-3 and D1, the ADR-03 implementation note and the coordinator's brief say the helper copies **trimmed** values. The model copies the values **as read**, and `ImportSurveyTakersList.Trim Row` trims them (behaviour identical; the helper description says "text as read", which is correct) | Change "copies `Trim()` of …" to "copies Name, Email, Title as read (trimmed in `NormalizeRows`)" in DC-3 and the ADR-03 note |
| R5-3 | INFO | Runtime risk | The fix rests on one fact: a copied node with the v525 DataType key behaves like v525. oml cannot show that. The h2 build (oml-made `List of SurveyTaker Record`) is suspected to fail although it has the same type name, so the copied node is the only evidence-backed route | Runtime proof after the publish in Dev: **TC-01 (UAT-04 F1 file) and TC-09** first. If TC-01 fails, stop and roll back to v529 behaviour (republish v529, or v528 if needed). Then TC-02 to TC-10e, TC-11 to TC-16, TC-17/18, TC-22 to TC-26, TC-31 to TC-34 (the QA re-run of every FAIL/INCONCLUSIVE/BLOCKED case) |
| R5-4 | INFO | Maintainability | The helper's input `File` has no description. Not required for a private action | Optional |
| R5-5 | INFO | Design R12 | The record definition is the CS entity, so a future text attribute on `SurveyTaker` could match a user column. Only the 3 attributes are copied, so it can only add a type failure, never data | Recheck R10 when `SurveyTaker` changes (already in design R12) |

No BLOCKER or MAJOR.

## Verdict: install gate: **APPROVED WITH COMMENTS** (install `CVP_ValueDiscovery.h4.oml`, sha256 `30edebeb…6020`)
`oml install` and `oml references` each need the developer's explicit yes.

**Publish in Dev:** allowed on one condition, as in Review 3b. After install, the references refresh and saving, `oml pull CVP_ValueDiscovery --out …/slice1/h3/CVP_ValueDiscovery.merged-h4.oml` must show `oml review h4 → merged` = 0 changes and the same `ParseFile` DataType key (**Review 5b**, short). No other condition before publishing, because the runtime proof can only happen in Dev.

**Before "done":** TC-01 and TC-09 pass (if TC-01 fails, roll back as in R5-3), the QA re-run is complete, and R5-1 is decided. R5-2 docs fixed.

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

---

# Review 6 (2026-12-10, os-reviewer): DEF-02, the diagnostic log left in v531 (hotfix h5)

## Files reviewed (read only, scratchpad `slice1/h3/`)
| File | What | sha256 (recomputed) |
|---|---|---|
| `CVP_ValueDiscovery.v531.oml` | Baseline, published v531 | `e15143a041bd7247c9e9d95ed8bd86092be499e17ec0defe29573b01e8cec638` |
| `CVP_ValueDiscovery.h5.oml` | Staged fix | `d7427a4ed7197127a68b3ac2d9000b6122b3ac96cb3e70855a78606eabb0d177` (matches) |
| `CVP_ValueDiscovery.h4.oml` | Approved in Review 5 | `30edebebbd7147aea2d1188fb20d1d886d464d1e3e238fa643629439aa986020` |

## Checks
| Check | Result |
|---|---|
| DEF-02 confirmed | `oml review h4 → v531`: 1 changed (`ImportSurveyTakersList`): `OnImportException` log error no → yes and `LogImportFailure` Message 68 → 106 characters. The publish of h4 kept the h1/v530 handler, so the Review 5 condition (pulled copy = h4, Review 5b) was **not** met before that publish |
| `oml review v531 → h5` | 1 changed (`ImportSurveyTakersList`): exactly those 2 items reversed. 0 added, 0 removed, 0 risks |
| `oml review h4 → h5` | **0 changes**. Export of `ImportSurveyTakersList`, `ReadSurveyTakersFile`, `ImportSurveyTakerRow`, `SurveyTakersList`, `SurveyTakerForm` and `GetSurveyTakersTemplate`: identical to h4 |
| Handler | `OnImportException`: `logError: false`, `abortTransaction: true`. `LogImportFailure` Message = `"ImportSurveyTakersList: the import stopped on an unexpected error."` (no `ExceptionMessage`) |
| Excel node | `ParseFile` DataType `2UmDmepsh0WSfJ_D1JexCA*p_m5rBgvFbY4Wz3SiDlhIg` (= v525), `SheetName` empty, `FileContent = File` |
| TrueChange | `validate` 0 errors, 25 warnings. `check --diff v531 → h5`: 0 introduced |
| R5-2 docs | Corrected now: `02-design.md` (v0.3.1 row and DC-3) and `adr/03` (implementation note) say the helper copies the values **as read** and `NormalizeRows` trims them. The v0.3 lines that describe the overall copy as "trimmed" stay, because they are true for the flow as a whole. R5-2 is closed |

## Findings
| # | Severity | Finding | Fix / condition |
|---|---|---|---|
| R6-1 | MINOR (process) | DEF-02 happened because v531 was published without the Review 5b check of the pulled copy. While v531 is live in Dev, an import failure writes the exception text to the Service Center Error and General logs (Review 4, R4-1). | (1) **Before this publish:** after install, merge and save, `oml pull CVP_ValueDiscovery --out …/slice1/h3/CVP_ValueDiscovery.merged-h5.oml`, then `oml review h5 → merged` must show **0 changes** and the export must show `OnImportException` `logError: false` with the fixed text. Otherwise do not publish. (2) In the Compare-and-Merge, take the **installed (h5) side** for `ImportSurveyTakersList`. (3) R4-1 (3) still holds: v531 must not leave Dev. Any Dev log entries since v531 are test data only (fictional), so nothing to clean. If an import used real data, the developer reviews those entries |

No BLOCKER or MAJOR.

## Verdict: install gate: **APPROVED WITH COMMENTS** (install `CVP_ValueDiscovery.h5.oml`, sha256 `d7427a4e…0d177`)
Condition before the publish: R6-1 (1) and (2). `oml install` and `oml references` each need the developer's explicit yes. After the publish, QA re-checks DEF-02 (an export of the published version shows `logError: false`) and continues with TC-01 / TC-09 (Review 5, R5-3).

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

---

# Review 7 (2026-12-10, os-reviewer): slice 2, clean template (task 2.1, R1 / BR1)

## Files reviewed (read only, scratchpad `slice2/`)
| File | What | sha256 (recomputed) |
|---|---|---|
| `CVP_ValueDiscovery.v532.oml` | Baseline, published v532 (`oml review h5 → v532` shows 0 changes, so it is the h5 of Review 6) | `ed628e83f77e9da3a0e3477f3b2f882f646b183a867fe361f0cceb7e76c23454` (matches) |
| `CVP_ValueDiscovery.s2.oml` | Staged | `8ea835341527fe3b7a85288d0d9e6143cce587cf414143a8946f934e8962246d` (matches) |

## Checks
| Check | Result |
|---|---|
| `oml review v532 → s2` (light diff) | 1 changed (`GetSurveyTakersTemplate`), 0 added or removed, 0 risks. Items: aggregate `GetSurveyTakers` and node `RecordListToExcel1` removed; locals `TemplateRows` (List of `SurveyTakerImportRow`) and `ExampleRow` added, both with descriptions; `SetExampleRow1/2` and `AppendExampleRow1/2` added; `ExportTemplate` (RecordListToExcel on `TemplateRows`) added; `Assign1` now `DataFile = ExportTemplate` |
| `validate` / `check --diff` | 0 errors, 25 warnings (= v532); 0 introduced |
| **No personal data (full check)** | The flow of `GetSurveyTakersTemplate` (export) is only Assign, ListAppend, RecordListToExcel and Assign. **No aggregate, SQL or server call** remains, and nothing reads `SurveyTaker` or any other entity. The only data written are the two literal rows `Alex Example` / `alex.example@example.invalid` / `Operations Manager` and `Sam Sample` / `sam.sample@example.invalid` / `IT Director`: fictional and on the reserved `.invalid` domain. This closes the data leak of v528 to v532, where the template exported the first real survey taker (`GetSurveyTakers`, max 1). BR1 is met |
| Attribute selection | `ExportTemplate.AttributeSelection` = {`Name`, `Email`, `Title`}: exactly the 3 attributes, none other (ModelQL; the reader returns them in a different order on each query, so it is an unordered set). The baseline selection was `SurveyTaker.Title/Name/Email` |
| **Consumers (full check)** | The only caller is `SurveyTakersList.GetSurveyTakersListTemplate` (`oml find`): `GetSurveyTakersTemplate` → `Download1` (`fileContent = GetSurveyTakersTemplate.DataFile`, file name `"SurveyTakersTemplate.xlsx"`). Signature unchanged (no input, output `DataFile: Binary Data`). `SurveyTakersList` export identical to v532 |
| Node type risk | `RecordListToExcel` takes its columns from the record list. A list of a **structure** is a supported source in O11 (entity or structure records). The same module already exports a structure-typed list: `RecordListToExcel1` over `DataExtractionStructure` (*inferred from the name and its selection; not opened further*). This is not the DEF-01 problem: that node had a DataType key of its own, while this one has none. Proven by the first download (TC-40) |
| Column order | oml can neither set nor read the stored order (rev 11). The import matches headers **by name** (spike T0, ADR-03), so any order still imports: TC-42 round trip. **Risk is cosmetic only** for R1 ("headers Name, Email, Title"). The developer requires Name, Email, Title, and TC-40 checks it |
| Docs | Design section 4 (file name note `SurveyTakersTemplate.xlsx`), TC-40 (same name), `06-implementation.md` revisions 10 and 11, and `04-tasks.md` 2.1 match the model |

## Findings
| # | Severity | Finding | Fix / condition |
|---|---|---|---|
| R7-1 | INFO | Header order is unknown until runtime (see above). If TC-40 shows another order, the manual reorder in Studio (rev 11) **is a model change**: it needs a short re-review of the pulled copy (only `ExportTemplate`'s selection order changed) before that publish | As stated |
| R7-2 | INFO | `GetSurveyTakersTemplate` has no description (private, existing; not required) | Optional: "Builds the import template: headers Name, Email, Title and two fictional rows on example.invalid; reads no data." |
| R7-3 | INFO | The example names and domain are literals. Design section 4 accepts them as file content, not business values | None |

No BLOCKER or MAJOR.

## Verdict: install gate: **APPROVED WITH COMMENTS** (install `CVP_ValueDiscovery.s2.oml`, sha256 `8ea83534…246d`)
Conditions:
1. `oml install` and `oml references` each need the developer's explicit yes.
2. **Before the publish:** after install, merge and save, `oml pull CVP_ValueDiscovery --out …/slice2/CVP_ValueDiscovery.merged-s2.oml`. Then `oml review s2 → merged` must show **0 changes** (keep the installed side for `GetSurveyTakersTemplate`; see DEF-02).
3. After the publish, smoke test first: **TC-40** (file name, exactly the 3 headers, **order Name, Email, Title**, 2 fictional rows, no real data), then **TC-41** and **TC-42** (round trip through `ParseFile`; needs a study with a default template). On a wrong order, follow R7-1.

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

# CIV-35 — Customer story talk track: back-office field (Part 1) — Spec (lite, with technical design)

Status: Draft, awaiting approval by the developer (Paulo Resende) and the PO (Desiree Koh)
Version: 0.1
Approved by: not yet
Source card: card.md (2026-12-15, status "Ready for review"; all questions Q1–Q17 answered)
Path: Lite (spec and design in one file; approvals, review and tests still apply)

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-15 | First draft from the card (os-analyst, KB level only, live model not inspected) | pending |
| 0.1 (design) | 2026-12-15 | Section 13 "Technical design (lite)" filled in by os-architect from the published Dev model (CVP_CustomerStory_CS v129, CVP_CustomerStory_BL v91, CVP_CustomerAdvocacy v588); ADR-01 to ADR-03 in `../../adr/`. Requirements, ACs and BRs unchanged | pending (developer) |

## 1. Context & Goal
Sellers present customer stories as PowerPoint slides, but a story has no place for the talk track (what to say when presenting it); each presenter writes their own, so the message varies (request: Di He, 2026-09-22, Project Solstice).

Goal of Part 1: a back-office user can write, edit and clear one talk track per customer story, stored once, in one place, ready for the PPT in Part 2 (separate card, starts after the technical spike by Paulo).

Success measure (Part 1): a talk track saved on a story is shown unchanged (same text, same line breaks) when the story is reopened. Adoption: the Customer Advocacy team writes 10 talk tracks before Inspire (Inspire date to confirm, non-blocking).

## 2. Scope (in / out)
In scope:
- A "Talk track" text field on the Story tab of the "Edit Customer Story" popup (Customer Advocacy > Backoffice > Customer Stories): view, add, edit, clear.
- Plain text, up to 2048 characters, saved with the story and shown again on reopening.
- The field appears in the Backoffice only (Q16). Saving a story from the Account Hub must not erase an existing talk track.

Out of scope:
- Talk track in the generated or downloaded PPT (Part 2) and the spike on speaker notes vs a separate slide.
- Changing existing stories' content (they start with an empty talk track).
- Building anything to show the talk track in any list, in "Download Stories", Connected Insights, the REST API or any other app (see BR7).
- Creating an editor role or restricting who can edit stories (Q4, Q8).
- Showing the field in the Account Hub story popups (Q16).
- Q17 (may a talk track on an anonymised story mention the customer: yes) is carried to the Part 2 card.

## 3. Roles & Permissions
| Actor | Can |
|---|---|
| Back-office user (anyone who can open Customer Advocacy > Backoffice > Customer Stories; today any signed-in platform user, system role `Registered`) | View, add, edit, clear the talk track |
| Not signed in | Cannot open the editor: redirected to login, sees nothing of the story |

Decision (Q4, Q8, 2026-12-15): no new role. The known gap (no application roles, no server-side check in the Core wrappers; KB `cvp-app-customer-advocacy.md` §4 and §7) is accepted by the PO and not fixed by this card.

## 4. Requirements and acceptance criteria
Ids are added to the card's criteria only for traceability (R1-AC1 = first criterion of R1). Wording is the card's.

### CIV-35-R1 — Store and edit the talk track of a story
As a back-office user, I want to write, edit and clear a talk track on a customer story, so that it is stored with the story and ready for the PPT later.
- R1-AC1: Given a story has no talk track, when I open "Edit Customer Story" and the Story tab loads, then I see a "Talk track" field, empty.
- R1-AC2: Given I type a talk track of up to 2048 characters and save, when I reopen the story, then the field shows exactly the saved text, including line breaks.
- R1-AC3: Given a story has a talk track, when I clear the field and save, then reopening the story shows an empty field.
- R1-AC4: Given I save a story with an empty talk track, when I save, then it saves normally and no talk track message is shown.
- R1-AC5: Given story A has the talk track "X" and story B has none, when I open B, then the field is empty; and when I reopen A, then it still shows "X".
- R1-AC6: Given a story that existed before this release, when I open it, then the talk track is empty and its other fields are unchanged.
- R1-AC7: Given I open a story from the Account Hub "Success Stories" list, when the popup loads, then there is no "Talk track" field.
- R1-AC8: Given a story has a talk track, when someone edits and saves the story from the Account Hub, then the talk track is unchanged.
- R1-AC9: Given I am not signed in, when I open the story editor address, then I am sent to login and see nothing of the story.
- R1-AC10: Given I save a story with a talk track, when the save finishes, then the story's "updated by" and "updated on" show me and the current date/time (existing behaviour).

Business rules: BR1, BR3, BR4, BR5, BR6, BR8.

### CIV-35-R2 — Length and plain-text rules
As a back-office user, I want clear feedback when my talk track is too long, so that I never lose text silently.
- R2-AC1: Given I enter exactly 2048 characters, when I save, then the story saves and reopening shows all 2048 characters.
- R2-AC2: Given I enter 2049 characters, when I save, then I see the message "The talk track cannot be longer than 2048 characters." next to the field, and nothing is saved (reopening shows the previous values).
- R2-AC3: Given I enter text with line breaks, when I save, then each line break counts as one character towards the 2048.
- R2-AC4: Given I enter markup such as <b>x</b> or <script>alert(1)</script>, when I save and reopen, then the same characters are shown as plain text, not formatted and not executed.
- R2-AC5: Given I enter only spaces or blank lines, when I save, then the story saves with no talk track.

Business rules: BR2, BR3, BR9.

### CIV-35-R3 — (removed 2026-12-15)
Q14: the PO does not require the talk track to stay out of exports, APIs or the PPT. See BR7. The id is kept so references stay stable.

## 5. Business Rules
- BR1 — The talk track is optional; a story can be saved without one.
- BR2 — Maximum length: 2048 characters; line breaks count as characters. Over the limit, the save is blocked with a message; nothing is truncated.
- BR3 — Plain text only (no formatting); what is typed is shown back as typed.
- BR4 — One talk track per story.
- BR5 — Existing stories are not changed; their talk track starts empty.
- BR6 — The talk track is not shown in any stories list (Backoffice list, Customer Stories catalogue, Account Hub).
- BR7 — In Part 1 nothing is built to show the talk track outside the story editor. The PO does not require it to stay out of exports, APIs or the PPT (Q14), so no rule or test blocks it there. If an existing export or API shows it by itself, the developer reports it to the PO; it is not hidden without the PO's decision.
- BR8 — The talk track can be set on a story in any status.
- BR9 — A talk track with only spaces or blank lines is treated as empty.

## 6. Data Impact
- New: one optional text attribute (up to 2048 characters) on `CustomerStory` (CVP_CustomerStory_CS). Existing rows get no value (empty), no data migration (BR5).
- Free text that may mention customer people or companies: treat as internal content. No personal data is requested by the field. GDPR: no new personal-data category.
- Audit: existing `UpdatedBy` / `UpdatedOn` on save (R1-AC10). No separate history of talk track changes (not requested).
- Volume: about 10 stories before Inspire; no bulk load.

## 7. Integrations
None in Part 1. `CustomerStory` is read by about 11 apps (project CLAUDE.md); adding an attribute must not break them. Whether any consumer shows the new attribute by itself is a check for the design (BR7), not a requirement.

## 8. Non-functional
- Security: read and changed through the story editor only; nothing built to expose it elsewhere. Any signed-in user can open the Backoffice (accepted, Q8). Output shown as plain text, never as HTML (R2-AC4).
- Accessibility: visible label "Talk track"; the error message appears next to the field and is linked to it for screen readers.
- No inline styling (team rule); styles in a CSS class.
- Performance: no new server call per interaction beyond the existing save.

## 9. Slices (vertical, 1–2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected, from the KB, to be confirmed by the design) | Depends on | Size |
|---|---|---|---|---|---|
| S1 | R1 (AC1–AC10), R2 (AC1–AC5); BR1–BR9 | A "Talk track" text area on the Backoffice Story tab: type, save, reopen unchanged, clear, 2048 limit with message, markup shown as text, spaces-only treated as empty. Field hidden in the Account Hub popup and an Account Hub save keeps an existing talk track. | 1) `CVP_CustomerStory_CS` (new attribute on `CustomerStory`); 2) `CVP_CustomerAdvocacy` (Story tab of `CustomerStoryDetail`, validation, Account Hub safety) | none (Part 2 and the spike are separate) | M (proposal, for the developer to confirm) |

Publish order: `CVP_CustomerStory_CS` first, then `CVP_CustomerAdvocacy` (the UI references the new attribute). Between the two publishes the attribute exists but nothing shows it, which is harmless.

Split? Not recommended: an attribute without the field is not testable end to end, and the Account Hub safety (R1-AC7, AC8) belongs with the field because it is the same popup. Only if the design finds that Account Hub safety needs a change in `CustomerStory_CreateOrUpdate` or its callers (see "For the design"), split that part into S1b (Account Hub safety and its test) after S1, but then S1 must not be published to Dev users before S1b, or an Account Hub save could erase a talk track.

## 10. Assumptions
[ASSUMPTION — confirm] marks what the card does not state.
- A1 — [ASSUMPTION — confirm] "Back-office user" today means any signed-in platform user (KB, unverified in the live model; the card says the same).
- A2 — [ASSUMPTION — confirm] The "Talk track" text area goes full width below the "Offer" / "Case Study on Web" row (card: proposed, to be confirmed against the screenshot of the real Story tab).
- A3 — [ASSUMPTION — confirm] Trimming: spaces-only or blank-lines-only counts as empty (BR9); text with real content is saved as typed, including leading/trailing spaces. Whether leading/trailing whitespace of a non-empty text is trimmed is not stated; the AC "shows exactly the saved text" suggests no trimming.
- A4 — [ASSUMPTION — confirm] A line break counts as one character (R2-AC3); the browser may send CR+LF, so the design must count it as one (see "For the design").
- A5 — [ASSUMPTION — confirm] The model has no other story editor besides `CustomerStoryDetail` (the catalogue `CustomerStories` has unused New/Edit actions, KB §3).
- A6 — Facts from the KB (Dev, 2026-12-07) may be stale; the model wins and the design verifies it.

## 11. Open questions (non-blocking only)
| # | Question | Owner | Why it matters |
|---|---|---|---|
| OQ1 | Inspire date for the "10 stories" adoption measure (Q15) | PO | Only for the adoption measure; does not block development |
| OQ2 | Aha! IDs of the Part 2 card and the spike, and carry Q17 to Part 2 | Analyst / Paulo | Traceability; Q17 is not lost |
| OQ3 | Screenshot of the Story tab attached to the Aha! card (card section 11) | Analyst | Confirms A2 (layout) |

No blocking question. Decisions already taken (2026-12-15): Q4/Q8 no new role, any signed-in user; Q14 no requirement to hide the talk track from exports, API or PPT (R3 removed, BR7 softened); Q16 Backoffice only; Q17 yes, goes to the Part 2 card.

## 12. Traceability: acceptance criterion -> test idea
| AC | Rule | Test idea (given to os-qa-tester, not the final plan) |
|---|---|---|
| R1-AC1 | BR1, BR4 | Open a story without talk track: field present, empty |
| R1-AC2 | BR3 | Save 3 lines of text with a blank line; reopen: identical text and line breaks |
| R1-AC3 | BR1 | Clear a saved talk track, save, reopen: empty |
| R1-AC4 | BR1 | Save a story with the field empty: saved, no talk track message |
| R1-AC5 | BR4 | Story A "X", story B empty: open B (empty), reopen A ("X") |
| R1-AC6 | BR5 | Story created before the release: field empty, other fields equal to a pre-release snapshot |
| R1-AC7 | BR6 | Open a story from Account Hub "Success Stories": no "Talk track" field |
| R1-AC8 | — | Story with talk track: edit and save from the Account Hub; reopen in Backoffice: talk track unchanged (also test the other Account Hub entry points that open the same popup) |
| R1-AC9 | — | Open the editor address without a session: redirected to login, no story data |
| R1-AC10 | — | After save, UpdatedBy = me, UpdatedOn = now (±1 min) |
| R2-AC1 | BR2 | Exactly 2048 characters: saved, reopened with all 2048 |
| R2-AC2 | BR2 | 2049 characters: exact message next to the field, nothing saved (change another field too, reopen: previous values) |
| R2-AC3 | BR2 | 2047 characters plus 1 line break = 2048 saves; 2048 plus 1 line break = 2049 is blocked (also from a Windows browser, CR+LF) |
| R2-AC4 | BR3 | `<b>x</b>` and `<script>alert(1)</script>`: reopened as the same characters, no bold, no script run, no dialog |
| R2-AC5 | BR9 | Only spaces, only blank lines: saved with no talk track; reopened empty |
| BR7 | BR7 | Check in Dev whether "Download Stories" and the REST API show the attribute; report to the PO, no test blocks it |
| BR8 | BR8 | Save a talk track on a story in each status (Draft, Production, Deprecated, Anonymized...) |

## 13. Technical design (lite)
Author: os-architect, 2026-12-15. Status: Draft, for the developer's approval. Source: the **published Dev model**, read with `oml` (inspect / describe / find / query / export) on `CVP_CustomerStory_CS` v129, `CVP_CustomerStory_BL` v91 and `CVP_CustomerAdvocacy` v588 (these are the latest published versions per `oml studio versions`, 2026-12-15), plus `oml studio consumers` / `uses` / `versions` / `changes`. Nothing was changed. Where the KB disagrees, the model wins (13.10).

### 13.1 Touch list and publish order
| # | Module | Layer | Element | New / changed | Change |
|---|---|---|---|---|---|
| T1 | CVP_CustomerStory_CS | Core | Entity `CustomerStory` → attribute `TalkTrack` | New | Text, Length 2048, Is Mandatory = No, Default Value empty, Description "Plain-text talk track for presenting the story (CIV-35). Up to 2048 characters; line breaks stored as LF. Written only through CustomerStory_CreateOrUpdate." |
| T2 | CVP_CustomerStory_CS | Core | Server action `CustomerStory_CreateOrUpdate` (public) | Changed | At the start of the flow, before `New CustomerStory?`: normalise and validate `TalkTrack` (13.4); optionally the `Registered` check (13.7, ADR-03). **Signature unchanged.** Description updated. |
| T3 | CVP_CustomerStory_CS | Core | User exception `CustomerStoryTalkTrackTooLong` | New | Raised by T2 with the message "The talk track cannot be longer than 2048 characters." (name follows TC-OTHER-02: no `Exception` suffix) |
| T4 | CVP_CustomerAdvocacy | End-User | References to CVP_CustomerStory_CS | Changed | Refresh (`CustomerStory`, `CustomerStory_CreateOrUpdate`) |
| T5 | CVP_CustomerAdvocacy | End-User | Block `CustomerStoryDetail` | Changed | New input `CanEditTalkTrack` (Boolean, default False, not mandatory, description); new local `TalkTrack` (Text); `GetCustomerStoryByIdOnAfterFetch` sets `TalkTrack = CustomerStory.TalkTrack`; `OnInitialize` new-story branch sets `TalkTrack = ""`; new screen action `TalkTrackOnChange`; `ButtonSaveDetailOnClick` gets the talk track check and copy (13.4); Story tab gets a new Container `TalkTrackField` (13.6) |
| T6 | CVP_CustomerAdvocacy | End-User | Block `CustomerStoryList` (Backoffice) | Changed | The `CustomerStoryDetail` instance passes `CanEditTalkTrack = True` |
| T7 | CVP_CustomerAdvocacy | End-User | Style sheet of `CustomerStoryDetail` | Changed only if needed | Class `.talk-track-field` (top spacing with `var(--space-*)`), only if the default Container spacing does not match the rows above. No inline style. |
| — | CVP_CustomerAdvocacy | End-User | Block `AccountSuccessStories` (Account Hub) | **No change** | Keeps the default `CanEditTalkTrack = False` |
| — | CVP_CustomerStory_BL | Core | — | **No change** | Read: no action reads or writes the whole story record for output; nothing to touch |

Publish order: **1) CVP_CustomerStory_CS** (T1–T3), **2) CVP_CustomerAdvocacy** (T4–T7). One slice (S1); **no S1b is needed** (13.3). Between the two publishes the old Advocacy keeps working: the wrapper signature is unchanged and, as no talk track exists yet, nothing can be erased.

Dependency direction (no new reference, nothing upward or sideways):
```mermaid
flowchart TD
  Adv["CVP_CustomerAdvocacy (End-User)"] -->|"existing, strong: CustomerStory_CreateOrUpdate; weak: CustomerStory"| CS["CVP_CustomerStory_CS (Core)"]
  Adv -->|existing| BL["CVP_CustomerStory_BL (Core, unchanged)"]
  BL -->|existing| CS
```

### 13.2 Consumers and impact of the new attribute (answers items 2 and 7)
- `oml studio consumers CVP_CustomerStory_CS`: **21 modules in 12 applications** (Leadgen Value of AI, Connected Insights, CVP Core Automation, CVP App Backoffice, CVP Core Connected Insights, CVP App Customer Advocacy, CVP Core Customer Advocacy, CVP Core REST, CVP Core Value Framework, Backend Tools, CVP Service PowerPoint, Value Proposition of Use Case). `oml studio uses CustomerStory`: 1187 places in 20 modules (TokenAutomationCheck references it with 0 uses).
- `oml studio uses CustomerStory_CreateOrUpdate`: **only `CVP_CustomerAdvocacy`** references it, and the only call is `CustomerStoryDetail.ButtonSaveDetailOnClick`. Inside the producer, `CustomerStory_ToggleActive` also calls it (with the record read from the database), and `CustomerStory_ToggleActive` has **no consumer**. `CustomerStory` is Expose Read Only = Yes, so no other module can write it. **No other app can erase a talk track.**
- Adding a non-mandatory attribute to a public entity is a **weak-dependency** change: the 20 consumer modules show the reference as outdated in Service Studio but keep running; none has to be refreshed or republished. Only a consumer that wants to read `TalkTrack` refreshes (Part 2: `PowerpointGenerationService`). Burden: none for this card *(inferred from the platform's weak-reference rule; check that the LifeTime deploy plan does not flag the 20 consumers as blocking)*.
- Existing rows: the platform adds the column and existing rows read as empty text (`oml doc data-rules`: "a new attribute gets the type default in existing rows"). No default value and no migration are needed (BR5, R1-AC6).
- Entity **Update Behavior = Changed Attributes** (read from the model; not in the KB): `CreateOrUpdate` writes only the attributes changed in the record. This does not change the analysis below, because the record sent always carries the stored value.

### 13.3 Account Hub save does not erase the talk track (item 2, R1-AC8): no S1b
- `CustomerStoryDetail` has one input (`CustomerStoryId`) and is instantiated in two places only: `CustomerStoryList` (Backoffice screen `Backoffice`) and `AccountSuccessStories` (Account Hub screen `AccountHub`). The catalogue screen `CustomerStories` has the popup variables but **no instance** (A5 confirmed).
- `GetCustomerStoryByIdOnAfterFetch` assigns the **whole record** (`CustomerStory = GetCustomerStoryById.List.Current.CustomerStory`). In Reactive, an aggregate whose whole entity record is used fetches every attribute of that entity, so `TalkTrack` is loaded in both popups, and the save sends it back as it was.
- `CustomerStory_CreateOrUpdate` writes the whole record it receives (entity `CreateOrUpdate` with `Source = CustomerStory`); it does not fill or clear any attribute except the audit fields (TC-ACT-04).
- Design (ADR-02): the TextArea is bound to the local `TalkTrack`, and the save copies `TalkTrack` into `CustomerStory.TalkTrack` **only when `CanEditTalkTrack` is True**. In the Account Hub the record keeps the loaded value, so the wrapper writes it unchanged. The wrapper needs **no "keep the stored value" logic** and no new input, so no S1b.
- Constraint for the developer and the reviewer: keep the whole-record assignment in `GetCustomerStoryByIdOnAfterFetch`. If anyone changes it to attribute-by-attribute copies, the Account Hub save would send an empty talk track. R1-AC8 is the regression test.

### 13.4 Validation, line breaks, blank text, encoding (items 3, 4, 5; A3, A4)
Client (`CustomerStoryDetail.ButtonSaveDetailOnClick`, inside the existing `if isFormValid`, only when `CanEditTalkTrack`):
1. Blank check (BR9): if `Trim(Replace(Replace(Replace(TalkTrack, Chr(13), ""), Chr(10), ""), Chr(9), "")) = ""` then `TalkTrack = ""`. Spaces, tabs and line breaks only count as empty. Non-empty text is **not trimmed** (A3): leading and trailing spaces and line breaks are kept as typed.
2. Length (BR2): `Length(Replace(TalkTrack, Chr(13) + Chr(10), Chr(10))) > 2048` → `TextArea_TalkTrack.Valid = False`, `TextArea_TalkTrack.ValidationMessage = "The talk track cannot be longer than 2048 characters."`, and end **without any server call** (nothing saved, R2-AC2). The browser gives a textarea value with LF line breaks, so one line break = one character (R2-AC3); the CR+LF replacement only guards other paths.
3. Otherwise `CustomerStory.TalkTrack = TalkTrack`, then the existing save.
4. `TalkTrackOnChange` (TextArea On Change): `TextArea_TalkTrack.Valid = True`, then the same steps as `RequestSaveOnChange` (sets `IsSaved = False` so Save shows; calls `ValidateForm`). Without it, a change to the talk track alone would not enable Save (R1-AC3).
5. The TextArea is bound to the local Text variable (no length), and its **Max Length stays empty**, so the browser never cuts a paste silently (BR2: nothing truncated, and 2049 must be typeable to show the message).

Server (`CustomerStory_CreateOrUpdate`, first nodes, every caller):
1. Assign `CustomerStory.TalkTrack = If(<blank check as above>, "", Replace(CustomerStory.TalkTrack, Chr(13) + Chr(10), Chr(10)))`: blank → empty, CR+LF stored as LF, so stored length = counted length.
2. If `Length(CustomerStory.TalkTrack) > 2048` → raise `CustomerStoryTalkTrackTooLong` (Abort Transaction: nothing written). The client check catches this first; the server check is the backstop (os-standards §3/§5), shown by the module's existing global `OnException` as a feedback message.
3. Order: blank check before length (a blank-only text longer than 2048 saves as empty; see 13.11).
- The 2048 literal appears in these two places and matches the attribute length. There is no shared constant usable on both client and server in O11 (the `_CS` is a Service module). INFO-level, written in both descriptions.

Encoding (R2-AC4): the value is shown only in a `TextArea` widget (`form-control`), which renders plain text. No Expression, no `Escape Content = No` and no JavaScript shows the talk track anywhere in the three modules. Nothing new renders it elsewhere.

### 13.5 Where the attribute appears by itself (item 6, BR7: report to the PO, nothing hidden)
| Place | Shows `TalkTrack` by itself? | Evidence |
|---|---|---|
| Backoffice "Download List" (`CustomerStoryList.OnDownloadClick` → `GetCustomerStoryDownload`) | **Very likely yes**, as a new Excel column for every story | Server aggregate on `CustomerStory` + joins → `RecordListToExcel(GetCustomerStories.List)`; oml cannot read the node's attribute selection, so *inferred* |
| Backoffice "Download Stories" (`DownloadCustomerStoriesOnClick` → `GetCustomerStoriesForDownload`, Production only, max 65536) | **Very likely yes**, same reason | Same pattern; *inferred* |
| Backoffice and Account Hub popups (client payload) | Yes, sent to the browser in both (hidden in the Account Hub) | Whole-record aggregate (13.3). The same users can open the Backoffice anyway (Q8); up to 2048 characters, no payload concern |
| Story lists (`CustomerStoryList`, `CustomerStories`, `AccountSuccessStories`) | No | Client aggregates send only the attributes the widgets use (BR6 holds) |
| Connected Insights REST `CustomerStoriesGetActiveList` (`CVP_ExternalInterface`) | Expected no | The KB says payloads are built field by field into `*STRUCT` structures (TC-INT-01). *Unverified:* the module was not pulled for this design |
| Other consumers (`ConnectedInsights` 272 uses, `PowerpointGenerationService` 112, `DataExportTool` 80, ...) | Unknown | Only where a whole `CustomerStory` record is exported or serialised. *Unverified*; Part 2 refreshes `PowerpointGenerationService` anyway |
QA confirms the two downloads in Dev (13.9), and the developer tells the PO before the release (BR7).

### 13.6 UI structure, accessibility, styles (item 8, A2)
Story tab of `CustomerStoryDetail`, as read in the model: row 1 Title | Global | New; row 2 Description | Operation Size | Editorial Status; row 3 **Offer | Case Study on Web | Active Status**. A2 confirmed with one detail: row 3 also holds "Active Status".
- New 4th Container `TalkTrackField`, below row 3, full width, wrapped in an `If` on `CanEditTalkTrack` (not rendered in the Account Hub, R1-AC7).
- Inside it, same pattern as `DescriptionField`: `Label` "Talk track" with Target Widget = `TextArea_TalkTrack` (label linked for screen readers), `TextArea TextArea_TalkTrack` with style `form-control`, Variable = `TalkTrack`, Mandatory = No, On Change = `TalkTrackOnChange`.
- The error message uses the widget's built-in `Valid` / `ValidationMessage`, shown under the field. QA checks it is announced (`aria-invalid` and the message linked to the field). If it is not linked, the developer adds `aria-describedby` through the widget's attributes and a CSS class, not an inline style.
- **No inline style** on the new widgets. The neighbouring row containers already use inline padding (existing debt). They are not touched, so the team rule does not force moving them. If spacing is needed, use `.talk-track-field` in the block style sheet (which already uses kebab-case classes: `.import-account-popup`, `.select-account-popup`, `.logo-presentation`).
- Optional, not required by the spec: a visible character counter. Not designed. Ask the UX designer only if the PO wants it.

### 13.7 Security
- Roles: unchanged (Q4, Q8). Screens `Backoffice` and `AccountHub` require `Registered`; the platform checks the screen's roles for server calls made from them (R1-AC9).
- `CustomerStory_CreateOrUpdate` has **no server-side authorisation** (KB §7, BLOCKER under os-standards §6, accepted by the PO as out of scope). This card **changes** that wrapper, so `os-reviewer` will look at it. Recommended (ADR-03): add `CheckRegisteredRole(GetUserId())` at the start of the wrapper (raise the built-in Not Registered exception when false). This enforces on the server the level the spec chose ("any signed-in user"). It is safe, because its only callers are a `Registered` screen and the producer's unused `ToggleActive`. It does not create the editor role (still out of scope).
- IDOR: the story Id comes from the client, as it does today. The spec gives every signed-in user access to every story, so no ownership rule applies.
- No secrets, no new logging of the talk track.

### 13.8 Performance and data (item 7)
- `TalkTrack` Text(2048): above 2000, so the column is **NVARCHAR(MAX)** in SQL Server. It cannot be indexed (not needed) and cannot be shrunk to 2000 or less later. `StoryDescription` is already Text(2048), so this is an existing pattern. Kept on `CustomerStory` rather than a 1:1 entity (ADR-01).
- No new server call: validation runs on the client inside the existing save, and the server check is in the same wrapper call (§8 NFR met). About 10 stories with a talk track before Inspire; no bulk load, no migration, no timer.

### 13.9 Test hooks for os-qa-tester
- R1-AC7 / AC8: the popup in Account Hub > Success Stories must have no `TextArea_TalkTrack` in the DOM (the `If` does not render it). For AC8, the SQL Sandbox reads `CustomerStory.TalkTrack` for the test story before and after an Account Hub save (also change another field, and check `UpdatedOn` moved).
- R2-AC2 / AC3: type or paste 2049 characters (the textarea has no `maxlength`; check the attribute in the DOM). Also 2047 + 1 LF = 2048 saves, and 2048 + 1 LF is blocked. SQL: `LEN(TalkTrack)` = the counted length, and no `CHAR(13)` stored.
- BR9: only spaces, only line breaks, and spaces + tabs + line breaks → stored as an empty string (SQL). Non-empty text with leading and trailing spaces is stored with them (A3).
- R2-AC4: `<b>x</b>` and `<script>alert(1)</script>` shown as typed, no dialog, no console error.
- Accessibility: the label is linked to the textarea; the error is announced (axe + keyboard).
- Server backstop: not reachable from the UI. Cover it with a review of the flow, or a BDD test in a `_Tests` module if one exists (none today). Not a blocker.
- BR7 report: download "Download List" and "Download Stories" after the publish, and say whether a `TalkTrack` column appears (evidence for the PO).
- Regression: the existing story save (all fields), new story creation, and the Account Hub edit of a story.

### 13.10 Model vs KB (fixes for `os-developer` to apply with the feature)
| KB file | KB says | Model says (2026-12-15) | Fix |
|---|---|---|---|
| `01-data-model/CVP_CustomerStory_CS.md` | Header: last entity change 2026-08-03, source 2026-12-07 | CS published v128 (2026-12-08) and v129 (2026-12-10) by Giuliano da Silva; `CustomerStory` attributes unchanged | Add the versions; after CIV-35, add `TalkTrack` Text(2048) and `CustomerStoryTalkTrackTooLong` |
| same | Not stated | `CustomerStory` Update Behavior = Changed Attributes | Add it |
| same | "No validation and no role check" in the wrappers | True today; after CIV-35, `CustomerStory_CreateOrUpdate` validates `TalkTrack` (and checks `Registered` if ADR-03 is taken) | Update |
| same / `02-apps/cvp-app-customer-advocacy.md` | Not stated | `CustomerStory_CreateOrUpdate` has one external caller (`CVP_CustomerAdvocacy.CustomerStoryDetail`); `CustomerStory_ToggleActive` has none; the entity has 21 consumer modules in 12 apps | Add to the consumers line |
| `02-apps/cvp-app-customer-advocacy.md` §3 | Editor blocks used by "Backoffice and Account Hub popups" | Confirmed: `CustomerStoryList` and `AccountSuccessStories`; `CustomerStories` (catalogue) has no instance | Add the instance detail and the new `CanEditTalkTrack` input |
| project `CLAUDE.md` | "read by about 11 apps" | 12 apps incl. its own, 21 modules | Optional wording fix (project file) |

### 13.11 Risks, and spec points for the analyst (no requirement changed here)
| # | Risk / point | Severity | Mitigation / proposal |
|---|---|---|---|
| K1 | Account Hub erase if the whole-record load in `CustomerStoryDetail` is ever changed | MAJOR if it happens | Constraint in 13.3; R1-AC8 in the regression of `CVP_CustomerAdvocacy` |
| K2 | The talk track appears in the two Excel downloads (inferred) | INFO (BR7) | QA confirms; the developer tells the PO before the release |
| K3 | `CVP_CustomerStory_CS` was published twice by Giuliano da Silva after the KB date (v128, v129), with no feature folder in this repo | MINOR (coordination) | Before `oml apply`, re-run `oml studio versions CVP_CustomerStory_CS` and ask Giuliano whether he has unpublished work on it |
| K4 | Built-in validation message not linked for screen readers | MINOR | QA accessibility check; `aria-describedby` fallback (13.6) |
| K5 | Wrapper has no authorisation (pre-existing §6) and the reviewer may block on it | MAJOR for review | ADR-03 (developer decides) |
| S1 | BR9 order: is a blank-only text over 2048 characters "empty" (saved) or "too long" (blocked)? The design treats it as empty (BR9 before BR2) | INFO | Analyst to confirm or add a line to BR9 in v0.2; no code impact either way beyond the order |
| S2 | BR9 says "spaces or blank lines"; the design also treats tabs as blank | INFO | Confirm with the PO, or accept as a detail |
| S3 | A2: row 3 also holds "Active Status" | INFO | Wording only |
Overlap check: the only feature with `In development` text (VAL-64) is "Done in Dev" and touches `UseCaseValueProposition` only. No other open feature touches the three modules. **No overlap.**

ADRs: [01](../../adr/01-talk-track-as-attribute-on-customer-story.md) attribute on `CustomerStory`, [02](../../adr/02-backoffice-only-talk-track-via-block-input.md) Backoffice-only field and write through a block input (no wrapper change for the Account Hub, no S1b), [03](../../adr/03-registered-check-in-customer-story-wrapper.md) `Registered` check in the wrapper (proposed, developer decides).

### 13.12 Observed conventions (os-architect, from this design)
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Actions | `<Entity>_CreateOrUpdate` with `New <Entity>?` audit stamping; `_ToggleActive` reads the record then calls `_CreateOrUpdate`; output named `<Entity>ID` (upper-case D) | CVP_CustomerStory_CS → CustomerStory_CreateOrUpdate, CustomerStory_ToggleActive | 2/2 read | Matches TC-ACT-01 / TC-ACT-04 (output spelling `ID` is an inconsistency against `<Entity>Id`) |
| UI | Form field = Container named `<Field>Field` + Label with Target Widget + widget named `<Type>_<Attribute>` (`Input_Name`, `TextArea_StoryDescription`, `Switch_Global`, `DropdownStatus`) | CVP_CustomerAdvocacy → CustomerStoryDetail | ~9/11 widgets (dropdowns without underscore) | New (weak, one block) |
| UI | Popup editor blocks fire a mandatory `Done` event; parent toggles `Toggle<Block>Popup` and refreshes its list | CustomerStoryList, AccountSuccessStories, CustomerStories → CustomerStoryDetailDone | 3/3 | Matches TC-UI-03 (popup toggle) partly |
| Entities | Entity Update Behavior "Changed Attributes" | CVP_CustomerStory_CS → CustomerStory | 1 entity read | New (unverified across modules) |

### For the design (facts the architect must verify in the real Dev model)
1. Shared popup: `CustomerStoryDetail` is opened from the Backoffice and from the Account Hub "Success Stories" list. How does the block know where it was opened from (an input, a different parent), so the field can be hidden in the Account Hub (R1-AC7)?
2. Unfilled attributes: how does `CustomerStory_CreateOrUpdate` (CVP_CustomerStory_CS) treat an attribute the caller does not fill? Is the whole record written (a talk track not loaded by the Account Hub caller would be overwritten with empty) or only the filled ones? Check every caller of the wrapper (11 consumer apps, not only CVP_CustomerAdvocacy) so none erases a talk track (R1-AC8).
3. Where the 2048 limit is validated (UI, wrapper, or both), where the message appears, and how the count treats line breaks (CR+LF vs LF) (R2-AC2, AC3). Note the platform Text(2048) limit is not a substitute for the message: nothing may be truncated (BR2).
4. Plain-text escaping: confirm the field and every place that shows it escape the content (no Expression with Escape Content = No, no JavaScript building HTML) (R2-AC4).
5. Spaces-only handling (BR9) and where it is applied.
6. Whether "Download Stories" (entity-based Excel aggregates), the Connected Insights REST (`CVP_ExternalInterface`) or any consumer show the new attribute by themselves (whole-entity outputs, structures built from the entity). Report to the PO, do not hide (BR7, Q14).
7. Any other place where the whole `CustomerStory` record is returned to the client or copied (exposure, size of the payload).
8. Layout: confirm the Story tab layout and labels against the real screen (A2), and that no inline style is used.
9. Touch list against the other features in `Development` status, and `oml studio versions` for newer publications of both modules before editing.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | KB-level read only; the live model was not inspected. `CustomerStory` follows TC-ENT-02 (audit attributes), TC-ENT-05 (public, read only) and TC-ACT-01 (`CustomerStory_CreateOrUpdate`) per the KB | CVP_CustomerStory_CS → CustomerStory | n/a | Matches TC-ENT-02, TC-ENT-05, TC-ACT-01 |

# CIV-35 — Customer story talk track: back-office field (Part 1)

| Field | Value |
|---|---|
| Project | Connected Insights Vault |
| Aha! card | CIV-35 (https://genesysvcoe.aha.io/develop/features/CIV-35) |
| Developer (owner) | Paulo Resende |
| Product Owner | Desiree Koh (confirmed by the developer, 2026-12-15) |
| Status | Card review |
| Path | Full |

## Card readiness (2026-12-15)
First check: NOT READY (os-analyst, mode A, KB-level only; live model not inspected). Blocking Q8 and Q9 raised.
Update 2026-12-15: answers to Q4, Q8–Q17 given by the developer in the conversation (to be recorded as agreed with the PO). Q14: the PO does not require the talk track to stay out of exports, APIs or the PPT, so R3 is removed and BR7 softened.
Verdict now: READY FOR DEV once the PO agreement is recorded and the card status is set to `Ready for dev` in Aha!. No blocking question left.
Consequences of the answers to carry into the spec and design:
- Q8 accepted: any signed-in user can edit the talk track (no role). Known gap in the KB (no application roles), not fixed by this card.
- Q16 = no: the field is shown only in the Backoffice. The `CustomerStoryDetail` popup is shared with the Account Hub "Success Stories" popups, so the design must hide the field there AND make sure saving from the Account Hub does not erase an existing talk track.
- Q15: the Customer Advocacy team writes the talk tracks, 10 stories before Inspire (date to confirm). No bulk load.
- Q14: no test blocks the talk track from appearing in "Download Stories", the REST API or the PPT. The developer still checks in Dev whether the entity-based download or REST show it by themselves and tells the PO; hiding it needs the PO's decision.
- Q17 = yes: moves to the Part 2 card (anonymised stories may mention the customer in the talk track).
To verify in Dev by the developer: Story tab layout and labels, whether the download aggregates output the whole entity, whether any action returns the whole `CustomerStory` to the client, the REST structure, who sees the Backoffice menu item, and how `CustomerStory_CreateOrUpdate` treats an attribute the caller does not fill.

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| (design not started) | | |

Expected, from the KB (inferred, not a design): `CVP_CustomerStory_CS` (new attribute on `CustomerStory`, published first), `CVP_CustomerAdvocacy` (Story tab of `CustomerStoryDetail`).

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|

## Overlap check
Not done yet (no design).

## Prod / Pre-prod reads
none

## Definition of Done
Filled in at the end (docs/definition-of-done.md).

---

## Card (to paste into Aha!)

```
FEATURE: CIV-35 — Customer story talk track: back-office field (Part 1)
PROJECT: Connected Insights Vault
PRODUCT OWNER: Desiree Koh
STATUS: Ready for review

1. CONTEXT
Sellers present customer stories as PowerPoint slides, but a story has no place for the talk track (what to say when presenting it). Each presenter writes their own, so the message varies. Requested by Di He on 2026-09-22 (Project Solstice).
This card is Part 1 only: store and manage the talk track in the back office. Putting it into the PPT is Part 2 (separate card) and starts only after the technical spike (separate task, Paulo).
Why now / priority / number of stories: [to be completed by the analyst — Q15].

2. GOAL & BUSINESS VALUE
A back-office user can write, edit and clear one talk track per customer story, so it is stored once, in one place, ready for the PPT in Part 2 and the same for every presenter.
How we know it worked (Part 1): a talk track saved on a story is shown unchanged (same text, same line breaks) when the story is reopened.
Adoption measure: [Q15] the Customer Advocacy team writes the talk tracks; 10 stories have one before Inspire [Inspire date to confirm].

3. USERS & ROLES
- Back-office user: anyone who can open Customer Advocacy > Backoffice > Customer Stories. Can view, add, edit and clear the talk track. [Q8, Q4: decided, no new role. Today this means any signed-in user; there is no editor role.]
- Not signed in: cannot open the editor.

4. SCOPE
In scope:
- A "Talk track" field on the Story tab of the "Edit Customer Story" popup (Customer Advocacy > Backoffice > Customer Stories): view, add, edit, clear.
- Plain text, saved with the story and shown again when the story is reopened.
- The field appears in the Backoffice only (Q16). Saving a story from the Account Hub must not erase an existing talk track.
Out of scope:
- Including the talk track in the generated or downloaded PPT (Part 2).
- The spike on PPT speaker notes vs a separate slide (separate task; Paulo).
- Changing existing stories' content; existing stories start with an empty talk track.
- Showing the talk track in any story list, in "Download Stories", in Connected Insights, the REST API or any other app (see BR7).
- Creating an editor role or restricting who can edit stories (decided, Q8 and Q4).
- Showing the field in the Account Hub story popups (Q16).

5. REQUIREMENTS
CIV-35-R1 — Store and edit the talk track of a story
  As a back-office user, I want to write, edit and clear a talk track on a customer story, so that it is stored with the story and ready for the PPT later.
  Acceptance criteria:
  - Given a story has no talk track, when I open "Edit Customer Story" and the Story tab loads, then I see a "Talk track" field, empty.
  - Given I type a talk track of up to 2048 characters and save, when I reopen the story, then the field shows exactly the saved text, including line breaks.
  - Given a story has a talk track, when I clear the field and save, then reopening the story shows an empty field.
  - Given I save a story with an empty talk track, when I save, then it saves normally and no talk track message is shown.
  - Given story A has the talk track "X" and story B has none, when I open B, then the field is empty; and when I reopen A, then it still shows "X".
  - Given a story that existed before this release, when I open it, then the talk track is empty and its other fields are unchanged.
  - Given I open a story from the Account Hub "Success Stories" list, when the popup loads, then there is no "Talk track" field.
  - Given a story has a talk track, when someone edits and saves the story from the Account Hub, then the talk track is unchanged.
  - Given I am not signed in, when I open the story editor address, then I am sent to login and see nothing of the story.
  - Given I save a story with a talk track, when the save finishes, then the story's "updated by" and "updated on" show me and the current date/time (existing behaviour).

CIV-35-R2 — Length and plain-text rules
  As a back-office user, I want clear feedback when my talk track is too long, so that I never lose text silently.
  Acceptance criteria:
  - Given I enter exactly 2048 characters, when I save, then the story saves and reopening shows all 2048 characters.
  - Given I enter 2049 characters, when I save, then I see the message "The talk track cannot be longer than 2048 characters." next to the field, and nothing is saved (reopening shows the previous values).
  - Given I enter text with line breaks, when I save, then each line break counts as one character towards the 2048.
  - Given I enter markup such as <b>x</b> or <script>alert(1)</script>, when I save and reopen, then the same characters are shown as plain text, not formatted and not executed.
  - Given I enter only spaces or blank lines, when I save, then the story saves with no talk track.

CIV-35-R3 — (removed 2026-12-15: Q14, the PO does not require the talk track to stay out of exports, APIs or the PPT. See BR7.)

6. BUSINESS RULES
BR1 — The talk track is optional; a story can be saved without one.
BR2 — Maximum length: 2048 characters; line breaks count as characters. Over the limit, the save is blocked with a message; nothing is truncated.
BR3 — Plain text only (no formatting); what is typed is shown back as typed.
BR4 — One talk track per story.
BR5 — Existing stories are not changed; their talk track starts empty.
BR6 — The talk track is not shown in any stories list (Backoffice list, Customer Stories catalogue, Account Hub).
BR7 — In Part 1 nothing is built to show the talk track outside the story editor. The PO does not require it to stay out of exports, APIs or the PPT (Q14), so no rule or test blocks it there. If an existing export or API shows it by itself, the developer reports it to the PO; it is not hidden without the PO's decision.
BR8 — The talk track can be set on a story in any status.
BR9 — A talk track with only spaces or blank lines is treated as empty.

7. DATA & INTEGRATIONS
New data: one optional talk track text (up to 2048 characters) per customer story, saved with the story. No external system in Part 1.
Data protection: free text; it may mention customer people or companies, so treat it as internal content (no personal data is requested by this field).
Volume: about 10 stories before Inspire (Q15); no bulk load.

8. UI / UX
Screen: "Edit Customer Story" popup, Story tab (existing). The same popup is opened from the Account Hub, where the field must not appear (Q16). Add a "Talk track" text area, full width, below the "Offer" / "Case Study on Web" row (proposed; to be confirmed against the screenshot). Label "Talk track"; the error message appears next to the field and is linked to it for screen readers.
Reference: screenshot of the current Story tab (see 11).

9. NON-FUNCTIONAL
- Security: in Part 1 the talk track is read and changed through the story editor; nothing is built to expose it elsewhere (BR7). Today any signed-in user can open the Backoffice; accepted by the PO (Q8).
- Audit: the story's "updated by / updated on" is refreshed on save (existing behaviour).
- Accessibility: the field has a visible label and the error is announced with the field.

10. OPEN QUESTIONS
Q1 — Maximum length? — Owner: PO — Status: Answered: 2048 characters
Q2 — Plain or formatted text? — Owner: PO — Status: Answered: plain text
Q3 — One per story, or per language/audience? — Owner: PO — Status: Answered: one per story
Q4 — Which role may edit it? — Owner: PO — Status: Answered: decision, back-office users only, no new role (2026-12-15)
Q5 — Which back-office screen? — Owner: Analyst — Status: Answered: "Edit Customer Story", Story tab, Customer Advocacy > Backoffice
Q6 — Shown in the story list? — Owner: PO — Status: Answered: no
Q7 — Mandatory? — Owner: PO — Status: Answered: no, optional
Q8 — Today any signed-in user can edit stories (no role). Accept that, or restrict to named editors? — Owner: PO — Status: Answered: accept (2026-12-15)
Q9 — Confirm PO, Aha! ID and the repo project name — Owner: Analyst / Paulo — Status: Answered: ID CIV-35; PO Desiree Koh; project Connected Insights Vault (2026-12-15)
Q10 — Does "not in the list" cover all three lists? — Owner: PO — Status: Answered: yes (2026-12-15)
Q11 — Over 2048: block with the message "The talk track cannot be longer than 2048 characters."; line breaks count? — Owner: PO — Status: Answered: yes to both (2026-12-15)
Q12 — Applies to every story status? — Owner: PO — Status: Answered: yes (2026-12-15)
Q13 — Only spaces = empty? — Owner: PO — Status: Answered: yes (2026-12-15)
Q14 — Confirm it must not appear in any export, API, Connected Insights or PPT in Part 1 — Owner: PO — Status: Answered: not confirmed, no such requirement (2026-12-15). R3 removed; BR7 softened.
Q15 — Who writes the first talk tracks, how many stories, by when, adoption measure? — Owner: PO — Status: Answered: Customer Advocacy team, 10 stories before Inspire (Inspire date to confirm, non-blocking)
Q16 — Show the field in the Account Hub popup too? — Owner: PO — Status: Answered: no (2026-12-15)
Q17 — Part 2: may a talk track on an anonymised story mention the customer? — Owner: PO — Status: Answered: yes (2026-12-15); carry to the Part 2 card

11. ATTACHMENTS / LINKS
- Original card: "Customer Story Talk Track", Di He, 2026-09-22 (Project Solstice).
- Screenshot: Edit Customer Story, Story tab (value.genesys.com/CVP_CustomerAdvocacy/Backoffice). [attach the image to the Aha! card; the link points to PROD]
- Part 2 (PPT) and the spike with Paulo: separate cards [add the Aha! IDs].
```

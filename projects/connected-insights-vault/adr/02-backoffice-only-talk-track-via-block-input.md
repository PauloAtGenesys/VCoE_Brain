# ADR-02: Backoffice-only talk track through a `CanEditTalkTrack` input on `CustomerStoryDetail`; validation in the `_CS` wrapper
Status: Accepted — pending team review
Date: 2026-12-15   Decided by: Paulo Resende (developer), on approval of the design; proposed by os-architect   Feature: CIV-35

## Context
The story editor block `CVP_CustomerAdvocacy.CustomerStoryDetail` (input `CustomerStoryId` only) is used by the Backoffice (`CustomerStoryList`) and the Account Hub (`AccountSuccessStories`). The field must show only in the Backoffice (Q16, R1-AC7), and an Account Hub save must not erase the talk track (R1-AC8). Model facts (2026-12-15): the block loads the story with an aggregate and assigns the **whole record** to a local, so every attribute is loaded; it saves that record through `CVP_CustomerStory_CS.CustomerStory_CreateOrUpdate`, which writes the whole record it receives. The wrapper's only external caller is this block; `CustomerStory` is Expose Read Only. os-standards §3 asks the `_CS` wrapper to validate input.

## Options considered (with trade-offs)
| Option | Pros | Cons |
|---|---|---|
| A. **Boolean input `CanEditTalkTrack` (default False) on the block; field in an `If`; save copies the talk track into the record only when True; wrapper normalises and validates** (recommended) | One block, one save call; the Account Hub keeps the loaded value, so nothing can be erased without wrapper logic; default False is safe for any new instance; wrapper signature unchanged | Relies on the whole-record load staying (documented constraint, tested by R1-AC8) |
| B. Wrapper keeps the stored talk track unless told otherwise (new input, e.g. `UpdateTalkTrack`) | Protects against any caller | Changes a public action signature (strong dependency); cannot tell "cleared" from "not passed" without the extra input; not needed with a single caller |
| C. Dedicated wrapper `CustomerStory_SetTalkTrack(CustomerStoryId, TalkTrack)` and the generic wrapper never writes it | Clear write path | A second server call in every Backoffice save (spec §8), two transactions (partial save possible), more elements |
| D. Separate Backoffice copy of the block | No flag | Duplicates a 13-tab editor; changes drift |

## Decision
Option A, so no slice S1b. Details:
- Input `CanEditTalkTrack` (Boolean, default False); `CustomerStoryList` passes True; `AccountSuccessStories` is unchanged.
- The TextArea is bound to a local Text `TalkTrack` (no Max Length, so a paste is never cut), with the "Talk track" label linked to it.
- Client check in `ButtonSaveDetailOnClick` (blank → empty; length after CR+LF → LF over 2048 → message on the widget, no server call).
- Server backstop in `CustomerStory_CreateOrUpdate`: blank → empty, CR+LF stored as LF, length over 2048 → user exception `CustomerStoryTalkTrackTooLong` (naming TC-OTHER-02). Non-empty text is not trimmed.

## Consequences (positive, negative, follow-ups)
- Positive: one slice, two modules, no new reference, no signature change, no extra server call.
- Negative: the talk track is in the Account Hub client payload, hidden. The same users can open the Backoffice (Q8). The 2048 literal is in two places (client and server), because O11 has no shared constant here.
- Follow-up: when application roles come (KB open question), `CanEditTalkTrack` can be bound to a role check for the UX, with the server check in the wrapper.

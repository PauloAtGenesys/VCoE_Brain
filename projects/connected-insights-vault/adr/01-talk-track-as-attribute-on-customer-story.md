# ADR-01: The talk track is an attribute `TalkTrack` Text(2048) on `CustomerStory`
Status: Accepted — pending team review
Date: 2026-12-15   Decided by: Paulo Resende (developer), on approval of the design; proposed by os-architect   Feature: CIV-35

## Context
CIV-35 needs one optional plain-text talk track per customer story, up to 2048 characters (BR2, BR4). `CustomerStory` (CVP_CustomerStory_CS, Public, Expose Read Only) has 21 consumer modules in 12 applications, and 1187 places use it (`oml studio uses`, 2026-12-15). oml's data rules advise putting long texts in a 1:1 entity, because wide rows slow every update. A Text above 2000 becomes NVARCHAR(MAX), which cannot be indexed and cannot shrink back. `CustomerStory.StoryDescription` is already Text(2048). Part 2 (PPT) reads the talk track together with the story.

## Options considered (with trade-offs)
| Option | Pros | Cons |
|---|---|---|
| A. **Attribute `TalkTrack` Text(2048) on `CustomerStory`** (recommended) | One element; written by the existing wrapper; no join for Part 2; matches the spec's data impact; same pattern as `StoryDescription` | Up to 2048 more characters in every whole-record read (the editor popup, the Excel downloads); NVARCHAR(MAX) column |
| B. 1:1 entity `CustomerStoryTalkTrack` (Id = CustomerStory Identifier) with its own `_CreateOrUpdate` | Keeps the story row narrow; the talk track never travels in whole-record reads; it would not appear in the downloads | New entity, wrapper, delete rule and join; a second server call in the save (or a new `_BL` save action); more work in Part 2; out of proportion for about 10 stories with a talk track |
| C. Text(2000) to stay a normal column | Indexable, normal column | Breaks BR2 (2048); no need to index |

## Decision
Option A. Text, Length 2048, not mandatory, no default value, with a description. Existing rows read as empty, so no migration is needed (BR5).

## Consequences (positive, negative, follow-ups)
- Positive: smallest change; the 20 other consumers are not affected at runtime (weak entity reference); Part 2 reads it directly.
- Negative: the attribute very likely appears by itself in the two Backoffice Excel downloads (`RecordListToExcel` on the whole aggregate, *inferred*). BR7 accepts this; the developer reports it to the PO. The column is NVARCHAR(MAX) for good.
- Follow-up: if more long texts are added to `CustomerStory` later, revisit option B (move the long texts to a 1:1 entity).

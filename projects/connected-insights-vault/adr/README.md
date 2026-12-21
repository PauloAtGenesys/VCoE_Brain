# Architecture Decision Records: Connected Insights Vault

Project-level ADRs. Template and status rules: [../../../adr/README.md](../../../adr/README.md).

## Index
| ADR | Decision | Status | Feature |
|---|---|---|---|
| [01](01-talk-track-as-attribute-on-customer-story.md) | Talk track stored as attribute `TalkTrack` Text(2048) on `CustomerStory`, not in a 1:1 entity | Accepted — pending team review | CIV-35 |
| [02](02-backoffice-only-talk-track-via-block-input.md) | Backoffice-only field and write controlled by a `CanEditTalkTrack` input on the shared `CustomerStoryDetail`; validation in the `_CS` wrapper; no wrapper signature change, no S1b | Accepted — pending team review | CIV-35 |
| [03](03-registered-check-in-customer-story-wrapper.md) | Server-side `Registered` check in `CustomerStory_CreateOrUpdate` (proposed; developer decides) | Accepted — pending team review | CIV-35 |

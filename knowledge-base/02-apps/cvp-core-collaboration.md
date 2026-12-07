# CVP Core Collaboration

Source: Dev (gcsi-dev) `.oml` files read only with `oml` (inspect, query, describe, map, architecture), 2026-12-07, os-architect (Wave 2b). 2 modules, both **Service**. Data model: [../01-data-model/CVP_Collaboration_CS.md](../01-data-model/CVP_Collaboration_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Collaborators (internal or external people) invited to a Value Proposition exercise session, with their rights (read-only / read-write) and an authentication challenge log; consumed by the Value Discovery apps and the survey taker.

## 1. Purpose
Lets a seller share an exercise session (Value Discovery / Value Proposition) with other people, inside or outside Genesys. A `Collaborator` is the person (name, email, optional phone, type Consultant / Customer / Employee / Partner / Prospect, optional authentication by email or text). A `CollaboratorEngagement` is that person's participation in one `ExerciseSession`, with role, level, business unit, rights, expiry date, usage counter and a sign-off flag. It has no UI, no roles, no timers, no REST/SOAP and no Advanced SQL.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_Collaboration_CS | Service (Core) | 4 entities (Collaborator, CollaboratorEngagement, CollaborationEngagementLog, CollaborationMessageBoard), 4 static (CollaboratorAuthenticationType, CollaboratorEngagementRights, CollaboratorEngagementType, CollaboratorIndividualType) | Data and the two CreateOrUpdate wrappers |
| CVP_Collaboration_BL | Service (Core) | none | `CreateCollaboratorAndEngagement(Collaborator, CollaboratorEngagement) -> CollaboratorId, CollaboratorEngagementId` |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Collaborator | Person invited; Email mandatory (250), Name mandatory (50); `RequiresAuthentication` + `AuthenticationMethodId` (Email or Text) | Collaborator |
| Engagement | Participation in an `ExerciseSession`; type Internal/External (a Genesys `UserId` for internal, a `CollaboratorId` for external; both FKs exist, CollaboratorId and ExerciseSessionId mandatory); rights ReadOnly/ReadWrite | CollaboratorEngagement |
| Engagement log | Token (Text 6), expiry and "has authenticated" flag per engagement: a one-time code challenge for external people | CollaborationEngagementLog (no wrapper; no reader/writer in the map, writers outside the map unknown) |
| Message board | Message (512) by a collaborator or user | CollaborationMessageBoard (not public; no wrapper; unused in the map) |
| Sign-off / alert | `RequiresSignOff`, `ShouldAlert`, `ExpirationDate`, `TimesUsed` on the engagement | CollaboratorEngagement (semantics inferred; no logic found in the module) |

## 4. Business rules found in logic
- `CreateCollaboratorAndEngagement`: creates or updates the collaborator, copies the new CollaboratorId into the engagement, then creates or updates the engagement; returns both ids. Same transaction (server actions); no validation, no duplicate check on Email, no check that the engagement points to a session the caller owns.
- The CreateOrUpdate wrappers in `_CS` call the entity action only: **CreatedBy, CreatedOn, UpdatedBy are never stamped by the wrapper** (CreatedOn/UpdatedOn are mandatory and default to the platform current date-time on insert *(inferred)*; CreatedBy stays empty unless the caller sets it). Every other `_CS` of the Core family stamps them.
- Token generation and expiry checks are not in these modules (consumers, e.g. Value Discovery, own that logic *(unverified)*).

## 5. Integrations, timers, roles, site properties
No REST/SOAP consumed or exposed, no timers, no Advanced SQL, no processes. Site properties: only the platform `TenantId` and `TenantName`. **No roles** in either module and **no server-side authorisation** in any action.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer (we use) | CVP_ValueProposition_CS | CVP Core Value Proposition | weak: ExerciseSession, ExerciseType, ExerciseStatus, ExerciseActivityStatus |
| Consumer | CVP_ValueDiscovery_BL | CVP Core Value Discovery | strong on `CVP_Collaboration_BL` (1 element), weak on `_CS` (6) |
| Consumer | CVP_ValueDiscovery_CS, CVP_ValueDiscovery | CVP Core Value Discovery, CVP App Value Discovery (Reactive) | weak, 6 elements each |
| Consumer | IBDSurveyTaker | CVP IBD Survey Taker (Reactive) | weak, 6 elements |
| Consumer | CVP_BenefitAnalysis_CS | CVP Core Benefit Analysis | weak, 3 elements (Collaborator entity) |
Internal: BL uses CS strongly. `CVP_Collaboration_BL.CreateCollaboratorAndEngagement` is called only by `CVP_ValueDiscovery_BL`.
Possible issue: `CVP_Collaboration_BL` (Core) has a weak reference to `CVP_ValueProposition_CS` (Core); `CVP_ValueProposition_CS` is not in this wave, so a Core-to-Core cycle cannot be excluded *(unverified, check with `oml map` once that app is analysed)*.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no authorisation in `CreateCollaboratorAndEngagement` or the wrappers; public, Expose Read Only = Yes, but any referencing module can create collaborators and grant ReadWrite rights | §6: missing server-side authorisation on a write path that grants access to customer data (rights are decided by the caller) | Check that the caller owns the ExerciseSession (or has a role) before attaching a collaborator; validate rights server-side |
| MAJOR | Collaborator personal data (Name, Email, Phone) and 6-char tokens stored in plain text; token has no hashing and wrapper does no expiry control | Personal data and a secret-like value | Store a hash of the token, define retention for collaborator data *(unverified how consumers use it)* |
| MAJOR | Wrappers do not stamp audit attributes and have no Delete/ToggleActive; the entities have no `Is_Active` (Collaborator) | Inconsistent with the Core template, no soft delete for personal data | Align with the template; add a way to remove or anonymise a collaborator |
| MINOR | Two entities (`CollaborationEngagementLog`, `CollaborationMessageBoard`) have no wrapper and no reader in the map | Dead or externally written tables | Confirm usage or retire |
| MINOR | No descriptions on the 9 public elements; leftover anonymous structures for `ExerciseSession`, `ExerciseType`, `User` | §2 documentation | Add descriptions |
| MINOR | `CollaboratorEngagement` has both `UpdatedByInternal` and `UpdatedByExternal` instead of a single UpdatedBy | Non-standard audit | Document the rule (internal vs external editor) |
| INFO | Text(256) free text Role, RoleLevel, BusinessUnit instead of master data | Free text, inconsistent values | Consider static entity or Value Framework lookup |

## 8. Open questions
1. Who generates and validates the 6-character token, and for how long is it valid?
2. Is `CollaborationMessageBoard` used (written by a consumer outside the map)?
3. Does `RequiresSignOff` / `ShouldAlert` drive a timer or email in Value Discovery?
4. Is there a retention rule for external collaborators (personal data)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_CS` entities and `_BL` orchestration | CVP_Collaboration_CS, CVP_Collaboration_BL | 2/2 | Matches module naming of Wave 2a (`CVP_VF_*`); no TC id checked |
| Static entities | Id Integer, Label 50, Order, Is_Active, records PascalCase | CollaboratorEngagementRights (ReadOnly, ReadWrite) | 4/4 | New |
| Link/engagement FKs | Delete rule Protect on every FK | CollaboratorEngagement.* | all FKs read (no exception) | New |
| Audit | Inconsistent: Collaborator has CreatedBy/On, UpdatedBy/On but no Is_Active; logs have none | Collaborator, CollaborationEngagementLog | 1 of 4 entities follows the Core template | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Collaborator | Person (internal or external) invited to an exercise session | CVP_Collaboration_CS.Collaborator |
| Engagement | A collaborator's participation in one exercise session, with rights and role | CVP_Collaboration_CS.CollaboratorEngagement |
| Exercise session | Value Proposition / Discovery working session (entity lives in CVP_ValueProposition_CS) | FK CollaboratorEngagement.ExerciseSessionId |

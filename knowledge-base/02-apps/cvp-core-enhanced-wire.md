# CVP Core Enhanced Wire

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 2 modules, both **Service**. Data model: [../01-data-model/CVP_EnhancedWire_CS.md](../01-data-model/CVP_EnhancedWire_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Enhanced Wire: win/loss write-up per Salesforce opportunity (why we won, challenges, lessons learned, use cases, resources, capabilities) with an editorial status workflow and activity log; edited by Opportunity Wire and Competitive Intel apps.

## 1. Purpose
Captures the story behind a won opportunity ("wire") so it can be reviewed by editors and reused as sales content (Connected Insights, PowerPoint generation, automation). One `EnhancedWire` per opportunity, with child statements (why, challenges, lessons, use cases), resources (URLs), links to Value Framework capabilities and an activity trail of status changes. No UI, no roles, no timers, no REST/SOAP, no Advanced SQL.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_EnhancedWire_CS | Service (Core) | EnhancedWire, EnhancedWireActivity, EnhancedWireCapability, EnhancedWireChallenge, EnhancedWireLessonLearned, EnhancedWireResource, EnhancedWireUseCase, EnhancedWireWhy; static EnhancedWireStatus (6 records) | Entities and CRUD wrappers |
| CVP_EnhancedWire_BL | Service (Core) | none | Status workflow actions, activity log, capability attach/detach (13 actions) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Enhanced wire | Write-up tied to an `Opportunity` (mandatory FK); has status and `IsNew`, `Is_Active` | EnhancedWire |
| Status | Aborted, Approved, Deprecated, EditorialReview, SentToCI, SentToOwner | EnhancedWireStatus |
| Child statements | Why (256), Challenge, Lesson learned, Use case, each with Notes and `IsSlide` flag | EnhancedWireWhy / Challenge / LessonLearned / UseCase |
| Resource | Name, URL (512), notes, IsNew | EnhancedWireResource |
| Capability link | Wire x Value Framework capability | EnhancedWireCapability |
| Activity | Who changed to which status, from which module (`GetEntryEspaceName()`) | EnhancedWireActivity |
| CI | "Connected Insights" or "Competitive Intel" (SentToCI status; acronym unverified) | status SentToCI |

## 4. Business rules found in logic (workflow)
| Action | Effect on EnhancedWire | Logged status |
|---|---|---|
| `EnhancedWireSendToOwner` | status SentToOwner | SentToOwner |
| `EnhancedWireRemindOwner` | no change | SentToOwner (log only) |
| `EnhancedWireSendToCI` | status SentToCI | SentToCI |
| `EnhancedWireSendToEditoriaReview` | status set to **SentToCI** (not EditorialReview) | EditorialReview: **mismatch, probable bug** |
| `EnhancedWireReactivateInEditorialReview` | status EditorialReview | EditorialReview |
| `EnhancedWireApproveActivate` | status Approved, Is_Active = True | Approved |
| `EnhancedWireCancelRequest` | status Aborted | Aborted |
| `EnhancedWireRetire` | status Deprecated, Is_Active = False | Deprecated |
| `EnhancedWireRestore` | status EditorialReview, Is_Active = False | EditorialReview |
- Each action reads the wire by id and silently does nothing if it does not exist. **No transition guard**: any status can follow any other; no check of who may approve.
- `EnhancedWireLogActivity(EnhancedWireId, StatusId)`: writes an activity row with `GetUserId()` and entry module name.
- `EnhancedWireAttachCapability`: create link or reactivate; `EnhancedWireCanDetachCapability` always True; `EnhancedWireDetachFromCapability` hard-deletes (no CanDetach call here, unlike other families).
- Wrappers follow the Core template (audit stamping, ToggleActive, Delete).

## 5. Roles, integrations, settings
No roles, no REST/SOAP, no timers, no Advanced SQL. Site properties: only `TenantId`, `TenantName`. There is **no email or notification** logic in the module: "send to owner / remind owner" only changes status and logs (notification, if any, happens in the Opportunity Wire app *(unverified)*).

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_Salesforce_CS | CVP Core Salesforce | weak: Account, Competitor, Opportunity, Partner |
| Producer | CVP_System_CS | CVP Core System | weak: Industry2, Vertical2, Country, OperationSize, Region |
| Producer | CVP_VF_Capability_CS | CVP Core Value Framework | weak (CS) |
| Producer | **CVP_Capability_CS** | none in Dev folder ("external") | weak reference from `CVP_EnhancedWire_BL`; **unresolved / probably stale** (`CVP_VF_Capability_CS` is the current module) |
| Consumer | OpportunityWire | CVP Opportunity Wire (Reactive) | strong: BL (3), CS (18): main editing UI |
| Consumer | CVP_CompetitiveIntel | CVP App Competitive Intel (Reactive) | strong: BL (9), CS (21) |
| Consumer | ConnectedInsights, CVP_ConnectedInsights_CW, CVP_ConnectedInsights_CS | Connected Insights | weak, 9 / 1 / 2 |
| Consumer | CVP_CustomerAdvocacy | CVP App Customer Advocacy | weak, 1 |
| Consumer | CVP_Automation_AnalysisInsights_BL, CVP_Automation_EOP_BL | CVP Core Automation | weak, 2 and 1 |
| Consumer | DataExportTool, InsightsAutomationCheck, TokenAutomationCheck, PowerpointGenerationService, UseCaseValueProposition, ai_value_calculator | various | weak, 1 to 2 |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no server-side authorisation on the workflow actions: any caller can approve, retire, restore or abort any wire by id (IDOR) | §6 | Check editor role for Approve/Retire/Restore/Reactivate; owner or editor for SendTo*/Cancel |
| MAJOR | No state-machine guard; `SendToEditoriaReview` sets the wrong status (SentToCI) while logging EditorialReview | Wrong data and misleading audit trail | Fix to EditorialReview, add allowed-transition table |
| MAJOR | `EnhancedWireRestore` sets `Is_Active = False` while moving to EditorialReview, and `Approve` is the only action that sets True | Possible intent, but undocumented | Document the lifecycle |
| MAJOR | Stale reference to `CVP_Capability_CS` from `CVP_EnhancedWire_BL` | Outdated or missing producer | Refresh references to `CVP_VF_Capability_CS` and remove the stale one |
| MINOR | `CanDetach` always True; capability detach is a hard delete | Dead rule | Implement or remove |
| MINOR | Text(250/256) legacy columns on `EnhancedWire` duplicate the child entities | Two sources of truth | Migrate and drop |
| MINOR | Silent no-op when the wire does not exist (other modules raise `<Entity>NotFound`) | Hides errors | Raise exception |
| MINOR | 3 BL public actions unused in the input set (`CanDetachCapability`, `LogActivity`, `SendToEditoriaReview`) | Dead surface | Prune |

## 8. Open questions
1. What do "SentToCI" and "CI" stand for (Connected Insights or Competitive Intel)?
2. Is the `IsSlide` flag used by the PowerPoint generation service?
3. Who sends the reminder emails (no email logic here)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Workflow | One BL action per status transition, plus a shared `...LogActivity` action writing an activity row | EnhancedWireSendToCI | 9/9 transition actions | New |
| Audit | Created/Updated + Is_Active on all 8 business entities | EnhancedWireWhy | 8/8 | Matches Wave 2a |
| Child statements | `<Parent><Kind>` with `Notes` (256) and `IsSlide` | EnhancedWireChallenge | 4/4 | New |
| Links | `<Parent>Capability` link + BL Attach/CanDetach/DetachFrom | EnhancedWireCapability | 1/1 | Matches Competitive Intel |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Enhanced Wire (Opportunity Wire) | Curated win write-up of one opportunity | EnhancedWire |
| Editorial review | Review stage before content is approved | EnhancedWireStatus.EditorialReview |
| IsSlide | Flag to include a statement in the generated slide *(inferred)* | EnhancedWire* child entities |

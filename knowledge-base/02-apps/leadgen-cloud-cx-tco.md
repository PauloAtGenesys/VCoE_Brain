# Leadgen Cloud CX TCO

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `CloudCXTCO` v11.55.87 (Reactive, last modified 2026-09-16). Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Public lead-generation version of the Cloud CX TCO calculator: an anonymous visitor enters an operational profile, sees current and future cost and savings, leaves contact data (lead capture) and receives a saved report.

## 1. Purpose
Marketing / demand-generation variant of [cx-evolution-tco.md](cx-evolution-tco.md). It adds the lead-capture steps: `Introduction` posts the UTM data and starts a session (`PostUTMData`, `StartNewSession`), `Contact` shows the Core lead form (`CVP_LeadCapture_CW` blocks, `LeadCaptureFormHandler`), `SaveReport` names the session, optionally attaches a Salesforce opportunity URL and downloads the report. The Salesforce opportunity can be attached through `CVP_Salesforce_BL` (`GetOpportunityIdByEighteenDigitId`).

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| CloudCXTCO | Reactive web app | End-User | 13 screens, 10 blocks, 4 server actions, 7 client actions, 6 structures (`ValueProposition` extra), 1 static entity (`BenchmarkProfiles`), 4 site properties |

## 3. Screens and flows
| Screen | Roles | What the user does |
|---|---|---|
| Introduction | Anonymous + Registered | Start; UTM captured; session created |
| Operation | Anonymous + Registered | Enters operation profile (deployment type, agents); `ValidateScreen` |
| CurrentCost / FutureCost | Anonymous + Registered | Reviews and adjusts costs |
| Results | Anonymous + Registered | Savings and deviation; pop-ups |
| Contact | Anonymous + Registered | Lead capture form (Core `FormSetup` / `FormFieldSetup`) |
| SaveReport | Anonymous + Registered | Names the report, links opportunity, `SaveAndDownloadOnClick` |
| Redirector | Anonymous + Registered | Routing entry *(inferred)* |
| Confirmation, Asset, AssetProducer | Anonymous + Registered | Report page and PDF |
| Login, InvalidPermissions | Anonymous + Registered | Platform login |

```mermaid
flowchart LR
  Intro[Introduction] --> Op[Operation] --> Cur[CurrentCost] --> Fut[FutureCost] --> Res[Results] --> Con[Contact lead form] --> Sav[SaveReport] --> Conf[Confirmation + PDF]
```

## 4. Roles
No custom role. The whole journey is open to `Anonymous` (public lead-gen by design); there is no authorisation beyond the session `Key`.

## 5. Core calls
| Producer | Elements |
|---|---|
| CVP_LeadCapture_BL | `CreateSessionForCampaign`, `PostSessionData`, `CloseSession`, `UpdateLeadDownloadStatus`, `UpdateLeadTransferStatus`, `UpdateSessionProgression` |
| CVP_LeadCapture_CW | `FormSetup`, `FormFieldSetup` |
| CVP_LeadManagement_BL / _CS | `PostSessionSource`; Campaign, Destination, LeadData, LeadSession, LeadSessionSource, UTMDetails. See [cvp-core-lead.md](cvp-core-lead.md) |
| CVP_ValueProposition_BL / _CS | `ValuePropositionCreateSession`, `CreateProfile`, `RenameSession`, `AttachSalesforceOpportunity`, `UpdateSessionStatus`. See [cvp-core-value-proposition.md](cvp-core-value-proposition.md) |
| CVP_Benchmark_CS, CVP_CostAnalysis_CS, CVP_System_CS | as in cx-evolution-tco (Platform, Vendor, TypeOfPlatform) |
| CVP_Salesforce_BL / _CS | opportunity lookup by 18-digit id. See [cvp-core-salesforce.md](cvp-core-salesforce.md) |

External systems: lead data is forwarded by Core to Eloqua / Salesforce (see [cvp-connector-eloqua.md](cvp-connector-eloqua.md)); nothing is called directly from the app.

## 6. Site Properties
`CampaignId` (Integer; read by `RetrieveCampaignIdentifier`, client `GetCampaignId` is public), `ExerciseTypeId`, `TenantId`, `TenantName`. Theme `GenesysGlobalWeb_TH`.

## 7. Data created
Through Core only: lead session, lead data and source (`LeadCapture_BL`), exercise session, profile and session data (`ValueProposition_BL`).

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Same cloned structures / client actions as the other TCO apps (see cx-evolution-tco) | Duplicate logic in End-User | Extract to Core |
| MAJOR | Anonymous screens that create and save data; IDOR depends only on the secret session `Key` (verified for the pattern in Core, not re-read here) | Public lead-gen exposure | Confirm `Key` entropy (Core uses `GeneratePassword(16, True)`) and rate-limit / captcha *(unverified)* |
| MINOR | Public client action `GetCampaignId` in an End-User module | End-User should not expose reusable logic | Make private |

## 9. Open questions
1. Is a captcha or consent control applied in `Contact` (Core form handles consent per [cvp-core-lead.md](cvp-core-lead.md))?
2. Which campaign id is configured in each environment?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Lead-gen apps | `CampaignId` Site Property + `RetrieveCampaignIdentifier` + Core `LeadCapture_BL` call chain on Introduction / Contact / Report | CloudCXTCO, BeyondCX, ai_value_calculator | 3/3 public lead-gen apps | New |
| UTM capture | `Introduction` runs `PostUTMData`, `SetAppStatus`, `StartNewSession` | CloudCXTCO, BeyondCX | 2/2 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Campaign | Lead-generation campaign id that tags the leads | Site property `CampaignId` |
| UTM | Marketing tracking parameters posted with the session | `PostUTMData` handler |
| Lead session | Core record of a public visitor run | `CVP_LeadManagement_CS.LeadSession` |

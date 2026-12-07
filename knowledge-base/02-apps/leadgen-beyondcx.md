# Leadgen BeyondCX

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `BeyondCX` v11.55.87 (Reactive, last modified 2026-09-16). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Related (not in this batch): `ValueOfBeyondCX` (internal version).

**Function (landscape row):** Public lead-generation calculator "BeyondCX": a visitor answers three slider questions (productivity, attrition, first contact resolution), sees the estimated value, leaves contact data and receives a report.

## 1. Purpose
Marketing calculator that estimates the value of improving three CX levers. The `Result` structure holds `ProductivityValue`, `AttritionValue`, `FirstContactValue` and `TotalValue`; `UserInfo` holds Name, Email, Company, Industry, Country (the lead). The calculation runs in the screens (`Calculate`, `UpdateHandler` handlers on Productivity, Attrition and FirstContact; block `SliderQuestion`). Results are charted with OutSystems Charts and printed with UltimatePDF. Lead data is posted to Core `CVP_LeadCapture_BL` / `CVP_LeadManagement_BL` (which forward to Eloqua / Salesforce, see [cvp-core-lead.md](cvp-core-lead.md)).

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| BeyondCX | Reactive web app | End-User | 11 screens, 11 blocks, 4 server actions (`DoLogin`, `DoLogout`, `PrintPDF`, `RetrieveCampaignIdentifier`), 1 client action, 2 structures, 3 site properties; no own entities |

## 3. Screens and flow
| Screen | Roles | What the user does |
|---|---|---|
| Introduction | Anonymous + Registered | Landing; UTM posted (`PostUTMData`), new lead session |
| Productivity | Anonymous + Registered | Answers slider questions; calculates productivity value |
| Attrition | Anonymous + Registered | Same for attrition |
| FirstContact | Anonymous + Registered | Same for first contact resolution |
| Results | Anonymous + Registered | Total value chart |
| ReportOut | Anonymous + Registered | Lead capture form (`LeadCaptureFormHandler`); report unlock |
| Confirmation | Anonymous + Registered | Download |
| Asset / AssetProducer | Anonymous + Registered | Printable report and PDF producer by session key |
| Login, InvalidPermissions | Anonymous + Registered | Platform login |

```mermaid
flowchart LR
  I[Introduction] --> P[Productivity] --> A[Attrition] --> F[FirstContact] --> R[Results] --> O[ReportOut lead form] --> C[Confirmation + PDF]
```

## 4. Roles
No custom role; all screens open to `Anonymous` (public lead-gen).

## 5. Core calls
| Producer | Elements |
|---|---|
| CVP_LeadCapture_BL | `CreateSessionForCampaign`, `PostSessionData`, `CloseSession`, `UpdateLeadDownloadStatus`, `UpdateLeadTransferStatus`, `UpdateSessionProgression` |
| CVP_LeadCapture_CW | `FormSetup`, `FormFieldSetup`, `TypeOfInput` |
| CVP_LeadManagement_BL / _CS | `PostSessionSource`; Campaign, InterestLevel, LeadContact, LeadData, LeadSession, LeadSessionSource, `ProductivityData`, `AttritionData`, `FirstContactData`, UTMDetails |
| CVP_System_CS | Country, IndustryForLeadgen, JobFunction, JobLevel, OperationSize, Region, State. See [cvp-core-system.md](cvp-core-system.md) |
| Platform | OutSystemsCharts, OutSystemsUI, GenesysGlobalWeb_TH/LIB, UltimatePDF, PDFGenerationService, Users |

Unlike the TCO apps it does not use `CVP_ValueProposition_BL` (no ExerciseType, no sessions in Value Proposition): the lead session in Core Lead is the only persistence. Data created: LeadSession, LeadData and the three lever data rows (`ProductivityData`, `AttritionData`, `FirstContactData`) through Core.

## 6. Site Properties
`CampaignId` (Integer), `TenantId`, `TenantName`. Theme `GenesysGlobalWeb_TH`. No REST / SOAP / timers / SQL consumed or exposed; no direct external system.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Calculation of the three values in screen handlers (`Calculate`) *(inferred)* | Business logic in End-User; not reusable by `ValueOfBeyondCX` | Extract to a Core BL (`CVP_LeadManagement_BL` or a new calculator BL) |
| MAJOR | Public screens write personal data (name, email, company) | GDPR / consent depends on the Core form | Verify consent flags in `LeadData` (see core-lead) |
| MINOR | Public Layout blocks `LayoutBase`, `LayoutSideMenu` unused in a public app *(unverified)* | Dead template parts | Remove unused layouts |

## 8. Open questions
1. Is `BeyondCX` (public) vs `ValueOfBeyondCX` (internal) still maintained in parallel?
2. Where do `ProductivityData` / `AttritionData` / `FirstContactData` surface (Backoffice report, Snowflake)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Lead-gen apps | See [leadgen-cloud-cx-tco.md](leadgen-cloud-cx-tco.md) (CampaignId + LeadCapture_BL chain) | BeyondCX | 1 | New |
| Slider UI | Question blocks named `SliderQuestion` copied between apps | BeyondCX, WebLeadGenerationCapabilityUseCase | 2/2 | New (duplication) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| BeyondCX | Genesys marketing theme about value beyond the contact centre | App and module name |
| First contact resolution | Share of contacts solved in the first interaction | Screen `FirstContact`, structure `Result.FirstContactValue` |
| Attrition | Agent attrition (turnover) lever | Screen `Attrition` |

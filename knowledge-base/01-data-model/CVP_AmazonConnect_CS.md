# CVP_AmazonConnect_CS — data model

Source: local `.oml` (Dev export, last modified 2026-08-04), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Amazon Connect ([../02-apps/cvp-core-amazon-connect.md](../02-apps/cvp-core-amazon-connect.md)). Service module.
Purpose: price book and calculation contract of the **Amazon Connect cost comparison**: what a customer's contact-centre operation would cost on Amazon Connect (telephony, storage, Lambda, Lex, Contact Lens, chat, WFM) versus Genesys.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entity
| Entity | Public | Attributes (all Decimal(37,8) mandatory unless noted) |
|---|---|---|
| ConnectCharges | yes (label attribute AWSRegion) | Id Long Integer; AWSRegion Text 50 mandatory; TFDayCharge (toll-free number per day); DIDDayCharge; DIDUsage; TFUsage; OUTUsage; APPUsage; S3; Lambda; Lex; ContactLensF5 (first 5M minutes); ContactLensP5 (beyond 5M); Chat (optional); WFM (optional) |
One row per AWS region; **no audit attributes, no Is_Active, no FK, no unique index on AWSRegion**; prices are data, editable at runtime (not in code). Not read or written by any flow in the project map (consumer UI *unverified*).

## Structures (Public; the calculation contract)
| Structure | Content |
|---|---|
| AmazonOperations | Customer inputs: work days per month, number of phone numbers, % toll-free, digital interactions by agents, turns per chat, chats handled by chatbot, IsPortingNumbersToConnect (Text), carrier cost per minute (with/without app), app fee per minute, data dips for chat (agent/chatbot), ConcurrentOrNamed (Text) |
| AmazonConnect | Computed usage/cost lines: AC_ServiceUsage_IVR/ACD, TollFreeNumbers, DIDNumbers, inbound/outbound minutes, S3, Lambda, ContactLens, LexVoice, TotalNumberOfChats, WFM, Lambdas for IVR contained / IVR to agent / by agent, AppMinTotal |
| AmazonStaticCosts | Unit prices (Lambda, S3GB, LexVoice, voice usage, ContactLens tiers, number day charges, chat, PerWorkHour) |
| AWSConnectCharges | ConnectCharges attributes plus HasCorporateDiscount, CorporateDiscountRate, WillPortNumber, AwsTF_PerMin, CarrierSwitchedTermRatePerMin, AppDIDRatePerMin; `AWSRegionId` = ConnectCharges Id |
| AmazonAnalysisSummary | MonthlyCost, MonthlyDemand, MonthlyTotalCost, TotalTelephonyChargePerMonth |
| Discounts | DiscountRate, DiscountedCost (AWSConnectCharges) |
| HasCorporateDiscount, IsPorting, UserType | Id/Text record lists used as dropdown sources (structures instead of static entities) |
References `CVP_FairUse_CS` (4 elements, probably `AvailabilityZones` currency and resources) and `CVP_System_CS` (3 statics).

```mermaid
erDiagram
  ConnectCharges
```
No server actions, no roles, no timers. Site properties `TenantId`, `TenantName`.

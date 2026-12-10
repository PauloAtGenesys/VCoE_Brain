# CVP_ValueDiscovery (UI module) - data model

Source: Dev export, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: CVP App Value Discovery ([../02-apps/cvp-app-value-discovery.md](../02-apps/cvp-app-value-discovery.md)). Reactive Web module, End-User layer. It owns **no business entity**: the 22 business entities it reads live in `CVP_ValueDiscovery_CS` ([CVP_ValueDiscovery_CS.md](CVP_ValueDiscovery_CS.md)). Static entities: two for the section navigator and (since v532, 2026-12-10) `SurveyTakerImportOutcome` for the survey-taker import (section below).

## Static entities
### ValueDiscoveryNavigatorItem (Public)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | PK | |
| Label | Text 50 | Yes | label attribute |
| Order | Integer | Yes | order attribute |
| Is_Active | Boolean | Yes | active attribute |
| ValueDiscoverySectionId | ValueDiscoverySection Identifier | No | |
| ValueDiscoveryItemURL | Text 256 | No | unused in the screens read |

| Identifier | Label | Order | Section |
|---|---|---|---|
| FrameworkOrganization | Framework Organization | 11 | Backoffice |
| DiscoverQuestions | Discovery Questions | 12 | Backoffice |
| QuestionTemplates | Question Templates | 13 | Backoffice |
| IBDStudies | IBD Studies | 14 | Backoffice |
| RoleLevels | Role Levels | 15 | Backoffice |
| RoleTypes | Role Types | 16 | Backoffice |
| SurveyConfiguration | Study Configuration | 21 | Configuration |
| BusinessUnits | Business Units | 22 | Configuration |
| SurveyTakers | Survey Takers | 23 | Configuration |
| SurveyNotes | Survey Notes | 24 | Configuration |
| FormInspection | Form Inspection | 31 | Execution |
All records `Is_Active = True`.

### ValueDiscoverySection (**Public = No**)
Same attributes without FK / URL. Records: Configuration (1), Execution (2), Backoffice (3), all active.

### SurveyTakerImportOutcome (static, new in v529/v532, feature AHA-TBD-ibd-import-survey-takers)
Attributes Id, Label (Text 50), Order, Is_Active, Use Translations = Yes *(from the feature log, not re-read)*. Records: Created (1), Skipped (2), Rejected (3), all active. Used as the `Outcome` of the import items and of `ImportSurveyTakerRow`; no table is written with it.

```mermaid
erDiagram
  ValueDiscoveryNavigatorItem }o--o| ValueDiscoverySection : "ValueDiscoverySectionId"
```

## Structures (all private)
| Structure | Attributes | Used by |
|---|---|---|
| BoxplotChartStructure | Low, High, Q1, Median, Q3, AverageValue (Decimal), ResponseValues (Text, JSON list of scores) | block `ChartBoxplot` (not placed on a screen) |
| CollaboratorFormStructure | FirstName, LastName, Email, Role, RoleLevel, BusinessUnit, QuestionTemplate (Text; Email typed) | `CollaboratorForm` (not placed) |
| DataExtractionStructure | ScopeName, Question, SurveyTakerId, BusinessUnit, Answer, Score (Text), IsHighestPriority | `ExtractData` (Excel) |
| DiscoveryScopeIdStructure | DiscoveryScopeId (DiscoveryScope Identifier) | `GetNestedScopes`, `DiscoveryScopesList` |
| SurveyTakerImportRow (v532) | Name, Email, Title (Text; length 2000 per the feature log, *not re-read*) | `ReadSurveyTakersFile` output, `ImportSurveyTakersList` (trimmed rows) |
| SurveyTakerImportItem (v532) | DataRowNumber (Integer), Email, Name (Text), Outcome (SurveyTakerImportOutcome Identifier), Reason (Text) | `ImportSurveyTakersList` output `Items`; result table of `SurveyTakersList` |
| SurveyTakerImportSummary (v532) | CreatedCount, SkippedCount, RejectedCount (Integer), HasFileError (Boolean), FileErrorMessage (Text) | `ImportSurveyTakersList` output `Summary`; result area of `SurveyTakersList` |

## Other model content
Client variable `LastURL`; entity diagram `CVP_ValueDiscoveryDataModel`; external site `RedirectToURL`; structure `Attachment` (template, e-mail); site properties: system only. Server actions (all private; 8 since v532): `ExtractData`, `GetNestedScopes`, `GetSurveyTakersTemplate`, `ImportSurveyTakersList`, `ImportSurveyTakerRow` (new), `PrepareAnswerDataPoints` (never called), `ReadSurveyTakersFile` (new), `SendSurveyEmail`. Site property (since v529): `SurveyTakerImportMaxRows`, Integer, default 200 (system `TenantId`, `TenantName` as before). Module counts v532 (`oml inspect`, 2026-12-10): 7 structures, 3 static entities, 8 server actions, 6 screens, 51 blocks, 3 site properties.

# Review: CalculatorExport

Before: CalculatorExport\_v22.oml. After: CalculatorExport\_SBX-001\_staged.oml.

**1 added, 0 removed, 0 recreated, 0 renamed, 2 changed.** 0 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

No production-rule risks found.

## Changes

### Logic

- **server action GetCalculatorData**: changed
  - input FromDate (Date Time) added
  - input ToDate (Date Time) added
  - output IsEmpty (Boolean) added
  - SQL input parameter FromDate (Date Time, mandatory) added in SQL1
  - SQL input parameter ToDate (Date Time, mandatory) added in SQL1
  - step IsPeriodEmpty added (if SQL1.List.Empty and (FromDate \<> NullDate() or ToDate \<> NullDate())), after AssignNode, before RecordListToExcel1, SetIsEmpty
  - step SetIsEmpty added (set IsEmpty = True), after IsPeriodEmpty, before End
  - step End added (end), after SetIsEmpty
  - step SQL1: statement changed (1974 -> 2817 characters, +843); argument FromDate added: FromDate; argument ToDate added: ToDate
  - Changed lines of step SQL1: statement:

    ```diff
    + -- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
    + --   @FromDate / @ToDate: NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
      SELECT
          {Calculator}.[Id]                AS CalculatorId,
          {Calculator}.[Name]              AS CalculatorName,
          {CalculatorStatus}.[Label]       AS CalculatorStatus,
          {Calculator}.[Is_Vertical]       AS CalculatorIsVertical,
          {Calculator}.[Is_Essential]      AS CalculatorIsEssential,
          {Calculator}.[Is_Active]         AS CalculatorIsActive,
          {EngagementChannel}.[Id]         AS EngagementChannelId,
          {EngagementChannel}.[Name]       AS EngagementChannelName,
          Usage.TimesUsed                  AS TimesUsed
      FROM {Calculator}
      INNER JOIN (
          -- Only benefit analyses whose Value Proposition session is linked to a Salesforce Opportunity or Account.
          -- Link: ExerciseData (Label 'BenefitId', Data = {"BenefitId":n}) -> ExerciseSession -> ProfileSalesforce.
          SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
                 COUNT(DISTINCT {BenefitAnalysisCalculator}.[BenefitAnalysiId]) AS TimesUsed
          FROM {BenefitAnalysisCalculator}
          INNER JOIN {BenefitAnalysis}
                  ON {BenefitAnalysis}.[Id] = {BenefitAnalysisCalculator}.[BenefitAnalysiId]
    +     CROSS APPLY (
    +         SELECT CASE WHEN {BenefitAnalysis}.[UpdatedOn] IS NOT NULL
    +                      AND {BenefitAnalysis}.[UpdatedOn] > '19000101'
    +                     THEN {BenefitAnalysis}.[UpdatedOn]
    +                     ELSE {BenefitAnalysis}.[CreatedOn] END AS RefDate
    +     ) Ref
          INNER JOIN {ExerciseData}
                  ON {ExerciseData}.[Label] = 'BenefitId'
                 AND TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                                   THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT)
                     = {BenefitAnalysis}.[Id]
          INNER JOIN {ProfileSalesforce}
                  ON {ProfileSalesforce}.[Id] = {ExerciseData}.[ExerciseSessionId]
    -     WHERE {ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL
    -        OR {ProfileSalesforce}.[AccountProfileId]     IS NOT NULL
    +     WHERE ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL
    +         OR {ProfileSalesforce}.[AccountProfileId]     IS NOT NULL)
    +       AND (@FromDate IS NULL OR @FromDate <= '19000101'
    +            OR Ref.RefDate >= CAST(@FromDate AS DATE))
    +       AND (@ToDate IS NULL OR @ToDate <= '19000101'
    +            OR Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE)))
          GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
      ) Usage
             ON Usage.CalculatorId = {Calculator}.[Id]
      LEFT JOIN {CalculatorStatus}
             ON {CalculatorStatus}.[Id] = {Calculator}.[CalculatorStatusId]
      LEFT JOIN {EngagementChannel}
             ON {EngagementChannel}.[Id] = {Calculator}.[EngagementChannelId]
      ORDER BY {Calculator}.[Name]
    + OPTION (RECOMPILE)
    ```

- **client action ValidateDateRange**: added
  - 2 inputs: FromDate (Date, mandatory), ToDate (Date, mandatory)
  - 1 output: IsValid (Boolean)
  - 1 step in its flows

### Screens and UI

- **screen CalculatorExport**: changed
  - local variable ToDate (Date) added
  - local variable FromDate (Date) added
  - SQL input parameter FromDate (Date Time, mandatory) added in GetCalculatorUsageList
  - SQL input parameter ToDate (Date Time, mandatory) added in GetCalculatorUsageList
  - screen action ClearDatesOnClick added
  - local variable AppliedFromDate (Date) added
  - local variable AppliedToDate (Date) added
  - 6 widgets added: label FromDateLabel, input FromDateInput, label ToDateLabel, input ToDateInput, button ClearDatesButton, if IsPeriodApplied
  - 1 widget removed: text 'No items to show...'
  - widget text 'Export includes only Salesforce-linked usage and follows the selected period.': text Export always includes only Salesforce-linked usage. -> Export includes only Salesforce-linked usage and follows the selected period.; value Export always includes only Salesforce-linked usage. -> Export includes only Salesforce-linked usage and follows the selected period.
  - step GetCalculatorUsageList in GetCalculatorUsage: statement changed (3681 -> 4502 characters, +821); argument FromDate added: AppliedFromDate; argument ToDate added: AppliedToDate
  - step ShowRangeError added in OnFilterChange (set ToDateInput.Valid = False, ToDateInput.ValidationMessage = "From date must not be after To date."), after IsPeriodValid, before End
  - step ApplyPeriod added in OnFilterChange (set AppliedFromDate = FromDate, AppliedToDate = ToDate), after IsPeriodValid, before StartIndex = 0
  - step ValidatePeriod added in OnFilterChange (call ValidateDateRange), after ResetValidation, before IsPeriodValid
  - step IsPeriodValid added in OnFilterChange (if ValidatePeriod.IsValid), after ValidatePeriod, before ApplyPeriod, ShowRangeError
  - step End added in OnFilterChange (end), after ShowRangeError
  - step ResetValidation added in OnFilterChange (set FromDateInput.Valid = True, ToDateInput.Valid = True), after Start, before ValidatePeriod
  - step IsExportPeriodValid added in ExportOnClick (if ValidateExportPeriod.IsValid), after ValidateExportPeriod, before MessageNode, ShowExportRangeError
  - step End added in ExportOnClick (end), after RangeErrorMessage
  - step ValidateExportPeriod added in ExportOnClick (call ValidateDateRange), after Start, before IsExportPeriodValid
  - step ShowExportRangeError added in ExportOnClick (set ToDateInput.Valid = False, ToDateInput.ValidationMessage = "From date must not be after To date."), after IsExportPeriodValid, before RangeErrorMessage
  - step NoResultsMessage added in ExportOnClick (message), after IsExportEmpty, before End
  - step IsExportEmpty added in ExportOnClick (if GetCalculatorData.IsEmpty), after GetCalculatorData, before DownloadNode, NoResultsMessage
  - step RangeErrorMessage added in ExportOnClick (message), after ShowExportRangeError, before End
  - step End added in ExportOnClick (end), after NoResultsMessage
  - step GetCalculatorData in ExportOnClick: argument FromDate added: AppliedFromDate; argument ToDate added: AppliedToDate
  - Changed lines of step GetCalculatorUsageList in GetCalculatorUsage: statement:

    ```diff
      -- OPTION (RECOMPILE): the optional filters are parameters, so a fresh plan per call avoids a generic catch-all plan.
      -- Columns map by position to CalculatorUsageRow: CalculatorId, CalculatorName, TimesUsed, TotalCount.
    + -- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
    + --   @FromDate / @ToDate: NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
      SELECT {Calculator}.[Id] AS CalculatorId,
             {Calculator}.[Name] AS CalculatorName,
             Usage.TimesUsed AS TimesUsed,
             COUNT(*) OVER () AS TotalCount
      FROM (
          SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
                 COUNT(DISTINCT {BenefitAnalysisCalculator}.[BenefitAnalysiId]) AS TimesUsed
          FROM {BenefitAnalysisCalculator}
          INNER JOIN {BenefitAnalysis} ON {BenefitAnalysis}.[Id] = {BenefitAnalysisCalculator}.[BenefitAnalysiId]
    +     CROSS APPLY (
    +         SELECT CASE WHEN {BenefitAnalysis}.[UpdatedOn] IS NOT NULL
    +                      AND {BenefitAnalysis}.[UpdatedOn] > '19000101'
    +                     THEN {BenefitAnalysis}.[UpdatedOn]
    +                     ELSE {BenefitAnalysis}.[CreatedOn] END AS RefDate
    +     ) Ref
          INNER JOIN {Calculator} ON {Calculator}.[Id] = {BenefitAnalysisCalculator}.[CalculatorId]
          LEFT JOIN (
              SELECT DISTINCT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                                            THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BenefitAnalysisId
              FROM {ExerciseData}
              INNER JOIN {ProfileSalesforce} ON {ProfileSalesforce}.[Id] = {ExerciseData}.[ExerciseSessionId]
              WHERE {ExerciseData}.[Label] = 'BenefitId'
                AND ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL)
          ) SFLinked ON SFLinked.BenefitAnalysisId = {BenefitAnalysis}.[Id]
          WHERE (@OnlyActive = 0 OR ({Calculator}.[Is_Active] = 1 AND {BenefitAnalysisCalculator}.[IsActive] = 1))
            AND (@OnlySalesforceLinked = 0 OR SFLinked.BenefitAnalysisId IS NOT NULL)
    +       AND (@FromDate IS NULL OR @FromDate <= '19000101'
    +            OR Ref.RefDate >= CAST(@FromDate AS DATE))
    +       AND (@ToDate IS NULL OR @ToDate <= '19000101'
    +            OR Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE)))
          GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
      ) Usage
    ```


## New check findings

No new findings.

Made by oml review 2.6.0.

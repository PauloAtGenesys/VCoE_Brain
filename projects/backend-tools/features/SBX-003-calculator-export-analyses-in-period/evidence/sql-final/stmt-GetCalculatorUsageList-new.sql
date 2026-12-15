-- GetCalculatorUsageList
-- Screen CalculatorExport table: one row per calculator, same columns as the Excel (Id, Name, Times Used).
-- TimesUsed = number of distinct benefit analyses that use the calculator, after the filters:
-- @OnlySalesforceLinked = True: only analyses whose Value Proposition session is linked to a Salesforce Opportunity or Account
--   (ExerciseData with Label BenefitId holds the analysis id as JSON -> ProfileSalesforce). Same rule as GetCalculatorData.SQL1.
--   Performance: the set of Salesforce-linked analysis ids is computed once (SFLinked), not per calculator-analysis row.
-- @OnlyActive = True: only active calculators and active calculator-analysis links.
-- Calculators with no usage after the filters are not listed (same as the Excel).
-- Sorting: fixed whitelist on TableSort (no Expand Inline): CalculatorId, CalculatorName or TimesUsed, with a trailing DESC for descending.
--   Default (empty TableSort): Times Used descending, then Id.
-- OPTION (RECOMPILE): the optional filters are parameters, so a fresh plan per call avoids a generic catch-all plan.
-- User analyses only (SBX-002): analyses created only by the automation (every linked session Lead-generated or Automated) are not counted.
--   @LeadGeneratedStatusId / @AutomatedStatusId are set to ExerciseStatus.LeadGenerated / ExerciseStatus.Automated in the SQL node (no ids in the text). Same rule as GetCalculatorData.SQL1 (BR3).
-- Columns map by position to CalculatorUsageRow: CalculatorId, CalculatorName, TimesUsed, TotalCount, AnalysesInPeriod.
-- AnalysesInPeriod (SBX-003): number of DISTINCT analyses behind the whole table (all pages), not the sum of TimesUsed. Each analysis has AnalysisSeq = 1 on exactly one of its
--   link rows (ROW_NUMBER per analysis, after all filters), so SUM(FirstUses) OVER () counts it once. Same rows as the table: switches, period and user-created rule apply. Same logic in GetCalculatorData.SQL1.
-- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
--   @FromDate / @ToDate: NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
SELECT {Calculator}.[Id] AS CalculatorId,
       {Calculator}.[Name] AS CalculatorName,
       Usage.TimesUsed AS TimesUsed,
       COUNT(*) OVER () AS TotalCount,
       SUM(Usage.FirstUses) OVER () AS AnalysesInPeriod
FROM (
    SELECT Links.CalculatorId AS CalculatorId,
           COUNT(DISTINCT Links.BenefitAnalysisId) AS TimesUsed,
           SUM(CASE WHEN Links.AnalysisSeq = 1 THEN 1 ELSE 0 END) AS FirstUses
    FROM (
    SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
           {BenefitAnalysisCalculator}.[BenefitAnalysiId] AS BenefitAnalysisId,
           ROW_NUMBER() OVER (PARTITION BY {BenefitAnalysisCalculator}.[BenefitAnalysiId]
                              ORDER BY {BenefitAnalysisCalculator}.[CalculatorId]) AS AnalysisSeq
    FROM {BenefitAnalysisCalculator}
    INNER JOIN {BenefitAnalysis} ON {BenefitAnalysis}.[Id] = {BenefitAnalysisCalculator}.[BenefitAnalysiId]
    CROSS APPLY (
        SELECT CASE WHEN {BenefitAnalysis}.[UpdatedOn] IS NOT NULL
                     AND {BenefitAnalysis}.[UpdatedOn] > '19000101'
                    THEN {BenefitAnalysis}.[UpdatedOn]
                    ELSE {BenefitAnalysis}.[CreatedOn] END AS RefDate
    ) Ref
    INNER JOIN {Calculator} ON {Calculator}.[Id] = {BenefitAnalysisCalculator}.[CalculatorId]
    LEFT JOIN (
        SELECT DISTINCT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                                      THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BenefitAnalysisId
        FROM {ExerciseData}
        INNER JOIN {ProfileSalesforce} ON {ProfileSalesforce}.[Id] = {ExerciseData}.[ExerciseSessionId]
        WHERE {ExerciseData}.[Label] = 'BenefitId'
          AND ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL)
    ) SFLinked ON SFLinked.BenefitAnalysisId = {BenefitAnalysis}.[Id]
    LEFT JOIN (
        -- SBX-002 (BR1): analyses created only by the automation = at least one linked session and ALL linked sessions Lead-generated or Automated.
        -- One row per analysis (GROUP BY), so the join never multiplies rows. A session with NULL status counts as a user session. No linked session: no row here.
        SELECT Link.BenefitAnalysisId
        FROM (
            SELECT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                                 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BenefitAnalysisId,
                   CASE WHEN {ExerciseSession}.[SessionStatus] IN (@LeadGeneratedStatusId, @AutomatedStatusId) THEN 1 ELSE 0 END AS IsAutomation
            FROM {ExerciseData}
            INNER JOIN {ExerciseSession} ON {ExerciseSession}.[Id] = {ExerciseData}.[ExerciseSessionId]
            WHERE {ExerciseData}.[Label] = 'BenefitId'
        ) Link
        GROUP BY Link.BenefitAnalysisId
        HAVING MIN(Link.IsAutomation) = 1
    ) AutomationOnly ON AutomationOnly.BenefitAnalysisId = {BenefitAnalysis}.[Id]
    WHERE (@OnlyActive = 0 OR ({Calculator}.[Is_Active] = 1 AND {BenefitAnalysisCalculator}.[IsActive] = 1))
      AND (@OnlySalesforceLinked = 0 OR SFLinked.BenefitAnalysisId IS NOT NULL)
      AND AutomationOnly.BenefitAnalysisId IS NULL
      AND (@FromDate IS NULL OR @FromDate <= '19000101'
           OR Ref.RefDate >= CAST(@FromDate AS DATE))
      AND (@ToDate IS NULL OR @ToDate <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE))
    ) Links
    GROUP BY Links.CalculatorId
) Usage
INNER JOIN {Calculator} ON {Calculator}.[Id] = Usage.CalculatorId
ORDER BY
    CASE WHEN CHARINDEX('CalculatorId', @SortBy) > 0   AND RIGHT(@SortBy, 5) <> ' DESC' THEN {Calculator}.[Id]   END ASC,
    CASE WHEN CHARINDEX('CalculatorId', @SortBy) > 0   AND RIGHT(@SortBy, 5) = ' DESC'  THEN {Calculator}.[Id]   END DESC,
    CASE WHEN CHARINDEX('CalculatorName', @SortBy) > 0 AND RIGHT(@SortBy, 5) <> ' DESC' THEN {Calculator}.[Name] END ASC,
    CASE WHEN CHARINDEX('CalculatorName', @SortBy) > 0 AND RIGHT(@SortBy, 5) = ' DESC'  THEN {Calculator}.[Name] END DESC,
    CASE WHEN CHARINDEX('TimesUsed', @SortBy) > 0      AND RIGHT(@SortBy, 5) <> ' DESC' THEN Usage.TimesUsed     END ASC,
    CASE WHEN CHARINDEX('TimesUsed', @SortBy) > 0      AND RIGHT(@SortBy, 5) = ' DESC'  THEN Usage.TimesUsed     END DESC,
    CASE WHEN CHARINDEX('CalculatorId', @SortBy) = 0 AND CHARINDEX('CalculatorName', @SortBy) = 0 AND CHARINDEX('TimesUsed', @SortBy) = 0
         THEN Usage.TimesUsed END DESC,
    {Calculator}.[Id]
OFFSET @StartIndex ROWS FETCH NEXT @MaxRecords ROWS ONLY
OPTION (RECOMPILE)

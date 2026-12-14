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
-- Columns map by position to CalculatorUsageRow: CalculatorId, CalculatorName, TimesUsed, TotalCount.
SELECT {Calculator}.[Id] AS CalculatorId,
       {Calculator}.[Name] AS CalculatorName,
       Usage.TimesUsed AS TimesUsed,
       COUNT(*) OVER () AS TotalCount
FROM (
    SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
           COUNT(DISTINCT {BenefitAnalysisCalculator}.[BenefitAnalysiId]) AS TimesUsed
    FROM {BenefitAnalysisCalculator}
    INNER JOIN {BenefitAnalysis} ON {BenefitAnalysis}.[Id] = {BenefitAnalysisCalculator}.[BenefitAnalysiId]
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
    GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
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

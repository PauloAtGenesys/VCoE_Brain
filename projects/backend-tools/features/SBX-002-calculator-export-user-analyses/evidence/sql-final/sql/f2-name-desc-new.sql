WITH P AS (SELECT CAST('CalculatorName DESC' AS NVARCHAR(100)) AS SortBy)
-- Screen CalculatorExport table: one row per calculator, same columns as the Excel (Id, Name, Times Used).
-- TimesUsed = number of distinct benefit analyses that use the calculator, after the filters:
-- 0 = True: only analyses whose Value Proposition session is linked to a Salesforce Opportunity or Account
--   (ExerciseData with Label BenefitId holds the analysis id as JSON -> ProfileSalesforce). Same rule as GetCalculatorData.SQL1.
--   Performance: the set of Salesforce-linked analysis ids is computed once (SFLinked), not per calculator-analysis row.
-- 0 = True: only active calculators and active calculator-analysis links.
-- Calculators with no usage after the filters are not listed (same as the Excel).
-- Sorting: fixed whitelist on TableSort (no Expand Inline): CalculatorId, CalculatorName or TimesUsed, with a trailing DESC for descending.
--   Default (empty TableSort): Times Used descending, then Id.
-- OPTION (RECOMPILE): the optional filters are parameters, so a fresh plan per call avoids a generic catch-all plan.
-- User analyses only (SBX-002): analyses created only by the automation (every linked session Lead-generated or Automated) are not counted.
--   10 / 11 are set to ExerciseStatus.LeadGenerated / ExerciseStatus.Automated in the SQL node (no ids in the text). Same rule as GetCalculatorData.SQL1 (BR3).
-- Columns map by position to CalculatorUsageRow: CalculatorId, CalculatorName, TimesUsed, TotalCount.
-- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
--   CAST(NULL AS DATETIME) / CAST(NULL AS DATETIME): NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
SELECT {Calculator}.[Id] AS CalculatorId,
       {Calculator}.[Name] AS CalculatorName,
       Usage.TimesUsed AS TimesUsed,
       COUNT(*) OVER () AS TotalCount
FROM (
    SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
           COUNT(DISTINCT {BenefitAnalysisCalculator}.[BenefitAnalysiId]) AS TimesUsed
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
                   CASE WHEN OSUSR_25G_VALUEPROPOSITIONSESSION.[SessionStatus] IN (10, 11) THEN 1 ELSE 0 END AS IsAutomation
            FROM {ExerciseData}
            INNER JOIN OSUSR_25G_VALUEPROPOSITIONSESSION ON OSUSR_25G_VALUEPROPOSITIONSESSION.[Id] = {ExerciseData}.[ExerciseSessionId]
            WHERE {ExerciseData}.[Label] = 'BenefitId'
        ) Link
        GROUP BY Link.BenefitAnalysisId
        HAVING MIN(Link.IsAutomation) = 1
    ) AutomationOnly ON AutomationOnly.BenefitAnalysisId = {BenefitAnalysis}.[Id]
    WHERE (0 = 0 OR ({Calculator}.[Is_Active] = 1 AND {BenefitAnalysisCalculator}.[IsActive] = 1))
      AND (0 = 0 OR SFLinked.BenefitAnalysisId IS NOT NULL)
      AND AutomationOnly.BenefitAnalysisId IS NULL
      AND (CAST(NULL AS DATETIME) IS NULL OR CAST(NULL AS DATETIME) <= '19000101'
           OR Ref.RefDate >= CAST(CAST(NULL AS DATETIME) AS DATE))
      AND (CAST(NULL AS DATETIME) IS NULL OR CAST(NULL AS DATETIME) <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(CAST(NULL AS DATETIME) AS DATE))
    GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
) Usage
INNER JOIN {Calculator} ON {Calculator}.[Id] = Usage.CalculatorId
ORDER BY
    CASE WHEN CHARINDEX('CalculatorId', (SELECT SortBy FROM P)) > 0   AND RIGHT((SELECT SortBy FROM P), 5) <> ' DESC' THEN {Calculator}.[Id]   END ASC,
    CASE WHEN CHARINDEX('CalculatorId', (SELECT SortBy FROM P)) > 0   AND RIGHT((SELECT SortBy FROM P), 5) = ' DESC'  THEN {Calculator}.[Id]   END DESC,
    CASE WHEN CHARINDEX('CalculatorName', (SELECT SortBy FROM P)) > 0 AND RIGHT((SELECT SortBy FROM P), 5) <> ' DESC' THEN {Calculator}.[Name] END ASC,
    CASE WHEN CHARINDEX('CalculatorName', (SELECT SortBy FROM P)) > 0 AND RIGHT((SELECT SortBy FROM P), 5) = ' DESC'  THEN {Calculator}.[Name] END DESC,
    CASE WHEN CHARINDEX('TimesUsed', (SELECT SortBy FROM P)) > 0      AND RIGHT((SELECT SortBy FROM P), 5) <> ' DESC' THEN Usage.TimesUsed     END ASC,
    CASE WHEN CHARINDEX('TimesUsed', (SELECT SortBy FROM P)) > 0      AND RIGHT((SELECT SortBy FROM P), 5) = ' DESC'  THEN Usage.TimesUsed     END DESC,
    CASE WHEN CHARINDEX('CalculatorId', (SELECT SortBy FROM P)) = 0 AND CHARINDEX('CalculatorName', (SELECT SortBy FROM P)) = 0 AND CHARINDEX('TimesUsed', (SELECT SortBy FROM P)) = 0
         THEN Usage.TimesUsed END DESC,
    {Calculator}.[Id]
OFFSET 0 ROWS FETCH NEXT 100 ROWS ONLY
OPTION (RECOMPILE)

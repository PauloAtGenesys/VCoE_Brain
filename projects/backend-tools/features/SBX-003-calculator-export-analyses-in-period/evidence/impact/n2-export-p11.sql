SELECT COUNT(*) AS NRows, SUM(CAST(X.TimesUsed AS BIGINT)) AS SumUsed, MIN(X.AnalysesInPeriod) AS NMin, MAX(X.AnalysesInPeriod) AS NMax FROM (
SELECT
    {Calculator}.[Id]                AS CalculatorId,
    {Calculator}.[Name]              AS CalculatorName,
    {CalculatorStatus}.[Label]       AS CalculatorStatus,
    {Calculator}.[Is_Vertical]       AS CalculatorIsVertical,
    {Calculator}.[Is_Essential]      AS CalculatorIsEssential,
    {Calculator}.[Is_Active]         AS CalculatorIsActive,
    {EngagementChannel}.[Id]         AS EngagementChannelId,
    {EngagementChannel}.[Name]       AS EngagementChannelName,
    Usage.TimesUsed                  AS TimesUsed,
    SUM(Usage.FirstUses) OVER ()     AS AnalysesInPeriod
FROM {Calculator}
INNER JOIN (
    SELECT Links.CalculatorId AS CalculatorId,
           COUNT(DISTINCT Links.BenefitAnalysisId) AS TimesUsed,
           SUM(CASE WHEN Links.AnalysisSeq = 1 THEN 1 ELSE 0 END) AS FirstUses
    FROM (
    SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
           {BenefitAnalysisCalculator}.[BenefitAnalysiId] AS BenefitAnalysisId,
           ROW_NUMBER() OVER (PARTITION BY {BenefitAnalysisCalculator}.[BenefitAnalysiId]
                              ORDER BY {BenefitAnalysisCalculator}.[CalculatorId]) AS AnalysisSeq
    FROM {BenefitAnalysisCalculator}
    INNER JOIN {BenefitAnalysis}
            ON {BenefitAnalysis}.[Id] = {BenefitAnalysisCalculator}.[BenefitAnalysiId]
    CROSS APPLY (
        SELECT CASE WHEN {BenefitAnalysis}.[UpdatedOn] IS NOT NULL
                     AND {BenefitAnalysis}.[UpdatedOn] > '19000101'
                    THEN {BenefitAnalysis}.[UpdatedOn]
                    ELSE {BenefitAnalysis}.[CreatedOn] END AS RefDate
    ) Ref
    INNER JOIN {ExerciseData}
            ON {ExerciseData}.[Label] = 'BenefitId'
           AND TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                             THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT)
               = {BenefitAnalysis}.[Id]
    INNER JOIN {ProfileSalesforce}
            ON {ProfileSalesforce}.[Id] = {ExerciseData}.[ExerciseSessionId]
    LEFT JOIN (
        SELECT Link.BenefitAnalysisId
        FROM (
            SELECT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1
                                 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BenefitAnalysisId,
                   CASE WHEN {ExerciseSession}.[SessionStatus] IN (10, 11) THEN 1 ELSE 0 END AS IsAutomation
            FROM {ExerciseData}
            INNER JOIN {ExerciseSession} ON {ExerciseSession}.[Id] = {ExerciseData}.[ExerciseSessionId]
            WHERE {ExerciseData}.[Label] = 'BenefitId'
        ) Link
        GROUP BY Link.BenefitAnalysisId
        HAVING MIN(Link.IsAutomation) = 1
    ) AutomationOnly ON AutomationOnly.BenefitAnalysisId = {BenefitAnalysis}.[Id]
    WHERE ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL
        OR {ProfileSalesforce}.[AccountProfileId]     IS NOT NULL)
      AND AutomationOnly.BenefitAnalysisId IS NULL
      AND (CAST('2024-01-01' AS DATETIME) IS NULL OR CAST('2024-01-01' AS DATETIME) <= '19000101'
           OR Ref.RefDate >= CAST(CAST('2024-01-01' AS DATETIME) AS DATE))
      AND (CAST('2025-08-31' AS DATETIME) IS NULL OR CAST('2025-08-31' AS DATETIME) <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(CAST('2025-08-31' AS DATETIME) AS DATE))
    ) Links
    GROUP BY Links.CalculatorId
) Usage
       ON Usage.CalculatorId = {Calculator}.[Id]
LEFT JOIN {CalculatorStatus}
       ON {CalculatorStatus}.[Id] = {Calculator}.[CalculatorStatusId]
LEFT JOIN {EngagementChannel}
       ON {EngagementChannel}.[Id] = {Calculator}.[EngagementChannelId]
) X

WITH PR AS (SELECT * FROM (VALUES
('p01 none',CAST(NULL AS DATETIME),CAST(NULL AS DATETIME),0,0),
('p01 none',CAST(NULL AS DATETIME),CAST(NULL AS DATETIME),0,1),
('p01 none',CAST(NULL AS DATETIME),CAST(NULL AS DATETIME),1,0),
('p01 none',CAST(NULL AS DATETIME),CAST(NULL AS DATETIME),1,1),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATETIME),CAST(NULL AS DATETIME),0,0),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATETIME),CAST(NULL AS DATETIME),0,1),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATETIME),CAST(NULL AS DATETIME),1,0),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATETIME),CAST(NULL AS DATETIME),1,1),
('p03 sep2025',CAST('2025-09-01' AS DATETIME),CAST('2025-09-30' AS DATETIME),0,0),
('p03 sep2025',CAST('2025-09-01' AS DATETIME),CAST('2025-09-30' AS DATETIME),0,1),
('p03 sep2025',CAST('2025-09-01' AS DATETIME),CAST('2025-09-30' AS DATETIME),1,0),
('p03 sep2025',CAST('2025-09-01' AS DATETIME),CAST('2025-09-30' AS DATETIME),1,1),
('p05 to 2023-12-31',CAST(NULL AS DATETIME),CAST('2023-12-31' AS DATETIME),0,0),
('p05 to 2023-12-31',CAST(NULL AS DATETIME),CAST('2023-12-31' AS DATETIME),0,1),
('p05 to 2023-12-31',CAST(NULL AS DATETIME),CAST('2023-12-31' AS DATETIME),1,0),
('p05 to 2023-12-31',CAST(NULL AS DATETIME),CAST('2023-12-31' AS DATETIME),1,1),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATETIME),CAST('2026-12-09' AS DATETIME),0,0),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATETIME),CAST('2026-12-09' AS DATETIME),0,1),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATETIME),CAST('2026-12-09' AS DATETIME),1,0),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATETIME),CAST('2026-12-09' AS DATETIME),1,1),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATETIME),CAST('2025-08-31' AS DATETIME),0,0),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATETIME),CAST('2025-08-31' AS DATETIME),0,1),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATETIME),CAST('2025-08-31' AS DATETIME),1,0),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATETIME),CAST('2025-08-31' AS DATETIME),1,1)
) v(Pname,F,T,Sf,Act))
SELECT PR.Pname, PR.Sf, PR.Act, A.NCalc, A.SumUsed, A.NMin, A.NMax FROM PR CROSS APPLY (SELECT COUNT(*) AS NCalc, SUM(CAST(U.TimesUsed AS BIGINT)) AS SumUsed, MIN(U.AnalysesInPeriod) AS NMin, MAX(U.AnalysesInPeriod) AS NMax FROM (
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
    WHERE (PR.Act = 0 OR ({Calculator}.[Is_Active] = 1 AND {BenefitAnalysisCalculator}.[IsActive] = 1))
      AND (PR.Sf = 0 OR SFLinked.BenefitAnalysisId IS NOT NULL)
      AND AutomationOnly.BenefitAnalysisId IS NULL
      AND (PR.F IS NULL OR PR.F <= '19000101'
           OR Ref.RefDate >= CAST(PR.F AS DATE))
      AND (PR.T IS NULL OR PR.T <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(PR.T AS DATE))
    ) Links
    GROUP BY Links.CalculatorId
) Usage
INNER JOIN {Calculator} ON {Calculator}.[Id] = Usage.CalculatorId
) U) A

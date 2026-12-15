-- SBX-003 independent count (read-only). Different formulation from the statement under test: per-analysis counts, no window function, no MIN flag.
WITH Link AS (
    SELECT DISTINCT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BAId,
           {ExerciseSession}.[Id] AS SessionId,
           {ExerciseSession}.[SessionStatus] AS St,
           CASE WHEN {ProfileSalesforce}.[Id] IS NOT NULL AND ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL) THEN 1 ELSE 0 END AS IsSF
    FROM {ExerciseData}
    INNER JOIN {ExerciseSession} ON {ExerciseSession}.[Id] = {ExerciseData}.[ExerciseSessionId]
    LEFT JOIN {ProfileSalesforce} ON {ProfileSalesforce}.[Id] = {ExerciseSession}.[Id]
    WHERE {ExerciseData}.[Label] = 'BenefitId'
),
Per AS (
    SELECT BAId, COUNT(*) AS nSess, SUM(CASE WHEN St IN (10, 11) THEN 1 ELSE 0 END) AS nExcl, SUM(IsSF) AS nSF
    FROM Link WHERE BAId IS NOT NULL GROUP BY BAId
),
Ana AS (
    SELECT {BenefitAnalysis}.[Id] AS BAId,
           CAST(ISNULL(NULLIF({BenefitAnalysis}.[UpdatedOn], '19000101'), {BenefitAnalysis}.[CreatedOn]) AS DATE) AS RefD,
           MAX(CASE WHEN {Calculator}.[Is_Active] = 1 AND {BenefitAnalysisCalculator}.[IsActive] = 1 THEN 1 ELSE 0 END) AS HasActive
    FROM {BenefitAnalysis}
    INNER JOIN {BenefitAnalysisCalculator} ON {BenefitAnalysisCalculator}.[BenefitAnalysiId] = {BenefitAnalysis}.[Id]
    INNER JOIN {Calculator} ON {Calculator}.[Id] = {BenefitAnalysisCalculator}.[CalculatorId]
    GROUP BY {BenefitAnalysis}.[Id], {BenefitAnalysis}.[UpdatedOn], {BenefitAnalysis}.[CreatedOn]
),
PR AS (SELECT * FROM (VALUES
('p01 none',CAST(NULL AS DATE),CAST(NULL AS DATE),0,0),
('p01 none',CAST(NULL AS DATE),CAST(NULL AS DATE),0,1),
('p01 none',CAST(NULL AS DATE),CAST(NULL AS DATE),1,0),
('p01 none',CAST(NULL AS DATE),CAST(NULL AS DATE),1,1),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATE),CAST(NULL AS DATE),0,0),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATE),CAST(NULL AS DATE),0,1),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATE),CAST(NULL AS DATE),1,0),
('p02 from 2025-09-01',CAST('2025-09-01' AS DATE),CAST(NULL AS DATE),1,1),
('p03 sep2025',CAST('2025-09-01' AS DATE),CAST('2025-09-30' AS DATE),0,0),
('p03 sep2025',CAST('2025-09-01' AS DATE),CAST('2025-09-30' AS DATE),0,1),
('p03 sep2025',CAST('2025-09-01' AS DATE),CAST('2025-09-30' AS DATE),1,0),
('p03 sep2025',CAST('2025-09-01' AS DATE),CAST('2025-09-30' AS DATE),1,1),
('p05 to 2023-12-31',CAST(NULL AS DATE),CAST('2023-12-31' AS DATE),0,0),
('p05 to 2023-12-31',CAST(NULL AS DATE),CAST('2023-12-31' AS DATE),0,1),
('p05 to 2023-12-31',CAST(NULL AS DATE),CAST('2023-12-31' AS DATE),1,0),
('p05 to 2023-12-31',CAST(NULL AS DATE),CAST('2023-12-31' AS DATE),1,1),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATE),CAST('2026-12-09' AS DATE),0,0),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATE),CAST('2026-12-09' AS DATE),0,1),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATE),CAST('2026-12-09' AS DATE),1,0),
('p06 day 2026-12-09',CAST('2026-12-09' AS DATE),CAST('2026-12-09' AS DATE),1,1),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATE),CAST('2025-08-31' AS DATE),0,0),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATE),CAST('2025-08-31' AS DATE),0,1),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATE),CAST('2025-08-31' AS DATE),1,0),
('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATE),CAST('2025-08-31' AS DATE),1,1)
) v(Pname,F,T,Sf,Act))
SELECT PR.Pname, PR.Sf, PR.Act,
       (SELECT COUNT(*) FROM Ana A LEFT JOIN Per P ON P.BAId = A.BAId
        WHERE (PR.F IS NULL OR A.RefD >= PR.F) AND (PR.T IS NULL OR A.RefD <= PR.T)
          AND (PR.Act = 0 OR A.HasActive = 1)
          AND (PR.Sf = 0 OR ISNULL(P.nSF, 0) > 0)
          AND NOT (ISNULL(P.nSess, 0) > 0 AND P.nExcl = P.nSess)) AS NIndependent
FROM PR

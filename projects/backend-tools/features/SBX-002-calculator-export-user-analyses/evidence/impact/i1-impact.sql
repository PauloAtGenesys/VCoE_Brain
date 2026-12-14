-- SBX-002 impact (read-only). Physical table OSUSR_25G_VALUEPROPOSITIONSESSION = entity ExerciseSession (the sandbox cannot resolve {ExerciseSession} in v25).
-- Scope all = table with both switches off (no period); scope sf = Salesforce-linked analyses (export / table with the Salesforce switch). Status ids: 10 Lead-generated, 11 Automated.
WITH Link AS (
    SELECT DISTINCT
           TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BAId,
           S.ID AS SessionId,
           S.SESSIONSTATUS AS St,
           CASE WHEN {ProfileSalesforce}.[Id] IS NOT NULL
                 AND ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL) THEN 1 ELSE 0 END AS IsSF
    FROM {ExerciseData}
    INNER JOIN OSUSR_25G_VALUEPROPOSITIONSESSION S ON S.ID = {ExerciseData}.[ExerciseSessionId]
    LEFT JOIN {ProfileSalesforce} ON {ProfileSalesforce}.[Id] = S.ID
    WHERE {ExerciseData}.[Label] = 'BenefitId'
),
Per AS (
    SELECT BAId,
           COUNT(*) AS nSess,
           SUM(CASE WHEN St = 10 THEN 1 ELSE 0 END) AS nLead,
           SUM(CASE WHEN St = 11 THEN 1 ELSE 0 END) AS nAuto,
           SUM(CASE WHEN St IN (10, 11) THEN 1 ELSE 0 END) AS nExcl,
           SUM(IsSF) AS nSF,
           SUM(CASE WHEN IsSF = 1 AND St IN (10, 11) THEN 1 ELSE 0 END) AS nSFExcl
    FROM Link
    WHERE BAId IS NOT NULL
    GROUP BY BAId
),
Pairs AS (
    SELECT DISTINCT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId, {BenefitAnalysisCalculator}.[BenefitAnalysiId] AS BAId
    FROM {BenefitAnalysisCalculator}
    INNER JOIN {BenefitAnalysis} ON {BenefitAnalysis}.[Id] = {BenefitAnalysisCalculator}.[BenefitAnalysiId]
    INNER JOIN {Calculator} ON {Calculator}.[Id] = {BenefitAnalysisCalculator}.[CalculatorId]
),
Base AS (
    SELECT P.CalculatorId, P.BAId,
           ISNULL(Q.nSess, 0) AS nSess, ISNULL(Q.nLead, 0) AS nLead, ISNULL(Q.nAuto, 0) AS nAuto,
           ISNULL(Q.nExcl, 0) AS nExcl, ISNULL(Q.nSF, 0) AS nSF, ISNULL(Q.nSFExcl, 0) AS nSFExcl
    FROM Pairs P LEFT JOIN Per Q ON Q.BAId = P.BAId
),
V AS (
    SELECT B.CalculatorId, B.BAId, B.nSF, X.Variant, X.Excl
    FROM Base B
    CROSS APPLY (VALUES
        ('V0 baseline (today)', 0),
        ('V1 Lead-generated only, all sessions', CASE WHEN B.nSess > 0 AND B.nLead = B.nSess THEN 1 ELSE 0 END),
        ('V2 Automated only, all sessions', CASE WHEN B.nSess > 0 AND B.nAuto = B.nSess THEN 1 ELSE 0 END),
        ('V3 both, ALL sessions (spec BR1)', CASE WHEN B.nSess > 0 AND B.nExcl = B.nSess THEN 1 ELSE 0 END),
        ('V4 both, ANY session (rejected)', CASE WHEN B.nExcl > 0 THEN 1 ELSE 0 END),
        ('V5 both, all SF-linked sessions only', CASE WHEN B.nSF > 0 AND B.nSFExcl = B.nSF THEN 1 ELSE 0 END)
    ) X(Variant, Excl)
)
SELECT 'all' AS Scope, Variant,
       COUNT(DISTINCT CASE WHEN Excl = 0 THEN CalculatorId END) AS CalculatorsListed,
       SUM(CASE WHEN Excl = 0 THEN 1 ELSE 0 END) AS TimesUsedSum,
       SUM(Excl) AS UsesExcluded,
       COUNT(DISTINCT CASE WHEN Excl = 0 THEN BAId END) AS AnalysesCounted,
       COUNT(DISTINCT CASE WHEN Excl = 1 THEN BAId END) AS AnalysesExcluded
FROM V GROUP BY Variant
UNION ALL
SELECT 'sf', Variant,
       COUNT(DISTINCT CASE WHEN Excl = 0 THEN CalculatorId END),
       SUM(CASE WHEN Excl = 0 THEN 1 ELSE 0 END),
       SUM(Excl),
       COUNT(DISTINCT CASE WHEN Excl = 0 THEN BAId END),
       COUNT(DISTINCT CASE WHEN Excl = 1 THEN BAId END)
FROM V WHERE nSF > 0 GROUP BY Variant
ORDER BY 1, 2

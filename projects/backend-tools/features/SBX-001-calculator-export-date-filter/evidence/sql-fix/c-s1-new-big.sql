WITH PR AS (SELECT * FROM (VALUES
('p20 to 9999-12-31 only',CAST(NULL AS DATETIME),CAST('9999-12-31' AS DATETIME),0,0),
('p21 from 2025-09-01 to 9999-12-31',CAST('2025-09-01' AS DATETIME),CAST('9999-12-31' AS DATETIME),0,0),
('p22 from 2026-12-10 to 9999-12-31',CAST('2026-12-10' AS DATETIME),CAST('9999-12-31' AS DATETIME),0,0),
('p23 to 9999-12-31 F1900',CAST('1900-01-01' AS DATETIME),CAST('9999-12-31' AS DATETIME),0,0)
) v(Pname,F,T,Sf,Act))
SELECT PR.Pname, PR.Sf, PR.Act, A.NCalc, A.SumUsed, A.Chk FROM PR CROSS APPLY (SELECT COUNT(*) AS NCalc, SUM(CAST(X.TimesUsed AS BIGINT)) AS SumUsed, SUM(CAST(X.CalculatorId AS BIGINT)*X.TimesUsed) AS Chk FROM (-- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
--   PR.F / PR.T: NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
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
    WHERE ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL
        OR {ProfileSalesforce}.[AccountProfileId]     IS NOT NULL)
      AND (PR.F IS NULL OR PR.F <= '19000101'
           OR Ref.RefDate >= CAST(PR.F AS DATE))
      AND (PR.T IS NULL OR PR.T <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(PR.T AS DATE))
    GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
) Usage
       ON Usage.CalculatorId = {Calculator}.[Id]
LEFT JOIN {CalculatorStatus}
       ON {CalculatorStatus}.[Id] = {Calculator}.[CalculatorStatusId]
LEFT JOIN {EngagementChannel}
       ON {EngagementChannel}.[Id] = {Calculator}.[EngagementChannelId]
) X) A ORDER BY PR.Pname, PR.Sf, PR.Act

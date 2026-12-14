SELECT COUNT(*) AS NCalc, SUM(CAST(X.TimesUsed AS BIGINT)) AS SumUsed, SUM(CAST(X.CalculatorId AS BIGINT)*X.TimesUsed) AS Chk FROM (
-- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
--   CAST(NULL AS DATETIME) / CAST(NULL AS DATETIME): NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
-- User analyses only (SBX-002): analyses created only by the automation (every linked session Lead-generated or Automated) are not counted.
--   10 / 11 are set to ExerciseStatus.LeadGenerated / ExerciseStatus.Automated in the SQL node. Same rule as GetCalculatorUsageList (BR3).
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
    WHERE ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL
        OR {ProfileSalesforce}.[AccountProfileId]     IS NOT NULL)
      AND AutomationOnly.BenefitAnalysisId IS NULL
      AND (CAST(NULL AS DATETIME) IS NULL OR CAST(NULL AS DATETIME) <= '19000101'
           OR Ref.RefDate >= CAST(CAST(NULL AS DATETIME) AS DATE))
      AND (CAST(NULL AS DATETIME) IS NULL OR CAST(NULL AS DATETIME) <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(CAST(NULL AS DATETIME) AS DATE))
    GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
) Usage
       ON Usage.CalculatorId = {Calculator}.[Id]
LEFT JOIN {CalculatorStatus}
       ON {CalculatorStatus}.[Id] = {Calculator}.[CalculatorStatusId]
LEFT JOIN {EngagementChannel}
       ON {EngagementChannel}.[Id] = {Calculator}.[EngagementChannelId]

) X

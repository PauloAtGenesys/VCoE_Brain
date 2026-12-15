-- SQL1
-- AnalysesInPeriod (SBX-003): number of DISTINCT Salesforce-linked, user-created analyses in the period behind the whole Excel (same value on every row), not the sum of TimesUsed.
--   Each analysis has AnalysisSeq = 1 on exactly one link row (ROW_NUMBER per analysis, after all filters), so SUM(FirstUses) OVER () counts it once. Same logic in GetCalculatorUsageList.
-- Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2).
--   @FromDate / @ToDate: NULL or the null date (1900-01-01) = no limit on that side. Keep this rule identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3).
-- User analyses only (SBX-002): analyses created only by the automation (every linked session Lead-generated or Automated) are not counted.
--   @LeadGeneratedStatusId / @AutomatedStatusId are set to ExerciseStatus.LeadGenerated / ExerciseStatus.Automated in the SQL node. Same rule as GetCalculatorUsageList (BR3).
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
    -- Only benefit analyses whose Value Proposition session is linked to a Salesforce Opportunity or Account.
    -- Link: ExerciseData (Label 'BenefitId', Data = {"BenefitId":n}) -> ExerciseSession -> ProfileSalesforce.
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
    WHERE ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL
        OR {ProfileSalesforce}.[AccountProfileId]     IS NOT NULL)
      AND AutomationOnly.BenefitAnalysisId IS NULL
      AND (@FromDate IS NULL OR @FromDate <= '19000101'
           OR Ref.RefDate >= CAST(@FromDate AS DATE))
      AND (@ToDate IS NULL OR @ToDate <= '19000101'
           OR CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE))
    ) Links
    GROUP BY Links.CalculatorId
) Usage
       ON Usage.CalculatorId = {Calculator}.[Id]
LEFT JOIN {CalculatorStatus}
       ON {CalculatorStatus}.[Id] = {Calculator}.[CalculatorStatusId]
LEFT JOIN {EngagementChannel}
       ON {EngagementChannel}.[Id] = {Calculator}.[EngagementChannelId]
ORDER BY {Calculator}.[Name]
OPTION (RECOMPILE)

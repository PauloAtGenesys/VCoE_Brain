# Review: CalculatorExport

Before: CalculatorExport\_v23.oml. After: CalculatorExport\_SBX-001\_fix\_staged.oml.

**0 added, 0 removed, 0 recreated, 0 renamed, 2 changed.** 0 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

No production-rule risks found.

## Changes

### Logic

- **server action GetCalculatorData**: changed
  - step SQL1: statement changed (2817 -> 2816 characters, -1)
  - Changed lines of step SQL1: statement:

    ```diff
                 OR Ref.RefDate >= CAST(@FromDate AS DATE))
            AND (@ToDate IS NULL OR @ToDate <= '19000101'
    -            OR Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE)))
    +            OR CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE))
          GROUP BY {BenefitAnalysisCalculator}.[CalculatorId]
      ) Usage
             ON Usage.CalculatorId = {Calculator}.[Id]
      LEFT JOIN {CalculatorStatus}
             ON {CalculatorStatus}.[Id] = {Calculator}.[CalculatorStatusId]
      LEFT JOIN {EngagementChannel}
             ON {EngagementChannel}.[Id] = {Calculator}.[EngagementChannelId]
      ORDER BY {Calculator}.[Name]
      OPTION (RECOMPILE)
    + 
    ```


### Screens and UI

- **screen CalculatorExport**: changed
  - style sheet added (286 characters)
  - 2 widgets added: container, container Period
  - 9 widgets removed: switch OnlySalesforceLinkedSwitch, label, switch OnlyActiveSwitch, label, label FromDateLabel, input FromDateInput, label ToDateLabel, input ToDateInput, button ClearDatesButton
  - step GetCalculatorUsageList in GetCalculatorUsage: statement changed (4502 -> 4501 characters, -1)
  - Changed lines of screen CalculatorExport: style sheet:

    ```diff
    + .flex-wrap { flex-wrap: wrap; }
    + .align-items-flex-start { align-items: flex-start; }
    + .gap-base { gap: var(--space-base); }
    + .filter-switch { white-space: nowrap; }
    + .period-field { flex: 0 1 220px; min-width: 0; }
    + .period-message { min-height: 20px; }
    + .period-clear { padding-top: 28px; }
    ```

  - Changed lines of step GetCalculatorUsageList in GetCalculatorUsage: statement:

    ```diff
                 OR Ref.RefDate >= CAST(@FromDate AS DATE))
            AND (@ToDate IS NULL OR @ToDate <= '19000101'
    -            OR Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE)))
    +            OR CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE))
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
    + 
    ```


## New check findings

No new findings.

Made by oml review 2.6.0.

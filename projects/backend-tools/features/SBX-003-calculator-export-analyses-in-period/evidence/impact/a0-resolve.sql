-- SBX-003 probe (read-only): does {ExerciseSession} / {ExerciseStatus} resolve in the published CalculatorExport?
SELECT COUNT(*) AS Sessions, SUM(CASE WHEN {ExerciseSession}.[SessionStatus] IN ({ExerciseStatus}.[Id]) THEN 0 ELSE 0 END) AS X FROM {ExerciseSession}, {ExerciseStatus} WHERE {ExerciseStatus}.[Id] = 10

-- ora-1: calculators (BR1 all rows, BR3 order Order, Name, Id). Read only, independent of the aggregates.
SELECT c.Id, c.Name, c.Description, s.Label AS Status, c.Is_Active, c.[Order]
FROM OSUSR_r39_Calculator c
LEFT JOIN OSUSR_r39_CalculatorStatus1 s ON s.Id = c.CalculatorStatusId
ORDER BY c.[Order], c.Name, c.Id;

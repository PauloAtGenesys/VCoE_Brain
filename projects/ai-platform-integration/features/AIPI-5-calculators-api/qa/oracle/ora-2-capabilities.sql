-- ora-2: capabilities per calculator (BR7 active link and active child, Q16 distinct, BR3 Name then Id)
SELECT DISTINCT cc.CalculatorId, k.Id, k.Name
FROM OSUSR_yke_CapabilityCalculator cc
JOIN OSUSR_09f_ProductCapability1 k ON k.Id = cc.CapabilityId
WHERE cc.Is_Active = 1 AND k.Is_Active = 1
ORDER BY cc.CalculatorId, k.Name, k.Id;

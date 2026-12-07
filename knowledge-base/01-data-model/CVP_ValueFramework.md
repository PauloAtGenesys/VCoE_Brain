# CVP_ValueFramework (UI module) - data model

Source: Dev export, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: CVP App Value Framework ([../02-apps/cvp-app-value-framework.md](../02-apps/cvp-app-value-framework.md)). Reactive Web module, End-User layer. It owns **no business entity**; the master data lives in the 24 `CVP_VF_*` modules ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Only two static entities for the navigator.

## Static entities (both Public)
### ValueFrameworkBackofficeNavigatorSection
Attributes: Id (Integer), Label (Text 50), Order (Integer), Is_Active (Boolean), all mandatory.
| Identifier | Label | Order |
|---|---|---|
| Industry | Industry | 1 (inactive) |
| Journey | Journey | 2 (inactive) |
| Context | Context | 3 |
| Performance | Performance | 4 (inactive) |
| Solution | Solution | 5 |
| Services | Services | 7 |
| Narrative | Narrative | 11 |
| EOP | EOP | 12 |
The navigator reads only active sections, so the items of Industry, Journey and Performance are not reachable.

### ValueFrameworkBackofficeNavigatorItem
Attributes: Id, Label (Text 50), Order, Is_Active (mandatory), `ValueFrameworkSectionId` (Section Identifier), `ValueFrameworkItemURL` (Text, unused).
26 records; the full list with section, order, active flag and the editor block each one opens is in [../02-apps/cvp-app-value-framework.md](../02-apps/cvp-app-value-framework.md) section 3.2. Inactive records: `Context_BusinessGoals`, `Context_BusinessChallenges`, `Solution_FunctionalUseCases`, `Solution_OperationalTactics`.

```mermaid
erDiagram
  ValueFrameworkBackofficeNavigatorItem }o--o| ValueFrameworkBackofficeNavigatorSection : "ValueFrameworkSectionId"
```
No structures, server actions or site properties (system ones only).

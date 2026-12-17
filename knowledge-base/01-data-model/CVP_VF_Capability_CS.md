# CVP_VF_Capability_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: product **Capabilities** (what the Genesys platform can do) and the **Capability Areas** that group them; statements per capability (value, pain point, feature, differentiator). Capability-to-area links are in `CVP_VF_Relationships_CS` *(inferred: no FK here)*.

## Entities
| Entity | Public / read only | Attributes | FKs / delete rules |
|---|---|---|---|
| Capability | Yes / Yes | Id (Long, auto), Name (Text 128, label attr), Description (Text 512), CreatedBy, CreatedOn (M), UpdatedBy, UpdatedOn (M), Is_Active (M, default True) | User (Protect) |
| CapabilityArea | Yes / Yes | Id, Name (Text 128), Description (Text 512), audit as above | User (Protect) |
| CapabilityStatement | **No (private)** | Id = Capability Identifier (**1:1 extension, PK is FK to Capability, Protect**), CapabilityStatementTypeId (static FK, optional, Protect), Statement (Text 1024), audit | Capability, CapabilityStatementType |

### Static entity CapabilityStatementType (Public, read only, translations on; Id Integer, Label Text 50, Order, Is_Active)
Value (1), PainPoint (2; label "PainPoint"), Feature (3), Differentiator (4).

```mermaid
erDiagram
  CapabilityStatement |o--|| Capability : "Id (1:1, Protect)"
  CapabilityStatement }o--o| CapabilityStatementType : CapabilityStatementTypeId
```
Note: a 1:1 key means a capability holds a single statement of one type: the "type" dimension is therefore not multi-valued *(inferred; the private entity is not writable via a wrapper in this module)*.

## Logic (Public)
`Capability_CreateOrUpdate`, `Capability_ToggleActive`, `CapabilityArea_CreateOrUpdate`, `CapabilityArea_ToggleActive`. **No `_Delete` wrappers** (unlike most VF modules) and no wrapper for `CapabilityStatement` (private entity; probably written inside `Capability_CreateOrUpdate` *(unverified)*). None referenced inside the module. Roles: system only.

## AIPI-5 verification (2026-12-15)
`Capability.Name` is **optional** (not mandatory), so a null or empty name can exist; the Calculators API returns it as `null` (read through `CVP_CalculatorCatalog_BL`). `Is_Active` mandatory, default True.

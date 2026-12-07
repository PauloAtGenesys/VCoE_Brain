# CVP_AccessRights_LIB — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Access Rights`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Access Rights ([../02-apps/cvp-access-rights.md](../02-apps/cvp-access-rights.md)). Module type: Service (Foundation-named `_LIB`, but a Service module). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### UserLevel (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### UserType (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

## Static entities (records)
### UserLevel (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| Administrator | "Administrator" | 4 | True |
| BusinessOwner | "BusinessOwner" | 3 | True |
| Management | "Management" | 2 | True |
| Regular | "Regular" | 1 | True |

### UserType (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| Consultant | "Consultant" | 5 | True |
| Customer | "Customer" | 4 | True |
| Employee | "Employee" | 1 | True |
| Partner | "Partner" | 2 | True |
| Prospect | "Prospect" | 3 | True |

## Logic and notes
| Action | Type | Inputs | Outputs | Behaviour |
|---|---|---|---|---|
| `GetUserAccessRights` | **Service action**, Public | UserId (User Identifier) | `AccessRights` (structure `UserAccessRightsParameters`: UserTypeId, UserLevelId) | Calls `IdentifyUserType`; Prospect / Customer / Partner get level Regular; other types (Employee, Consultant) call `IdentifyUserLevel`. 31 call sites across Backoffice, Connected Insights, ValueProposition_CW, Automation, GenesysSpark_TH, Backend Tools. |
| `IdentifyUserType` | Server action, Public | UserId | UserType | Reads the user's **groups** (`Group_User` x `Group`): `employeetype.Employee` or `employeetype.Contingent Worker` -> Employee; else `ispartner.true` -> Partner; else `iscustomer.true` -> Customer; else `isconsultant.true` -> Consultant; else Prospect. Group names are literals (provisioned by the identity provider, *inferred*). 4 sequential queries. |
| `IdentifyUserLevel` | Server action, private | UserId | UserLevel | Reads the user's **roles** by name: `CVP_Administrator` -> Administrator; else `CVP_BusinessOwner`; else `CVP_Management`; else Regular. Role names are literals, up to 3 queries. |

Roles defined in this module (platform roles, granted in Service Center / the IdP; no action checks them as `Check<Role>Role`, they are only looked up by name): `CVP_Administrator`, `CVP_BusinessOwner`, `CVP_Management`, `CVP_Regular`.
Structure: `UserAccessRightsParameters` (UserTypeId, UserLevelId, not read in full). No site properties, timers, REST or Advanced SQL.

## Notes
- Only the two static lookups are owned here (`UserLevel`: Regular < Management < BusinessOwner < Administrator by `Order`; `UserType`: Employee, Partner, Prospect, Customer, Consultant). They are not referenced by FK anywhere in this module.
- Both statics follow the team static shape (Integer Id, Label 50, Order, Is_Active), matching TC-ENT-03.
- Because the roles are looked up by **name** with queries on `User_Role`/`Role` instead of `CheckCVP_AdministratorRole`, renaming a role silently demotes everyone to Regular.

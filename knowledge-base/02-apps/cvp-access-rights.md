# CVP Access Rights

Source: local `.oml` snapshot of Dev (folder `CVP Access Rights`), read only with `oml` (inspect / describe / query / map), 2026-12-07, os-architect (Wave 2b, full depth). 3 modules, all **Service** type: `CVP_AccessManagement_CS`, `CVP_AccessManagement_BL`, `CVP_AccessRights_LIB`. Statements marked *(inferred)* or *(unverified)* were not read directly. Data models: [../01-data-model/CVP_AccessManagement_CS.md](../01-data-model/CVP_AccessManagement_CS.md), [../01-data-model/CVP_AccessRights_LIB.md](../01-data-model/CVP_AccessRights_LIB.md).

**Function (landscape row):** (1) Classifies a platform user into a type (Employee, Partner, Customer, Consultant, Prospect) and a level (Regular, Management, BusinessOwner, Administrator) for the CVP apps; (2) nightly timer that deactivates platform users who have not logged in for N days or whose deadline passed.

## 1. Purpose
Two separate concerns share the application:
- **Access classification** (`CVP_AccessRights_LIB`): the CVP apps ask one service action, `GetUserAccessRights(UserId)`, to decide what a user may see (type and level). It reads platform **groups** (identity-provider attributes) and platform **roles**; it has no UI.
- **Access lifecycle** (`CVP_AccessManagement_*`): deactivates stale platform users (the `User` entity of the platform, **all users of the environment**, not only CVP users) at 02:00 every day, with per-user deadlines and a configurable default.

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_AccessRights_LIB | Foundation by name (`_LIB`), Service type | Static `UserLevel`, `UserType`; structure `UserAccessRightsParameters`; service action `GetUserAccessRights`; server actions `IdentifyUserType` (Public), `IdentifyUserLevel` (private); roles `CVP_Administrator`, `CVP_BusinessOwner`, `CVP_Management`, `CVP_Regular` | Classification |
| CVP_AccessManagement_CS | Core | Entities `MaxDaysOffline`, `UserDeadline`; wrappers `CreateUpdate_UserDeadline`, `Delete_UserDeadLine` | Settings and deadlines |
| CVP_AccessManagement_BL | Core | Timer `Timer_DeactivateUser` (cron `0 2 * * *`, priority Normal, timeout 20 min) -> `DeactivateUser`; `ActivateUser(UserId list)` (Advanced SQL); `Get_MaxDaysOffline`, `Set_MaxDaysOffline`, `Set_MaxDaysOfflineDefaultValue`, `Timer_DeactivateUser_Init`; role `DeactivateUserManager`; site property `MaxDaysOffline` (Integer, default 30) | Lifecycle |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| User type | Employee (group `employeetype.Employee` or `employeetype.Contingent Worker`), Partner (`ispartner.true`), Customer (`iscustomer.true`), Consultant (`isconsultant.true`), else Prospect |
| User level | Administrator (role `CVP_Administrator`), BusinessOwner (`CVP_BusinessOwner`), Management (`CVP_Management`), else Regular. Only Employees and Consultants are evaluated; Prospect, Customer and Partner are always Regular |
| Offline / deadline | A platform user who has not logged in for `MaxDaysOffline` days (default 30) is deactivated; a `UserDeadline` row fixes an absolute end date per user |

## 4. Business rules found in logic
1. **`IdentifyUserType`** (4 sequential queries on `Group_User`/`Group`, in precedence order): Employee > Partner > Customer > Consultant > Prospect. The group names are literals; the groups come from the identity provider (SSO claims, *inferred*).
2. **`GetUserAccessRights`**: for Prospect, Customer and Partner it returns level Regular without reading roles; otherwise `IdentifyUserLevel` (up to 3 queries on `User_Role`/`Role` by role **name**).
3. **`DeactivateUser`** (timer, 02:00): (a) all active platform users with `DiffDays(User.Last_Login, CurrDateTime()) > Site.MaxDaysOffline` are set `Is_Active = False` one by one with `CreateOrUpdateUser`; (b) all active users with `UserDeadline.Deadline < CurrDate()` are deactivated. No exclusions, no log, no commit per chunk. *(Inferred, untested)*: a user who never logged in has no last-login date, so the difference is huge and he is deactivated on the first night.
4. **The timer ignores the entity**: `Get_MaxDaysOffline` returns the `MaxDaysOffline` row (fallback to the site property) but `DeactivateUser` reads `Site.MaxDaysOffline` directly, so the configurable value in the entity has no effect (and no screen in the Dev map edits it).
5. **`ActivateUser(UserId: List of IntegerLiteral)`**: Advanced SQL `Update {User} set {User}.[Is_Active] = 1 where {User}.[Id] in (@UsersId)` with the ids made safe by `Sanitization.BuildSafe_InClauseIntegerList` (Forge extension `Sanitization`): the inline list is sanitised, so the SQL-injection check passes. It reactivates any user ids passed.

## 5. Roles and authorisation
- Roles defined: `CVP_Administrator`, `CVP_BusinessOwner`, `CVP_Management`, `CVP_Regular` (in the LIB) and `DeactivateUserManager` (in the BL). The code **never calls `Check<Role>Role`**: the four CVP roles are only read by **name** to compute the level; `DeactivateUserManager` is checked nowhere (*inferred*: intended for a screen that does not exist in the Dev map).
- Consumers enforce what the level means (Backoffice, Connected Insights, ValueProposition_CW...), so the real authorisation is distributed in 9 applications.
- `ActivateUser`, `Set_MaxDaysOffline`, `CreateUpdate_UserDeadline`, `Delete_UserDeadLine` are Public with no role check: any consumer can reactivate platform users or move deadlines. `GetUserAccessRights` takes any `UserId` from the caller (it does not use the current user), so a consumer can read the type and level of any user (the data is low sensitivity). **BLOCKER-level against os-standards section 6** for the missing server-side authorisation of `ActivateUser` (privilege of the whole environment).

## 6. Integrations and settings
No REST/SOAP. External dependency: the identity provider's group provisioning (`employeetype.*`, `ispartner.true`, `iscustomer.true`, `isconsultant.true`) *(unverified)*. Site property `MaxDaysOffline` Integer, default `30`, not secret (per environment). No feature toggles. Timer `Timer_DeactivateUser`: `Timer_DeactivateUser_Init` calls the generated `WakeTimer_DeactivateUser` (the wake-up wrapper is unused in the map).

## 7. Dependencies (producer / consumer)
| Module | Consumes | Consumed by (Dev map) |
|---|---|---|
| CVP_AccessRights_LIB | (System) only | **9 applications / 16 modules** (31 call sites of `GetUserAccessRights`): CVP App Backoffice (Automation, Snowflake, ValueFramework, ValueProposition CW), Connected Insights (app and CW), Value Proposition CW, Automation (AnalysisInsights_BL, Analysis_CS, EOP_CS), Genesys Spark Theme, Backend Tools (InsightsAutomationCheck, TokenAutomationCheck), Leadgen Value of AI, IBD Survey Taker (`IdentifyUserType`) |
| CVP_AccessManagement_BL | CVP_AccessManagement_CS, `Sanitization` | No consumer in the Dev map (all 5 public actions unused; the timer runs on its own) |
| CVP_AccessManagement_CS | (System) | CVP_AccessManagement_BL; `CreateUpdate_UserDeadline` has no caller |

Clean direction: the LIB has no business references (good), but three **Core `_CS`/`_BL` modules of the automation pipeline (EOP_CS, Analysis_CS) depend on a Foundation-named LIB** for rights: acceptable (Core -> Foundation). `GenesysSpark_TH` (theme, Foundation) calling `GetUserAccessRights` couples the theme to rights logic *(MINOR)*.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | `ActivateUser` Public, no role check, reactivates any user ids (Advanced SQL on the platform `User`) | Anyone referencing the module can re-enable a deliberately deactivated account | `DeactivateUserManager` check on the action; log who and which ids |
| MAJOR | Nightly deactivation acts on **all** platform users with no exclusion list and no log; probable deactivation of never-logged-in users | Can lock out service/integration accounts, new users, admins of other apps | Exclude service accounts and users created in the last N days, log each change (`LogMessage` or an activity table), confirm behaviour for `Last_Login` null in Dev |
| MAJOR | `MaxDaysOffline` entity is ignored by the timer; site property is the only source | Two sources of truth, a UI/action that has no effect | Use `Get_MaxDaysOffline` in `DeactivateUser` or delete the entity |
| MAJOR | Roles read by literal name through platform tables; `Check<Role>Role` not used; consumer-side meaning of levels | Rename of a role silently demotes; authorisation spread over 9 apps | Use `Check<Role>Role` inside one `CheckAccess` facade; document the level matrix |
| MAJOR | Timer handles all users in one request, saving row by row, no commit per chunk | Fine today, fragile if the user table grows (20-minute timeout) | Max records + `CommitTransaction` per batch |
| MINOR | `IdentifyUserType` is 4 sequential queries per call and `GetUserAccessRights` is called by every screen of several apps (31 sites) | Repeated lookups per request | One query on groups, cache per session (client/session variable) |
| MINOR | Names: `CreateUpdate_UserDeadline`, `Delete_UserDeadLine`, `Set_MaxDaysOffline`, `Timer_DeactivateUser_Init` (not the TC-ACT-01 template); entity attributes have no audit; entities not read-only exposed (Expose Read Only = No on both) | Convention drift | Rename; Expose Read Only = Yes |
| MINOR | Foundation-named module (`_LIB`) of type Service holds statics used for business logic (user types and levels) | Business concept in Foundation | Acceptable as shared reference; confirm owner |
| MINOR | Group/role literals, no descriptions | Hidden contract with the identity provider | Put names in Site Properties or statics; document |
| INFO | `UserLevel`/`UserType` statics are not referenced by FK | None | None |

## 9. Open questions
1. Which screen manages users, deadlines and `DeactivateUserManager`? (None in the Dev map.)
2. Who provisions the groups `employeetype.*`, `ispartner.true`, `iscustomer.true`, `isconsultant.true` and the roles `CVP_*`?
3. Is deactivating **every** platform user of the environment (including non-CVP apps) intended? Does `Last_Login` null deactivate new users?
4. Does the environment run `Timer_DeactivateUser` in Dev? Who is notified of deactivations?
5. Is the 4 + 4 matrix of type x level enforced consistently in the apps?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Roles | `CVP_<Level>` business roles (`CVP_Administrator`, `CVP_BusinessOwner`, `CVP_Management`, `CVP_Regular`) defined in the LIB | CVP_AccessRights_LIB | 4/4 roles | New (and `DeactivateUserManager` outlier) |
| Statics | `UserLevel`, `UserType` follow Id/Label/Order/Is_Active | CVP_AccessRights_LIB | 2/2 | Matches TC-ENT-03 |
| Module naming | `CVP_AccessManagement_<CS|BL>`, `CVP_AccessRights_LIB` | 3 modules | 3/3 | Matches TC-MOD-01, TC-MOD-02 |
| Actions | `Identify<Concept>` for classification; `Get_<Setting>`/`Set_<Setting>` for settings; timer `Timer_<Verb><Object>` with `_Init` wake wrapper | IdentifyUserType, Get_MaxDaysOffline, Timer_DeactivateUser | 3 groups | New (weak) |
| Folders | Folders by capability (`ActivateUsers`, `DeactivateUser`, `OfflinePeriod`, `CVP_UserLevel`), not `<Concept>APIs` | AccessManagement_BL, AccessRights_LIB | 2/2 | Contradicts TC-OTHER-01 (inconsistency) |
| Advanced SQL | Inline lists made safe with `Sanitization.BuildSafe_InClauseIntegerList` before `Expand Inline` | ActivateUser | 1/1 | New (matches baseline section 3) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| User type | Classification of the person (Employee, Partner, Customer, Consultant, Prospect) from IdP groups | IdentifyUserType |
| User level | Seniority/permission tier for CVP (Regular, Management, BusinessOwner, Administrator) from platform roles | IdentifyUserLevel |
| Contingent Worker | Group value treated as Employee | `employeetype.Contingent Worker` |
| Max days offline | Days without login before a platform user is deactivated (default 30) | Site property description |
| User deadline | Absolute date after which a user loses access | UserDeadline entity |

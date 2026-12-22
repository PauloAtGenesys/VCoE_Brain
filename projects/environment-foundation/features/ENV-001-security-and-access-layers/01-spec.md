# ENV-001 — Security and access-rights layers (Security_LIB, Access_LIB) — Spec

Status: Approved by developer, pending PO
Version: 0.1
Approved by: Paulo Resende (developer) 2026-12-22; pending — Gio (PO)
Source card: none (internal ID, no Aha! card, as FLR-001). Source of decisions: [ADR 05](../../../flare-theme/adr/05-security-and-access-rights-two-layers.md) (decisions 1 to 10) and [design draft v0.3](../../../flare-theme/docs/security-and-access-rights-draft.md) (all questions closed 2026-12-22). Facts about the seed: `knowledge-base/02-apps/cvp-access-rights.md` and `knowledge-base/01-data-model/CVP_AccessRights_LIB.md` (Dev, 2026-12-07; *unverified* against today's Dev).

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-22 | First draft. Developer approved 2026-12-22 with decisions: Q1 = (b) guard `ActivateUser` in a small extra slice S7; Q3 = new level roles in `Security_LIB`, one-off mapping from `CVP_*`; Q6 = keys case-sensitive, fixed format `<app>.<area>.<action>`. Q4, Q5 recommended yes, pending PO | Paulo (developer); PO pending |

## 1. Context & Goal
**Problem.** Authorisation in the environment is spread over the consuming apps. The only shared piece, `CVP_AccessRights_LIB`, has these findings (KB, *unverified* today):
1. Roles `CVP_*` are read **by literal name** through platform tables; `Check<Role>Role` is never used. Renaming a role silently demotes everybody to Regular.
2. `GetUserAccessRights(UserId)` accepts **any** `UserId`, not the current user (IDOR-shaped).
3. 4 queries per call for the type, up to 3 for the level, **no cache**; 31 call sites in 9 applications (KB).
4. `ActivateUser` (`CVP_AccessManagement_BL`) is public with no role check and reactivates any platform user (BLOCKER, os-standards section 6).
5. Group and role names are literals in code; the module is called `CVP_` but serves the whole environment.

**Goal.** Two independent, business-agnostic Foundation modules, without `CVP_` prefix, seeded from `CVP_AccessRights_LIB` with the findings fixed:
- `Security_LIB` (identity and enforcement): who the **current** user is (type, level), role checks with `Check<Role>Role`, guards for public actions.
- `Access_LIB` (policy by thresholds): permission key -> minimum level + allowed types; returns the list of keys granted to the **current** user, cached per session; uses `Security_LIB`.

**Value.** Every app can show only what a user may see (keys as data) **and** refuse the same thing on the server, with one tested implementation instead of 9 copies. Working names are decided (ADR 05, decision 10).

**Constraints (not design).** The Flare theme references neither module (ADR 05, decision 3). Hiding a menu entry is usability, not security: the server decides. The decision must run in the caller's own session (see assumption A3).

## 2. Scope (in / out)
In:
- `Security_LIB` and `Access_LIB`, each in its own new application (names for the design), Foundation layer.
- Levels (Regular < Management < BusinessOwner < Administrator) and types (Employee, Partner, Customer, Consultant, Prospect) as in `CVP_AccessRights_LIB`.
- Policy by thresholds (ADR 05, decision 2), keys by type from day one (decision 8).
- Server-side refusal contract and denial logging.
- Security tests as acceptance criteria (section 4) and a Dev test fixture (test users by type and level, test keys, test public action).

Out (planned elsewhere, none done here):
- Migrating the **9 consuming applications** / 16 modules / 31 call sites (KB list: CVP Backoffice modules, Connected Insights, Value Proposition CW, Automation, Genesys Spark theme, Backend Tools, Leadgen Value of AI, IBD Survey Taker). Follow-up feature `ENV-002` (proposed), one app per slice. `CVP_AccessRights_LIB` stays untouched and in use until each app migrates.
- Back-office navigation module (`Backoffice_Navigation_CS`) and the real production keys for the back-office menu.
- The Flare `Menu` block and the **Flare "No permission" page** (`LayoutBlank`, decision 9): **dependency, owned by the Flare theme**. This feature only guarantees the server-side refusal and the wording rule (BR14); the page is not built here.
- A grants table and admin screen (option B); new roles, levels or types (decision 6).
- Fixing the lifecycle timer problems of `CVP_AccessManagement_*` (nightly deactivation of all users, `MaxDaysOffline` ignored). Only `ActivateUser` is touched, see Q1.
- Provisioning of the identity-provider groups and of the platform roles (VCoE team: the developer or Gio, decision 7).
- Evaluating the level of Partner, Customer and Prospect (stays fixed to Regular, BR4).

## 3. Roles & Permissions
**Actors** (not application roles of a UI: these modules have no screens).
| Actor | Definition |
|---|---|
| Anonymous | Not logged in. No type, no level. |
| Employee / Consultant | Type from groups; level from level roles: Regular, Management, BusinessOwner, Administrator |
| Partner, Customer, Prospect | Type from groups (Prospect = authenticated, no matching group); level is always Regular |
| App developer | Consumer of the public actions of both modules (calls them in the app) |
| VCoE team (developer, Gio) | Provisions groups and roles; maintains the policy rows and site properties |

**Type x level matrix** (what can occur): Employee and Consultant x 4 levels = 8 combinations; Partner, Customer, Prospect x Regular = 3 combinations; Anonymous = no combination. 11 combinations + Anonymous are the fixture of the tests (S6).

**Roles defined by the modules.** The four level roles live in `Security_LIB` and the checks use `Check<Role>Role` (BR4). Their names are a design decision. Mapping existing users from `CVP_*` roles to them is part of migration (Q3).

**Who may call what.** Every public action of both modules is either (a) a read about the **current** user, or (b) a guard that refuses. No public action reads or changes another user's data (BR5). Maintaining the policy rows is a Studio/data change by the VCoE team in this version (no screen).

## 4. Requirements and acceptance criteria

### ENV-001-R1 — Current-user context
As an app developer, I want to know the type and level of the logged-in user from one call, so that I never decide on a user id supplied by someone else.
Business rules: BR1, BR2, BR3, BR4, BR5, BR6, BR15, BR19

**AC-1 Type by group precedence**
  Given a user belonging to the groups for Partner and for Customer
  When the current-user context is requested
  Then the type is Partner (Employee > Partner > Customer > Consultant > Prospect)
**AC-2 Employee via either group**
  Given a user in the group configured as "Employee" or in the one configured as "Contingent Worker"
  When the context is requested
  Then the type is Employee in both cases
**AC-3 No matching group**
  Given an authenticated user in none of the configured groups
  Then the type is Prospect and the level is Regular
**AC-4 Highest level role wins**
  Given an Employee holding the Management and the BusinessOwner level roles
  Then the level is BusinessOwner
**AC-5 No level role**
  Given an Employee holding no level role
  Then the level is Regular (a legitimate result, not an error)
**AC-6 Level not evaluated for Partner, Customer, Prospect (negative)**
  Given a Partner holding the Administrator level role
  Then the level is Regular
**AC-7 Consultant is evaluated (as today)**
  Given a Consultant holding the Management role
  Then the level is Management
**AC-8 Anonymous (SECURITY)**
  Given nobody is logged in
  When the context is requested
  Then the result is "no user": no type, no level, and every check of R2 and R3 denies
**AC-9 No caller-supplied user id (SECURITY, IDOR)**
  Given the public surface of `Security_LIB` and `Access_LIB`
  When the signatures are inspected
  Then no action that returns type, level, a decision or a granted-key list has an input that identifies a user (UserId, username, email)
**AC-10 Another user's id has no effect (SECURITY, IDOR)**
  Given user A (Regular) is logged in and knows the id of user B (Administrator)
  When A calls every public read action (with whatever inputs they accept)
  Then every answer describes A and never B
**AC-11 Group name configuration**
  Given the group names are site properties
  When one is changed to a new value in Dev
  Then the user in the new group gets the type, with no code change
**AC-12 Empty or unset group property never matches (negative, SECURITY)**
  Given a group site property is empty
  When any user's context is requested
  Then that property matches nobody (the user does not become Employee) and one error is logged
**AC-13 Role renamed, no silent demotion (SECURITY)**
  Given an Administrator, and the Administrator level role is renamed in the model and published
  When the context is requested
  Then the level is still Administrator
**AC-14 Fail closed on error (SECURITY)**
  Given reading groups or roles fails (simulated in the test module)
  Then the call fails with the refusal of BR15; no level above Regular and no type above Prospect is returned, and the error is logged

### ENV-001-R2 — Role checks and guards on public actions
As an app developer, I want guards that refuse a call on the server before anything is read or changed, so that screens and public actions are protected even when the menu is bypassed.
Business rules: BR4, BR12, BR13, BR14, BR15, BR16

**AC-15 Guard by minimum level**
  Given a guard "requires level Management"
  When a Regular user calls the protected test action
  Then the action is refused and no data was read or changed
  And when a Management, BusinessOwner or Administrator user calls it, it runs
**AC-16 Guard by type (SECURITY, partner and customer)**
  Given a guard "requires type Employee or Consultant"
  When a Partner, a Customer, a Prospect or an Anonymous user calls the protected test action
  Then each is refused (4 cases)
**AC-17 User without any level role (SECURITY)**
  Given an Employee with no level role calls an action guarded at Management
  Then it is refused; the same user succeeds on an action guarded at Regular
**AC-18 Direct URL, no role (SECURITY)**
  Given a test screen whose role is the platform role of the required level
  When a user without that role types the screen URL
  Then the platform refuses it (no role = no screen) and the response is the same as for a URL that does not exist (see AC-20)
**AC-19 Guard on every action that changes data (SECURITY)**
  Given the reference protected action(s) of the fixture (a write on a test entity and a read of protected test data)
  When called by an Anonymous user, by a lower level and by a wrong type
  Then 0 rows are written, 0 protected rows are returned, in every case
**AC-20 Denial does not reveal existence (SECURITY)**
  Given a protected record that exists and an id that does not exist
  When an unauthorised user requests each one
  Then the refusal (type, message, status) is identical for both, and contains no key, level, type, role name or record data
**AC-21 Denial is logged without personal data**
  Given a refused call
  Then one server-side log entry exists with timestamp, module, action, required key or level and outcome; it contains no name, e-mail, group name or token (BR16)
**AC-22 Guard evaluates the current request (SECURITY)**
  Given a user who held Management, whose role is revoked while the session is still open
  When the user calls an action guarded at Management again
  Then it is refused (enforcement is not stale)
**AC-23 Reference protected action for the `ActivateUser` finding**
  Given the reference action that mirrors `ActivateUser` in the fixture (changes the active flag of a test user)
  When it is called by anyone below Administrator, by a non-Employee/Consultant type or by Anonymous
  Then it is refused and the test user is unchanged; when called by an authorised user it runs and logs who and which ids (see Q1 for the real `ActivateUser`)

### ENV-001-R3 — Policy: permission keys by thresholds
As an app owner, I want each permission key to map to a minimum level and allowed types, so that an app decides who sees and does what with data, not with code.
Business rules: BR7, BR8, BR9, BR17, BR18, BR20

**AC-24 Threshold, level**
  Given key K with minimum level Management and allowed types Employee
  Then an Employee at Regular is denied, at Management, BusinessOwner and Administrator is granted (boundary: exactly Management)
**AC-25 Threshold, type**
  Given key K with minimum level Regular and allowed types Partner
  Then a Partner is granted; an Employee, a Customer, a Consultant and a Prospect are denied
**AC-26 Both conditions needed**
  Given key K with minimum level BusinessOwner and allowed types Employee and Consultant
  Then an Employee Management is denied, an Employee BusinessOwner is granted, a Partner (Regular) is denied
**AC-27 Partner and customer keys from day one**
  Given keys defined for Partner and for Customer
  Then a Partner is granted only the keys that list Partner, a Customer only those that list Customer, and a Partner with the Administrator role gets no Employee-only key
**AC-28 Unknown key denied (negative, SECURITY)**
  Given a key that has no policy row
  Then the decision is denied for every actor, Administrator included
**AC-29 Empty key denied (negative, SECURITY)**
  Given an empty, blank or null key is checked
  Then the decision is denied (the permission-free entry is the theme's concern, not a granted key)
**AC-30 Invalid policy row denied (negative)**
  Given a policy row with no allowed type or no minimum level
  Then the key is denied and the row is reported in the log
**AC-31 Exact key match**
  Given key `test.area.read` is defined
  Then `TEST.AREA.READ`, ` test.area.read ` and `test.area` are denied (BR17)
**AC-32 Business-agnostic (negative)**
  When the code and configuration of both modules are searched for `CVP`
  Then there are 0 matches in element names, role names and literals (seed keys, if any, are test keys)

### ENV-001-R4 — Granted keys of the current user, cached per session
As an app developer, I want one call that returns the keys the current user is granted, so that the layout passes them as data to the menu (the theme references nothing).
Business rules: BR5, BR6, BR10, BR11, BR15, BR18

**AC-33 List content**
  Given the fixture has 6 test keys with different thresholds
  Then for each of the 12 actors of the matrix the list holds exactly the keys that BR7 grants, no duplicates, as a list of text
**AC-34 Nothing granted**
  Given a user with no grants, or Anonymous
  Then the list is empty (not an error, not null)
**AC-35 Only keys are returned (SECURITY)**
  Then the answer holds permission keys only: no levels, types, role or group names, or other keys' policy
**AC-36 Once per session (performance)**
  Given the same session requests the list 20 times
  Then the policy and the user context are read once (1 evaluation, measured by a counter or log in Dev)
**AC-37 Not shared between users (SECURITY)**
  Given user A (Administrator) logs in, then logs out, then user B (Regular) logs in on the same browser
  Then B's list never contains a key granted only to A; and two sessions of two users open at the same time get two different lists
**AC-38 Invalidation on session change**
  Given a user whose level role changed during a session
  Then the list of the current session is unchanged (until the end of the session), and the new session gets the new list (BR11, assumption A4)
**AC-39 Anonymous then logged-in**
  Given an Anonymous visitor requested the list (empty) and then logs in
  Then the next request returns the list of the logged-in user, not the cached empty one
**AC-40 Fail closed (SECURITY)**
  Given the policy cannot be read
  Then the call returns an empty list and logs an error, never a partial or all-keys list

### ENV-001-R5 — Enforcement by permission key
As an app developer, I want to guard a public action with the same permission key the menu uses, so that menu and server cannot disagree.
Business rules: BR7, BR8, BR12, BR13, BR14

**AC-41 Key guard grants and refuses**
  Given the reference action guarded with key K
  Then it runs for every actor BR7 grants and is refused for the others, with the same actor matrix as AC-33 (menu and guard agree: 12 actors x 6 keys, 0 mismatches)
**AC-42 Unknown or empty key refuses (SECURITY)**
  Given the guard is called with an unknown, empty or blank key
  Then the action is refused for every actor
**AC-43 Stale list cannot grant (SECURITY)**
  Given the cached list of a session still contains K but the user no longer meets K
  When the guarded action is called
  Then it is refused (BR12)
**AC-44 Direct action call with a forged key list (SECURITY)**
  Given a client sends a made-up list of granted keys with the request
  Then the guard ignores it; only the server's own evaluation counts
**AC-45 Same refusal as the role guard**
  Then the refusal of a key guard is indistinguishable (type, message) from the refusal of AC-20

## 5. Business Rules
| ID | Rule |
|---|---|
| BR1 | Levels are ordered Regular (1) < Management (2) < BusinessOwner (3) < Administrator (4). "At least level X" means order >= X. |
| BR2 | Types are Employee, Partner, Customer, Consultant, Prospect. A user has exactly one type; precedence Employee > Partner > Customer > Consultant > Prospect (first match wins). An authenticated user with no matching group is Prospect. |
| BR3 | The type comes from identity-provider group membership. Group names are site properties (Employee and Contingent Worker both mean Employee, then Partner, Customer, Consultant: 5 values from today's `employeetype.Employee`, `employeetype.Contingent Worker`, `ispartner.true`, `iscustomer.true`, `isconsultant.true`). No group literal in code. An empty or unset property matches nobody. |
| BR4 | The level comes from the platform level roles, read with `Check<Role>Role` (never by role name). The highest held level wins; none held = Regular. Only Employee and Consultant are evaluated; Partner, Customer and Prospect are always Regular. |
| BR5 | Every decision is about the **current user**, taken from the session. No public action accepts an identifier of a user to decide about. |
| BR6 | Anonymous has no type and no level; every check denies and the granted list is empty. Anonymous is never mapped to Regular or Prospect. |
| BR7 | A permission key has a minimum level and a set of allowed types (>= 1). It is granted iff the user's level >= the minimum **and** the user's type is in the set. |
| BR8 | Deny by default: unknown key, empty or blank key, key without a valid policy row, or inactive key = denied, for every actor. |
| BR9 | A policy row is valid when it has a unique key, a minimum level and at least one allowed type. Invalid rows are denied and logged. |
| BR10 | The granted list holds distinct keys of the current user only, as text, nothing else. Empty list when nothing is granted. |
| BR11 | The granted list is computed once per session on first request and reused; it is private to that user's session and never shared; it is discarded at logout / new login; role or group changes apply from the next session. Visibility only. |
| BR12 | Enforcement (role guards, key guards) is evaluated on the server on the current request and never trusts the cached list or anything sent by the client. |
| BR13 | Every public action that changes data or returns protected data calls a guard **first**, before any read or write. A refused call has no side effect. |
| BR14 | A refusal gives the same generic response whether the resource exists or not, and tells the user nothing about the key, level, type, role or the resource. (Page shown to the user: Flare, dependency.) |
| BR15 | Fail closed: if the user context, a role, the groups or the policy cannot be resolved, the result is denied / empty and an error is logged. An error never produces a higher privilege or Regular. |
| BR16 | Each denial and each policy error is logged on the server: timestamp, module, action, key or required level, outcome. No names, e-mails, group names, tokens or passwords. The user identifier in the log is a question (Q4). |
| BR17 | Keys are matched exactly (case-sensitive, no trimming, no wildcards). *[ASSUMPTION — confirm, Q6]* |
| BR18 | Both modules are business-agnostic: no `CVP_` name, role, group or business key in code. Keys of an app are data. The Flare theme references neither module. |
| BR19 | Renaming, reordering or re-describing a role or a static record never changes who has which level or type. |
| BR20 | A type restriction always applies, whatever the level: a Partner or Customer is never granted a key that does not list their type, even with a higher level role. |

## 6. Data Impact
- New: static entities `UserLevel` (4 records) and `UserType` (5 records), same shape as the seed (Id, Label Text 50, Order, Is_Active; TC-ENT-03). Owner module: design decision (Security_LIB, since Access_LIB uses it).
- New: the policy store of Access_LIB (key, minimum level, allowed types, active). Statics or a small table (ADR 05, decision 2): shape is design. Key to Level is one value, key to types is a set.
- New site properties: the 5 group names (BR3). New platform roles: the 4 level roles in Security_LIB.
- Personal data: group membership and roles describe a person (GDPR, indirect). Not stored, not logged by name (BR16), not returned (AC-35). Nothing persisted per user (cache is session-scoped).
- Audit: denials (BR16); the reference `ActivateUser`-like action logs who and which ids (AC-23). No change to existing entities.

## 7. Integrations
- Identity provider groups (SSO claims, *inferred*, *unverified*): read, not changed. Group provisioning is a dependency on the VCoE team.
- No REST, no external system. Consumers: the 9 apps later (out of scope).
- **Dependency, Flare theme:** "No permission" page (`LayoutBlank`, no resource disclosure, text by `os-ux-designer`) and the Menu block (PermissionKey, granted list as inputs). Not built in this feature.

## 8. Non-functional
| Topic | Criterion |
|---|---|
| Performance | The granted list is evaluated once per session (AC-36). A single evaluation uses at most 2 database reads for the user context (one for groups, one for roles) plus 1 for the policy [target; seed is 7, KB]. A role/key guard on a request reads at most the same 3 and does not read the cache. Confirm numbers in design. |
| Security | OWASP A01 (access control) and IDOR covered by AC-9, 10, 18 to 20, 22, 37, 43, 44. Fail closed (AC-14, 40). No secrets or personal data in logs or responses. |
| Reliability | One shared implementation. A change to a guard is covered by the fixture regression (S6). |
| Maintainability | Every public element has a description (os-standards section 2). No inline style (no UI). TrueChange clean. |
| Compatibility | `CVP_AccessRights_LIB` continues to work, unchanged, until the consumers migrate. |
| Accessibility / UX | N/A: no UI in this feature. |

## 9. Slices (vertical, 1–2 days each)
Sizes are proposals for the developer (S = about 1 day, M = about 2 days); confidence medium. Modules are expected, to confirm in the design. Each slice has its own test pack run in the Dev fixture.

| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| S1 | R1: AC-1 to AC-14 | Current-user context: type from group site properties, level from `Check<Role>Role`, anonymous and error handling; statics; the 4 level roles; fixture users for the 12 actors in Dev | Security_LIB (new), test module/screen | none (first, foundational) | M |
| S2 | R2: AC-15 to AC-23 | Role and type guards, generic refusal, denial log, protected test action and test screen (read, write), reference `ActivateUser`-like action | Security_LIB, test module | S1 | M |
| S3 | R3: AC-24 to AC-32 | Policy store + `IsGranted(key)` decision for the current user, with 6 test keys covering the thresholds | Access_LIB (new), uses Security_LIB | S1 | M |
| S4 | R4: AC-33 to AC-40 | `GetGrantedPermissions` for the current user, session cache and invalidation, no cross-user leakage | Access_LIB | S3 | M |
| S5 | R5: AC-41 to AC-45 | Key guard on the reference action, menu/guard agreement matrix | Access_LIB, test module | S2, S3 | S |
| S6 | Security regression pack: all SECURITY ACs | Automated scenarios (Playwright/BDD) for the 12 actors x keys, direct URL, IDOR, cache leakage, renamed role; indexed in `projects/environment-foundation/regression.md` | test app / `_Tests` module | S1 to S5 | S |
| S7 | Q1(b) | Guard on the real `ActivateUser` (`CVP_AccessManagement_BL`) with a `Security_LIB` role guard (role to decide in design: Administrator or `DeactivateUserManager`) | Security_LIB, CVP_AccessManagement_BL | S2 | S |

Order and parallelism: S1 first (everything uses it). After S1, S2 (Security_LIB) and S3 (Access_LIB) touch different modules and can run in parallel by two developers. S4 follows S3; S5 closes after S2 and S3. S6 can start with S1 and grows with each slice, final run after S5.
Total proposed: 6 slices, about 9 to 11 developer days; the three developers can use 2 in parallel after S1.

## 10. Assumptions
| ID | Assumption | Status |
|---|---|---|
| A1 | Facts about `CVP_AccessRights_LIB` (31 call sites, 9 apps, 4 + up to 3 queries, `ActivateUser` public without check) come from the KB of 2026-12-07 and are not re-read today. Dev may be ahead. | *unverified* |
| A2 | The identity-provider groups and the four platform roles exist in Dev with the names in the KB; real Dev test users for the 12 actors can be provisioned by the developer or Gio. | *unverified* [ASSUMPTION — confirm] |
| A3 | The "current user" decision must run in the **caller's own session**. The seed's `GetUserAccessRights` is a **service action**, which does not carry the caller's user (*inferred*); so the new public actions must be of a kind that runs in the caller's session. Constraint for the design, not a design choice here. | *inferred*, to verify in design |
| A4 | A change of roles or groups takes effect at the next session (BR11), while enforcement (BR12) is always live. | [ASSUMPTION — confirm, Q5] |
| A5 | Seed policy rows are only **test keys**; real keys of each app come with each app's migration. No business key is invented here. | [ASSUMPTION — confirm] |
| A6 | The tests run in Dev only, in a dedicated test application, never deployed. | [ASSUMPTION — confirm] |
| A7 | Calls from a context with no user session (timers, REST, service actions) are denied by BR6. | [ASSUMPTION — confirm, Q2] |
| A8 | ADR 05 draft text puts `RequirePermission` in `Security_LIB`; since `Access_LIB` uses `Security_LIB` (no cycle allowed), the key guard (R5) lives in `Access_LIB`; role/type guards live in `Security_LIB`. | *inferred*, design to confirm |

## 11. Open questions (non-blocking; owner in brackets)
| # | Question | Why it matters | Owner |
|---|---|---|---|
| Q1 | The BLOCKER `ActivateUser` is in `CVP_AccessManagement_BL`, not in the two new modules. Do we (a) leave it for the migration feature (ENV-002) and prove the guard with the reference action only, or (b) also guard `ActivateUser` in the BL within ENV-001 (needs a reference from the BL to `Security_LIB` and touches a module with 0 consumers)? Which role is allowed: Administrator, or the existing `DeactivateUserManager`? | The BLOCKER stays open in production until one of the two happens; recommendation: (b), as a small extra slice, because it is the known BLOCKER | Developer + PO |
| Q2 | Do the 31 call sites include contexts with no user session (timers, REST, service actions, e.g. Automation, Backend Tools)? If yes, how do they get a decision (a separate "system" guard, not an arbitrary user id)? | The "current user only" rule (BR5) would block them at migration | Developer (check in ENV-002 inventory) |
| Q3 | Are the new level roles new roles in `Security_LIB`, with a one-off mapping of users from `CVP_Administrator`, `CVP_BusinessOwner`, `CVP_Management`, `CVP_Regular`, or do the new modules reference the existing `CVP_*` roles? | The second option contradicts BR18 (no `CVP_` in code) and the layer rules; the first needs a migration of role holders | Developer + PO |
| Q4 | May the denial log hold the platform numeric user id (pseudonymous)? | Needed to investigate abuse; GDPR view | PO |
| Q5 | Is it acceptable that a role/group change shows in the menu only at the next login (cache per session), while the server refuses immediately? | Product expectation of "I just got the role" | PO (Gio) |
| Q6 | Are keys case-sensitive with a fixed format (for example `<app>.<area>.<action>`)? | Typos silently deny (safe) but are hard to debug; a format helps the key catalogue | Developer |
| Q7 | Who maintains the policy rows after go-live (the VCoE team through a publish of `Access_LIB`)? Every new key in this version needs a publish of that module, and the module holds keys of all apps. | Release coupling of every app to one module (known limit of option A, ADR 05) | Developer |

No blocking open question.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | Read only from the KB; no new model inspection in this spec. Static `UserLevel`/`UserType` shape matches TC-ENT-03; `_LIB` suffix matches TC-MOD-02; the seed's `CVP_<Level>` roles and literal-name role lookup are already in the KB as findings | CVP_AccessRights_LIB → UserLevel, UserType | 2/2 statics | Matches TC-ENT-03, TC-MOD-02 |

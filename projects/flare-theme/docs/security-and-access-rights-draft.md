# Flare: security and access-rights layers (DRAFT)

Status: **Draft v0.3** (all questions closed), 2026-12-22, os-architect. Decisions taken by the developer on 2026-12-22 (section 9), recorded in `adr/05-security-and-access-rights-two-layers.md`. Nothing here is built.
Written for: the developer and the team that will adopt Flare in every application of the environment.

## 1. Problem
Flare must be reusable by every application, so the theme cannot know about CVP, roles or business menus. Today the Genesys Spark theme does: its `MenuItems` block holds 14 fixed menu entries (14 `If` widgets, *inferred* from the model read on 2026-12-22), the static entities `MainMenu` and `SubMenu` list the CVP apps, and the theme calls `CVP_AccessRights_LIB` and `CVP_System_LIB` (see `knowledge-base/02-apps/platform-and-forge-components.md`, findings and section 2b).

Wanted: a user with a given access level sees **only the menu entries meant for them**, in any application, while the menu stays an element of the theme.

## 2. What exists today (facts, from the KB)
- `CVP_AccessRights_LIB` (Service module, Dev): `GetUserAccessRights(UserId)` returns a **type** (Employee, Partner, Customer, Consultant, Prospect) from identity-provider groups and a **level** (Regular < Management < BusinessOwner < Administrator) from platform roles `CVP_*` looked up by name. 31 call sites in 9 applications.
- Open findings on it: roles read by literal name (a rename demotes everyone), no `Check<Role>Role`, the action takes any `UserId` (not the current user), 4 queries per call and no cache, authorisation spread over the consumers, `ActivateUser` is a BLOCKER (public, no role check). Details in `knowledge-base/02-apps/cvp-access-rights.md`.
- `CVP_System_LIB` is referenced by the Spark theme only for the toggle `IsPhaseTwo`; it also references Core (`CVP_System_CS`), an upward reference.

## 3. Two concerns, not one
| Concern | Question it answers | Nature | Changes when |
|---|---|---|---|
| **Security** (identity and enforcement) | Who is this user, what kind of user, and is this call allowed? | Technical, same for every app. Server side: platform roles, `Check<Role>Role`, guards on public actions, user classification from the IdP | rarely; a security fix touches every app |
| **Access rights** (policy) | What may this kind of user see and do in *this* app? | Business data: which menu entries, screens and actions need which level or type | often; every new screen or app |

Menu hiding is **usability, not security**: a user who types the URL must still be refused on the server. So the access layer has to give two things: *visibility* (what to show) and *enforcement* (what to refuse). Both come from the same rules.

## 4. Recommendation (opinion)
**Two independent modules (two layers), one dependency direction, and the theme knows neither.**

```
End-user / Core apps (Backoffice, calculators, ...)
   |  own their menu items and their permission keys
   v
Access_LIB   (policy)   : permission keys -> granted or not, for the current user
   |  uses
   v
Security_LIB (identity) : current user context (type, level), role checks, guards
   
Flare_LIB / Flare_TH (visual, Foundation)  <-- no reference to either module
   Menu block: input Items (with PermissionKey) + input GrantedPermissions (List of Text)
```

Why two and not one:
1. Different rate of change and different owners: security rules are stable and strict, permission maps change with every screen.
2. A module that only needs the user's identity (for example IBD Survey Taker uses `IdentifyUserType` only) should not drag the whole policy model.
3. The theme stays business-agnostic (os-standards section 1): it receives data, it does not call a module.

Why not merge into the theme: the theme is a Foundation module referenced by every app; putting rules in it recreates the Spark problem.

If the team prefers one module to start with, keep **two clearly separate public facades** in it (`Security` and `Access`) so it can be split later without touching consumers. This is the only acceptable single-module variant.

## 5. How the menu is filtered (the part you asked about)
The theme filters, the access layer decides:
1. Each menu entry is data: `MenuItem { Key, Label, Destination, Icon, PermissionKey }` (structure defined in `Flare_LIB`). The list belongs to the **application** (or to a shared navigation module for the CVP back-office), never to the theme.
2. At layout start the app calls `Access_LIB.GetGrantedPermissions()` once, which returns `List of Text` for the current user, and stores it in a client variable (one call per session or per login, not one per screen).
3. The Flare `Menu` block takes `Items` and `GrantedPermissions` and shows an entry only when `PermissionKey` is empty or is in the granted list. Entries with sub-entries are shown when at least one child is.
4. The theme has no `CVP_*` reference, no role names, no business list. A reactive block cannot return a value from an event, which is why the granted keys are passed in as data.

Enforcement (separate from the menu): every screen has its role (`Check<Role>Role`) and every public action that changes data calls `Security_LIB.RequirePermission(Key)` first. Same keys, same rules.

## 6. Policy model: two options
| Option | Model | Good | Bad |
|---|---|---|---|
| **A. Level and type thresholds** (smallest) | A permission key maps to a minimum level and an allowed set of types, held in statics or a small table in `Access_LIB` | Reuses today's 4 x 5 matrix; no new admin screen | Coarse; a new combination needs a publish |
| **B. Permission keys with grants** | Entities `Permission(Key)` and `PermissionGrant(Permission, UserLevel, UserType)` in a Core module `Access_CS`, with an admin screen | Fine control and no publish for a change | More to build and to secure; needs an admin role and audit |

Proposal: **start with A**, with the permission key as the public contract from day one, so moving to B later changes nothing for the theme or the apps.

Source of the user's level: keep the platform roles (they are what `Check<Role>Role` needs) and keep the type from the IdP groups. Do not look roles up by literal name any more; use the role checks inside one module and map them to levels there.

## 7. What changes in what exists
| Item | Change | Where it is decided |
|---|---|---|
| `CVP_AccessRights_LIB` | Becomes the seed of `Security_LIB` / `Access_LIB` (or is wrapped by them). Fix the findings: use the current user, cache per session, `Check<Role>Role` instead of names, guard `ActivateUser` | Separate feature, not part of Flare |
| `GenesysSpark_TH` | Not touched (Flare is a new theme). Apps that move to Flare lose the theme-held menu and supply their own list | Per app migration |
| `Flare_LIB` | New: structure `MenuItem`, block `Menu`, input contract above | Flare feature (new slice, see section 9) |
| `CVP_System_LIB` | Flare does not use it (no `IsPhaseTwo`) | none |

## 8. Naming and placement (to confirm)
- The modules serve the **whole environment**, so the `CVP_` prefix is wrong for them. Working names: `Security_LIB` and `Access_LIB` (Foundation, suffix `_LIB` as the team uses); `Access_CS` only if option B is chosen.
- Both are business-agnostic: no CVP role or group literal inside; the literals (group names, role names) are configuration (site properties) or live in the app-specific policy.

## 9. Questions and decisions (all closed 2026-12-22, developer: "ok a tudo")
1. Two modules or one: **two modules** (`Security_LIB`, `Access_LIB`).
2. Policy: **option A, thresholds**, with the permission key as the public contract.
3. Owner of the CVP back-office menu list: **one shared navigation module** (Core, working name `Backoffice_Navigation_CS`) with the entries and their `PermissionKey`. Each independent app (for example the calculators) keeps its own list.
4. Levels and types: the **4 levels and 5 types are enough for now**. An app that needs finer control uses its own permission keys, with no new roles. If a real case does not fit, move to option B; the key contract does not change.
5. Source of the user type: **keep the identity-provider groups** (`employeetype.*`, `ispartner.true`, `iscustomer.true`, `isconsultant.true`), with the group names in site properties instead of literals in code. **Provisioned by the VCoE team (the developer or Gio, the PO).**
6. Partners and customers: **covered from the start**; permission keys can restrict by type, so a partner sees only the entries marked for partners.
7. Access denied: the menu entry is not shown; a direct URL or an action is refused on the server and the user lands on a Flare "No permission" page (`LayoutBlank`, message and link to home) that does not reveal whether the resource exists. New block; text to be reviewed by `os-ux-designer`.
8. Names: `Security_LIB` and `Access_LIB`, no prefix.

## 10. Proposed next steps (none started)
1. ~~Decide questions 1 and 2~~ done: ADR 05 (`Accepted — pending team review`).
2. Flare slice: `MenuItem` structure and `Menu` block with the input contract, showcase with three users (levels) to prove the filter.
3. Separate feature for `Security_LIB` / `Access_LIB`, starting from `CVP_AccessRights_LIB`, with its own spec, review and security tests (IDOR and direct URL access).

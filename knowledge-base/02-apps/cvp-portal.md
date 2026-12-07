# CVP (portal shell)

Status: **draft v0** (Wave 3). Author: os-architect. Date: 2026-12-07.
Source: local `.oml` snapshot of Dev (`dev-modules/CVP/CVP.oml`, last modified 2026-08-28), read only with `oml` (inspect / describe / architecture). Nothing edited or published.
Legend: facts unless marked *(inferred)* or *(unverified)*.

**Function (landscape row):** Entry point and shared login of the CVP platform: `/CVP` root redirects to `/CVP_MyWork/Analyses`; hosts the `Login` and `InvalidPermissions` screens that other CVP apps redirect to from their exception handlers.

## 1. Purpose
Small Reactive shell (application "CVP"). It is the URL users type (`/CVP`); `Home` immediately redirects to **My Work** (`/CVP_MyWork/Analyses`, see the CVP App MyWork file when written). Its `Common/Login` and `Common/InvalidPermissions` screens are the **shared** login / no-permission pages: CVP_CustomerAdvocacy and CVP_LeadGeneration (and *(inferred)* other CVP UI apps) redirect to `/CVP/Login` and `/CVP/InvalidPermissions` by hardcoded URL, so the dependency is runtime-only (not visible as a module reference).

## 2. Modules
| Module | Type / layer | Holds | Purpose |
|---|---|---|---|
| CVP | Reactive, End-User (Orchestration in practice); theme `GenesysSpark_TH`; default screen `Home` | 3 screens, 1 public block (`LayoutBlank`, unused), 2 template server actions (`DoLogin`, `DoLogout`), no entities, no roles | Portal root and shared login |

No module references `CVP` (architecture map).

## 3. Screens and what the user does
| Screen | Roles | What it does |
|---|---|---|
| Home (MainFlow, default) | Registered | `OnInitialize` -> `RedirectToURL("/CVP_MyWork/Analyses")`; the "Welcome!" `PageStructure` content is never seen |
| Login (Common, public) | Anonymous, Registered | Username / password -> `DoLogin` -> `Users.User_Login`; then `GenesysSpark_TH.ApplicationURLRetrieve()` and redirect to that URL (the app the user came from *(inferred)*) |
| InvalidPermissions (Common, public) | Anonymous, Registered | Template "no permission" page |

Common/OnException: All / Communication -> error message; Security -> `/CVP/InvalidPermissions` if logged in, else unified login URL or `/CVP/Login` (hardcoded own URLs).

Fewer than 6 screens: no journey diagram. Journey: user -> `/CVP` -> (not logged in: unified login / `/CVP/Login`) -> `/CVP_MyWork/Analyses` -> GenesysSpark menu to the other CVP apps.

## 4. Roles, integrations, data
- Roles: system only. Site properties: `TenantId` / `TenantName`. No REST/SOAP, no external system, no data written.
- References: (System), GenesysSpark_TH (PageStructure, MainMenu, menu images, `ApplicationURLRetrieve`), GenesysSpark_LIB, OutSystemsUI, Users (`User_Login`, `User_GetUnifiedLoginUrl`, logout).

## 5. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | Home, OnException (and consumers) | Hardcoded URLs `/CVP_MyWork/Analyses`, `/CVP/Login`, `/CVP/InvalidPermissions`: runtime dependency of other apps on this module, invisible to the dependency graph; a rename breaks every app (§2 literals) | Expose the login / no-permission screens from a theme or Core module (TC-SEC-01 uses `GenesysGlobalWeb_TH`), navigate by reference; or keep and document as a platform contract |
| MINOR | Naming | Module `CVP` has no suffix; acts as Orchestration `<Portal>_UI` | Accept as the public root URL (document) |
| MINOR | Home | Dead UI behind an immediate redirect; public `LayoutBlank` unused | Strip or keep minimal |

## 6. Open questions
1. Which apps besides CVP_CustomerAdvocacy and CVP_LeadGeneration redirect to `/CVP/Login` and `/CVP/InvalidPermissions`? (needs a scan of every OnException)
2. Is GenesysSpark_TH's `ApplicationURLRetrieve` the agreed way to return the user to the app they came from?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| Exception handler | OnException redirects to `/CVP/InvalidPermissions` / `/CVP/Login` | CVP, CVP_LeadGeneration, CVP_CustomerAdvocacy | 3/3 in this batch | New variant of TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| CVP portal | The `/CVP` root application that forwards to My Work and hosts the shared login | CVP.Home, CVP.Login |

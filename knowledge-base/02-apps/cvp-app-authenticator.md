# CVP App Authenticator

Status: **draft v0** (Wave 3). Author: os-architect. Date: 2026-12-07.
Source: local `.oml` snapshot of Dev (`dev-modules/CVP App Authenticator/CVPAppAuthenticator_CW.oml`, last modified 2026-09-16), read only with `oml` (inspect / describe / architecture). Nothing edited or published.
Related Core: [cvp-core-authentication.md](cvp-core-authentication.md) (OTP access for external survey takers).
Legend: facts unless marked *(inferred)* or *(unverified)*.

**Function (landscape row):** Unfinished / unused prototype: a Reactive `_CW` built from the OutSystems app template with a private `CVPLoginBlock` (first name, last name, e-mail) that calls the stub REST `AuthenticateREST` of CVPCoreAuthentication_BL and ignores the answer; no consumer.

## 1. Purpose
Intended *(inferred)* as a reusable "CVP login" widget for non-platform users (survey takers), calling `CVPCoreAuthentication_BL`. As built, it is the standard Reactive template (layouts, menu, user info, Login, InvalidPermissions) plus one block; nothing uses it.

## 2. Modules
| Module | Type / layer | Holds | Purpose |
|---|---|---|---|
| CVPAppAuthenticator_CW | Reactive; Core by suffix `_CW` (architecture finding: Core module with screens); theme `GenesysWeb_TH` (from `GenesysGlobalWeb_TH`); no default screen | 2 screens, 10 blocks (9 public template blocks), 2 server actions (`DoLogin`, `DoLogout`, template), 1 consumed REST | Template + `CVPLoginBlock` |

No module references `CVPAppAuthenticator_CW` (architecture map): its public blocks (ApplicationTitle, LayoutBase, LayoutBaseSection, LayoutBlank, LayoutSideMenu, LayoutTopMenu, Menu, MenuIcon, UserInfo) are unused.

## 3. Screens, blocks and what the user does
| Element | Roles | What it does |
|---|---|---|
| Login (Common) | Anonymous, Registered | Template login: username / password -> `DoLogin` -> `Users.User_Login`, redirect to `Client.LastURL` or the module root. "Forgot password?" does nothing |
| InvalidPermissions (Common) | Anonymous, Registered | Template page |
| CVPLoginBlock (MainFlow, private, **not instantiated**) | n/a | Form First Name, Last Name, Email; `Login` calls `AuthenticateREST.AthenticateUserMethod` (GET `?FirstName=&LastName=&Email=`) and **ignores the Boolean response** (no navigation, no message, no session) |
| Common/OnException | n/a | TC-SEC-01 shape with local `InvalidPermissions` / `Login` screens |

Fewer than 6 screens: no journey diagram.

## 4. Roles and authorisation
No application roles. The REST call is anonymous; the producer method always returns `IsUser = True` (see [cvp-core-authentication.md](cvp-core-authentication.md)).

## 5. Integrations and dependencies
| Item | Detail |
|---|---|
| Consumed REST | `AuthenticateREST`, BaseURL **hardcoded** `https://gcsi-dev.outsystemsenterprise.com/CVPCoreAuthentication_BL/rest/AuthenticateREST`, method `AthenticateUserMethod` (typo), GET, personal data (name, e-mail) in the query string |
| Site properties | only `TenantId` / `TenantName` |
| References | (System), GenesysGlobalWeb_TH (theme, layout, menu), OutSystemsUI, Users |
| External systems | none (REST loopback to the own platform) |
| Data created | none |

## 6. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | AuthenticateREST | REST loopback to a module of the same platform with a hardcoded **Dev** URL; PII in the GET query string (logged by proxies / IIS) (§6, §7) | If kept: direct reference / Service Action to CVPCoreAuthentication_BL, POST body, URL per environment. Otherwise delete |
| MAJOR | Module | Dead code: no consumer, block not instantiated, response ignored; a Core-suffixed module holding screens (§1 canvas finding) | Decide: delete the app, or finish it as a real `_CW` block without screens |
| MINOR | Naming | `CVPAppAuthenticator_CW` breaks TC-MOD-01 (`CVP_<Concept>_<Suffix>`); method name typo `Athenticate` | Rename if kept |
| MINOR | Login | Template "Forgot password?" no-op; no descriptions | n/a if deleted |

## 7. Open questions
1. Is this app abandoned (superseded by the OTP flow of IBDSurveyTaker / CVPCoreAuthentication)? Can it be deleted from Dev?
2. If not, what was the intended flow after `AthenticateUserMethod` returns True?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| Exception handler | Template OnException with Security / Communication / All handlers and unified-login redirect | CVPAppAuthenticator_CW -> Common/OnException | 1 module | Matches TC-SEC-01 shape (local screens instead of GenesysGlobalWeb_TH) |
| Module naming | `CVPApp<Name>_CW` / `CVPCore<Name>_<Suffix>` outside TC-MOD-01 | CVPAppAuthenticator_CW, CVPCoreAuthentication_BL/_CS | 3 modules | Contradicts TC-MOD-01 (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| CVP Login block | Unused form (name + e-mail) meant to identify an external user | CVPLoginBlock |

# CVP Core Authentication

Source: local `.oml` snapshot of Dev (folder `CVP Core Authentication`), read only with `oml` (inspect / describe / query / map), 2026-12-07, os-architect (Wave 2b, full depth). 2 modules: `CVPCoreAuthentication_BL` (**Service**) and `CVPCoreAuthentication_CS` (**Reactive**, `CrossDevice`, holds entities). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVPCoreAuthentication_CS.md](../01-data-model/CVPCoreAuthentication_CS.md).

**Function (landscape row):** One-time-code (email OTP) access and one-hour session for **external survey participants** of the IBD Survey Taker app (not the platform login), plus an unauthenticated stub REST method that always answers "is user = True".

## 1. Purpose
Lets people who are **not platform users** (survey takers invited to a Value Discovery exercise) open a survey or exercise link by typing their email: the app sends a 12-character code to that email, the person types it back, and a session of one hour (sliding) is granted. It does not authenticate Genesys employees (that is the SSO of the platform, see [cvp-access-rights.md](cvp-access-rights.md)) and does not authenticate API clients (see [cvp-core-rest.md](cvp-core-rest.md)).

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVPCoreAuthentication_CS | Core, **Reactive** type | `CVPUser`, `CVPUserResource`; Public `CVPUserSetup`, `SetResource`, `CVPUserResource_CreateOrUpdate`; private `CVPUser_CreateOrUpdate` | External identity (name, email) and per-resource access code and session start |
| CVPCoreAuthentication_BL | Core | 7 server actions, REST service `AuthenticateREST` (1 GET method) | OTP creation, confirmation, session validation, stub authenticate |

Neither module follows the `CVP_<Concept>_<Suffix>` naming (TC-MOD-01); the `_CS` is a Reactive module although it only holds entities and actions.

## 3. Business concepts
| Concept | Meaning |
|---|---|
| CVPUser | External person identified by **email** (Text 250, mandatory), name (500), optional phone; `IsActive` |
| CVPUserResource | The thing a CVPUser may open: an `ExerciseSession` of a given `ExerciseType` (Value Proposition module), with `ResourceLink` (Text 9999), `AccessCode` (Text 580) and `SessionStartTime` (Time) |
| SurveyTaker | Entity of `CVP_ValueDiscovery_CS`; linked to CVPUser **by email**, not by FK |
| Access code (OTP) | 12-character random password, valid until replaced; sent by email |
| Session | One hour from `SessionStartTime`, restarted at every successful validation |

## 4. Authentication flow (as implemented)
1. **Setup** (called by `CVP_ValueDiscovery_CS`): `CVPUserSetup` finds the CVPUser by email or creates it (an existing row is overwritten by the input fields); `SetResource` adds the CVPUserResource (once per CVPUser + ResourceLink).
2. **Request a code** (`IBDSurveyTaker` calls `CreateAndSendAuthCode(SessionId, SurveyTakerId, VerificationEmail)`): joins SurveyTaker (active) -> CVPUser by email -> CVPUserResource. If not found, or the typed email differs from the stored one, returns `HasError = True`, `"Email not found"`. Otherwise generates `GeneratePassword(12, True)`, stores it **in clear text** in `CVPUserResource.AccessCode`, and sends it with `CVP_ValueProposition_CW.SendAuthCodeMFA(AuthCode, Email, ExerciseSessionId, UserName)` (the email is built in a UI module of another app).
3. **Confirm** (`ConfirmAuthCode(SurveyTakerId, AuthCode)`): same join; `AccessCode = AuthCode` -> `IsAuthCodeValid = True` and `SetSessionTimer` (`SessionStartTime = CurrTime()`); otherwise False. The code is **not cleared** after use.
4. **Validate** (`ValidateSession(SessionId, SurveyTakerId)`, 4 call sites in IBDSurveyTaker): `SessionEndTime = start + 1 hour`; if `>= CurrTime()` returns True and **extends** the session (resets start), else False.
5. **Stub:** REST `AuthenticateREST/AthenticateUserMethod` (GET, inputs FirstName, LastName, Email -> `IsUser`) calls `AthenticateUser`, whose entire logic is `IsUser = True`.

The login of the platform itself (SSO) is outside these modules.

## 5. Integrations and exposed REST
| API | Method | Authentication | Detail |
|---|---|---|---|
| `AuthenticateREST` (module `CVPCoreAuthentication_BL`) | `GET /rest/AuthenticateREST/AthenticateUserMethod` (query: FirstName, LastName, Email) -> `IsUser` | **None** (Authentication = None); HTTPS only (SSL); Internal access No; documentation shown (`ShowDocumentation = Yes`) | Always returns `True` for any input. No caller found in the Dev map (`oml map api` knows no consumer). GET with personal data (name, email) in the URL, which is logged by proxies |

Outbound: the OTP email goes through the UI module `CVP_ValueProposition_CW.SendAuthCodeMFA` (a server action in a `_CW`), the email infrastructure of the platform. No other external call.

## 6. Business rules found in logic
- A survey taker gets access only if the SurveyTaker row is active and the typed email equals the stored CVPUser email (case rules of OutSystems text comparison).
- Session length is 1 hour and is sliding; the clock is a **Time of day**, not a date-time: a session started before midnight is compared with the time after midnight and is mis-evaluated (can stay valid or die early).
- The same code stays valid until a new code is requested; requesting a code overwrites the previous one.
- `ConfirmAuthCode` and `ValidateSession` read `List.Current` without checking `List.Empty` (an inactive or missing survey taker raises a platform exception instead of returning False).
- Empty stubs: `SendWelcomeEmail` (no logic, Private).

## 7. Roles and authorisation
No roles defined or checked. The Public actions are the whole security surface of the survey; the Public entities (Expose Read Only = Yes) let any referencing module read all access codes. The stub REST method is anonymous. **BLOCKER-level against os-standards section 6** for the always-true REST method (if anything relies on it) and the clear-text, non-expiring access code.

## 8. Dependencies (producer / consumer)
| Module | Consumes | Consumed by (Dev map) |
|---|---|---|
| CVPCoreAuthentication_CS | (System), `CVP_ValueProposition_CS` (ExerciseSession, ExerciseType) | `CVPCoreAuthentication_BL`, `CVP_ValueDiscovery_CS` (`CVPUserSetup`, `SetResource`) |
| CVPCoreAuthentication_BL | CVPCoreAuthentication_CS, `CVP_ValueDiscovery_CS` (SurveyTaker, BusinessUnit...), `CVP_ValueProposition_CS`, **`CVP_ValueProposition_CW`** (email) | `IBDSurveyTaker` (end-user app "CVP IBD Survey Taker": ValidateSession 4, CreateAndSendAuthCode 2, ConfirmAuthCode 1) |

Chain: ValueDiscovery_CS -> Auth_CS -> ValueProposition_CS; Auth_BL -> ValueDiscovery_CS and -> ValueProposition_CW. No cycle found, but a **Core business service depends on a `_CW` widget module** (UI) to send an email, and three Core modules (ValueDiscovery_CS, Auth_CS, ValueProposition_CS) form a chain around a person identity that is stored in two places (SurveyTaker and CVPUser).

## 9. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Public REST `AthenticateUserMethod` always returns `IsUser = True`, no authentication, GET with personal data | A fake security control; anyone can call it and any client that trusts it is open | Delete it (no caller found) or implement real verification behind an API key / POST |
| BLOCKER | OTP stored clear text, no expiry, no attempt limit, not cleared after use; any referencing module can read all codes | An intercepted or leaked code never dies; brute-force of a 12-character code unthrottled | Store a hash and an expiry (e.g. 10 min), one-time use, rate limit per email/IP, entity not Public or accessed only through the BL |
| MAJOR | Session end uses a `Time` (no date) | Wrong results across midnight | `DateTime` (`SessionStartTime`) and compare with `CurrDateTime()` |
| MAJOR | No `List.Empty` check in `ConfirmAuthCode` / `ValidateSession`; error text "Email not found" reveals whether an email exists | Exceptions and account enumeration | Return False, generic message |
| MAJOR | Core BL depends on a `_CW` module; email sent from a UI module | Direction: logic -> widgets | Move the mail action to an `_IS`/`_BL` of Value Proposition, or own the email template in this app |
| MAJOR | `CVPUserSetup` overwrites an existing user with the input; no unique index on `CVPUser.Email`; email join instead of FK | Lost updates, duplicates | Unique index; FK between SurveyTaker and CVPUser |
| MINOR | Naming: `Athenticate...` typo, `CVPCoreAuthentication_*` outside TC-MOD-01, Reactive `_CS`; unused `SendWelcomeEmail`; no descriptions | Hygiene | Rename `CVP_Authentication_BL/_CS`, remove dead code |
| MINOR | No audit attributes or `Is_Active` convention (`IsActive`) on entities | TC-ENT-02, TC-ATTR-01 | Align |

## 10. Open questions
1. Is `AuthenticateREST` called by anything outside OutSystems (e.g. a mobile or external app)? If not, delete.
2. How are IBD survey takers invited, and is the code the only factor? Is there a lock-out in the IBD app itself?
3. Why is the module Reactive? Does the platform need the `CVPUser` table on a client?
4. Why are SurveyTaker and CVPUser two identity tables?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVPCoreAuthentication_<BL|CS>` (no underscore after CVP, "Core" in the name) | both modules | 2/2 | Contradicts TC-MOD-01 (already listed as an exception) |
| Entities | Plain entities, `IsActive` (no underscore) on CVPUser, no audit | CVPUser, CVPUserResource | 2/2 | Contradicts TC-ATTR-01, TC-ENT-02 |
| Wrappers | `<Entity>_CreateOrUpdate` only; `Setup`/`Set<Concept>` for upsert-if-missing | CVPUserSetup, SetResource | 2/2 | Matches TC-ACT-02 (Setup) partly |
| Exposed REST | REST service named `<Concept>REST`, method `<Name>Method` | AuthenticateREST.AthenticateUserMethod | 1/1 | New (weak) |
| Parameters | Entity identifiers typed as `SurveyTaker Identifier`, `ExerciseSession Identifier` | CreateAndSendAuthCode | 7/7 identifier params | Matches baseline section 2 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| CVPUser | Email-identified external user (survey taker), distinct from the platform `User` | Entity |
| AccessCode / OTP | One-time code sent by email to open a resource; stored clear text | CVPUserResource |
| MFA | Name used by the email action (`SendAuthCodeMFA`) although only one factor (the email code) is used | ValueProposition_CW |
| IBD | Name of the survey app (`IBDSurveyTaker`, "IBDDashboard" in Value Discovery); expansion not verified | Map |

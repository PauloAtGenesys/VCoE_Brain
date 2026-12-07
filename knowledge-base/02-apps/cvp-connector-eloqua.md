# CVP Connector Eloqua

Source: local `.oml` snapshot of Dev (folder `CVP Connector Eloqua`), read only with `oml`, 2026-12-07, os-architect (Wave 2b, full depth). 1 module, **Service** type, no `_CS`, no entities. Statements marked *(inferred)* or *(unverified)* were not read directly. No data-model file: the module owns no entities.

**Function (landscape row):** Thin connector that POSTs a JSON form payload to an Eloqua (marketing automation) form URL supplied by the caller, returning the HTTP status; currently **no caller** in the Dev map.

## 1. Purpose
`EloquaConnector` lets a caller submit a lead / form record to Oracle Eloqua by an HTTP POST with `application/json`. It does not hold Eloqua credentials, endpoints or mappings: the caller passes the destination URL and the serialised content. The structure `EloquaFormData` documents the expected form fields (see below) but is not used by any action.

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| EloquaConnector | Core by map; Foundation by purpose (no suffix) | 2 server actions, 2 structures, folder `EloquaAPIs`, reference to the Forge extension `ardoHTTP` | HTTP POST to Eloqua |

| Element | Visibility | Inputs | Outputs | Behaviour |
|---|---|---|---|---|
| `EloquaFormSend` | Public | `SendToURL` Text, `SendContent` Text | `Result` Text (HTTP status text), `ResultText` Text (response body) | Calls `EloquaHTTPPost`, copies `Response.Status` and `Response.ResponseText`. |
| `EloquaHTTPPost` | Private | `SendToURL`, `SendContent` | `Response` (structure `HTTPResponse`: Status, StatusCode, ResponseText, ResponseHeaders list) | `ardoHTTP.HTTPPost(Content_Type = "application/json", Data = SendContent, URL = SendToURL)`; on **any** exception returns Status `"NOK"`, StatusCode `999`, ResponseText `"HTTP Post Error"` (exception detail dropped, no logging). |
| `EloquaFormData` (structure, Private) | - | - | - | Fields: `elqFormName`, `elqSiteID`, `firstName`, `lasName` (typo), `emailAddress` (Email), `company`, `country`, `stateProv`, `busPhone` (Phone Number), `industry1`, `explicitConsentEmailPhone`, `CID`. Unused; documents the Eloqua form contract. |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Eloqua form submission | A lead is registered in Eloqua by posting the form fields (including the site id `elqSiteID`, form name `elqFormName`, marketing campaign `CID`) |
| Explicit consent | Field `explicitConsentEmailPhone`; the System module has `Country.IsConsentRequired` (inferred relation: consent only where legally required) |

## 4. Integration and authentication
- **Direction:** outbound only (OutSystems -> Eloqua). Consumed API: an Eloqua form-submission URL given by the caller; no REST consumer definition, no Swagger. Format: JSON body.
- **Authentication:** **none implemented**: no user/password, token, OAuth, or header in the module. The identification of the target is in the payload (`elqSiteID`, `elqFormName`), which is how Eloqua *form* endpoints normally work *(inferred)*. A secret or signature is not used.
- **Settings:** none. No site properties, so the URL, the timeout and the retry policy are all outside this module (the extension default applies; unverified).
- **Errors:** swallowed into `Result = "NOK"` / `StatusCode 999` (the status code is not exposed by `EloquaFormSend`, only `Status` text and body), so the caller cannot tell a timeout from a 4xx.
- **Callers:** none found in the Dev map (`oml map uses EloquaConnector.EloquaFormSend` returns no caller; the only Public action is listed as unused). The likely users are lead-generation modules (the System module holds lead-gen statics `IndustryForLeadgen`, `JobFunction`, `JobLevel`, `LevelOfLicensing`, used by `CVP_LeadCapture_*` / `CVP_LeadManagement_CS` of CVP Core Lead) *(inferred, unverified)*; callers may exist in modules outside the Dev snapshot.

## 5. Business rules found in logic
None. The module is a pass-through. Any validation of consent or required fields would be in the caller.

## 6. Roles and authorisation
No roles, no checks. `EloquaFormSend` is Public: any referencing module can send any content to **any URL** the caller chooses (server-side request forgery vector; the destination is not restricted to Eloqua hosts) from the platform's network. **MAJOR against os-standards section 6/7** (base URL must come from a Site Property, not from the caller).

## 7. Dependencies (producer / consumer)
| Module | Consumes | Consumed by |
|---|---|---|
| EloquaConnector | (System), `ardoHTTP` (extension) | None in the Dev map *(unverified outside the snapshot)* |

No cycles, no dependency on other CVP modules.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Destination URL supplied by the caller; no allow-list or setting | Arbitrary POST to any host (SSRF), environment-specific URL hard-coded in callers | Site Property `Eloqua_FormUrl` (per environment), check prefix; remove the `SendToURL` input |
| MAJOR | No error handling beyond `NOK`/999; status code and exception not exposed; no timeout setting; no logging | Callers cannot distinguish failures; lost leads | Return status code, raise/log, configurable timeout, retry only for idempotent cases |
| MAJOR | Public action without authorisation | Anyone can submit leads | Role check or only called by the owning lead module |
| MINOR | Module named `EloquaConnector` (no `CVP_` prefix, no `_IS`/`_Drv` suffix); in a Connector app but typed Service with no entities | Inconsistent with TC-MOD-01 | Rename `CVP_Eloqua_IS` |
| MINOR | `EloquaFormData` unused; field typo `lasName`; no descriptions | Dead contract, confusion | Use it to build the JSON (`JSONSerialize`) or delete |
| MINOR | Comment about Service Actions on `EloquaHTTPPost`, but both are Server Actions | Misleading | Remove comment |
| INFO | Module has a large custom icon (29 KB) | Package size only | None |

## 9. Open questions
1. Which module (if any) calls `EloquaFormSend`, and with which URL? Is it still in use or a leftover of a lead-gen app?
2. Is the Eloqua endpoint a public form URL (no credentials) or an authenticated API? Who owns the Eloqua site id / form?
3. What happens to leads when Eloqua returns an error (retry, store, alert)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | Connector without `CVP_` prefix or layer suffix | EloquaConnector | 1/1 | Contradicts TC-MOD-01 (also `CVPCoreAuthentication_*`) |
| Folders | Actions in folder `<Concept>APIs` | EloquaAPIs | 1/1 | Matches TC-OTHER-01 |
| Errors | Catch-all exception handler returning status NOK / 999 text, no exception raised | EloquaHTTPPost | 1/1 | New (weak) |
| Extensions | Outbound HTTP via the Forge component `ardoHTTP` (`HTTPPost`, `HTTPGet`) | EloquaConnector, TimerController_SVC | 2/2 modules in this wave | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Eloqua | Oracle marketing-automation platform to which leads are posted | Module name and form structure |
| elqSiteID / elqFormName | Eloqua site and form identifiers carried in the payload | EloquaFormData |
| CID | Campaign / content identifier field of the form (meaning inferred) | EloquaFormData |

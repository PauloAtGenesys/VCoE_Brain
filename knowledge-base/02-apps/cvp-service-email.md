# CVP Service Email

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (Reactive web, `CVP_EmailHandler`), last modified 2026-09-16. Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** One public redirect screen (`Redirector`) used as the link target in CVP e-mails: it receives a URL and sends the browser to it.

## 1. Purpose
Despite the app name, the module sends **no e-mail**. It owns a single screen, `EmailHandling/Redirector(URL)`, intended as an indirection hop for links inside e-mails (for example link tracking or login-first navigation) *(inferred purpose)*. Who builds those links was not found: no module of the analysed set references it, so its callers are e-mail templates or external text *(unverified)*.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| CVP_EmailHandler | Reactive web (CrossDevice) | End-User | 1 screen, 1 UI flow `EmailHandling`, no entities, no actions |

## 3. Business concepts
None.

## 4. Roles and authorisation
`Redirector`: roles **Anonymous** and **Registered**, i.e. open to the internet.

## 5. How it works
### Screens and flows
| Screen | Roles | What happens |
|---|---|---|
| EmailHandling/Redirector(URL: Text) | Anonymous, Registered | `OnInitialize` runs a JavaScript node `window.location.href = URL` (the screen input, with no check) and shows "Please wait, we are getting you there...." inside `LayoutGlobalWebGrey`. |

### Integration, settings, theme
- Producers: `GenesysGlobalWeb_TH` (layout, logo), `GenesysGlobalWeb_LIB` (logo), OutSystems UI. No Core calls, no REST, no external system.
- Site Properties: platform `TenantId`, `TenantName` only. Data created: none.

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | GenesysGlobalWeb_TH / _LIB, OutSystemsUI | theme |
| Consumed by | none in the analysed `.oml` set | links are built in e-mails *(unverified)* |

## 6. Data owned
None.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| **MAJOR** (security, §6) | Redirector | **Open redirect**: an unauthenticated visitor can be sent to any URL (also `javascript:` URLs, because the value goes straight into `window.location.href`). Anyone can build a phishing link that starts on the trusted Genesys host. | Allow only relative paths or a whitelist of hosts (compare with `GetOwnerURLPath`); reject `javascript:` / `data:`; or drop the screen if no longer used. |
| MINOR | Redirector | Inline `style` on the text (`font-size`, `font-weight`) (§4: no inline styles). | Move to the theme. |
| MINOR | app | No consumer found; app may be dead. | Confirm with Service Center referrers and e-mail templates; retire. |
| INFO | naming | App is called "Service Email" but holds a redirector, not an e-mail sender: name misleads. | Rename or document. |

## 8. Open questions
1. Which e-mails link to `CVP_EmailHandler/Redirector`? Is the screen still used?
2. Is it supposed to force a login before the redirect (the Registered role is allowed but not required)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| UI flow naming | A Reactive flow named after the concept (`EmailHandling`) | CVP_EmailHandler | 1/1 | none new (single sample) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Redirector | Screen that forwards the browser to a URL given as input | CVP_EmailHandler.Redirector |

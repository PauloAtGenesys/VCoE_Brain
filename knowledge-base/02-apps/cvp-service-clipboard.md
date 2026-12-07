# CVP Service Clipboard

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (Reactive Library), last modified 2026-08-31. Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Reactive library with one client action, `CopyStringToClipboard(Text)`, that copies a text to the user's clipboard from JavaScript; used by the Backoffice, Customer Advocacy, Lead Generation and Value Propositions UIs.

## 1. Purpose
Tiny shared UI utility so that screens can offer a "copy link / copy text" button without each app writing its own JavaScript. No data, no roles, no server logic.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| CopyStringtoClipboard_Lib | Reactive Library | Foundation (`_Lib`) | 1 public client action, no entities, no screens, no blocks |

## 3. Business concepts
None (technical utility).

## 4. Roles and authorisation
No roles. A public client action has no server side: nothing to authorise.

## 5. How it works
`CopyStringToClipboard(Text)` runs one JavaScript node: creates a `<textarea>`, assigns `innerHTML = Text`, appends it to `document.body`, selects it, calls `document.execCommand("copy")`, removes it. There is no result and no error handling.

### Dependency table (producer / consumer)
| Direction | Module | What |
|---|---|---|
| Consumes | none | no producer references (only `(System)`) |
| Consumed by | CVP_Backoffice_AccessManagement_CW, CVP_Backoffice_ValueProposition_CW (app [CVP App Backoffice](cvp-app-backoffice.md)) | `CopyStringToClipboard` |
| Consumed by | CVP_CustomerAdvocacy, CVP_LeadGeneration, CVP_ValuePropositions | `CopyStringToClipboard` |

## 6. Data owned
None. Site properties: only the platform `TenantId` / `TenantName`.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MINOR | CopyStringToClipboard | `document.execCommand("copy")` is deprecated; the new async Clipboard API (`navigator.clipboard.writeText`) is the supported way and gives a success/failure result. | Use `navigator.clipboard.writeText` with a fallback; return `Success` boolean. |
| MINOR | CopyStringToClipboard | `textarea.innerHTML = Text` decodes HTML entities (a text containing `&amp;` is copied as `&`). A textarea parses its content as RCDATA, so script execution is not expected, but the result differs from the input. | Assign `textarea.value = Text`. |
| INFO | module name | `CopyStringtoClipboard_Lib` uses `_Lib` (baseline spelling) while the team's confirmed convention is uppercase `_LIB` (TC-MOD-02); name also lacks the `CVP_` prefix (TC-MOD-01). | Rename only if a naming clean-up is planned (renaming breaks 5 consumers). |

## 8. Open questions
1. Is the clipboard action used on iOS/Safari (execCommand needs a user gesture) without complaints?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Module naming | Shared UI utility libraries named `<Function>_Lib` / `<Function>React` without `CVP_` prefix | CopyStringtoClipboard_Lib, InputMaskReact | 2/2 libraries of the "CVP Service" apps | Contradicts TC-MOD-01 / TC-MOD-02 (weak, 2 samples: inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| CVP Service (app prefix) | Group of shared technical service apps (clipboard, currency, e-mail, input mask, PDF, PowerPoint) used by many CVP apps | landscape "Shared service" rows |

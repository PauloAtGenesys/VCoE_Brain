# CVP App MyWork

Source: local Dev `.oml` export in `oml-data/dev-modules/CVP App MyWork` (1 module, `CVP_MyWork`, header version 11.55.44.64393, file timestamp 2026-08-28 18:13 UTC), read only with `oml` 2.6.0 (`inspect`, `describe`), 2026-12-07, os-architect (Wave 3, full depth). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly.
Related: [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (owner of `ExerciseSession`, `ExerciseType`, `ExerciseStatus`), [cvp-app-value-propositions.md](cvp-app-value-propositions.md) (the all-users version of the same list), [cvp-app-value-realization.md](cvp-app-value-realization.md) (clone of this module).

**Function (landscape row):** Personal landing area of the CVP portal; the only working part is "My Analyses": the paged list of the calculator sessions the current user created or last updated, with filters, a link to reopen each analysis in its own app and a link to download the report of completed ones; Home, Favorites, Knowledge and Notifications are empty placeholders.

## 1. Purpose
Menu entry `MainMenu.MyWork` (order 10, the first of the CVP portal menu). Intended as the user's workspace (home, analyses, favorites, knowledge, notifications). Only **My Analyses** (`SubMenu` `MyWork_MyAnalyses`, order 12) is active; Home (11), Favorites (13), Notifications (14) and Knowledge (15) are inactive in the menu and their screens contain only a title. The four visible-to-everyone flags include **Partner** (`ShowToPartner = True`), the only app of this wave with a partner-facing menu besides Impact by Design.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| CVP_MyWork | Reactive Web (CrossDevice), End-User layer | `GenesysSpark_TH` | 5 screens, 1 block (`MyAnalyses`, public), no server action, no entity, no structure, 3 UI flows (`MyWork`, `MyWorkBlocksCore`, `MyWorkCommon` with global `OnException`), site properties: system only; about 720 model nodes |

## 3. Screens, roles and flows
All screens: role **Registered**. Layout `PageStructure`, `ActiveMenuId = MainMenu.MyWork`.
| Screen | Content | Navigation |
|---|---|---|
| `Home` (default) | Breadcrumb "MyWork", title "Home" only | none |
| `Analyses` | Breadcrumb MyWork > My Analyses; hosts block `MyAnalyses` | breadcrumb -> `Home` |
| `Favorites` | title only | breadcrumb -> `Home` |
| `Knowledge` | title only (a Knowledge Hub embed is expected: Core Knowledge offers `CVP_Knowledge_CW` blocks; not used here) | breadcrumb -> `Home` |
| `Notifications` | title only | breadcrumb -> `Home` |

### 3.1 Block `MyAnalyses` (the working part)
- **Data:** aggregate `GetExerciseSessions` = `ExerciseSession` joined (inner) to `ExerciseType` and (outer) to `ExerciseStatus`, and to the creator and updater `User`. Filter: **`User_Creator.Id = GetUserId() or User_Updater.Id = GetUserId()`** (server-side, correct ownership filter), plus keyword (session name or key), status and type dropdowns. Dynamic sort, default `{EXERCISESESSION}.[CREATEDON] DESC`; pagination with `MaxRecords` / `StartIndex` and the Pagination widget. Dropdown sources: active `ExerciseStatus` and active `ExerciseType` (max 50 each).
- **Columns:** Id, Key/Name (name or the key when no name), Type, Status, Creation, Update (`d MMM yyyy HH:mm`), Actions.
- **Actions:** **Open the Analysis** (opens `ExerciseType.AppURL + "Key=" + key` in a new tab through `GenesysSpark_TH.OpenURLOnOtherTab`), **Download the Report** (`ExerciseType.AssetURL + "Key=" + key`, enabled only when the status is *Completed*).
- No delete, rename, clone or detail view here (those are in Value Propositions).

```mermaid
flowchart LR
  M[Menu: My Work > My Analyses] --> A[Analyses: MyAnalyses block]
  A -->|filter keyword / status / type, sort, page| A
  A -->|Open the Analysis| APP[Calculator app of the ExerciseType: AppURL + Key]
  A -->|Download the Report - Completed only| REP[AssetURL + Key]
```

## 4. Data, services, systems
| Item | Detail |
|---|---|
| Reads | `ExerciseSession`, `ExerciseType`, `ExerciseStatus`, `ExerciseActivityStatus` (referenced) from `CVP_ValueProposition_CS`; `User` (system) |
| Writes / creates | nothing |
| Core services called | none (aggregates only; no `_BL`) |
| External systems | none; REST none; timers none; e-mail none |
| Libraries | `GenesysSpark_TH`, `GenesysSpark_LIB` (`SparkIcon`), `OutSystemsUI`, `Users` (`User_GetUnifiedLoginUrl`) |

## 5. Roles and authorisation
No module role; *Registered* only. Read access is limited to rows created or updated by the current user by the aggregate filter (server-side). The report and app links carry the session key, which is the only secret protecting the target pages (see [cvp-core-value-proposition.md](cvp-core-value-proposition.md) §8).

## 6. Producer / consumer table
| Producer | Consumers |
|---|---|
| `CVP_ValueProposition_CS` | `CVP_MyWork` (read only) |
| `CVP_MyWork` | `CVP_ValueRealization` was cloned from it (naming only, no reference); no module references it |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | `MyAnalyses` reads entities of `CVP_ValueProposition_CS` directly (aggregates) instead of a `_BL`/`_CW` facade; anything the aggregate exposes goes to the client | §3/§4: UI reading a Core `_CS` is accepted in this family, but then the query returns joined `User` rows | Select only the shown attributes; add a read action `ValueProposition_GetMyAnalyses` in `CVP_ValueProposition_BL` |
| MAJOR | Partners (`ShowToPartner = True`) can open My Analyses; only own sessions are listed but the report links expose customer figures | Confirm audience | Review with the owner |
| MINOR | `Max Records` local variable has no visible default; default must be set elsewhere or the aggregate returns nothing/everything *(unverified)* | §4 pagination strategy | Set a default (for example 20) |
| MINOR | Four placeholder screens, four inactive menu items | Dead weight | Implement (Favorites, Knowledge, Notifications) or delete |
| MINOR | Filter clear action sets `FilterExerciseStatus` twice | Cosmetic | Remove duplicate |
| MINOR | `LIKE '%x%'` over name and key (no index help) | Performance at volume *(volume unknown)* | Acceptable for per-user lists; add an index on `CreatedBy` |
| MINOR | `OnException` shows `AllExceptions.ExceptionMessage` | §6 | Friendly text and log |
| INFO | The "Home" landing has no content; the first menu item opens an empty page | UX | Make My Analyses the default screen |

## 8. Open questions
1. Which of Favorites, Knowledge and Notifications are planned (the Knowledge Hub and `ExerciseActivity` data exist in Core)?
2. Should "My Analyses" include sessions shared with the user (collaborators) and not only creator / updater?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Ownership filter in aggregates | `CreatedBy = GetUserId() or UpdatedBy = GetUserId()` | MyAnalyses.GetExerciseSessions, DiscoverySessions (Value Discovery, non-backoffice) | 2 | New |
| Session links | `ExerciseType.AppURL + "Key=" + Key`, `AssetURL + "Key=" + Key` | MyAnalyses, ExerciseSessions | 3 blocks | New |
| UI flows | `<App>`, `<App>BlocksCore`, `<App>Common` | MyWork, MyWorkBlocksCore, MyWorkCommon | 3/3 | Matches TC-UI-01 |
| Placeholders | Title-only screens that keep the layout | Favorites, Knowledge, Notifications, Home | 4/5 screens | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| My Work | Personal area of the CVP portal | `MainMenu.MyWork` |
| My Analyses | List of the user's own calculator sessions | `MyAnalyses` block |
| Open the Analysis / Download the Report | Open the originating app in a new tab / download the PDF of a completed session | tooltips |

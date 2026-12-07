# CVP App Value Realization

Source: local Dev `.oml` export in `oml-data/dev-modules/CVP App Value Realization` (1 module, `CVP_ValueRealization`, header version 11.55.44.64393, file timestamp 2026-08-28 18:16 UTC), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3, full depth; the app is a stub). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly.
Related: [cvp-core-automation.md](cvp-core-automation.md) (the **RV = Realized Value** pipeline that computes the data this app is expected to show), [cvp-app-mywork.md](cvp-app-mywork.md) (the app this stub was copied from).

**Function (landscape row):** Empty placeholder of the "Value Realization" hub of the CVP portal: one screen with a title, no data, logic or service; the menu points to four screens that do not exist.

## 1. Purpose
Reserved entry `MainMenu.ValueRealization` (order 90) of the portal for the **post-sale** stage: tracking the value a customer actually realizes against the plan. The Core side exists in part: the Automation app runs the RV pipeline (Realized Value) and the Benchmark app has a `RealizedValue` menu item (inactive), see [cvp-core-automation.md](cvp-core-automation.md). The UI is not built: the module has one screen with a title and nothing else.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| CVP_ValueRealization | Reactive Web (CrossDevice), End-User layer | `GenesysSpark_TH` | 1 screen, 0 blocks, 0 actions, 2 UI flows (`ValueRealization`, `MyWorkCommon` with global `OnException`), site properties: system only; about 140 model nodes |
The `MyWorkCommon` flow name and the `ActiveMenuId = MainMenu.MyWork` of the screen show that the module was **cloned from `CVP_MyWork`** and not adapted.

## 3. Screen, roles and menu
| Screen | Roles | Content |
|---|---|---|
| `ValueRealization` (default; screen name equals the UI flow name) | Registered | `PageStructure` with breadcrumb "MyWork" and title "Value Realization"; no content. It highlights the **My Work** menu item (`ActiveMenuId = MainMenu.MyWork`), not Value Realization. |
`GenesysSpark_TH.SubMenu` defines four **active** entries for Value Realization (visible to Employee, Management, BusinessOwner, not Partner): "Create a New Plan..." `/CVP_ValueRealization/CreateNew` (91), "Browse Existing" `/CVP_ValueRealization/Browse` (92), "Dashboard" `/CVP_ValueRealization/Dashboard` (99) and a second entry labelled "Dashboard" that points to `/CVP_ValueRealization/Backoffice` (99, id `ValueRealization_Backoffice`). **None of these four screens exists in the module** (only `ValueRealization`), so each menu click ends in a not-found / error page *(inferred: the web screen path does not exist)*.

```mermaid
flowchart LR
  M[Menu: Value Realization] -->|CreateNew / Browse / Dashboard / Backoffice| X[Screens do not exist]
  M -.->|only reachable by URL| S[ValueRealization: title only]
```

## 4. Roles, services, systems, data
None: no role, no aggregate, no service call, no Core app consumed, no data created, no external system, no REST, no timer, no e-mail.

## 5. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | **Four active menu entries lead to screens that do not exist** | Visible 404s for every user type except Partner | Set the four `SubMenu` records inactive, or build the screens |
| MAJOR | Menu highlight and breadcrumb copied from MyWork (`ActiveMenuId = MyWork`, breadcrumb "MyWork", flow `MyWorkCommon`) | Wrong navigation state; maintenance confusion | Rename flow and set the correct menu id |
| MINOR | Screen and UI flow share the name `ValueRealization`; `oml describe ValueRealization` is ambiguous | Tooling and readability | Rename the flow (for example `ValueRealizationMain`) |
| MINOR | Unused references (`Users`, `GenesysSpark_LIB`, `OutSystemsUI`) | §1 | Remove |
| MINOR | Published stub with no owner decision on scope | Dead app in PROD list | Decide: build, retire or hide |
| INFO | No logic, data or security surface | | |

## 6. Open questions
1. Is the Value Realization UI planned on top of the RV pipeline results (`CVP_Automation_RV_CS`)? Who owns it?
2. Should the app be removed from PROD until built?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Cloned skeleton | New hub apps are copies of MyWork / Value Discovery skeletons (flow names and menu ids carried over) | `MyWorkCommon` in CVP_ValueRealization | 1/1 | New |
| Menu | Menu records are created before the screens exist | SubMenu `ValueRealization_*` | 4 records vs 1 screen | Inconsistency |
| Exception flow | `OnException` in `<App>Common` | MyWorkCommon | 1/1 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Value Realization | Planned hub to follow realized (post-sale) value against the plan; empty UI | menu `ValueRealization`, screen title |
| RV | Realized Value pipeline of Core Automation (the data source expected for this UI) | [cvp-core-automation.md](cvp-core-automation.md) |

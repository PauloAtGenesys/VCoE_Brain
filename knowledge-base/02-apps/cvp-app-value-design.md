# CVP App Value Design

Source: local Dev `.oml` export in `oml-data/dev-modules/CVP App Value Design` (1 module, `CVP_ValueDesign`, header version 11.55.44.64393, file timestamp 2026-08-28 18:15 UTC), read only with `oml` 2.6.0 (`inspect`, `describe`), 2026-12-07, os-architect (Wave 3, full depth; the app is small). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly.
Related: [cvp-core-value-design.md](cvp-core-value-design.md) (data of the *Self-Service Value Design*; **not** consumed by this app), [cvp-app-value-propositions.md](cvp-app-value-propositions.md) (same hub pattern, working version).

**Function (landscape row):** Skeleton of the "Value Design" hub of the CVP portal (Dashboard, Browse Existing, Create New with three planned analysis types: Custom, Capability and Vertical value, Backoffice); the four screens only carry titles and navigation buttons, there is no data, logic or service call yet.

## 1. Purpose
Reserved place in the portal menu (`GenesysSpark_TH.MainMenu.ValueDesign`, order 30) for the stage after Value Discovery in the sales method (Discovery -> Design -> Propositions -> Realization; the menu orders are 20, 30, 40, 90 *(inferred from the menu order)*). The intent visible in the model is to let a seller "create a new analysis" of three kinds: **Custom Value**, **Capability Value** and **Vertical Value** (buttons on `CreateNew`). None of it is implemented: no aggregate, no action, no entity, no structure, no static entity, no REST, no timer, no e-mail. Despite its name the app does **not** use `CVP_ValueDesign_CS` (Core app "Value Design", self-service intents); its references are only `GenesysSpark_TH`, `GenesysSpark_LIB`, `OutSystemsUI`, `Users` and the system module.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| CVP_ValueDesign | Reactive Web (CrossDevice), End-User layer | `GenesysSpark_TH` | 4 screens, 0 blocks, 0 actions, 2 UI flows (`ValueDesign`, `ValueDesignCommon` with global `OnException`), 1 client variable `LastURL`, site properties: system only |
Total of about 320 model nodes (the smallest app of the family).

## 3. Screens, roles and flows
All screens: role **Registered**. Each one uses the `PageStructure` layout with `ActiveMenuId = MainMenu.ValueDesign` and breadcrumbs.
| Screen | Content | Navigation |
|---|---|---|
| `Dashboard` (default) | Title "Dashboard", buttons **Browse Existing** and **Create New** | -> `Browse`, -> `CreateNew` |
| `Browse` | Title "Browse Existing", button **New Analysis** | button -> `CreateNew`; breadcrumb link -> `Dashboard` |
| `CreateNew` | Title "Create New", three buttons **Custom Value**, **Capability Value**, **Vertical Value** | **all three navigate back to `CreateNew` itself** (no analysis is created); breadcrumb -> `Dashboard` |
| `Backoffice` | Title "Backoffice", button **New Analysis** | button -> `CreateNew` |
Menu (`SubMenu`): Dashboard (31), Create New... (32), Browse Existing (33), Backoffice (39), all **active** and shown to Employee, Management and BusinessOwner (not Partner). A user who follows the menu therefore reaches four mostly empty pages.

```mermaid
flowchart LR
  M[Menu: Value Design] --> D[Dashboard]
  M --> C[CreateNew]
  M --> B[Browse]
  M --> BO[Backoffice]
  D --> B
  D --> C
  B -->|New Analysis| C
  BO -->|New Analysis| C
  C -->|Custom / Capability / Vertical Value| C
```

## 4. Roles, services, systems, data
- Roles: none defined; *Registered* only; the Backoffice entry has no restriction beyond the menu flags.
- Services / REST / Core consumed: none. Data created: none. External systems: none. Site properties: none beyond system ones.
- Producer / consumer: no producer is used besides theme and libraries; no consumer.

## 5. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | A published, menu-visible app with four placeholder screens; the `CreateNew` buttons loop to themselves | Users reach dead screens; looks broken | Hide the menu items (`SubMenu.Is_Active = False`) until built, or implement |
| MAJOR | `Backoffice` screen with no role (menu hiding only) | §6; harmless today because it holds nothing, but it will hold maintenance functions later | Add a role when the content arrives |
| MINOR | App name collides with the Core app "CVP Core Value Design" which is something else (self-service intents) | Confusing in the landscape and in the dependency maps | Rename one (for example `CVP_ValueDesign` -> `CVP_ValueBuild`) or document |
| MINOR | Unused references: `Users`, `GenesysSpark_LIB`, `OutSystemsUI` entities (`SparkIcon`, `Position`), `User_GetUnifiedLoginUrl` (only used by the global `OnException`) | §1 reference only what you use | Remove if not needed |
| MINOR | `OnException` shows `AllExceptions.ExceptionMessage` | §6 | Friendly text and log |
| INFO | No logic: nothing to review for performance or security beyond the above | | |

## 6. Open questions
1. Is Value Design a planned feature or abandoned (last file change 2026-08-28)?
2. What are "Custom", "Capability" and "Vertical" Value: three analysis types of the Value Framework (use case by capability, by vertical)?
3. Which Core app would own the data (a new `CVP_ValueDesign_*` family or the Benefit Analysis)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Hub app skeleton | Screens `Dashboard`, `Browse`, `CreateNew`, `Backoffice` with `PageStructure`, `Breadcrumbs`, `PageContent` | CVP_ValueDesign | 1/1 (the same skeleton in Value Discovery, Value Propositions, Value Framework) | New |
| Menu binding | `ActiveMenuId = Entities.MainMenu.<App>` on every screen | all 4 screens | 4/4 | New |
| Exception flow | `<App>Common` flow with `OnException` | ValueDesignCommon | 1/1 | Matches TC-SEC-01 |
| Naming | App `CVP App Value Design` = module `CVP_ValueDesign` | | 1/1 | Matches TC-MOD-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Value Design (UI app) | Planned hub to design a value analysis (Custom / Capability / Vertical); empty today | `CreateNew` |
| Custom / Capability / Vertical Value | Three planned kinds of analysis | button names |

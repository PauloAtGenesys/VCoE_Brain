# CVP App Value Framework

Source: local Dev `.oml` export in `oml-data/dev-modules/CVP App Value Framework` (1 module, `CVP_ValueFramework`, header version 11.55.87.65162, file timestamp 2026-09-16 12:31 UTC), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3, full depth). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly.
Related: [cvp-core-value-framework.md](cvp-core-value-framework.md) (the 24 master-data modules), [cvp-app-backoffice.md](cvp-app-backoffice.md) (the other host of the same editor blocks), [../01-data-model/CVP_Backoffice_ValueFramework_CW.md](../01-data-model/CVP_Backoffice_ValueFramework_CW.md), data model of this app (2 static entities): [../01-data-model/CVP_ValueFramework.md](../01-data-model/CVP_ValueFramework.md).

**Function (landscape row):** Thin Reactive shell that hosts the Value Framework master-data editor blocks (`CVP_Backoffice_ValueFramework_CW`) behind a section navigator (5 of 8 sections active: Context, Solution, Services, Narrative, EOP); it adds no logic or data of its own and overlaps with the Value Framework section of `CVP_Backoffice`.

## 1. Purpose
Menu entry "Value Framework" (`GenesysSpark_TH.MainMenu.ValueFramework`, order 110) of the CVP portal. The only functional screen is `Backoffice`, a navigator on the left and one editor block on the right. All reading, editing, linking and Snowflake pushes are done by the blocks of `CVP_Backoffice_ValueFramework_CW` (74 elements referenced: list blocks, detail popups and link-management blocks) which in turn call the `CVP_VF_*_CS` wrappers and `CVP_VF_Relationships_BL` ([cvp-core-value-framework.md](cvp-core-value-framework.md)). The module has no entity, no server action, no client action beyond the navigator handlers, no structure, no REST, no timer, no site property (system ones only) and no e-mail.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| CVP_ValueFramework | Reactive Web (CrossDevice), End-User layer | `GenesysSpark_TH` | 2 screens, 3 blocks (1 public), 2 public static entities, 3 UI flows (`ValueFramework`, `ValueFrameworkNavigators`, `Common`), global exception handler flow `Common` |

## 3. Screens
| Screen | Roles | What the user does |
|---|---|---|
| `Dashboard` | Registered | Placeholder: breadcrumb "Value Framework", title "Dashboard", nothing else. Menu item `ValueFramework_Dashboard` (order 111) is active. |
| `Backoffice` | Registered | Reads "Use this navigator as a map of shortcuts to different areas of the value framework. As you edit the information here, keep in mind that it impacts CVP in many of its capabilities and user interfaces. Use caution!" The left accordion lists sections; clicking an item shows its editor block (list, filters, create / edit popup, link blocks). Menu item `ValueFramework_Backoffice` (order 112). |
Menu visibility (`SubMenu`): both entries are shown to Employee, Management and BusinessOwner, **not** to Partner. No module role exists: any Registered user who knows the URL can open `Backoffice`.

### 3.1 Navigator blocks
`ValueFrameworkBackofficeNavigator` (public) -> `ValueFrameworkBackofficeNavigatorSections` (accordion, one item per active section, `MultipleItems = False`, the section of the active item is expanded) -> `ValueFrameworkBackofficeNavigatorItems` (links of the active items of one section). Event `NavigateTo(ToSection, ToItem)` bubbles up to `Backoffice.NavigateToHandler`, which sets `ActiveSection` / `ActiveItem`; the screen then shows the one `If` whose condition matches the item. Both lookups read the static entities `ValueFrameworkBackofficeNavigatorSection` / `...Item` (TC-UI-02 pattern).

### 3.2 Navigator content (static entity records and the block each item shows)
`Active` = `Is_Active` of the **item** record. Section records Industry, Journey and Performance are inactive too (see below), which hides all their items.
| Section (order) | Item (order) | Active | Block of `CVP_Backoffice_ValueFramework_CW` | Core entity edited *(inferred from names)* |
|---|---|---|---|---|
| Industry (1) | Sectors (11) | yes | `Industry_Sectors`, `Industry_SectorDetail` | IndustrySector |
| | Verticals (12) | yes | `Industry_Verticals`, `Industry_VerticalDetail` | IndustryVertical |
| | Business Lines (13) | yes | `Industry_BusinessLines`, `Industry_BusinessLineDetail`, link `BusinessLineToJourneyStage` | VerticalBusinessLine |
| Journey (2) | Journeys (21) | yes | `Journey_Journeys`, `Journey_JourneyDetail` | Journey |
| | Journey Stages (22) | yes | `Journey_JourneyStages`, `Journey_JourneyStageDetail` | JourneyStage |
| | Engagement Channels (23) | yes | `Journey_EngagementChannels`, `Journey_EngagementChannelDetail` | EngagementChannel |
| Context (3) | Business Goals (31) | **no** | `Context_BusinessGoals` | *(block only)* |
| | Business Challenges (32) | **no** | `Context_BusinessChallenges` | *(block only)* |
| | Business Impact Strategies (33) | yes | `Context_BusinessImpactStrategies`, `Context_BusinessImpactStrategyDetail` | ImpactStrategy |
| | Business Outcomes (34) | yes | `Context_BusinessOutcomes`, `Context_BusinessOutcomeDetail` | BusinessOutcome |
| Performance (4) | Categories (41) | yes | `Performance_Categories`, `Performance_MetricCategoryDetail` | PerformanceMetricCategory |
| | Operational (42) | yes | `Performance_Operational`, `Performance_OperationalMetricDetail` | PerformanceMetric (level operational) |
| | Organizational (43) | yes | `Performance_Organizational`, `Performance_OrganizationalDetail` | PerformanceMetric (organizational) |
| | Corporate (44) | yes | `Performance_Corporate`, `Performance_CorporateMetricDetail` | PerformanceMetric (corporate) |
| Solution (5) | Business Use Cases (51) | yes | `Solution_BusinessUseCases`, `Solution_BusinessUseCaseDetail`, `...PainPointDetail`, `...DiscoveryQuestionDetail`, links `BusinessUseCaseTo*` (Persona, ICP, Capability, AIPillar, Vertical, ImpactStrategy, PerformanceMetric, BusinessOutcome, CustomerStory, IntelStatement, SupportResource) | BusinessUseCase and children |
| | Functional Use Cases (52) | **no** | `Solution_FunctionalUseCases`, `Solution_FunctionalUseCaseDetail`, links `FunctionalUseCaseTo{ImpactStrategy, Platform, ServiceOffer}`, `CalculatorToFunctionalUseCase` | FunctionalUseCase |
| | Operational Tactics (53) | **no** | `Solution_OperationalTactics` | *(block only)* |
| | Use Case Resources (54) | yes | `Solution_UseCasesResources`, `Solution_UseCaseResourceDetail` | BusinessUseCaseResource |
| Services (7) | Offers (71) | yes | `Services_Offers`, `Services_ServiceOfferDetail`, link `CapabilityToServiceOffer` | ServiceOffer |
| Narrative (11) | Ideal Customer Profile (91) | yes | `Narrative_IdealCustomerProfile`, `...Detail` | IdealCustomerProfile |
| | Personas (92) | yes | `Narrative_Personas`, `Narrative_PersonaDetail` | Persona |
| | XO Levels (94) | yes | `Narrative_XOLevels`, `Narrative_XOLevelDetail`, link `CalculatorToXOLevel` | XOLevel |
| | AI Pillars (95) | yes | `Narrative_AIPillar`, `Narrative_AIPIllarDetail` | AIPillar |
| | Value Dimensions (96) | yes | `Narrative_ValueDimensions`, `Narrative_ValueDimensionDetail` | ValueDimension |
| EOP (12) | Value Drivers (101) | yes | `EOP_ValueDrivers`, `EOP_ValueDriverDetail`, links `CalculatorToValueDriver`, `CapabilityToValueDriver` | ValueDriver |
| | Capability Expression (102) | yes | `EOP_CapabilityExpressions`, `EOP_CapabilityExpressionDetail` | CapabilityExpression |
**Effective navigator:** the section records `Industry` (1), `Journey` (2) and `Performance` (4) are `Is_Active = False`, and `GetMenuSections` filters on `Is_Active`, so their items are **not reachable** even though the items are active. The user sees 5 sections and 12 items: Context (Business Impact Strategies, Business Outcomes), Solution (Business Use Cases, Use Case Resources), Services (Offers), Narrative (Ideal Customer Profile, Personas, XO Levels, AI Pillars, Value Dimensions) and EOP (Value Drivers, Capability Expression). Sections are shown in the order of the `Order` attribute (not alphabetically). The screen carries one `If` per item (26) and the section/item records have the item `Narrative_ValueDrivers` bound to the item id `EOP_ValueDrivers` (naming mismatch in the screen, no functional effect).
Not present in this app but present in the `CVP_Backoffice` Value Framework section: **Platform** (Capability Areas, Capabilities, AppFoundry) and **Value** (Measure Categories / Subcategories, Operational Measures, Operational Transformations, Benefit Calculators), and "Industry Framework". Capabilities and calculators can therefore not be edited here.

## 4. Journey
```mermaid
flowchart LR
  M[Menu: Value Framework] --> D[Dashboard: placeholder]
  M --> B[Backoffice]
  B --> S[Accordion: choose section]
  S --> I[Choose item]
  I --> E[Editor block of CVP_Backoffice_ValueFramework_CW: list + filter]
  E -->|New / Edit| P[Detail popup: CreateOrUpdate wrapper of CVP_VF_*_CS]
  E -->|Attach / Detach| L[Link blocks: CVP_VF_Relationships_BL]
  E -.->|where the block offers it| SF[Push to Snowflake: SP_* of CVP_SynchronizationSnowflake_BL]
```

## 5. Data and services
- **Creates data** only through the editor blocks (master data: see [cvp-core-value-framework.md](cvp-core-value-framework.md)); no data of its own.
- **Services consumed:** `CVP_Backoffice_ValueFramework_CW` (74 elements), `CVP_VF_BusinessPerformance`, `CVP_VF_BusinessUseCase_CS`, `CVP_VF_Channel_CS`, `CVP_VF_FunctionalUseCase_CS`, `CVP_VF_ImpactStrategy_CS`, `CVP_VF_Journey_CS`, `CVP_VF_Persona_CS`, `CVP_VF_ValueDimension_CS`, `CVP_VF_ValueDrivers_CS`, `CVP_VF_Vertical_CS`, `CVP_VF_XOLevel_CS` (entities used for the generated block parameters), `Users.User_GetUnifiedLoginUrl`, `GenesysSpark_LIB/_TH`, `OutSystemsUI`. **Stale references:** `CVP_VF_BusinessPerformance` and `CVP_VF_Vertical_CS` (entities `Industry2`, `Vertical2`, `VerticalBusinessLine`) do not match the module names of the current Value Framework (`CVP_VF_BusinessPerformance_CS`, `CVP_VF_IndustryTaxonomy_CS`): the references point to older producer names *(inferred; refresh references)*.
- **Systems:** Snowflake (push `SP_*`, inside the CW blocks), no Eloqua, Salesforce or LLM from this module.

## 6. Roles and authorisation
No role defined; `Dashboard` and `Backoffice` need only *Registered*. Menu hiding by user type only. All Value Framework wrappers have no role checks ([cvp-core-value-framework.md](cvp-core-value-framework.md) §4), so the editor is protected only by the (shared) login and the menu.

## 7. Producer / consumer table
| Producer | Consumers |
|---|---|
| `CVP_Backoffice_ValueFramework_CW` (Core widgets) | `CVP_ValueFramework`, `CVP_Backoffice` (second host of the same blocks) |
| `CVP_ValueFramework` | nobody (end-user app) |

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | The master-data editor (create, edit, link, push to Snowflake) is reachable by any Registered user by URL; there is no role on `Backoffice` and no check in the wrappers | §6 missing server-side authorisation; the Value Framework drives every calculator and business case | Add a `ValueFrameworkEditor` role (or `CVP_AccessRights_LIB` level) on the screen and in `CVP_VF_*_CS` wrappers |
| MAJOR | **Duplicate host of the same editor**: `CVP_Backoffice` already hosts `ValueFramework_CW` with a larger navigator (10 sections / 37 items incl. Platform and Value); this app shows 8 sections / 26 items | Two entry points to the same master data, different coverage, double maintenance | Retire one host (recommended: keep `CVP_Backoffice`, delete this app) or make this app the only host |
| MAJOR | Stale references to producers `CVP_VF_Vertical_CS` and `CVP_VF_BusinessPerformance` | §1 outdated producers | Refresh references |
| MAJOR | **14 of the 26 items are unreachable**: three section records (Industry, Journey, Performance) are inactive, so their 10 items never show, and four more items are inactive (Business Goals, Business Challenges, Functional Use Cases, Operational Tactics); their blocks and `If` branches remain in the screen | Dead UI; the real editor of industry, journeys, KPIs is only in `CVP_Backoffice` *(inferred)* | Decide the intended scope, then remove or re-enable |
| MINOR | Placeholder `Dashboard` screen and menu item | UX | Remove from `SubMenu` or implement |
| MINOR | Screen has 26 `If` widgets, one per item, plus 3 navigator blocks | Maintenance cost, easy to desynchronise from the records | Drive by a block-name column or a dynamic block pattern |
| MINOR | `Narrative_ValueDrivers` `If` is bound to `EOP_ValueDrivers`; `Narrative_AIPillar` vs `AIPIllarDetail` casing | Naming inconsistency | Rename |
| INFO | The module holds almost no logic; its value is the navigator | Fine as a thin shell | None |

## 9. Open questions
1. Is `CVP_ValueFramework` still used, or is `CVP_Backoffice` the real editor (which one do editors bookmark)?
2. Why are Capabilities and Calculators missing from this navigator?
3. Should Business Goals / Challenges, Functional Use Cases and Operational Tactics be re-enabled?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Navigator | Static `<App>BackofficeNavigatorSection` / `...Item` with `<Section>_<Item>` identifiers; navigator in 3 nested blocks (Navigator, NavigatorSections, NavigatorItems); event `NavigateTo(ToSection, ToItem)` | ValueFramework_ValueFrameworkBackofficeNavigator* | 1/1 here; same pattern in Benchmarks (see [cvp-app-benchmarks.md](cvp-app-benchmarks.md)) | Matches TC-UI-02 (variant with sections) |
| Editor block naming | `<Section>_<Items>` (list) and `<Section>_<Item>Detail` (popup), link blocks `<A>To<B>` | Industry_Sectors, Industry_SectorDetail, CalculatorToValueDriver | 74 CW elements | New |
| Shell app | End-user app = screens + navigator, editors in a `_CW` | CVP_ValueFramework, CVP_Backoffice | 2/2 | New |
| Stale reference names | References keep old producer names after module rename | CVP_VF_Vertical_CS, CVP_VF_ExperienceJourney_CS (also in UseCaseValueProposition) | 3 | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Value Framework navigator | Accordion of 8 sections / 26 items that selects an editor block | `ValueFrameworkBackofficeNavigator*` |
| EOP section | Value Drivers and Capability Expressions used by the EOP pipeline of the Automation app | navigator records `EOP_*` |
| Operational / Organizational / Corporate | Three levels of performance metrics (KPIs) | `Performance_*` items |

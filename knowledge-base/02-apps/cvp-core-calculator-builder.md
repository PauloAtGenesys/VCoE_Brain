# CVP Core Calculator Builder

Source: Dev (gcsi-dev) export in `oml-data/dev-modules/CVP Core Calculator Builder`, read only with `oml` 2.6.0 (inspect, describe, query, map), 2026-12-07, os-architect (Wave 2b, full depth). 2 modules, both loaded: `CVP_CalculatorBuilder_BL` (Service) and `CVP_CalculatorBuilder_CW` (Reactive, blocks only, no screens). Neither owns entities (the calculator model is in the Value Framework). Statements marked *(inferred)* or *(unverified)* were not read directly. Related: [cvp-core-value-framework.md](cvp-core-value-framework.md) ([../01-data-model/CVP_VF_Calculator_CS.md](../01-data-model/CVP_VF_Calculator_CS.md)), [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md), [cvp-app-backoffice.md](cvp-app-backoffice.md).

**Function (landscape row):** Authoring tool for benefit calculators: a set of Reactive blocks plus server logic to attach inputs (measures) and impacts (transformations), define reconciliation / impact / output formulas with dependency tracking, test the formulas and validate the calculator; stores everything in the Value Framework and is embedded in the Backoffice.

## 1. Purpose
A **calculator** (entity `Calculator` in `CVP_VF_Calculator_CS`) is defined by a name, journey stage, channel, status, a list of **inputs** (measures linked through `CalculatorMeasure`), a list of **impacts** (transformations linked through `CalculatorTransformation`) and ordered **calculation steps** of three types (Reconciliation, Impact, Output) with a formula, number format and precision. This app is the editor for that structure. The runtime evaluation of the same definitions happens in the [Calculator Runner](cvp-core-calculator-runner.md); per-analysis values live in [Benefit Analysis](cvp-core-benefit-analysis.md).

## 2. Modules
| Module | Layer (by suffix) | Owns | Purpose | Last modified in export |
|---|---|---|---|---|
| CVP_CalculatorBuilder_BL | Core (`_BL`) | 3 structures (`CalculationStepDependencyItem`, `FormulaTranslationVariable`, `FormulaVariable`), 21 server actions, 3 exceptions | Create/delete steps, attach/detach inputs and transformations with dependency checks, formula evaluation | 2026-11-16 (Giuliano daSilva) |
| CVP_CalculatorBuilder_CW | Core widgets (`_CW`), Reactive: 12 blocks in flows `CalculatorBuilder`, `CalculatorBuilderOutputs`, `Common`; 2 client actions; no screens | Blocks only | The builder UI, embedded by `CVP_Backoffice` and `CVP_Backoffice_ValueFramework_CW` (the only referrers found) | 2026-11-16 |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Input | A measure attached to a calculator (`CalculatorMeasure`) with flags `Is_Minimum` (mandatory minimum input) and `Is_Visible` (shown to the end user) | BL InputAttach/Detach/ToggleIsMinimum/ToggleIsVisible |
| Transformation (impact driver) | A transformation attached to a calculator (`CalculatorTransformation`), also with minimum / visible flags | BL TransformationAttach/Detach/ToggleIsMinimum |
| Reconciliation step | Formula that gives the "before" value of a KPI; tag `REC.<n>`; has visibility flag | ReconciliationCreate/Delete/ToggleIsVisible |
| Impact step | Formula for the change; tag `IMP.<next tag>` allocated by `Calculator_GetNextImpactTag`; visibility flag | ImpactCreate/Delete/ToggleIsVisible |
| Output step | The final result; tag `OUT.$` | OutputCreate/Delete |
| Dependency | `CalculationStepDependency` row saying a step uses a measure, a transformation or another step (type Input / Calculation / Transformation) | CW client actions `CreateDependency`, `DropDependencies`; BL HasUpwardSupport / RemoveDownwardDependencies |
| Calculator validity | The Summary block lists inputs, reconciliations, transformations, impacts and output with status messages and saves the calculator through `Calculator_CreateOrUpdate` (sets validity, see VF note) | CalculatorBuilderSummary |

## 4. Business rules found in logic
1. **Tags**: Reconciliation `REC.` + next tag, Impact `IMP.` + `Calculator_GetNextImpactTag(CalculatorId)`, Output fixed `OUT.$`; the counters live on `Calculator` (`ControllerReconciliation`, `ControllerImpact`) and are advanced by the VF actions `Calculator_GetNextReconciliationTag/ImpactTag`.
2. **Create** actions set the step type and tag, then call `CVP_VF_Calculator_CS.CalculationStep_CreateOrUpdate`; if the step already has an Id they only update.
3. **Detach rules are real here** (unlike `CanDetach` in the VF Relationships_BL, which is always True): `InputCanDetach` / `TransformationCanDetach` return `RemoveAllowed = False` when any calculation step depends on that measure / transformation; the UI only detaches when allowed.
4. **Delete a step** (`ImpactDelete`, `ReconciliationDelete`, `OutputDelete`): refuses (`WasRemoved = False`) while another step depends on it (`CalculationStep_HasUpwardSupport`: dependencies of type Calculation pointing at this step); otherwise removes its own downward dependencies and deletes the step.
5. **Formula editing** (blocks `...ReconciliationFormula`, `...ImpactFormula`, `...OutputFormula`): the user links tags into the formula text; validate button checks for double brackets / double parentheses, then `TranslateVariables` maps tags to sample values and `CVP_CalculatorBuilder_BL.EvaluateFormula` evaluates it with the Forge `Formula` component (result shown with the chosen number format and precision). On close the step is saved, old dependencies are dropped and **re-registered by searching the tag text in the formula** (`Index(Formula, Tag) > 0`), one `CreateDependency` per match. Substring matching can create false dependencies when one tag is a prefix of another *(inferred)*.
6. **Input list** (block `CalculatorBuilderInputs`): paged list of measures (`OnPaginationNavigate`; the other picker queries use Max Records 50 or 1024) with filters by vertical, journey, journey stage, category, sub-category and keyword; link / unlink; minimum and visible toggles.
7. **Module has no authorisation**: every action is public and unchecked (21/21).

## 5. Public surface and consumers
| Element | Consumers |
|---|---|
| 21 server actions of `CVP_CalculatorBuilder_BL` (`EvaluateFormula`, `CalculationStep_HasUpwardSupport/_RemoveDownwardDependencies`, `Impact*`, `Reconciliation*`, `Output*`, `Input*`, `Transformation*`) | only `CVP_CalculatorBuilder_CW` (27 calls); `ImpactEvaluateFormula` has no caller |
| Blocks `CalculatorBuilder` (inputs CalculatorId, CurrentStep; event CalculatorUpdate), `...Inputs`, `...Transformations`, `...Reconciliations`, `...Impacts`, `...Output`, `...Summary` (event ValidationDone), `...ImpactDetail`, formula editors (event Done) | `CVP_Backoffice_ValueFramework_CW` and `CVP_Backoffice` (via references; usage by block not traced by the map) |
| Client actions `CreateDependency`, `DropDependencies` | internal to the CW |

## 6. Producers consumed (dependencies)
| Producer | Used for |
|---|---|
| CVP_VF_Calculator_CS | `Calculator`, `CalculatorDetails`, `CalculationStep`, `CalculatorStatus`, `TypeOfCalculation`, `TypeOfDependency`; actions `CalculationStep_CreateOrUpdate/_Delete`, `Calculator_CreateOrUpdate`, `Calculator_GetNextImpactTag/_ReconciliationTag` |
| CVP_VF_Relationships_CS | `CalculatorMeasure`, `CalculatorTransformation`, `CalculationStepDependency` and their CreateOrUpdate/Delete wrappers |
| CVP_VF_Measure_CS, _Transformation_CS, _Channel_CS, _Journey_CS (BL references the old name `CVP_VF_ExperienceJourney_CS`, inferred rename), _IndustryTaxonomy_CS | catalogues for the pickers |
| CVP_System_CS, CVP_System_LIB, GenesysSpark_LIB / _TH, OutSystemsUI, Users, Formula (Forge) | number formats, UI shell, login, expression engine |
| Referrers | CVP_Backoffice, CVP_Backoffice_ValueFramework_CW (blocks); BL is consumed only by its own CW |

The builder never touches the Benefit Analysis or the Value Proposition modules: it only edits the *definition* of calculators. Changing a calculator in the builder affects every existing analysis that has it attached (the analysis stores values per measure / transformation id and reads steps live at run time), see [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md) *(inferred: the runner reads `CalculationStep` live; no versioned copy found)*.

## 7. Integrations, timers, settings, roles
No REST/SOAP, no timers, no Advanced SQL, no site properties (system ones only), no e-mails, no secrets. **No roles** (module has no screens; the only server-side `DoLogin` / `DoLogout` actions are unused template leftovers in the CW, with `Users.User_Login`). A `Common` flow with an `OnException` handler exists (description "Screens and web block common to the whole app"), but it holds no screens.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No server-side authorisation in any of the 21 public BL actions or in the VF wrappers they call; the editor is protected only by Backoffice's `Registered` screen access (see [cvp-app-backoffice.md](cvp-app-backoffice.md)) | §6: any referencing module can create, change or delete calculator definitions used by customer-facing analyses | Add a calculator-editor role checked in BL actions |
| MAJOR | Business logic in the UI module: dependency registration (`CreateDependency`, `DropDependencies`, `RegisterDependencies` in blocks) and formula validation run in client actions, with the BL only doing CRUD | §1/§5: reusable rules belong in `_BL`; another UI cannot reuse them | One BL action `CalculationStep_SaveFormula(StepId, Formula)` that parses tags and writes dependencies |
| MAJOR | Dependency detection by substring (`Index(Formula, Tag)`) instead of parsing `[tag]` | False or missing dependencies (e.g. `IN.1` inside `IN.10`) *(inferred)*; affects delete/detach guards and run order | Parse bracketed tags exactly as the runner does (`GetTags`) |
| MAJOR | Definitions are edited live: no versioning, no lock; running analyses read the same steps | A formula edit changes past analyses silently (`CalculatorVersionLog` exists in VF but no caller seen here) | Version calculator definitions, write to the version log on publish |
| MINOR | Leftover template: `DoLogin`, `DoLogout`, `Logo`/`User` images, `Common` flow without screens, `favicon` | Dead code | Remove |
| MINOR | `ImpactEvaluateFormula` unused; `EvaluateFormula` is a thin wrapper on the Forge component | Dead weight | Remove or use |
| MINOR | Public actions mostly without descriptions; per-type families (Impact*, Reconciliation*, Output*) duplicate the same logic | §2/§5 | Parameterise by step type |
| INFO | Old reference name `CVP_VF_ExperienceJourney_CS` | outdated reference | Refresh references |

## 9. Open questions
1. Which role may edit calculators in production (the Backoffice shows the editor to every `Registered` user)?
2. When a calculator is changed after analyses exist, is there any rule (status Deprecated, version log, copy on write)?
3. Are `CalculatorVersionLog` and `Calculator.Is_Valid` maintained by `CalculatorBuilderSummary` only?
4. Does the `CalculatorBuilderOutputs` flow still serve a purpose (flow without a block of its own was seen)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_CalculatorBuilder_BL` / `_CW` | both modules | 2/2 | Matches TC-MOD-01 |
| Action naming | `<StepType><Verb>`: `ImpactCreate`, `ReconciliationDelete`, `OutputCreate`, `InputAttach`, `TransformationDetach`, `...ToggleIsVisible` | CVP_CalculatorBuilder_BL | 21/21 | New (noun-first; differs from `<Entity>_<Verb>`) |
| Folder naming | `CalculatorBuilder<Area>APIs` | CalculatorBuilderImpactAPIs, ...InputAPIs, ...DependencyAPIs | 8/8 folders | Matches TC-OTHER-01 |
| Guard pair | `<X>CanDetach` + `<X>Detach` | InputCanDetach/InputDetach, TransformationCanDetach/TransformationDetach | 2/2 | Matches TC-ACT-08 (variant) |
| UI flows | Flow `CalculatorBuilder` with blocks prefixed `CalculatorBuilder<Section>` and `...Formula` / `...Detail` pairs | CVP_CalculatorBuilder_CW | 12/12 blocks | Differs from TC-UI-01 |
| Pagination | Paged lists with `OnPaginationNavigate(NewStartIndex)`; picker aggregates with explicit Max Records | CalculatorBuilderInputs, ...Impacts, ...Reconciliations | 3/3 lists | New |
| Exceptions | `<Entity>NotFound` | CalculationStepNotFound, CalculatorMeasureNotFound, CalculatorTransformationNotFound | 3/3 | Matches TC-OTHER-02 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Input | Measure attached to a calculator; marked minimum and/or visible | CalculatorMeasure, InputAttach |
| Reconciliation / Impact / Output | The three kinds of calculation step; tags `REC.n`, `IMP.n`, `OUT.$` | ReconciliationCreate, ImpactCreate, OutputCreate |
| Upward support | Another step depends on this step (blocks deletion) | CalculationStep_HasUpwardSupport |
| Downward dependency | Dependencies of a step on measures/transformations/other steps | CalculationStep_RemoveDownwardDependencies |
| Tag | Short code of an input, transformation or step used in formulas in brackets | Builder formula blocks |

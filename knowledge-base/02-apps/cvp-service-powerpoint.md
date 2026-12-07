# CVP Service PowerPoint

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 2 modules. Data model: [../01-data-model/PowerpointGenerationService.md](../01-data-model/PowerpointGenerationService.md). Statements marked *(inferred)* or *(unverified)* were not read directly. The sample app that uses `PowerPointGenerator` is [microsoft-powerpoint-in-reactive.md](microsoft-powerpoint-in-reactive.md).

**Function (landscape row):** Builds the PowerPoint of a Connected Insights package: collects customer stories and quotes of a package, shapes them into slide JSON (title, disclaimer, 4/5/6-headline story slides, quote slides, logo slide) and sends that to an external PPTX generator (a fly.dev proxy or an AWS Lambda), returning the .pptx binary.

## 1. Purpose
Connected Insights users share packages of customer stories; this service turns a `Package` into a branded deck. The deck is **not** produced inside OutSystems: slide data and logos (PNG, base64) go to an outside generator. `PowerPointGenerator` is a separate Forge-like component that builds a PPTX in the browser with JavaScript (used only by the PPT sample).

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| PowerpointGenerationService | Service | Core-like (reads 10 Core `_CS` modules; business slide rules) | 1 static entity, 5 slide structures, 9 private server actions, 2 public Service Actions, REST client `PPTXGeneratorProxyAPI`, 5 site properties |
| PowerPointGenerator | Reactive/WebResponsive component (Forge "PowerPoint Generator" style) | Foundation | 9 public server actions `PPTX_*`, 11 blocks (private + `PPTX`), 3 public structures, 3 session variables, `License` block *(inferred: Forge, JavaScript library behind blocks)* |

## 3. Business concepts
| Concept | Meaning (as modelled) |
|---|---|
| Package / PackageContent | Selection of customer stories and quotes in Connected Insights (`CVP_ConnectedInsights_CS`) |
| Anonymized story | A story whose status is Anonymized (or AnonymizedAIShowcase): shows "<Vertical> Customer" and no logo |
| Slide type | `title`, `disclaimer`, `4headlines`, `5headlines`, `6headlines`, `logo`, `quote` |

## 4. Roles and authorisation
No roles. Both Service Actions take a `PackageId` and `SessionKey` and do not check that the caller may see the package (IDOR depends on callers: `ConnectedInsights` is the only caller found).

## 5. How it works
| Action | Kind | Logic |
|---|---|---|
| PreparePackagePptx(PackageId, SessionKey) -> Pptx | Service Action | Build `SlideInput` list: title slide (`PrepareTitleSlide`: "Connected Insights Vault", "Prepared for <session name>", footer with key, opportunity 18-digit id and date) -> disclaimer slide -> for each story in the package: `PrepareCustomerStorySlide` (+ logo image unless story is anonymized, is AI showcase or has no logo) -> for each quote in the package: `PrepareQuoteSlide` (+ logo) -> logo slide. Then calls REST `PPTXGeneratorProxyAPI.PostGenerateviaproxy` (POST `/generate-via-proxy`) and returns the response as the file. |
| AWSLambdaInvoke(PackageId, SessionKey) -> Pptx, Response | Service Action | Same slide building (slightly different anonymity rule: anonymised or no logo) and `Lambda_Invoke` (from `AWS_LambdaFunction_IS`) with the JSON; returns the Lambda error text in `Response`. Older path. |
| PrepareCustomerStorySlide(CustomerStoryId) | Server action | Reads story + status; builds challenges and capabilities text; picks the 4/5/6 headline layout by number of callouts (switch of 3 cases; AddCallouts has 6 cases); sets `IsAnonymized`, `IsAIShowcase`, `HasImage`; headline logo text = "<Vertical> Customer" when anonymized, else account name. |
| AddCallouts / AddChallenges / AddCapabilities | Server actions | Fill headline/description pairs from `CustomerStoryCallout`, challenges and capabilities lists |
| AddImages(CustomerStoryId, CustomerQuoteId) | Server action | Reads account logo, `ConvertToPNG` (ImageCompressUtils), `BinaryToBase64` (BinaryData); name = `<CommonAccountName>_logo.png` |
| PrepareQuoteSlide / PrepareLogoSlide / PrepareDisclaimerSlide / PrepareTitleSlide | Server actions | Build the quote, logo (`"{}"`), disclaimer (`"{}"`) and title slide payloads |
| PowerPointGenerator `PPTX_*` | Server actions | Wrappers around web blocks that run JavaScript to define master slides and add text, image, line, rectangle, table; `PPTX_Generate`, `PPTX_SavePresentation` return an `ErrorMessage` text |

### Integrations
| System | Detail |
|---|---|
| PPTX generator proxy | REST client `PPTXGeneratorProxyAPI`, base URL **hard-coded** `https://pptx-generator.fly.dev/` (hosted outside Genesys / OutSystems) |
| AWS Lambda | Through `AWS_LambdaFunction_IS` (`Lambda_Invoke`, `RegionEndpoint`, `InvocationType`) |
| Image tools | `ImageCompressUtils.ConvertToPNG`, `BinaryData.BinaryToBase64` |

### Site Properties (values not recorded)
| Name | Type | Remark |
|---|---|---|
| AccessKey | Text | AWS credential for the Lambda call; **not marked secret in `oml` output (unverified)** |
| SecretAccessKey | Text | AWS secret; same remark |
| LambdaFunction | Text | Lambda function name |
| TenantId, TenantName | platform | |

### Dependency table (producer / consumer)
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_ConnectedInsights_CS ([connected insights](cvp-core-connected-insights.md)) | Package, PackageContent, PackageContentType |
| Consumes | CVP_CustomerStory_CS, CVP_CustomerQuote_CS, CVP_WhyGenesys_CS ([customer advocacy](cvp-core-customer-advocacy.md)) | stories, callouts, challenges, capabilities, quotes |
| Consumes | CVP_CompetitiveIntel_CS ([competitive intel](cvp-core-competitive-intel.md)), CVP_EnhancedWire_CS ([enhanced wire](cvp-core-enhanced-wire.md)) | IntelBattleCard, IntelLandmine, EnhancedWire (referenced; not seen used in the slide flows read) |
| Consumes | CVP_Salesforce_CS ([salesforce](cvp-core-salesforce.md)), CVP_System_CS ([system](cvp-core-system.md)), CVP_ValueProposition_CS ([value proposition](cvp-core-value-proposition.md)) | account, opportunity, session, vertical |
| Consumes | CVP_VF_BusinessPerformance (name without `_CS`), CVP_VF_BusinessUseCase_CS, CVP_VF_Capability_CS ([value framework](cvp-core-value-framework.md)) | PerformanceMetric, BusinessUseCase, Capability |
| Consumes | AWS_LambdaFunction_IS, ImageCompressUtils, BinaryData | tooling |
| Consumed by | ConnectedInsights (`PreparePackagePptx`) | package PPTX download |
| PowerPointGenerator consumed by | PPT ([sample](microsoft-powerpoint-in-reactive.md)), `PowerPointGenerator_Sample` (Demos Traditional) | `PPTX_*` |

## 6. Data owned
Static entity `SlideType`. No server entities. Everything else is read from Core.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| **MAJOR** (security / data governance) | PPTXGeneratorProxyAPI | Customer story text, quotes, names/positions and logos are posted to a third-party host `pptx-generator.fly.dev` with a hard-coded base URL (§2: no hard-coded URLs; §7: base URL in settings). No authentication visible in the REST client definition *(unverified: headers not listed by `oml`)*. | Move the URL to a Site Property (or Service Center effective URL), add authentication, and confirm with security that this host is approved to receive customer content. |
| MAJOR | AccessKey, SecretAccessKey | AWS credentials as plain Site Properties *(unverified whether marked secret / encrypted)*. | Mark as secret or use a vault / role-based access; check they are empty in PROD. |
| MAJOR (performance) | PreparePackagePptx | For every story in a package the flow runs several aggregates and image conversion (`PrepareCustomerStorySlide` -> `GetCustomerStoryStatusById`, `GetCustomerStoryById`, `AddCallouts`, `AddChallenges`, `AddCapabilities`, `AddImages` -> `ConvertToPNG`): N+1 pattern (§4). The aggregate `GetPackageById` is also executed twice (stories and quotes). | Fetch story/callout/challenge/capability data for the whole package in 3-4 aggregates; cache converted logos per account. |
| MAJOR | PreparePackagePptx / AWSLambdaInvoke | No `PackageId` ownership check and no exception handling around the external call (a failed POST aborts the whole request). | Check user access to the package in `CVP_ConnectedInsights_CS`; handle HTTP errors, set timeout. |
| MINOR | PreparePackagePptx vs AWSLambdaInvoke | Two near-duplicate flows (~20 nodes each) with diverging rules (AI-showcase handling only in the proxy path). | Extract the slide building into one action, keep two transports. |
| MINOR | AddCallouts | `Switch` with 6 cases and hard-coded `List[0..5]` assignments; breaks at 7+ callouts. | Loop over callouts. |
| MINOR | CVP_VF_BusinessPerformance | Reference named without `_CS` and not in the folder (expected `CVP_VF_BusinessPerformance_CS`): possible outdated producer. | Refresh references. |
| MINOR | slide payload | Slide titles and the text "Connected Insights Vault" are literals in the action (§2). | Site property / static entity. |
| MINOR | module name | `PowerpointGenerationService` has no `CVP_` prefix and the component is not a Foundation module even though it holds business slide rules (§1 "Foundation has no business logic"). | If kept as a Service, treat it as Core (`_BL`). |
| INFO | PowerPointGenerator | WebResponsive (Traditional) module with JavaScript web blocks and a `License` block: legacy technology, no consumer in the CVP family except the sample. | Retire if unused. |

## 8. Open questions
1. Which of the two transports (fly.dev proxy or Lambda) is used in PROD? `AWSLambdaInvoke` looks like the older path.
2. Who operates `pptx-generator.fly.dev`, and is customer content allowed there?
3. Are `EnhancedWire`, `IntelBattleCard`, `IntelLandmine`, `PerformanceMetric` slides planned (references exist, no slide type for them)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Static entity | `Id` Integer, `Label` 50, `Order`, `Is_Active` | SlideType | 1/1 | Matches TC-ENT-03 |
| Service actions | Façade named `Prepare<Thing>Pptx` / `AWSLambdaInvoke` | PreparePackagePptx | 2/2 | New |
| Slide payload | JSON-serialised structures with lower_snake attributes matching the external generator contract | Slide4headlines, SlideTitle | 5/5 structures | New (like TC-ENT-06 for Snowflake mirrors) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Connected Insights Vault | Title text of the generated deck | PrepareTitleSlide |
| AI Showcase | Story status `ApprovedAIShowcase` / `AnonymizedAIShowcase` shown only for AI use | PrepareCustomerStorySlide |
| Headline layout | Slide with 4, 5 or 6 callout headline/description pairs | Slide4/5/6headlines |

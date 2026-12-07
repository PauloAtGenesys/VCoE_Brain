# PowerpointGenerationService — data model

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: CVP Service PowerPoint ([../02-apps/cvp-service-powerpoint.md](../02-apps/cvp-service-powerpoint.md)). Last modified (file header): 2026-10-08. Service module.
The module owns **no business data**. Only one static entity and slide-payload structures.

## Static entity
### SlideType (private)
Id (Integer), Label (Text 50), Order (Integer), Is_Active (Boolean). Label/Order/Is_Active set as entity label/order/active attributes (matches TC-ENT-03).
| Record | Label | Order |
|---|---|---|
| title | "title" | 1 |
| disclaimer | "disclaimer" | 2 |
| headlines4 | "4headlines" | 3 |
| headlines5 | "5headlines" | 4 |
| headlines6 | "6headlines" | 5 |
| logo | "logo" | 6 |
The Label values are the `slide_type` keys the external generator understands. The quote slide type (`"quote"`) is **not** a record: it is hard-coded in `PrepareQuoteSlide`.

## Structures (all private; JSON payload contracts to the PPTX generator)
`SlideTitle` (title_application, account_package, package_footer), `SlideQuote` (quote, logo, person, position, account_common_name), `Slide4headlines` / `Slide5headlines` / `Slide6headlines` (logo, description, headline1..n, description1..n, title_challenges, challenges, title_capabilities, capabilities, primary_quote, person, position, account_common_name). All attributes Text (no size). `SlideInput` (slide_type + data JSON) and `ImageEntry` (name, base64) and `ProxyRequest` come from the AWS Lambda / REST structures *(inferred; not listed by `inspect --own`)*.

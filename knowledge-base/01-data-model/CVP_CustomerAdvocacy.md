# CVP_CustomerAdvocacy — data model

Source: local `.oml` snapshot of Dev, read only with `oml`, 2026-12-07, os-architect (Wave 3). App: CVP App Customer Advocacy ([../02-apps/cvp-app-customer-advocacy.md](../02-apps/cvp-app-customer-advocacy.md)).
Purpose: UI navigation lists of the Account Hub and of the advocacy Backoffice screen.

Attributes (both static entities): `Id` (Integer), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory); Label / Order By / Is Active attributes set (matches TC-ENT-03). No descriptions. No business data.

| Entity | Kind | Public | Records (identifier "Label" order) |
|---|---|---|---|
| AccountHubNavigatorItem | Static | Yes | Opportunities "Opportunities with Assets" 1, ValueExpressions "Value Expressions" 2, AIResourceAssessments "AI Resource Assessments" 3, VaultPackages "Vault Packages" 4, ClosedPipeline "Closed Pipeline" 5, SuccessStories "Success Stories" 6, CustomerQuotes "Customer Quotes" 7, CustomerVideos "Customer Videos" 8, EOP "Experience Orchestration Plan" 9, RealizedValue "Realized Value" 10 |
| CustomerAdvocacyBackofficeNavigatorItem | Static | Yes | CustomerStories "Customer Stories" 1, CustomerVideos "Customer Videos" 2, CustomerQuotes "Customer Quotes" 3, WhyGenesys "Why Genesys" 4, Resources "Resources" 5, Themes "Themes" 6 |

`EOP` and `RealizedValue` items are active, but their `If` branches in `AccountHub` are empty (no block): the user sees a blank page.

Business data is owned by the Core modules of [CVP Core Customer Advocacy](../02-apps/cvp-core-customer-advocacy.md) (CVP_CustomerStory_CS, CVP_CustomerQuote_CS, CVP_CustomerVideo_CS, CVP_WhyGenesys_CS), `CVP_ConnectedInsights_CS` (Theme, Package) and `CVP_Salesforce_CS` (Account).

```mermaid
erDiagram
    AccountHubNavigatorItem { int Id text Label int Order bool Is_Active }
    CustomerAdvocacyBackofficeNavigatorItem { int Id text Label int Order bool Is_Active }
```

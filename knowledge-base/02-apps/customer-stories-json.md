# CustomerStoriesJSON

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`CustomerStoriesJSON`, Reactive), last modified 2026-09-16. Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Developer test page that calls the Customer Stories REST API (`CustomerStoriesGetActiveList`) of the Dev environment and shows the returned JSON in a browser tree (`RenderJsonReactive`).

## 1. Purpose
Sandbox to check the JSON that the Customer Advocacy REST (consumed by the Connected Insights automation) returns. One screen, no data, no business logic.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| CustomerStoriesJSON | Reactive web (CrossDevice) | End-User (test tool) | 1 screen `JSONBrowser`, REST client `CustomerStoriesREST`, 9 template blocks, `DoLogin`/`DoLogout` |

## 3. Roles and authorisation
`JSONBrowser`: Registered. No custom roles.

## 4. How it works
- `SendOnClick` calls `CustomerStoriesREST.CustomerStoriesGetActiveList()` (GET) and renders the response with the Forge component `RenderJsonReactive` (`RenderJson` block).
- Integration: REST consumer `CustomerStoriesREST`, base URL **hard-coded** `https://gcsi-dev.outsystemsenterprise.com/CVP_CustomerStory_REST/rest/CustomerStoriesREST`. The producing module `CVP_CustomerStory_REST` is **not in the analysed folder** (the Core REST app [cvp-core-rest.md](cvp-core-rest.md) exposes `ConnectedInsights`, a different API). No authentication header was found in the client definition *(unverified)*.
- Theme: OutSystems UI template (no `GenesysGlobalWeb_TH`). Site Properties: platform only. Data created: none. Consumed by: none.

## 5. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | CustomerStoriesREST | Absolute Dev host in the REST base URL (§2, §7): in PROD it would call Dev; the endpoint may be unauthenticated (TC-INT-01 expects `CVP_AppId`/`CVP_AppKey`). | Use the environment's effective URL (Service Center) and the API-key headers. |
| MINOR | module | Test tool, no purpose in PROD; ideal for a `_Tests`-style app (§1). | Unpublish from PROD. |
| MINOR | theme | Default OutSystems layout. | |

## 6. Open questions
1. Where is `CVP_CustomerStory_REST` (module/app) and who maintains it?
2. Does the API require the `CVP_AppId` / `CVP_AppKey` headers (TC-INT-01)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| REST naming | `<Concept>REST` module and client, method `<Concept>GetActiveList` | CustomerStoriesREST | 1/1 | New (weak) |
| Template | Default scaffold `Common` flow with `OnException` | CustomerStoriesJSON | 1/1 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| RenderJsonReactive | Forge block that shows JSON as a tree | CustomerStoriesJSON references |

---
name: os-standards
description: OutSystems 11 (O11) engineering standards for the team — Architecture Canvas (4 layers), module naming and suffixes, entity/action/variable naming, Reactive Web and Mobile performance, security, integrations (REST/SOAP), timers/BPT, exception handling, logging and testing. Load whenever analysing, designing, building, testing or reviewing anything OutSystems 11: modules, entities, screens, blocks, server/client actions, aggregates, integrations, timers, mobile offline sync.
user-invocable: false
---

# OutSystems 11 Engineering Standards

These are the team's baseline, based on official OutSystems guidance. If a rule here
conflicts with a requirement, flag it: never silently break a standard.

## Team conventions (read this first)
**Read `.claude/skills/os-standards/team-conventions.md` up to the heading `## Inconsistencies observed`** (not the whole file: it is ~9k tokens, and the rest is for convention work only) before analysing,
designing, building, testing or reviewing. It holds the conventions learned from the
team's own code. Precedence, highest first:
1. Project-specific rules in a project's `CLAUDE.md`
2. **Confirmed** team conventions (`team-conventions.md`)
3. **Observed** team conventions (follow by default; deviating is not a defect)
4. This baseline

Exception: nothing overrides §1 (canvas reference rules) or §6 (security). Report any
conflict instead.

### Convention discovery (every agent that inspects the model)
While inspecting modules, notice the team's recurring patterns: module suffixes, entity
and attribute naming, action prefixes/verbs, parameter naming, variable naming, screen
and block naming, CSS class naming, folder/flow organisation, integration structure,
exception names, site property naming, etc. At the end of your deliverable **and** in
your final reply, add:

```
## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
```
- Only include patterns with real evidence (≥3 occurrences, ~70%+ consistency).
  Report weaker patterns as *inconsistencies*.
- **Don't edit `team-conventions.md` yourself.** The Delivery Lead (main session) merges it.
- Inconsistent elements don't count as defects unless they also break a Confirmed
  convention or this baseline.

Severity used across reviews: **BLOCKER** (must fix before merge/publish), **MAJOR**
(fix in this sprint), **MINOR** (improvement), **INFO**.

---

## 1. Architecture: the 4-Layer Canvas

| Layer | Purpose | Module suffixes |
|---|---|---|
| **End-User** | UI and user processes; no reusable business logic | `<App>` (UI/flows), `<App>_UI` (Mobile/Reactive app shell) |
| **Orchestration** *(optional)* | Cross-app dashboards, portals, home screens | `<Portal>_UI` |
| **Core** | Reusable business concepts, rules and core widgets | `_CS` (Core Services: entities + CRUD wrappers), `_BL` (business logic), `_CW` (core widgets/blocks) |
| **Foundation** | Business-agnostic, reusable in any app | `_IS` (integration services), `_API` (exposed APIs), `_Th` (theme), `_Lib` / `_Pat` (UI patterns, libraries), `_Ext` (C# extensions), `_Drv` (driver/connector) |

Also: `_Tests` (test modules, never referenced by production modules), `_Sync` (mobile
offline sync logic, if separated), `_Eng` / `_BP` (engine / business processes).

**Reference rules (all are BLOCKER when violated):**
1. **No upward references**: Foundation never references Core or End-User; Core never references End-User.
2. **No side references between End-User modules**: share through Core instead.
3. **No cycles between Core modules**: break them by extracting the shared concept or using events or BPT.
4. Foundation modules must hold **no business logic** and no business entities.
5. Applications follow the same rules: an app's layer is its highest module layer. No circular app dependencies.

Further guidance:
- Split by **business concept**, with one owning `_CS` per concept. Size modules so teams don't collide (rule of thumb: >~10 screens or >~15 entities is a signal to review).
- Avoid "god" `Common`/`Utils` modules that grow into a dependency hub.
- Reference **only what you use**. Unused references and outdated producers are MAJOR.
- Prefer **weak dependencies** (entities, structures, static entities; service actions) over strong ones where lifecycle independence matters.
- **Service Actions** (REST-based, separate transaction, weak dependency) between apps with independent lifecycles. **Server Actions** (strong, same transaction) inside the same app/team. Document the transaction implications.
- Validate with **AI Mentor Studio / Architecture Dashboard** findings when available.

---

## 2. Naming Conventions

Code and model elements are in **English**, PascalCase unless noted.

| Element | Convention | Example |
|---|---|---|
| Module | `<Concept>_<Suffix>` | `Customer_CS`, `Payments_IS`, `Backoffice` |
| Entity | Singular noun | `Customer`, `OrderLine` |
| Static entity | Singular noun, records PascalCase | `OrderStatus` → `Draft`, `Submitted` |
| Attribute | PascalCase; FK = `<Entity>Id` | `CustomerId`, `CreatedOn` |
| Boolean | `Is`/`Has`/`Can` prefix | `IsActive`, `HasAttachments` |
| Structure | Singular noun + purpose | `CustomerSummary`, `PaymentRequest` |
| Integration structures | Prefixed or kept in `_IS`, never leaked | `Stripe_Charge` |
| Server action (CRUD wrapper) | `<Entity>_<Verb>` | `Customer_Create`, `Customer_Update`, `Customer_Delete` |
| Server/Client action (logic) | VerbNoun | `CalculateOrderTotal`, `ValidateIBAN` |
| Data action / Aggregate | `Get<Entity>[s][By<Filter>]` | `GetOrdersByCustomerId` |
| Screen | Noun (list) / noun+Detail | `Customers`, `CustomerDetail` |
| Block | Noun describing the UI piece | `CustomerCard`, `AddressForm` |
| Screen/Block event handlers | `On<Event>` | `OnInitialize`, `SaveOnClick` |
| Local variables | PascalCase, meaningful, no `Var1` | `SelectedCustomerId` |
| Input/Output params | PascalCase; Ids typed as Entity Identifier, not Integer | `CustomerId` (Customer Identifier) |
| Site properties / Settings | PascalCase, grouped by prefix | `Payments_TimeoutSeconds` |
| User exceptions | `<Reason>Exception` | `CustomerNotFoundException` |
| Roles | Business-meaningful | `OrderApprover`, `BackofficeAdmin` |
| Timers | `<Verb><Object>` + schedule hint in description | `PurgeExpiredSessions` |

- **Every public element** (entity, attribute, action, parameter, structure, block) must have a **Description**. Missing descriptions on public elements are MINOR.
- No literals for business values: use **Static Entities** (finite business lists) or **Site Properties / Settings** (configurable values). Hardcoded URLs, emails, ids or credentials: BLOCKER.

---

## 3. Data Model

- Entities live in the concept's `_CS`. Expose them **Public = Yes, Expose Read Only = Yes**. All writes go through `_CS` wrapper actions (`Entity_Create/Update/Delete`) that validate input, check permissions and set audit fields.
- Standard audit attributes on business entities: `CreatedOn`, `CreatedBy`, `UpdatedOn`, `UpdatedBy`. Use `IsActive` for **soft delete** where business history matters.
- Set **Delete Rule** on every FK deliberately (Protect is the default and preferred; Delete = cascade only when the child has no meaning alone; Ignore only with justification).
- **Indexes** on FKs and on attributes used in filters/sorts of frequent queries. Unique indexes for business keys.
- Keep **Binary Data in a separate entity** (1:1) to avoid loading it in every query.
- Text attributes: size them realistically. Avoid >2000 unless needed (becomes NVARCHAR(MAX)/CLOB).
- Don't model multi-valued data in delimited text. Use a relationship entity.
- Prefer Aggregates; use **Advanced SQL only** when aggregates can't express it, and then: parameterised inputs, `Expand Inline = No` unless the value is sanitised with `EncodeSql`/whitelist (unsanitised Expand Inline: BLOCKER, SQL injection).
- Large data migrations/bulk ops: batch them in timers with commit per chunk.

---

## 4. Reactive Web & Mobile: UI and Performance

**Data fetching**
- Screen/Block **Aggregates** over Data Actions; Data Actions only for logic that can't be an aggregate. Reactive runs screen aggregates in parallel; keep them independent.
- Fetch only what's shown: **Max Records** + pagination (List + Pagination pattern), no `Max Records` unbounded on lists.
- **Never** call server actions or aggregates inside loops (N+1). Fetch in bulk, join in the aggregate.
- Use **Fetch: Only on demand** for data not needed at load; refresh selectively (`Refresh Data`), not the whole screen.
- No server calls in `OnRender`; avoid heavy logic in `OnAfterFetch` (it runs on every refresh); `OnInitialize` must not call the server (it blocks rendering) except via aggregates.
- Server calls from client actions: one coarse-grained server action per user interaction, not several chatty calls.

**Data exposure & client side**
- In Reactive/Mobile, **anything returned to the client is visible to the user**. Aggregates only send used attributes, but Data Actions/Server Actions return the whole output. Check with *data exposure* (Service Studio) and never return sensitive fields the user isn't entitled to.
- Client Variables: small, non-sensitive values only (never tokens, PII or roles to enforce security).
- **Security is enforced server-side**: client-side role checks are UX only.

**UI/UX**
- Use **OutSystems UI** patterns and the project theme (`_Th`); **NEVER use inline styling** (team rule from 2026-12-09: no inline style or CustomStyle on any widget, in new or changed code; any change to a widget that has one moves its declarations into a CSS class). Put custom CSS in the theme or the block style sheet as named classes, and use design tokens (`var(--...)`) instead of hard-coded colours where a token with the exact value exists. No `!important` unless overriding a pattern with justification.
- Reusable UI → Blocks in `_CW` (business) or `_Pat`/`_Lib` (generic). Blocks communicate through **Input parameters + Events**, not by reaching into parents.
- Accessibility (WCAG 2.1 AA): labels on inputs, alt text, keyboard navigation, contrast, error messages linked to fields.
- Forms: built-in validation + server-side re-validation; feedback with `FeedbackMessage`; disable submit while processing to avoid double submit.
- Responsive: test Desktop/Tablet/Phone layouts.

**Mobile specifics**
- Offline: local entities prefixed `Local` (`LocalCustomer`), only the minimal subset of data/attributes. Use the **offline sync patterns** (read-only / read-write last-write-wins / conflict detection) with sync logic in a server action called by `OfflineDataSync`; sync incrementally (by `UpdatedOn`), not full reload.
- Startup performance: no server calls in the `OnApplicationReady` critical path besides what's essential; lazy-load.
- Plugins: Forge/supported plugins only, wrapped in a module; always check plugin availability (`Check<Plugin>Plugin`) before use.
- Handle network-loss gracefully (`GetNetworkStatus`), with clear UI states for offline.

---

## 5. Logic & Exception Handling

- Actions short and single-purpose. Split when a flow doesn't fit on screen or mixes concerns.
- No duplicated logic: extract to the owning `_CS`/`_BL`.
- **Exception handling**: each UI flow has a global exception handler (in Reactive: `OnException` handler in the flow/screen) that logs and shows a friendly message. Raise **User Exceptions** for business rule violations. Never swallow exceptions silently.
- Remember **Abort Transaction** semantics: an unhandled exception in a server request rolls back the transaction; a handled exception with *Abort Transaction = No* keeps changes. Choose deliberately.
- `CommitTransaction` only in timers/batch processing chunks, never as a workaround in UI flows.
- Server Actions that are public are an API: stable signature, input validation, description.

---

## 6. Security

- Every **screen** has the right roles (Anonymous only when intended). Every **server action that writes or returns sensitive data** checks roles/ownership server-side (`Check<Role>Role` / ownership filter). Missing server-side authorisation: BLOCKER.
- **IDOR**: never trust an Id coming from the client. Filter by the current user's scope/tenant.
- Exposed REST APIs (`_API`): authentication (Basic over HTTPS minimum, prefer OAuth/token via `OnAuthentication`), input validation, no internal exception details in responses, versioned (`/v1/`), documented.
- Secrets in **Site Properties marked secret / encrypted** or a vault integration. Never in code, never logged.
- No sensitive data in logs (`LogMessage`, integration logging levels: set *Logging Level* appropriately in production).
- Escape output: avoid `Expressions` with *Escape Content = No* on user-supplied data (XSS). Avoid `JavaScript` nodes building HTML from user input.
- Configure Content Security Policy, HTTPS-only, secure cookies at environment level (flag if unknown).

---

## 7. Integrations (`_IS`)

- One `_IS` module per external system. It consumes the REST/SOAP service, **maps external structures to clean business-agnostic structures**, and exposes **wrapper server actions**. Consumers never reference the raw consumed method.
- Handle errors explicitly: `OnAfterResponse` to translate HTTP errors into meaningful exceptions; configure **timeouts**; consider retries only for idempotent calls.
- Base URL, credentials, timeouts in Site Properties (environment-specific). Use Integration Builder / Service Center effective URL configuration.
- Log at the right level (Full logging only in non-prod or temporarily).
- Exposed APIs live in `_API`, call `_CS`/`_BL` logic, and never contain business logic themselves.
- Async/heavy integrations: decouple with Timers, BPT or Light BPT (via entity events) rather than doing them in UI requests.

---

## 8. Timers & Processes

- Timers must be **resumable and chunked**: process in batches, `CommitTransaction` per batch, check elapsed time against the timeout (default 20 min) and re-wake (`Wake<Timer>`) before hitting it.
- Idempotent processing (mark processed records), and no long-running work in UI requests.
- Use **Light BPT** (entity-event processes) for high-volume event-driven work; BPT for human workflows.
- Log start/end/count for observability.

---

## 9. Testing Standards

- Unit/integration tests for `_CS`/`_BL` logic with **BDD Framework** (Forge) in `<Module>_Tests` modules: Given/When/Then scenarios, independent tests, set up and tear down their own data.
- Every user story gets **acceptance criteria in Gherkin**, and every criterion maps to ≥1 test case.
- Test types expected per feature: happy path, validation/negative, boundary, authorisation (role and IDOR), concurrency where relevant, offline/online transitions (mobile), integration failure modes (timeout, 4xx, 5xx, malformed response).
- UI/E2E tests (e.g. Playwright/Selenium) for critical journeys; API tests for exposed REST.
- Non-functional: performance check on lists/integrations (response time, number of server calls), accessibility check.
- TrueChange must be clean (no errors; warnings justified) before a feature is "done".

---

## 10. Definition of Ready / Done

The team definitions are the source of truth: `docs/definition-of-ready.md` and
`docs/definition-of-done.md` (repo root). Summary:
- **Ready**: card in the team standard, Gherkin AC with negative cases, rules numbered, roles defined, no blocking open question, sliced to 1–2 days.
- **Done**: approved spec/design implemented, TrueChange 0 errors, §1 and §6 respected, reviewer APPROVED (no open BLOCKER/MAJOR), every AC tested with evidence, regression re-run, `aha-card.md` ready for deploy.

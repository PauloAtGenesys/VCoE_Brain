# Flare: layouts and reusable page blocks (PROPOSAL, DRAFT)

Status: **Draft v0.1**, 2026-12-22, os-ux-designer and os-architect. Not approved, nothing built. Proposed as feature **FLR-002** (internal ID, no Aha! card yet, like FLR-001). Next step after approval: spec (`01-spec.md`) with Gherkin criteria.
Written for: the developer, who decides what stays.

## 1. Goal
Applications of the environment build their screens from **reusable blocks with placeholders**, as the Genesys Spark and Web themes do, but business-agnostic: the theme holds structure and look, the application supplies content, menu entries and permissions (ADR 05).

## 2. What exists
| Source | What it gives |
|---|---|
| **Flare today** (FLR-001) | Layouts `LayoutApp` (app bar 64px + side nav 280/580px + content on the 12-column grid) and `LayoutBlank`; blocks `AppBar`, `SideNav`, `SideNavItem`, `FlareIcon`. No menu data, collapse state owned by the app |
| **Genesys Spark theme** (back-office) | Page shell `PageStructure` (Breadcrumbs, PageContent, Footer, LeftColumnTitle/Content); screen header and content `PageContent` (ContentTitle, ContentActions, PageContent, ContentRightColumn); popup `PopupStructure` / `PopupContent` (Title, Actions, Filters, Content); two-column blocks (Column1, Column2, gutter and tablet/phone behaviour inputs); `Menu`, `UserInfo`, `ApplicationTitle` |
| **Genesys Web theme** (public apps) | `LayoutBase` (Header, MainContent), `LayoutBlank` (Content), `LayoutTopMenu` and `LayoutSideMenu` (Header, Title, Actions, Breadcrumbs, MainContent, Footer, + Navigation), `LayoutBaseSection` (page section with background, padding), brand layouts Blue/Grey, `GlobalFooter`, `LoadingBlock` |
Section 2b of `knowledge-base/02-apps/platform-and-forge-components.md` has the full tables.

## 3. Principles
1. **Three levels:** *layout* (the whole page frame, in `Flare_TH`), *page blocks* (the structure inside the content area, in `Flare_LIB`), *components* (already styled by the theme CSS).
2. **No business in the theme:** no menu list, no role, no CVP or Value-of-AI layout. Brand variants (Blue, Grey, Value of AI) are **not** Flare layouts: an application can do them with `LayoutPublic` plus its own CSS class (`ExtendedClass`).
3. **One vocabulary of placeholders**, the same name in every layout and block: `Breadcrumbs`, `Title`, `Actions`, `Filters`, `Content`, `Aside`, `Footer`, `Navigation`.
4. **Everything dynamic is an input or a placeholder**; no block reads data of its own, and none calls `Security_LIB` / `Access_LIB`.
5. Grid, breakpoints, tokens and light/dark come from FLR-001; no new tokens. No inline styles.
6. Accessibility from the start: landmarks (`header`, `nav`, `main`, `aside`, `footer`), skip link, one `h1` per page (from `Title`), focus order as reading order.

## 4. Layouts (in `Flare_TH`)
```
LayoutApp (exists)          LayoutPublic (new)         LayoutCentered (new)     LayoutBlank (exists)
+---------------------+     +---------------------+    +------------------+     +----------------+
| AppBar              |     | AppBar + top menu   |    |                  |     |                |
+----+----------------+     +---------------------+    |   +----------+   |     |    Content     |
|Side|  MainContent   |     |     MainContent     |    |   | Content  |   |     |                |
|Nav | (Page block)   |     |     (Page block)    |    |   +----------+   |     |                |
|    |                |     +---------------------+    |                  |     |                |
+----+----------------+     | Footer              |    +------------------+     +----------------+
```
| Layout | Use | Placeholders | Inputs |
|---|---|---|---|
| `LayoutApp` (exists) | Back-office and internal apps: app bar, side navigation | AppBarStart, AppBarActions, SideNavItems, MainContent | AppName, SideNav collapsed, two levels |
| `LayoutPublic` (new) | Calculators and public apps: app bar with a **horizontal** menu, optional footer, no side nav | AppBarStart, AppBarActions, Navigation, MainContent, Footer | AppName, HasFixedHeader, ExtendedClass |
| `LayoutCentered` (new) | Login, "No permission", errors, short wizards: one centred card, no navigation | Content | MaxWidth (sm, md), ExtendedClass |
| `LayoutBlank` (exists) | Print and embeds | Content | none |

`LayoutPublic` replaces the Web theme's TopMenu, Blue and Grey; `LayoutCentered` has no equivalent today (login and tester screens live in the Web theme).

## 5. Page blocks (in `Flare_LIB`)
| Block | Purpose | Inputs | Placeholders |
|---|---|---|---|
| `Page` | The template of **every screen** inside `MainContent`: header, optional filters and aside, then the content, on the 12-column grid | Title, Subtitle, AsideWidth (none, sm, md) | Breadcrumbs, Actions, Filters, Content, Aside |
| `PageSection` | A titled area of a page (card surface) | Title, IsCollapsible, ExtendedClass | Actions, Content |
| `Columns` | Two or three columns by grid spans, with phone and tablet behaviour (stack, hide) | Layout (6-6, 8-4, 4-8, 4-4-4), TabletBehavior, PhoneBehavior, ExtendedClass | Column1, Column2, Column3 |
| `DialogStructure` | Structure of a modal | Title, Size (sm, md, lg), IsDismissible | Actions, Content |
| `SidePanelStructure` | Structure of a side panel (400/560/960) | Title, Size | Actions, Content |
| `Footer` | Footer for `LayoutPublic` | none | Links, Legal |
| `NoPermission` | The "No permission" page content (ADR 05 decision 9): message and link to home; it does not say whether the resource exists | Title, Message, HomeLabel | HomeAction |
| `LoadingBlock` | Page-level loading state | LoadingMessage | none |

`EmptyState` and `FeedbackMessage` already exist as styled OutSystems UI widgets (FLR-001 R8).

## 6. Navigation and user (in `Flare_LIB`)
| Item | Purpose | Contract |
|---|---|---|
| Structure `MenuItem` | One menu entry as data | Key, Label, Icon, Destination (action or URL), PermissionKey, Children (list), IsActive |
| Block `Menu` | Renders the entries as side navigation (inside `SideNav`) or horizontal (`LayoutPublic`) | Items (list of `MenuItem`), GrantedPermissions (list of Text), Orientation. Shows an entry when `PermissionKey` is empty or granted, and a parent when at least one child is (ADR 05) |
| Block `UserMenu` | User name, avatar and a menu of actions in the app bar | UserName, Email, AvatarUrl; placeholder Actions (profile, sign out). The app supplies the actions; no logic in the block |
Replaces Spark's `Menu`, `MenuItems`, `UserInfo` and `ApplicationTitle` (application title and logo stay inputs of `AppBar`).

## 7. Proposed slices (1 to 2 days each, each ends with review, publish, QA)
| Slice | Content | Why this order |
|---|---|---|
| S1 | `MenuItem`, `Menu` (with the permission filter), `UserMenu`; showcase with three fake users of different levels | Needed by every layout; proves ADR 05 without `Access_LIB` (the showcase passes a fixed list of keys) |
| S2 | `Page`, `PageSection`, `Columns` | The template of every screen |
| S3 | `DialogStructure`, `SidePanelStructure` | Replaces Spark's popup blocks |
| S4 | `LayoutPublic`, `Footer`, `LayoutCentered`, `NoPermission`, `LoadingBlock` | Public apps and the access-denied page |
| S5 | Showcase screens for all of the above (every layout, light and dark, 1440 / 744 / 390), reuse-test update | Visual reference and QA |

## 8. Decisions needed
1. **Layout set:** is `LayoutApp`, `LayoutPublic`, `LayoutCentered`, `LayoutBlank` the right set, or do you want fewer in the first round? (My view: all four; `LayoutPublic` and `LayoutCentered` are small once `Menu` and `Page` exist.)
2. **One `Page` block or two** (Spark has header and content separate)? (My view: one, with the placeholder vocabulary above; fewer blocks to learn.)
3. **Feature ID:** new FLR-002 in the same project, with its own spec and QA? (My view: yes; FLR-001 is closed.)
4. **Brand layouts** (Blue, Grey, Value of AI): out of Flare, applications use `ExtendedClass`. Agreed?
5. **Aha! card:** keep internal ID for now, as in FLR-001?
6. Anything missing from the Spark or Web inventory you want in Flare (for example a wizard or stepper layout, a dashboard grid)?

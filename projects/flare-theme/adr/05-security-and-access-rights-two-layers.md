# ADR 05 — Security and access rights as two independent modules, policy by thresholds

Status: Accepted — pending team review (2026-12-22)
Feature: none yet (design draft: `docs/security-and-access-rights-draft.md`)
Decided by: Paulo Resende (developer), in conversation, 2026-12-22

## Context
Flare is reused by every application of the environment, so the theme cannot know roles, groups or business menus (the Genesys Spark theme does, which is a finding in the KB). Users must see only the menu entries meant for their access level, in any application, while the menu stays an element of the theme. Hiding a menu entry is not security: the server must also refuse the call.

## Decision
1. **Two independent modules, two layers**, both business-agnostic and without the `CVP_` prefix (working names `Security_LIB` and `Access_LIB`, to confirm):
   - `Security_LIB`: identity and enforcement (current user context: type and level; role checks; guards on public actions).
   - `Access_LIB`: policy (which permission key is granted to the current user). Uses `Security_LIB`.
2. **Policy by thresholds** (option A): a permission key maps to a minimum user level and an allowed set of user types, held in statics or a small table in `Access_LIB`. The permission key is the public contract from day one, so a later move to a grants table (option B) does not change the theme or the apps.
3. **The theme references neither module.** The Flare `Menu` block receives the entries (with a `PermissionKey`) and the list of granted keys as inputs and only shows the entries whose key is granted. The application supplies both.
4. Enforcement uses the same keys: a role on every screen and a permission check inside every public action that changes data.
5. **Menu list owner:** one shared navigation module for the CVP back-office (Core, working name `Backoffice_Navigation_CS`); independent apps keep their own list.
6. **Levels and types:** the current 4 levels and 5 types are enough; finer control uses extra permission keys, not new roles.
7. **User type source:** identity-provider groups, names in site properties; provisioned by the VCoE team (the developer or Gio).
8. **Partners and customers** are covered from the start through permission keys by type.
9. **Access denied:** no menu entry; direct URL or action refused on the server and a Flare "No permission" page (`LayoutBlank`) that does not reveal whether the resource exists.
10. **Names:** `Security_LIB` and `Access_LIB`, no prefix.

## Consequences
- Flare stays reusable and business-agnostic; each application owns its menu list and its permission keys.
- `CVP_AccessRights_LIB` becomes the seed of the new modules (or is wrapped by them); its open findings (roles by literal name, any `UserId` accepted, no cache, `ActivateUser` BLOCKER) are fixed there, in a separate feature.
- Granted keys are fetched once per session, not once per screen.
- Open: none from the draft (all questions closed 2026-12-22).
- New work: a Flare slice (structure `MenuItem`, block `Menu`, showcase with users of different levels) and a separate feature for the two modules, each with its own spec, review and security tests.

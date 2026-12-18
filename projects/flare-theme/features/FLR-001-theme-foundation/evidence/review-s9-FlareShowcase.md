# Review: FlareShowcase

Before: FlareShowcase.oml. After: FlareShowcase.s9.staged.oml.

**1 added, 0 removed, 0 recreated, 0 renamed, 10 changed.** 0 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

No production-rule risks found.

## Changes

### Screens and UI

- **screen Actions**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-comp-page" -> "flare-comp-page flare-showcase-with-menu"
- **screen Colours**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-showcase" -> "flare-showcase flare-showcase-with-menu"
- **screen Feedback**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-comp-page" -> "flare-comp-page flare-showcase-with-menu"
- **screen Forms**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-comp-page" -> "flare-comp-page flare-showcase-with-menu"
- **screen Foundations**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-showcase" -> "flare-showcase flare-showcase-with-menu"
- **screen Icons**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-icons-page" -> "flare-icons-page flare-showcase-with-menu"
- **screen Index**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-comp-page" -> "flare-comp-page flare-showcase-with-menu"
- **screen Navigation**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-comp-page" -> "flare-comp-page flare-showcase-with-menu"
- **screen Shell**: changed
  - 1 widget added: link LinkIndex
- **screen Typography**: changed
  - 1 widget added: block instance Menu
  - widget container Page: style "flare-showcase" -> "flare-showcase flare-showcase-with-menu"
- **block ShowcaseMenu**: added
  - 10 screen actions: GoIndex, GoColours, GoActions, GoFeedback, GoIcons, GoTypography, GoForms, GoNavigation, GoShell, GoFoundations
  - 1 input: Active (Text, mandatory)
  - 11 steps in its flows
  - 13 widgets
  - style sheet: 550 characters

## New check findings

No new findings.

Made by oml review 2.6.0.

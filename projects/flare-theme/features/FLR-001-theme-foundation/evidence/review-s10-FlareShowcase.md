# Review: FlareShowcase

Before: FlareShowcase.oml. After: FlareShowcase.s10.staged.oml.

**1 added, 1 removed, 10 recreated, 0 renamed, 0 changed.** 21 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

| Rule | Element | What |
|---|---|---|
| 3 (deletes need a yes) | Actions | screen 'Actions' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Colours | screen 'Colours' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Feedback | screen 'Feedback' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Forms | screen 'Forms' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Foundations | screen 'Foundations' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Icons | screen 'Icons' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Index | screen 'Index' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Navigation | screen 'Navigation' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | Shell | screen 'Shell' was deleted and created again with the same name, which makes a new element. |
| 3 (deletes need a yes) | ShowcaseMenu | block 'ShowcaseMenu' was deleted. |
| 3 (deletes need a yes) | Typography | screen 'Typography' was deleted and created again with the same name, which makes a new element. |
| 7 (security stays) | MainFlow/Actions | screen 'Actions' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Colours | screen 'Colours' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Feedback | screen 'Feedback' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Forms | screen 'Forms' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Foundations | screen 'Foundations' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Icons | screen 'Icons' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Index | screen 'Index' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Navigation | screen 'Navigation' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Shell | screen 'Shell' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Typography | screen 'Typography' allows Anonymous now: anyone can open it without logging in. |

## Changes

### Screens and UI

- **block ShowcaseMenu**: removed
  - 10 screen actions: GoIndex, GoColours, GoActions, GoFeedback, GoIcons, GoTypography, GoForms, GoNavigation, GoShell, GoFoundations
  - 1 input: Active (Text, mandatory)
  - 11 steps in its flows
  - 13 widgets
  - style sheet: 550 characters
- **screen Actions**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 5 local variables: Error (Text), Long (Text), Filled (Text), Empty (Text), Off (Text)
  - 1 screen action: Noop
  - 1 step in its flows
  - 121 widgets
- **screen Colours**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 aggregate: GetTokens
  - 1 step in its flows
  - 32 widgets
  - style sheet: 20296 characters
- **screen Feedback**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 screen action: Noop
  - 1 step in its flows
  - 103 widgets
  - style sheet: 719 characters
- **screen Forms**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 5 local variables: FileData (Binary Data), Off (Boolean), FileName (Text), On (Boolean), Name (Text)
  - 1 screen action: Noop
  - 1 step in its flows
  - 103 widgets
  - style sheet: 50 characters
- **screen Foundations**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 aggregate: GetScales
  - 1 step in its flows
  - 31 widgets
  - style sheet: 6564 characters
- **screen Icons**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 aggregate: GetIcons
  - 1 step in its flows
  - 37 widgets
- **screen Index**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 step in its flows
  - 14 widgets
- **screen Navigation**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 step in its flows
  - 202 widgets
  - style sheet: 333 characters
- **screen Shell**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 step in its flows
  - 46 widgets
  - style sheet: 431 characters
- **screen Typography**: recreated
  - deleted and created again with the same name: a new element, so references to the old one break
  - 1 aggregate: GetStyles
  - 1 step in its flows
  - 31 widgets
- **block LayoutShowcase**: added
  - 15 screen actions: UseLight, GoColours, GoIndex, GoIcons, InitMenu, GoFeedback, ToggleMenu, GoNavigation, UseDark, GoFoundations, GoActions, ToggleWide, GoForms, GoShell, GoTypography
  - 1 input: Active (Text, mandatory)
  - 2 local variables: MenuWide (Boolean), MenuOpen (Boolean)
  - 17 steps in its flows
  - 24 widgets
  - style sheet: 3747 characters

## New check findings

No new findings.

Made by oml review 2.6.0.

# Review: FlareShowcase

Before: FlareShowcase.oml. After: FlareShowcase.s13.staged.oml.

**0 added, 0 removed, 0 recreated, 0 renamed, 1 changed.** 0 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

No production-rule risks found.

## Changes

### Screens and UI

- **screen Navigation**: changed
  - style sheet changed (902 -> 945 characters, +43)
  - 2 widgets added: advanced html AccA, advanced html AccB
  - 2 widgets removed: advanced html AccA, advanced html AccB
  - Changed lines of screen Navigation: style sheet:

    ```diff
      .phone .flare-sc-section .table td, .phone .flare-sc-section .table th { display: table-cell; }
      .flare-sc-section .card .card-title { padding: 0 0 var(--gse-semantic-container-xs-padding); }
    - .flare-sc-section a.section-expandable-title { color: inherit; text-decoration: none; }
    + .flare-sc-section button.section-expandable-title { background-color: transparent; border: 0; color: inherit; text-align: start; }
      .flare-sc-section .section-expandable-title .section-expandable-icon { margin-left: auto; }
    ```


## New check findings

No new findings.

Made by oml review 2.6.0.

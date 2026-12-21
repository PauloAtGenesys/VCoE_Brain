# Review: FlareShowcase

Before: FlareShowcase.oml. After: FlareShowcase.s12.staged.oml.

**0 added, 0 removed, 0 recreated, 0 renamed, 2 changed.** 0 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

No production-rule risks found.

## Changes

### Screens and UI

- **screen Forms**: changed
  - screen action SelectSegOne added
  - screen action SelectSegTwo added
  - local variable SegTwoSel (Integer) added
  - local variable SegOneSel (Integer) added
  - 6 widgets added: button SegOne0, button SegOne1, button SegOne2, button SegTwo0, button SegTwo1, button SegTwo2
  - 6 widgets removed: advanced html SegOne0, advanced html SegOne1, advanced html SegOne2, advanced html SegTwo0, advanced html SegTwo1, advanced html SegTwo2
- **screen Navigation**: changed
  - style sheet changed (722 -> 902 characters, +180)
  - local variable OpenA (Boolean) added
  - screen action GoPage added
  - screen action NextPage added
  - screen action PrevPage added
  - screen action SelectTabR added
  - screen action Noop added
  - screen action SelectTabH added
  - screen action ToggleAccB added
  - local variable TabH (Integer) added
  - local variable SubSel (Integer) added
  - local variable OpenB (Boolean) added
  - screen action SelectSub added
  - local variable TabV (Integer) added
  - local variable CurrentPage (Integer) added
  - local variable TabR (Integer) added
  - screen action SelectTabV added
  - screen action ToggleAccA added
  - 21 widgets added: advanced html TabsHHead, advanced html TabsHContent, advanced html TabsVHead, advanced html TabsVContent, advanced html TabsRHead, advanced html TabsRContent, link BcL1, advanced html BcSep1, link BcL2, advanced html BcSep2, link SubA1, link SubA2, link SubA3, expression PagCountText, button PagPrev, button Pag1, button Pag2, button Pag3, button PagNext, advanced html AccA, advanced html AccB
  - 21 widgets removed: advanced html TabsHHead, advanced html TabsHContent, advanced html TabsVHead, advanced html TabsVContent, advanced html TabsRHead, advanced html TabsRContent, advanced html BcL1, advanced html BcSep1, advanced html BcL2, advanced html BcSep2, advanced html SubA1, advanced html SubA2, advanced html SubA3, text '1-10 of 42', advanced html PagPrev, advanced html Pag1, advanced html Pag2, advanced html Pag3, advanced html PagNext, advanced html AccA, advanced html AccB
  - Changed lines of screen Navigation: style sheet:

    ```diff
      .phone .flare-sc-section .table td, .phone .flare-sc-section .table th { display: table-cell; }
      .flare-sc-section .card .card-title { padding: 0 0 var(--gse-semantic-container-xs-padding); }
    + .flare-sc-section a.section-expandable-title { color: inherit; text-decoration: none; }
    + .flare-sc-section .section-expandable-title .section-expandable-icon { margin-left: auto; }
    ```


## New check findings

No new findings.

Made by oml review 2.6.0.

# Review: FlareShowcase

Before: pub\_SHOW.oml. After: FlareShowcase.s2.staged.oml.

**4 added, 0 removed, 0 recreated, 0 renamed, 0 changed.** 2 risks, 0 to look at. 2 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

| Rule | Element | What |
|---|---|---|
| 7 (security stays) | MainFlow/Foundations | screen 'Foundations' allows Anonymous now: anyone can open it without logging in. |
| 7 (security stays) | MainFlow/Typography | screen 'Typography' allows Anonymous now: anyone can open it without logging in. |

## Changes

### Data model

- **static entity ScaleToken**: added
  - 9 attributes: Id (Integer, mandatory), Label (Text, mandatory), Order (Integer, mandatory), Is\_Active (Boolean, mandatory), Group (Text), Token (Text), Value (Text), VisualClass (Text), Documented (Text)
  - 111 records: K001, K002, K003, K004, K005, K006, K007, K008, K009, K010, K011, K012, K013, K014, K015, K016, K017, K018, K019, K020, K021, K022, K023, K024, K025, K026, K027, K028, K029, K030, K031, K032, K033, K034, K035, K036, K037, K038, K039, K040, K041, K042, K043, K044, K045, K046, K047, K048, K049, K050, K051, K052, K053, K054, K055, K056, K057, K058, K059, K060, K061, K062, K063, K064, K065, K066, K067, K068, K069, K070, K071, K072, K073, K074, K075, K076, K077, K078, K079, K080, K081, K082, K083, K084, K085, K086, K087, K088, K089, K090, K091, K092, K093, K094, K095, K096, K097, K098, K099, K100, K101, K102, K103, K104, K105, K106, K107, K108, K109, K110, K111
- **static entity TextStyle**: added
  - 10 attributes: Id (Integer, mandatory), Label (Text, mandatory), Order (Integer, mandatory), Is\_Active (Boolean, mandatory), Style (Text), Family (Text), Weight (Text), Size (Text), LineHeight (Text), ClassName (Text)
  - 27 records: S001, S002, S003, S004, S005, S006, S007, S008, S009, S010, S011, S012, S013, S014, S015, S016, S017, S018, S019, S020, S021, S022, S023, S024, S025, S026, S027

### Screens and UI

- **screen Foundations**: added
  - 1 aggregate: GetScales
  - 1 step in its flows
  - 32 widgets
  - style sheet: 7381 characters
- **screen Typography**: added
  - 1 aggregate: GetStyles
  - 1 step in its flows
  - 32 widgets
  - style sheet: 816 characters

## New check findings

| Severity | Rule | Element | Finding |
|---|---|---|---|
| high | anonymous-screen-server | MainFlow/Foundations | Anonymous screen calls the server |
| high | anonymous-screen-server | MainFlow/Typography | Anonymous screen calls the server |

Made by oml review 2.6.0.

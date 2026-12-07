# Common Shared Services

Source: Dev (gcsi-dev) local folder `Common Shared Services`, 2026-12-07, os-architect (Wave 3). 2 modules, **both OutSystems-protected: `oml` cannot load them** (platform modules, no analysis possible). Short file.

**Function (landscape row):** Platform infrastructure libraries (`Infrastructure_Lib`, `SharedServices_Lib`) installed with the OutSystems environment; not CVP code.

| Module | Type | File header (read without loading) | Referenced by (analysed set) |
|---|---|---|---|
| Infrastructure_Lib | Service | version 11.11.7.45559, last modified 2021-07-06 | no module of the dev folder references it |
| SharedServices_Lib | Service | version 11.14.16.60354, last modified 2022-06-07 | no module of the dev folder references it |

## Notes
- Both load errors read "Load is not allowed for this module: Service Studio's model does not open this module outside Service Studio (OutSystems protects some of its own modules)". Names and headers only.
- They are older than the platform patch level of the CVP modules (11.55.x): probably from the original environment installation / Forge services *(inferred)*. Do not edit or republish.
- No CVP, Fair Use or tool module references them through `oml inspect --only references`; any use would be indirect through other platform components.

## Deviations from os-standards
None assessable (protected). INFO: confirm in Service Center that they are the platform's own and not a team fork.

## Open questions
1. Who installed them and which component depends on them (Service Center "Consumers" view)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Naming | `_Lib` mixed case on platform libraries | Infrastructure_Lib, SharedServices_Lib | 2/2 | none new (platform, not team code) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Infrastructure_Lib / SharedServices_Lib | OutSystems platform service libraries (protected) | module headers |

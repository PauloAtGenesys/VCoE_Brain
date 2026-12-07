# Microsoft Powerpoint In Reactive

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`PPT`, Reactive), last modified 2026-08-12. Data model: [../01-data-model/PPT.md](../01-data-model/PPT.md). Sample / sandbox app (short file, no deep analysis).

**Function (landscape row):** Proof-of-concept that generates a PowerPoint file in the browser from a Reactive app, using the `PowerPointGenerator` component and dummy rows; not a production tool.

## 1. Purpose
Demonstrates how a Reactive screen can call JavaScript (`JSToGeneratePPT3`) with `PowerPointGenerator` structures (`ImageStructure`, `TextOptions`, `TextStructure`) to build a PPTX. Origin of the Reactive pattern behind [CVP Service PowerPoint](cvp-service-powerpoint.md) *(inferred)*.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| PPT | Reactive web (CrossDevice) | End-User (sample) | entity `DummyData` (Id, DummyHeader 50, DummyData 2500), 12 server actions (9 are copies of the `PPTX_*` actions of `PowerPointGenerator`), 3 screens, 7 blocks (layout/menu), `DoLogin/DoLogout` |

## 3. Roles and authorisation
All three screens (`DummyData`, `DummyDatumDetail`, `Powerpointgentrator`) allow **Anonymous** and Registered. No role checks.

## 4. How it works
- `DummyData`: paged, sortable, searchable list of the dummy rows (`GetDummyData`).
- `DummyDatumDetail(DummyDatumId)`: edit one row (`DummyDataCreateOrUpdate`).
- `Powerpointgentrator(Dummyid)`: button runs the JavaScript node with the row's header and the data split into two parts (`Substr 0-500`, `500-1000`) and produces a slide file in the browser.
- Producers: `PowerPointGenerator` (structures), `OSAcc_Customer_CS` (Customer, CustomerThumbnail: OutSystems accelerator sample, probably unused), `HTTPRequestHandler.RunJavaScript`, OutSystems UI, `Users`. External systems: none. Site properties: platform only. Consumed by: none.

## 5. Deviations from os-standards
| Severity | Finding | Fix |
|---|---|---|
| MINOR | Sample app with Anonymous access and writeable demo data; reference to the accelerator module `OSAcc_Customer_CS` that does not belong to CVP. | Unpublish from PROD if it is there, or remove Anonymous. |
| MINOR | Copies the `PPTX_*` server actions instead of consuming them from `PowerPointGenerator` (12 actions vs 9 in the component): duplicated code. | Delete the copies. |
| INFO | Name "Microsoft Powerpoint In Reactive" vs module `PPT`; typos `Powerpointgentrator`, `DummyDatum`. | Naming. |

## 6. Open questions
1. Is it published in PROD (landscape rule says only PROD apps are listed)? If yes, retire.

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Sample apps | Keep OutSystems scaffold names (`DummyData`, `DummyDatumDetail`) | PPT | 1/1 | none new |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| PPTX | PowerPoint Open XML format built by `PowerPointGenerator` | PPT module |

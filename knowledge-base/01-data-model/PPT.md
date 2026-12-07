# PPT — data model

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: Microsoft Powerpoint In Reactive ([../02-apps/microsoft-powerpoint-in-reactive.md](../02-apps/microsoft-powerpoint-in-reactive.md)). Sample module (last modified 2026-08-12).

### DummyData (private)
Id (Long Integer, auto), DummyHeader (Text 50), DummyData (Text **2500**). No audit, no FKs. Demo rows used to fill the generated slides; no business meaning.

# CVP Core Timer Controller

Source: local `.oml` snapshot of Dev (folder `CVP Core Timer Controller`), read only with `oml`, 2026-12-07, os-architect (Wave 2b, full depth). Builds on the Service Studio recon `projects/cvp-core-automation/docs/00-recon.md` (Part 2: scheduler, risks), which is **not repeated**; this file adds what the `.oml` shows (exact entities, cron, actions, callers). 3 modules, all **Service** type. Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_TimerController_CS.md](../01-data-model/CVP_TimerController_CS.md).

**Function (landscape row):** Data-driven scheduler: one platform timer (`MasterTimer`, every 15 minutes) reads configurable timers and commands from the database and calls each command's URL over HTTP (mostly the Automation REST triggers); also the on/off switch and parameter store for those triggers.

## 1. Purpose
Replaces one platform Timer per job with **rows in a table** that business admins edit in the Backoffice (`CVP_Backoffice_TimerController_CW`, see [cvp-app-backoffice.md](cvp-app-backoffice.md)). The only real OutSystems timer is `MasterTimer`; each configured "command" is a URL that is called with HTTP GET. The called endpoints (CVP Core Automation REST) then check `Command_IsActive(CommandTag)` before doing work.

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_TimerController_CS | Core | 4 server entities (Timer, TimerActivity, TimerCommand, TimerCommandParameter), statics TimerFrequency, TimerCommandParameterType, 12 wrappers | Configuration and activity log |
| CVP_TimerController_BL | Core | `Command_IsActive`, `Timer_Reset`, `LogTimerActivityEntry` (all Public) | Gate, reschedule, log |
| CVP_TimerController_SVC | Core | Timer `MasterTimer` (cron `0,15,30,45 * * * *`, priority Top, timeout 20 min) -> `MasterTimerHandler`; `RunAvailableTimers`, `RunCommandsForTimer` | The scheduler. Name `_SVC` = service entry layer (as in Automation) |

## 3. Business concepts
| Concept | Meaning (as modelled) |
|---|---|
| Timer | A named schedule: `Tag`, `SyncTimerFrequencyId` (every 15, 30, 45, 60, 90 or 120 minutes), `RanLast`, `RunNext`, `Is_Active` |
| TimerCommand | A step of a timer: `Tag` (Text 16, the **command tag** checked by the endpoints), `Trigger` (URL, Text 512, may contain `{CommandTag}`), `Order`, `Is_Active`; belongs to a Timer |
| TimerCommandParameter | Typed setting of a command (`Content_Text` / `Content_Number` / `Content_Boolean`); Automation reads names such as `BATCH_SIZE`, `PRIORITIZE` |
| TimerActivity | Log of a run: Tag (`MASTER_TIMER`...), Description (text appended), WasSuccess, Timer, user |

## 4. How it works (from the logic read)
1. `MasterTimer` fires at minute 0, 15, 30, 45 of every hour (96 runs a day), runs `MasterTimerHandler`: writes a TimerActivity row `MASTER_TIMER` ("Started"), calls `RunAvailableTimers`, writes the result text and "Done".
2. `RunAvailableTimers`: aggregate of active timers with `RunNext <= now + 1 minute` (**no Max Records**). For each: `Timer_Reset` (sets `RanLast = RunNext`, `RunNext = RunNext + NextInMinutes`, saves) **before** the commands run, then `RunCommandsForTimer`.
3. `RunCommandsForTimer`: active commands of the timer, ordered by `Order`; for each calls `ardoHTTP.HTTPGet(URL = Replace(Trim(Trigger), "{CommandTag}", Tag))` and appends the URL to the message. The HTTP response and status are **not read**, so a failing endpoint is not noticed unless the extension raises.
4. `Command_IsActive(CommandTag) -> isActive` = exists an active `TimerCommand` with that tag. Called 10 times by `CVP_Automation_SVC` (every trigger step).
5. `LogTimerActivityEntry` is a pass-through to `TimerActivity_CreateOrUpdate`.

Behaviour already analysed in the recon (not repeated): sequential synchronous chain, one failure rolls back the timer reset, `RunNext` advances from the old value (burst after an outage), master `WasSuccess` never set to True, 20-minute timeout.

## 5. Integration and authentication
- **Outbound:** HTTP GET through the Forge extension `ardoHTTP` to URLs stored in data (`TimerCommand.Trigger`). No credentials, headers or timeout are set by this module. This works only because the target endpoints in CVP Core Automation have **Authentication = None** (recon): adding authentication to those REST APIs (recommended) means the scheduler must send credentials (an API key header stored as a secret site property, not in `Trigger`).
- **Inbound:** none (no REST exposed). The Backoffice writes through the `_CS` wrappers.
- The URLs are data rows, so they are environment-specific rows that must be re-entered per environment *(unverified: rows were not read)*.

## 6. Roles and authorisation
No roles, no checks (system roles only). All wrappers and BL actions are Public: any consumer can create a timer or a command whose `Trigger` is an arbitrary URL, which `MasterTimer` will then call from the server (server-side request forgery vector, GET only). `Command_IsActive` is the only gate on the called endpoints. **BLOCKER-level against os-standards section 6** for the missing server-side authorisation of the wrappers.

## 7. Dependencies (producer / consumer)
| Module | Consumes | Consumed by (Dev map) |
|---|---|---|
| CVP_TimerController_CS | (System) | BL, SVC, Backoffice (`CVP_Backoffice`, `CVP_Backoffice_TimerController_CW`), `CVP_Automation_SVC` (reads commands and parameters) |
| CVP_TimerController_BL | CVP_TimerController_CS | `CVP_Automation_SVC` (`Command_IsActive`, 10 calls), CVP_TimerController_SVC |
| CVP_TimerController_SVC | CS, BL, `ardoHTTP` | Nothing (platform timer entry) |

Coupling to Automation is **by URL data**, not by module reference, so there is no code dependency from the Timer Controller on Automation and no cycle; the dependency is the other way (Automation SVC -> TimerController_BL/CS). The logical dependency from the scheduler to the Automation REST contract is invisible to Service Studio (a renamed REST method breaks the schedule silently).

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No server-side authorisation on timer/command wrappers; `Trigger` is a free URL called by the server | Anyone can schedule arbitrary GET calls (SSRF) | Admin role check in the wrappers; allow-list of URL prefix (site property) |
| MAJOR | `RunAvailableTimers` loads all due timers without Max Records and calls HTTP synchronously inside one transaction | Failure or slow endpoint blocks the chain, rolls back `RunNext` | Per-timer try/catch and commit; asynchronous trigger (one platform timer wake or Light BPT per command) |
| MAJOR | `Timer_Reset` before the run and from the old `RunNext` | Missed runs replay as a burst; failed runs not retried deliberately | `RunNext = now + frequency` after success; store last result |
| MAJOR | Response of `HTTPGet` ignored; no timeout, no credentials | Silent failures; Automation endpoints must stay unauthenticated | Check status, set timeout, add API-key header from a secret site property |
| MAJOR | `Command_IsActive` matches `TimerCommand.Tag` with no unique index | Ambiguous gate if two commands share a tag | Unique index on Tag |
| MINOR | Audit columns optional (TC-ENT-02 says mandatory); `Timer.Tag` optional | Weak data quality | Make mandatory |
| MINOR | Activity log written in the caller's transaction; no purge of `TimerActivity` (96 master rows a day) | Growth, loss on rollback | Retention timer, separate transaction |
| MINOR | No descriptions; `_Delete`/`_ToggleActive` of 3 entities have no caller | Dead surface | Document or remove |

## 9. Open questions
1. Which Timer and TimerCommand rows exist per environment, and which URLs (Dev vs Prod host)?
2. Is `MasterTimer` active in Dev (risk of Dev calling Prod URLs if rows are copied)?
3. Who else registers commands besides the Automation pipelines?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Actions | Wrappers `<Entity>_CreateOrUpdate/_Delete/_ToggleActive`, folders `<Entity>APIs`, `<Entity>NotFound` | Timer_*, TimerCommand_* | 4/4 entities | Matches TC-ACT-01, TC-OTHER-01/02 |
| BL | BL actions grouped in the same `<Entity>APIs` folder names as the CS (`TimerAPIs`, `TimerCommandAPIs`, `TimerActivityAPIs`) | TimerController_BL | 3/3 | New |
| Logging | `LogTimerActivityEntry`, Tag Text(16) (`MASTER_TIMER`) | TimerController_BL | 1/1 | Matches TC-OTHER-04 |
| Timers | Platform timer named `MasterTimer` runs `MasterTimerHandler`; helper actions without handler suffix | TimerController_SVC | 1/1 | New |
| Scheduling | Frequencies as static `TimerFrequency` with `NextInMinutes` | TimerController_CS | 6 records | New |
| Config as data | Command URLs and typed parameters stored in tables edited from the Backoffice | TimerCommand.Trigger, TimerCommandParameter | 2/2 tables | Matches TC-ACT-05 |
| Audit | Audit attributes optional here | Timer, TimerActivity, TimerCommand | 4/4 | Contradicts TC-ENT-02 (mandatory), see Inconsistencies |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Master Timer | The single platform timer that schedules all CVP jobs every 15 minutes | TimerController_SVC |
| Command tag | Text key of a TimerCommand that the called endpoint checks with `Command_IsActive` | TimerController_BL |
| Trigger | URL of a TimerCommand (not an event) | TimerCommand.Trigger |
| RunNext / RanLast | Next scheduled and last scheduled time of a Timer | Timer entity |

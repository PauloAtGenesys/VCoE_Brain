# Way of working: spec-driven delivery

How the team turns an Aha! card into working, tested, reviewed OutSystems code. The rules that
Claude enforces are in [../CLAUDE.md](../CLAUDE.md); this document explains the flow for people.

## Principles
1. **No code without an approved spec.** The spec is the source of truth; when reality differs,
   the spec changes first (new version, new approval).
2. **Small vertical slices.** Each slice delivers something testable end to end (data, logic, UI)
   and fits in 1–2 days.
3. **Agents fill the missing roles.** There is no dedicated tester or reviewer: `os-qa-tester`
   is the tester and `os-reviewer` is the code reviewer. Humans decide; agents propose, check and record.
4. **Everything is traceable.** Card requirement (`R1`) → acceptance criterion → test → evidence →
   `aha-card.md`.

## People and agents

| Who | Role in the flow |
|---|---|
| **Analyst** (human) | Writes the Aha! card after meeting POs and business; refines, estimates and prepares sprints with `/os-card`, `/os-refine`, `/os-sprint` in Claude Code (`/vcoe-setup business`). The claude.ai *Aha! Card Coach* project is the older alternative. |
| **Product Owner** (human) | Answers open questions; approves the spec together with the developer; acts as stakeholder when there is none. |
| **Developer** (human, any of the 3) | Owns the feature end to end; approves the design; takes architecture decisions; merges and publishes in Dev; deploys (usually Paulo). |
| **Paulo** (human) | Owner of rules, agents, skills, team conventions and shared docs (approves their pull requests); usually deploys. |
| `os-analyst` | Card readiness report, questions, rewritten card, spec, vertical slices. |
| `os-architect` | Technical design, touch list, tasks, ADRs. Advisor: the developer decides. |
| `os-ux-designer` | UX spec for features with UI. |
| `os-developer` | Implements in Service Studio, within the approved scope. |
| `os-qa-tester` | Test plan, test execution in Dev, regression, manual test script. |
| `os-reviewer` | Mandatory review before publish, with a verdict. |

## The flow

```mermaid
flowchart TD
  A[Aha! card - analyst] --> B{/os-card: DoR met?}
  B -- no --> C[Readiness report + questions + rewritten card] --> A
  B -- yes --> D[01-spec.md + slices - os-analyst]
  D --> E{Spec approved? developer + PO}
  E -- no --> D
  E -- yes --> F[02-design.md + touch list + ADRs - os-architect]
  F --> G{Design approved? developer}
  G -- no --> F
  G -- yes --> H[03-ux.md if UI / 04-tasks.md / 05-test-plan.md]
  H --> I[Baseline evidence before publish]
  I --> J[Implement one task/slice - os-developer, scope approved]
  J --> K[os-reviewer - mandatory]
  K -- changes requested --> J
  K -- approved --> L[Developer reviews merge, publishes in Dev]
  L --> M[os-qa-tester executes tests + regression]
  M -- defects --> J
  M -- pass --> N{More slices?}
  N -- yes --> J
  N -- no --> O[DoD check + aha-card.md: ready for deploy]
  O --> P[Pull request of the feature folder]
  P --> Q[Deploy via LifeTime - a developer]
```

### Steps and gates

| # | Step | Who | Output | Gate |
|---|---|---|---|---|
| 0 | Card readiness | `os-analyst` (`/os-card`) | readiness report, questions, rewritten card | Card `Ready for dev` |
| 1 | Spec | `os-analyst` | `01-spec.md` (stories, Gherkin AC, BRs, slices) | **Developer + PO approve** |
| 2 | Design | `os-architect` | `02-design.md` (incl. touch list), ADRs in `adr/` | **Developer approves** |
| 3 | UX (if UI) | `os-ux-designer` | `03-ux.md` | Developer approves |
| 4 | Tasks | `os-architect` | `04-tasks.md` (technical tasks per slice) | — |
| 5 | Test plan | `os-qa-tester` | `05-test-plan.md` | — (informational) |
| 6 | Overlap check | Claude | warning in `00-feature.md` | Developer coordinates if needed |
| 7 | Baseline | `os-qa-tester` / `os-visual-check` | `visual/before-*`, `evidence/` | Must happen **before** publish |
| 8 | Implement (per slice) | `os-developer` | `06-implementation.md` | **Explicit OK to modify** |
| 9 | Review | `os-reviewer` (Opus) | `07-review.md` | **APPROVED** before publish |
| 10 | Install + merge + publish (Dev) | Claude (`oml install` after the review is APPROVED; Claude opens the `.oml` with the OS default handler, see platform-notes.md) | — | Developer reviews the Compare-and-Merge in Service Studio, merges and publishes |
| 11 | Test execution | `os-qa-tester` | results in `05-test-plan.md`, `visual/report.*` | All AC pass |
| 12 | Done | Claude | DoD checklist, `aha-card.md` | DoD met |
| 13 | Pull request | Developer | feature folder merged to `main` | Developer merges (no owner approval needed) |
| 14 | Deploy | A developer (usually Paulo) | — | Outside Claude |

**Lite path:** for a small change (a bug fix, a field), the developer can choose a condensed spec
and design in a single file and skip UX. The approvals, review and tests still apply.

## Feature folder

```
projects/<project>/
  CLAUDE.md                      project rules (override team rules, except safety)
  docs/                          context, glossary, architecture overview, modules
  regression.md                  index: module → regression scenarios
  features/<AHA-ID>-<slug>/
    00-feature.md                status, owner, approvals log, touch list, links
    card.md                      the Aha! card as pasted (latest version)
    01-spec.md                   approved spec (versioned)
    02-design.md                 approved design + touch list
    03-ux.md                     if UI
    04-tasks.md                  tasks per slice
    05-test-plan.md              test plan + execution results
    06-implementation.md         implementation log
    07-review.md                 review verdict(s)
    aha-card.md                  ready to paste into Aha!
    visual/  evidence/           test evidence (evidence/private/ is git-ignored)
adr/                             architecture decisions (team-wide)
```

Feature status (in `00-feature.md`): `Card review` → `Spec approved` → `Design approved` →
`In development` → `In review` → `Done (Dev)` → `Deployed`.

## Keeping the flow fast
Rules for everyone (people and agents), so a slice does not wait on avoidable steps:
- **Test execution** follows the "Fast test execution" standard in `.claude/agents/os-qa-tester.md`:
  one login per run, cases in batches, results written as they happen, `core` cases per slice
  and `extra` cases only in the full regression, parallel runs only with independent data.
- **One review per publish.** The sequence is fixed: install the staged file, the developer saves
  and merges it in Service Studio, `os-reviewer` reviews the merged copy (`oml pull` of the open
  module), then the developer publishes with no other edit. Publishing before the review, or
  editing after it, means a new review.
- **Smoke before full run.** After a publish, `os-qa-tester` runs 2 to 3 central cases first and
  stops at the first failure. The full run starts only after the smoke passes.
- **Platform assumptions are tested in runtime.** A design that depends on how the platform or a
  built-in node behaves tests the exact construct in the spike or in the first slice, and carries
  the assumption as a risk until it passes in Dev.
- **Light review for one-element fixes.** A staged fix of one element, already approved before,
  is reviewed on the diff only (`os-reviewer`, "Light review"). Anything bigger gets the full review.
- **The merged copy is checked before publishing.** After install and references, Claude pulls the
  open module (`oml pull`) and `oml review staged -> pulled` must show 0 changes; only then does
  it tell the developer "can publish". The publish itself stays with the developer.
- **Agents report progress.** A long task writes its results file as it goes, so nobody waits blind.

## Parallel work
Three developers can touch the same module. Protections: the touch list in every design; the
overlap check against features `In development`; the "who published since?" check before editing;
small, frequent publishes. See [../CLAUDE.md](../CLAUDE.md).

## Environments
Dev (all work), Pre-prod (transitional, future QA; read only on request), Prod (read only on
request). Claude never deploys.

## Related documents
- Step-by-step guides: [guide-development.md](guide-development.md), [guide-business.md](guide-business.md); the ten team rules: [team-guidelines.md](team-guidelines.md).
- [aha-card-standard.md](aha-card-standard.md): the card structure the analyst fills in.
- [definition-of-ready.md](definition-of-ready.md) and [definition-of-done.md](definition-of-done.md).
- [governance.md](governance.md): who approves what in this repository.
- [templates/](templates/): files Claude uses to create each feature.

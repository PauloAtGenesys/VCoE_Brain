# Step-by-step guide: developers

Written for the three developers. Rules behind it: [../CLAUDE.md](../CLAUDE.md), [way-of-working.md](way-of-working.md), [team-guidelines.md](team-guidelines.md).

## A. Once: install (about 20 minutes)
1. Install Git, GitHub CLI and PowerShell 7 (commands in [../setup/README.md](../setup/README.md), step 1), then `gh auth login` (browser). Clone `gh repo clone PauloAtGenesys/VCoE_Brain`. If you have no access, ask Paulo.
2. Open Claude Code **in the repository folder** and type `/vcoe-setup development` (or "run VCoE development setup").
3. Answer the language question. Claude shows a dry run; say "ok" to install. It installs prerequisites, `oml` (checked), your personal file and the browser tests.
4. Do these yourself, Claude cannot: fill your own credentials in `~/.claude/tools/browser/config.env` (never share it); install Service Studio 11 if missing; keep Service Studio's own MCP **off**.
5. Check: `pwsh tools/check-setup.ps1` (macOS: `sh tools/check-setup.sh`). Every line must be `ok`. Repeat after every `git pull`.

## B. Every working day
1. Open Claude Code **in the repository folder** and type `/vcoe-start` (or "start the working day"). It updates the repository (safe `git pull`), tells you if the team rules changed, runs the setup check, checks `oml` and Service Studio, and lists the features in progress. Without Claude: `pwsh tools/start-day.ps1`.
2. When the work needs Service Studio, Claude starts it; you sign in. macOS: no permit needed (`oml-studio-start`). Windows: first, in your own terminal, `oml studio permit --until <HH:mm> --environment gcsi-dev.outsystemsenterprise.com` (24 h at most); Claude then runs `oml studio start`.
3. `/vcoe-start` lists the features in progress; check their touch lists so you know who touches which module.

## C. Delivering a feature (`/os-feature <AHA-ID or pasted card>`)
Claude coordinates the agents and stops at every gate for your answer.
| Step | What you do |
|---|---|
| 0. Card | Paste the card. If it is not `Ready for dev`, use `/os-card` and send the questions back to the analyst through Aha! comments. Do not build. |
| 1. Spec | Read `01-spec.md`. Ask for changes until it is right. **You and the PO approve.** Claude records it. |
| 2. Design | Read `02-design.md` (touch list, decisions). Decide. Every architecture decision gets an ADR. **You approve.** |
| 3-5. UX, tasks, test plan | Read and adjust. |
| 6-7. Overlap and baseline | Claude warns about other features on the same modules; coordinate with the colleague. Baseline screenshots are taken **before** any publish. |
| 8. Implement one slice | Say "OK to modify" for the listed modules only. Claude builds a staged `.oml` with `oml apply`; it never edits the module directly. |
| 9. Review | `os-reviewer` must say APPROVED. A BLOCKER can never be accepted. |
| 10. Install and publish | After the review is APPROVED, Claude runs `oml install` by itself and opens the file. **You** read the Compare-and-Merge in Service Studio, merge and 1-Click Publish. Then tell Claude "published". |
| 11. Tests | `os-qa-tester` runs the tests and the before/after screenshots and reports each acceptance criterion. Defects go back to step 8. |
| 12-13. Done and PR | Check the Definition of Done list. Ask Claude to commit; open a pull request from `feature/<AHA-ID>-<slug>`; you merge it. Paste `aha-card.md` into the card. |
| 14. Deploy | Outside Claude (usually Paulo, via LifeTime). |

Small change (a bug, a field): ask for the **lite path** (one spec+design file, no UX). Approvals, review and tests still apply.

## D. Other commands
`/os-review <module>` quality review of existing code. `/os-card` card readiness. `/os-conventions` learn or show team conventions (only Paulo confirms them).

## E. If something goes wrong
- Spec is wrong or the build must differ: stop; Claude updates the spec, raises its version, you (and the PO) approve again.
- `oml` cannot do a step: it is a **gap** in [oml-command-matrix.md](oml-command-matrix.md); tell Paulo. Service Studio's own MCP is a last resort for reads only, with your OK.
- Studio or a module is open with unsaved changes: Claude never closes it; save or discard it yourself.

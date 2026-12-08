# Team guidelines (everyone: developers, analyst, Product Owners)

The ten rules that make every Claude in the team work the same way. Details: [../CLAUDE.md](../CLAUDE.md) and [way-of-working.md](way-of-working.md).

1. **Always open Claude Code in the repository folder and start the day with `/vcoe-start`.** The folder is what loads the team rules, agents and skills; the command updates them and runs the setup check.
2. **No code without an approved spec.** If the work must differ from the spec, the spec changes first (new version, new approval). No "vibe coding".
3. **A card enters development only when it is Ready for dev** ([definition-of-ready.md](definition-of-ready.md)): all sections, Given/When/Then with a negative case, numbered rules, roles, no blocking question, slices of 1-2 days.
4. **Same card structure, always** ([aha-card-standard.md](aha-card-standard.md)). Claude cannot use Aha! directly: paste in, paste out.
5. **Every deliverable in English** (cards, specs, designs, tasks, tests, reviews, code, element names). Only the chat language is personal.
6. **Approvals are given in the conversation and written in the files**: spec = developer + PO; design = developer. If it is not in the file, it did not happen.
7. **`oml` first.** Claude reaches OutSystems only through `oml`. Service Studio's own MCP is a last resort, reads only, with the developer's OK. No navigator, no screen automation.
8. **Claude never publishes, deploys, or touches Prod/Pre-prod.** The developer merges and publishes in Dev; a developer deploys. Claude does not close or change a module you have open.
9. **Agents are the tester and the reviewer.** `os-reviewer` before any install; `os-qa-tester` after publish, with before/after screenshots. A BLOCKER stops everything. You still decide.
10. **Small and traceable.** Slices of 1-2 days, publish often, check module overlap with colleagues, keep the feature folder up to date, finish with the Definition of Done.

## Keep things clean
- Never share or commit credentials (`config.env`, `.auth/`) or real customer data. Evidence with personal data goes only in `evidence/private/`.
- Rules, agents, skills, conventions and docs change only through a pull request approved by Paulo. Project files (`projects/`) are decided by the developer with the PO and the analyst.
- Never push to `main`; use a branch and a pull request.
- A problem with the process or a missing `oml` command is not solved with a workaround: tell Paulo, it becomes a change to the rules or to `oml`.
- Do not paste Aha! tokens or passwords into Claude. Use your own accounts, never someone else's.

## Do and do not with Claude
| Do | Do not |
|---|---|
| Say the goal and the card ID | Ask it to "just build it" without a spec |
| Read each summary at the gates and answer | Say "ok" without reading |
| Ask "why?" and ask for the file path | Accept a result you cannot trace to a requirement |
| Treat `[ASSUMPTION]` and *unverified* as open questions | Treat them as facts |
| Report a wrong rule or a bad answer to Paulo | Edit `CLAUDE.md` or `.claude/` locally |

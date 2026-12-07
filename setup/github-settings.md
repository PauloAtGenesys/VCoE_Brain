# GitHub settings for this repository

Apply once, after the repository is created (repository → Settings).

1. **General:** visibility **Private**. Disable "Allow merge commits" if the team prefers squash.
2. **Rules → Rulesets → New branch ruleset** (or Branches → Branch protection) on `main`:
   - Require a pull request before merging; **required approvals: 0**.
   - **Require review from Code Owners: on.**
   - Block force pushes; restrict deletions.
   - Bypass list: repository admin (Paulo), for his own pull requests on governed paths.
3. **Collaborators / Teams:** give the developers **Write** access.
4. Check: a pull request that only changes `projects/` can be merged by its author; one that changes
   `CLAUDE.md` or `.claude/` asks for Paulo's review.

`CODEOWNERS` uses a personal GitHub login. When the repository moves to the company organisation,
replace it with the right login or an organisation team (for example `@<org>/os-team-leads`).

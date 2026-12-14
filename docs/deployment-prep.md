# Preparing a deployment plan (LifeTime)

Claude **prepares** the deployment and hands over the link; a developer executes it. Claude never presses Continue, Deploy or
Execute and never changes Pre-prod or Prod. Two read/prepare tools replace hand-written scripts (introduced 2026-12-14, after
a Backend Tools preparation that took far too long).

## 1. Pre-flight (before any tag, read only, a few seconds)
`node tools/deploy-preflight.js "<Application name>"` (needs Service Studio running with `oml studio`, see `setup/oml-setup.md`).

It reports, from `oml studio` only:
- the application's modules and Dev versions;
- **predicted "outdated dependency" warnings**: a producer published after its consumer. The listed modules must be
  republished by the developer in Service Studio, producers first;
- **other applications** whose modules are producers (LifeTime may add them to the plan);
- references to modules that are not in the Dev module list (renamed or removed producer? verify).

Decisions found here (for example a dependency on a sandbox module that must not reach Prod) are settled with the developer
**before** tagging.

## 2. Tag (after the developer says "published")
`node tools/browser/lifetime.js sync <appId>` shows, per module, whether LifeTime already has the Dev version (compares the
"Changed" time on the Tag page with the Dev upload time). `node tools/browser/lifetime.js tag <appId> [--version 1.48]` runs
that check first and **refuses to tag while LifeTime is behind Dev**: tags cannot be edited or deleted, and a stale tag costs a
full re-validation. `<appId>` is the `ApplicationId` in `Application_Details.aspx` of the application in LifeTime.

## 3. Plan
`node tools/browser/lifetime.js plan <StagingId> <tag> [--save] [--shot file.png]` selects the tag, validates, polls until
done and counts the warning triangles (exit code 4 when the plan is not spotless). If there are triangles: pre-flight again,
the developer republishes, new tag, repeat. A plan is handed over only with **Continue available and zero triangles**.
An already executed plan is detected and left alone.

## Rules
- Credentials: `SC_USERNAME` / `SC_PASSWORD` in `~/.claude/tools/browser/config.env`; never printed or committed.
- A LifeTime plan deploys whole **applications**: everything in the application goes, not only the modules that changed.
- Record in the deployment plan document of the project: tags created (and dead ones), the plan link, open items.
- At the end, close the module tabs opened for the work (CLAUDE.md, cleanup rule).

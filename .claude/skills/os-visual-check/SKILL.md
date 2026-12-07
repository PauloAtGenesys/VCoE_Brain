---
name: os-visual-check
description: Before/after visual verification of a change in a deployed web app (OutSystems Reactive/Traditional or any site) with a headless browser — authenticated login from config.env, scripted navigation (clicks by visible text), full-page and element screenshots, console-error capture, wait-for-deploy, and a side-by-side HTML/Markdown report. Use when the user asks to "test before and after", take screenshots of a screen, confirm a UI change works in the real environment, or check a page behind login.
argument-hint: <url> [what to look at] | <path to visual-scenario.json> [before|after|report]
---

# Visual check (before / after) with a headless browser

Scripts live in the team repo at `tools/browser/` (run them from the repo root, e.g. `node tools/browser/shot.js ...`).
Credentials and cached sessions are **personal** and live outside the repo, in `~/.claude/tools/browser/`
(`%USERPROFILE%\.claude\tools\browser\` on Windows): the scripts read them from the home folder on purpose.
Only Dev is used for testing; Pre-prod/Prod only read-only and only when the developer asks.

| File | Purpose |
|---|---|
| `~/.claude/tools/browser/config.env` (personal, chmod 600 / user-only ACL) | Credentials, one file per person, never in git. `SITE_<ID>_HOST/_USERNAME/_PASSWORD` per site (+ optional `_LOGIN_URL`, `_USER_SELECTOR`, `_PASS_SELECTOR`, `_SUBMIT_SELECTOR`), `DEFAULT_*` fallback. **Never print, cat or echo it.** To check it is filled, use `grep -E '^SITE_' config.env \| sed -E 's/=.+/=<set>/'` (BSD sed: never use `\+`, it doesn't match and prints the secret). |
| `~/.claude/tools/browser/.auth/<host>.json` (personal) | Cached session per host. Login happens only when the page redirects to a login form. `--relogin` forces a new one. |
| `shot.js` | One-off: `node shot.js <url> --out <dir> --name <n> [--click "Text"]... [--full] [--dump] [--shot-selector css]`. `--dump` writes `.html` and `.txt`, which you use to discover labels, ids and blocks. |
| `visual-check.js` | Scenario runner: `--phase before\|after`, `--wait-deploy`, `--report`. |
| `sqlrun.js` | `node sqlrun.js <ModuleId> <file.sql> --out <dir> --name <n>`: runs a SELECT/WITH in the **SQL Sandbox** app (`/SQL/Execute.aspx?ModuleId=…`) → `.png`, `.csv`, `.json`. The grid shows ~100 rows at most: use aggregate queries for totals. Entities resolve against the module's **published** version. |
| `download.js` | `node download.js <url> --click "Export" --out <dir> --name <n>`: screenshot, click the button, save the downloaded file (e.g. an Excel export). |
| `reactive-login.js` | `node reactive-login.js https://<host>/<App>/Login`: logs in through a Reactive app's Login screen and caches the session. Use it when a screen redirects to `_error.html` ("Registered role required") instead of a login form. Afterwards, run `shot.js` once on `/SQL/` again, because the Traditional SQL Sandbox session lives in the same host file. |
| `xlsxsummary.js` | `node xlsxsummary.js <file.xlsx> <Col> [--csv out.csv]`: row count plus the sum and non-zero count of a column; converts to CSV. |

If `tools/browser/node_modules` is missing: `cd tools/browser && npm install && npx playwright install chromium`.
Script helpers with `node` (`python3` may be unavailable). On Windows, check that `config.env` is filled with
`Select-String "^SITE_" <path> | ForEach-Object { $_.Line -replace "=.+", "=<set>" }`.

## Workflow
1. **Credentials.** If the host has no `SITE_*` block in `config.env`, add one with an empty
   username and password, open the file for the user (`code ~/.claude/tools/browser/config.env`)
   and ask them to fill it in. Never ask for the password in the chat. Wait for them to confirm.
2. **Explore** with `shot.js --dump` to learn the navigation path. Read the `.txt` for labels.
   If a label is duplicated (e.g. a hidden mega-menu), `--click` falls back to the last
   visible DOM match; use `css=<selector>` for anything ambiguous. OutSystems accordions/navigators
   usually need the section first (e.g. `Execution` → `Form Inspection`).
3. **Write the scenario** at `projects/<project>/features/<feature>/visual-scenario.json` (format in the header of
   `visual-check.js`). One shot per state worth comparing, including the happy path, the empty
   state and the error state. Use `count` (css → number, e.g. `.highcharts-container`,
   `.feedback-message-error`) and `expectText` for objective checks.
   Set `deployCheck` to the compiled artifact that changes plus a marker string only in the new
   code. For OutSystems Reactive the artifact is
   `https://<host>/<Module>/scripts/<Module>.<Flow>.<Block or Screen>.mvc.js`. For CSS it is
   `/<Module>/css/<Module>.<Flow>.<Block>.css` (block CSS edits often don't deploy, see servicestudio-mcp-oml § 8).
4. **Before:** `node visual-check.js <scenario> --phase before`, **before** anything is published.
   Read the screenshots and note the console errors. Confirm the baseline really is the old code:
   `curl` the deployCheck URL and check that the marker is absent.
5. Make the change (os-developer, approval rules apply). **Publishing:**
   - `omlPublish` needs a separate explicit "yes", and the MCP may answer `blocked`.
   - When it is blocked, ask the user to 1-Click Publish in Service Studio and immediately start
     `node visual-check.js <scenario> --wait-deploy` with `run_in_background`, so the flow resumes by itself.
6. **After:** `--phase after`, then `--report`. Open each `after-*.png` and compare it to its
   `before` (Read tool). Judge layout and placement, not only the counts.
7. **Report** to the user and to `05-test-plan.md` § Verification: the before/after table from
   `visual/report.md`, and the paths to the key screenshots and `visual/report.html`.
   Report regressions, new console errors and anything visually off (spacing, axis ranges, overflow) as defects.

## Guardrails
- Treat the timestamps as evidence. If a "before" run happens after the deploy went live, it is
  not a baseline: discard it and say so.
- Read-only: don't submit forms, delete, send or click destructive buttons in shared environments
  unless the user explicitly asked. Navigation clicks only.
- Screenshots may contain personal data (names, emails). Keep them in the feature folder (`evidence/`, `visual/`); anything with real personal data goes in `evidence/private/` (git-ignored). Don't publish
  them as artifacts or upload them anywhere without asking.

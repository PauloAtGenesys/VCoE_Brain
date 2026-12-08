<#
 "Start the working day" routine. PowerShell 7 (Windows, macOS, Linux). Changes nothing except a fast-forward `git pull`.
 Usage: pwsh tools/start-day.ps1 [-Role development|business] [-ClaudeHome <folder>] [-NoPull]
 Steps: update the repository (safe), say what changed in the team rules, run the setup check,
 (development) oml and Service Studio status, list the features in progress. Exit 1 if a check fails.
#>
param([ValidateSet('', 'development', 'business')][string]$Role = '', [string]$ClaudeHome = '', [switch]$NoPull)
$repo = Split-Path -Parent $PSScriptRoot
if (-not $ClaudeHome) { $ClaudeHome = Join-Path $HOME '.claude' }
$todo = New-Object System.Collections.Generic.List[string]
$bad = 0
function Step($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function G { & git -C $repo @args 2>&1 }

if (-not $Role) {
  $pf = Join-Path $ClaudeHome 'CLAUDE.md'
  $Role = if ((Test-Path $pf) -and ((Get-Content $pf -Raw) -match 'My role: business')) { 'business' } else { 'development' }
}
Write-Host "Starting the working day. Role: $Role. Repository: $repo"

Step '1. Repository'
$branch = (G rev-parse --abbrev-ref HEAD) | Select-Object -First 1
$dirty = @(G status --porcelain).Count -gt 0
Write-Host "branch: $branch$(if ($dirty) { '  (uncommitted changes)' })"
if ($NoPull) { Write-Host 'pull skipped (-NoPull)' }
elseif (-not (G rev-parse --abbrev-ref '@{u}' | Where-Object { $_ -notmatch 'fatal|error' })) { Write-Host 'no upstream branch: not pulling'; $todo.Add("branch '$branch' has no upstream; switch to main (git switch main) to get the team updates") }
elseif ($dirty) { Write-Host 'not pulling: you have uncommitted changes'; $todo.Add('commit or stash your changes, then run this again to get the latest team rules') }
else {
  $before = (G rev-parse HEAD) | Select-Object -First 1
  G fetch --quiet | Out-Null
  $out = G pull --ff-only --quiet
  if ($LASTEXITCODE -ne 0) { $bad++; Write-Host "pull failed: $out"; $todo.Add('git pull could not fast-forward: ask Paulo or resolve it before working') }
  else {
    $after = (G rev-parse HEAD) | Select-Object -First 1
    if ($before -eq $after) { Write-Host 'already up to date' }
    else {
      $files = @(G diff --name-only "$before" "$after")
      Write-Host "updated: $($files.Count) files changed"
      $rules = @($files | Where-Object { $_ -match '^(CLAUDE\.md|\.claude/|docs/|setup/|tools/)' })
      if ($rules.Count) { Write-Host "TEAM RULES CHANGED ($($rules.Count) files, e.g. $(($rules | Select-Object -First 3) -join ', '))" -ForegroundColor Yellow; $todo.Add('team rules changed: ask Claude "summarize what changed in the team rules since my last pull" (git log, git diff)') }
    }
  }
}
if ($branch -ne 'main') { $todo.Add("you are on '$branch', not main: fine for your own work, but team updates arrive on main") }

Step '2. Setup check'
& pwsh -NoProfile -File (Join-Path $repo 'tools/check-setup.ps1') -ClaudeHome $ClaudeHome -Role $Role
if ($LASTEXITCODE -ne 0) { $bad++; $todo.Add('setup check failed: ask Claude to run /vcoe-setup ' + $Role) }

if ($Role -eq 'development') {
  Step '3. oml and Service Studio'
  if (-not (Get-Command oml -ErrorAction SilentlyContinue)) { $bad++; Write-Host 'oml not found on PATH'; $todo.Add('install oml: /vcoe-setup development') }
  else {
    $pin = [regex]::Match((Get-Content (Join-Path $repo 'setup/oml-setup.md') -Raw), '(?m)^version=(.+)$').Groups[1].Value.Trim()
    $have = (& oml --version | ConvertFrom-Json).oml
    if ($have -eq $pin) { Write-Host "oml $have (pinned version)" } else { $bad++; Write-Host "oml $have but the team pin is $pin" -ForegroundColor Red; $todo.Add("oml version differs from the pin ($pin): see setup/oml-setup.md") }
    $st = (& oml studio status 2>&1 | Out-String)
    if ($st -match '"ready":true') {
      Write-Host 'Service Studio with the oml add-on: ready'
      $tabs = (& oml studio tabs 2>&1 | Out-String)
      Write-Host "open modules: $((($tabs | ConvertFrom-Json -ErrorAction SilentlyContinue).tabs | ForEach-Object { $_.module }) -join ', ')"
    } else { Write-Host 'Service Studio is not running with the oml add-on'; $todo.Add('when you need Studio: oml studio permit --until <HH:mm> --environment gcsi-dev.outsystemsenterprise.com (your terminal), then ask Claude to start it and sign in') }
  }
}

Step "$(if ($Role -eq 'development') { '4' } else { '3' }). Features in progress"
$feat = Get-ChildItem (Join-Path $repo 'projects') -Recurse -Filter 00-feature.md -ErrorAction SilentlyContinue
$rows = foreach ($f in $feat) {
  $t = Get-Content $f.FullName -Raw
  $s = [regex]::Match($t, '(?m)^\|\s*Status\s*\|\s*(.+?)\s*\|\s*$').Groups[1].Value -replace '\*',''
  [pscustomobject]@{ Feature = $f.Directory.Name; Status = $s }
}
if ($rows) { $rows | Where-Object { $_.Status -notmatch 'Deployed' } | Format-Table -AutoSize | Out-String | Write-Host } else { Write-Host 'none' }
Write-Host 'Features "In development" may touch the same modules as yours: check the touch lists before you start.'

Step 'Summary'
if ($todo.Count) { $todo | ForEach-Object { Write-Host "TODO: $_" -ForegroundColor Yellow } } else { Write-Host 'Nothing to do. Good day.' -ForegroundColor Green }
exit ([int]($bad -gt 0))

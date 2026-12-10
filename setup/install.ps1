<#
 VCoE team installer (Windows). PowerShell 7.
 Run from inside a clone of the team repository (see setup/README.md):
   pwsh setup/install.ps1 -Check            # dry run: shows every step, changes nothing
   pwsh setup/install.ps1 -Language "Portuguese (PT-PT)"
 Options: -Role development|business (business = analyst and Product Owners: no oml, no Service Studio, no browser tests), -Yes (no questions), -OmlDir <folder>, -ClaudeHome <folder> (default ~/.claude), -SkipBrowser, -SkipPath (tests)
 Never prints or reads credentials, never turns on Service Studio's MCP, never publishes.
#>
param([ValidateSet('development','business')][string]$Role = 'development', [switch]$Check, [switch]$Yes, [string]$Language = '', [string]$OmlDir = '', [string]$ClaudeHome = '', [switch]$SkipBrowser, [switch]$SkipPath)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
if (-not $ClaudeHome) { $ClaudeHome = Join-Path $HOME '.claude' }
if (-not $OmlDir)     { $OmlDir = Join-Path $HOME 'tools' }
$pending = New-Object System.Collections.Generic.List[string]
function Step($t)  { Write-Host "`n== $t" -ForegroundColor Cyan }
function Info($t)  { Write-Host "   $t" }
function Todo($t)  { $pending.Add($t); Write-Host "   TODO (you): $t" -ForegroundColor Yellow }
function Ask($q)   { if ($Yes) { return $true }; (Read-Host "   $q [y/N]") -match '^(y|s|yes|sim)$' }
function Have($c)  { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Act($desc, [scriptblock]$do) { if ($Check) { Info "would: $desc" } else { Info $desc; & $do } }

if (-not $IsWindows) { Write-Error 'This script is for Windows. On macOS run: sh setup/install.sh'; exit 2 }
if (-not (Test-Path (Join-Path $repo 'CLAUDE.md'))) { Write-Error "Not inside the team repository clone: $repo"; exit 2 }
Write-Host "VCoE installer. Repository: $repo. Mode: $(if ($Check) {'CHECK (nothing is changed)'} else {'INSTALL'})"

Step '1. Prerequisites'
$tools = @(@{c='git';id='Git.Git'},@{c='gh';id='GitHub.cli'})
if ($Role -eq 'development') { $tools += @(@{c='node';id='OpenJS.NodeJS.LTS'},@{c='uv';id='astral-sh.uv'}) }
foreach ($t in $tools) {
  if (Have $t.c) { Info "ok  $($t.c)"; continue }
  Info "missing $($t.c)"
  if (-not $Check -and (Ask "Install $($t.id) with winget?")) { winget install --id $t.id -e --scope user --accept-source-agreements --accept-package-agreements | Out-Null; Todo "open a new terminal so $($t.c) is on PATH" }
  elseif ($Check) { Info "would: winget install --id $($t.id) -e" }
}
if (Have claude) { Info 'ok  claude' } else { Todo 'install Claude Code (https://claude.com/claude-code) and run this installer again' }
if ($Role -eq 'development' -and -not (Test-Path "C:\Program Files\OutSystems\Service Studio 11")) { Todo 'install Service Studio 11 (11.55.94 or newer); its own MCP server stays OFF' }

Step '2. Team repository'
if (Have git) {
  $br = git -C $repo rev-parse --abbrev-ref HEAD
  Info "branch $br"
  if (git -C $repo rev-parse --abbrev-ref '@{u}' 2>$null) { Act 'git pull --ff-only' { git -C $repo pull --ff-only 2>&1 | Out-Host } } else { Info 'no upstream branch: not pulling' }
}
if (-not (Have gh) -or (& { gh auth status 2>&1 | Out-Null; $LASTEXITCODE -ne 0 })) { Todo 'run: gh auth login (pull requests need it)' }

Step '3. oml (pinned version)'
if ($Role -eq 'business') { Info 'skipped for the business role (no oml, no Service Studio)' } else {
$pin = @{}
$m = [regex]::Match((Get-Content (Join-Path $repo 'setup/oml-setup.md') -Raw), '(?s)```pin\r?\n(.*?)```')
foreach ($l in ($m.Groups[1].Value -split '\r?\n')) { if ($l -match '^(\w+)=(.*)$') { $pin[$Matches[1]] = $Matches[2].Trim() } }
$ver = $pin.version
$target = Join-Path $OmlDir "oml-$ver"
$exe = Join-Path $target 'app\bin\oml.exe'
if (Test-Path $exe) { Info "ok  oml $ver already at $target" }
else {
  Info "oml $ver -> $target"
  Act "download $($pin.url_win), verify SHA-256, unzip" {
    $dl = Join-Path $target 'download'; New-Item -ItemType Directory -Force $dl | Out-Null
    $zip = Join-Path $dl 'oml.zip'
    Invoke-WebRequest $pin.url_win -OutFile $zip
    $h = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLower()
    if ($h -ne $pin.sha256_win.ToLower()) { Remove-Item $zip -Force; throw "SHA-256 mismatch for oml.zip (got $h). Nothing was installed." }
    Expand-Archive $zip -DestinationPath (Join-Path $target 'app') -Force
    if (-not (Test-Path $exe)) { throw "oml.exe not found under $target\app\bin" }
  }
}
$bin = Join-Path $target 'app\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if (-not $SkipPath -and ($userPath -split ';') -notcontains $bin) { Act "add $bin to the user PATH" { [Environment]::SetEnvironmentVariable('Path', "$userPath;$bin", 'User'); $env:Path += ";$bin" } }
if (-not $Check -and (Test-Path $exe)) { & $exe doctor | Out-Host }
}

Step '4. Personal layer (preferences only; the team rules stay in the repository)'
$personal = Join-Path $ClaudeHome 'CLAUDE.md'
if (-not $Language) { $Language = if ($Yes -or $Check) { 'English' } else { $a = Read-Host '   In which language do you want Claude to talk to you? [English]'; if ($a) { $a } else { 'English' } } }
Info "conversation language: $Language (deliverables are always English)"
$tpl = Get-Content (Join-Path $repo 'setup/personal-CLAUDE.template.md') -Raw
if ($Role -eq 'business') { $tpl += (Get-Content (Join-Path $repo 'setup/personal-CLAUDE.business-addendum.md') -Raw) }
$body = $tpl.Replace('<language>', $Language).Replace('<short and direct | detailed>', 'short and direct').Replace('<on | off>', 'on').Replace('- <anything else the developer asked for>', '- (none yet)')
if (Test-Path $personal) {
  $cur = Get-Content $personal -Raw
  if ($cur -match 'team repository' -and $cur -match 'English') { Info "ok  $personal already states 'team wins' and English deliverables (kept)" }
  else { Act "back up $personal and write the team template" { Copy-Item $personal "$personal.bak-$(Get-Date -Format yyyyMMdd-HHmmss)"; Set-Content $personal $body -Encoding utf8 } }
} else { Act "write $personal" { New-Item -ItemType Directory -Force $ClaudeHome | Out-Null; Set-Content $personal $body -Encoding utf8 } }
if ($Role -eq 'business') { if ($Check) { & pwsh -NoProfile -File (Join-Path $repo 'setup/role-settings.ps1') -Role business -ClaudeHome $ClaudeHome -Check } else { & pwsh -NoProfile -File (Join-Path $repo 'setup/role-settings.ps1') -Role business -ClaudeHome $ClaudeHome } }
$tips = Join-Path $ClaudeHome 'coaching-tips.md'
if (-not (Test-Path $tips)) { Act "create $tips" { Set-Content $tips "# Coaching tips given`n" -Encoding utf8 } }
$envFile = Join-Path $ClaudeHome 'tools/browser/config.env'
if ($Role -eq 'development' -and -not (Test-Path $envFile)) {
  Act "create $envFile with EMPTY values, readable only by you" {
    New-Item -ItemType Directory -Force (Split-Path $envFile) | Out-Null
    Copy-Item (Join-Path $repo 'tools/browser/config.env.example') $envFile
    icacls $envFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
  }
}
if ($Role -eq 'development') { Todo "fill in your own credentials in $envFile (never share it; Claude never reads it back)" }

Step '5. Browser tests (before/after screenshots)'
if ($SkipBrowser -or $Role -eq 'business') { Info 'skipped' }
elseif (-not (Have npm)) { Info 'npm missing: install Node first' }
else { Act 'npm install + npx playwright install chromium in tools/browser' { Push-Location (Join-Path $repo 'tools/browser'); npm install --no-audit --no-fund 2>&1 | Out-Host; npx playwright install chromium 2>&1 | Out-Host; Pop-Location } }

Step '6. Verify'
$env:CLAUDE_HOME_FOR_CHECK = $ClaudeHome
& pwsh -NoProfile -File (Join-Path $repo 'tools/check-setup.ps1') -ClaudeHome $ClaudeHome -Role $Role
$setupOk = ($LASTEXITCODE -eq 0)
if ($Role -eq 'development' -and -not $Check -and (Test-Path $exe)) { & pwsh -NoProfile -File (Join-Path $repo 'tools/check-oml-matrix.ps1'); if ($LASTEXITCODE -ne 0) { $setupOk = $false } }

Step '7. What only you can do'
if ($Role -eq 'development') {
Todo 'in your own terminal: oml studio permit --until <HH:mm> --environment gcsi-dev.outsystemsenterprise.com (24 h max), then sign in to Service Studio'
Todo "keep Service Studio's own MCP server (Edit > MCP Server) OFF; it is a last resort, see CLAUDE.md"
}
Todo "open Claude Code in $repo (always from there) and ask it to confirm the team rules are loaded"
Write-Host ''
if ($setupOk) { Write-Host 'Setup checks passed.' -ForegroundColor Green } else { Write-Host 'Some checks failed: see above.' -ForegroundColor Red }
exit ([int](-not $setupOk))

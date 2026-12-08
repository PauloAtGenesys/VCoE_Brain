<#
 Conformance check: does this machine work the team way? PowerShell 7 (Windows, macOS, Linux).
 Usage: pwsh tools/check-setup.ps1 [-ClaudeHome <folder>]   (default ~/.claude). Exit 1 on any failure.
#>
param([string]$ClaudeHome = '', [ValidateSet('development','business')][string]$Role = 'development')
$repo = Split-Path -Parent $PSScriptRoot
if (-not $ClaudeHome) { $ClaudeHome = Join-Path $HOME '.claude' }
$fail = 0
function Check($name, [bool]$ok, $hint = '') { if ($ok) { Write-Host "ok   $name" } else { $script:fail++; Write-Host "FAIL $name $hint" -ForegroundColor Red } }
function Txt($p) { $f = Join-Path $repo $p; if (Test-Path $f) { Get-Content $f -Raw } else { '' } }

foreach ($a in 'os-analyst','os-architect','os-ux-designer','os-developer','os-qa-tester','os-reviewer') { Check "agent $a" (Test-Path (Join-Path $repo ".claude/agents/$a.md")) }
foreach ($s in 'os-standards','os-card','os-feature','os-review','os-conventions','os-visual-check','os-refine','os-sprint','vcoe-setup','vcoe-start') { Check "skill $s" (Test-Path (Join-Path $repo ".claude/skills/$s/SKILL.md")) }
$c = Txt 'CLAUDE.md'
Check 'CLAUDE.md: spec-driven rules' ($c -match 'Spec-driven rules' -and $c -match 'no code without an approved spec')
Check 'CLAUDE.md: Definition of Ready' ($c -match 'definition-of-ready')
Check 'CLAUDE.md: deliverables in English' ($c -match '(?s)Deliverables.*English')
Check 'CLAUDE.md: oml first' ($c -match 'oml first')
Check 'CLAUDE.md: Aha! documentation' ($c -match 'aha-card.md')
$st = Txt '.claude/settings.json'
Check 'settings: oml permissions' ($st -match 'Bash\(oml inspect')
Check 'settings: write tools denied' ($st -match 'applyModelApiCode' -and $st -match 'omlPublish')
Check 'docs: Aha! template and DoR' ((Test-Path (Join-Path $repo 'docs/templates/aha-card.md')) -and (Test-Path (Join-Path $repo 'docs/definition-of-ready.md')))
Check 'docs: estimation and sprint' (Test-Path (Join-Path $repo 'docs/estimation-and-sprint.md'))
Check 'before/after tests: skill, script, matrix' ((Test-Path (Join-Path $repo 'tools/browser/visual-check.js')) -and (Test-Path (Join-Path $repo 'docs/oml-command-matrix.md')))
$pf = Join-Path $ClaudeHome 'CLAUDE.md'
$p = if (Test-Path $pf) { Get-Content $pf -Raw } else { '' }
Check "personal file $pf" ($p -ne '') 'run setup/install.ps1'
Check 'personal: language line' ($p -match 'Talk to me in \*\*[^<*]+\*\*')
Check 'personal: team rules win' ($p -match 'team repository' -and $p -match 'win over')
Check 'personal: deliverables in English' ($p -match 'every deliverable in English')
if ($Role -eq 'development') {
  Check 'browser config.env exists (values not read)' (Test-Path (Join-Path $ClaudeHome 'tools/browser/config.env'))
  Check 'oml on PATH' ([bool](Get-Command oml -ErrorAction SilentlyContinue)) 'see setup/oml-setup.md'
} else {
  $sj = Join-Path $ClaudeHome 'settings.json'; $sx = if (Test-Path $sj) { Get-Content $sj -Raw } else { '' }
  Check 'business: oml and Service Studio MCP denied' ($sx -match 'Bash\(oml:\*\)' -and $sx -match 'mcp__servicestudio')
  Check 'business: role section in personal file' ($p -match 'My role: business')
}
Check 'no navigator MCP registered' (-not ((Get-Command claude -ErrorAction SilentlyContinue) -and ((& claude mcp list 2>&1 | Out-String) -match 'os-module-navigator')))
Write-Host "failed: $fail"
exit ([int]($fail -gt 0))

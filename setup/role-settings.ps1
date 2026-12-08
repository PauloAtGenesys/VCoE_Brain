<#
 Adds a role's permission denies to the personal Claude settings (~/.claude/settings.json) without touching other keys.
 Usage: pwsh setup/role-settings.ps1 -Role business [-ClaudeHome <folder>] [-Check]
 business = no oml, no Service Studio MCP (a hard block on top of the instructions).
#>
param([Parameter(Mandatory)][ValidateSet('business')][string]$Role, [string]$ClaudeHome = '', [switch]$Check)
if (-not $ClaudeHome) { $ClaudeHome = Join-Path $HOME '.claude' }
$file = Join-Path $ClaudeHome 'settings.json'
$deny = @('Bash(oml:*)', 'mcp__servicestudio')
$cfg = if (Test-Path $file) { Get-Content $file -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
if (-not $cfg.ContainsKey('permissions')) { $cfg['permissions'] = @{} }
$cur = @(); if ($cfg['permissions'].ContainsKey('deny')) { $cur = @($cfg['permissions']['deny']) }
$new = @($deny | Where-Object { $cur -notcontains $_ })
if ($new.Count -eq 0) { Write-Host "ok   $file already denies: $($deny -join ', ')"; exit 0 }
if ($Check) { Write-Host "would: add to $file deny: $($new -join ', ')"; exit 0 }
New-Item -ItemType Directory -Force $ClaudeHome | Out-Null
if (Test-Path $file) { Copy-Item $file "$file.bak-$(Get-Date -Format yyyyMMdd-HHmmss)" }
$cfg['permissions']['deny'] = @($cur + $new)
$cfg | ConvertTo-Json -Depth 10 | Set-Content $file -Encoding utf8
Write-Host "added to ${file}: deny $($new -join ', ')"

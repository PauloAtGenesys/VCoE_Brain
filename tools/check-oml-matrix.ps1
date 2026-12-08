<#
 Re-runs the machine-checked rows of docs/oml-command-matrix.md and fails on a mismatch.
 PowerShell 7 (pwsh) on Windows, macOS and Linux.
 Usage: pwsh tools/check-oml-matrix.ps1 [-Studio] [-Module SandboxMP1]
#>
param([switch]$Studio, [string]$Module = 'SandboxMP1')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$matrix = Join-Path $root 'docs/oml-command-matrix.md'
if (-not (Get-Command oml -ErrorAction SilentlyContinue)) { Write-Error 'oml is not on PATH (see setup/oml-setup.md)'; exit 2 }
$work = Join-Path ([IO.Path]::GetTempPath()) ('oml-matrix-' + [guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory -Path $work | Out-Null
$fx = Join-Path $work 'Fixture.oml'; $staged = Join-Path $work 'staged.oml'
$spec = Join-Path $work 'spec.json'; $pulled = Join-Path $work 'pulled.oml'
$null = & oml new $fx --name MatrixFixture --kind Service
@'
{ "entities": [ { "name": "Probe", "attributes": [ { "name": "Label", "type": "Text", "length": 50 } ] } ],
  "serverActions": [ { "name": "Probe_Save", "inputs": [ { "name": "Source", "type": "Probe" } ],
    "outputs": [ { "name": "NewId", "type": "Long Integer" } ],
    "flow": [ { "kind": "execute", "name": "Saved", "action": "CreateProbe", "args": { "Source": "Source" } },
              { "kind": "assign", "assign": { "NewId": "Saved.Id" } }, { "kind": "end" } ] } ] }
'@ | Set-Content -Path $spec -Encoding utf8
$since = (Get-Date).AddDays(-7).ToString('yyyy-MM-dd')
$text = Get-Content $matrix -Raw
$m = [regex]::Match($text, '(?s)```matrix\r?\n(.*?)```')
if (-not $m.Success) { Write-Error 'no ```matrix block in the matrix file'; exit 2 }
$fail = 0; $ran = 0; $skipped = 0
foreach ($line in ($m.Groups[1].Value -split '\r?\n' | Where-Object { $_.Trim() })) {
  $f = $line.Split('|', 5)
  $id, $scope, $cmd, $codes, $must = $f
  if ($scope -eq 'manual' -or ($scope -eq 'studio' -and -not $Studio)) { $skipped++; Write-Host "SKIP $id ($scope)"; continue }
  $cmd = $cmd.Replace('{fx}', "`"$fx`"").Replace('{spec}', "`"$spec`"").Replace('{staged}', "`"$staged`"").Replace('{mod}', $Module).Replace('{pulled}', "`"$pulled`"").Replace('{since}', $since)
  $global:LASTEXITCODE = 0
  $out = Invoke-Expression $cmd 2>&1 | Out-String
  $code = $LASTEXITCODE
  $ran++
  $ok = ($codes.Split(',') -contains "$code") -and $out.Contains($must)
  if ($ok) { Write-Host "ok   $id exit $code" } else { $fail++; Write-Host "FAIL $id exit $code (want $codes, text '$must')"; Write-Host ($out.Substring(0, [Math]::Min(300, $out.Length))) }
}
Remove-Item -Recurse -Force $work
Write-Host "ran $ran, skipped $skipped, failed $fail"
exit ([int]($fail -gt 0))

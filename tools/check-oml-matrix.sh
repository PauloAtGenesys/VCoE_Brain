#!/bin/sh
# macOS / Linux launcher: the check itself is PowerShell 7 (pwsh), the same script as on Windows.
# Usage: sh tools/check-oml-matrix.sh [--studio] [Module]
here=$(cd "$(dirname "$0")" && pwd)
if ! command -v pwsh >/dev/null 2>&1; then echo "pwsh (PowerShell 7) is required: see docs/platform-notes.md" >&2; exit 2; fi
args=""
[ "$1" = "--studio" ] && { args="-Studio"; shift; }
[ -n "$1" ] && args="$args -Module $1"
exec pwsh -NoProfile -File "$here/check-oml-matrix.ps1" $args

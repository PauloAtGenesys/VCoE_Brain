#!/bin/sh
# macOS / Linux launcher for the "start the working day" routine (same script as on Windows).
here=$(cd "$(dirname "$0")" && pwd)
command -v pwsh >/dev/null 2>&1 || { echo "pwsh (PowerShell 7) is required: see docs/platform-notes.md" >&2; exit 2; }
exec pwsh -NoProfile -File "$here/start-day.ps1" "$@"

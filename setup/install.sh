#!/bin/sh
# VCoE team installer (macOS). Run from inside a clone of the team repository (see setup/README.md):
#   sh setup/install.sh --check            # dry run: shows every step, changes nothing
#   sh setup/install.sh --language "Portuguese (PT-PT)"
# Options: --role development|business (business = analyst and Product Owners: no oml, no Service Studio, no browser tests), --yes, --claude-home <dir>, --oml-dir <dir>, --skip-browser
# Never prints or reads credentials, never turns on Service Studio's MCP, never publishes.
set -eu
CHECK=0; YES=0; LANGUAGE=""; SKIP_BROWSER=0; ROLE=development
here=$(cd "$(dirname "$0")" && pwd); repo=$(dirname "$here")
CLAUDE_HOME="${HOME}/.claude"; OML_DIR="${HOME}/tools"
while [ $# -gt 0 ]; do case "$1" in
  --check) CHECK=1;; --yes) YES=1;; --skip-browser) SKIP_BROWSER=1;;
  --role) ROLE="$2"; shift;; --language) LANGUAGE="$2"; shift;; --claude-home) CLAUDE_HOME="$2"; shift;; --oml-dir) OML_DIR="$2"; shift;;
  *) echo "unknown option $1" >&2; exit 2;; esac; shift; done
step() { printf '\n== %s\n' "$1"; }
info() { printf '   %s\n' "$1"; }
todo() { printf '   TODO (you): %s\n' "$1"; }
have() { command -v "$1" >/dev/null 2>&1; }
ask() { [ "$YES" = 1 ] && return 0; printf '   %s [y/N] ' "$1"; read a; case "$a" in y|Y|s|S|yes|sim) return 0;; *) return 1;; esac; }
act() { if [ "$CHECK" = 1 ]; then info "would: $1"; else info "$1"; shift; "$@"; fi; }

case "$ROLE" in development|business) ;; *) echo "unknown role $ROLE" >&2; exit 2;; esac
[ "$(uname -s)" = "Darwin" ] || { echo "This script is for macOS. On Windows run: pwsh setup/install.ps1" >&2; exit 2; }
[ -f "$repo/CLAUDE.md" ] || { echo "Not inside the team repository clone: $repo" >&2; exit 2; }
echo "VCoE installer. Repository: $repo. Mode: $([ $CHECK = 1 ] && echo 'CHECK (nothing is changed)' || echo INSTALL)"

step "1. Prerequisites"
if ! have brew; then todo "install Homebrew (https://brew.sh), then run this installer again"; fi
pairs="git:git gh:gh pwsh:powershell"; [ "$ROLE" = development ] && pairs="$pairs node:node uv:uv"
for pair in $pairs; do
  cmd=${pair%%:*}; pkg=${pair##*:}
  if have "$cmd"; then info "ok  $cmd"
  elif [ "$CHECK" = 1 ]; then info "missing $cmd; would: brew install $pkg"
  elif have brew && ask "Install $pkg with brew?"; then
    if [ "$pkg" = powershell ]; then brew install --cask powershell; else brew install "$pkg"; fi
  else info "missing $cmd"; fi
done
have claude && info "ok  claude" || todo "install Claude Code (https://claude.com/claude-code) and run this installer again"

step "2. Team repository"
if git -C "$repo" rev-parse --abbrev-ref '@{u}' >/dev/null 2>&1; then act "git pull --ff-only" git -C "$repo" pull --ff-only; else info "no upstream branch: not pulling"; fi
have gh && gh auth status >/dev/null 2>&1 || todo "run: gh auth login (pull requests need it)"

step "3. oml (pinned version)"
pin=$(sed -n '/^```pin/,/^```$/p' "$repo/setup/oml-setup.md" | grep '=' )
get() { echo "$pin" | sed -n "s/^$1=//p" | tr -d '\r'; }
url=$(get url_mac)
if [ "$ROLE" = business ]; then info "skipped for the business role (no oml, no Service Studio)"
elif [ -z "$url" ]; then
  # No release build for macOS: build it from source at the pinned commit, with the team's macOS patches.
  target="$OML_DIR/oml-$(get version)"
  if "$target/oml" version 2>/dev/null | grep -q "\"oml\":\"$(get version)\".*\"selfTestPassed\":true"; then info "ok  oml $(get version) (macOS build) already at $target"
  elif [ -z "$(get src_commit_mac)" ]; then todo "no macOS build and no src_commit_mac in setup/oml-setup.md: ask Paulo"
  else
    info "oml $(get version) has no macOS release: building it from source (tools/oml-cli-macos, a few minutes the first time)"
    act "build oml $(get version) into $target" zsh "$repo/tools/oml-cli-macos/install.sh" --tools-dir "$target" --no-path --version "$(get version)" --commit "$(get src_commit_mac)"
  fi
  todo "add $target to your PATH (for zsh: echo 'export PATH=\"$target:\$PATH\"' >> ~/.zshrc), then open a new terminal"
else
  target="$OML_DIR/oml-$(get version)"
  if [ -x "$target/app/bin/oml" ]; then info "ok  oml already at $target"; else
    act "download $url, verify SHA-256, unzip to $target" sh -c "
      mkdir -p '$target/download' && curl -fsSL '$url' -o '$target/download/oml.zip' &&
      h=\$(shasum -a 256 '$target/download/oml.zip' | cut -d' ' -f1) &&
      [ \"\$h\" = '$(get sha256_mac)' ] || { echo 'SHA-256 mismatch: nothing installed' >&2; rm -f '$target/download/oml.zip'; exit 1; } &&
      unzip -q -o '$target/download/oml.zip' -d '$target/app'"
  fi
  todo "add $target/app/bin to your PATH (for zsh: echo 'export PATH=\"$target/app/bin:\$PATH\"' >> ~/.zshrc)"
fi

step "4. Personal layer (preferences only; the team rules stay in the repository)"
if [ -z "$LANGUAGE" ]; then
  if [ "$YES" = 1 ] || [ "$CHECK" = 1 ]; then LANGUAGE="English"; else printf '   In which language do you want Claude to talk to you? [English] '; read LANGUAGE; LANGUAGE=${LANGUAGE:-English}; fi
fi
info "conversation language: $LANGUAGE (deliverables are always English)"
personal="$CLAUDE_HOME/CLAUDE.md"
write_personal() { mkdir -p "$CLAUDE_HOME"
  { cat "$repo/setup/personal-CLAUDE.template.md"; [ "$ROLE" = business ] && cat "$repo/setup/personal-CLAUDE.business-addendum.md"; true; } | sed -e "s|<language>|$LANGUAGE|" -e 's/<short and direct | detailed>/short and direct/' -e 's/<on | off>/on/' -e 's/- <anything else the developer asked for>/- (none yet)/' > "$personal"; }
if [ -f "$personal" ]; then
  if grep -q 'team repository' "$personal" && grep -q 'English' "$personal"; then info "ok  $personal already states 'team wins' and English deliverables (kept)"
  else act "back up $personal and write the team template" sh -c "cp '$personal' '$personal.bak-\$(date +%Y%m%d-%H%M%S)'"; [ "$CHECK" = 1 ] || write_personal; fi
else act "write $personal" mkdir -p "$CLAUDE_HOME"; [ "$CHECK" = 1 ] || write_personal; fi
if [ "$ROLE" = business ] && have pwsh; then if [ "$CHECK" = 1 ]; then pwsh -NoProfile -File "$repo/setup/role-settings.ps1" -Role business -ClaudeHome "$CLAUDE_HOME" -Check; else pwsh -NoProfile -File "$repo/setup/role-settings.ps1" -Role business -ClaudeHome "$CLAUDE_HOME"; fi; fi
[ -f "$CLAUDE_HOME/coaching-tips.md" ] || act "create coaching-tips.md" sh -c "printf '# Coaching tips given\n' > '$CLAUDE_HOME/coaching-tips.md'"
envf="$CLAUDE_HOME/tools/browser/config.env"
[ "$ROLE" = development ] && [ ! -f "$envf" ] && act "create $envf with EMPTY values, readable only by you" sh -c "mkdir -p '$(dirname "$envf")' && cp '$repo/tools/browser/config.env.example' '$envf' && chmod 600 '$envf'"
[ "$ROLE" = development ] && todo "fill in your own credentials in $envf (never share it; Claude never reads it back)" || true

step "5. Browser tests (before/after screenshots)"
if [ "$SKIP_BROWSER" = 1 ] || [ "$ROLE" = business ]; then info skipped; elif ! have npm; then info "npm missing: install Node first"; else
  act "npm install + npx playwright install chromium in tools/browser" sh -c "cd '$repo/tools/browser' && npm install --no-audit --no-fund && npx playwright install chromium"; fi

step "6. Verify"
ok=1
if have pwsh; then pwsh -NoProfile -File "$repo/tools/check-setup.ps1" -ClaudeHome "$CLAUDE_HOME" -Role "$ROLE" || ok=0
  if [ "$ROLE" = development ] && [ "$CHECK" = 0 ] && have oml; then pwsh -NoProfile -File "$repo/tools/check-oml-matrix.ps1" || ok=0; fi
else todo "install pwsh (brew install powershell) to run the checks"; ok=0; fi

step "7. What only you can do"
if [ "$ROLE" = development ]; then
  todo "when Claude starts Service Studio (oml-studio-start, no permit needed on macOS), sign in to it"
  todo "keep Service Studio's own MCP server (Edit > MCP Server) OFF; it is a last resort, see CLAUDE.md"
fi
todo "open Claude Code in $repo (always from there) and ask it to confirm the team rules are loaded"
[ "$ok" = 1 ] && echo "Setup checks passed." || { echo "Some checks failed: see above."; exit 1; }

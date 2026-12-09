#!/bin/zsh
# Installs oml-cli (github.com/Topurrra/oml-cli, officially Windows-only) on macOS.
#
#   ./install.sh [--tools-dir DIR] [--no-path] [--version X.Y.Z --commit SHA]
#
# The oml version and the commit it is built from come from the team pin (setup/oml-setup.md: version, src_commit_mac),
# or from --version and --commit. setup/install.sh calls this on a Mac.
#
# What it does (safe to run again: it updates in place):
#   1. checks macOS, Service Studio 11 in /Applications, git and curl
#   2. installs the .NET 10 SDK in ~/.dotnet (Microsoft's dotnet-install.sh, no Homebrew, no sudo) unless already there
#   3. clones oml-cli into <tools>/oml-cli at the pinned commit and applies the macOS patches (branch macos-port)
#   4. builds it against the installed Service Studio
#   5. installs the `oml` and `oml-studio-start` launchers in <tools> and adds <tools> to PATH in ~/.zshrc
#   6. checks the result with `oml version` (self-test)
set -euo pipefail

HERE="${0:A:h}"
TOOLS="$HOME/Developer/tools"
ADD_PATH=1
REPO="https://github.com/Topurrra/oml-cli.git"
VERSION=""
PIN=""
SS_APP="${OML_SS_APP:-/Applications/ServiceStudio.app}"
SS_BIN="$SS_APP/Contents/Resources/app/ServiceStudio.app/Contents/MacOS"
DOTNET="$HOME/.dotnet"

while (( $# )); do
  case "$1" in
    --tools-dir) TOOLS="${2:?--tools-dir needs a folder}"; shift 2 ;;
    --no-path) ADD_PATH=0; shift ;;
    --version) VERSION="${2:?--version needs X.Y.Z}"; shift 2 ;;
    --commit) PIN="${2:?--commit needs a commit id}"; shift 2 ;;
    -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
    *) print -u2 "Unknown option: $1"; exit 2 ;;
  esac
done
TOOLS="${TOOLS:A}"

# The team pin, unless --version and --commit were given.
PIN_FILE="$HERE/../../setup/oml-setup.md"
if [[ -z "$VERSION" || -z "$PIN" ]]; then
  [[ -f "$PIN_FILE" ]] || { print -u2 "error: no $PIN_FILE; give --version and --commit"; exit 2; }
  pin=$(sed -n '/^```pin/,/^```$/p' "$PIN_FILE")
  [[ -n "$VERSION" ]] || VERSION=$(print -r -- "$pin" | sed -n 's/^version=//p' | tr -d '\r')
  [[ -n "$PIN" ]] || PIN=$(print -r -- "$pin" | sed -n 's/^src_commit_mac=//p' | tr -d '\r')
fi
[[ "$PIN" =~ '^[0-9a-f]{40}$' ]] || { print -u2 "error: the commit to build must be a full 40-character id (src_commit_mac in $PIN_FILE)"; exit 2; }

step() { print -P "%B==> $1%b"; }
die()  { print -u2 -P "%F{red}error:%f $1"; exit 1; }

# 1. Prerequisites ----------------------------------------------------------------------------------------------------
step "Checking prerequisites"
[[ "$(uname -s)" == Darwin ]] || die "this installer is for macOS."
[[ -x "$SS_BIN/ServiceStudio" ]] || die "Service Studio 11 not found in $SS_APP. Install it first (or set OML_SS_APP to its .app)."
command -v curl >/dev/null || die "curl not found."
if ! command -v git >/dev/null || ! git --version >/dev/null 2>&1; then
  die "git not found. Run: xcode-select --install   (or: brew install git), then run this installer again."
fi
SS_VERSION=$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$SS_APP/Contents/Info.plist")
print "    Service Studio $SS_VERSION, $(uname -m)"
if [[ "$SS_VERSION" != 11.55.* ]]; then
  print -P "    %F{yellow}note:%f the patches were tested with Service Studio 11.55; $SS_VERSION may or may not build."
fi

# 2. .NET 10 SDK ------------------------------------------------------------------------------------------------------
step ".NET 10 SDK"
if [[ -x "$DOTNET/dotnet" ]] && "$DOTNET/dotnet" --list-sdks 2>/dev/null | grep -q '^10\.'; then
  print "    already in $DOTNET"
else
  tmp=$(mktemp -d)
  curl -fsSL https://dot.net/v1/dotnet-install.sh -o "$tmp/dotnet-install.sh"
  bash "$tmp/dotnet-install.sh" --channel 10.0 --install-dir "$DOTNET" --no-path
  rm -rf "$tmp"
fi
export DOTNET_ROOT="$DOTNET" DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1

# 3. Source + macOS patches -------------------------------------------------------------------------------------------
step "oml-cli source ($TOOLS/oml-cli)"
mkdir -p "$TOOLS"
SRC="$TOOLS/oml-cli"
if [[ -d "$SRC/.git" ]]; then
  [[ -z "$(git -C "$SRC" status --porcelain)" ]] || die "$SRC has uncommitted changes. Commit or discard them, then run again."
  git -C "$SRC" fetch -q --tags origin
elif [[ -e "$SRC" ]]; then
  die "$SRC exists and is not a git clone. Move it away, then run again."
else
  git clone -q "$REPO" "$SRC"
fi
git -C "$SRC" cat-file -e "$PIN^{commit}" 2>/dev/null || die "commit $PIN not found in $REPO."
tag=$(git -C "$SRC" rev-parse -q --verify "refs/tags/v$VERSION^{commit}" || true)
[[ "$tag" == "$PIN" ]] || die "tag v$VERSION of oml-cli is not commit $PIN. Check the pin in setup/oml-setup.md."
git -C "$SRC" checkout -q -B macos-port "$PIN"
# Backports for this version only (patches/<version>/, upstream fixes of later releases), then the macOS patches.
patches=("$HERE"/patches/$VERSION/*.patch(N) "$HERE"/patches/*.patch(N))
git -C "$SRC" -c user.name="oml-cli-macos installer" -c user.email="installer@localhost" am -q --committer-date-is-author-date "${patches[@]}" \
  || { git -C "$SRC" am --abort 2>/dev/null; die "the macOS patches did not apply."; }
print "    oml $VERSION, branch macos-port = $(git -C "$SRC" rev-parse --short "$PIN") + ${#patches} patches"

# 4. Build ------------------------------------------------------------------------------------------------------------
step "Building (takes a minute the first time)"
log="$TOOLS/oml-cli-build.log"
if ! "$DOTNET/dotnet" build -c Release "$SRC/src/OmlCli.csproj" -p:SS="$SS_BIN" >"$log" 2>&1; then
  grep -E " error " "$log" | sort -u | head -20 >&2
  die "build failed; full log: $log"
fi
print "    ok (log: $log)"

# 5. Launchers + PATH -------------------------------------------------------------------------------------------------
step "Launchers in $TOOLS"
for f in oml oml-studio-start; do install -m 755 "$HERE/bin/$f" "$TOOLS/$f"; done
print "    oml, oml-studio-start"
if (( ADD_PATH )); then
  marker="# oml-cli (macOS)"
  if ! grep -qF "$marker" "$HOME/.zshrc" 2>/dev/null; then
    printf '\n%s\nexport PATH="%s:$PATH"\n' "$marker" "$TOOLS" >> "$HOME/.zshrc"
    print "    added $TOOLS to PATH in ~/.zshrc (open a new terminal)"
  else
    print "    PATH already set in ~/.zshrc"
  fi
fi

# 6. Check ------------------------------------------------------------------------------------------------------------
step "Checking"
out=$("$TOOLS/oml" version 2>&1) || true
print "    $out"
[[ "$out" == *"\"oml\":\"$VERSION\""* ]] || die "oml reports another version than $VERSION (see above)."
[[ "$out" == *'"selfTestPassed":true'* ]] || die "oml version did not pass its self-test (see above)."

print -P "\n%F{green}oml-cli installed.%f"
cat <<EOF
  oml version               check the install
  oml inspect <file.oml>    read a module offline
  oml-studio-start          start Service Studio with oml studio (close Service Studio first), sign in, then:
  oml studio                check the connection; then oml studio apps / pull ...
EOF

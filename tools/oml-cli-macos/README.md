# oml-cli for macOS

[oml-cli](https://github.com/Topurrra/oml-cli) is the team's tool for OutSystems 11 modules (`.oml`), see
[../../setup/oml-setup.md](../../setup/oml-setup.md). Officially it ships for Windows only. This folder builds it on a Mac,
from source, at the version the team pins, with a few small macOS patches.

**You normally do not run this yourself:** `sh setup/install.sh` runs it on a Mac (step 3, "oml").

## Requirements

- macOS on Apple Silicon or Intel. It has only been tested on Apple Silicon (arm64).
- **Service Studio 11** installed in `/Applications`. Tested with 11.55.
- **git**. If `git --version` asks you to install the developer tools, accept, or run `xcode-select --install`.
- Internet access the first time: GitHub and Microsoft's .NET download site.

No Homebrew and no sudo are needed.

## Install by hand

From the root of the team repository:

```zsh
zsh tools/oml-cli-macos/install.sh --tools-dir ~/tools/oml-<version> --no-path
```

The version and the source commit come from the pin in `setup/oml-setup.md` (`version`, `src_commit_mac`); the installer
refuses a commit that is not the tag `v<version>` of oml-cli. It also installs the .NET 10 SDK in `~/.dotnet`. Without
`--no-path` it adds the tools folder to your PATH in `~/.zshrc`. Running it again updates the install in place.

Check: `oml version` must show the pinned version and `"selfTestPassed":true`.

## Use

| Command | What it does |
|---|---|
| `oml inspect <file.oml>` | Read a module offline (no Service Studio needed) |
| `oml validate <file.oml>` | Validate a module offline |
| `oml-studio-start` | Start Service Studio with oml's add-on. Replaces `oml studio start`, which is Windows-only. |
| `oml studio` | Check the connection, after Service Studio has signed in |
| `oml studio apps` | List the applications of the environment |
| `oml studio pull --app "<App>" --out <folder>` | Download the published modules of an app (read-only) |

`oml studio ...` commands need Service Studio started with `oml-studio-start`, not from the Dock: the add-on only loads
when Service Studio starts. The first `oml studio` call after each start shows an **"Approve oml-cli"** dialog in Service
Studio: approve it.

**Team rule on macOS:** Claude starts Service Studio with `oml-studio-start` whenever the work needs it, without asking and
without an `oml studio permit`. `oml-studio-start` refuses when Service Studio is already running, and refuses a fourth
start within 10 minutes (the same loop guard as oml's own launcher). Publishing still always needs the developer's "yes".

## How it works

The installer clones oml-cli at the pinned commit, applies the patches in `patches/` on a local `macos-port` branch, and
builds it. The macOS changes are:

- **Path checks:** some checks had the Windows separator `\` written into the code, so they always failed on a Mac. The
  patches make them use the separator of the operating system.
- **Version file:** Service Studio for Mac has no `Version.txt`, so `oml` runs against a folder of links to Service
  Studio's files plus a `Version.txt` (`ss-shadow/`). When Service Studio is updated, `oml` rebuilds that folder by itself.
- **Starting Service Studio:** `oml studio start` only works on Windows. Use `oml-studio-start` instead.

`patches/<version>/` holds backports of upstream fixes that one version needs, applied before the macOS patches: oml
2.6.0 needs upstream commit 12935cc (build with only the .NET 10 SDK), which 2.7.0 already has. Tested: 2.6.0 and 2.7.0.
When the pin moves, run the installer for the new version on a Mac before
merging the pin change: if a patch no longer applies, it stops with "the macOS patches did not apply".

## Known limits

- `oml studio start`, `oml studio permit`, and the Explorer-menu and Start-menu commands (`oml menu`, `oml studio setup`),
  are Windows-only or not needed on a Mac.
- Service Studio for Mac does not ship node, so oml checks JavaScript syntax only when `node` is on your PATH.
- Tested on a Mac: `oml version`, `oml studio`, `oml studio apps`, `oml studio pull`, `oml inspect`, `oml validate`.
  `oml apply`, `oml install` and `oml review` have not been tried on a Mac yet. If a command fails with a path error,
  report it, so the fix can be added to `patches/`.

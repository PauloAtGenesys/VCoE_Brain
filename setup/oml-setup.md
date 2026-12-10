# oml setup (team norm)

`oml` is how the team's agents read and change OutSystems 11 modules. See the section
"Working on modules with `oml`" in [../CLAUDE.md](../CLAUDE.md).

## Pinned version
**v2.6.0** (2026-12-06), `oml-2.6.0-win-x64.zip`,
SHA-256 `75418f7bfc742412f01bf38de4525e8d8dc7850a8d83f3e45f8c567ea36d9600`.
Update the pin only after Paulo reviews the new release (the project releases almost daily).

Machine-readable pin (read by `setup/install.ps1` and `setup/install.sh`; keep it in step with the text above):

```pin
version=2.6.0
sha256_win=75418f7bfc742412f01bf38de4525e8d8dc7850a8d83f3e45f8c567ea36d9600
url_win=https://github.com/Topurrra/oml-cli/releases/download/v2.6.0/oml-2.6.0-win-x64.zip
url_mac=
sha256_mac=
src_commit_mac=ae9d9a59d92cc7800554ca2237ebfb84c19fdb05
```
`url_mac` is empty: release 2.6.0 has no macOS build. On a Mac the installer builds oml from source instead, at
`src_commit_mac` (the commit of tag `v2.6.0`), with the macOS patches in
[../tools/oml-cli-macos/](../tools/oml-cli-macos/README.md). When the pin moves, update `src_commit_mac` to the new tag's
commit (`git rev-parse v<version>^{commit}` in a clone of oml-cli) and run that installer on a Mac before merging.
Fill `url_mac` and `sha256_mac` only after Paulo reviews a release that has a macOS asset: a release build wins over the
source build.

## Install (each developer, once; the installer does this for you)
1. Download the zip from https://github.com/Topurrra/oml-cli/releases/tag/v2.6.0 into an empty folder
   (for example `C:\Users\<you>\tools\oml-2.6.0\download`).
2. Check the hash: `Get-FileHash oml.zip -Algorithm SHA256` must equal the value above.
3. Unzip to `...\oml-2.6.0\app`. Add `...\app\bin` to your **user** PATH.
4. Run `oml doctor`. Needs Service Studio 11.55.94+ and .NET 10 (Studio installs it).
5. Never commit the oml folder, `.oml` files or backups to this repo.

## Daily use
- Studio with oml inside is started by Claude whenever the work needs it.
  - **macOS:** `oml-studio-start`, without asking and without a permit (it refuses a 4th start within 10 minutes).
  - **Windows:** `oml studio start`. oml itself only lets an agent do this under a permit. Claude grants it **itself** when
    it needs Studio (Dev environment only, until the end of the working day, 24 h maximum):
    `oml studio permit --until 18:00 --environment gcsi-dev.outsystemsenterprise.com`. You can also grant it yourself, and
    you can revoke it at any time with `oml studio permit --revoke`.
  Then log in to Service Studio. Merging and publishing are always done by you in Service Studio, on every system; Claude never publishes.
- `oml studio pull --all --out <folder>` downloads all applications (reruns download only what changed).
- Keep `autoApprove` off in `.oml/oml-config.json`.
- The skill for agents is in `<install>\app\skill\SKILL.md` (`oml doc rules` prints its rules).

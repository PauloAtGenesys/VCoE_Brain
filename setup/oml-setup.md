# oml setup (team norm)

`oml` is how the team's agents read and change OutSystems 11 modules. See the section
"Working on modules with `oml`" in [../CLAUDE.md](../CLAUDE.md).

## Pinned version
**v2.20.1** (2026-12-28), `oml-2.20.1-win-x64.zip`,
SHA-256 `a6385e7cb8b1b805953b587b7a6baaadac515da94d6b8077a5e47a145c802fea`.
Update the pin only after Paulo reviews the new release (the project releases almost daily).

Machine-readable pin (read by `setup/install.ps1` and `setup/install.sh`; keep it in step with the text above):

```pin
version=2.20.1
sha256_win=a6385e7cb8b1b805953b587b7a6baaadac515da94d6b8077a5e47a145c802fea
url_win=https://github.com/Topurrra/oml-cli/releases/download/v2.20.1/oml-2.20.1-win-x64.zip
url_mac=
sha256_mac=
src_commit_mac=97ac42f28eb0b65272e575e669eedc161ce7b2b9
```
`url_mac` is empty: release 2.20.1 has no macOS build. On a Mac the installer builds oml from source instead, at
`src_commit_mac` (the commit of tag `v2.20.1`), with the macOS patches in
[../tools/oml-cli-macos/](../tools/oml-cli-macos/README.md). When the pin moves, update `src_commit_mac` to the new tag's
commit (`git rev-parse v<version>^{commit}` in a clone of oml-cli) and run that installer on a Mac before merging.
Fill `url_mac` and `sha256_mac` only after Paulo reviews a release that has a macOS asset: a release build wins over the
source build.

## Install (each developer, once; the installer does this for you)
1. Download the zip from https://github.com/Topurrra/oml-cli/releases/tag/v2.20.1 into an empty folder
   (for example `C:\Users\<you>\tools\oml-2.20.1\download`).
2. Check the hash: `Get-FileHash oml.zip -Algorithm SHA256` must equal the value above.
3. Unzip to `...\oml-2.20.1\app`. Add `...\app\bin` to your **user** PATH.
4. Run `oml doctor`. Needs Service Studio 11.55.94+ and .NET 10 (Studio installs it).
5. Never commit the oml folder, `.oml` files or backups to this repo.

## Daily use
- Studio with oml inside is started by Claude whenever the work needs it.
  - **macOS:** `oml-studio-start`, without asking and without a permit (it refuses a 4th start within 10 minutes).
  - **Windows:** `oml studio start`. oml itself only lets an agent do this under a permit, and `oml studio permit` refuses an
    agent: **you** grant it in your own terminal (the VS Code integrated terminal works), once per working day (24 h maximum):
    `oml studio permit --until 18:00 --environment gcsi-dev.outsystemsenterprise.com`. Revoke with `oml studio permit --revoke`.
  Then log in to Service Studio. Merging and publishing are always done by you in Service Studio, on every system; Claude never publishes.
- `oml studio pull --all --out <folder>` downloads all applications (reruns download only what changed).
- Keep `autoApprove` off in `.oml/oml-config.json`.
- The skill for agents is in `<install>\app\skill\SKILL.md` (`oml doc rules` prints its rules).

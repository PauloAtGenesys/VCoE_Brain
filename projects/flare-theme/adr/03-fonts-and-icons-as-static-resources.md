# ADR 03 — Fonts and icons as static resources; no Spark web components

Status: Accepted — pending team review (2026-12-16)
Feature: FLR-001

## Context
Spark delivers fonts through web fonts and icons through its `gux-icon` web component (2,379 names). OutSystems apps should not depend on an external npm package or a runtime CDN for look and feel.

## Decision
- Fonts (Urbanist, Noto Sans, Noto Sans Mono) are woff2 resources of `Flare_TH`, self-hosted by default (final choice: open question Q5).
- Icons are a static entity (`Name`, `Svg`) in `Flare_LIB`, rendered by an `Icon` block with `currentColor`, three sizes and accessibility inputs. Only the icons the shell and components need are included at first. The icon source and licence are open question Q3.
- Spark's `gux-*` components and the `genesys-spark` package are not used.

## Consequences
- No runtime dependency outside the platform; consistent offline and in locked-down networks.
- An icon not in the set must be added before use.
- Licence of fonts and icons must be recorded before publishing.

## Alternatives rejected
- Loading Spark components: third-party runtime, heavy, does not style OutSystems widgets.
- One block per icon (as the old Spark library): many elements to maintain.

## Font source and licence (recorded 2026-12-16, task 2.1)
- Files: Urbanist 400/600/700, Noto Sans 400/600/700, Noto Sans Mono 400, TTF from fonts.gstatic.com (the URLs Spark's own docs site uses), converted to woff2 with `oml font`. Originals and converted files in `tools/assets/fonts/`.
- Licence: these families are expected to be under the SIL Open Font License 1.1, which allows self-hosting and embedding if the licence text and copyright notice travel with the files. **Confirmed by the developer (Paulo) on 2026-12-16: OFL 1.1.** The OFL text still has to be added next to the fonts before the first real app adopts the theme.
- Size: 935,180 bytes in total; the Noto files are not Latin subsets. Subsetting is a follow-up before real adoption.

## Amendment 2026-12-17 (Q3 answered by the developer)
Icons: the same icons as the Genesys Web Theme (Font Awesome 4.6.3), but self-hosted so the theme depends on nothing external: `FlareIcons.woff2` is a resource of Flare_TH, the 730 names are generated CSS classes (`flare-icon-<name>`), Flare_LIB has a block `FlareIcon`. There is no static entity `Icon`. Licence: font SIL OFL 1.1, CSS MIT (npm package font-awesome@4.6.3); the notice is kept in the generated CSS and in `tools/assets/icons/`. Consequence: Spark's own icon names are not available and the style differs from Spark; +36 KB of CSS and a 72 KB font. The fonts part of this ADR is unchanged.

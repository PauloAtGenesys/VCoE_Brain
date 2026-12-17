# OutSystems UI CSS variables (Dev)

Source: stylesheet `OutSystemsUI.OutSystemsUI.css` served by a Reactive app in Dev (gcsi-dev) on 2026-12-16, read with a headless browser (`oml` cannot load the protected system module OutSystemsUI; see gap note). Module OutSystemsUI version in Dev: 3 (published). Only variables declared by that stylesheet are listed; the Genesys themes that override them were not used as a source.

Gap for the oml matrix: `oml studio pull OutSystemsUI` works but `oml inspect` refuses it ("System modules cannot be loaded"), so there is no oml command that lists the theme variables of a system module. Workaround used: computed stylesheet of a running app.

164 declarations, 161 distinct names. Groups: `--border-*` 8, `--bottom-*` 1, `--color-*` 112, `--font-*` 14, `--footer-*` 1, `--header-*` 3, `--os-*` 4, `--rating-*` 3, `--scrollable-*` 2, `--shadow-*` 6, `--side-*` 2, `--space-*` 8.

| Variable | Selector | Default value |
|---|---|---|
| `--border-radius-circle` | `:root` | `100%` |
| `--border-radius-none` | `:root` | `0` |
| `--border-radius-rounded` | `:root` | `100px` |
| `--border-radius-soft` | `:root` | `4px` |
| `--border-size-l` | `:root` | `3px` |
| `--border-size-m` | `:root` | `2px` |
| `--border-size-none` | `:root` | `0` |
| `--border-size-s` | `:root` | `1px` |
| `--bottom-bar-size` | `:root` | `56px` |
| `--color-background-body` | `:root` | `#f3f6f8` |
| `--color-background-login` | `:root` | `#ffffff` |
| `--color-blue` | `:root` | `#1a79cb` |
| `--color-blue-dark` | `:root` | `#1667ad` |
| `--color-blue-darker` | `:root` | `#12558e` |
| `--color-blue-darkest` | `:root` | `#0e4370` |
| `--color-blue-light` | `:root` | `#5fa1db` |
| `--color-blue-lighter` | `:root` | `#a3c9ea` |
| `--color-blue-lightest` | `:root` | `#e8f2fa` |
| `--color-cyan` | `:root` | `#0d8091` |
| `--color-cyan-dark` | `:root` | `#0b6d7b` |
| `--color-cyan-darker` | `:root` | `#095a66` |
| `--color-cyan-darkest` | `:root` | `#074650` |
| `--color-cyan-light` | `:root` | `#56a6b2` |
| `--color-cyan-lighter` | `:root` | `#9eccd3` |
| `--color-cyan-lightest` | `:root` | `#e7f2f4` |
| `--color-error` | `:root` | `#dc2020` |
| `--color-error-light` | `:root` | `#fceaea` |
| `--color-focus-inner` | `:root` | `var(--color-neutral-10)` |
| `--color-focus-outer` | `:root` | `#FFD337` |
| `--color-grape` | `:root` | `#ae3ec9` |
| `--color-grape-dark` | `:root` | `#9435ab` |
| `--color-grape-darker` | `:root` | `#7a2b8d` |
| `--color-grape-darkest` | `:root` | `#60226f` |
| `--color-grape-light` | `:root` | `#c678d9` |
| `--color-grape-lighter` | `:root` | `#dfb2e9` |
| `--color-grape-lightest` | `:root` | `#f7ecfa` |
| `--color-green` | `:root` | `#37b24d` |
| `--color-green-dark` | `:root` | `#2f9741` |
| `--color-green-darker` | `:root` | `#267d36` |
| `--color-green-darkest` | `:root` | `#1e622a` |
| `--color-green-light` | `:root` | `#73c982` |
| `--color-green-lighter` | `:root` | `#afe0b8` |
| `--color-green-lightest` | `:root` | `#ebf7ed` |
| `--color-indigo` | `:root` | `#4263eb` |
| `--color-indigo-dark` | `:root` | `#3854c8` |
| `--color-indigo-darker` | `:root` | `#2e45a5` |
| `--color-indigo-darkest` | `:root` | `#243681` |
| `--color-indigo-light` | `:root` | `#7b92f1` |
| `--color-indigo-lighter` | `:root` | `#b3c1f7` |
| `--color-indigo-lightest` | `:root` | `#eceffd` |
| `--color-info` | `:root` | `#017aad` |
| `--color-info-light` | `:root` | `#e5f5fc` |
| `--color-lime` | `:root` | `#74b816` |
| `--color-lime-dark` | `:root` | `#639c13` |
| `--color-lime-darker` | `:root` | `#51810f` |
| `--color-lime-darkest` | `:root` | `#40650c` |
| `--color-lime-light` | `:root` | `#9ecd5c` |
| `--color-lime-lighter` | `:root` | `#c7e3a2` |
| `--color-lime-lightest` | `:root` | `#f1f8e8` |
| `--color-neutral-0` | `:root` | `#ffffff` |
| `--color-neutral-1` | `:root` | `#f8f9fa` |
| `--color-neutral-10` | `:root` | `#101213` |
| `--color-neutral-2` | `:root` | `#f1f3f5` |
| `--color-neutral-3` | `:root` | `#e9ecef` |
| `--color-neutral-4` | `:root` | `#dee2e6` |
| `--color-neutral-5` | `:root` | `#ced4da` |
| `--color-neutral-6` | `:root` | `#adb5bd` |
| `--color-neutral-7` | `:root` | `#6a7178` |
| `--color-neutral-8` | `:root` | `#4f575e` |
| `--color-neutral-9` | `:root` | `#272b30` |
| `--color-orange` | `:root` | `#f76707` |
| `--color-orange-dark` | `:root` | `#d25806` |
| `--color-orange-darker` | `:root` | `#ad4805` |
| `--color-orange-darkest` | `:root` | `#883904` |
| `--color-orange-light` | `:root` | `#f99551` |
| `--color-orange-lighter` | `:root` | `#fcc29c` |
| `--color-orange-lightest` | `:root` | `#fef0e6` |
| `--color-pink` | `:root` | `#d6336c` |
| `--color-pink-dark` | `:root` | `#b62b5c` |
| `--color-pink-darker` | `:root` | `#96244c` |
| `--color-pink-darkest` | `:root` | `#761c3b` |
| `--color-pink-light` | `:root` | `#e27098` |
| `--color-pink-lighter` | `:root` | `#efadc4` |
| `--color-pink-lightest` | `:root` | `#fbebf0` |
| `--color-primary` | `:root` | `#1068eb` |
| `--color-primary-hover` | `:root` | `#295fd6` |
| `--color-primary-lightest` | `:root` | `linear-gradient(rgba(255, 255, 255, .9), rgba(255, 255, 255, .9))` |
| `--color-primary-selected` | `:root` | `rgba(20, 110, 245, .12)` |
| `--color-red` | `:root` | `#c92a2a` |
| `--color-red-dark` | `:root` | `#ab2424` |
| `--color-red-darker` | `:root` | `#8d1d1d` |
| `--color-red-darkest` | `:root` | `#6f1717` |
| `--color-red-light` | `:root` | `#d96a6a` |
| `--color-red-lighter` | `:root` | `#e9aaaa` |
| `--color-red-lightest` | `:root` | `#faeaea` |
| `--color-secondary` | `:root` | `#303d60` |
| `--color-success` | `:root` | `#29823b` |
| `--color-success-light` | `:root` | `#eaf3eb` |
| `--color-teal` | `:root` | `#087f5b` |
| `--color-teal-dark` | `:root` | `#076c4d` |
| `--color-teal-darker` | `:root` | `#065940` |
| `--color-teal-darkest` | `:root` | `#044632` |
| `--color-teal-light` | `:root` | `#52a58c` |
| `--color-teal-lighter` | `:root` | `#9cccbd` |
| `--color-teal-lightest` | `:root` | `#e6f2ef` |
| `--color-violet` | `:root` | `#7048e8` |
| `--color-violet-dark` | `:root` | `#5f3dc5` |
| `--color-violet-darker` | `:root` | `#4e32a2` |
| `--color-violet-darkest` | `:root` | `#3e2880` |
| `--color-violet-light` | `:root` | `#9b7fef` |
| `--color-violet-lighter` | `:root` | `#c6b6f6` |
| `--color-violet-lightest` | `:root` | `#f1edfd` |
| `--color-warning` | `:root` | `#e9a100` |
| `--color-warning-light` | `:root` | `#fdf6e5` |
| `--color-yellow` | `:root` | `#f59f00` |
| `--color-yellow-dark` | `:root` | `#d08700` |
| `--color-yellow-darker` | `:root` | `#ac6f00` |
| `--color-yellow-darkest` | `:root` | `#875700` |
| `--color-yellow-light` | `:root` | `#f8bc4c` |
| `--color-yellow-lighter` | `:root` | `#fbd999` |
| `--color-yellow-lightest` | `:root` | `#fef5e5` |
| `--font-bold` | `:root` | `700` |
| `--font-light` | `:root` | `300` |
| `--font-regular` | `:root` | `400` |
| `--font-semi-bold` | `:root` | `600` |
| `--font-size-base` | `:root` | `16px` |
| `--font-size-display` | `:root` | `36px` |
| `--font-size-h1` | `:root` | `32px` |
| `--font-size-h2` | `:root` | `28px` |
| `--font-size-h3` | `:root` | `26px` |
| `--font-size-h4` | `:root` | `22px` |
| `--font-size-h5` | `:root` | `20px` |
| `--font-size-h6` | `:root` | `18px` |
| `--font-size-s` | `:root` | `14px` |
| `--font-size-xs` | `:root` | `12px` |
| `--footer-height` | `:root` | `0px` |
| `--header-color` | `:root` | `#ffffff` |
| `--header-size` | `:root` | `56px` |
| `--header-size-content` | `:root` | `48px` |
| `--os-safe-area-bottom` | `:root` | `env(safe-area-inset-bottom)` |
| `--os-safe-area-left` | `:root` | `env(safe-area-inset-left)` |
| `--os-safe-area-right` | `:root` | `env(safe-area-inset-right)` |
| `--os-safe-area-top` | `:root` | `env(safe-area-inset-top)` |
| `--rating-size` | `.rating` | `16px` |
| `--rating-size` | `.rating.rating-medium` | `24px` |
| `--rating-size` | `.rating.rating-small` | `8px` |
| `--scrollable-area-height` | `[data-block="Interaction.ScrollableArea"] .ScrollableAreaContent` | `auto` |
| `--scrollable-area-width` | `[data-block="Interaction.ScrollableArea"] .ScrollableAreaContent` | `100%` |
| `--shadow-l` | `:root` | `0 6px 8px rgba(0, 0, 0, .1)` |
| `--shadow-m` | `:root` | `0 4px 6px rgba(0, 0, 0, .1)` |
| `--shadow-none` | `:root` | `none` |
| `--shadow-s` | `:root` | `0 2px 4px rgba(0, 0, 0, .1)` |
| `--shadow-xl` | `:root` | `0 8px 10px rgba(0, 0, 0, .1)` |
| `--shadow-xs` | `:root` | `0 1px 2px rgba(0, 0, 0, .1)` |
| `--side-menu-size` | `.desktop .layout-native.aside-visible, .tablet .layout-native.aside-visible, .desktop .layout-native.aside-expandable, .tablet .layout-native.aside-expandable` | `264px` |
| `--side-menu-size` | `:root` | `300px` |
| `--space-base` | `:root` | `16px` |
| `--space-l` | `:root` | `32px` |
| `--space-m` | `:root` | `24px` |
| `--space-none` | `:root` | `0` |
| `--space-s` | `:root` | `8px` |
| `--space-xl` | `:root` | `40px` |
| `--space-xs` | `:root` | `4px` |
| `--space-xxl` | `:root` | `48px` |

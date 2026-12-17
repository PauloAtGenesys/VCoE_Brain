# ADR 01 — Two Foundation modules plus a separate showcase app

Status: Accepted — pending team review (2026-12-16)
Feature: FLR-001

## Context
The new theme must be reusable like today's themes and business-agnostic. Today's themes mix styles, blocks, icons and business data.

## Decision
- `Flare_TH`: theme style sheet, layouts, fonts.
- `Flare_LIB`: blocks, icons, JavaScript.
- `FlareShowcase`: End-user sandbox app with the showcase screens, Dev only, never deployed.

## Consequences
- Matches os-standards (Foundation modules hold no screens) and TC-MOD-02 naming.
- Apps take a dependency on the theme and, if they use the blocks, on the library.
- A third module to maintain, but it is not deployed.

## Alternatives rejected
- One module with everything: couples styles to blocks, harder to reuse.
- Showcase inside the library: screens in a Foundation module.

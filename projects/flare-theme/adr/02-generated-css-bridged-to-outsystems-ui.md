# ADR 02 — CSS generated from token data and bridged to OutSystems UI variables

Status: Accepted — pending team review (2026-12-16)
Feature: FLR-001

## Context
Spark has ~177 colour tokens (light and dark), 27 text styles and many scales. Typing them by hand risks wrong values; the requirement is exact Spark values. OutSystems UI styles widgets through its own CSS variables.

## Decision
- Token values live in data files; a script generates the theme style sheet and a report of derived values.
- Spark tokens keep Spark's names (`--gse-<level>-...`). A bridge maps OutSystems UI variables to those tokens, so widgets follow the Spark look and the dark mode attribute.
- Component rules are hand-written only where the bridge is not enough; a checker rejects hex colours and unknown tokens in them.
- The CSS is applied to the module with `oml apply`, never pasted.

## Consequences
- Values are traceable and re-generable (rename of prefix or a corrected value is one run).
- Depends on OutSystems UI exposing the needed variables (risk R2, verified at S1).
- Build scripts are kept in `projects/flare-theme/tools/`.

## Alternatives rejected
- Hand-written CSS: error-prone for 177+ values.
- Overriding every OutSystems UI class without the bridge: far more CSS, dark mode needs duplicates.

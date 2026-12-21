# ADR 04 — Two applications: Flare Theme (reusable) and Flare Showcase (Dev only)

Status: Accepted — pending team review (2026-12-17)
Feature: FLR-001

## Context
The theme and library must be reusable by any app and must not depend on test content. The showcase and the reuse test need screens that should never reach other environments.

## Decision
- App "Flare Theme" = Flare_TH + Flare_LIB. Depends only on OutSystems UI. This is what gets deployed.
- App "Flare Showcase" = FlareShowcase (anonymous screens, Dev only). Depends on Flare Theme.
- FlareReuseTest is a sandbox proof that an empty app with only the theme set renders with Spark styles.

## Consequences
Consumers serve their own copy of the producer CSS, so every Flare_TH publish needs "refresh references" and a republish of each consumer. Deploy only the Flare Theme app.

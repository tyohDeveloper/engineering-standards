# Kotlin Binding (Draft Stub)

Status: Draft stub (ADR-0003). Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `platform-shell`. Applicability follows the `platform-shell` column in [coding-core.md](../coding-core.md); the rule matrix below is to be completed at that time.

## Purpose

Android shells for phones, tablets and Android-based laptops, delivered through the Play Store. No domain logic.

## Expected toolchain and mechanisms (proposed)

- ktlint, detekt; JUnit for port adapters.
- Same single typed message port as Swift (C-4, C-15).
- `Result`/sealed error types; no uncaught exceptions across the bridge (C-17).

## Rule matrix

To be completed. Until then, the `platform-shell` class column sets the minimum obligations.

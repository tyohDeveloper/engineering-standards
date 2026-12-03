# Haskell Binding (Draft Stub)

Status: Draft stub. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `application`. Applicability follows the `application` column in [coding-core.md](../coding-core.md); UI rules apply only where a VIEW exists.

## Purpose

Backends and standard-OS applications (Windows, macOS, Linux), mainly where a Haskell library is incorporated.

## Expected toolchain and mechanisms (proposed)

- GHC pinned (GHCup or Stack resolver); Cabal freeze file or Stack lockfile.
- HLint, Ormolu or Fourmolu; `-Wall -Werror` in CI; hspec or tasty with QuickCheck.
- Purity enforced by the type system: PURE modules have no `IO` in exported signatures (C-2, C-3 enforced-by-language).
- `Either` or `ExceptT` across role boundaries (C-17); partial functions (`head`, `fromJust`) prohibited outside tests.
- FFI imports in one module under the [memory-unsafe code rules](../components/memory-unsafe-code.md).

## Rule matrix

To be completed. Until then, the `application` class column sets the minimum obligations.

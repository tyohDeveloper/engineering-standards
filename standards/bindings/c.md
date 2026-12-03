# C Binding (Draft Stub)

Status: Draft stub. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `application`. First-party C is limited by [MU-2](../components/memory-unsafe-code.md): C is used to incorporate existing libraries, and first-party logic beyond a boundary adapter needs a recorded exception. The [memory-unsafe code rules](../components/memory-unsafe-code.md) apply in full.

## Purpose

Incorporating C libraries into backends and standard-OS applications (Windows, macOS, Linux), and WASM-compiled libraries for HTML5 targets.

## Expected toolchain and mechanisms (proposed)

- C17 or later, pinned in the build (MU-8); CMake or Meson; dependencies through vcpkg or Conan lockfiles, or vendored with a hash manifest (MU-15).
- GCC and Clang with the OpenSSF hardening set (MU-11); MSVC options as in the [C++ binding](cpp.md).
- clang-tidy `cert-*`, `bugprone-*`, `clang-analyzer-*`; Clang Static Analyzer (MU-9, MU-14); clang-format.
- ASan, UBSan, TSan, MSan test jobs (MU-12); libFuzzer harnesses (MU-13).
- Errors as return codes converted to typed results at the boundary (C-17, MU-5).

## Rule matrix

To be completed. Until then, the `application` class column and the MU rules set the minimum obligations.

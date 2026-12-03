# C++ Binding (Draft Stub)

Status: Draft stub. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `application`. First-party C++ is limited by [MU-2](../components/memory-unsafe-code.md): C++ is used to incorporate existing libraries, and first-party logic beyond a boundary adapter needs a recorded exception. The [memory-unsafe code rules](../components/memory-unsafe-code.md) apply in full.

## Purpose

Incorporating C++ libraries (graphics, numerics, neural inference, media) into backends and standard-OS applications (Windows, macOS, Linux), and WASM-compiled libraries for HTML5 targets.

## Expected toolchain and mechanisms (proposed)

- C++17 or later, pinned in the build (MU-8); CMake; vcpkg or Conan lockfiles (MU-15).
- GCC and Clang with the OpenSSF hardening set, plus `-D_GLIBCXX_ASSERTIONS` or `-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST` (MU-11).
- MSVC: `/W4 /WX /permissive- /sdl /GS /guard:cf`, linker `/DYNAMICBASE /HIGHENTROPYVA /NXCOMPAT /CETCOMPAT`; `/fsanitize=address` test job (MU-11, MU-12).
- clang-tidy `cert-*`, `cppcoreguidelines-*`, `bugprone-*`, `clang-analyzer-*`; Clang Static Analyzer (MU-9, MU-14); clang-format.
- ASan, UBSan, TSan, MSan test jobs (MU-12); libFuzzer harnesses (MU-13).
- RAII and smart pointers for ownership (MU-10); exceptions caught at the boundary and returned as `std::expected` or an equivalent result type (C-17, MU-5).
- Rust hosts use `cxx` for C++ boundaries (MU-17).

## Rule matrix

To be completed. Until then, the `application` class column and the MU rules set the minimum obligations.

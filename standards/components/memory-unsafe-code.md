# Memory-Unsafe Code Safety Rules

Status: Draft (branch `proposal/language-and-environment-scope`). Not normative until approved and released. Language-independent component rule set linked from the [coding core](../coding-core.md); the [C](../bindings/c.md) and [C++](../bindings/cpp.md) bindings state toolchain mechanisms only.

Rules are numbered `MU-n` and stable. They add to the core rules; they never weaken one. Departures are recorded under C-27 with the `MU-n` number.

## Adoption record fields

Each `memoryUnsafe` entry in `STANDARDS-ADOPTION.json` (schema version 2) carries:

| Field | Required | Values | Rule |
|---|---|---|---|
| `name` | always | Library or component name | MU-1 |
| `kind` | always | `library`, `first-party`, `unsafe-region` | MU-1, MU-2 |
| `language` | always | Language of the unsafe code | MU-1 |
| `boundary` | always | Path of the single boundary module | MU-3 |
| `isolation` | always | `out-of-process`, `wasm`, `os-sandbox`, `in-process` | MU-7 |
| `isolationReason` | when `in-process` | Why in-process use is acceptable | MU-7 |
| `source` | when `library` | Version and content hash, or lockfile entry | MU-15 |
| `exception` | when `first-party` | `EXCEPTIONS.md` entry | MU-2 |
| `standard` | when `first-party` and `language` is `c` or `cpp` | Language standard, for example `c17` or `c++20` | MU-8 |
| `reviewPaths` | always | Paths labeled for review | MU-18 |

## Scope

**MU-1 What counts as memory-unsafe code.** C and C++ source; C and C++ libraries linked or loaded by an application; and unsafe regions in otherwise memory-safe languages: Rust `unsafe` and `extern` blocks, JNI and the Java Foreign Function and Memory API, Kotlin/Native `cinterop`, Haskell FFI, Python C extensions and `ctypes`/`cffi`, Swift `Unsafe*` types. Check: the adoption record lists every memory-unsafe component in `memoryUnsafe` (omitted or empty when there are none); the hub validator checks each entry's fields; review confirms the list is complete.

## Use

**MU-2 Incorporate, do not author.** C and C++ are used to incorporate existing maintained libraries. New first-party logic is written in a memory-safe language, following [CISA and NSA guidance](https://www.cisa.gov/resources-tools/resources/memory-safe-languages-reducing-vulnerabilities-modern-software-development) to write new code in memory-safe languages. First-party C or C++ beyond the boundary adapter of MU-3 requires a recorded exception stating why no memory-safe option fits (performance measurement, platform requirement, or library ABI). Check: review; exception record.

**MU-3 One boundary per library.** Each incorporated library is reached through one boundary module that is a typed port (C-4) with one schema source (C-30). The boundary is the only code that sees the library's pointers, handles or types. Callers receive owned, validated values and typed results. Check: import or crate-graph rule in the host binding; review.

**MU-4 Ownership and lifetime are stated at the boundary.** Every boundary function documents who allocates, who frees, and how long each pointer stays valid. Memory allocated by the library is freed by the library. Check: review; leak detection under MU-11.

**MU-5 Failures do not cross the boundary uncontrolled.** C++ exceptions are caught at the boundary; `longjmp`, signals and `abort` paths are contained; error codes and `errno` become typed results (C-17). Check: boundary tests for every documented failure.

**MU-6 Sizes travel with buffers.** Every buffer crossing the boundary carries an explicit length. The boundary validates lengths, ranges and encodings before the call (C-15). Check: boundary tests with boundary and over-length values; fuzzing under MU-12.

**MU-7 Untrusted input is isolated.** A library that parses externally sourced data (files, network, user content) runs out of process, in a WASM sandbox, or with OS sandboxing where the delivery profile allows. In-process use is permitted with a recorded reason. Check: adoption record `memoryUnsafe[].isolation`; review.

## Writing C and C++

These rules apply to first-party C and C++, including boundary adapters written in C or C++.

**MU-8 Language level is pinned.** C17 or later; C++17 or later. The standard version is set in the build and recorded as `memoryUnsafe[].standard` (for example `c17`, `c++20`). Check: the hub validator requires the field on first-party C and C++ entries; the build configuration is checked by review.

**MU-9 Guideline baselines.** First-party code conforms to the rules (not the recommendations) of the [SEI CERT C Coding Standard](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/) or the [SEI CERT C++ Coding Standard](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/). C++ code also follows the bounds, type and lifetime sections of the [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines). [MISRA C:2025 and MISRA C++:2023](https://misra.org.uk/) are referenced for any component an application declares safety-critical. A rule that is not checked by a tool is listed in a named lint plan (C-19). Check: clang-tidy `cert-*`, `cppcoreguidelines-*`, `bugprone-*`, `clang-analyzer-*` in CI; review for the remainder.

**MU-10 Prohibited constructs.** In first-party code:
- No unbounded string or memory functions (`gets`, `strcpy`, `strcat`, `sprintf`, `vsprintf`, `scanf` without widths).
- No owning raw pointers, `new` or `delete` outside a resource type in C++; ownership uses RAII and `std::unique_ptr` or `std::shared_ptr`.
- No C-style casts in C++; `reinterpret_cast` and `const_cast` only inside the boundary adapter.
- No variable-length arrays; no `alloca`.
- No C variadic functions defined in first-party code.
- Pointer arithmetic only inside one named module per component.
- No reliance on undefined, unspecified or implementation-defined behavior without a recorded exception.

Check: clang-tidy and compiler diagnostics; review.

**MU-11 Hardened builds.** Shipped builds use the [OpenSSF Compiler Options Hardening Guide for C and C++](https://best.openssf.org/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.html) recommendations that the toolchain supports, including `-D_FORTIFY_SOURCE=3`, stack protection, PIE, full RELRO, non-executable stack, and standard-library hardening (`-D_GLIBCXX_ASSERTIONS` or `_LIBCPP_HARDENING_MODE_FAST`). Warnings are errors in CI (C-19); distributed source uses selective `-Werror=` per the guide. MSVC builds use the equivalent options listed in the C++ binding. Departures for performance are measured and recorded. Check: CI verifies the flag set from the build log or binary inspection.

## Verification

**MU-12 Sanitized tests.** The test suite of every memory-unsafe component, including boundary adapters, runs under [AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html) and [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html) in CI; [ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html) where threads are used; [MemorySanitizer](https://clang.llvm.org/docs/MemorySanitizer.html) where the toolchain supports it. Sanitizer findings block merge. Check: CI job per sanitizer.

**MU-13 Fuzzed boundaries.** Every boundary function that accepts externally sourced bytes has a fuzz harness ([libFuzzer](https://llvm.org/docs/LibFuzzer.html) or equivalent) built with sanitizers. CI runs each harness for a declared time budget; the seed corpus is committed; every crash becomes a regression test. Check: harness inventory against the boundary list; CI job.

**MU-14 Static analysis.** Clang Static Analyzer and the clang-tidy set of MU-9 run in CI and block merge. Check: CI job.

## Dependencies

**MU-15 Third-party libraries are pinned and built hardened.** Each library is pinned by version and content hash (vendored source or a lockfile from vcpkg or Conan), meets the C-24 maintenance bar, appears in the license inventory (C-26), and is built from source with the MU-11 flags where its build allows. Prebuilt binaries require a recorded reason. Check: lockfile or vendor manifest; license inventory.

**MU-16 Vulnerabilities are monitored.** Pinned C and C++ libraries are checked against a vulnerability database (for example OSV) in CI; a known exploited or critical vulnerability blocks release until patched or recorded under C-27 with an expiry. Check: CI job.

**MU-17 Boundary code is generated where a generator exists.** Bindings generated by `bindgen`, `cxx`, `jextract` or equivalent are never hand-edited; the generator is pinned and output is regenerated and diffed in CI (C-30). Check: CI diff.

## Process

**MU-18 Changes are flagged for review.** Every change touching memory-unsafe code or a boundary adapter is labeled and reviewed against this rule set. Check: CI label rule on the paths listed in the adoption record.

**MU-19 Exit path is recorded.** An application with first-party C or C++ records in its architecture document which components could move to a memory-safe language and the trigger for doing so, following the roadmap approach in [The Case for Memory Safe Roadmaps](https://www.cisa.gov/case-memory-safe-roadmaps). Check: architecture review.

## Applicability by host language

| Host | Boundary mechanism | Rules applied |
|---|---|---|
| Rust | `platform::ffi` module (RS-1), `bindgen` or `cxx` | MU-1–MU-7, MU-12–MU-19; MU-8–MU-11 for any C/C++ shim |
| Java / Clojure (JVM) | Foreign Function and Memory API or JNI in one module | MU-1–MU-7, MU-12, MU-13, MU-15–MU-19 |
| Kotlin | `cinterop` or JNI in one module | As JVM |
| Haskell | FFI imports in one module | MU-1–MU-7, MU-12, MU-13, MU-15–MU-19 |
| Python (tooling, analysis) | `cffi` or extension module in one module | MU-1, MU-3–MU-6, MU-15, MU-16 |
| Swift | `Unsafe*` confined to one module | MU-1, MU-3–MU-6, MU-15, MU-16 |
| TypeScript (browser) | WASM-compiled C/C++ through the WASM port | MU-1–MU-4, MU-6, MU-8–MU-17; WASM satisfies MU-7 |
| C / C++ application code | Under a recorded MU-2 exception | All |

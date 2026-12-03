# Memory-Unsafe Code Safety Rules

Status: Draft (branch `proposal/language-and-environment-scope`). Not normative until approved and released. Language-independent component rule set linked from the [coding core](../coding-core.md); the [C](../bindings/c.md) and [C++](../bindings/cpp.md) bindings state toolchain mechanisms only.

Rules are numbered `MU-n` and stable. They add to the core rules; they never weaken one. Departures are recorded under C-27 with the `MU-n` number.

## Adoption record fields

Each `memoryUnsafe` entry in `STANDARDS-ADOPTION.json` (schema version 2) carries:

| Field | Required | Values | Rule |
|---|---|---|---|
| `name` | always | Library or component name | MU-1 |
| `kind` | always | `library`, `boundary-adapter`, `first-party`, `unsafe-region` | MU-1, MU-2 |
| `use` | optional | `shipped` (default) or `unshipped`: a `library` used only by `tooling` or `analysis` code that is never shipped | MU-1b |
| `language` | always | Language of the unsafe code | MU-1 |
| `boundary` | unless `use` is `unshipped` | Path of the single boundary module | MU-3 |
| `isolation` | unless `use` is `unshipped` | `out-of-process`, `wasm`, `os-sandbox`, `in-process` | MU-7 |
| `isolationReason` | when `in-process` | Why in-process use is acceptable | MU-7 |
| `source` | when `library` | Version and content hash, or lockfile entry | MU-15 |
| `exception` | when `first-party` (not for `boundary-adapter`) | Exceptions document entry | MU-2 |
| `standard` | when `first-party` or `boundary-adapter` and `language` is `c` or `cpp` | Language standard, for example `c17` or `c++20` | MU-8 |
| `reviewPaths` | unless `use` is `unshipped` | Paths labeled for review | MU-18 |

## Scope

**MU-1 What counts as memory-unsafe code.** C and C++ source; C and C++ libraries linked or loaded by an application, including those compiled to WASM; and unsafe regions in otherwise memory-safe languages: Rust `unsafe` and `extern` blocks, JNI and the Java Foreign Function and Memory API, Kotlin/Native `cinterop`, Haskell FFI, Python C extensions and `ctypes`/`cffi`, Swift `Unsafe*` types. Check: the adoption record lists every memory-unsafe component in `memoryUnsafe` (omitted or empty when there are none); the hub validator checks each entry's fields; review confirms the list is complete.

**MU-1a The inventory unit.** `memoryUnsafe` has one entry per:
- C or C++ library the application incorporates directly: a declared dependency whose own code is C or C++, including a memory-safe wrapper package that bundles or compiles it (for example a Rust `-sys` crate, an npm package shipping a WASM build). The entry names the C or C++ library, not each wrapper;
- first-party C or C++ component, including boundary adapters;
- first-party unsafe region (`kind: unsafe-region`).

Not inventoried:
- Language runtimes and platform libraries: the C library, OS frameworks, the JVM, the Python interpreter, the JavaScript and WASM engines of a browser or OS webview, and the Swift and Kotlin runtimes. They are part of the platform the delivery profile assumes. On Linux this includes libraries supplied by the distribution and loaded dynamically (for example glibc, or OpenSSL from the system package); the same library vendored, statically linked or bundled with the application is incorporated and gets an entry.
- Separate services reached over a network or socket (for example a Postgres server). They are not linked or loaded into the application.
- Unsafe code inside a memory-safe dependency that exposes only a safe API (for example `unsafe` inside a Rust crate). It is covered by dependency monitoring (MU-16, C-26).
- Transitive C and C++ dependencies of an incorporated library. They are covered by MU-16 through the lockfile or vendor manifest; the entry for the directly incorporated library stands for them.

Check: review of the dependency manifest against the list.

**MU-1b Which rules reach which code.**

| Code | Rules |
|---|---|
| First-party C or C++ (`first-party`), and boundary adapters written in C or C++ (`boundary-adapter`) | All; only `first-party` needs the MU-2 exception |
| First-party unsafe regions | MU-3–MU-7, MU-12, MU-13, MU-17, MU-18 |
| Incorporated library built from source | MU-3–MU-7, MU-13, MU-15–MU-18; MU-11 flags where its build allows; MU-12 runs the application's boundary tests against the sanitized build |
| Incorporated library used prebuilt, including prebuilt WASM | MU-3–MU-7, MU-13, MU-15–MU-18 |
| Library used only by unshipped `tooling` or `analysis` code (`use: unshipped`), for example Python packages with C extensions such as NumPy, PyTorch or `uharfbuzz` | MU-15, MU-16; MU-7 only where the code parses untrusted input (files or network content from outside the project). MU-3–MU-6, MU-13 and MU-17–MU-18 do not apply: such code has no role rules (C-1–C-10) and does not ship. |

MU-8–MU-10 and MU-14 never apply to third-party source; the application does not rewrite or lint code it incorporates. A prebuilt library is verified by its pin and provenance (MU-15), not by rebuilding it. For WASM builds, the WASM sandbox satisfies MU-7 and replaces the native hardening flags of MU-11.

## Use

**MU-2 Incorporate, do not author.** C and C++ are used to incorporate existing maintained libraries. New first-party logic is written in a memory-safe language, following [CISA and NSA guidance](https://www.cisa.gov/resources-tools/resources/memory-safe-languages-reducing-vulnerabilities-modern-software-development) to write new code in memory-safe languages. A boundary adapter written in C or C++ (`kind: boundary-adapter`) needs no exception. First-party C or C++ beyond the boundary adapter of MU-3 (`kind: first-party`) requires a recorded exception stating why no memory-safe option fits (performance measurement, platform requirement, or library ABI). Check: review; exception record.

**MU-3 One boundary per library.** Each incorporated library is reached through one boundary module that is a typed port (C-4) with one schema source (C-30). The boundary is the only code that sees the library's pointers, handles or types. Callers receive owned, validated values and typed results. Check: import or crate-graph rule in the host binding; review.

**MU-4 Ownership and lifetime are stated at the boundary.** Every boundary function documents who allocates, who frees, and how long each pointer stays valid. Memory allocated by the library is freed by the library. Check: review; leak detection under MU-11.

**MU-5 Failures do not cross the boundary uncontrolled.** C++ exceptions are caught at the boundary; `longjmp` paths are contained; error codes and `errno` become typed results (C-17). A library whose documented failures terminate the process (`abort`, fatal signals, `exit`) cannot be contained in-process: it is isolated under MU-7, or its `isolationReason` records that such a failure ends the application and that persisted data stays consistent when it does (writes are transactional or atomic). Check: boundary tests for every documented non-terminating failure; review of the recorded acceptance.

**MU-6 Sizes travel with buffers.** Every buffer crossing the boundary carries an explicit length. The boundary validates lengths, ranges and encodings before the call (C-15). Check: boundary tests with boundary and over-length values; fuzzing under MU-12.

**MU-7 Untrusted input is isolated.** A library that parses externally sourced data (files, network, user content) runs out of process, in a WASM sandbox, or with OS sandboxing where the delivery profile allows. In-process use is permitted with a recorded reason. Check: adoption record `memoryUnsafe[].isolation`; review.

## Writing C and C++

These rules apply to first-party C and C++, including boundary adapters written in C or C++.

**MU-8 Language level is pinned.** C17 or later; C++17 or later. The standard version is set in the build and recorded as `memoryUnsafe[].standard`: for C `c17`, `c18`, `c23` or their `gnu` forms; for C++ `c++17`, `c++20`, `c++23`, `c++26` or their `gnu++` forms. Check: the hub validator requires the field on first-party C and C++ entries; the build configuration is checked by review.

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

**MU-11 Hardened builds.** Shipped builds use the [OpenSSF Compiler Options Hardening Guide for C and C++](https://best.openssf.org/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.html) recommendations that the toolchain supports, including `-D_FORTIFY_SOURCE=3`, stack protection, PIE, full RELRO, non-executable stack, and standard-library hardening (`-D_GLIBCXX_ASSERTIONS` or `-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST`). Warnings are errors in CI (C-19); distributed source uses selective `-Werror=` per the guide. MSVC builds use the equivalent options listed in the C++ binding. Departures for performance are measured and recorded. Check: CI verifies the flag set from the build log or binary inspection.

## Verification

**MU-12 Sanitized tests.** The test suite of first-party memory-unsafe code, including boundary adapters and unsafe regions, runs under [AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html) and [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html) in CI; [ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html) where threads are used; [MemorySanitizer](https://clang.llvm.org/docs/MemorySanitizer.html) where the toolchain supports it. Sanitizer findings block merge. Check: CI job per sanitizer.

**MU-13 Fuzzed boundaries.** Every boundary function that passes externally sourced bytes (files, network, user content) to unsafe code for parsing has a fuzz harness ([libFuzzer](https://llvm.org/docs/LibFuzzer.html) or equivalent), built with sanitizers where the build allows; for a prebuilt or WASM library the harness runs in the host language through the boundary (for example property-based tests). Bound query parameters and other values passed without parsing do not trigger this rule. CI runs each harness for a declared time budget; the seed corpus is committed; every crash becomes a regression test. Check: harness inventory against the boundary list; CI job.

**MU-14 Static analysis.** Clang Static Analyzer and the clang-tidy set of MU-9 run in CI and block merge. Check: CI job.

## Dependencies

**MU-15 Third-party libraries are pinned and built hardened.** Each library is pinned by version and content hash (vendored source or a lockfile from vcpkg or Conan), is assessed against the C-24 known-good bar (a miss is justified in one line), appears in the license inventory (C-26), and is built from source with the MU-11 flags where its build allows. Prebuilt binaries, including WASM builds shipped in a package, require a recorded reason and provenance: the upstream release or package it came from, and a checksum or signature published by upstream that matches the pinned hash. Check: lockfile or vendor manifest; license inventory.

**MU-16 Vulnerabilities are monitored.** Pinned C and C++ libraries, and their transitive C and C++ dependencies, are checked against a vulnerability database (for example OSV) in CI; a known exploited or critical vulnerability blocks release until patched or recorded under C-27 with an expiry. Check: CI job.

**MU-17 Boundary code is generated where a generator exists.** Bindings generated by `bindgen`, `cxx`, `jextract` or equivalent are never hand-edited; the generator is pinned and output is regenerated and diffed in CI (C-30). Check: CI diff.

## Process

**MU-18 Changes are flagged for review.** Every change touching memory-unsafe code or a boundary adapter is labeled and reviewed against this rule set. Check: CI label rule on the paths listed in the adoption record.

**MU-19 Exit path is recorded.** An application with first-party C or C++ records in its architecture document which components could move to a memory-safe language and the trigger for doing so, following the roadmap approach in [The Case for Memory Safe Roadmaps](https://www.cisa.gov/case-memory-safe-roadmaps). Check: architecture review.

## Applicability by host language

The table gives the boundary mechanism per host; the rules applied follow MU-1b by kind of code.

| Host | Boundary mechanism | Notes |
|---|---|---|
| Rust | `platform::ffi` module (RS-1), `bindgen` or `cxx` | A `-sys` crate that compiles C or C++ is an incorporated library built from source |
| Java / Clojure (JVM) | Foreign Function and Memory API or JNI in one module | MU-8–MU-11 for any first-party C/C++ shim |
| Kotlin | `cinterop` or JNI in one module | As JVM |
| Haskell | FFI imports in one module | As JVM |
| Python (tooling, analysis) | None for unshipped code; `cffi` or an extension module in one module if Python ever ships | Packages with C extensions are `use: unshipped` libraries (MU-1b): pinned (MU-15) and monitored (MU-16) |
| Swift | `Unsafe*` confined to one module | Unsafe regions |
| TypeScript (browser) | WASM-compiled C/C++ through the WASM port | WASM satisfies MU-7; first-party C/C++ compiled to WASM follows MU-8–MU-10 and MU-12 in a native test build |
| C / C++ application code | Under a recorded MU-2 exception | All |

### Worked examples

- Rust command-line tool that imports user-supplied SQLite files (for example another application's database) through `rusqlite` with the `bundled` feature. SQLite is an import reader here, not the `Store`, which stays in the Postgres dialect (profiles §3.2). One entry: `name: "SQLite (via rusqlite bundled)"`, `kind: library`, `language: c`, `boundary` the application's import adapter module, `source` the `Cargo.lock` entry for `libsqlite3-sys`, `isolation: in-process` with a reason (SQLite returns error codes rather than aborting on malformed files; see MU-5), or `out-of-process` if the reason cannot be given. Rules: MU-3–MU-7, MU-13 for the import path, MU-15–MU-18, MU-11 flags passed through the build where possible, MU-12 on the adapter tests. `rusqlite`'s own `unsafe` is not inventoried.
- TypeScript app using PGlite as its `Store`: one entry, `name: "PGlite (PostgreSQL)"`, `kind: library`, `language: c`, `boundary` the `Store` adapter module, `source` the lockfile entry and package checksum, `isolation: wasm`. Rules: MU-3–MU-7, MU-13 for dump or file import paths, MU-15 with provenance for the prebuilt WASM, MU-16–MU-18. The browser's WASM engine is not inventoried.

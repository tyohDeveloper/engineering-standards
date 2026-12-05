# Rust Binding (Draft Stub)

Status: Draft stub (ADR-0003). Not normative. Promoted to normative by an owner-approved release ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations. Entries marked "proposed" are starting points, not decisions.

Class: `application`, `platform-shell` (Tauri backend crates follow the platform-shell applicability column). `application` covers `os-app` native interfaces, `os-tool` programs, `backend-service` services and compute kernels.

## Expected toolchain (proposed)

- Edition 2024, stable toolchain pinned in `rust-toolchain.toml`.
- `cargo clippy -- -D warnings`, `cargo fmt --check`, `cargo test`, `cargo deny` (licenses and advisories), `cargo udeps` (unused dependencies).
- Boundaries: crates named for responsibility and mapped to roles in the role-mapping document; dependency direction enforced by `Cargo.toml` (a PURE-role crate depends on nothing with effects).
- Serialization: `serde` with `#[serde(deny_unknown_fields)]` at ports (C-15).
- WASM kernels: `wasm-bindgen` with typed-array interfaces only (profiles §3.8).
- Sanitizers (MU-12) for `unsafe` regions and FFI adapters: Rust sanitizers are unstable `-Z` flags ([Rust Unstable Book](https://doc.rust-lang.org/beta/unstable-book/compiler-flags/sanitizer.html)), so a separate CI job on a pinned nightly toolchain runs them. Pure-Rust `unsafe` regions run their tests under Miri or with `-Zsanitizer=address` (and `thread` where threads are used). FFI adapters run their boundary tests with the Rust side under `-Zsanitizer=address` and the C or C++ side built with AddressSanitizer and UndefinedBehaviorSanitizer (`-fsanitize=address,undefined`) from a toolchain whose sanitizer runtime is compatible with the Rust one; Rust has no UndefinedBehaviorSanitizer flag; Miri does not execute foreign code, so it is not a check for FFI. Shipped builds stay on the pinned stable toolchain.

## Rule matrix (proposed)

| Core | Status | Mechanism |
|---|---|---|
| C-1 | tool-checked | Crate-to-role mapping in the role-mapping document; module header comment for role |
| C-2 | enforced-by-language | Crate dependency graph; `pure` crates have no `std::fs`, `std::net`, `std::time` usage (clippy `disallowed_methods`) |
| C-3 | tool-checked | clippy `disallowed_types` / `disallowed_methods` for `SystemTime`, `Instant`, `rand::thread_rng`, env, fs, net in `pure` crates; `#![forbid(unsafe_code)]`. Cryptography (proposed, core [I/O](../coding-core.md#terms) list): a `clippy.toml` in each `pure` crate (Clippy reads the one nearest `CARGO_MANIFEST_DIR`, [Clippy configuration](https://doc.rust-lang.org/clippy/configuration.html)) adds `getrandom::getrandom`, `getrandom::fill`, `rand::random` and `rand::rngs::OsRng` to `disallowed-methods` and `disallowed-types`; `deny.toml` `[bans] deny` lists the cipher, signing and key-generation crates (for example `aes-gcm`, `chacha20poly1305`, `ed25519-dalek`, `ring`) with `wrappers` set to the effect and adapter crates allowed to depend on them directly ([cargo-deny bans](https://embarkstudios.github.io/cargo-deny/checks/bans/cfg.html)); key and nonce generation is covered by both. Review-checked until a Rust fixture runs in CI. Hashing over bytes passed in is pure, so hash crates such as `sha2` and `blake3` stay allowed. Explicit allocation (proposed, from 1.9.0.0): the same `clippy.toml` adds `std::boxed::Box::new` and `std::vec::Vec::with_capacity` to `disallowed-methods`, a sign of impurity (coding core, Pure function); a kept call carries `#[allow(clippy::disallowed_methods)] // pure: <reason>` |
| C-4 | enforced-by-language | Traits in a `ports` module; implementations in `platform` crates; generics or `dyn` injection |
| C-51 | review-checked | Data I/O port traits are `async` where the target has an async runtime; a synchronous port, such as one on a target with no runtime or a command-line read of its inputs, is listed under C-51 in the architecture document with its reason |
| C-5 | review-checked | |
| C-6 | tool-checked | One `pub` item per module in `pure` crates, checked by a small script until a clippy lint exists |
| C-7 | review-checked | |
| C-8 | enforced-by-language | `&mut` access to state only inside the `state` crate; other crates receive `&` |
| C-9 | enforced-by-language | Ownership and borrowing; additional rule: no `Cell`/`RefCell`/`Mutex` in `pure` crates |
| C-10 | tool-checked | Tests named `scope_*` |
| C-11 | tool-checked | clippy `too_many_lines` (20 for `pub` fns, BL-1), `too_many_arguments` (4) |
| C-12 | review-checked | BL-3 role limits; clippy has no file-length lint |
| C-13 | tool-checked | clippy `cognitive_complexity` |
| C-14 | tool-checked | Data files validated by a build script or `include_str!` plus schema test |
| C-15 | tool-checked | `serde` `deny_unknown_fields`; `schema_version` field required |
| C-16 | tool-checked | Mandated crates recorded in `.architecture-bindings.json` (`uuid` v7, `time` or `jiff` with UTC storage) |
| C-17 | enforced-by-language | `Result<T, E>` with `thiserror`; `#![deny(clippy::unwrap_used, clippy::expect_used, clippy::panic)]` outside `main` and tests |
| C-18 | tool-checked where a VIEW exists | Mandatory for an `os-app` interface written in Rust: identifiers map to the toolkit's accessibility or automation identifiers (VW-2) and tests reference them (VW-3). Not applicable to kernels, Tauri backend crates, `os-tool` and `backend-service`, which have no VIEW |
| C-19 | CI | fmt, clippy, test, deny, udeps |
| C-20 | tool-checked | `#![deny(dead_code)]`, `cargo udeps` |
| C-21 | tool-checked | WASM size recorded and checked (`twiggy` or file-size script) |
| C-22 | review-checked | `cargo llvm-cov` threshold 90% on `pure` and `state` |
| C-23 | tool-checked | C-3 mechanisms; injected clock trait |
| C-24 | review-checked | |
| C-25 | application check or review | Command in `checks[]` comparing `.architecture-bindings.json` with `Cargo.toml` |
| C-26 | tool-checked | `cargo deny` |
| C-27 | application check or review | Command in `checks[]` matching `#[allow]` attributes to the exceptions document |
| C-28 | review-checked | |
| C-29 | validator + review | |

## Rust-specific rules (proposed)

- **RS-1** `unsafe` is forbidden outside a named `platform::ffi` module, declared in `memoryUnsafe` as `kind: unsafe-region` (MU-1a). The module follows the [memory-unsafe code rules](../components/memory-unsafe-code.md).
- **RS-2** Panics are not an error-handling path; `unwrap`/`expect` only in tests and build scripts.
- **RS-3** Shared mutable state uses `Arc<Mutex<T>>` or `RwLock` placed in `state` or `platform` crates only; `pure` crates take and return owned or borrowed values.
- **RS-4** Kernels expose `&[f64]` / `&mut [f64]` (or integer equivalents) and return `Result`; no allocation hidden behind the interface unless declared.
- **RS-5** Numerical precision and determinism are declared in the kernel's doc comment and tested with fixed inputs.

## Compute notes (proposed)

- A portable WebGPU implementation (for example `wgpu`) is the default native `Compute` backend; vendor APIs are recorded substitutions ([compute components](../components/compute.md) CK-5).
- Kernels follow RS-4 and RS-5 plus CK-3 and CK-4.

## Interoperability with the TypeScript binding

- The WASM boundary is a port (C-4). TypeScript treats the kernel as PLATFORM-PURE; Rust treats the host as PLATFORM-AMBIENT.
- Shared schemas follow [portability](../portability.md) PT-2: JSON Schema is the source; Rust types and Zod validators are generated from it or tested against it, so C-15 holds on both sides.

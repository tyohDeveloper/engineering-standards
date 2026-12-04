# Shared Standards Orientation

Status: navigation. Authority: the tagged hub release (ADR-0004). Where a summary here or in `architecture.md` or `coding.md` differs from a normative document, the normative document governs. Source snapshots are historical evidence only.

## Index

This table is the one list of standards pages. `tools/validate.mjs` checks that it names every page under `standards/` exactly once, and that each page's own `Status:` line begins with the status word given here. The status words are:

- `normative`: binds an application that pins the release;
- `advisory`: part of the release, but every rule is a recommendation;
- `draft`: not normative until promoted by an owner-approved release;
- `navigation`: a summary; the normative pages govern where they differ.

| Page | Status | Content |
|---|---|---|
| [Coding core](coding-core.md) | normative | Language-independent rules `C-1`–`C-51` and standing variants `SV-n`, each with its check requirement (from 1.0.0.0, ADR-0003). |
| [Baseline rules](baseline-rules.md) | normative | `BL-1`–`BL-7`: the v2.2 baseline rules the standards depend on and don't restate: function and file length, one export per file, UI identifiers, exceptions, application versions, authority and mandated bindings (from 1.5.0.0, D-1). |
| [TypeScript binding](bindings/typescript.md) | normative | TypeScript mechanisms for the coding core (from 1.0.0.0). |
| [Python binding](bindings/python.md), class `tooling` | normative | `uv`-locked toolchain, gate commands and rule matrix; tested by `tests/python-rules/` (from 1.8.0.0). Class `analysis` stays draft. |
| [SQL binding](bindings/sql.md), class `schema` | normative | Drift check, PGlite replay, `sqlfluff` and rule matrix; tested by `tests/sql-rules/` (from 1.8.0.0). |
| [Rust](bindings/rust.md), [Swift](bindings/swift.md), [Kotlin](bindings/kotlin.md), [Clojure](bindings/clojure.md) (JVM), [ClojureScript](bindings/clojurescript.md), [Java](bindings/java.md), [Haskell](bindings/haskell.md), [C](bindings/c.md), [C++](bindings/cpp.md), [R](bindings/r.md) bindings, and Python class `analysis` | draft | Stubs; until promotion the class column of the coding core sets the minimum obligations. Bindings declare a language class (application, platform-shell, tooling, analysis, schema). |
| [Delivery profiles](profiles.md) | normative | Seven declared dimensions, state classes, value-bound rules, platform ports (from 1.0.0.0, ADR-0002). |
| [Durable datastore classification](durable-state-model.md) | normative | Four datastore access classes and their guarantees (from [1.1.0.0](../releases/1.1.0.0.md)). |
| [Artifact contract](artifact-contract.md) | normative | Single-file polyglot shape, six verification assertions, minifier configuration, test-ID manifest (from 1.0.0.0). |
| [Portability](portability.md) | normative | `PT-1`–`PT-16`: language-neutral schemas, shared conformance fixtures, declared value semantics, porting with an equivalence gate (from 1.2.0.0). |
| [Views and accessibility](views-and-accessibility.md) | normative | `VW-1`–`VW-6` and `AX-1`–`AX-10`, targeting WCAG 2.2 AA (from 1.2.0.0). |
| [Memory-unsafe code](components/memory-unsafe-code.md) | normative | `MU-1`–`MU-19` for C, C++ and unsafe regions in other languages (from 1.2.0.0). |
| [Compute and rendering](components/compute.md) | normative | `CK-1`–`CK-11` with sections `NN`, `GR`, `VC`, `TP` (from 1.2.0.0). |
| [Hosted LLM services](components/llm-services.md) | normative | `LM-1`–`LM-15` for the provider-neutral `LanguageModel` port (from 1.2.0.0). |
| [Expert-system components](components/expert-systems.md) | draft | Written when an expert system is needed. |
| [Personal data](personal-data.md) | normative | `PD-1`–`PD-5`: inventory, export, deletion, retention and logs, for `authenticated` applications and any that hold other people's personal data (from 1.6.0.0, D-9). |
| [Knowledge records](knowledge-records.md) | advisory | `KR-1`–`KR-16` for requirements, decisions, questions, issues and topic pages (from 1.4.0.0, ADR-0007; KR-16 from 1.4.1.0). |
| [Architecture](architecture.md) | navigation | Roles, determinism, datastore ownership, authority. |
| [Coding](coding.md) | navigation | Decomposition, responsibility naming, testing, libraries, repository conventions. |

The v2.2 baseline is history ([source snapshots](../docs/history/sources/README.md)); the rules the standards still take from it are the [baseline rules](baseline-rules.md). Process is in [authority governance](../governance/authority-and-release.md).

## Durable datastore architecture

- [Durable datastore concurrency classification](durable-state-model.md): normative, owner-approved architectural standard in [policy 1.1.0.0](../releases/1.1.0.0.md), centered on four datastore access classes and the guarantees an application/system must provide and may rely on. This is hub-authored normative policy, not an imported-summary document. Ownership, browser-local binding, and processing exclusion are supporting architectural clarifications; illustrations are non-normative. Existing profile vocabulary and application adoption records are unchanged.

The companion wiki pages for target profiles (standalone HTML5, hosted Postgres, native wrappers, localization, data layer) were exported verbatim on 2026-10-30 to `docs/history/sources/source-snapshots/programming-wiki/` and reconciled in [the wiki reconciliation](../docs/history/wiki-reconciliation.md) (history); [Delivery profiles](profiles.md), [coding core](coding-core.md) and [artifact contract](artifact-contract.md) are the hub-side statements. Authority transfer is ADR-0004, effective at tag `standards-1.0.0.0`.

# Shared Standards Orientation

This page is a navigation aid. Authority: the tagged hub release (ADR-0004). Where a summary here or in `architecture.md` or `coding.md` differs from a normative document, the normative document governs. Source snapshots are historical evidence, except for the baseline sections that normative documents cite by number.

- [Architecture](architecture.md): roles, determinism, datastore ownership, authority.
- [Coding](coding.md): decomposition, responsibility naming, testing, libraries, repository conventions.
- [Source snapshots](../docs/history/sources/README.md) (non-normative history): complete imported documents, including application-specific material.
- [Coding core](coding-core.md) (normative from 1.0.0.0, ADR-0003): language-independent rules `C-1`–`C-49`, each with its check requirement.
- [Bindings](bindings/): [TypeScript](bindings/typescript.md) (normative from 1.0.0.0, extracted from the baseline); draft stubs for [Rust](bindings/rust.md), [Swift](bindings/swift.md), [Kotlin](bindings/kotlin.md), [Clojure](bindings/clojure.md) (JVM), [ClojureScript](bindings/clojurescript.md), [Java](bindings/java.md), [Haskell](bindings/haskell.md), [C](bindings/c.md), [C++](bindings/cpp.md), [Python](bindings/python.md), [R](bindings/r.md) and [SQL](bindings/sql.md). Bindings declare a language class (application, platform-shell, tooling, analysis, schema) that sets rule applicability.
- [Memory-unsafe code](components/memory-unsafe-code.md) (normative from 1.2.0.0): component rules `MU-1`–`MU-19` for C, C++ and unsafe regions in other languages, applied by every binding that crosses into native code.
- [Compute and rendering components](components/compute.md) (normative from 1.2.0.0): shared rules `CK-1`–`CK-11` for neural networks, graphics, vector compute and tuple processing, with sections `NN`, `GR`, `VC`, `TP`; open standards preferred.
- [Expert-system components](components/expert-systems.md) (draft stub): written when an expert system is needed; Clara Rules named as a candidate to revisit.
- [Portability](portability.md) (normative from 1.2.0.0): rules `PT-1`–`PT-16` for moving between languages and runtimes: language-neutral schemas, shared conformance fixtures, declared value semantics, and a porting procedure with an equivalence gate.
- [Hosted LLM services](components/llm-services.md) (normative from 1.2.0.0): rules `LM-1`–`LM-14` for the provider-neutral `LanguageModel` port; Perplexity first.
- [Views and accessibility](views-and-accessibility.md) (normative from 1.2.0.0): view rules `VW-1`–`VW-6` for web and native interfaces and accessibility rules `AX-1`–`AX-10`, targeting WCAG 2.2 AA.
- [Artifact contract](artifact-contract.md) (accepted, imported from the companion page): single-file polyglot shape, six verification assertions, minifier configuration, test-ID manifest.
- [Delivery profiles](profiles.md) (normative from 1.0.0.0, ADR-0002): seven declared dimensions, state classes, value-bound rules, platform ports.
- [Knowledge records](knowledge-records.md) (normative from 1.4.0.0, ADR-0007): rules `KR-1`–`KR-15` for requirements, decisions, questions, issues and topic pages: one source of truth, references by semantic name, decisions as a DAG, two-layer priorities; `KR-16` decision changelogs (proposed for 1.4.1.0).
- [Authority governance](../governance/authority-and-release.md): authority and release requirements.

## Durable datastore architecture

- [Durable datastore concurrency classification](durable-state-model.md): normative, owner-approved architectural standard in [policy 1.1.0.0](../releases/1.1.0.0.md), centered on four datastore access classes and the guarantees an application/system must provide and may rely on. This is hub-authored normative policy, not an imported-summary document. Ownership, browser-local binding, and processing exclusion are supporting architectural clarifications; illustrations are non-normative. Existing profile vocabulary and application adoption records are unchanged.

Target profiles such as standalone HTML5, hosted Postgres, native wrappers, localization, and data-layer policy are referenced by the baseline but have not yet been exported from the companion wiki pages. The companion pages were exported verbatim on 2026-10-30 to `docs/history/sources/source-snapshots/programming-wiki/` and reconciled in [the wiki reconciliation](../docs/history/wiki-reconciliation.md) (history); [Delivery profiles](profiles.md), [coding core](coding-core.md) and [artifact contract](artifact-contract.md) are the hub-side statements. Authority transfer is ADR-0004, effective at tag `standards-1.0.0.0`.

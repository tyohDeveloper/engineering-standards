# Clojure Binding (Draft Stub)

Status: Draft stub (ADR-0003). Not normative. Becomes a proposed binding when the first component in this language is adopted.

Class: `application`. Applicability follows the `application` column in [coding-core.md](../coding-core.md); the rule matrix below is to be completed at that time.

## Purpose

JVM Clojure for backends and standard-OS applications (Windows, macOS, Linux), where immutable data and REPL development are the better fit. ClojureScript has its own [binding](clojurescript.md). Expert-system components use [Clara Rules](https://github.com/oracle-samples/clara-rules) under the [expert-system rules](../components/expert-systems.md); the JVM may build sessions at run time from validated rule data (ES-9).

## Expected toolchain and mechanisms (proposed)

- Clojure CLI (`deps.edn`) with pinned dependency versions; clj-kondo, cljfmt; `clojure.test` or `kaocha`.
- Native access through the JVM Foreign Function and Memory API in one namespace, under the [memory-unsafe code rules](../components/memory-unsafe-code.md).
- Roles mapped to namespaces in the role-mapping document (C-1); clj-kondo `:discouraged-namespace` for effect namespaces in PURE (C-2, C-3).
- Boundaries validated with Malli or spec; `:schema-version` key in documents (C-15).
- Atoms/refs confined to STATE namespaces (C-8); persistent data structures satisfy C-9 natively.
- Failures as data (`{:ok ...}`/`{:error ...}`) across role boundaries; no `throw` out of PURE (C-17).
- clj-kondo `:unused-public-var` for C-20.

## Rule matrix

To be completed. Until then, the `application` class column sets the minimum obligations.

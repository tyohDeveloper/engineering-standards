# ClojureScript Binding (Draft Stub)

Status: Draft stub. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations. Split from the [Clojure binding](clojure.md), which now covers the JVM only.

Class: `application`.

## Purpose

Application code for HTML5 targets (single-file and hosted-web), alone or alongside TypeScript.

## Expected toolchain and mechanisms (proposed)

- shadow-cljs with advanced compilation; npm dependencies through the TypeScript toolchain's lockfile.
- clj-kondo, cljfmt; `cljs.test` run in a headless browser.
- Roles mapped to namespaces in the role-mapping document (C-1); clj-kondo `:discouraged-namespace` for effect namespaces in PURE (C-2, C-3).
- Boundaries validated with Malli; `:schema-version` key in documents (C-15).
- Atoms confined to STATE namespaces (C-8); persistent data structures satisfy C-9 natively.
- Failures as data across role boundaries (C-17).
- Size: delivered bundle measured against the recorded baseline (C-21); the ClojureScript runtime is part of that baseline, not a per-library addition.
- Artifact contract and single-file rules apply as for TypeScript (profiles §3.1).

## Rule matrix

To be completed. Until then, the `application` class column sets the minimum obligations.

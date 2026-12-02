# Expert-System Components (Draft Stub)

Status: Draft stub. Not normative. Becomes a proposed rule set when an application needs an expert system. Expert systems are considered unlikely.

## Purpose

Rule bases with an inference engine that derives conclusions from facts.

## Candidate engine

[Clara Rules](https://github.com/oracle-samples/clara-rules) (forward-chaining production rules, Clojure and ClojureScript, Apache-2.0) is the engine the owner last knew as the best fit. That knowledge is several years old. Before adoption, revisit the engine choice: current alternatives, maintenance, and the C-24 bar. At drafting (2026-12-02), Clara's last release was 0.24.0 (2024-04-21), which does not meet the 12-month release requirement.

## Expected topics (to be written at first use)

- Rule bases as PURE modules; the engine session or working memory as a value; effects performed by CONTROLLER from query results.
- Facts typed and validated at insertion; time and randomness entered as facts (C-3, C-15).
- Truth maintenance as the default; conclusions independent of firing order; priority used only for declared conflicts.
- Queries as the output contract (C-4, C-30); rule parameters as DATA (C-14); citations for non-obvious rules (C-49).
- Termination limits, explainability of conclusions, and persisting facts rather than engine state.
- Testing: positive and negative tests per rule, scenario fixtures as data, order-independence properties, truth-maintenance, conflict and dead-rule checks, performance baseline.

A fuller Clara-specific draft is in branch history at commit `da2e25e` for reference when this stub is revisited.

# Expert-System Components

Status: Draft (branch `proposal/language-and-environment-scope`). Not normative until approved and released. Language-independent component rule set linked from the [coding core](../coding-core.md); Clara Rules mechanisms are given where the rule needs them. Bindings add short notes only.

Rules are numbered `ES-n` (engine and rule base) and `ET-n` (testing). They add to the core rules and never weaken one. Departures are recorded under C-27.

## Engine choice

[Clara Rules](https://github.com/oracle-samples/clara-rules) is the default engine for Clojure and ClojureScript. It is a forward-chaining production-rule engine, licensed Apache-2.0, that runs on both platforms. Another engine is a recorded choice with its reason in the application's architecture document.

Library status at drafting (2026-12-02): the last release is 0.24.0, tagged 2024-04-21; the repository's most recent commit is 2026-04-28. This does not meet the C-24 bar of a release within 12 months. Adopting it requires a C-27 exception with owner and review date, or a new upstream release before adoption.

## Engine and rule base

**ES-1 Scope.** An expert-system component is a rule base plus an inference engine that derives conclusions from facts. Check: the role-mapping document lists each rule base.

**ES-2 Rule bases are PURE; the session is a value.** Rule namespaces have no I/O, clock, randomness or mutable state in conditions, tests or actions (C-3). A Clara session is an immutable value: CONTROLLER creates it, inserts facts, fires rules and queries results; STATE holds the session or the facts that rebuild it. Check: the binding's PURE import rules applied to rule namespaces; clj-kondo `:discouraged-var` for effectful functions in them.

**ES-3 Actions only change working memory.** A rule's right-hand side calls only `insert!`, `insert-all!` and, where ES-5 allows, `insert-unconditional!`, `insert-all-unconditional!` and `retract!`. Effects that result from conclusions (messages, writes, UI) are performed by CONTROLLER after reading query results. Check: review; a lint rule over right-hand-side forms.

**ES-4 Facts are typed and validated at insertion.** Fact types are declared as records or as maps resolved through `:fact-type-fn`. Facts from outside the process are validated (Malli) before insertion (C-15). Time is a fact or a parameter, never read inside a rule (C-3, C-23). Check: boundary tests; review.

**ES-5 Truth maintenance is the default.** Conclusions are inserted logically (`insert!`), so they are withdrawn when their support goes. Unconditional insertion and `retract!` are permitted only for declared cases such as consuming one-shot events, each listed in the rule's docstring with its reason. Check: review against the docstring list; ET-4.

**ES-6 Conclusions do not depend on firing order.** A rule base produces the same query results for any insertion order and batching of the same facts. Salience and activation groups are used only for declared conflict resolution, each with a docstring stating the conflict and the reason. Check: ET-3 and ET-6.

**ES-7 Queries are the output contract.** Results leave the session only through named queries (`defquery`). Query results are the port contract (C-4) with one schema source (C-30). CONTROLLER and VIEW never read session internals. Check: review; ET-8.

**ES-8 Knowledge is single-sourced, parameters are DATA.** Each inference is written once (C-5). Thresholds, tables and other domain parameters are DATA under C-14, entering as facts or session inputs, not literals in rules. Non-obvious rules and parameters cite a source (C-49). Check: review; the C-14 data checks.

**ES-9 Rules as data are validated and compiled ahead of time where required.** Rules may be authored in the Clara DSL (code) or as production data structures (data). Data-authored rules carry `schemaVersion`, are validated before compilation, and are versioned with the rule base. ClojureScript cannot build sessions at run time (`mk-session` needs `eval`); its sessions are compiled at build time with `defsession`, so ClojureScript editions cannot load new rules at run time. Check: build-time schema validation; review.

**ES-10 Rules are named, documented and small.** Every rule and query has a stable name and a docstring stating its intent in one sentence. One rule makes one inference. The default limits are six conditions per rule and boolean nesting depth three, unless the binding sets others (C-11, C-13 analogs). Check: clj-kondo or a custom check on rule forms.

**ES-11 Inference terminates.** Every session used in tests and debug builds fires under `clara.tools.loop-detector/with-loop-detection` with a declared maximum cycle count. Production builds declare whether loop detection stays on and the action taken at the limit. Check: test fixtures; review.

**ES-12 Conclusions are explainable.** Where a conclusion drives a user-visible decision, the application can show the rules and facts that produced it, using `clara.tools.inspect` (`inspect`, `explain-activations`) or the fact graph (`clara.tools.fact-graph`). Check: a test that the explanation names the expected rules.

**ES-13 Persist facts, not sessions.** The durable record is the input facts plus the rule-base version; sessions are rebuilt by re-firing. Serializing session state (`clara.rules.durability`) requires a recorded reason, and the serialized state is invalid for any other rule-base version. Check: review; a version check on load.

**ES-14 The rule base is versioned.** The rule base carries a version that changes with any rule or parameter change. Persisted conclusions record the version that produced them. Check: release checklist; a test that the version constant matches the changelog.

**ES-15 Session compilation cost is controlled.** Sessions are compiled once (`defsession`, or `mk-session` with `:cache`) and reused as the immutable starting value. Performance claims are measured on fixed fact sets (as CK-11). Check: ET-12.

## Testing

**ET-1 Every rule has positive and negative tests.** For each rule: at least one test where it fires and one where a near-miss fact set does not fire it. Test names carry the rule name (C-22). Check: a test inventory against the rule list.

**ET-2 Scenarios are data fixtures.** Scenario tests are given facts and expected query results, stored as data files (EDN, or JSON with `schemaVersion`) so they can be reused by another implementation of the same rule base. Check: the fixture schema test.

**ET-3 Order and batching independence is property-tested.** A property test (test.check) re-runs scenarios with shuffled insertion order and with insertions split across several `fire-rules` calls, and asserts identical query results. Check: CI.

**ET-4 Truth maintenance is tested.** For each logically derived conclusion, a test retracts a supporting fact and asserts that the conclusion is withdrawn. Each ES-5 unconditional case has a test showing the intended persistence. Check: CI.

**ET-5 Termination is asserted.** All test sessions use ES-11 loop detection with the declared maximum; reaching the limit fails the test. Check: shared test fixture.

**ET-6 Conflicts are tested.** Each use of salience or activation groups has a test that creates the conflict and asserts the declared resolution. Check: a test inventory against salience and activation-group uses.

**ET-7 No dead rules.** Every rule fires in at least one test, measured with `clara.tools.tracing` (`with-tracing`, `get-trace`) or inspection; a rule that never fires fails CI (C-20). Check: a coverage step over the test run.

**ET-8 Query results match their schema.** Every query's results are validated against the published schema in tests (C-15, C-30). Check: CI.

**ET-9 Invariants are property-tested.** Declared invariants (for example, no two mutually exclusive conclusions together, or every recommendation has a supporting fact) are tested with generated fact sets. Check: CI.

**ET-10 Every defect adds a scenario.** A fixed defect adds the failing fact set as an ET-2 fixture. Check: PR checklist.

**ET-11 Shared rules run on both platforms.** Rule namespaces written as `.cljc` run their tests on the JVM and in ClojureScript. Check: CI jobs for both.

**ET-12 Performance has a baseline.** Fixed large fact sets are benchmarked against a recorded baseline with a regression threshold, as C-21 does for size. Check: CI or release checklist.

**ET-13 Tests are deterministic.** Time and randomness enter as facts or parameters; generated tests record their seeds (C-23). Check: the C-3 lint rules applied to test helpers.

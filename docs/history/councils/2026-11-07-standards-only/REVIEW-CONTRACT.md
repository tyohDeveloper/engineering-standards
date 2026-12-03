# Standards-only council review contract

Date: November 7, 2026. The owner authorized a model council using the proposed rubric and then explicitly clarified that the object of review is the standards themselves, not the repositories using them. Application audits must wait until standards gaps are addressed.

## Review question

Do the standards themselves have contradictions, missing obligations within their declared goals, unclear applicability, unsafe prescribed behavior, unjustified restrictions, or verification mechanisms that cannot establish the properties they claim?

Produce a standards issue register and precise proposed corrections. Do not audit application implementation, infer application compliance, or recommend application fixes.

## Frozen inputs

- `policy/`: engineering-standards release `standards-1.0.1.1`, commit `9f00458c2f11e8e057dc987b926b4cf1ec4db43e`.
- `rubric.md`: proposed rubric in PR #15 at `1225fc18d68c4d98e230707f12a6dad2b94e87b0`, used for this review only.
- `release-tag-receipts.txt`: tag/merge metadata for interpreting historical status statements.

Read the rubric fully and apply it subject to this narrower user-approved scope. The input manifest is the complete frozen policy tree, with the exclusions below.

## Scope and exclusions

Review the core, architecture and coding orientation, profiles, bindings, artifact contract, authority and versioning governance, review procedures, generic templates, ADR rationale, and standards-owned validator/tests.

Imported historical source snapshots may be read as policy evidence where a normative document delegates to them. Treat them as standards text, not as evidence about an application's implementation.

Do not read or evaluate actual application adoption records (`policy/adoption/*.json`), other repositories, application source, older council reports, previous experiments, or the previous review directory. Do not use facts about existing applications as grounds for a finding. `policy/adoption/README.md` is allowed because it defines the general adoption process.

Draft lifecycle design and provider field guides are excluded from the verdict. Missing future lifecycle artifacts are not a gap in the currently adopted architecture/coding standards unless those standards explicitly promise that behavior.

## What qualifies as a standards finding

A finding must identify a defect in the specification or its declared verification contract that exists independently of any application's implementation. Demonstrate it using exact clauses and a minimal synthetic example, countermodel, incompatible requirement set, or missing decision path.

- **Contradiction:** Two applicable governing obligations require incompatible outcomes, with no resolving precedence or exception path.
- **Omission:** A concrete failure within a stated standards goal is allowed because a necessary obligation is absent. Explain why the failure belongs in shared policy rather than application requirements.
- **Ambiguity:** Two reasonable implementers can reach materially different decisions from the same policy and synthetic facts.
- **Unsafe recipe:** Faithfully following a prescribed algorithm can violate a stated guarantee.
- **Verification mismatch:** The named mechanism cannot establish the property the standard labels as checked. Test the mechanism on standalone synthetic fixtures where feasible.
- **Proportionality:** Show a concrete standards-level cost/benefit conflict against declared goals. Do not equate a strict rule or an available exception with a defect merely because another design is possible.

“An application lacks the required checker” is not a standards finding if the policy clearly requires the checker. “No implementation exists yet” is not automatically a standards gap. The hub validator explicitly has a limited structural role: do not fault it for failing to certify application behavior it never promises to certify.

An exception path must be considered before claiming requirements are impossible. A standing binding, a policy-defined profile variant, and a temporary implementation exception need not have the same lifecycle. Distinguish historical ADR text from current governing requirements; confirm exact quotations and table structure before alleging textual defects.

## Method

Three fresh independent reviewers: Claude Fable 5.1, Claude Opus 5.5, Claude Sonnet 5.5, high effort, identical prompts and access. This is a within-Claude council, not cross-provider error independence. The parent will reconcile evidence after a rebuttal round.

Evaluate all twelve rubric criteria in a standards-design sense. For R-G, distinguish general behavior/test obligations from app-owned business requirements; use NA if the claimed end-to-end lifecycle is deliberately outside current scope.

Exercise the nine rubric scenarios only as synthetic policy conformance cases: minimal hypothetical offline, hosted, shell, tooling, exception, change and interruption cases. For the business-change case, assess only whether the current standards clearly assign app-owned requirements and testing; do not require an excluded future lifecycle.

For each criterion give an anchored rating or NA/NE, confidence, and evidence. Do not calculate a total. For each scenario state the policy decision, clauses, and whether it is a logical tabletop test or an executed standalone mechanism test.

Read code before running it. You may execute standards-owned validation/tests and synthetic fixtures in your own disposable scratch directory. Node v22.23.4 is available through `npx --yes --package=node@22.23.4 -- node ...`. No application packages, production data, databases, credentials, servers, external writes, issues, PRs, commits, or canonical policy edits.

Use exact paths, rule IDs, short quotations, and immutable GitHub URLs based on the frozen SHA. Verify exact cited text. External platform claims require authoritative documentation or an unverified label.

Do not see other reviews before your first pass is frozen. Do not contact other reviewers or delegate. Write only your assigned report and your own scratch fixtures; do not modify the frozen inputs.

## Output

Write a bounded report of about 2,000–3,500 words with:

- Scope, model/settings and execution limits.
- All twelve criterion ratings and all nine synthetic scenarios.
- At most seven decision-driving findings with the rubric's full finding fields; optional suggestions must remain separate.
- Standalone enforcement experiments and their controls, if executed.
- A verdict about the standards themselves, not applications or future lifecycle readiness.
- The strongest contrary interpretation of each major claim and of your overall verdict.

Every proposed change must say whether it clarifies existing intent or changes policy, how its adequacy would be tested, and what owner decision it needs. No policy or application changes are authorized by this review.

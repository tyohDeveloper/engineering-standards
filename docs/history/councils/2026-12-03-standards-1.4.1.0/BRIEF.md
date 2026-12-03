# Council brief: engineering-standards 1.4.1.0

## What is under review

The whole repository tyohDeveloper/engineering-standards at tag `standards-1.4.1.0` (commit `ee8428d`), checked out read-only at `/tmp/council14/hub`. All of it is in scope: `standards/` (coding core, bindings, components, profiles, portability, views and accessibility, durable state, artifact contract, knowledge records), `governance/`, `docs/adr/`, `releases/`, `templates/`, `tools/validate.mjs`, `tests/`, `lifecycle/` (draft), `reviews/` (including the draft council rubric), README, AGENTS.md, PROJECT-CONTEXT.md, CHANGELOG. `docs/history/` is historical; review it only as far as it affects authority or clarity.

The goal is the quality of the standards: strengths, weaknesses and suggested changes. The output is an analysis of the standards, not of any application.

## Exemplars (evidence only)

Three of the owner's applications, at different stages, show how the standards affect real projects. Use them only as evidence for a point about the standards (a rule that was hard to adopt, unclear, missing, over-costly, or worked well). Do not review the applications, list their defects, or recommend application changes.

- `/tmp/council14/OmniUnitConverter-Calculator` (main `39903cb`, release v5.3.0.0): a live single-file HTML5 TypeScript app, well into adoption. Pins standards 1.3.0.0. See `STANDARDS-ADOPTION.json`, `docs/CODING-STANDARDS.md`, `docs/EXCEPTIONS.md`, `AGENTS.md`, `.github/workflows/`, `docs/accessibility/`.
- `/tmp/council14/Unicode-Explorer` (main `57adfc7`): a live static app that has not started adopting the standards. Its `CODING-STANDARDS.md`, if present, predates the hub.
- `/tmp/council14/multiCalc` (main `de08382`): a requirements-phase project working toward the standards (requirements, wiki pages in the repository, schemas, decision changelog, issues on GitHub `tyohDeveloper/multiCalc`).

## Owner context

- Solo developer; work is done by coding agents (Claude, GPT and others) under repository-owned rules and CI.
- Declared scope: TypeScript, Clojure, ClojureScript, Rust and Kotlin; Python in development; JSON (jsonb) and PostgreSQL. Targets: web, standalone iOS, Windows, macOS, Linux and Android; not ChromeOS. C and C++ need safety rules as memory-unsafe languages.
- Preferences: open standards; functional programming for correct, testable code; maintained libraries over custom code when size and complexity stay controlled; single-file standalone HTML5 apps where suitable; four-part versions whose meaning is in release notes; terse, independently scoped commits, issues and PRs; options with a recommendation for decisions.
- Applications refer to the standards; the standards never refer to applications (ADR-0006).
- The knowledge-record rules (KR-1 to KR-16) are advisory and forward only: suggested changes apply going forward; do not recommend rewriting existing dated records (ADRs, release notes, changelogs, closed issues) to fit newer rules.
- Supported browsers: current versions of all modern browsers; where something cannot work everywhere, the order is Chrome, Safari, Edge, Chromium, Firefox, Opera.

## Method

Use the draft rubric `/tmp/council14/hub/reviews/model-council-rubric.proposal.md` as the working method: its review contract, rating method, criteria R-A to R-L, scenario battery and finding standard. Its "Copy-ready independent-review prompt" section is your prompt. Where the rubric itself is unclear or too heavy for this run, say so as a finding about the rubric (it is part of the repository and its adoption is an open decision, hub issue #65), and proceed with a reasonable reading.

Run executable checks where they are cheap: `cd /tmp/council14/hub && npm install --silent && npm run validate && npm test` (Node 22 is at `/tmp/n22/node-v22.23.5-linux-x64/bin`). A violating fixture plus a compliant control is the evidence standard for claims that a checker works or does not.

## Rules for reviewers

- Read-only. Do not write to any repository, open issues or PRs, or post anything to GitHub. Work only in `/tmp/council14/work-<your-name>/`.
- Work independently. Do not read other reviewers' files.
- Every finding cites exact text (file path and a short quote or line) and states the problem, the effect, and a suggested change, with severity (blocker, major, minor, note) and confidence. Separate necessity from taste.
- Report strengths as well as weaknesses, with evidence.

## Output

Write `/tmp/council14/review-<your-name>.md` with:

1. Summary: overall quality judgement in a few sentences, and the top five changes you would make.
2. Ratings for R-A to R-L, each with the findings or challenge results that justify it.
3. Strengths (pros), with evidence.
4. Findings (cons), numbered `<initial>-1`, `<initial>-2`, …, each with evidence, effect, suggested change, severity and confidence.
5. Scenario battery results (which scenarios you ran, what happened).
6. Exemplar evidence used, each item tied to a standards finding.
7. Notes on the rubric as a method.
8. What you could not verify.

When done, message `/root` with the file path and a three-line summary.

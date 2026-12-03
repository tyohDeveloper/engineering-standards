# ADR-0006: Standards Do Not Reference Applications

## Status and date

Accepted by owner, 2026-12-03; normative from release 1.3.0.0. Proposed 2026-12-03; decisions 3 and 6 revised by the owner the same day. Owner: David Hoyt / tyohDeveloper. Tracked in [issue #38](https://github.com/tyohDeveloper/engineering-standards/issues/38).

## Context

Applications adopt the standards by pinning a hub release in their own adoption record. Hub text has also named applications, as rule examples, as reference implementations, in applicability lists, in per-application release-note rows and in an adoption registry. Each of these makes the standard depend on an application, which forms a reference cycle: a change in an application can make hub text wrong.

## Decision

1. **One-way dependency.** The standards sit at the top of the dependency graph. Applications refer to the standards; the standards never refer to an application.
2. **Normative text is application-neutral.** Rules, bindings, profiles, component rule sets, governance, templates and the normative sections of release notes name no application, application repository or application file. Examples are generic or owned by the hub. Release-note adoption effects are stated by application type (for example, `single-file` applications with `localization.mode = dynamic`).
3. **Findings go where the problem is.** When applying the standards to an application shows a problem in the application, it is an issue or PR in that application's repository. A problem in the standard is a hub issue that describes it in general terms; it may link to the application's issue as evidence, and the fix names no application. An issue or PR number therefore always refers to the repository it is filed in.
4. **History lives outside the standard.** How and why decisions were made, including the findings that prompted them, is kept as commentary in `docs/history/`, together with the pilot statements, the requirements log, the wiki reconciliation and the imported source snapshots. It is non-normative and may name applications. ADRs, release notes and the release sections of the changelog are dated records: they stay where they are and are not rewritten, and from 1.3.0.0 their normative parts follow decision 2.
5. **Existing references are removed.** Application names in normative text are replaced with generic or hub-owned examples in release 1.3.0.0.
6. **No adoption registry.** The hub keeps no per-application records. Each application keeps its `STANDARDS-ADOPTION.json` and checks it in its own CI with `node tools/validate.mjs --adoption <file>` run from a hub checkout of its pinned tag (available from 1.3.0.0). The hub validator fails if an `adoption/` directory exists. The last registry table is kept in `docs/history/adoption-registry.md`.

## Alternatives rejected and why

- **Keep app-named examples in rules.** Rejected: an example tied to a real application drifts when that application changes, and readers take it as a requirement.
- **Rewrite all history now.** Rejected: ADRs and logs are dated records; they move to, or are referenced from, the commentary area without being rewritten.
- **Keep the registry as a non-normative list.** Rejected: it duplicates each application's own record and goes stale (at retirement it listed one application at 1.0.1.0 while the application pinned 1.2.1.0), and hub PRs for application records put application work in the hub's issue and PR numbering.

## Consequences

- The standards can be read and adopted without knowledge of any existing application.
- Release notes lose per-application rows; adopters read effects by application type.
- A cleanup release is needed for the existing references (issue #38).
- The hub validator's adoption-record checks move into each application's CI.

## Evidence and approval

Owner statements, 2026-12-03. Inventory of references and plan: issue #38. Accepted by the owner, 2026-12-03, after review of PR #39.

## Supersession

None.

# ADR-0006: Standards Do Not Reference Applications

## Status and date

Proposed, 2026-12-03. Owner: David Hoyt / tyohDeveloper. Tracked in [issue #38](https://github.com/tyohDeveloper/engineering-standards/issues/38). Not part of a normative policy release until approved and released.

## Context

Applications adopt the standards by pinning a hub release in their own adoption record. Hub text has also named applications, as rule examples, as reference implementations, in applicability lists, in per-application release-note rows and in an adoption registry. Each of these makes the standard depend on an application, which forms a reference cycle: a change in an application can make hub text wrong.

## Decision

1. **One-way dependency.** The standards sit at the top of the dependency graph. Applications refer to the standards; the standards never refer to an application.
2. **Normative text is application-neutral.** Rules, bindings, profiles, component rule sets, governance, templates and the normative sections of release notes name no application, application repository or application file. Examples are generic or owned by the hub. Release-note adoption effects are stated by application type (for example, `single-file` applications with `localization.mode = dynamic`).
3. **Findings become hub issues.** When applying the standards to an application shows a problem, in the application or in the standard, a hub issue describes it. The issue may link to the application. The fix to the standard is written in general terms.
4. **History lives outside the standard.** How and why decisions were made, including the findings that prompted them, is kept as commentary in `docs/history/`. It is non-normative and may name applications.
5. **Existing references are exemplars.** Application names already in normative text are examples, not obligations. They are removed in a later release under issue #38; until then they bind nothing.
6. **Adoption registry.** Whether the `adoption/` registry is retired, with each application validating its own record, or kept as a non-normative list is decided separately under issue #38.

## Alternatives rejected and why

- **Keep app-named examples in rules.** Rejected: an example tied to a real application drifts when that application changes, and readers take it as a requirement.
- **Rewrite all history now.** Rejected: ADRs and logs are dated records; they move to, or are referenced from, the commentary area without being rewritten.

## Consequences

- The standards can be read and adopted without knowledge of any existing application.
- Release notes lose per-application rows; adopters read effects by application type.
- A cleanup release is needed for the existing references (issue #38).
- If the registry is retired, the hub validator's adoption-record checks move into each application's CI.

## Evidence and approval

Owner statement, 2026-12-03. Inventory of current references: issue #38. Approval pending.

## Supersession

None.

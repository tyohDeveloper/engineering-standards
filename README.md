# Engineering Standards

Shared architecture and coding standards, governance and review procedures for tyohDeveloper applications. Applications refer to the standards; the standards do not refer to applications ([ADR-0006](docs/adr/0006-standards-do-not-reference-applications.md)).

Visibility: public since 2026-10-30 (owner decision after release 1.0.0.0), per the repository convention that repositories are public by default under the MIT license. It was private during the authority migration while adoption records and reconciliation notes referenced unreleased application work. Contents are governance text, exported wiki pages and validation tooling; the pre-publication check found no secrets. Session citations (`pplx://sessions/...`) in exported pages are opaque identifiers that do not grant access.

## Status and authority

The tagged hub release is the authoritative statement of the standards from release 1.0.0.0 ([ADR-0004](docs/adr/0004-authority-transfer.md)); `main` between releases is proposed text, and branches are proposals. Within a release, the normative documents govern: the [coding core](standards/coding-core.md), [bindings](standards/bindings/), [delivery profiles](standards/profiles.md), [durable datastore classification](standards/durable-state-model.md), [artifact contract](standards/artifact-contract.md), and the sections of the pinned v2.2 baseline they cite by number. Orientation summaries (`standards/README.md`, `standards/architecture.md`, `standards/coding.md`) are navigation only. The `programming` wiki pages and the rest of the source snapshots are historical evidence. Released policy versions are listed in [releases/](releases/).

Historical identifiers: hub scaffold `0.1.0.0` and imported baseline `2.2` (portable edition) are separate from the hub policy versions. See [authority and release governance](governance/authority-and-release.md).

The hub keeps no list of adopting applications. Each application records the release it pins in its own `STANDARDS-ADOPTION.json` and checks it in its own CI ([adopting the standards](governance/adoption.md)).

## Quickstart

Requires Node.js 22 or newer, and Python 3 for the session race tests; no dependency installation is needed.

```sh
git clone https://github.com/tyohDeveloper/engineering-standards.git
cd engineering-standards
npm run validate
npm test
npm run test:session
```

This documentation repository has no application build or deployed site. Validation checks local Markdown links, source-snapshot hashes, release identifiers, and adoption-record metadata; it does not claim to validate application architecture. `npm test` checks that the validator rejects bad records and files: corrupted snapshots, broken links, unapproved or mis-pinned adoptions, invalid profile values, and incomplete `memoryUnsafe` entries. `npm run test:session` runs the profiles §2.2.1 session-lock race tests against a reference model, on Linux, macOS and Windows in CI. [`tests/browser-session/`](tests/browser-session/README.md) is a manual headed-browser test of the §2.2 browser session rule.

## Structure

| Directory / file | Purpose |
|---|---|
| [standards/](standards/README.md) | Shared architecture/coding orientation; imported originals retain authority over these summaries. |
| [governance/](governance/authority-and-release.md) | Authority, releases, [adoption](governance/adoption.md), update propagation, and version meanings. |
| [reviews/](reviews/architecture-review.md) | Repeatable review procedures suitable for later packaging as personal Skills. |
| [templates/](templates/README.md) | Application adoption, architecture, coding guidance, exceptions, and release templates. |
| [lifecycle/](lifecycle/README.md) | Draft, non-normative business-to-CI lifecycle layer above the standards, with an HTML field guide to Anthropic's tools. |
| [docs/adr/](docs/adr/0001-establish-standards-hub.md) | Immutable architecture/governance decision records. |
| [docs/history/](docs/history/README.md) | Non-normative history, which may name applications: imported source snapshots and provenance manifest, wiki reconciliation, requirements logs, pilot statements and the retired adoption registry. |
| [tests/](tests/browser-session/README.md) | Validator tests, the session-lock race tests (`tests/session-lock/`) and the manual browser session test (`tests/browser-session/`). |
| [releases/](releases/approved.json) | Release notes (meaning, scope, verification, adoption effects) and `approved.json`, the list of owner-approved releases. Latest approved: [1.3.0.0](releases/1.3.0.0.md). |
| [tools/validate.mjs](tools/validate.mjs) | Hub-integrity checks, and with `--adoption <file>` the check of an application's record. |
| [PROJECT-CONTEXT.md](PROJECT-CONTEXT.md) | Perplexity Project purpose, authority boundaries, and synchronization contract. |
| [AGENTS.md](AGENTS.md) | Instructions specifically for agents maintaining this hub. |

## Using the standards in an application

Start with [the adoption template](templates/STANDARDS-ADOPTION.json), not an assumption of Project inheritance. Record the adopted policy version and immutable source commit, retain the application's own role/path mapping and architecture decisions, and map each requirement to real local checks. See [application adoption](governance/adoption.md).

Files copied into a Perplexity Project are reference snapshots. They are not a live GitHub mirror and must be refreshed deliberately; the source commit is recorded in the Project's synchronization record.

## Durable datastore architecture

- [Durable datastore concurrency classification](standards/durable-state-model.md): normative architectural standard in [policy 1.1.0.0](releases/1.1.0.0.md), defining four datastore access classes and what an application/system must guarantee and may expect for each datastore it uses. Serialized accessor holds exclusive access to the entire datastore for a duration that may span multiple operations. Ownership, browser-local binding, and processing exclusion are supporting architectural clarifications; illustrations are non-normative. Application adoption remains explicit.

## Review proposals

- [Model council rubric](reviews/model-council-rubric.proposal.md): proposed, non-normative protocol for independent model reviews, evidence-backed findings, adversarial scenarios, and owner decision gates. Pending owner review; it does not replace the existing review procedures or change application adoption.

## Sources and license

The imported baseline 2.2 snapshots, with their commit-pinned origins, are described in [source provenance](docs/history/sources/README.md). Their application-specific sections are not shared defaults.

License: [MIT](LICENSE), following the existing standing repository policy. Imported snapshots retain their neighboring source-license files and original attribution.

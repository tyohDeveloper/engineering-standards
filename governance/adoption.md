# Adopting the Standards

Applications refer to the standards; the standards do not refer to applications ([ADR-0006](../docs/adr/0006-standards-do-not-reference-applications.md)). The hub keeps no record of which applications have adopted which release. Each application holds its own record and checks it in its own CI.

## One-way dependency

From release 1.7.0.0 (ADR-0008), restating ADR-0006 with the owner's statement of 2026-12-03:

- The standards and the applications form a directed acyclic graph with the standards on top. Applications refer to the standards; nothing in the standards refers to an application.
- Normative directories are `standards/`, `governance/`, `templates/`, `tools/` and `tests/`. Files in them, in `reviews/` and `lifecycle/`, and at the root name no application, application repository or application file. The validator fails on a `tyohDeveloper/` repository other than this hub named anywhere outside `releases/` and `docs/`; bare names are a manual release review item.
- An application may be named only in a non-normative file in a directory that holds no normative file: `releases/` notes, `docs/adr/` and `docs/history/`.
- Refining the standards does not advance any application. Bringing applications up to a release is a separate, later process, done in each application's repository under its own plan.

## Adopting a release

- Review the application's actual architecture and its role and path mapping.
- Pin an owner-approved release ([`governance/approved-releases.json`](approved-releases.json)) and the commit its tag points to.
- Keep the application's own targets, exceptions and ADRs in its repository.
- Map each requirement to a real local check command or a named manual review.
- Commit the adoption separately from unrelated implementation work.
- A project may adopt before it has code, because it already keeps its records under the standards. Its record sets `"preCode": true` and `"bindings": []`. The validator rejects the flag once any source file exists outside `docs/`, dependencies and build output; the first code commit declares the bindings and removes the flag.
- Record it in `STANDARDS-ADOPTION.json` at the application's root, starting from [the template](../templates/STANDARDS-ADOPTION.json).

## Checking the record in CI

From release 1.3.0.0 the hub validator checks a single application record:

```sh
git clone --branch standards-<version> https://github.com/tyohDeveloper/engineering-standards.git "$RUNNER_TEMP/standards"
node "$RUNNER_TEMP/standards/tools/validate.mjs" --adoption STANDARDS-ADOPTION.json
```

Use a clone of the tag, as above, so the validator can read the tags. A `git archive` export, or a `--depth 1` clone without its tags, can't check the pin, and the validator says so and names the remedy.

The validator checks that the release is approved, that `sourceCommit` is the commit of its tag, that the profile declares every dimension with an allowed value and meets the cross-dimension constraints listed in [profiles §5](../standards/profiles.md#5-declaration-and-checks), and that every check names a requirement, using only rule IDs the standards define, and an enforcement. Other combinations of profile values are left to the application's checks and architecture review. It cannot prove that the application runs the checks it claims. An application pinning a release before 1.3.0.0 runs the validator from `standards-1.3.0.0` or later until it moves to a newer release.

A validator applies its own record rules to every record, whatever release the record pins; rules are not gated by pin. The clone above runs the pinned release's validator, so a record is checked by the rules of the release it pins. A record checked with a newer validator can fail rules added after its pin, and it meets them when it moves to that release.

## Findings

A problem found while adopting or applying the standards is filed where it lives. A problem in the application is an issue or PR in the application's repository. A problem in the standard is a hub issue that describes it in general terms; it may link the application's issue as evidence, and the change to the standard names no application.

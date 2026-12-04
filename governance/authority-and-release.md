# Authority, Release, and Propagation

## Present authority

From release 1.0.0.0 this repository is the sole source of truth for the standards ([ADR-0004](../docs/adr/0004-authority-transfer.md)). A tagged release commit is the authoritative statement; `main` between releases is proposed text. The `programming` wiki pages are superseded pointers, kept as historical evidence in [source snapshots](../docs/history/sources/README.md); their "wiki wins" statements no longer apply. An application that has not adopted a hub release is governed by its own pinned copy until it adopts.

## Migration decision (completed at 1.0.0.0)

These prerequisites were completed for the authority transfer and are kept as the record of what it required:

- Export and reconcile the core and companion wiki pages, per the [reconciliation checklist](../docs/history/wiki-reconciliation.md).
- Compare copies and separate genuinely shared policy from application path mappings and target-specific extensions.
- Record the owner-approved authority transfer in an ADR with rejected alternatives.
- Define the policy version, enforcement matrix, migration notes, and accepted exceptions.
- Publish immutable source references and release meaning.
- Update the Project context and identify which source wins during any transition.

## Approved release workflow

- Checkpoint a proposal before large changes.
- Review architecture and policy implications separately from implementation.
- Change enforcement alongside enforceable rules; identify human-reviewed requirements explicitly.
- Run `npm run validate` for hub integrity, plus the applicable checker tests.
- Record version meaning, source provenance, affected requirements, and adoption effects.
- Compare the rule IDs added or changed since the previous tag with the release note: each is named under Scope and decisions, and the Meaning section says which [version component](versioning.md#hub-interpretation) changed and why.
- At tagging, move the CHANGELOG entries that the release includes from `## Unreleased` to the release's heading. Entries left under Unreleased are for work outside the release.
- In the approval commit, add the version to [`governance/approved-releases.json`](approved-releases.json); the validator accepts an adoption record's `policyVersion` only if it is listed there and its release note is not marked Draft. After tagging, a follow-up commit adds the tag's commit hash to the entry (`commit`); the validator then requires each adoption record's `sourceCommit` to equal it, and, in a git checkout of the hub, checks it against the tag; a missing tag fails, so CI fetches tags.
- Create a standards-specific tag only after approval; do not create application/data tags from this hub.
- Refresh Project Files deliberately and record their exact source commit.

## Release verification inputs

From release 1.7.0.0 (ADR-0008): a release is verified only with the hub's own inputs: `npm run validate`, `npm test`, the hub's fixtures and the owner's review. No application record, repository or build is an input to a release, and a release note does not report how an application fares under it.

## Binding promotion

A draft binding stub becomes normative only through an owner-approved hub release. Adopting an application does not promote a stub by itself.

- **Before promotion.** An application may declare a stub binding. Its obligations are the minimum set by the binding's class column in the [coding core](../standards/coding-core.md), and the application's `checks[]` state how each is enforced.
- **Promotion event.** From release 1.8.0.0, the owner opens a promotion as a hub issue; no application adoption is a trigger or an input ([release verification inputs](#release-verification-inputs)). The binding is promoted when the owner approves the release containing the change.
- **Promotion steps.**
  1. Complete the rule matrix: every core rule has a mode (`enforced-by-language`, `tool-checked`, `review-checked` or `not-applicable` with reason) for each promoted class. A class not promoted stays draft and is marked so on the page.
  2. Name the tools and commands behind each `tool-checked` mode, pinned exactly, and test them against a hub-owned fixture in `tests/<binding>-rules/`: the clean fixture passes, and each planted violation fails its mode. Where practical the fixture runs in hub CI.
  3. Change the status line to "Normative from release x.y.z.w".
  4. List the promotion in the release note, with its effect on an adopting record in general terms.
  5. Approve, add the release to `governance/approved-releases.json`, merge and tag.
  6. Applications move to the release in their own uplift process ([one-way dependency](adoption.md#one-way-dependency)).

## Application adoption

Applications pin an approved policy release and immutable source commit. They keep their own architecture, mapping, exceptions, and CI commands. A standards update is a deliberate reviewed adoption change, normally isolated from unrelated application changes.

The initial scaffold did not create adoption records, invite collaborators, configure branch protection, publish public resources, or modify existing application repositories.

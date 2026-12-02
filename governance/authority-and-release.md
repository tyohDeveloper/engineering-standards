# Authority, Release, and Propagation

## Present authority

From release 1.0.0.0 this repository is the sole source of truth for the standards ([ADR-0004](../docs/adr/0004-authority-transfer.md)). A tagged release commit is the authoritative statement; `main` between releases is proposed text. The `programming` wiki pages are superseded pointers, kept as historical evidence in [source snapshots](../references/README.md); their "wiki wins" statements no longer apply. An application that has not adopted a hub release is governed by its own pinned copy until it adopts.

## Migration decision (completed at 1.0.0.0)

These prerequisites were completed for the authority transfer and are kept as the record of what it required:

- Export and reconcile the core and companion wiki pages, per the [reconciliation checklist](wiki-reconciliation.md).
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
- Create a standards-specific tag only after approval; do not create application/data tags from this hub.
- Refresh Project Files deliberately and record their exact source commit.

## Application adoption

Applications pin an approved policy release and immutable source commit. They keep their own architecture, mapping, exceptions, and CI commands. A standards update is a deliberate reviewed adoption change, normally isolated from unrelated application changes.

The initial scaffold did not create adoption records, invite collaborators, configure branch protection, publish public resources, or modify existing application repositories.

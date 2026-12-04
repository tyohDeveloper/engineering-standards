# Standards Release VERSION

## Meaning

Explain the semantic change, readiness, authority, and why the version changed: which component (governance/versioning.md, Hub interpretation) and why it fits.

## Scope and decisions

Changed rules, source documents, ADRs, rejected alternatives, approval. Name every rule ID added or changed since the previous tag.

## Verification

Hub-integrity checks, checker changes/tests, human review, unresolved gaps. Hub inputs only ([release verification inputs](../governance/authority-and-release.md#release-verification-inputs)); no application record, repository or build. Manual item: review the release diff for application names outside `releases/` and `docs/`.

## Adoption effects

Effects on an adopting record in general terms (required migrations, exceptions, compatibility, whether an app/data version changes). Name no application; uplifting applications is a separate process ([one-way dependency](../governance/adoption.md#one-way-dependency)).

## Provenance and Project refresh

Immutable repository/tag/commit references and the Project snapshot source commit.

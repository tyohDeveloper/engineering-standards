# History

**Non-normative.** Nothing in this directory is part of the standards or binds an application. It records how and why the standards came to be, and it may name applications ([ADR-0006](../adr/0006-standards-do-not-reference-applications.md)). The normative text is in [`standards/`](../../standards/README.md), with the process in [`governance/`](../../governance/authority-and-release.md) and the [templates](../../templates/README.md).

| Path | Content |
|---|---|
| [sources/](sources/README.md) | Imported baseline 2.2 snapshots and wiki exports, unchanged and pinned by hash in `sources/source-manifest.json`. The snapshot directories are named after the repositories they were copied from. |
| [wiki-reconciliation.md](wiki-reconciliation.md) | The 2026-10-30 comparison of the wiki pages with the hub text, and the decisions taken. |
| [requirements/](requirements/language-and-environment-scope.md) | Owner requirements and decision logs for proposals, kept after release, including the [standards and application boundary](requirements/standards-application-boundary.md). |
| [pilots/](pilots/1.2.0.0-pilot.md) | Pilot statements for trials of draft releases. |
| [councils/](councils/README.md) | Verbatim records of model-council reviews of the standards. |
| [adoption-registry.md](adoption-registry.md) | The retired per-application adoption registry, as it stood at retirement. |
| [changelog-before-1.3.0.0.md](changelog-before-1.3.0.0.md) | The changelog release sections for 0.1.0.0 to 1.2.2.0, moved unchanged from `CHANGELOG.md` in 1.7.0.0. |

Dated decision records stay where they are: ADRs in [`docs/adr/`](../adr/), release notes in [`releases/`](../../releases/README.md) and the release sections of the [changelog](../../CHANGELOG.md). They are not rewritten; only links to moved files were updated. From release 1.3.0.0 their normative parts name no application.

# Application and Governance Templates

These are starting documents, not automatically adopted instructions.

- [Adoption manifest](STANDARDS-ADOPTION.json): exact version/source/enforcement metadata.
- [Application architecture](ARCHITECTURE.application.md): role/path ownership and boundaries.
- [Application coding guidance](CODING-STANDARDS.application.md): adopted policy and local checks.
- [Application agent guidance](AGENTS.application.md): cross-agent contract.
- [Exceptions](EXCEPTIONS.md): policy deviations separate from standing mandates.
- [Bindings manifest](architecture-bindings.json): `.architecture-bindings.json` for C-25 (profiles §3.6).
- [Synchronous ports](sync-ports.json): `sync-ports.json`, each synchronous data I/O port with its files and reason (C-51).
- [Datastore ownership](datastore-ownership.json): `datastore-ownership.json`, the owner, writers and readers of each store (profiles §3.6).
- [ADR](ADR.md): decision, alternatives rejected, consequences.
- [Decision question](DECISION-QUESTION.md): issue template with answer and priority options (KR-14).
- [Release meaning](RELEASE.md): version scope and adoption effects.

Copy only after reviewing the actual application. Replace placeholders and keep local architecture, exceptions, targets, and enforcement explicit.

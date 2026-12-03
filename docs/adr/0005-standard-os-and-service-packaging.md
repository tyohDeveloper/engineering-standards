# ADR-0005: Standard-OS and Service Packaging Values

## Status and date

Proposed, 2026-12-02. Owner decision recorded in [language and environment scope](../requirements/language-and-environment-scope.md) §3 item 3. Owner: David Hoyt / tyohDeveloper. Not part of a normative policy release until approved and released.

## Context

The `packaging` dimension (ADR-0002) covers HTML5 delivery (`single-file`, `hosted-web`) and a web application inside a native shell (`native-shell`). The owner's language scope places Clojure, Rust, Java, Haskell, C++ and C in backends and standard-OS applications on Windows, macOS and Linux. None of those shapes has a packaging value, so such an application cannot be declared. `server-cluster` and `batch` are reserved for a different scale and stay reserved.

## Decision

1. Add three `packaging` values, defined in [profiles §3.1](../../standards/profiles.md):
   - `os-app`: standard-OS application with its own native interface; UI toolkit recorded as `profile.ui`.
   - `os-tool`: command-line program or daemon.
   - `backend-service`: network service with no user-facing interface, consumed through a versioned contract; `network = required`.
2. Port defaults for the three values are added to profiles §3.6. The single SQL dialect rule (profiles §3.2) is unchanged.
3. Named profiles `Desktop application`, `OS tool` and `Backend service` are added to profiles §4 as shorthands.
4. The hub validator accepts the values, requires `profile.ui` for `os-app`, requires a `profile.privileges` list for `os-tool`, limits `state` to `none`, `session` or `device-durable` for `os-app` and `os-tool`, and requires `network = required` and `identity` of `authenticated` or `seeded-owner` for `backend-service`.
5. `server-cluster` and `batch` remain reserved.

## Alternatives rejected and why

- **Remove the `server-cluster` and `batch` reservations instead.** Rejected: those values describe multi-node and scheduled bulk workloads; a single desktop application or service would misuse them.
- **Treat standard-OS applications as `native-shell`.** Rejected: `native-shell` requires the unchanged web application inside the shell; a native interface is a different VIEW.
- **One `native` value for applications, tools and services.** Rejected: signing, interface, lifecycle and contract rules differ for each.

## Consequences

- Applications in the new languages can declare a profile once a binding is adopted.
- Native VIEW rules beyond C-18 identifier mapping, and accessibility, remain open items.
- The `os-app` local Postgres engine is an application choice recorded per adoption until a default is measured.

## Supersession

None.

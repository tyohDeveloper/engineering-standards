# Application Architecture

## Adopted standards and scope

Record the policy version, immutable source, application commit, targets, and owner.

## Responsibilities and role/path mapping

Map VIEW, CONTROLLER, STATE, PURE, PURE-CORE, DATA, and any applicable PLATFORM-PURE, PLATFORM-AMBIENT, MODEL, or REMOTE roles to actual responsibility-named paths. An unmapped role is explicit, not guessed.

## Boundaries

Describe dependency direction, data flow, effect sequencing, state ownership, persistent write/migration authority, and cross-service contracts.

Name the application's `sync-ports.json`, the list of each synchronous data I/O port with its files and reason (the platform has no asynchronous form, or blocking harms nothing; C-51). Do not repeat its entries here. Where every data I/O port is asynchronous, the file's `ports` list is empty.

## Datastores and access classes

List each durable datastore with its access class (durable datastore classification) and the contracts that class calls for: the access-grant and release contract, the atomic operation scope, and consistency or conflict-resolution contracts. Name each store's owner and writers as recorded in `datastore-ownership.json`, or state that there is no durable datastore.

## Personal data

If the application has `identity = authenticated` or holds personal data of people other than its owner: list each personal-data class, its purpose, every place it is held (store, blobs, caches, logs, backups, providers) and its retention period (PD-1, PD-4). Name the export and deletion commands or endpoints and their tests (PD-2, PD-3), and the logging facility and its redaction test (PD-5). Otherwise state that the application holds no personal data of others.

## Contracts

Document build artifacts, data/schema validation, localization, security boundaries, mandated binding authority, and target-specific profiles where applicable. List each data or configuration file format other than JSON with JSON Schema, and the reason for it (C-14).

## Portability

Name the components expected to stay portable, with their likely target languages and runtimes, or state that there are none (PT-1). Declare value semantics for data crossing PURE boundaries and stored data: number representation and rounding, text encoding and normalization, ordering, and time and identity formats (PT-5). For each library used by PURE, STATE or DATA in a named component, record its counterpart in each target language, or the application-owned interface that reaches it (PT-8; `DEPENDENCIES.md`). List schemas not yet sourced from JSON Schema as migration items (PT-2).

## Components and views

List compute components, or state that there are none (CK-1). Where the application has a VIEW, name the design-token file and its format (VW-4). For a SQL store, list the database objects the table definitions do not model (functions, triggers, views, sequences, policies), the drift check's exclusion list, and any options asserted in the catalog (SQL binding). List each `memoryUnsafe` entry with its boundary module, or `use: unshipped` for build-only libraries (MU-1a, MU-1b).

## Decisions and checks

Link numbered ADRs, rejected alternatives, automated checks, manual review obligations, and approved exceptions.

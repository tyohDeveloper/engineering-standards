# System Environment, I/O and Data Access Requirements

Status: Working requirements (topic file). Not normative. Owner: David Hoyt. Opened 2026-12-03 from the owner's notes. Changes to standards text go through issues and releases, forward only; this file records the intent and the gaps.

## 1. Owner requirements

### 1.1 Scope

- The standards cover the whole of development and delivery, from business process to installation and user interaction. Many details are still missing; the fundamental structures are in place: a single source of truth, and durable, robust links, citations and references.
- There are no currently maintained applications under the standards. Details are filled in when applications are added. Many rules hold equally for Clojure, Rust, Swift, Kotlin, C++ and C.

### 1.2 I/O

- Random numbers, time, cryptography and similar functions are I/O. OS-level I/O functions are one kind; the wider category is I/O.
- Data I/O is asynchronous where appropriate and possible.
- File I/O uses the usual file-system libraries or language built-ins. Parts of that access may be mandated by, or hidden from, the application.
- Most modern languages include an I/O library or have standard libraries for it.

### 1.3 Environment

- Non-standalone applications live inside a larger system environment. Applications and backend systems may be provided by, or required by, that environment.
- Backend OS: some form of Linux is preferred. What is used depends on the hosting environment and external (corporate) standards.
- Standalone OS applications may have an internal datastore, local to the application, with authentication from the user's OS login.

### 1.4 Authentication, authorization and auditing

- Authentication is supplied by the hosting environment.
- Authorization of external resources, including I/O, is based on the provided environment.
- Home-grown authorization is strongly discouraged, and so are home-grown access auditing and logging.

### 1.5 Datastores and access

- Preferred backend database: PostgreSQL. Other SQL databases may be mandated externally.
- Preferred TypeScript database library: Drizzle, until there is a compelling reason to change.
- Access, in likely order: externally provided subroutine calls, RPCs, stored procedures, SQL interface libraries, raw SQL.
- Non-SQL sources may be used too: other databases and file systems. The actual datastore is likely hidden behind a provided API.
- Where specific internal subsets or records are linked, use unique symbols: unique semantic symbols or UUIDs.

### 1.6 Files and formats

- Data formats, in order of preference: JSON, XML, CSV, XLSX. Relational and extended/object databases are used alongside them.
- HTML5 is the expected browser file format.
- Configuration files: JSON, strongly encouraged. JSON Schemas: strongly encouraged.

### 1.7 Tooling

- Setup and compilation use standard CI tools.
- Helper tools are written in the same language as the application or system, or in Python.

## 2. Gaps against the standards at 1.4.1.0 (plus open 1.4.2.0 PRs)

Each gap is a question for an issue, not a change made here.

| Requirement | Current text | Gap |
|---|---|---|
| 1.2: random, time and crypto are I/O | TypeScript C-3 and C-23 restrict them as ambient globals in PURE and DATA | Terms differ; the restriction itself matches. Decide whether the core names one I/O category. |
| 1.2: asynchronous data I/O | No general rule; `Jobs` covers long runs | No rule. |
| 1.4: authentication from the environment; home-grown authorization discouraged | Profiles §3.6 `Identity` names Better Auth, CASL or casbin, and argon2 as hub defaults for `authenticated` | The defaults imply the application authenticates and authorizes itself. Decide whether the environment's mechanism is the default and the libraries are only a fallback. |
| 1.4: home-grown auditing and logging discouraged | LM-12 and LM-14 require usage and prompt logging | Decide whether the environment's logging meets them. |
| 1.5: access order, hidden datastores behind an API | `Store` port: Postgres dialect, PGlite subset | No access order; the provided-API case is not named. |
| 1.5: other SQL databases mandated externally | Postgres only | No allowance for a mandated non-Postgres database. |
| 1.5: unique semantic symbols or UUIDs for links | UUID v7 identifiers as a hub default; KR references by semantic name | Mostly covered; the semantic-symbol option for data records is not stated. |
| 1.6: JSON, XML, CSV, XLSX order; JSON configuration and schemas | PT-2 JSON Schema; C-14 data files | No format preference order; JSON configuration not stated as the default. |
| 1.3: Linux preferred for backends | ADR-0005 packaging names Windows, macOS and Linux | No backend preference stated. |
| 1.7: helper tools in the application's language or Python | Python is a `tooling` class binding | Mostly covered. |
| 1.5: Drizzle until a compelling reason | PR #104 moves Drizzle to the TypeScript binding as its Store library | Matches. |

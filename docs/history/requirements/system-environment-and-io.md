# System Environment, I/O and Data Access Requirements

Status: Working requirements (topic file). Not normative. Owner: David Hoyt. Opened 2026-12-03 from the owner's notes; clarified the same day (§3). Changes to standards text go through issues and releases, forward only; this file records the intent and the gaps.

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

- The hosting environment usually supplies authentication and authorization, including authorization of external resources and I/O.
- Where it doesn't, well-regarded libraries are used. Better Auth, CASL, casbin and argon2 are non-normative examples.
- Home-grown authorization is strongly discouraged, and so are home-grown access auditing and logging.

### 1.5 Datastores and access

- Datastores, in order of preference: PostgreSQL; other SQL databases; non-SQL sources (other databases, file systems). Non-Postgres databases and datastores may be mandated externally.
- Some cases are not suited to a relational or object/relational database. They are evaluated as they come up.
- Preferred TypeScript database library: Drizzle, until there is a compelling reason to change.
- Access, in likely order: externally provided subroutine calls, RPCs, stored procedures, SQL interface libraries, raw SQL.
- The actual datastore is likely hidden behind a provided API.
- Where specific internal subsets or records are linked, use unique symbols: unique semantic symbols or UUIDs.

### 1.6 Files and formats

- File-oriented data formats, in order of preference: JSON, XML, CSV, XLSX. JSON is the preferred one. Relational and extended/object databases are used alongside them.
- HTML5 is the expected browser file format.
- Configuration files: JSON, strongly encouraged. JSON Schemas: strongly encouraged.

### 1.7 Tooling

- Setup and compilation use standard CI tools.
- Helper tools are written in the same language as the application or system, or in Python.

## 2. Gaps against the standards at 1.4.1.0 (plus open 1.4.2.0 PRs)

Each gap is a question for an issue, not a change made here. The open gaps are tracked as sub-issues of #113, each with options and a recommendation.

| Requirement | Current text | Gap |
|---|---|---|
| 1.2: random, time and crypto are I/O | TypeScript C-3 and C-23 restrict them as ambient globals in PURE and DATA | Terms differ; the restriction itself matches. Decide whether the core names one I/O category. Tracked in #114. |
| 1.2: asynchronous data I/O | No general rule; `Jobs` covers long runs | No rule. Tracked in #115. |
| 1.4: environment-supplied authentication and authorization first; otherwise well-regarded libraries, with Better Auth, CASL, casbin and argon2 as non-normative examples | Profiles §3.6 `Identity` and its bindings paragraph call those libraries hub defaults | Decided by §3: the environment's mechanism comes first, and the libraries become non-normative examples. Released in 1.4.2.0. |
| 1.4: home-grown auditing and logging discouraged | LM-12 and LM-14 require usage and prompt logging | Decide whether the environment's logging meets them. Tracked in #116. |
| 1.5: access order, hidden datastores behind an API | `Store` port: Postgres dialect, PGlite subset | No access order; the provided-API case is not named. Tracked in #117. |
| 1.5: datastore order; non-Postgres stores may be mandated; non-relational cases evaluated as they come up | Postgres only | No preference order, no allowance for a mandated non-Postgres store, and no process for non-relational cases. Tracked in #118. |
| 1.5: unique semantic symbols or UUIDs for links | UUID v7 identifiers as a hub default; KR references by semantic name | Mostly covered; the semantic-symbol option for data records is not stated. Tracked in #120. |
| 1.6: JSON, XML, CSV, XLSX order; JSON configuration and schemas | PT-2 JSON Schema; C-14 data files | No format preference order; JSON configuration not stated as the default. Tracked in #119. |
| 1.3: Linux preferred for backends | ADR-0005 packaging names Windows, macOS and Linux | No backend preference stated. Tracked in #121. |
| 1.7: helper tools in the application's language or Python | Python is a `tooling` class binding | Mostly covered. Tracked in #122. |
| 1.5: Drizzle until a compelling reason | PR #104 moves Drizzle to the TypeScript binding as its Store library | Matches. |

## 3. Clarifications (2026-12-03)

- The hosting environment often or usually supplies authentication and authorization. Where it doesn't, well-regarded libraries are used. Better Auth, CASL, casbin and argon2 are non-normative examples, not hub defaults.
- JSON is the preferred file-oriented data format. The format list (JSON, XML, CSV, XLSX) is in order of preference.
- The datastore list is in order of preference, PostgreSQL first. Non-Postgres databases and datastores may be mandated.
- Some cases are not suited to object/relational databases. They are evaluated as they come up.
- Hashing is not I/O. A hash function that takes a byte sequence and an accumulator seed (zero at the start, the prior value for each next segment) is pure: the same input always returns the same output. A hash function that demands an I/O stream is not pure; the I/O happens while feeding in the byte stream. Feeding a pure hash from a file I/O buffer does not make it impure: the variable keeps its name, but its contents differ on each read. (#114)
- Most encryption and decryption functions are not pure. They have internal state, and no accumulator is exposed (for the obvious reason): an input of 1 returns different values each time it is called. Only hashes with accumulators can be pure functions. (2026-12-04; corrects the 1.8.1.0 text, which counted encryption, decryption, signing and verification with key and nonce passed in as pure.)
- A function that keeps internal state between calls, or alters its input, is not a pure function, whatever its role. Memoization, such as Clojure's `memoize`, is internal state. It can be safe in a functional language with immutable values, but that guarantee does not carry over to other languages, so it needs an exception in every language. Purity is transitive. Functions that advance iterators, cursors, streams or file handles, and methods that change their object, are not pure. Where the language does not guarantee immutability, functions that take a class instance, pointer or mutable reference are not pure unless the author declares them pure with a reason. (2026-12-04; first drafted in #199, planned in #203.)

## 4. Decisions (2026-12-04)

Owner decisions on the §2 gaps, planned in #208 for 1.8.6.0. The §2 table stays as recorded.

- 1.4, auditing and logging (#116): the hosting environment's facilities; otherwise a well-regarded library recorded in `.architecture-bindings.json`; a home-grown mechanism needs a C-27 exception. LM-14, PD-4, PD-5 and the `hosted-durable` logging rule keep the content. Profiles §3.6.
- 1.5, access order and provided APIs (#117): the `Store` adapter uses the first available of provided subroutine calls, RPCs, stored procedures, an SQL interface library, raw SQL; a provided API is a recorded port substitution with its contract schema (C-30). Profiles §3.6.
- 1.5, datastore order and mandated stores (#118): PostgreSQL, other SQL, non-SQL; a mandated store is a BL-7 mandated binding with `provided` targets, not a C-27 exception; a non-relational case needs an application ADR. Profiles §3.2, §3.6.
- 1.3, backend OS and environment mandates (#121): Linux preferred for `backend-service`; components the environment provides or requires are BL-7 mandated bindings with `provided` targets, the same shape as #118. Profiles §3.1.
- 1.6, formats and JSON configuration (#119): C-14 defaults data and configuration files to JSON with a JSON Schema; XML, CSV and XLSX, in that order, when JSON does not fit or a consumer requires them, with the reason in the architecture document. PT-2 unchanged.
- 1.5, unique symbols for links (#120): C-16 lets a link use a UUID or a unique semantic symbol declared unique in its schema, never a position, index or display text; generated identifiers stay UUIDs. Profiles §3.8 follows.
- 1.7, build and helper tool languages (#122): new C-19g. Standard CI tools for setup and compilation; helper tools in the application's binding language or Python (`tooling`); shell as invocation glue only. Third component, not fourth, because it is a new obligation.

## 5. Pure functions (2026-12-04, #229)

The owner's requirement and answers, in the owner's words. #229 records the readings.

> The determination if a function is pure or not is left to the developer. The developer should be familiar with and know what it means to be a pure function.
>
> A pure function will return the identical result for identical inputs.
>
> By in large there will be no automated checks to determine if a function is pure or not. As with anything, developers can write bugs and misidentifying a function as pure is one of those bugs.
>
> There are obvious signs that a function is impure. Anything with that uses external mutable data is impure. Anything that modifies data passed to it is impure. All I/O should be considered impure. Any function that does not have a return value is impure. Things like iterators as a parameter are impure. Any function that uses a function that might be overridden is impure. Functions that throw exceptions are impure.
>
> It is the responsibility of the developer to understand the concept and to use it correctly.

- Exceptions: "I think stack overflows can be ignored as a criteria. Divide by zero mostly can be ignored."
- Allocation: "Running out of memory generally means you are allocating memory. That's inherently non-functional. Stack overflows are in a different category."
- Inputs: "Readonly arrays, maps, and the like are fine. Declaring the function doesn't update the parameter does not make it pure. In only promises it does not change the data structure itself. The rule is, the function will return the identical result for the identical inputs. If the input changes outside of the function, that's a problem for the consumer of the pure function. One can easily say that's not the same input. To be safe, pure functions should accept only scalars. That's just a habit when using non-functional languages. It's not the only way to write pure functions."
- Declarations and checks: "The programmer can declare it as a pure function and be wrong. That's no different than any other bug." "Cheap lint checks are okay."
- Returned values: "Use returning a "newly allocated value" is non-functional. Returning a scalar true or 3 is the same value. What the underlying language does to return the value is out of scope of the rule." "Creating lint rules that take a minute for each method is a bad idea."
- Strings: strings and immutable byte sequences count as scalars (answer (a) to Q6 in #229).


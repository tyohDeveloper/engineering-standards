# Baseline Rules

Status: Normative from release 1.5.0.0 (decision D-1, #71). The rules from the v2.2 baseline that the hub standards depend on and do not restate. They were extracted from the v2.2 baseline snapshot with SHA-256 `f5d3916eb687…` in the [source manifest](../docs/history/sources/source-manifest.json); the snapshot with SHA-256 `425e9ca0fd3c…` has the same text in every section used here. Application paths and examples are left out (ADR-0006). This page is the only normative statement of these rules; the snapshots are history.

Each rule names the baseline section it came from, for tracing only. Other pages cite these rules by `BL-n`. Where a core rule and a rule here overlap, the core rule governs; these rules fill in the details it delegates.

**BL-1 Function length and its counting.** From baseline §3.1 and §3.4; used by C-11. Every exported function body is at most 20 lines. The count is of body lines: the signature, the closing brace, blank lines and lines holding only comments are not counted (D-4, from 1.5.0.0). A longer function is refactored by extracting a helper first. A helper with no reuse outside the file may stay in the same file as a local function. In a VIEW file, event handlers, effects, immediately invoked functions and named callbacks also stay within 20 lines. A declarative markup render body is the only function body allowed to exceed 20 lines, and then only up to 80 lines of markup in its return statement. A component whose markup exceeds 80 lines is split into child components.

**BL-2 One export per file, and its allowances.** From baseline §3.2 and §3.9; used by C-6. A PURE file exports at most one function, or one constant that is a function or a function-producing factory, and the file name matches the exported name in the binding's naming convention. Type-only exports beside that function (its parameter, result or error types) are not counted (D-4, from 1.5.0.0). A file that consists only of re-exports, or a single re-export inside an otherwise substantive file, is not allowed; consumers import the file that owns each symbol. The allowances, each recorded as an exception (BL-5) with its reason:
- a single-symbol compatibility shim during a migration in progress, with a removal date;
- a single-symbol shim that selects a runtime dependency's source, removed when external support arrives rather than on a date;
- the published entry point of a package, where one exists.

**BL-3 File length by role.** From baseline §3.3; used by C-12.

| Role | Limit (lines) |
|---|---|
| PURE-CORE | 100 |
| PURE (outside PURE-CORE) | 150 |
| STATE | 150 |
| CONTROLLER | 150 |
| PLATFORM-PURE | 100 |
| PLATFORM-AMBIENT, MODEL, REMOTE | 150 |
| VIEW | 250 |

Import and export lines count toward the limit; lines that contain only comments do not. The limits apply to the whole application, not to the part that already complies. A CONTROLLER file over its limit is either doing pure work (extract it to PURE) or coordinating too many domains (split it by domain).

**BL-4 UI-object identifiers.** From baseline §4; used by C-18.
- **Coverage.** Every interactive element in the shipped artifact carries a stable, unique identifier: any element with a click, change, value-change, checked-change or submit handler, any element with a button role, and every rendered input, select, switch, checkbox, slider, toggle, button or tab. Read-only displays that a test asserts on, such as result readouts, also carry one.
- **Grammar.** `{role}-{area}-{name}[-{key}]`. `role` is one of `button`, `select`, `input`, `display`, `text`, `switch`, `checkbox`, `slider`, `panel`, `backdrop`, `tab`. `area` is the pane or region, omitted only for a truly application-wide widget. `name` is the widget's purpose. `key` is required when the widget is generated from a list or map, and is the domain key, never the position. On the web the identifier is the `data-testid` attribute; other platforms map it as the views and accessibility page says.
- **Uniqueness.** Every identifier in a rendered tree is unique. A test asserts no duplicates per pane and per full render, and the build fails if a value appears more than once in the artifact.
- **Kept in production.** The build does not strip identifiers from the production artifact; a minifier's attribute stripping is turned off.
- **Domain metadata.** Other attributes carrying domain metadata may sit alongside the identifier, and tests may query by either.
- **Renames.** New identifiers are additive; existing ones are never silently renamed. A corrective rename lists every old-to-new mapping and updates every consumer (tests, documents, external harnesses) in the same change; CI fails a rename that leaves a consumer unchanged.

**BL-5 Exceptions expire.** From baseline §11 and §3.7; used by C-27. An exception has an owner and an expiry date. After the expiry, CI fails until the exception is renewed or removed. A file covered by an exception carries a comment naming the rule it departs from and the reason, owner, approval date, expiry and renewal condition; the exception itself is recorded where C-27 says. An exception that outlives the condition that produced it is removed, like dead code. Standing policy bindings (BL-7) and hub-prescribed standing variants (C-50) are not exceptions.

**BL-6 Application versions.** From baseline §12; used by the hub's version meaning page. Anything tagged and released uses four-part versions, `MAJOR.MAJORFIX.MINORFIX.SPELLING`, with significance falling from left to right:

| Position | Bump it for |
|---|---|
| 1 `MAJOR` | A major change to the application or its database. |
| 2 `MAJORFIX` | Major bug fixing, multi-file changes, minor UI changes. |
| 3 `MINORFIX` | Minor bug fixes. |
| 4 `SPELLING` | Minor spelling and copy changes. |

This is not semantic versioning, and versions are not described as such: the number says how big a change was, not a compatibility promise. An application and its data are versioned on separate tracks, and neither number constrains the other. A track's leading digit is a readiness claim, so the two may sit far apart. One release tool per repository bumps either track; it refuses a dirty tree, validates the format, keeps the manifests in step, and tags each track distinctly.

**BL-7 Authority and mandated bindings.** From baseline §18; used by C-16 and C-25.
- **Authority is separate from role.** A role says where code lives and what may import it. Authority says who may change a mandated binding (cryptographic and identifier primitives, pinned numeric or hardware libraries, migrations, row-level security policies) and whether the build matches policy. Both are required.
- **Bindings are a manifest entry.** Each binding is recorded in `.architecture-bindings.json` as profiles §3.6 defines it. CI resolves each mandated binding in the built artifact and fails the build if it doesn't match the entry for that target. This build check applies to imported libraries. A component the environment provides, recorded with `provided` targets (from 1.8.6.0), has nothing to resolve in the artifact, so review confirms it at each `reviewOn` (profiles §3.6).
- **Standing bindings are reviewed, not expired.** A mandate has an owner, a policy reference and a yearly review date, kept apart from exceptions, so that BL-5 stays literally true.
- **Target-conditional bindings resolve at build time.** CI builds and tests every mandated target, not only the development default. No test asserts exact equality on a value derived from a target-conditional numeric binding; it compares against shared conformance vectors with a declared tolerance.

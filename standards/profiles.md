# Delivery Profiles

Status: Normative from release 1.0.0.0 (ADR-0002, ADR-0004). Amendments of 2026-10-30 from the [wiki reconciliation](../docs/history/wiki-reconciliation.md) are applied and confirmed against the verbatim page exports kept in the history area. Defines the target-specific standards that the v2.2 baseline delegated to companion wiki pages; those pages were exported and reconciled (closed 2026-10-30).

A delivery profile is a tuple of seven declared dimensions. Rules bind to dimension values. Named profiles (§4) are shorthands only.

From policy 1.1.0.0, architectures also declare the access class for each durable datastore under the [durable datastore concurrency classification](durable-state-model.md). That normative architectural classification is independent of these profile dimensions and does not add or repurpose validator/schema values.

## 1. Dimensions and allowed values

| Dimension | Values | Meaning |
|---|---|---|
| `state` | `none`, `session`, `browser-local`, `device-durable`, `hosted-durable`, `shared-data` (reserved) | How long user data must survive and who holds it |
| `packaging` | `single-file`, `hosted-web`, `native-shell`, `os-app`, `os-tool`, `backend-service`, `server-cluster` (reserved), `batch` (reserved) | What the user installs, opens or runs |
| `store` | `none`, `blob-only`, `sql+json`, `sql+json+blob` | Shape of persisted data |
| `identity` | `none`, `device-user`, `seeded-owner`, `authenticated` | How the current user is resolved |
| `network` | `none`, `optional-refresh`, `required` | Whether the application functions without connectivity |
| `compute` | `interactive`, `kernel` (reserved) | `interactive`: the deliverable is an interactive application, service or tool; it may contain compute components ([compute components](components/compute.md) CK-1) run in process behind the `Compute` port. `kernel` (reserved): the deliverable is itself a numerical kernel run as batch or HPC work outside an interactive application |
| `localization` | `scope`: `none` or a subset of `language`, `numeric`, `datetime`; `mode`: `dynamic`, `static` (reserved) | Which locale-sensitive classes the application supports and whether the user can change them at run time |

Reserved values may not be declared by an application until an ADR removes the reservation. Rules in §3.8 still constrain today's code so the values stay reachable.

## 2. State classes

Each class states a guarantee and how it is verified. A storage engine never defines durability; the guarantee does.

### 2.1 `none`
No user data persists. Bundled read-only data is permitted.

### 2.2 `session` (window session)
Data survives reloads, navigation between pages of the same application, and switching away from the window or app. It ends on any of: the window or tab closes (where the platform reports it), an explicit end action (New, Done, Quit), or an idle limit declared by the application (default 24 hours). In a browser, the data of a closed tab is removed at its idle limit, because a page cannot tell a close from a discard (below).

Rules:
- A session identifier is held in tab-scoped storage (`sessionStorage` or shell equivalent). Session data is held in origin storage (IndexedDB or OPFS) or the shell's temporary directory, keyed by that identifier.
- On launch without a session identifier, the application creates one. It then deletes the data of other sessions that have ended: a session has ended when its writer lock is not held and its idle limit has passed. Each session records its last activity time with its data. A session whose writer lock is held is never deleted. For each other session, cleanup takes that session's writer lock without waiting (Web Locks `ifAvailable`, or the shell's non-blocking lock) and leaves the session if the lock is held; while holding the lock it re-reads the last activity time, deletes the data only if the idle limit has passed, and then releases the lock. A snapshot of held locks (`navigator.locks.query()`) followed by a delete is not enough, because a discarded tab can wake, take its lock and write between the snapshot and the delete.
- A free writer lock alone never ends a session, and there is no shorter reclaim delay. Browsers release the lock of a tab they discard to save memory, fire the same `pagehide` event (`persisted` false) as for a real close, and return the tab later with its identifier, expecting its data. A page cannot tell a discard from a close, so the data of a closed tab stays until its idle limit, or until the session's own explicit end action deletes it at once.
- One writer per session, enforced with an exclusive lock (Web Locks API or shell equivalent). A second window on the same session is read-only with a visible notice.
- Platforms that kill suspended processes (iOS) are documented as ending the session only by the end action or idle limit, not by process death.
- Warn before close while unsaved output exists.

Verification: a manual procedure covering reload, page navigation, app switch, window close, duplicate tab, and a fresh tab, window or second instance opened while another session is live (the live session's data survives, including across its own reload), a later launch after a closed session's idle limit (its data is removed), and a tab discarded by the browser (for example from `chrome://discards`), a fresh tab opened while it is discarded, and a return to the discarded tab (its data survives); and a discarded tab past its idle limit that wakes and writes while a fresh tab's cleanup is deciding on its session (the work written after waking survives).

#### 2.2.1 Equivalents for `os-app` and `os-tool`

The §2.2 guarantee applies unchanged, and its cleanup rule applies with the distinction between `transient` and `retained` sessions below. Outside a browser, a free writer lock means the holding process has exited, because the OS releases a file lock only then; so `transient` sessions may also be reclaimed after a reclaim delay declared by the application (default 60 seconds), which §2.2 does not allow for browsers; these are the mechanisms that stand in for tabs, `sessionStorage` and Web Locks outside a browser.

- **Session scope.** `os-app`: one session per application window, or per process for a single-window application. `os-tool`: one session per invocation, unless the tool offers a named session (for example `--session <id>`) that spans invocations; a daemon's session lasts for its process unless it declares otherwise.
- **Identifier.** Generated at session start and held in process memory. An `os-app` that restores windows after its own restart stores the identifier with its window state; a named `os-tool` session takes it from the caller.
- **Data.** A `sessions/<identifier>/` directory under the per-user OS data location (§3.1), on a local filesystem. The directory holds the session data, a last-activity time updated on every write, and the session kind. Reads do not count as activity: a session that is only read for longer than its idle limit may be reclaimed, and an application that needs read-only sessions kept writes an activity time when it opens them:
  - `transient`: an unnamed `os-tool` invocation, a daemon's process session, or an `os-app` window that is not restored after restart;
  - `retained`: a named `os-tool` session, or an `os-app` window session kept so it can be restored after a restart or crash.
- **Resume.** A process resuming an existing session (a restored window, or a named `os-tool` session) takes and verifies its writer lock, then applies the idle limit before any write, using the recorded activity time, or, if none is recorded, the directory's modification time read before the resume opened or created any file in it: if the idle limit has passed, the session has expired, is deleted in the deletion order, and a new session starts. A resume never refreshes the activity time of an expired session. A resume opens the session's existing lock file and never creates the directory or the lock file. If the directory or its lock file is missing when the resume begins, or disappears before the lock is verified (another process ended or reclaimed the session meanwhile), the resume reports the session as missing, not resumed; a new session it then starts is reported as new. A lock-identity retry during a resume repeats the resume from its existence check, not from creating the directory.
- **Start order.** A new session creates its directory, takes and verifies its writer lock (lock identity, below), and only then writes its kind and first activity time. A directory with no recorded kind or activity time (a session still starting, or one that crashed while starting) is treated as `retained`, with the directory's creation or modification time as its last activity.
- **Writer lock.** An exclusive, non-blocking OS file lock on a lock file inside the session directory, held for the life of the session. The lock must belong to the open file, not to the process, so that two windows or sessions in one process exclude each other and closing one descriptor does not release another's lock: `flock` on macOS and Linux, and `LockFileEx` on Windows. These are the only mechanisms, so every version and build of an application that shares a session store uses the same one: on Linux, `flock` and other lock types do not see each other, so a mix would let two writers hold one session. Open-file-description locks (`F_OFD_SETLK`), traditional `fcntl` record locks (`F_SETLK`) and `lockf` are not used; the last two are also process-scoped. The lock file is opened close-on-exec (`O_CLOEXEC`; a non-inheritable handle on Windows), and a session process does not fork without exec while holding it, so a child process cannot keep the lock after the session exits. A process also never runs cleanup on a session directory it holds open itself. The OS releases the lock when the process exits, so a crashed session becomes reclaimable. A second process on the same session (a second window restoring it, or a second invocation of a named session) is read-only with a visible notice or message, or exits with a documented status.
- **Lock identity.** A lock grants rights only while the locked file is still the file at the lock path, because ending and cleanup delete lock files, and a process may lock a lock file that another process deleted after the first process opened it. After every lock acquisition (to start, resume, end or clean up a session), the process compares the locked file with the file now at the lock path: device and inode on macOS and Linux (`fstat` on the open file against `stat` on the path), the volume serial number and 128-bit file ID on Windows (`GetFileInformationByHandleEx` with `FileIdInfo`). If the path is missing (including a create inside a session directory that is being removed, which fails with `ENOENT` on Linux and `EINVAL` on macOS), names a different file, or cannot be opened because the file is being deleted (only `ERROR_ACCESS_DENIED` on a delete-pending file on Windows; other access errors are reported), the process releases the lock and starts over: a starting or resuming session waits briefly (a randomized 10–100 ms) and repeats, at most three times before reporting the session busy and closing every descriptor it opened; a starting session repeats from creating the directory, and a resuming session repeats from its existence check (Resume, above), so it never creates the directory. Cleanup moves on to the next directory. On Windows the lock file is opened with `FILE_SHARE_READ`, `FILE_SHARE_WRITE` and `FILE_SHARE_DELETE`, so other processes can open it to test the lock and its holder can delete it. A file in a session directory that a process reads without holding its lock (the activity time read by a resume or by cleanup's lockless path) is opened with the same sharing, so the lock holder can still delete it.
- **Directories without a lock file.** Cleanup opens an existing lock file without creating one. A directory with no lock file is a session still starting, or one that crashed while starting, and is treated as `retained`. Cleanup first opens the directory and keeps it open until it finishes, because a held directory cannot have its identity reused (ext4 and other filesystems reuse a removed directory's inode at once). If the directory cannot be opened because it is missing, or on Windows because another process is removing it (`ERROR_SHARING_VIOLATION`), cleanup moves on. From the open directory it reads its last activity (its recorded activity time, or else its modification time), before it creates any file; only if the idle limit has passed by that reading does it create the lock file exclusively inside the open directory (`openat` with `O_CREAT | O_EXCL` on macOS and Linux; on Windows `CREATE_NEW`, with the directory handle held without `FILE_SHARE_DELETE` so the directory cannot be removed or replaced), lock and verify it, and check again. If the directory now at the path is not the open directory (device and inode, or volume serial number and file ID), the directory was replaced, and cleanup leaves it. If a recorded activity time has appeared since, that time decides; otherwise the reading taken before the lock file was created stands, because creating the file changes the directory's modification time. On this path the idle limit alone decides, whatever kind the session has recorded meanwhile: the reclaim delay never applies. It deletes the directory in the deletion order only if the idle limit has still passed. On Windows it closes its directory handle after deleting the lock file and before removing the directory, because the handle it holds without `FILE_SHARE_DELETE` would block that removal. If the exclusive create fails, another process created the lock file first, and cleanup moves on.
- **Deletion order.** A process deletes a session directory only while holding a verified lock on it: first the session's data, then the lock file, then the directory itself. If the directory is not empty at the last step, because a new session with the same identifier has started in it, the directory is left in place.
- **Cleanup.** At session start, for each other session directory, take its lock without waiting. A directory whose lock cannot be taken is never deleted. With the lock taken:
  - `transient`: delete the directory if its last activity is older than the reclaim delay, or its idle limit has passed;
  - `retained`: delete the directory only if its idle limit has passed; the reclaim delay never applies.

  Otherwise release the lock and leave the directory.
- **End.** Closing an `os-app` window, after the unsaved-output warning, deletes that session's directory. Quitting deletes the directories of `transient` window sessions; an application that restores windows keeps the `retained` sessions of the windows it will restore. An unnamed `os-tool` invocation deletes its session directory on normal exit; a named session ends only by an explicit end command or its idle limit. After a crash, a `transient` session is reclaimed by the next session start under the cleanup rule; a `retained` session is kept for restore until its idle limit.

Verification adds, for `os-app` and `os-tool`: two concurrent instances, neither of which deletes the other's data; a forced kill of a `transient` session followed, after the reclaim delay, by a new instance that reclaims it; a clean close that removes its own data; for named sessions, a second invocation that is read-only or exits as documented, an idle named session that survives other invocations past the reclaim delay, and one that is reclaimed after its idle limit; for `os-app` window restore, a window session killed and restored after the reclaim delay with its data intact; and a session directory with no recorded kind that is not deleted before its idle limit; and two windows of one `os-app` process on different sessions, neither of which can take or delete the other's session; and lock-identity races: a starting session that locks a lock file deleted by a concurrent end, and a cleanup that locks a lock file replaced by a restarted session, each detect the change and take no writer or delete action; a resume after the idle limit that expires the session instead of resuming it, including a session with no recorded activity time; a resume during which the session is ended, reclaimed, or partly deleted, which reports the session missing and creates no file; a lockless directory replaced between cleanup's reading and its exclusive create, with an old modification time, that is left in place; and no save lost (read back under the verified lock) under concurrent end, cleanup, crash and edit loops.

### 2.3 `browser-local`
Data persists in origin storage under browser eviction rules. The application requests persistence (`navigator.storage.persist()`), ships export and import from the first release, and states in its README that the browser may evict data. Pages opened from `file://` are out of scope for this class because origin handling is inconsistent across browsers.

### 2.4 `device-durable`
Data persists in the application's per-OS-user container for the life of the installation. One store per OS user account.

Backup coverage depends on the OS. The application promises inclusion in OS backups only where the OS backs up the container by default:

| OS | Default container | Durability route |
|---|---|---|
| macOS | `~/Library/Application Support/<app>` (included in Time Machine unless excluded) | OS backup, plus export and import |
| iOS | App container outside `Caches` and `tmp` (included in device and iCloud backups) | OS backup, plus export and import |
| Windows | `%APPDATA%\<app>` or `%LOCALAPPDATA%\<app>` (not covered by Windows Backup) | Export and import |
| Linux | `$XDG_DATA_HOME/<app>` (XDG defines the location, not a backup) | Export and import |
| Android | App-private storage | Export and import |

Where the route is export and import, the README states that OS backups do not include the data and that export is how the user keeps a copy.

Rules:
- Export and import through a versioned format from the first release.
- Migrations ship with the application and run at launch. They are forward-only. The data directory is backed up before migration; failure restores the backup and reports. This replaces the hosted rollback-block rule. It is standing variant SV-1 (C-50), declared in the adoption record with a yearly review, not an exception.
- Third-party authorization may lapse during inactivity. A returning user sees their data with a reconnect prompt, never an empty store.

Verification per release, by documented procedure on each shipped OS: data survives application update and OS restart. On macOS and iOS, data also survives an OS backup-and-restore cycle. On every OS, an export imports into a fresh installation with no loss.

### 2.5 `hosted-durable`
Data persists in server Postgres under the operator's backups.

Rules:
- Scheduled logical backups or provider backups with a tested restore. Backups and the tested restore cover every authoritative store, including `Blobs`; the restore test verifies that restored rows reference blobs that are present.
- Migrations with rollback blocks per the baseline; timestamp-prefixed names; one migration per commit; never edit an applied migration; applied automatically before the application accepts traffic.
- Row-level security on every user-owned table is mandatory for this class (companion page `coding-standards-hosted-postgres`, confirmed). The application-layer scoping invariant (§3.3, C-10) is additionally required so the same code is correct in classes where RLS is unavailable. Behavioural RLS tests: for each user-owned table, a test connected as the application's request role with user A's identity asserts it cannot read, update or delete user B's rows or insert a row owned by B, and asserts in the catalog that RLS is enabled and forced (`pg_class.relrowsecurity`, `relforcerowsecurity`).
- Environment separation: distinct databases and secret sets for development, test and production; a committed `.env.example`; a seed script for the owner and an empty store.
- A separate service role for migrations and administration from the role the application uses for requests.
- Statement timeouts and explicit pool limits per role; request transactions are short and bounded; long-running work runs through `Jobs`, not in request handlers.
- Parameterized queries only.
- Health endpoint that checks the database; structured logs with request identifiers; rate limiting on public endpoints.
- One application, one database: a `hosted-durable` store has exactly one writing application (companion page non-goal). A second writer is the §3.4 trigger for REMOTE, not a shared schema.
- Destructive schema changes use expand/contract across releases; prepared statements for hot paths.
- Exposure tiers (D-12). The architecture document declares the deployment `public` (reachable from the internet without an access gate) or `gated` (every request passes the access gate below). A `public` deployment also has:
  - a connection pooler (PgBouncer or provider equivalent) in front of Postgres;
  - ephemeral state (sessions, rate counters) in a KV store, not in Postgres tables;
  - bot protection on public endpoints, in addition to rate limiting.

  A `gated` deployment may connect to Postgres directly within its pool limits and may keep ephemeral state in Postgres tables; it adds the pooler and KV store when load needs them. Every other rule in this section applies to both tiers.
- With `identity = seeded-owner`, an access gate (private network, identity-aware proxy, or localhost) stands in front of the application. `identity = none` is not allowed with `hosted-durable`; a single-owner deployment uses `seeded-owner` behind the gate (§5).

### 2.6 `shared-data` (reserved)
Multiple applications read one database that a single service owns and writes; consumers are REMOTE (companion page `coding-standards-platform-model-remote`). This does not relax the one-application-one-database rule of §2.5; it is the REMOTE arrangement for the case where that rule would otherwise be broken. Constraints only, in §3.8.

## 3. Rules bound to dimension values

### 3.1 Packaging
- `single-file`: the companion page `coding-standards-standalone-html5` (exported; owner-confirmed 2026-10-30) defines the `single-file` + `state = none` + `network = none` combination exactly: no origin storage of any kind, no network APIs (`fetch`, `XMLHttpRequest`, `sendBeacon`, WebSocket, Service Worker, WebRTC, EventSource, `importScripts`), no external resource URLs, the Content-Security-Policy meta tag `default-src 'self' 'unsafe-inline'; connect-src 'none'; frame-src 'none'; object-src 'none'`, URL fragment or query string as the only shareable state, client-generated downloads only, user-initiated links with `rel="noopener noreferrer"`. The no-network and external-resource assertions and the artifact contract apply to every `single-file` artifact regardless of `state`. Origin storage (IndexedDB or OPFS) is permitted only when `state = session` is declared and the §2.2 lock and cleanup rules are met; `state = browser-local` with `single-file` requires an exception. No embedded database engine (WASM Postgres or SQLite). The [artifact contract](artifact-contract.md) and the C-21 size baseline apply. The page's mandated build stack is recorded in the TypeScript binding (TS-6).
- `hosted-web`: installable (web manifest, offline shell) when `state` is `session` or `browser-local`.
- `native-shell`: the bundle contains all executable code; no remotely loaded scripts (Apple App Review 2.5.2). The shell must add native value beyond displaying pages (App Review 4.2): file pickers, sharing, OS-container storage. The web application is unchanged inside the shell: no platform-specific branches in application code; the shell is `platform-shell` class and talks to the web layer through one typed message port (C-30), as the companion page's `WKScriptMessageHandler` bridge does. Loading the bundled HTML by file URL is permitted when `state = none`; when `state` is anything else the pages are served from a stable custom origin, never `file://`, so storage has a fixed origin. The shell toolkit is an application choice recorded in the adoption record (`profile.shell`): the companion page's Swift/SwiftUI shell is the default for iOS and macOS; Tauri 2 (Rust) is permitted for macOS, Windows and Linux; Kotlin for Android. Shells live in the application repository under a platform-named directory. Supersedes the companion page's "the wrapper doesn't add a storage layer" rule where `state = device-durable` (ADR-0002).
- Mobile (D-6): iOS and Android ship as `native-shell` around the web application, as standalone apps that work offline. The shell is Swift on iOS and Kotlin on Android, both `platform-shell` class; application code stays in the web layer. A mobile application with its own native user interface is outside these standards until an ADR adds it. A draft binding stub may be declared before its promotion, with the minimum obligations of its class column in the coding core ([binding promotion](../governance/authority-and-release.md#binding-promotion)).
- Browser support (D-13), for `single-file`, `hosted-web` and the web layer of `native-shell`: the application supports the current version of every modern HTML5 browser. Obsolete versions are not supported. Where a feature cannot work in every browser, support follows this order: Chrome, Safari, Edge, Chromium, Firefox, Opera. The architecture document lists each feature that does not work in every supported browser, the browsers it misses, and its fallback or the notice the user sees.

- `os-app` (ADR-0005): a standard-OS application for Windows, macOS or Linux with its own native user interface, written in an `application`-class binding. The UI toolkit is an application choice recorded in the adoption record (`profile.ui`); open, cross-platform toolkits are preferred. VIEW rules apply to native widgets: C-18 identifiers map to the toolkit's accessibility or automation identifiers. The bundle contains all executable code. A build distributed to others (download, store, package repository, or a copy given to another person) is signed for its platform (Windows Authenticode, Apple Developer ID with notarization, a signed Linux package or repository); builds the owner makes and runs only on their own machines, including offline copies between them, may be unsigned and are marked as local in their version string or build metadata. Per-user data lives in the OS-defined location (Windows `%LOCALAPPDATA%` or `%APPDATA%`, macOS `~/Library/Application Support`, Linux `$XDG_DATA_HOME` and `$XDG_CONFIG_HOME`). Updates to distributed builds arrive through a signed channel. Platform differences live in port implementations only; PURE, STATE and DATA are unchanged across operating systems and across editions with other packaging. Per-OS packaging files live under platform-named directories. `state` is `none`, `session` or `device-durable`; `session` uses the §2.2.1 mechanisms.
- `os-tool` (ADR-0005): a command-line program or a daemon on Windows, macOS or Linux, with no interface beyond the terminal or service manager, written in an `application`-class binding. Inputs arrive through arguments, standard input, environment and configuration files, all validated (C-15); precedence is arguments over environment over configuration file. Exit status 0 means success; every non-zero status is documented. Human-readable output goes to standard output and diagnostics to standard error; a machine-readable mode emits JSON carrying `schemaVersion`. Daemons run under the OS service manager (systemd, launchd, Windows Service Control Manager), stop cleanly on the manager's stop request, write structured logs, and run with no privileges beyond those declared in the adoption record as `profile.privileges` (an empty list means none beyond the invoking user). `state` is `none`, `session` or `device-durable`, with `session` using the §2.2.1 mechanisms; localization `scope` is normally `none`.
- `backend-service` (ADR-0005): a network service without its own user-facing interface, written in an `application`-class binding, consumed by other applications through a versioned contract. The service is the MODEL owner of its store; consumers reach it as REMOTE. The contract is published as one schema source (OpenAPI or JSON Schema; C-30) and stays backward compatible within a major version. The §2.5 operational rules apply when `state = hosted-durable`. Callers authenticate (`identity = authenticated`), or the service sits behind the §2.5 access gate with `identity = seeded-owner`. The default delivery format is an OCI container image. `network` is `required`. Linux is the preferred operating system (proposed for 1.8.6.0).
- Environment-mandated components (proposed for 1.8.6.0), for every packaging value: the hosting environment or an external (corporate) standard may provide or require components, such as the operating system, a datastore, a service or an application. Each one is recorded as a BL-7 mandated binding (`authority: org-mandated`) with `provided` targets (§3.6). A mandate overrides a preference stated here, and it is not a C-27 exception.

### 3.2 Store
- Datastore order (proposed for 1.8.6.0): PostgreSQL first, then other SQL databases, then non-SQL sources such as other databases and file systems. The rules below apply to a store the application chooses. A store that the hosting environment or an external standard mandates is recorded as a BL-7 mandated binding (`authority: org-mandated`, §3.6); it is not a C-27 exception. A case that relational and object/relational databases do not suit is decided by an ADR in the application.
- One SQL dialect for a chosen store: Postgres, limited to features the embedded WASM build supports, so `hosted-durable` and `device-durable` editions share schema and migrations.
- Rows hold identity, relationships, constraints, and any attribute that is filtered, joined or sorted. `jsonb` holds source payloads, provenance, and unmodeled attributes.
- No references inside JSON documents that need integrity; such references become foreign-key columns.
- Every JSON document carries a `schemaVersion` and is validated at the boundary on read and write.
- A JSON field that becomes a query target is promoted to a column. JSON indexes require a measured need.
- Binaries live in `Blobs`, never in the database. `blob-only` stores are content-addressed and scoped by session or user.
- Export formats are versioned independently of the database schema.

### 3.3 Identity and scoping
- Every user-owned row carries `user_id`. Libraries or workspaces belong to a user; third-party accounts link to a user and are not the user.
- Scoping filters are domain invariants in STATE or PURE and are unit-tested there. Database row-level security is mandatory for `hosted-durable` (§2.5) and unavailable in embedded engines; the application-layer invariant is what makes the code portable between the two.
- `device-user`: a UUID created on first launch in the OS account's container.
- `seeded-owner`: one owner row seeded at setup; no login UI. Requires the §2.5 access gate.
- `authenticated`: login through a real session.
- **User scope comes only from verified credentials.** The `user_id` that scopes a request derives from a verified end-user credential (a session or token the service validates itself) or from an authorized, verifiable delegation: a token issued for that end user and checked by the service, for example through [OAuth 2.0 Token Exchange](https://www.rfc-editor.org/rfc/rfc8693). A user identifier supplied by the caller in a body, header, query or path is never trusted as scope. A call that carries only a service credential acts as the service: it may perform service-level or `seeded-owner` actions and nothing scoped to an end user. This applies to every `backend-service`, including multi-user services reached by other applications on behalf of their users, and to any `authenticated` application that accepts calls made with service credentials. Check, wherever service credentials are accepted: a test where a service credential with a mismatched user claim is denied, and a valid delegation for the same user is allowed.
- No uniqueness rule may assume a single user. No sharing or visibility features exist until an ADR adds them.
- Personal data: an application with `identity = authenticated`, or one that holds personal data of people other than its single owner, follows the [personal data](personal-data.md) rules PD-1 to PD-5 (inventory, export, deletion, retention, logs).

### 3.4 Editions
Editions of one application with different `packaging` are separate MODELs. They do not synchronize. Interchange is export/import only. Synchronization requires an ADR.

### 3.5 Network
- `optional-refresh`: all stored data is readable offline; remote calls only add or update.
- `required`: the application may refuse to start without connectivity but must still fail with a message, not a blank page.

### 3.6 Platform ports
Ports are typed interfaces with semantic names, not implementations. Core code (PURE, STATE, DATA) imports none of them; CONTROLLER mediates. Each port has a default implementation per packaging value. An application may substitute another implementation by recording the choice and reason in its adoption record (`profile.ports[].implementation`); substitution is a declaration, not an exception, unless it breaks a rule in §2 or §3.

| Port | Role | Contract | Default: single-file / hosted-web | Default: native-shell | Default: hosted server |
|---|---|---|---|---|---|
| `Store` | MODEL (hosted, device) or REMOTE (shared-data) | Postgres dialect, PGlite subset, schema-sourced row types (C-30); each binding names its library | PGlite (IndexedDB) for `browser-local`; forbidden for `single-file` | PGlite in the app container (supersedes the companion page's SQLite-first guidance; ADR-0002) | Postgres |
| `Blobs` | PLATFORM-AMBIENT | Content-addressed, scoped by session or user | OPFS, IndexedDB fallback | App container directory | Object storage or filesystem |
| `Files` | PLATFORM-AMBIENT | Pick, save, share | File System Access API, `<input type=file>` and download fallback | Native dialogs via the shell | Upload/download endpoints |
| `Secrets` | PLATFORM-AMBIENT | Get and set by name; never logged | None (no secrets in browser-only profiles) | OS keychain via the shell | Environment or KMS |
| `Jobs` | PLATFORM-AMBIENT | Resumable from checkpoint; one run per scope; progress and cancellation | Web Worker | Web Worker or shell background task | Server worker |
| `Identity` | PLATFORM-AMBIENT | Resolves the current user identifier from verified credentials only (§3.3) | None or stored UUID | OS-account UUID (`device-user`) | Seeded owner; for `authenticated`, the hosting environment's authentication and authorization; where it supplies none, well-regarded libraries (non-normative examples: Better Auth, CASL or casbin, argon2), recorded in `.architecture-bindings.json`. No home-grown authentication or authorization |
| `Compute` | PLATFORM-AMBIENT | Selects and drives a compute backend for PURE kernels; fallback chain declared ([compute components](components/compute.md) CK-2, CK-6) | WebGPU, WebGL 2 fallback, CPU | As single-file / hosted-web inside the shell | CPU; recorded accelerator implementation |
| `LanguageModel` | PLATFORM-AMBIENT | Provider-neutral calls to hosted LLM services ([LLM services](components/llm-services.md)) | None in the browser (no secrets); through a backend | Through a backend, or a user-supplied key in the OS credential store | Perplexity Agent API adapter |
| Clock, identifiers | PLATFORM-PURE binding (BL-7) | UTC; UUID v7 | Hub default binding | Hub default binding | Hub default binding |

Defaults for the ADR-0005 packaging values:

| Port | `os-app` | `os-tool` | `backend-service` |
|---|---|---|---|
| `Store` | Postgres dialect within the PGlite subset; the local engine (embedded or bundled Postgres) is named as the `Store` port's `implementation` in the adoption record, never `default` | As `os-app`, or none | Postgres |
| `Blobs` | Per-user OS data directory | Per-user OS data directory or paths given as input | Object storage or filesystem |
| `Files` | Native dialogs through the UI toolkit | Paths from arguments or configuration | Upload and download endpoints |
| `Secrets` | OS credential store (macOS Keychain, Windows Credential Manager, Linux Secret Service) | OS credential store or environment | Environment or KMS |
| `Jobs` | Background threads or tasks with progress and cancellation | The process itself; daemons under the service manager | Server worker |
| `Identity` | OS-account UUID (`device-user`) | None or `device-user` | Verified end-user credentials or verified delegation; service credentials grant service-level access only (§3.3) |
| `Compute` | Native WebGPU implementation or Vulkan, CPU fallback | As `os-app` | CPU; recorded accelerator implementation |
| `LanguageModel` | Through a backend, or a user-supplied key in the OS credential store | As `os-app` | Perplexity Agent API adapter |
| Clock, identifiers | Hub default binding | Hub default binding | Hub default binding |

An adoption record lists which ports the application uses and, where it departs from the default, the implementation chosen. Applications also commit three declaration files from the PLATFORM/MODEL/REMOTE companion page: `.architecture-bindings.json` (mandated bindings per target with integrity hashes), `datastore-ownership.json` (the MODEL or REMOTE owner of each store; required when `store` is not `none`), and the PLATFORM-PURE allowlist (C-4, C-25).

`.architecture-bindings.json` holds `schemaVersion` 1 and a `bindings` array ([template](../templates/architecture-bindings.json)). Each entry has an `id`, the `capability` it covers, an `authority` (`org-mandated` when the hub or the owner requires the library, `team-editable` when the application chose it), an `owner`, a `policyReference`, a `reviewOn` date (bindings are standing policy and are reviewed yearly; unlike exceptions, they do not expire), and `targets`: for each deployment target, the import `specifier`, the `package`, its locked `version` and `integrity` hash, and the `importedBy` paths. A concern met without a library (for example built-in `Intl` formatting or native numbers) is stated under `notMandated`. A component the environment provides rather than a library the application imports, such as a mandated datastore, operating system or service (proposed for 1.8.6.0), gives `provided` (the component and its version) in each target in place of `specifier`, `package`, `version`, `integrity` and `importedBy`. The C-25 check skips those targets, and review confirms them at each `reviewOn`. The identity libraries named above (Better Auth, CASL or casbin, argon2) are non-normative examples for when the hosting environment supplies no authentication or authorization. UUID v7 identifiers and a UTC clock are hub defaults, not mandates: an application records the one it uses as `team-editable`, or as `org-mandated` when the owner declares it so for that application, and an `org-mandated` entry changes only with owner approval. Where the hub names no default (the date-time library, C-43's formatting binding), the entry names the application's own choice. The C-25 check compares the manifest with the lockfile and the source imports.

**Store access** (proposed for 1.8.6.0). The `Store` adapter uses the first method available, in this order:

1. subroutine calls the environment provides;
2. remote procedure calls;
3. stored procedures;
4. an SQL interface library, meaning the binding's Store library;
5. raw SQL.

Where the datastore is reached only through a provided API, that API is the `Store` implementation. The application records it as a port substitution (`profile.ports[]` with `implementation` and `reason`). The API's contract schema is the one schema source for that boundary (C-30). §3.2 applies only to stores the application itself owns. These calls are data I/O, so C-51 applies.

**Auditing and logging** (proposed for 1.8.6.0). Access auditing and logging use the hosting environment's facilities, such as its access logs, audit trail and log collection. Where the environment supplies none, a well-regarded library is used and recorded in `.architecture-bindings.json`. A home-grown auditing or logging mechanism is a departure and needs a C-27 exception. Shaping entries in the application, such as structured fields and request identifiers, is not a mechanism of its own. LM-14, PD-4, PD-5 and the `hosted-durable` structured-logs rule (§2.5) say what is logged and for how long; this rule says whose facility logs it.

### 3.7 Localization
- `scope = none`: no translated text and no locale-sensitive formatting; strings and formats are fixed in the base language. Core group K does not apply.
- `scope` includes `language`: C-32 to C-41 apply. The application declares its translation domains (C-36) and its supported-locale list in its adoption record.
- `scope` includes `numeric`: C-42 and C-43 apply.
- `scope` includes `datetime`: C-43 applies; C-44 is reserved until a concrete application.
- `mode = dynamic`: the user changes locale, numeral system or other preferences at run time without reinstalling; all supported locales ship in the artifact (subject to C-40 pruning). This is the only mode defined.
- `mode = static` (reserved): the locale set is fixed at build, install or first launch, and changing it may require reinstalling or re-downloading. Expected shape: translations remain data (C-14), so static mode is a packaging selection over the same files, not a code change. Details wait for a concrete case (likely a `native-shell` edition with per-store localization).
- Locale-sensitive data that is not translation (for example, a table of Han glyph variants selected by language tag) is DATA under C-14 with the selecting locale injected (C-43); it does not by itself make `scope` include `language`.

### 3.8 Reserved-value constraints (apply to all applications now)
- Identifiers are UUIDs; no per-table sequences in exported or shared data. Links may also use unique semantic symbols (C-16, proposed for 1.8.6.0).
- Timestamps are stored in UTC with explicit offsets at boundaries.
- Integrity constraints that matter are enforced in the database, not only in client code.
- Write operations are idempotent or carry an idempotency key.
- Numerical code is isolated in PURE modules with typed-array interfaces, declared precision, deterministic results, and no I/O, so a kernel can move to a native or batch binding without touching the application.

## 4. Named profiles (shorthands)

| Profile | state | packaging | store | identity | network | compute | localization |
|---|---|---|---|---|---|---|---|
| Standalone static | none | single-file | none | none | none | interactive | any scope, dynamic |
| Standalone session | session | single-file or native-shell | blob-only | none | none | interactive | any scope, dynamic |
| Browser-local tool | browser-local | hosted-web | blob-only or sql+json | none | none or optional-refresh | interactive | any scope, dynamic |
| Packaged local | device-durable | native-shell | sql+json+blob | device-user | optional-refresh | interactive | any scope; static reserved |
| Hosted | hosted-durable | hosted-web | sql+json+blob | seeded-owner or authenticated | required | interactive | any scope, dynamic |
| Desktop application | none or device-durable | os-app | none or sql+json+blob | none or device-user | any | interactive | any scope, dynamic |
| OS tool | none or device-durable | os-tool | none or blob-only | none or device-user | any | interactive | none |
| Backend service | hosted-durable | backend-service | sql+json+blob | authenticated or seeded-owner | required | interactive | none |
| Shared-data enterprise (reserved) | shared-data | server-cluster | sql+json+blob | authenticated | required | interactive | any |
| Numerical (reserved) | any | batch or any | any | any | any | kernel | none |

## 5. Declaration and checks

- Applications declare all seven dimensions and the ports used in `STANDARDS-ADOPTION.json` schema version 2. Schema version 1 is accepted only for records pinned at or before 1.0.0.0; it carries no profile, so none of the checks below apply to it.
- Hub check (`tools/validate.mjs`): presence and allowed values of each dimension, the per-packaging fields (`shell`, `ui`, `privileges`), and these cross-dimension constraints:
  - `single-file`: `network = none`; `store` is `none` or `blob-only`; `state` is `none`, `session` or `browser-local`;
  - `os-app` and `os-tool`: `state` is `none`, `session` or `device-durable`;
  - `backend-service`: `network = required`; `identity` is `authenticated` or `seeded-owner`.
  - `hosted-durable`: `store`, `network` and `identity` are not `none` (a single-owner deployment uses `seeded-owner`);
  - a `sql` binding: `store` is `sql+json` or `sql+json+blob`;
  - `state = none`: `store = none` (§2.1);
  - a `c` or `cpp` binding: a `memoryUnsafe` entry in that language (MU-1).
  Other combinations are checked by the application checks and architecture review below, not by the hub.
- Hub field checks: no string containing a template placeholder (a `<…>` token not attached to an identifier, other than a C or C++ header name such as `<stdio.h>`; `Name <email>` and generics such as `Result<T, E>` pass) and no leading or trailing whitespace in any string; each approved release's `commit`, when recorded, equals its tag and every adoption `sourceCommit` for that release; every record declares an `application`-class binding, because every packaging ships code, except a pre-code record (`"preCode": true` with `"bindings": []`), which fails once any source file exists in the application repository outside `docs/`, dependencies and build output; non-empty `applicationRepository`, `policyVersion`, `approvedBy` and `adoptedOn`; `sourceTag`, when present, equals `standards-` plus `policyVersion`; `memoryUnsafe` languages have a binding file, `reviewPaths` items are non-empty, and first-party C and C++ standards come from the MU-8 list; binding languages are lower-case names with a binding file; a record with `identity = authenticated` or `"personalData": true` names PD-2 to PD-5 in `checks[]`, and `personalData` is not `false` under `authenticated`; `standingVariants` entries name a variant the coding core defines (C-50), with an `owner` and a `reviewOn` date, and meet its condition (SV-1: `state = device-durable`); each `checks[]` entry has a `requirement` in which every rule ID with a hub prefix (such as `C-12` or `AX-7`) is one the standards define, an `enforcement` of `automated` or `manual-review`, and a `command` when automated.
- Application checks: import direction for ports; engine prohibition under `single-file`; bundle completeness under `native-shell` and `os-app`; signing of distributed builds under `os-app`; documented exit codes under `os-tool`; published contract schema under `backend-service`; backup-before-migrate under `device-durable`; scoping invariant tests under any `identity` other than `none`; the §3.3 mismatched-user-claim test wherever service credentials are accepted.
- Architecture review adds: declared profile matches ports and store actually used.

## 6. External constraints referenced

- WebKit storage eviction: [Tracking Prevention](https://webkit.org/tracking-prevention/) and [Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/).
- Apple App Review Guidelines [2.5.2 and 4.2](https://developer.apple.com/app-store/review/guidelines/).
- PGlite [filesystems](https://pglite.dev/docs/filesystems) and [Drizzle PGlite driver](https://orm.drizzle.team/docs/connect-pglite).
- MusicKit [automatic token generation](https://developer.apple.com/documentation/MusicKit/Using-Automatic-Token-Generation-for-Apple-Music-API) (Apple platforms) versus [developer tokens](https://developer.apple.com/documentation/applemusicapi/generating-developer-tokens) (other platforms require a signing service).

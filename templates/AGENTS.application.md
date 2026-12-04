# Application Agent Contract

Read the repository's README, architecture, adopted standards, ADRs, and exception manifests before implementation. Establish their versions and applicable target.

Inspect the actual code before selecting tooling. Keep domain computation pure and single-sourced, effect sequencing explicit, and names responsibility-based according to the adopted policy.

Checkpoint substantial plans before build phases. Use terse/decomposed commits and run the actual repository checks.

Do not silently change standards versions, data meaning, mandated bindings, architecture ownership, or exceptions. Reviews do not authorize remediation.

## Delivery profile directives (fill from STANDARDS-ADOPTION.json)

- Profile: state `<value>`, packaging `<value>`, store `<value>`, identity `<value>`, network `<value>`, compute `<value>`, localization scope `<none | language, numeric, datetime>` mode `<dynamic>`, domains `<...>`, locales `<...>`. Rules bound to these values are in profiles §3 (`standards/profiles.md` in the hub); apply them without re-deriving.
- Ports used: `<Store | Blobs | Files | Secrets | Jobs | Identity | Compute | LanguageModel>`, each with its implementation (`default` per profiles §3.6, or the recorded substitute). PURE, STATE and DATA modules import none of them; CONTROLLER mediates. Do not change a port implementation without updating the adoption record.
- Bindings: `<language>:<class>` pairs from the adoption record (classes: application, platform-shell, tooling, analysis, schema). Follow `standards/bindings/<language>.md` for how each core rule `C-n` is checked; the class column in `coding-core.md` sets which rules are mandatory. Domain calculation outside an application binding is ported, never excepted. Shell is invocation glue only.
- Component rule sets that apply: memory-unsafe code (MU) for each `memoryUnsafe` entry, compute (CK) for compute components, LLM services (LM) where `LanguageModel` is used, portability (PT) for components named under PT-1 (if none are named, PT-2 and PT-3 apply only to cross-binding contracts), and views and accessibility (VW, AX) where a VIEW exists.
- Portability: components named under PT-1 `<none, or the list>`; value semantics per the architecture document (PT-5); core code uses plain values and errors as values (PT-4); stored data, exports and cross-binding messages use neutral formats (PT-6); keep UI and test identifiers stable (PT-9).
- Views: refer to design tokens by name (VW-4); keep the AX-7 scan and its baseline current; command-line output has a plain-text mode and does not rely on color (AX-9, `os-tool`).
- Sessions outside a browser (`os-app`, `os-tool` with `state = session`): follow profiles §2.2.1 for the lock, lock identity, resume, cleanup and deletion order.
- Boundaries between bindings have one schema source (C-30). No secrets in code, config, logs or fixtures (C-31).
- Single-file packaging: no embedded database engine. Native-shell packaging: no remotely loaded code; back up before migrating when state is device-durable. Hosted with seeded-owner identity: an access gate must exist. `os-app`: all executable code in the bundle; builds distributed to others are signed, and their updates come through a signed channel. `os-tool`: validated inputs with precedence arguments, then environment, then configuration file; every non-zero exit status documented. `backend-service`: a published, versioned contract schema; user scope only from verified credentials or delegation (profiles §3.3). All three need an `application`-class binding.
- Editions of this application with other packagings are separate models; do not add synchronization.

Replace this template with the actual paths, values and commands for the application; do not leave it as an unbound generic instruction.

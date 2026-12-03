# Engineering Standards Council Evidence Package

This package supports the completed standards-only council review dated November 7, 2026. The primary deliverable is `engineering-standards-council-review.md`; the independent reports are historical inputs, and their stronger claims must be read with the separate rebuttals and final adjudication.

## Contents and scope

- **Review contract and rubric:** The explicit standards-only scope and the proposed council protocol.
- **Independent reports and rebuttals:** Fresh Fable, Opus and Sonnet reviews; original first passes remain unchanged.
- **Countermodels and receipts:** Synthetic session and localization tests, standalone ESLint results, CSP browser observations, and standards-owned validator controls.
- **Source and report hashes:** Immutable policy input hashes and frozen report receipts.
- **Synthetic fixtures:** CSP pages and illustrative session/migration models. The latter models were challenged because they omit applicable obligations; they are not reference implementations or confirmed conformant failures.

No application implementation findings or superseded application-focused reports are included. No application repository is needed to reproduce the accepted mechanism checks.

## Source baseline

The standards input is engineering-standards tag `standards-1.0.1.1`, commit `9f00458c2f11e8e057dc987b926b4cf1ec4db43e`. Source snapshots are not duplicated here; the policy input hashes permit reconstruction.

To reconstruct the input in a fresh directory containing a copy of `standards-countermodels.mjs` and the receipt files:

```sh
mkdir -p policy
gh api repos/tyohDeveloper/engineering-standards/tarball/9f00458c2f11e8e057dc987b926b4cf1ec4db43e \
  | tar -xz --strip-components=1 -C policy
sha256sum -c policy-file-receipts.sha256
npx --yes --package=node@22.23.4 -- node standards-countermodels.mjs
```

The script extracts the exact standards-validator localization function and supplies synthetic values; it does not inspect adopter records. Its session model intentionally isolates the cleanup sentence and explicitly records why that model alone is not proof of fully conformant data loss.

## CSP probe

Open `fixtures/csp/exact-policy.html` and `fixtures/csp/matched-control.html` locally in a browser. After the asynchronous probes complete, each page displays JSON; the only difference between the matched fixtures is the CSP.

Recorded parent run: Chrome 156.0.8078.48 on the sandbox browser, `file://` pages. The exact policy blocked the data image and blob worker; the matched control allowed them while the connection probe remained blocked.

These pages isolate CSP behavior rather than satisfying the complete artifact contract. Fonts and other browser engines were not tested; the fixture pair is not an approved production CSP.

## Standalone lint mechanism probe

The final parent run used Node 24.22.2 and ESLint 10.14.0, independently of any application. The receipt records a Date control, the ineffective dotted global restriction, and a property-aware repair control.

Example replay of the disputed mechanism:

```sh
printf 'Math.random();\n' | \
  npx --yes --package=node@24.22.2 --package=eslint@10.14.0 -- \
  eslint --no-config-lookup --stdin --stdin-filename synthetic.js \
  --rule 'no-restricted-globals: [error, "Math.random"]'
```

A zero exit in that challenge reproduces the mechanism mismatch; it is not a standards-compliance pass. The repair control uses `no-restricted-properties` with `object: "Math"` and `property: "random"`.

## Interpretation limits

Do not run the illustrative migration model in a directory containing important data; it creates and replaces its own `mig` directory. Its failure model was not accepted as a conformant standards counterexample, and no particular recovery algorithm is recommended merely from that model.

Source repositories, production data, real backups, native apps, and actual adopter compliance were not evaluated in the reported standards-only run. The final report distinguishes demonstrated mechanism behavior, policy ambiguities, owner decisions, and withdrawn claims.

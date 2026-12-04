import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fixture(t) {
  const destination = fs.mkdtempSync(path.join(os.tmpdir(), "standards-validation-"));
  fs.cpSync(root, destination, {
    recursive: true,
    filter: (source) => ![".git", "node_modules"].includes(path.basename(source)),
  });
  fs.mkdirSync(path.join(destination, "app"));
  t.after(() => fs.rmSync(destination, { recursive: true, force: true }));
  return destination;
}

// Application records are written to app/ in a fixture and passed with --adoption (ADR-0006).
function run(directory, extra = []) {
  const appDirectory = path.join(directory, "app");
  const records = fs.existsSync(appDirectory)
    ? fs.readdirSync(appDirectory).filter((name) => name.endsWith(".json")).sort().flatMap((name) => ["--adoption", path.join("app", name)])
    : [];
  return spawnSync(process.execPath, ["tools/validate.mjs", ...records, ...extra], {
    cwd: directory,
    encoding: "utf8",
  });
}

test("unchanged scaffold passes", () => {
  const result = run(root);
  assert.equal(result.status, 0, result.stderr);
});

test("modified historical snapshot fails", (t) => {
  const directory = fixture(t);
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, "docs/history/sources/source-manifest.json"), "utf8"));
  fs.appendFileSync(path.join(directory, manifest.files[0].path), "\nchanged\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Snapshot hash changed/);
});

test("broken local Markdown link fails", (t) => {
  const directory = fixture(t);
  fs.appendFileSync(path.join(directory, "README.md"), "\n[missing](missing.md)\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Broken link/);
});

test("unapproved application adoption fails", (t) => {
  const directory = fixture(t);
  const template = fs.readFileSync(path.join(directory, "templates/STANDARDS-ADOPTION.json"));
  fs.writeFileSync(path.join(directory, "app/unapproved.json"), template);
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Adoption not approved/);
});

test("unsafe source snapshot paths fail", (t) => {
  const directory = fixture(t);
  const target = path.join(directory, "docs/history/sources/source-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(target, "utf8"));
  manifest.files[0].path = "../outside.md";
  fs.writeFileSync(target, JSON.stringify(manifest));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsafe snapshot path/);
});

function adoptionV2(overrides = {}) {
  return JSON.stringify({
    schemaVersion: 2, status: "adopted", applicationRepository: "example-owner/example-app",
    policyVersion: "1.1.1.0", sourceRepository: "https://github.com/tyohDeveloper/engineering-standards",
    sourceCommit: "bbf37cb106110395cb695b6f002fc786ee308f5d", approvedBy: "owner", adoptedOn: "2026-10-30",
    profile: { state: "session", packaging: "single-file", store: "blob-only", identity: "none",
      network: "none", compute: "interactive", localization: { scope: "none" },
      ports: [{ name: "Blobs", implementation: "default" }, { name: "Files", implementation: "default" }] },
    bindings: [{ language: "typescript", class: "application" }],
    checks: [{ requirement: "C-2", command: "npm run lint", enforcement: "automated" },
      // PD-2 to PD-5 so that fixtures with identity "authenticated" meet the personal-data check.
      ...["PD-2", "PD-3", "PD-4", "PD-5"].map((id) => ({ requirement: id, command: "npm test", enforcement: "automated" }))],
    ...overrides,
  });
}

test("schema 2 adoption with valid profile passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2());
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("reserved profile value fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "shared-data", packaging: "single-file", store: "none", identity: "none",
      network: "none", compute: "interactive", localization: { scope: "none" }, ports: [] },
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Reserved profile\.state/);
});

test("non-default port without reason fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "session", packaging: "single-file", store: "blob-only", identity: "none",
      network: "none", compute: "interactive", localization: { scope: "none" }, ports: [{ name: "Blobs", implementation: "indexeddb" }] },
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Non-default port "Blobs" lacks reason/);
});

test("language localization without domains fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "none", packaging: "single-file", store: "none", identity: "none", network: "none",
      compute: "interactive", localization: { scope: ["language", "numeric"], mode: "dynamic", locales: ["en"] },
      ports: [] },
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /localization\.domains required/);
});

test("dynamic language, numeric and datetime localization passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "none", packaging: "single-file", store: "none", identity: "none", network: "none",
      compute: "interactive", ports: [],
      localization: { scope: ["language", "numeric"], mode: "dynamic", domains: ["ui", "units"],
        locales: ["en", "en-us", "de", "es", "fr", "it", "ja", "ko", "ar"] } },
  }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("native-shell without shell toolkit fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "device-durable", packaging: "native-shell", store: "sql+json+blob", identity: "device-user",
      network: "optional-refresh", compute: "interactive", localization: { scope: "none" },
      ports: [{ name: "Store", implementation: "default" }] },
    bindings: [{ language: "typescript", class: "application" }, { language: "swift", class: "platform-shell" }],
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /native-shell requires profile\.shell/);
});

test("undeclared language binding fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ bindings: [{ language: "cobol", class: "application" }] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /No binding for language "cobol"/);
});

test("binding class not declared by binding file fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ bindings: [{ language: "swift", class: "application" }] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /does not declare class "application"/);
});

test("rust declared as platform-shell passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ bindings: [{ language: "typescript", class: "application" }, { language: "rust", class: "platform-shell" }] }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("os-app without ui toolkit fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "device-durable", packaging: "os-app", store: "sql+json+blob", identity: "device-user",
      network: "optional-refresh", compute: "interactive", localization: { scope: "none" }, ports: [] },
    bindings: [{ language: "rust", class: "application" }],
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /os-app requires profile\.ui/);
});

test("backend-service with required network passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "hosted-durable", packaging: "backend-service", store: "sql+json+blob",
      identity: "authenticated", network: "required", compute: "interactive", localization: { scope: "none" },
      ports: [{ name: "Store", implementation: "default" }] },
    bindings: [{ language: "clojure", class: "application" }, { language: "sql", class: "schema" }],
  }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("backend-service without required network fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "hosted-durable", packaging: "backend-service", store: "sql+json+blob",
      identity: "authenticated", network: "optional-refresh", compute: "interactive", localization: { scope: "none" },
      ports: [] },
    bindings: [{ language: "clojure", class: "application" }],
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /backend-service requires network/);
});

const unsafeEntry = (overrides = {}) => ({
  name: "libexample", kind: "library", language: "c", boundary: "src/platform/ffi/example.rs",
  source: "libexample 1.2.3 sha256:" + "b".repeat(64), isolation: "wasm", reviewPaths: ["src/platform/ffi/"],
  ...overrides,
});

test("complete memoryUnsafe entry passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ memoryUnsafe: [unsafeEntry()] }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("in-process memoryUnsafe without reason fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ memoryUnsafe: [unsafeEntry({ isolation: "in-process" })] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /in-process lacks isolationReason/);
});

test("first-party memoryUnsafe without exception fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ memoryUnsafe: [unsafeEntry({ kind: "first-party", source: undefined })] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /first-party lacks exception/);
});

test("library memoryUnsafe without pinned source fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ memoryUnsafe: [unsafeEntry({ source: "" })] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /lacks pinned source/);
});

test("os-tool without privileges list fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "none", packaging: "os-tool", store: "none", identity: "none", network: "none",
      compute: "interactive", localization: { scope: "none" }, ports: [] },
    bindings: [{ language: "rust", class: "application" }],
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /os-tool requires profile\.privileges/);
});

test("os-tool with empty privileges list passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "none", packaging: "os-tool", store: "none", identity: "none", network: "none",
      compute: "interactive", localization: { scope: "none" }, ports: [], privileges: [] },
    bindings: [{ language: "rust", class: "application" }],
  }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("first-party C without language standard fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    memoryUnsafe: [unsafeEntry({ kind: "first-party", source: undefined, exception: "EXC-0001" })] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /needs a supported c standard/);
});

test("first-party C with language standard passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    memoryUnsafe: [unsafeEntry({ kind: "first-party", source: undefined, exception: "EXC-0001", standard: "c17" })] }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

const baseProfile = { state: "none", packaging: "single-file", store: "none", identity: "none", network: "none",
  compute: "interactive", localization: { scope: "none" }, ports: [] };
const tupleCases = [
  ["backend-service with identity none", { packaging: "backend-service", network: "required", identity: "none", state: "hosted-durable", store: "sql+json" }, /backend-service requires identity/],
  ["backend-service with identity authenticated", { packaging: "backend-service", network: "required", identity: "authenticated", state: "hosted-durable", store: "sql+json" }, null],
  ["single-file with network required", { network: "required" }, /single-file requires network/],
  ["single-file with sql store", { state: "session", store: "sql+json" }, /single-file allows store/],
  ["single-file with device-durable state", { state: "device-durable" }, /single-file allows state/],
  ["single-file with session blob-only", { state: "session", store: "blob-only" }, null],
  ["os-app with browser-local state", { packaging: "os-app", ui: "gtk", state: "browser-local" }, /os-app allows state/],
  ["os-app with device-durable state", { packaging: "os-app", ui: "gtk", state: "device-durable", store: "sql+json" }, null],
];
for (const [name, change, failure] of tupleCases) {
  test(`profile tuple: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ profile: { ...baseProfile, ...change } }));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

const fieldCases = [
  ["template placeholder", { approvedBy: "owner", applicationPullRequest: "<URL of the application adoption PR>" }, /Template placeholder/],
  ["trailing whitespace", { approvedBy: "owner " }, /Leading or trailing whitespace/],
  ["unknown binding language", { bindings: [{ language: "cobol", class: "application" }] }, /No binding for language "cobol"/],
  ["path-like binding language", { bindings: [{ language: "../README", class: "application" }] }, /Invalid binding language/],
  ["empty checks entry", { checks: [{}] }, /checks\[0\] lacks requirement/],
  ["automated check without command", { checks: [{ requirement: "C-2", command: "", enforcement: "automated" }] }, /automated without command/],
  ["manual-review check without command", { checks: [{ requirement: "C-27", command: "", enforcement: "manual-review" }] }, null],
];
for (const [name, change, failure] of fieldCases) {
  test(`record field: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2(change));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

for (const [name, version, failure] of [
  ["nonexistent policyVersion", "9.9.9.9", /not an approved release/],
  ["draft policyVersion", "9.0.0.0", /not an approved release/],
  ["approved policyVersion", "1.0.1.1", null],
]) {
  test(`adoption pin: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "releases/9.0.0.0.md"), "# Standards Release 9.0.0.0 (Draft)\n\nStatus: Draft. Test fixture.\n");
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ policyVersion: version, ...(version === "1.0.1.1" ? { sourceCommit: "9f00458c2f11e8e057dc987b926b4cf1ec4db43e" } : {}) }));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

test("approved release marked Draft fails", (t) => {
  const directory = fixture(t);
  const list = path.join(directory, "governance/approved-releases.json");
  const data = JSON.parse(fs.readFileSync(list, "utf8"));
  data.releases.push({ version: "9.0.0.0", approvedOn: "2026-12-02", tag: "standards-9.0.0.0" });
  fs.writeFileSync(list, JSON.stringify(data));
  fs.writeFileSync(path.join(directory, "releases/9.0.0.0.md"), "# Standards Release 9.0.0.0 (Draft)\n\nStatus: Draft. Test fixture.\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Approved release 9\.0\.0\.0 is marked Draft/);
});

for (const [name, bindings, failure] of [
  ["python analysis class", [{ language: "typescript", class: "application" }, { language: "python", class: "analysis" }], null],
  ["python application class", [{ language: "python", class: "application" }], /does not declare class "application"/],
]) {
  test(`binding class: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ bindings }));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

const fp = { kind: "first-party", source: undefined, exception: "EXC-0001" };
const r7Cases = [
  ["text containing generics", { checks: [{ requirement: "TS-1 Result<T, E> at ports", command: "npm run lint", enforcement: "automated" }] }, null],
  ["whole-string placeholder", { applicationPullRequest: "<URL of the application adoption PR>" }, /Template placeholder/],
  ["empty approvedBy", { approvedBy: "" }, /Incomplete approvedBy/],
  ["sourceTag mismatch", { sourceTag: "standards-1.0.1.0" }, /does not match policyVersion/],
  ["sourceTag match", { sourceTag: "standards-1.1.1.0" }, null],
  ["first-party C c99", { memoryUnsafe: [unsafeEntry({ ...fp, standard: "c99" })] }, /needs a supported c standard/],
  ["first-party C c++20", { memoryUnsafe: [unsafeEntry({ ...fp, standard: "c++20" })] }, /needs a supported c standard/],
  ["first-party C gnu17", { memoryUnsafe: [unsafeEntry({ ...fp, standard: "gnu17" })] }, null],
  ["memoryUnsafe language cobol", { memoryUnsafe: [unsafeEntry({ language: "cobol" })] }, /language "cobol" has no binding/],
  ["memoryUnsafe empty reviewPaths item", { memoryUnsafe: [unsafeEntry({ reviewPaths: [""] })] }, /lacks reviewPaths/],
  ["os-tool hosted-durable", { profile: { ...baseProfile, packaging: "os-tool", privileges: [], state: "hosted-durable" } }, /os-tool allows state/],
];
for (const [name, change, failure] of r7Cases) {
  test(`R7: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2(change));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

const adapter = { kind: "boundary-adapter", source: undefined, standard: "c17" };
const muCases = [
  ["C boundary adapter without exception", { memoryUnsafe: [unsafeEntry(adapter)] }, null],
  ["C boundary adapter without standard", { memoryUnsafe: [unsafeEntry({ ...adapter, standard: undefined })] }, /needs a supported c standard/],
  ["Rust boundary adapter", { memoryUnsafe: [unsafeEntry({ ...adapter, language: "rust" })] }, /boundary-adapter must be C or C\+\+/],
  ["first-party C beyond adapter without exception", { memoryUnsafe: [unsafeEntry({ kind: "first-party", source: undefined, standard: "c17" })] }, /first-party lacks exception/],
  ["unshipped tooling library without boundary or review paths", { memoryUnsafe: [unsafeEntry({ use: "unshipped", boundary: undefined, isolation: undefined, reviewPaths: undefined })] }, null],
  ["unshipped first-party code", { memoryUnsafe: [unsafeEntry({ ...adapter, use: "unshipped" })] }, /applies only to kind "library"/],
  ["shipped library without boundary", { memoryUnsafe: [unsafeEntry({ boundary: undefined })] }, /lacks boundary/],
];
for (const [name, change, failure] of muCases) {
  test(`MU kinds: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2(change));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

for (const [name, change, failure] of [
  ["approvedBy with name and email", { approvedBy: "David Hoyt <50533494+tyohDeveloper@users.noreply.github.com>" }, null],
  ["embedded template placeholder", { approvedBy: "owner <name>" }, /Template placeholder/],
  ["sourceCommit not the release commit", { sourceCommit: "a".repeat(40) }, /sourceCommit does not match the commit of release 1\.1\.1\.0/],
  ["os-app without application-class binding", {
    profile: { state: "none", packaging: "os-app", ui: "toolkit", store: "none", identity: "none",
      network: "none", compute: "interactive", localization: { scope: "none" }, ports: [] },
    bindings: [{ language: "python", class: "tooling" }] }, /os-app requires an application-class binding/],
]) {
  test(`adoption fields: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2(change));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

for (const [name, change, failure] of [
  ["C header in text", { checks: [{ requirement: "MU-8 includes <stdio.h> only through the adapter", command: "make check", enforcement: "automated" }] }, null],
  ["path placeholder", { applicationRepository: "tyohDeveloper/<name>" }, /Template placeholder/],
  ["URL placeholder", { checks: [{ requirement: "C-2", command: "curl https://example.org/<owner>", enforcement: "automated" }] }, /Template placeholder/],
  ["os-tool without application-class binding", {
    profile: { state: "none", packaging: "os-tool", privileges: [], store: "none", identity: "none",
      network: "none", compute: "interactive", localization: { scope: "none" }, ports: [] },
    bindings: [{ language: "python", class: "tooling" }] }, /os-tool requires an application-class binding/],
]) {
  test(`placeholders and classes: ${name} ${failure ? "fails" : "passes"}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2(change));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

// S-4 (council round 2): a release listed without its commit is pinned against its tag.
function unpinnedRelease(directory) {
  const list = path.join(directory, "governance/approved-releases.json");
  const data = JSON.parse(fs.readFileSync(list, "utf8"));
  data.releases = [{ version: "9.0.0.0", approvedOn: "2026-12-03", tag: "standards-9.0.0.0" }];
  fs.writeFileSync(list, JSON.stringify(data));
  fs.writeFileSync(path.join(directory, "releases/9.0.0.0.md"), "# Standards Release 9.0.0.0\n\nStatus: owner-approved. Test fixture.\n");
}
function pinAll(directory, sourceCommit) {        // an application record pins the fixture release
  fs.writeFileSync(path.join(directory, "app/example.json"),
    adoptionV2({ policyVersion: "9.0.0.0", sourceCommit, sourceTag: "standards-9.0.0.0" }));
}
const git = (directory, ...args) => spawnSync("git", ["-C", directory, ...args], { encoding: "utf8" });
function taggedRepository(directory) {
  git(directory, "init", "-q");
  git(directory, "add", "-A");
  git(directory, "-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-q", "-m", "fixture");
  git(directory, "tag", "standards-9.0.0.0");
  return git(directory, "rev-parse", "HEAD").stdout.trim();
}

test("release without commit: outside git the pin cannot be checked", (t) => {
  const directory = fixture(t);
  unpinnedRelease(directory);
  pinAll(directory, "a".repeat(40));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /pin cannot be checked/);
});

for (const [name, matches] of [["matching the tag passes", true], ["not matching the tag fails", false]]) {
  test(`release without commit: sourceCommit ${name}`, (t) => {
    const directory = fixture(t);
    unpinnedRelease(directory);
    const head = taggedRepository(directory);
    pinAll(directory, matches ? head : "a".repeat(40));
    const result = run(directory);
    if (matches) assert.equal(result.status, 0, result.stderr);
    else { assert.notEqual(result.status, 0); assert.match(result.stderr, /does not match tag standards-9\.0\.0\.0/); }
  });
}

// S-5 (council round 2): profile coherence and the application binding for every packaging.
for (const [name, overrides, failure] of [
  ["hosted-web with only a schema binding fails", { profile: { state: "hosted-durable", packaging: "hosted-web", store: "sql+json", identity: "authenticated", network: "required", compute: "interactive", localization: { scope: "none" }, ports: [] }, bindings: [{ language: "sql", class: "schema" }] }, /requires an application-class binding/],
  ["hosted-durable with store none fails", { profile: { state: "hosted-durable", packaging: "hosted-web", store: "none", identity: "authenticated", network: "required", compute: "interactive", localization: { scope: "none" }, ports: [] } }, /hosted-durable requires a store/],
  ["hosted-durable with network none fails", { profile: { state: "hosted-durable", packaging: "hosted-web", store: "sql+json", identity: "authenticated", network: "none", compute: "interactive", localization: { scope: "none" }, ports: [] }, bindings: [{ language: "typescript", class: "application" }, { language: "sql", class: "schema" }] }, /hosted-durable requires network/],
  ["sql binding without an sql store fails", { profile: { state: "session", packaging: "hosted-web", store: "blob-only", identity: "none", network: "none", compute: "interactive", localization: { scope: "none" }, ports: [{ name: "Blobs", implementation: "default" }] }, bindings: [{ language: "typescript", class: "application" }, { language: "sql", class: "schema" }] }, /sql binding requires an sql store/],
  ["hosted-durable sql application passes", { profile: { state: "hosted-durable", packaging: "hosted-web", store: "sql+json", identity: "authenticated", network: "required", compute: "interactive", localization: { scope: "none" }, ports: [{ name: "Store", implementation: "default" }] }, bindings: [{ language: "typescript", class: "application" }, { language: "sql", class: "schema" }] }, null],
]) {
  test(`profile coherence: ${name}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2(overrides));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

// S-7 (council round 2): an os-app or os-tool Store names its local engine.
for (const [name, implementation, failure] of [["default Store engine fails", "default", /must name its local engine/], ["named Store engine passes", "embedded Postgres (PGlite)", null]]) {
  test(`os-app store: ${name}`, (t) => {
    const directory = fixture(t);
    fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
      profile: { state: "device-durable", packaging: "os-app", ui: "Slint", store: "sql+json", identity: "device-user", network: "none", compute: "interactive",
        localization: { scope: "none" }, ports: [{ name: "Store", implementation, ...(implementation === "default" ? {} : { reason: "bundled engine" }) }] },
      bindings: [{ language: "rust", class: "application" }, { language: "sql", class: "schema" }] }));
    const result = run(directory);
    if (failure) { assert.notEqual(result.status, 0); assert.match(result.stderr, failure); }
    else assert.equal(result.status, 0, result.stderr);
  });
}

// ADR-0006: the hub holds no application records.
test("adoption directory in the hub fails", (t) => {
  const directory = fixture(t);
  fs.mkdirSync(path.join(directory, "adoption"));
  fs.writeFileSync(path.join(directory, "adoption/example.json"), adoptionV2());
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /keeps no adoption records/);
});

test("missing --adoption file fails", (t) => {
  const directory = fixture(t);
  const result = run(directory, ["--adoption", "app/absent.json"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Missing adoption record/);
});

test("unknown argument fails", (t) => {
  const directory = fixture(t);
  const result = run(directory, ["--records"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown argument/);
});

test("record outside the hub checkout passes with --adoption", (t) => {
  const directory = fixture(t);
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "application-"));
  t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
  const record = path.join(outside, "STANDARDS-ADOPTION.json");
  fs.writeFileSync(record, adoptionV2());
  const result = spawnSync(process.execPath, [path.join(directory, "tools/validate.mjs"), "--adoption", "STANDARDS-ADOPTION.json"], { cwd: outside, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1 adoption records/);
});

test("--adoption without a file fails", (t) => {
  const directory = fixture(t);
  const result = run(directory, ["--adoption"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /--adoption needs a file path/);
});

test("standards page missing from the index fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "standards/components/new-rules.md"), "# New rules\n\nStatus: Normative.\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Standards index does not list/);
});

test("status line that disagrees with the index fails", (t) => {
  const directory = fixture(t);
  const file = path.join(directory, "standards/knowledge-records.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("Status: Advisory", "Status: Normative"));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Status of .*knowledge-records\.md is "normative", index says "advisory"/);
});

test("agent contract without the standards index fails", (t) => {
  const directory = fixture(t);
  const file = path.join(directory, "AGENTS.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replaceAll("standards/README.md#index", "standards/README.md"));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /AGENTS\.md does not point to the standards index/);
});

test("check naming an undefined rule ID fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    checks: [{ requirement: "C-999 made-up rule; E-8 exception", command: "npm run lint", enforcement: "automated" }],
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /checks\[0\] names C-999, which no standards page defines/);
  assert.doesNotMatch(result.stderr, /E-8/);
});

test("state none with a store fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "none", packaging: "single-file", store: "blob-only", identity: "none", network: "none",
      compute: "interactive", localization: { scope: "none" }, ports: [{ name: "Blobs", implementation: "default" }] },
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /state "none" requires store "none"/);
});

test("cpp binding without a memoryUnsafe entry fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    bindings: [{ language: "typescript", class: "application" }, { language: "cpp", class: "application" }],
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /a cpp binding requires a memoryUnsafe entry in cpp \(MU-1\)/);
});

test("citation of a baseline section fails", (t) => {
  const directory = fixture(t);
  fs.appendFileSync(path.join(directory, "standards/coding-core.md"), "\nLimits follow baseline §3.3.\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /coding-core\.md cites a baseline section/);
});

test("bare section reference without a matching heading fails", (t) => {
  const directory = fixture(t);
  fs.appendFileSync(path.join(directory, "standards/profiles.md"), "\nThe exception is recorded per §11.\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /profiles\.md: bare §11 is not a heading of this page/);
});

test("section reference that names its page passes", (t) => {
  const directory = fixture(t);
  fs.appendFileSync(path.join(directory, "standards/coding-core.md"), "\nPorts are listed in profiles §3.6 and §3.8.\n");
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("schema 1 record pinned after 1.0.0.0 fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ schemaVersion: 1 }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /schemaVersion 1 is accepted only for pins at or before 1\.0\.0\.0/);
});

test("schema 1 record pinned to 1.0.0.0 passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ schemaVersion: 1,
    policyVersion: "1.0.0.0", sourceCommit: "6adc1add6a2c512c7b81f436f2eb2f0eb8c04c28" }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("hosted-durable with identity none fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    profile: { state: "hosted-durable", packaging: "hosted-web", store: "sql+json", identity: "none",
      network: "required", compute: "interactive", localization: { scope: "none" }, ports: [{ name: "Store", implementation: "default" }] },
  }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /hosted-durable requires identity other than "none"/);
});

test("pre-code adoption with no bindings passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ preCode: true, bindings: [] }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("pre-code adoption fails once code exists", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ preCode: true, bindings: [] }));
  fs.mkdirSync(path.join(directory, "app/src"));
  fs.writeFileSync(path.join(directory, "app/src/main.ts"), "export const one = 1;\n");
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /preCode record, but code exists/);
});

test("pre-code adoption with bindings fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ preCode: true }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /preCode requires "bindings": \[\]/);
});

test("typescript tooling binding passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    bindings: [{ language: "typescript", class: "application" }, { language: "typescript", class: "tooling" }],
  }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

const deviceDurable = { state: "device-durable", packaging: "native-shell", shell: "tauri", store: "sql+json+blob",
  identity: "device-user", network: "optional-refresh", compute: "interactive", localization: { scope: "none" },
  ports: [{ name: "Store", implementation: "default" }] };

test("standing variant SV-1 on device-durable passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ profile: deviceDurable,
    standingVariants: [{ id: "SV-1", owner: "owner", reviewOn: "2027-12-03" }] }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("undefined standing variant fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ profile: deviceDurable,
    standingVariants: [{ id: "SV-99", owner: "owner", reviewOn: "2027-12-03" }] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /standingVariants "SV-99" is not a variant defined/);
});

test("SV-1 outside device-durable fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({
    standingVariants: [{ id: "SV-1", owner: "owner", reviewOn: "2027-12-03" }] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /SV-1 applies only to state "device-durable"/);
});

const authenticatedProfile = { state: "hosted-durable", packaging: "hosted-web", store: "sql+json", identity: "authenticated",
  network: "required", compute: "interactive", localization: { scope: "none" }, ports: [{ name: "Store", implementation: "default" }] };
const pdChecks = ["PD-2", "PD-3", "PD-4", "PD-5"].map((id) => ({ requirement: `${id} personal data`, command: "npm test", enforcement: "automated" }));

test("authenticated record naming PD-2 to PD-5 passes", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ profile: authenticatedProfile,
    checks: [{ requirement: "C-2", command: "npm run lint", enforcement: "automated" }, ...pdChecks] }));
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

test("authenticated record without personal-data checks fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ profile: authenticatedProfile, checks: [{ requirement: "C-2", command: "npm run lint", enforcement: "automated" }] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /personal data in scope: checks\[\] must name PD-2, PD-3, PD-4, PD-5/);
});

test("declared personal data without its checks fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ personalData: true, checks: [{ requirement: "C-2", command: "npm run lint", enforcement: "automated" }] }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /personal data in scope/);
});

test("authenticated record with personalData false fails", (t) => {
  const directory = fixture(t);
  fs.writeFileSync(path.join(directory, "app/example.json"), adoptionV2({ profile: authenticatedProfile,
    personalData: false, checks: pdChecks }));
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /personalData cannot be false/);
});

// Built at run time so this file does not itself name a repository.
const appRepository = ["tyohDeveloper", "some-app"].join("/");

test("application repository named outside record directories fails", (t) => {
  const directory = fixture(t);
  fs.appendFileSync(path.join(directory, "standards/coding.md"), `\nSee ${appRepository}.\n`);
  const result = run(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /standards\/coding\.md: names application repository tyohDeveloper\/some-app/);
});

test("application repository named in releases/ and docs/ passes", (t) => {
  const directory = fixture(t);
  fs.appendFileSync(path.join(directory, "releases/1.6.0.0.md"), `\nSee ${appRepository}.\n`);
  fs.appendFileSync(path.join(directory, "docs/history/README.md"), `\nSee ${appRepository}.\n`);
  const result = run(directory);
  assert.equal(result.status, 0, result.stderr);
});

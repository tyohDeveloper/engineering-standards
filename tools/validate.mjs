import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const expect = (condition, message) => {
  if (!condition) errors.push(message);
};
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), "utf8"));
const required = [
  "README.md", "LICENSE", "AGENTS.md", "PROJECT-CONTEXT.md", "CHANGELOG.md", "governance/approved-releases.json",
  "standards/architecture.md", "standards/coding.md", "standards/coding-core.md", "standards/profiles.md",
  "standards/bindings/typescript.md", "standards/bindings/rust.md", "standards/bindings/swift.md",
  "standards/bindings/kotlin.md", "standards/bindings/clojure.md", "standards/bindings/python.md",
  "standards/bindings/sql.md", "standards/bindings/clojurescript.md", "standards/bindings/java.md",
  "standards/bindings/haskell.md", "standards/bindings/r.md", "standards/bindings/c.md", "standards/bindings/cpp.md",
  "standards/components/memory-unsafe-code.md", "standards/components/compute.md",
  "standards/components/expert-systems.md", "standards/components/llm-services.md",
  "standards/portability.md", "standards/views-and-accessibility.md",
  "docs/adr/0005-standard-os-and-service-packaging.md",
  "governance/authority-and-release.md", "governance/versioning.md",
  "reviews/architecture-review.md", "reviews/standards-compliance-review.md",
  "templates/STANDARDS-ADOPTION.json", "governance/adoption.md",
  "docs/adr/0001-establish-standards-hub.md", "docs/history/sources/source-manifest.json",
  "docs/history/README.md", "docs/adr/0006-standards-do-not-reference-applications.md",
  "releases/0.1.0.0.md", "releases/1.0.0.0.md", "docs/adr/0004-authority-transfer.md",
  "standards/README.md", "standards/durable-state-model.md", "standards/artifact-contract.md",
  "standards/knowledge-records.md", "standards/baseline-rules.md", "standards/personal-data.md", "docs/adr/0002-delivery-profiles.md", "docs/adr/0003-language-independent-core.md",
  "docs/adr/0007-knowledge-records.md",
];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => ![".git", "node_modules"].includes(entry.name))
    .flatMap((entry) => {
      const target = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(target) : [target];
    });
}

for (const file of required) expect(fs.existsSync(path.join(root, file)), `Missing ${file}`);
const manifest = readJson("docs/history/sources/source-manifest.json");
expect(manifest.schemaVersion === 1, "Unsupported source manifest schema");
expect(["pending-owner-review", "transferred-1.0.0.0"].includes(manifest.authorityMigration), "Authority migration needs explicit review");
for (const source of manifest.files) {
  const target = path.resolve(root, source.path);
  if (!target.startsWith(root + path.sep)) {
    errors.push(`Unsafe snapshot path: ${source.path}`);
    continue;
  }
  expect(/^[a-f0-9]{40}$/.test(source.sourceCommit), `Invalid source commit: ${source.path}`);
  expect(source.sourceUrl.includes(source.sourceCommit), `Unpinned source URL: ${source.path}`);
  if (!fs.existsSync(target)) {
    errors.push(`Missing snapshot: ${source.path}`);
    continue;
  }
  const bytes = fs.readFileSync(target);
  expect(bytes.length === source.bytes, `Byte length changed: ${source.path}`);
  const digest = crypto.createHash("sha256").update(bytes).digest("hex");
  expect(digest === source.sha256, `Snapshot hash changed: ${source.path}`);
}

const files = walk(root);
for (const file of files.filter((item) => item.endsWith(".md"))) {
  const relative = path.relative(root, file);
  if (relative.startsWith(["docs", "history", "sources", "source-snapshots", ""].join(path.sep))) continue;
  // Council records are kept verbatim; their links point into the tree they reviewed.
  if (relative.startsWith(["docs", "history", "councils", ""].join(path.sep)) && path.basename(file) !== "README.md") continue;
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const link = match[1];
    if (/^(?:https?:|mailto:|#)/.test(link)) continue;
    const local = decodeURIComponent(link.split("#")[0]);
    expect(fs.existsSync(path.resolve(path.dirname(file), local)), `Broken link in ${relative}: ${link}`);
  }
}

for (const file of files.filter((item) => item.endsWith(".json"))) {
  try {
    JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    errors.push(`Invalid JSON: ${path.relative(root, file)}`);
  }
}
// Delivery profile (standards/profiles.md, ADR-0002) and language bindings (ADR-0003).
const profileDimensions = {
  state: ["none", "session", "browser-local", "device-durable", "hosted-durable", "shared-data"],
  packaging: ["single-file", "hosted-web", "native-shell", "os-app", "os-tool", "backend-service", "server-cluster", "batch"],
  store: ["none", "blob-only", "sql+json", "sql+json+blob"],
  identity: ["none", "device-user", "seeded-owner", "authenticated"],
  network: ["none", "optional-refresh", "required"],
  compute: ["interactive", "kernel"]
};
const reservedValues = { state: ["shared-data"], packaging: ["server-cluster", "batch"], compute: ["kernel"] };
const bindingClasses = ["application", "platform-shell", "tooling", "analysis", "schema"];
const knownPorts = ["Store", "Blobs", "Files", "Secrets", "Jobs", "Identity", "Compute", "LanguageModel"];
const localizationScopes = ["language", "numeric", "datetime"];
// Memory-unsafe components (standards/components/memory-unsafe-code.md MU-1, MU-2, MU-7, MU-15, MU-18).
const unsafeKinds = ["library", "boundary-adapter", "first-party", "unsafe-region"];
const unsafeIsolation = ["out-of-process", "wasm", "os-sandbox", "in-process"];
const nonEmpty = (value) => typeof value === "string" && value.length > 0;
const muStandards = {
  c: ["c17", "c18", "c23", "gnu17", "gnu18", "gnu23"],
  cpp: ["c++17", "c++20", "c++23", "c++26", "gnu++17", "gnu++20", "gnu++23", "gnu++26"],
};
function validateMemoryUnsafe(entries, file) {
  if (entries === undefined) return;
  expect(Array.isArray(entries), `memoryUnsafe must be an array: ${file}`);
  for (const entry of Array.isArray(entries) ? entries : []) {
    const name = entry?.name ?? "?";
    expect(nonEmpty(entry?.name), `memoryUnsafe entry lacks name: ${file}`);
    expect(unsafeKinds.includes(entry?.kind), `memoryUnsafe "${name}" has invalid kind "${entry?.kind}": ${file}`);
    expect(/^[a-z][a-z0-9]*$/.test(entry?.language ?? "") &&
      fs.existsSync(path.join(root, "standards", "bindings", `${entry.language}.md`)),
      `memoryUnsafe "${name}" language "${entry?.language}" has no binding: ${file}`);
    expect([undefined, "shipped", "unshipped"].includes(entry?.use), `memoryUnsafe "${name}" has invalid use "${entry?.use}": ${file}`);
    const unshipped = entry?.use === "unshipped";
    expect(!unshipped || entry?.kind === "library", `memoryUnsafe "${name}" use "unshipped" applies only to kind "library": ${file}`);
    if (!unshipped) {
      expect(nonEmpty(entry?.boundary), `memoryUnsafe "${name}" lacks boundary (MU-3): ${file}`);
    }
    if (!unshipped || entry?.isolation !== undefined) {
      expect(unsafeIsolation.includes(entry?.isolation),
        `memoryUnsafe "${name}" has invalid isolation "${entry?.isolation}" (MU-7): ${file}`);
    }
    if (entry?.isolation === "in-process") {
      expect(nonEmpty(entry?.isolationReason), `memoryUnsafe "${name}" in-process lacks isolationReason (MU-7): ${file}`);
    }
    if (entry?.kind === "library") {
      expect(nonEmpty(entry?.source), `memoryUnsafe "${name}" lacks pinned source (MU-15): ${file}`);
    }
    if (entry?.kind === "boundary-adapter") {
      expect(["c", "cpp"].includes(entry?.language), `memoryUnsafe "${name}" boundary-adapter must be C or C++: ${file}`);
    }
    if (entry?.kind === "first-party") {
      expect(nonEmpty(entry?.exception), `memoryUnsafe "${name}" first-party lacks exception (MU-2): ${file}`);
    }
    if (["first-party", "boundary-adapter"].includes(entry?.kind)) {
      if (["c", "cpp"].includes(entry?.language)) {
        expect((muStandards[entry.language] ?? []).includes(entry?.standard),
          `memoryUnsafe "${name}" first-party needs a supported ${entry.language} standard (MU-8: ${muStandards[entry.language].join(", ")}): ${file}`);
      }
    }
    if (!unshipped || entry?.reviewPaths !== undefined) {
      expect(Array.isArray(entry?.reviewPaths) && entry.reviewPaths.length > 0 && entry.reviewPaths.every(nonEmpty),
        `memoryUnsafe "${name}" lacks reviewPaths (MU-18): ${file}`);
    }
  }
}
function validateLocalization(loc, file) {
  expect(loc && typeof loc === "object", `Missing profile.localization: ${file}`);
  if (!loc) return;
  const scope = loc.scope;
  const none = scope === "none" || (Array.isArray(scope) && scope.length === 0);
  if (!none) {
    expect(Array.isArray(scope) && scope.every((v) => localizationScopes.includes(v)),
      `Invalid localization.scope: ${file}`);
    expect(["dynamic", "static"].includes(loc.mode), `Invalid localization.mode "${loc.mode}": ${file}`);
    expect(loc.mode !== "static", `Reserved localization.mode "static": ${file}`);
    if (Array.isArray(scope) && scope.includes("language")) {
      expect(Array.isArray(loc.domains) && loc.domains.length > 0, `localization.domains required: ${file}`);
      expect(Array.isArray(loc.locales) && loc.locales.length > 0, `localization.locales required: ${file}`);
    }
  }
}
function stringsIn(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsIn);
  if (value && typeof value === "object") return Object.values(value).flatMap(stringsIn);
  return [];
}
// Rule IDs defined in the standards: bold rule headings and first cells of binding tables.
const ruleIds = (() => {
  const ids = new Set();
  const pages = walk(path.join(root, "standards")).filter((file) => file.endsWith(".md"));
  for (const page of pages) {
    const text = fs.readFileSync(page, "utf8");
    for (const match of text.matchAll(/^(?:- )?\*\*([A-Z]{1,3}-\d+)\b/gm)) ids.add(match[1]);
    for (const match of text.matchAll(/^\|\s*([A-Z]{1,3}-\d+(?:,\s*[A-Z]{1,3}-\d+)*)\s*\|/gm)) {
      for (const id of match[1].split(/,\s*/)) ids.add(id);
    }
  }
  return ids;
})();
const rulePrefixes = new Set([...ruleIds].map((id) => id.split("-")[0]));
function unknownRuleIds(text) {
  return [...String(text).matchAll(/\b([A-Z]{1,3})-(\d+)\b/g)]
    .filter((match) => rulePrefixes.has(match[1]) && !ruleIds.has(match[0])).map((match) => match[0]);
}
// Source files of any binding language, outside dependencies, build output and documentation.
const codeExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".rs", ".swift", ".kt", ".kts", ".clj",
  ".cljs", ".cljc", ".py", ".sql", ".java", ".hs", ".r", ".c", ".h", ".cpp", ".cc", ".hpp", ".hh"]);
const nonCodeDirectories = new Set([".git", "node_modules", "docs", "dist", "build", "target", ".venv"]);
function findCode(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (nonCodeDirectories.has(entry.name)) continue;
      const found = findCode(path.join(directory, entry.name));
      if (found !== undefined) return found;
    } else if (codeExtensions.has(path.extname(entry.name).toLowerCase())) {
      return path.join(directory, entry.name);
    }
  }
  return undefined;
}
// Standing variants (C-50): hub-defined SV-n entries with owner and yearly review.
const standingVariantIds = (() => {
  const text = fs.readFileSync(path.join(root, "standards", "coding-core.md"), "utf8");
  return new Set([...text.matchAll(/^- \*\*(SV-\d+)\b/gm)].map((match) => match[1]));
})();
function validateStandingVariants(record, file) {
  if (record.standingVariants === undefined) return;
  expect(Array.isArray(record.standingVariants), `standingVariants must be an array: ${file}`);
  for (const entry of Array.isArray(record.standingVariants) ? record.standingVariants : []) {
    const id = entry?.id ?? "?";
    expect(standingVariantIds.has(entry?.id), `standingVariants "${id}" is not a variant defined in the coding core (C-50): ${file}`);
    expect(nonEmpty(entry?.owner), `standingVariants "${id}" lacks owner: ${file}`);
    expect(/^\d{4}-\d{2}-\d{2}$/.test(entry?.reviewOn ?? ""), `standingVariants "${id}" lacks reviewOn date: ${file}`);
    if (entry?.id === "SV-1") {
      expect(record.profile?.state === "device-durable", `standingVariants SV-1 applies only to state "device-durable": ${file}`);
    }
  }
}
function validateProfile(record, file) {
  const profile = record.profile;
  expect(profile && typeof profile === "object", `Missing profile: ${file}`);
  if (!profile) return;
  for (const [dimension, values] of Object.entries(profileDimensions)) {
    const value = profile[dimension];
    expect(values.includes(value), `Invalid profile.${dimension} "${value}": ${file}`);
    expect(!(reservedValues[dimension] ?? []).includes(value), `Reserved profile.${dimension} "${value}": ${file}`);
  }
  if (profile.packaging === "native-shell") {
    expect(["swift", "tauri", "kotlin"].includes(profile.shell), `native-shell requires profile.shell: ${file}`);
  }
  if (profile.packaging === "os-app") {
    expect(typeof profile.ui === "string" && profile.ui.length > 0, `os-app requires profile.ui: ${file}`);
  }
  // Every packaging ships code, so every record declares an application-class binding (D11, extended in 1.2.2.0).
  if (record.preCode !== true) {
    expect((record.bindings ?? []).some((binding) => binding?.class === "application"),
      `${profile.packaging} requires an application-class binding: ${file}`);
  }
  if (["os-app", "os-tool"].includes(profile.packaging)) {
    const store = (profile.ports ?? []).find((port) => port?.name === "Store");
    expect(!store || (nonEmpty(store.implementation) && store.implementation !== "default"),
      `${profile.packaging} Store port must name its local engine as implementation, not "default": ${file}`);
  }
  if (profile.state === "hosted-durable") {
    expect(profile.store !== "none", `hosted-durable requires a store other than "none": ${file}`);
    expect(profile.network !== "none", `hosted-durable requires network other than "none": ${file}`);
    expect(profile.identity !== "none", `hosted-durable requires identity other than "none"; use seeded-owner for a single owner (D-3): ${file}`);
  }
  if (profile.state === "none") {
    expect(profile.store === "none", `state "none" requires store "none" (profiles §2.1: no user data persists): ${file}`);
  }
  for (const language of ["c", "cpp"]) {
    if ((record.bindings ?? []).some((binding) => binding?.language === language)) {
      expect(Array.isArray(record.memoryUnsafe) && record.memoryUnsafe.some((entry) => entry?.language === language),
        `a ${language} binding requires a memoryUnsafe entry in ${language} (MU-1): ${file}`);
    }
  }
  if ((record.bindings ?? []).some((binding) => binding?.language === "sql")) {
    expect(["sql+json", "sql+json+blob"].includes(profile.store), `an sql binding requires an sql store: ${file}`);
  }
  if (profile.packaging === "os-tool") {
    expect(Array.isArray(profile.privileges) && profile.privileges.every(nonEmpty),
      `os-tool requires profile.privileges (list; empty means none beyond the invoking user): ${file}`);
  }
  if (profile.packaging === "backend-service") {
    expect(profile.network === "required", `backend-service requires network "required": ${file}`);
    expect(["authenticated", "seeded-owner"].includes(profile.identity),
      `backend-service requires identity "authenticated" or "seeded-owner": ${file}`);
  }
  if (profile.packaging === "single-file") {
    expect(profile.network === "none", `single-file requires network "none": ${file}`);
    expect(["none", "blob-only"].includes(profile.store), `single-file allows store "none" or "blob-only": ${file}`);
    expect(["none", "session", "browser-local"].includes(profile.state),
      `single-file allows state "none", "session" or "browser-local": ${file}`);
  }
  if (["os-app", "os-tool"].includes(profile.packaging)) {
    expect(["none", "session", "device-durable"].includes(profile.state),
      `${profile.packaging} allows state "none", "session" or "device-durable": ${file}`);
  }
  validateLocalization(profile.localization, file);
  validateMemoryUnsafe(record.memoryUnsafe, file);
  validateStandingVariants(record, file);
  // Personal data (PD-1 to PD-5, D-9): in scope for identity authenticated or a declared personalData flag.
  expect([undefined, true, false].includes(record.personalData), `personalData, when present, must be true or false: ${file}`);
  expect(!(profile.identity === "authenticated" && record.personalData === false),
    `identity "authenticated" holds personal data; personalData cannot be false: ${file}`);
  if (profile.identity === "authenticated" || record.personalData === true) {
    const named = new Set((record.checks ?? []).flatMap((check) => String(check?.requirement ?? "").match(/\bPD-\d+\b/g) ?? []));
    const missing = ["PD-2", "PD-3", "PD-4", "PD-5"].filter((id) => !named.has(id));
    expect(missing.length === 0, `personal data in scope: checks[] must name ${missing.join(", ")}: ${file}`);
  }
  expect(Array.isArray(profile.ports), `Missing profile.ports: ${file}`);
  for (const port of profile.ports ?? []) {
    expect(port && knownPorts.includes(port.name), `Invalid port name "${port?.name}": ${file}`);
    expect(typeof port?.implementation === "string" && port.implementation.length > 0,
      `Port "${port?.name}" lacks implementation: ${file}`);
    if (port?.implementation !== "default") {
      expect(typeof port.reason === "string" && port.reason.length > 0,
        `Non-default port "${port.name}" lacks reason: ${file}`);
    }
  }
  if (record.preCode === true) {
    // D-11 (#86): adoption before code. bindings is empty, and the flag is rejected once code exists.
    expect(Array.isArray(record.bindings) && record.bindings.length === 0, `preCode requires "bindings": []: ${file}`);
    const code = findCode(path.dirname(file));
    expect(code === undefined, `preCode record, but code exists (${code}); declare bindings and remove preCode: ${file}`);
  } else {
    expect(record.preCode === undefined, `preCode, when present, must be true: ${file}`);
    expect(Array.isArray(record.bindings) && record.bindings.length > 0, `No bindings declared: ${file}`);
  }
  for (const binding of record.bindings ?? []) {
    expect(/^[a-z][a-z0-9]*$/.test(binding?.language ?? ""), `Invalid binding language "${binding?.language}": ${file}`);
    const bindingFile = path.join(root, "standards", "bindings", `${binding.language}.md`);
    expect(fs.existsSync(bindingFile), `No binding for language "${binding.language}": ${file}`);
    expect(bindingClasses.includes(binding.class), `Invalid binding class "${binding.class}": ${file}`);
    if (fs.existsSync(bindingFile)) {
      const declared = fs.readFileSync(bindingFile, "utf8").match(/^Class: (.+)$/m)?.[1] ?? "";
      expect(declared.includes(`\`${binding.class}\``),
        `Binding "${binding.language}" does not declare class "${binding.class}": ${file}`);
    }
  }
}
const approvedReleases = readJson("governance/approved-releases.json").releases ?? [];
const approvedVersions = approvedReleases.map((release) => release.version);
const inGit = (() => {
  try {
    return execFileSync("git", ["-C", root, "rev-parse", "--show-toplevel"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() === root;
  } catch { return false; }
})();
const tagCommit = (tag) => {
  try {
    return execFileSync("git", ["-C", root, "rev-parse", "--verify", "--quiet", `${tag}^{commit}`],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch { return undefined; }
};
for (const release of approvedReleases) {
  if (release.commit !== undefined) {
    expect(/^[a-f0-9]{40}$/.test(release.commit), `Approved release ${release.version} has an invalid commit`);
    if (inGit) {
      const tagged = tagCommit(release.tag);
      expect(tagged !== undefined, `Approved release ${release.version} tag ${release.tag} is missing; fetch tags (git fetch --tags)`);
      expect(tagged === undefined || tagged === release.commit,
        `Approved release ${release.version} commit does not match tag ${release.tag}`);
    }
  }
  const note = path.join(root, "releases", `${release.version}.md`);
  expect(fs.existsSync(note), `Approved release ${release.version} has no release note`);
  expect(/^standards-\d+\.\d+\.\d+\.\d+$/.test(release.tag ?? "") && release.tag === `standards-${release.version}`,
    `Approved release ${release.version} has an invalid tag`);
  expect(/^\d{4}-\d{2}-\d{2}$/.test(release.approvedOn ?? ""), `Approved release ${release.version} lacks approvedOn`);
  if (fs.existsSync(note)) {
    expect(!/^Status: Draft/m.test(fs.readFileSync(note, "utf8")), `Approved release ${release.version} is marked Draft`);
  }
}
// ADR-0006: the hub keeps no application records; an application checks its own with --adoption <file>.
expect(!fs.existsSync(path.join(root, "adoption")),
  "The hub keeps no adoption records (ADR-0006); remove adoption/ and check records in each application's CI with --adoption");
const adoptionFiles = [];
for (let index = 2; index < process.argv.length; index += 1) {
  if (process.argv[index] === "--adoption") {
    if (process.argv[index + 1] === undefined) errors.push("--adoption needs a file path");
    else adoptionFiles.push(path.resolve(process.cwd(), process.argv[index + 1]));
    index += 1;
  } else {
    errors.push(`Unknown argument: ${process.argv[index]} (usage: validate.mjs [--adoption <STANDARDS-ADOPTION.json>]...)`);
  }
}
for (const file of adoptionFiles) expect(fs.existsSync(file), `Missing adoption record: ${file}`);
for (const file of adoptionFiles.filter((item) => fs.existsSync(item))) {
  let record;
  try {
    record = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    errors.push(`Invalid JSON: ${file}`);
    continue;
  }
  expect(record.status === "adopted", `Adoption not approved: ${file}`);
  expect(/^[a-f0-9]{40}$/.test(record.sourceCommit), `Unpinned adoption: ${file}`);
  for (const key of ["applicationRepository", "policyVersion", "approvedBy", "adoptedOn"]) {
    expect(nonEmpty(record[key]), `Incomplete ${key}: ${file}`);
  }
  const release = approvedReleases.find((entry) => entry.version === record.policyVersion);
  if (release?.commit !== undefined) {
    expect(record.sourceCommit === release.commit,
      `sourceCommit does not match the commit of release ${record.policyVersion} (governance/approved-releases.json): ${file}`);
  } else if (release !== undefined) {
    // No commit recorded yet (the window between tagging and the follow-up commit): pin against the tag itself.
    const tagged = inGit ? tagCommit(release.tag) : undefined;
    expect(inGit, `Release ${record.policyVersion} has no commit in governance/approved-releases.json and this is not a git checkout, so the pin cannot be checked; run the validator from a clone of the hub tag (git clone --branch ${release.tag}), not an export: ${file}`);
    expect(!inGit || tagged !== undefined, `Release ${record.policyVersion} has no commit and tag ${release.tag} is missing; fetch tags (git fetch --tags): ${file}`);
    expect(tagged === undefined || record.sourceCommit === tagged,
      `sourceCommit does not match tag ${release.tag} of release ${record.policyVersion}: ${file}`);
  }
  if (record.sourceTag !== undefined) {
    expect(record.sourceTag === `standards-${record.policyVersion}`,
      `sourceTag "${record.sourceTag}" does not match policyVersion ${record.policyVersion}: ${file}`);
  }
  expect(approvedVersions.includes(record.policyVersion),
    `policyVersion "${record.policyVersion}" is not an approved release (governance/approved-releases.json): ${file}`);
  expect(Array.isArray(record.checks) && record.checks.length > 0, `No enforcement mapping: ${file}`);
  for (const [index, check] of (record.checks ?? []).entries()) {
    expect(nonEmpty(check?.requirement), `checks[${index}] lacks requirement: ${file}`);
    for (const id of unknownRuleIds(check?.requirement ?? "")) {
      expect(false, `checks[${index}] names ${id}, which no standards page defines: ${file}`);
    }
    expect(["automated", "manual-review"].includes(check?.enforcement),
      `checks[${index}] enforcement must be "automated" or "manual-review": ${file}`);
    if (check?.enforcement === "automated") {
      expect(nonEmpty(check?.command), `checks[${index}] automated without command: ${file}`);
    }
  }
  for (const value of stringsIn(record)) {
    const placeholders = [...value.matchAll(/(^|[^A-Za-z0-9_])<([^<>@]+)>/g)]
      .filter((match) => !/^[\w./+-]+\.(h|hh|hpp|hxx|inc)$/.test(match[2]));
    expect(placeholders.length === 0, `Template placeholder "${value}": ${file}`);
    expect(value === value.trim(), `Leading or trailing whitespace in "${value}": ${file}`);
  }
  expect([1, 2].includes(record.schemaVersion), `Unsupported adoption schema: ${file}`);
  // D-2 (#72): schema version 1 only for pins at or before 1.0.0.0, the release that introduced version 2.
  const versionKey = (version) => String(version ?? "").split(".").map(Number);
  const atOrBefore = (version, limit) => {
    const [a, b] = [versionKey(version), versionKey(limit)];
    for (let index = 0; index < 4; index += 1) if ((a[index] ?? 0) !== (b[index] ?? 0)) return (a[index] ?? 0) < (b[index] ?? 0);
    return true;
  };
  if (record.schemaVersion === 1) {
    expect(atOrBefore(record.policyVersion, "1.0.0.0"),
      `schemaVersion 1 is accepted only for pins at or before 1.0.0.0; schema version 2 is required from 1.0.1.0: ${file}`);
  }
  if (record.schemaVersion === 2) validateProfile(record, file);
}
// Standards index (standards/README.md): one row per page, one status word, matching the page's Status line.
{
  const statuses = ["normative", "advisory", "draft", "navigation"];
  const indexText = fs.readFileSync(path.join(root, "standards", "README.md"), "utf8");
  const section = indexText.split(/^## Index$/m)[1]?.split(/^## /m)[0] ?? "";
  expect(section !== "", "standards/README.md has no Index section");
  const listed = new Map();
  for (const row of section.split("\n").filter((line) => /^\|\s*\[/.test(line))) {
    const [pages, status] = row.split("|").slice(1, 3).map((cell) => cell.trim());
    expect(statuses.includes(status), `Standards index: unknown status "${status}"`);
    for (const match of pages.matchAll(/\]\(([^)#\s]+)\)/g)) {
      const page = path.join("standards", match[1]);
      expect(!listed.has(page), `Standards index lists ${page} twice`);
      listed.set(page, status);
    }
  }
  const pages = files.map((file) => path.relative(root, file))
    .filter((file) => file.startsWith("standards" + path.sep) && file.endsWith(".md") && file !== path.join("standards", "README.md"));
  for (const page of pages) {
    const status = listed.get(page);
    expect(status !== undefined, `Standards index does not list ${page}`);
    if (status === undefined) continue;
    const line = fs.readFileSync(path.join(root, page), "utf8").match(/^Status:\s*(\w+)/m)?.[1]?.toLowerCase();
    expect(line === status, `Status of ${page} is "${line ?? "missing"}", index says "${status}"`);
  }
  for (const page of listed.keys()) expect(pages.includes(page), `Standards index lists missing page ${page}`);
  for (const entry of ["README.md", "AGENTS.md"]) {
    expect(fs.readFileSync(path.join(root, entry), "utf8").includes("standards/README.md#index"),
      `${entry} does not point to the standards index`);
  }
}

// Section references (#71): no citation of baseline sections outside the baseline rules page and history,
// and a bare §n names a heading of the same page; a reference to another page names it ("profiles §3.6").
{
  const scoped = files.map((file) => path.relative(root, file)).filter((file) => file.endsWith(".md") &&
    (["standards", "governance", "templates", "reviews"].some((dir) => file.startsWith(dir + path.sep)) ||
      ["README.md", "AGENTS.md"].includes(file)));
  const bareWords = /^(the|in|and|or|of|which|see|under|per|The|See|Under|Per)$/;
  const continuation = /^(,\s*|\s+and\s+|,\s+and\s+|\s+or\s+|–|-)$/;
  for (const file of scoped) {
    const text = fs.readFileSync(path.join(root, file), "utf8").replace(/`[^`\n]*`/g, (span) => " ".repeat(span.length));
    if (file !== path.join("standards", "baseline-rules.md")) {
      expect(!/\bbaseline §/i.test(text), `${file} cites a baseline section; cite the baseline rule (BL-n) instead`);
    }
    const headings = new Set([...text.matchAll(/^#{2,4} (\d+(?:\.\d+)*)[.\s]/gm)].map((match) => match[1]));
    let previousEnd = -1;
    let previousQualified = false;
    for (const match of text.matchAll(/§\s?(\d+(?:\.\d+)*)/g)) {
      const before = text.slice(Math.max(0, match.index - 40), match.index);
      const word = before.match(/([A-Za-z][\w./\[-]*)\s?$/)?.[1] ?? "";
      const gap = previousEnd >= 0 ? text.slice(previousEnd, match.index) : null;
      const qualified = gap !== null && continuation.test(gap) ? previousQualified : word !== "" && !bareWords.test(word);
      expect(qualified || headings.has(match[1]),
        `${file}: bare §${match[1]} is not a heading of this page; name the page it refers to`);
      previousEnd = match.index + match[0].length;
      previousQualified = qualified;
    }
  }
}

const releaseIds = files.filter((file) => path.relative(root, file).startsWith("releases" + path.sep) && file.endsWith(".md") && path.basename(file) !== "README.md")
  .map((file) => path.basename(file, ".md"));
for (const id of releaseIds) expect(/^\d+\.\d+\.\d+\.\d+$/.test(id), `Invalid release ID: ${id}`);
expect(readJson("templates/STANDARDS-ADOPTION.json").status === "template", "Template claims adoption");
// ADR-0008: outside the record directories, no file names an application repository.
const recordDirectories = ["releases", "docs"].map((name) => name + path.sep);
const textFile = /\.(md|json|mjs|js|cjs|ts|yml|yaml|html|css|txt|sh)$/;
const applicationRepository = /tyohDeveloper\/(?!engineering-standards\b)[A-Za-z0-9._-]*[A-Za-z0-9_-]/g;
for (const file of files) {
  const relative = path.relative(root, file);
  if (recordDirectories.some((prefix) => relative.startsWith(prefix)) || !textFile.test(relative)) continue;
  for (const match of fs.readFileSync(file, "utf8").matchAll(applicationRepository)) {
    errors.push(`${relative}: names application repository ${match[0]}; only releases/ and docs/ may (ADR-0008)`);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${required.length} required files, ${manifest.files.length} source hashes, ` +
    `${files.filter((file) => file.endsWith(".md")).length} Markdown files, and ${adoptionFiles.length} adoption records.`);
}

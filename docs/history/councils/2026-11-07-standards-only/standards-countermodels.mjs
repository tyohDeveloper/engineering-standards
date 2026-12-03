import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(root, "policy", "tools", "validate.mjs"), "utf8");
const start = source.indexOf("function validateLocalization(");
const end = source.indexOf("function validateProfile(", start);
assert.ok(start >= 0 && end > start);
const localizationSource = source.slice(start, end);
const outcomes = [];

for (const [name, value, expectedAccepted] of [
  ["control: permitted dynamic mode, no localization", { scope: [], mode: "dynamic" }, true],
  ["challenge: reserved static mode, no localization", { scope: [], mode: "static" }, true],
  [
    "control: reserved static mode, language scope",
    { scope: ["language"], mode: "static", domains: ["interface"], locales: ["en"] },
    false,
  ],
]) {
  const errors = [];
  const expect = (condition, message) => { if (!condition) errors.push(message); };
  const validate = new Function(
    "expect",
    "localizationScopes",
    `${localizationSource}\nreturn validateLocalization;`,
  )(expect, ["language", "numeric", "datetime"]);
  validate(value, "synthetic-record");
  assert.equal(errors.length === 0, expectedAccepted);
  outcomes.push({ name, input: value, accepted: errors.length === 0, errors });
}

// A literal executable model of the prescribed new-session cleanup branch.
// This is specification testing, not browser execution or application testing.
const sessions = new Map([["session-A", { unsavedOutput: "synthetic work" }]]);
const sessionALock = { held: true };
const newSessionIdentifier = "session-B";
sessions.set(newSessionIdentifier, { unsavedOutput: null });
for (const identifier of sessions.keys()) {
  if (identifier !== newSessionIdentifier) sessions.delete(identifier);
}
assert.equal(sessions.has("session-A"), false);
assert.equal(sessionALock.held, true);
outcomes.push({
  name: "challenge: new session while an independent existing session is live",
  source: "standards/profiles.md section 2.2, especially new-session deletion and per-session locking",
  assumption: "The policy permits two independent sessions; it does not require origin-wide exclusivity before cleanup.",
  observed: "The prescribed cleanup deletes A's data despite A remaining live and holding its own session lock.",
  limitation: "A countermodel of the written algorithm only; no application repository or browser was inspected or executed.",
  competingInterpretation: "A globally single-session design could exclude this case, but the policy would need to declare and safely enforce that precondition.",
  allClausesCaveat: "If the separate one-writer rule covers cleanup writes to every target session, deleting A while its lock is held violates that rule. This model alone therefore does not prove data loss in a fully conformant implementation; it exposes the need to reconcile the cleanup and locking clauses.",
});

console.log(JSON.stringify({
  node: process.version,
  scope: "standards text, exact isolated standards-validator function, and synthetic session model only",
  outcomes,
}, null, 2));

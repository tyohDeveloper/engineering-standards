import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkTracker, isNew } from "../tools/kr/tracker.mjs";
import { toTracker } from "../tools/kr/export-github.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const page = JSON.parse(fs.readFileSync(path.join(here, "kr/github-page.json"), "utf8"));

test("GitHub GraphQL pages become tracker data, sorted by number", () => {
  assert.deepEqual(toTracker([page]), {
    schemaVersion: 1,
    issues: [
      { number: 1, state: "CLOSED", createdAt: "2026-11-20T09:00:00Z", labels: [], blockedBy: [] },
      { number: 3, state: "OPEN", createdAt: "2026-12-01T10:00:00Z", labels: ["decision", "priority: high"], blockedBy: [1] },
    ],
  });
});

test("tracker shape is checked", () => {
  assert.throws(() => checkTracker({ schemaVersion: 2, issues: [] }), /schemaVersion 1/);
  assert.throws(() => checkTracker({ schemaVersion: 1, issues: [{ number: 1, state: "OPEN" }] }), /tracker\.schema\.json/);
});

test("forward only by creation date", () => {
  const issue = { createdAt: "2026-12-01T10:00:00Z" };
  assert.equal(isNew(issue, ""), true);
  assert.equal(isNew(issue, "2026-12-01"), true);
  assert.equal(isNew(issue, "2026-12-02"), false);
});

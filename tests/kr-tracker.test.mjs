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

import { findCycles, newCycles } from "../tools/kr/cycles.mjs";
import { spawnSync } from "node:child_process";
import os from "node:os";

const issue = (number, blockedBy, { state = "OPEN", createdAt = "2026-12-01T00:00:00Z", labels = [] } = {}) =>
  ({ number, state, createdAt, labels, blockedBy });

test("KR-8: cycles in the open items' blocked-by graph", () => {
  const issues = [
    issue(1, [2]), issue(2, [3]), issue(3, [1]), // cycle 1-2-3
    issue(4, [5]), issue(5, []), // chain, no cycle
    issue(6, [6]), // self-loop
    issue(7, [8]), issue(8, [7], { state: "CLOSED" }), // a closed item breaks the cycle
  ];
  assert.deepEqual(findCycles(issues), [[1, 2, 3], [6]]);
});

test("KR-8: forward only, a cycle is reported when it holds a new item", () => {
  const issues = [
    issue(1, [2], { createdAt: "2026-11-01T00:00:00Z" }), issue(2, [1], { createdAt: "2026-11-02T00:00:00Z" }),
    issue(3, [4], { createdAt: "2026-11-01T00:00:00Z" }), issue(4, [3], { createdAt: "2026-12-03T00:00:00Z" }),
  ];
  assert.deepEqual(newCycles(issues, "2026-12-01"), [[3, 4]]);
  assert.deepEqual(newCycles(issues, ""), [[1, 2], [3, 4]]);
});

test("KR-8: command line names the rules and exits 1 on a cycle", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kr-cycles-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "tracker.json");
  fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, issues: [issue(1, [2]), issue(2, [1])] }));
  const tool = path.join(here, "../tools/kr/cycles.mjs");
  const run = spawnSync(process.execPath, [tool, "--input", file], { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^KR-8\/KR-9 dependency cycle among #1, #2:/m);
  fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, issues: [issue(1, [2]), issue(2, [])] }));
  assert.equal(spawnSync(process.execPath, [tool, "--input", file], { encoding: "utf8" }).status, 0);
});

import { labelFindings } from "../tools/kr/labels.mjs";

test("KR-12: each open decision issue has exactly one level label", () => {
  const issues = [
    issue(1, [], { labels: ["decision", "priority: high"] }), // one level
    issue(2, [], { labels: ["decision"] }), // none
    issue(3, [], { labels: ["decision", "priority: high", "priority: low"] }), // two
    issue(4, [], { labels: ["enhancement"] }), // not a decision issue
    issue(5, [], { labels: ["decision"], state: "CLOSED" }), // closed
    issue(6, [], { labels: ["decision"], createdAt: "2026-11-01T00:00:00Z" }), // before --since
  ];
  assert.deepEqual(labelFindings(issues, { since: "2026-12-01" }), [
    { number: 2, levels: [] },
    { number: 3, levels: ["priority: high", "priority: low"] },
  ]);
  assert.deepEqual(labelFindings(issues, { decisionLabel: "question" }), []);
  assert.deepEqual(labelFindings([issue(7, [], { labels: ["decision", "P1"] })], { levelPrefix: "P" }), []);
});

test("KR-12: command line names the rule and exits 1 on a finding", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kr-labels-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "tracker.json");
  const tool = path.join(here, "../tools/kr/labels.mjs");
  fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, issues: [issue(1, [], { labels: ["decision"] })] }));
  const run = spawnSync(process.execPath, [tool, "--input", file], { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^KR-12 #1: open decision issue has no level label;/m);
  fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, issues: [issue(1, [], { labels: ["decision", "priority: low"] })] }));
  assert.equal(spawnSync(process.execPath, [tool, "--input", file], { encoding: "utf8" }).status, 0);
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { addedLines, findInternalLinks, isInternal } from "../tools/kr/links.mjs";

const tool = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../tools/kr/links.mjs");

test("internal and external targets", () => {
  assert.equal(isInternal("../standards/coding-core.md#terms", ""), true);
  assert.equal(isInternal("#terms", ""), true);
  assert.equal(isInternal("https://example.org/spec", ""), false);
  assert.equal(isInternal("mailto:owner@example.org", ""), false);
  assert.equal(isInternal("https://github.com/example/repo/issues/4", "example/repo"), true);
  assert.equal(isInternal("https://github.com/example/other/issues/4", "example/repo"), false);
});

test("content links are findings; navigation, citations, images and code are not", () => {
  const text = [
    "Decided in [the ADR](docs/adr/0007.md), see [R-13](#r-13).", // 1: two findings
    "- [Coding core](standards/coding-core.md): the rules.", // 2: navigation list
    "| [docs/adr/](docs/adr/README.md) | Decision records |", // 3: navigation table
    "Source: [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562).", // 4: external citation
    "![diagram](docs/diagram.png)", // 5: image
    "Use `[x](y.md)` as an example.", // 6: inline code
    "```", "See [inside](fenced.md).", "```", // 7-9: fenced
    "[ref]: docs/history/README.md", // 10: reference definition
  ].join("\n");
  assert.deepEqual(findInternalLinks(text), [
    { line: 1, target: "docs/adr/0007.md" }, { line: 1, target: "#r-13" }, { line: 10, target: "docs/history/README.md" },
  ]);
});

test("forward only: only the given lines are checked", () => {
  const text = "Old [link](old.md).\nNew [link](new.md).";
  assert.deepEqual(findInternalLinks(text, { only: new Set([2]) }), [{ line: 2, target: "new.md" }]);
});

test("added lines from a zero-context diff", () => {
  const diff = ["+++ b/a.md", "@@ -3,0 +4,2 @@", "+x", "+y", "+++ b/b.md", "@@ -1 +1 @@", "-o", "+n"].join("\n");
  const files = addedLines(diff);
  assert.deepEqual([...files.get("a.md")], [4, 5]);
  assert.deepEqual([...files.get("b.md")], [1]);
});

test("command line: --base checks added Markdown lines only and names the rule", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kr-links-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => spawnSync("git", args, { cwd: dir, encoding: "utf8" });
  git("init", "-q"); git("config", "user.email", "t@example.org"); git("config", "user.name", "t");
  fs.writeFileSync(path.join(dir, "notes.md"), "Old [link](old.md).\n");
  git("add", "."); git("commit", "-qm", "base");
  fs.appendFileSync(path.join(dir, "notes.md"), "New [link](new.md).\n- [Index](index.md)\n");
  git("commit", "-qam", "change");
  const run = spawnSync(process.execPath, [tool, "--base", "HEAD~1"], { cwd: dir, encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^notes\.md:2: KR-5 internal hyperlink in content \(new\.md\)/m);
  assert.doesNotMatch(run.stdout, /old\.md|index\.md/);
});

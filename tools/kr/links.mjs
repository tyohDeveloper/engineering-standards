#!/usr/bin/env node
// Knowledge-record internal-hyperlink lint (KR-4, KR-5; standards/knowledge-records.md).
// Content refers to records by semantic name; hyperlinks are for navigation and external sources only.
// Forward only: with --base <ref>, only Markdown lines added since <ref> are checked (git diff).
// Usage: node tools/kr/links.mjs [--base <ref>] [--repo <owner>/<name>] [file.md ...]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const scheme = /^[a-z][a-z0-9+.-]*:/i;
const navigation = /^\s*(?:(?:[-*+]|\d+[.)])\s+|\|\s*)\[/;
const fence = /^\s*(```|~~~)/;
const inlineLink = /(!?)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const definition = /^\s*\[[^\]]+\]:\s*<?(\S+?)>?(?:\s+"[^"]*")?\s*$/;

// True when a link target points inside this repository.
export function isInternal(target, repo) {
  if (!scheme.test(target)) return true;
  if (!repo) return false;
  const match = /^https?:\/\/github\.com\/([^/]+\/[^/#?]+)/i.exec(target);
  return match !== null && match[1].toLowerCase() === repo.toLowerCase();
}

// Line numbers (1-based) that sit inside fenced code blocks.
export function fencedLines(lines) {
  const inside = new Set();
  let open = false;
  lines.forEach((line, index) => {
    if (fence.test(line)) { inside.add(index + 1); open = !open; return; }
    if (open) inside.add(index + 1);
  });
  return inside;
}

// Findings for one file's text. `only` limits the check to those line numbers (forward only).
export function findInternalLinks(text, { repo = "", only = null } = {}) {
  const lines = text.split(/\r?\n/);
  const fenced = fencedLines(lines);
  const findings = [];
  lines.forEach((line, index) => {
    const number = index + 1;
    if ((only && !only.has(number)) || fenced.has(number) || navigation.test(line)) return;
    const prose = line.replace(/`[^`]*`/g, "");
    const targets = [...prose.matchAll(inlineLink)].filter((m) => m[1] !== "!").map((m) => m[2]);
    const defined = definition.exec(prose);
    if (defined) targets.push(defined[1]);
    for (const target of targets) if (isInternal(target, repo)) findings.push({ line: number, target });
  });
  return findings;
}

// Added line numbers per Markdown file since `base`, from `git diff --unified=0`.
export function addedLines(diff) {
  const files = new Map();
  let current = null;
  for (const line of diff.split("\n")) {
    const file = /^\+\+\+ b\/(.+)$/.exec(line);
    if (file) { current = file[1]; files.set(current, new Set()); continue; }
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (hunk && current) {
      const start = Number(hunk[1]);
      const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
      for (let n = start; n < start + count; n += 1) files.get(current).add(n);
    }
  }
  return files;
}

function main(argv) {
  const options = { base: null, repo: "", files: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--base") options.base = argv[++i];
    else if (argv[i] === "--repo") options.repo = argv[++i];
    else options.files.push(argv[i]);
  }
  const targets = options.base
    ? addedLines(execFileSync("git", ["diff", "--unified=0", "--no-color", `${options.base}...HEAD`, "--", "*.md"],
        { encoding: "utf8" }))
    : new Map(options.files.map((file) => [file, null]));
  let count = 0;
  for (const [file, only] of targets) {
    for (const { line, target } of findInternalLinks(readFileSync(file, "utf8"), { repo: options.repo, only })) {
      console.log(`${file}:${line}: KR-5 internal hyperlink in content (${target}); refer to the record by its semantic name`);
      count += 1;
    }
  }
  if (count) console.log(`${count} finding(s); see standards/knowledge-records.md, KR-4 and KR-5.`);
  return count ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));

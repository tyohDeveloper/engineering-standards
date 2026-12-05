#!/usr/bin/env node
// Knowledge-record one-level-label check (KR-12; standards/knowledge-records.md) over tracker label data.
// Each open decision issue carries exactly one priority level label (KR-11 levels, including "unspecified", KR-13).
// Forward only: only issues created on or after --since are examined.
// Usage: node tools/kr/labels.mjs --input tracker.json [--since YYYY-MM-DD]
//          [--decision-label decision] [--level-prefix "priority: "]
import { pathToFileURL } from "node:url";
import { isNew, readTracker } from "./tracker.mjs";

// Open decision issues created on or after `since` whose level-label count is not exactly one.
export function labelFindings(issues, { since = "", decisionLabel = "decision", levelPrefix = "priority: " } = {}) {
  return issues
    .filter((issue) => issue.state === "OPEN" && issue.labels.includes(decisionLabel) && isNew(issue, since))
    .map((issue) => ({ number: issue.number, levels: issue.labels.filter((label) => label.startsWith(levelPrefix)) }))
    .filter((finding) => finding.levels.length !== 1)
    .sort((a, b) => a.number - b.number);
}

function main(argv) {
  const value = (flag, fallback = "") => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : fallback);
  const input = value("--input");
  if (!input) {
    console.error('usage: node tools/kr/labels.mjs --input tracker.json [--since YYYY-MM-DD] [--decision-label decision] [--level-prefix "priority: "]');
    return 2;
  }
  const findings = labelFindings(readTracker(input).issues, {
    since: value("--since"),
    decisionLabel: value("--decision-label", "decision"),
    levelPrefix: value("--level-prefix", "priority: "),
  });
  for (const { number, levels } of findings) {
    const found = levels.length ? `${levels.length} level labels (${levels.join(", ")})` : "no level label";
    console.log(`KR-12 #${number}: open decision issue has ${found}; record exactly one level, "unspecified" if not yet set`);
  }
  if (findings.length) console.log(`${findings.length} finding(s); see standards/knowledge-records.md, KR-11 to KR-13.`);
  return findings.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));

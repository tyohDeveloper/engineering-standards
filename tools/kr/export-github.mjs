#!/usr/bin/env node
// Writes tracker data (tools/kr/tracker.mjs) for a GitHub repository, using the GitHub CLI's GraphQL access.
// Usage: node tools/kr/export-github.mjs --repo <owner>/<name> [--out tracker.json]
// Only this helper needs credentials; the checkers read the file it writes.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { checkTracker } from "./tracker.mjs";

const query = `query($owner: String!, $name: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    issues(first: 100, after: $after, states: [OPEN, CLOSED]) {
      pageInfo { hasNextPage endCursor }
      nodes { number state createdAt labels(first: 50) { nodes { name } } blockedBy(first: 50) { nodes { number } } }
    }
  }
}`;

// Converts GraphQL result pages into tracker data.
export function toTracker(pages) {
  const issues = pages.flatMap((page) => page.data.repository.issues.nodes).map((node) => ({
    number: node.number,
    state: node.state,
    createdAt: node.createdAt,
    labels: node.labels.nodes.map((label) => label.name),
    blockedBy: node.blockedBy.nodes.map((issue) => issue.number),
  }));
  return checkTracker({ schemaVersion: 1, issues: issues.sort((a, b) => a.number - b.number) });
}

function fetchPages(repo) {
  const [owner, name] = repo.split("/");
  const pages = [];
  let after = null;
  do {
    const args = ["api", "graphql", "-f", `query=${query}`, "-F", `owner=${owner}`, "-F", `name=${name}`];
    if (after) args.push("-F", `after=${after}`);
    const page = JSON.parse(execFileSync("gh", args, { encoding: "utf8" }));
    pages.push(page);
    const info = page.data.repository.issues.pageInfo;
    after = info.hasNextPage ? info.endCursor : null;
  } while (after);
  return pages;
}

function main(argv) {
  const repo = argv[argv.indexOf("--repo") + 1];
  const out = argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : null;
  if (!argv.includes("--repo") || !repo?.includes("/")) {
    console.error("usage: node tools/kr/export-github.mjs --repo <owner>/<name> [--out tracker.json]");
    return 2;
  }
  const text = `${JSON.stringify(toTracker(fetchPages(repo)), null, 2)}\n`;
  if (out) writeFileSync(out, text); else process.stdout.write(text);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));

#!/usr/bin/env node
// Knowledge-record cycle check (KR-8, KR-9; standards/knowledge-records.md) over tracker "blocked by" data.
// A cycle is reported, not forbidden (KR-9): each one is split, decided provisionally, or recorded as one decision.
// Forward only: a cycle is reported when it contains an open item created on or after --since.
// Usage: node tools/kr/cycles.mjs --input tracker.json [--since YYYY-MM-DD]
import { pathToFileURL } from "node:url";
import { isNew, readTracker } from "./tracker.mjs";

// Strongly connected components of the open items' "blocked by" graph (Tarjan). Returns those that form a cycle.
export function findCycles(issues) {
  const open = new Map(issues.filter((issue) => issue.state === "OPEN").map((issue) => [issue.number, issue]));
  const edges = (n) => open.get(n).blockedBy.filter((m) => open.has(m));
  const index = new Map(), low = new Map(), onStack = new Set(), stack = [], cycles = [];
  let next = 0;
  const visit = (n) => {
    index.set(n, next); low.set(n, next); next += 1; stack.push(n); onStack.add(n);
    for (const m of edges(n)) {
      if (!index.has(m)) { visit(m); low.set(n, Math.min(low.get(n), low.get(m))); }
      else if (onStack.has(m)) low.set(n, Math.min(low.get(n), index.get(m)));
    }
    if (low.get(n) !== index.get(n)) return;
    const component = [];
    let m;
    do { m = stack.pop(); onStack.delete(m); component.push(m); } while (m !== n);
    if (component.length > 1 || edges(n).includes(n)) cycles.push(component.sort((a, b) => a - b));
  };
  for (const n of [...open.keys()].sort((a, b) => a - b)) if (!index.has(n)) visit(n);
  return cycles.sort((a, b) => a[0] - b[0]);
}

// Cycles that contain at least one open item created on or after `since`.
export function newCycles(issues, since) {
  const byNumber = new Map(issues.map((issue) => [issue.number, issue]));
  return findCycles(issues).filter((cycle) => cycle.some((n) => isNew(byNumber.get(n), since)));
}

function main(argv) {
  const value = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : "");
  const input = value("--input");
  if (!input) { console.error("usage: node tools/kr/cycles.mjs --input tracker.json [--since YYYY-MM-DD]"); return 2; }
  const cycles = newCycles(readTracker(input).issues, value("--since"));
  for (const cycle of cycles) {
    console.log(`KR-8/KR-9 dependency cycle among ${cycle.map((n) => `#${n}`).join(", ")}: split a decision, decide one provisionally, or record them as one decision`);
  }
  if (cycles.length) console.log(`${cycles.length} cycle(s); see standards/knowledge-records.md, KR-8 and KR-9.`);
  return cycles.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));

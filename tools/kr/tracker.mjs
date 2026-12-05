// Tracker-neutral issue data for the knowledge-record checkers (KR-8, KR-12; standards/knowledge-records.md).
// Shape (tools/kr/tracker.schema.json): { "schemaVersion": 1, "issues": [ { "number", "state", "createdAt",
// "labels": [string], "blockedBy": [number] } ] }. Any tracker can write this file; export-github.mjs writes it for GitHub.
import { readFileSync } from "node:fs";

const isIssue = (issue) => Number.isInteger(issue.number) && ["OPEN", "CLOSED"].includes(issue.state)
  && typeof issue.createdAt === "string" && !Number.isNaN(Date.parse(issue.createdAt))
  && Array.isArray(issue.labels) && issue.labels.every((label) => typeof label === "string")
  && Array.isArray(issue.blockedBy) && issue.blockedBy.every(Number.isInteger);

// Throws when the data does not have the tracker shape.
export function checkTracker(data) {
  if (data?.schemaVersion !== 1 || !Array.isArray(data.issues)) throw new Error("tracker data: schemaVersion 1 and issues[] required");
  const bad = data.issues.find((issue) => !isIssue(issue));
  if (bad) throw new Error(`tracker data: issue ${JSON.stringify(bad?.number)} does not match tools/kr/tracker.schema.json`);
  return data;
}

export const readTracker = (file) => checkTracker(JSON.parse(readFileSync(file, "utf8")));

// Forward only: items created at or after `since` (an ISO date), or every item when `since` is empty.
export const isNew = (issue, since) => !since || Date.parse(issue.createdAt) >= Date.parse(since);

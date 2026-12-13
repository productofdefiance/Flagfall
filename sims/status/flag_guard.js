#!/usr/bin/env node
/* Flags that close themselves (Brief 044, decided by the Editor, 12 Dec): which pull requests may merge by themselves.
   A pull request into main qualifies when every file it changes is FLAGS.md or flags/<name>.md (added or modified;
   a deletion or rename doesn't qualify), its branch is in this repository, and it isn't a Draft. Then GitHub's
   auto-merge is turned on (the lab's method and key); GitHub merges it once the required checks pass.
   - Lab result branches (lab/…) are never touched: the lab turns their auto-merge on itself.
   - A pull request with any other file never qualifies, and if it had auto-merge on (a flag-only pull request that
     later gained another file), it is turned off, so it waits for the Editor.
   - A Draft is never touched.
   decide(pr) → { action: "enable" | "disable" | "skip", why }
     pr = { draft, headRepo, baseRepo, baseRef, headRef, autoMerge (true when on), files: [{ filename, status }] }
   Run (the workflow): node sims/status/flag_guard.js <pr.json> <files.json>   prints action=… and why=…
   Node 20, no packages. */
"use strict";
const fs = require("fs");

const FLAG_FILE = /^(FLAGS\.md|flags\/[^/]+\.md)$/;

function isFlagFile(f) {
  return !!f && FLAG_FILE.test(String(f.filename || "")) && (f.status === "added" || f.status === "modified" || f.status === "changed");
}
function decide(pr) {
  pr = pr || {};
  const files = pr.files || [];
  if (/^lab\//.test(String(pr.headRef || ""))) return { action: "skip", why: "a lab results branch: the lab handles its own auto-merge" };
  if (pr.baseRef !== "main") return { action: "skip", why: "not a pull request into main" };
  if (!pr.headRepo || pr.headRepo !== pr.baseRepo) return { action: "skip", why: "its branch is not in this repository" };
  if (pr.draft) return { action: "skip", why: "a Draft is never touched" };
  const other = files.filter((f) => !isFlagFile(f));
  if (files.length && !other.length) return { action: "enable", why: `only flags change (${files.map((f) => f.filename).join(", ")})` };
  const why = files.length ? `it changes more than flags (${other.slice(0, 5).map((f) => f.filename).join(", ")}${other.length > 5 ? ", …" : ""})` : "it changes no file";
  return pr.autoMerge ? { action: "disable", why: `${why}: auto-merge turned off, it waits for the Editor` } : { action: "skip", why: `${why}: it waits for the Editor` };
}

module.exports = { decide, isFlagFile, FLAG_FILE };

if (require.main === module) {
  const pr = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const files = JSON.parse(fs.readFileSync(process.argv[3], "utf8")).flat();
  const d = decide({ draft: !!pr.draft, headRepo: pr.head && pr.head.repo && pr.head.repo.full_name, baseRepo: pr.base && pr.base.repo && pr.base.repo.full_name,
    baseRef: pr.base && pr.base.ref, headRef: pr.head && pr.head.ref, autoMerge: !!pr.auto_merge, files: files.map((f) => ({ filename: f.filename, status: f.status })) });
  process.stdout.write(`action=${d.action}\nwhy=${d.why.replace(/\n/g, " ")}\n`);
}

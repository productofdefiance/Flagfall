#!/usr/bin/env node
/* The board starts the night (Brief 047-3, F047-2-1). GitHub starts this repository's scheduled runs hours late, so the
   status board, which runs on every push, pull request change and hour, starts tonight's night checks by hand
   (workflow_dispatch starts at once) when it runs inside the lab's night window and no night checks have run tonight.
   "Tonight" and "has run" are night_once.js's (tonights(...)): the same window start; a queued, running, finished or
   failed scheduled or hand-started run on main counts; a cancelled one or a pull request's doesn't. A hand start counts
   for night_once too, so a later scheduled start of the night stands down.
   decide(runs, now, settings) is pure (test_night_start.js feeds it fixtures): { start, why }. Never outside the window, never
   with boardStartsNight off (sims/lab/capacity.json), never when the runs couldn't be read (the schedule lines are
   still there).
   CLI (in status-board.yml, after the board is built):
     node sims/lab/night_start.js [--now <time>]
   writes start=true|false to $GITHUB_OUTPUT and one line to $GITHUB_STEP_SUMMARY; the workflow's next step does the
   start itself (gh workflow run night-checks.yml --ref main). */
"use strict";
const fs = require("fs");
const C = require("./capacity.js");
const NO = require("./night_once.js");

/** runs: GitHub's workflow_runs for night-checks.yml (null if they couldn't be read). → { start, why }. */
function decide(runs, now, S) {
  S = Object.assign({}, C.SETTINGS, S || {});
  if (S.boardStartsNight === false) return { start: false, why: "Switched off (boardStartsNight is false in sims/lab/capacity.json): nothing started." };
  if (!C.isNight(now, S)) return { start: false, why: `Outside the night window (${S.nightStartHourET}:00 to ${S.nightEndHourET}:00 ET): nothing started.` };
  if (!runs) return { start: false, why: "Couldn't read tonight's night-checks runs: nothing started (the scheduled starts are still there)." };
  const t = NO.tonights(runs, now, S).sort((a, b) => Number(a.id) - Number(b.id));
  if (t.length) return { start: false, why: `Tonight's night checks already started (run ${t[0].id}, ${t[0].event === "workflow_dispatch" ? "by hand" : "scheduled"}, ${t[0].created_at}): nothing started.` };
  return { start: true, why: "Inside the night window and no night checks yet tonight: the board starts them now." };
}

function main() {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : "true";
  const now = opt.now || new Date().toISOString();
  let runs = null;
  // Only ask GitHub inside the window (and with the switch on): the board runs every hour.
  const pre = decide([], now);
  if (pre.start) {
    try {
      const repo = process.env.GITHUB_REPOSITORY || "productofdefiance/Flagfall";
      const out = require("child_process").execFileSync("gh", ["api", `repos/${repo}/actions/workflows/night-checks.yml/runs?branch=main&per_page=50`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      runs = JSON.parse(out).workflow_runs || null;
    } catch (e) { runs = null; }
  }
  const d = pre.start ? decide(runs, now) : pre;
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `start=${d.start}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**Night start:** ${d.why}\n\n`);
  console.log(`start=${d.start}: ${d.why}`);
}

module.exports = { decide };
if (require.main === module) main();

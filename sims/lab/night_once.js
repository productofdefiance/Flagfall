#!/usr/bin/env node
/* Once a night (Brief 047-2). GitHub starts scheduled workflows late, sometimes by many hours, and can drop a start
   altogether, so night-checks.yml has a first schedule line and backups. Every scheduled start asks this script first:
   has tonight's night checks already run? If so, it ends at once (the workflow cancels itself, and the lab ignores a
   cancelled night). A hand start (workflow_dispatch) always runs.
   "Tonight" starts when the lab's night window opens (nightStartHourET, sims/lab/capacity.json). A run counts if it is
   a scheduled or hand-started night-checks run on main, created since then, and not cancelled (a cancelled run is a
   backup that stood down, or a run someone stopped). Two scheduled starts that look at once never both stand down:
   only an earlier run (lower id) or a hand start counts against a scheduled one.
   Brief 061: a run that ended before its tests finished doesn't count either: its conclusion is cancelled or
   timed_out, or one of its `full checks` parts ended cancelled or timed out (the 2-hour limit: 15 to 18 Dec). The next
   backup start, or the board's night start, then runs the night checks. readRuns() fetches a run's jobs for that
   (only for a run of the last day that ended failure: the other conclusions already say enough).
   missed(...) is the status board's side: nightMissedAfterHours (capacity.json) after the window opened with no run
   tonight, the board says so.
   Brief 070: labStarted(...) is the night checks' last question before they start the lab: did an earlier run of
   tonight start it already? That happens when a run whose tests hit their time limit is followed by a second start.
   A run a person started by hand always starts the lab.
   CLI (in night-checks.yml):
     node sims/lab/night_once.js --event <event> --run <this run's id>
   writes go=true|false and a one-line why to $GITHUB_OUTPUT and $GITHUB_STEP_SUMMARY. If GitHub's API can't be read,
   go=true: two night runs are better than none.
     node sims/lab/night_once.js --lab --run <this run's id> --event <event> --actor <who started it>
   writes lab=true|false the same way; if GitHub's API can't be read, lab=true. */
"use strict";
const fs = require("fs");
const C = require("./capacity.js");

const LAB_JOB = "start the lab";       // night-checks.yml's job name (Brief 070)
const BOT = "github-actions[bot]";     // the status board starts the night as this; anyone else is a person

/** The start of tonight's window: the latest whole hour at or before `now` at which the night begins (this hour is
    night, the one before isn't). Not "whose hour is nightStartHourET": on the night the clocks go forward there is no
    2 am, and that night starts at 3 am (Brief 070). */
function nightStart(now, S) {
  S = Object.assign({}, C.SETTINGS, S || {});
  const t = new Date(now);
  let h = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), t.getUTCHours());
  for (let i = 0; i < 27; i++, h -= 3600e3) if (C.isNight(h, S) && !C.isNight(h - 3600e3, S)) return new Date(h);
  return null;
}

/** When the board starts to warn: nightMissedAfterHours after tonight's window opened. */
function missedDeadline(start, S) {
  S = Object.assign({}, C.SETTINGS, S || {});
  return new Date(new Date(start).getTime() + S.nightMissedAfterHours * 3600e3);
}

/** Brief 061: true when a run ended before its tests finished: cancelled or timed out as a whole, or (r.jobs, from
    readRuns) a `full checks` part that ended cancelled or timed out while the rest went on. A run still playing is
    not unfinished: it counts. */
const ENDED_EARLY = ["cancelled", "timed_out"];
function unfinished(r) {
  if (!r) return false;
  if (ENDED_EARLY.includes(r.conclusion)) return true;
  return Array.isArray(r.jobs) && r.jobs.some((j) => j && /^full checks\b/.test(String(j.name || "")) && ENDED_EARLY.includes(j.conclusion));
}

/** Runs that count as tonight's night checks (runs: GitHub's workflow_runs for night-checks.yml). */
function tonights(runs, now, S) {
  const start = nightStart(now, S);
  return (runs || []).filter((r) => r && (r.event === "schedule" || r.event === "workflow_dispatch") && (r.head_branch || "main") === "main" &&
    !unfinished(r) && new Date(r.created_at) >= start);
}

/** night-checks.yml's runs on main, read with `gh api`, each run of the last day that ended failure with its jobs
    attached (r.jobs), so unfinished() can see a part that hit its time limit. null if the runs can't be read; a run
    whose jobs can't be read keeps no jobs (it counts, as before). exec(args) → stdout, for the tests. */
function readRuns(repo, exec, now) {
  exec = exec || ((args) => require("child_process").execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  let runs;
  try { runs = JSON.parse(exec(["api", `repos/${repo}/actions/workflows/night-checks.yml/runs?branch=main&per_page=50`])).workflow_runs || []; } catch (e) { return null; }
  const since = new Date(now || Date.now()).getTime() - 864e5;
  for (const r of runs) {
    if (!r || r.conclusion !== "failure" || new Date(r.created_at).getTime() < since) continue;
    try { r.jobs = JSON.parse(exec(["api", `repos/${repo}/actions/runs/${r.id}/jobs?per_page=100`])).jobs || undefined; } catch (e) { /* counts, as before */ }
  }
  return runs;
}

/** o = { event, runId, runs, now } → { go, why }. */
function decide(o, S) {
  if (o.event !== "schedule") return { go: true, why: o.event === "workflow_dispatch" ? "Started by hand: runs whatever ran tonight." : `Started by ${o.event}: not a scheduled start.` };
  if (!o.runs) return { go: true, why: "Couldn't read tonight's runs: runs anyway (two night runs are better than none)." };
  const self = Number(o.runId);
  const before = tonights(o.runs, o.now, S).filter((r) => Number(r.id) !== self && (r.event === "workflow_dispatch" || Number(r.id) < self));
  if (!before.length) return { go: true, why: "First start tonight: the night checks run." };
  const r = before.sort((a, b) => Number(a.id) - Number(b.id))[0];
  return { go: false, why: `Tonight's night checks already ran (run ${r.id}, ${r.event === "workflow_dispatch" ? "by hand" : "scheduled"}, started ${r.created_at}): this start stands down.` };
}

/** The board's side: true from nightMissedAfterHours after the window opened until the next window opens, while no run counts for tonight. */
function missed(runs, now, S) {
  const start = nightStart(now, S);
  if (!start || new Date(now) < missedDeadline(start, S)) return false;
  return tonights(runs, now, S).length === 0;
}

/** Brief 070. o = { event, actor, runId, runs (the night-checks runs, tonight's with their jobs), now } → { lab, why }. */
function labStarted(o, S) {
  if (o.event === "workflow_dispatch" && o.actor !== BOT) return { lab: true, why: "Started by hand: the lab starts." };
  if (!o.runs) return { lab: true, why: "Couldn't read tonight's runs: the lab starts anyway (better twice than never)." };
  const start = nightStart(o.now, S);
  const r = o.runs.find((x) => x && Number(x.id) < Number(o.runId) && new Date(x.created_at) >= start &&
    (x.jobs || []).some((j) => j && j.name === LAB_JOB && j.conclusion === "success"));
  if (r) return { lab: false, why: `Run ${r.id} already started the lab tonight: not a second time.` };
  return { lab: true, why: "The night's checks are done: the lab starts." };
}

function main() {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : "true";
  if (opt.lab) {
    const now = opt.now || new Date().toISOString();
    let d;
    try { d = labStarted({ event: opt.event, actor: opt.actor, runId: opt.run, runs: readRuns(process.env.GITHUB_REPOSITORY || "productofdefiance/Flagfall", null, now), now }); }
    catch (e) { d = { lab: true, why: `The question failed (${e.message}): the lab starts anyway.` }; }
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `lab=${d.lab}\n`);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**The lab:** ${d.why}\n\n`);
    console.log(`lab=${d.lab}: ${d.why}`);
    return;
  }
  let runs = null;
  if (opt.event === "schedule") runs = readRuns(process.env.GITHUB_REPOSITORY || "productofdefiance/Flagfall", null, opt.now);
  const d = decide({ event: opt.event, runId: opt.run, runs, now: opt.now || new Date().toISOString() });
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `go=${d.go}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**Once a night:** ${d.why}\n\n`);
  console.log(`go=${d.go}: ${d.why}`);
}

module.exports = { LAB_JOB, BOT, labStarted, nightStart, missedDeadline, unfinished, tonights, readRuns, decide, missed };
if (require.main === module) main();

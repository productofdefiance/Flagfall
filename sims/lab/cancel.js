#!/usr/bin/env node
/* Brief 036: when a lab run on a pull request is cancelled, and which pushes cancel it.
 *
 * 1. The push gate (lab.yml, job `gate`). GitHub's `concurrency` cancels at queue time and its `paths` filter sees the
 *    whole pull request, so neither can tell a Report push from a job-order push. The gate looks at the push's own
 *    commits (github.event.before .. after): only a push that changes studies/queue/, board/, sims/lab/ or releases/
 *    starts a run, and only such a run cancels the older ones. A force push (before no longer in the branch), a new
 *    or reopened pull request, and anything we can't read count as changing everything (as before Brief 036).
 *      node sims/lab/cancel.js --push --action <synchronize|opened|...> --before <sha> --after <sha> [--base <sha>]
 *        [--active <older lab runs not finished>]
 *        prints go=true|false, cancel=true|false and why=<one line>, for $GITHUB_OUTPUT
 *    Brief 036-2: a push it would skip still plays when job orders wait in the queue and no lab run is playing them.
 * 2. The merge rule (lab.yml, job `merge`). A cancelled run, or a run in which no part finished, files nothing, moves
 *    no job order and commits nothing; a run with failed (not cancelled) parts files what finished, marked Failed.
 *      node sims/lab/cancel.js --merge --cancelled <true|false> --play <result> --play2 <result> --parts-done <n>
 *        prints file=true|false, failed=<text or empty> and why=<one line>
 * Run the tests: node sims/lab/test_cancel.js */
"use strict";
const { execFileSync } = require("child_process");

/** Files whose change means the lab must play again. */
const LAB_PATHS = [/^studies\/queue\//, /^board\//, /^sims\/lab\//, /^releases\//];
const touchesLab = (files) => files.some((f) => LAB_PATHS.some((re) => re.test(f)));

/**
 * The push decision. `files` is the push's own changed files (null when they couldn't be read); `beforeInBranch` is
 * whether `before` is an ancestor of `after` (false after a force push).
 */
function pushDecision({ action, before, files, beforeInBranch }) {
  if (action !== "synchronize") return { go: true, why: `pull request ${action || "event"}: the lab plans as before` };
  if (!before || /^0+$/.test(before) || !beforeInBranch) return { go: true, why: "force push (the earlier commit is no longer in the branch): counts as changing everything" };
  if (!files) return { go: true, why: "the push's changes couldn't be read: counts as changing everything" };
  const hit = files.filter((f) => LAB_PATHS.some((re) => re.test(f)));
  if (hit.length) return { go: true, why: `this push changes what the lab plays (${hit.slice(0, 3).join(", ")}${hit.length > 3 ? ", …" : ""}): older lab runs are cancelled and this one plays` };
  return { go: false, why: `this push changes nothing the lab plays (${files.length} file${files.length === 1 ? "" : "s"}, none under studies/queue/, board/, sims/lab/ or releases/): any playing lab run carries on` };
}

/**
 * Brief 036-2 (F036-2): a push the gate would skip still wakes the lab when this pull request has job orders waiting
 * in studies/queue/ (added or changed against its base, the same ones the plan would pick) and no older lab run of
 * it is playing or queued: the run that should have played them never ran (merge conflicts, an outage) or broke
 * before its plan. It cancels nothing (nothing is playing). `active` is null when GitHub couldn't be asked: then it
 * doesn't wake, since a run it can't see might be playing the same orders.
 */
function wakeDecision({ push, queued, active }) {
  if (push.go) return { go: true, cancel: true, why: push.why };
  if (!queued || !queued.length) return { go: false, cancel: false, why: push.why };
  if (active === null || active === undefined) return { go: false, cancel: false, why: `${push.why}; ${queued.length} job order(s) wait in the queue, but GitHub couldn't say whether a lab run is playing them, so this run doesn't start` };
  if (active > 0) return { go: false, cancel: false, why: push.why };
  return { go: true, cancel: false, why: `this push changes nothing the lab plays, but ${queued.length} job order(s) wait in the queue with no lab run playing them (${queued.slice(0, 3).join(", ")}${queued.length > 3 ? ", …" : ""}): this run plays them, cancelling nothing` };
}

/**
 * The merge decision. play/play2: the jobs' results (success, failure, cancelled, skipped); partsDone: how many part
 * files reached the merge; cancelled: the run itself was cancelled (a newer push, or by hand).
 */
function mergeDecision({ cancelled, play, play2, partsDone }) {
  const none = (why) => ({ file: false, failed: "", why: `${why}: nothing filed, no job order moved, nothing committed; the job orders stay in studies/queue/ for the next run.` });
  if (cancelled) return none("The run was cancelled before it finished (a newer push that changes what the lab plays, or by hand)");
  // GitHub cancels parts only when the whole run is cancelled (one part can't be cancelled on its own), so a cancelled
  // part means a cancelled run even if the run's own flag didn't reach this job.
  if (play === "cancelled" || play2 === "cancelled") return none("Play parts were cancelled (the run was cancelled before they finished)");
  if (!partsDone) return none("No play part finished");
  const ok = play === "success" && (play2 === "success" || play2 === "skipped");
  if (ok) return { file: true, failed: "", why: "Every part finished." };
  return { file: true, failed: `some machines failed while playing (play: ${play}/${play2}); the totals cover only the parts that finished`, why: "Some parts failed: what finished is filed, marked Failed." };
}

function arg(name, def) { const i = process.argv.indexOf(name); return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : def; }
function git(...a) { return execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
const clean = (s) => String(s).replace(/[\r\n]+/g, " ");

function main() {
  if (process.argv.includes("--push")) {
    const action = arg("--action", ""), before = arg("--before", ""), after = arg("--after", "HEAD"), base = arg("--base", "");
    const activeArg = arg("--active", "");
    let beforeInBranch = false, files = null;
    if (action === "synchronize" && before && !/^0+$/.test(before)) {
      try { git("cat-file", "-e", `${before}^{commit}`); git("merge-base", "--is-ancestor", before, after); beforeInBranch = true; } catch (e) { beforeInBranch = false; }
      if (beforeInBranch) { try { files = git("diff", "--name-only", before, after).split("\n").filter(Boolean); } catch (e) { files = null; } }
    }
    const push = pushDecision({ action, before, files, beforeInBranch });
    // Brief 036-2: the job orders this pull request still has waiting (the plan's own pick: added or changed against
    // the base, still in studies/queue/).
    let queued = [];
    if (!push.go && base) { try { queued = git("diff", "--name-only", "--diff-filter=AM", base, after, "--", "studies/queue/*.json").split("\n").filter(Boolean); } catch (e) { queued = []; } }
    const active = /^\d+$/.test(activeArg) ? Number(activeArg) : null;
    const d = wakeDecision({ push, queued, active });
    process.stdout.write(`go=${d.go}\ncancel=${d.cancel}\nwhy=${clean(d.why)}\n`);
    return;
  }
  if (process.argv.includes("--merge")) {
    const d = mergeDecision({ cancelled: arg("--cancelled", "false") === "true", play: arg("--play", ""), play2: arg("--play2", "skipped"), partsDone: Number(arg("--parts-done", "0")) || 0 });
    process.stdout.write(`file=${d.file}\nfailed=${clean(d.failed)}\nwhy=${clean(d.why)}\n`);
    return;
  }
  process.stderr.write("usage: cancel.js --push ... | --merge ...\n"); process.exit(2);
}

module.exports = { LAB_PATHS, touchesLab, pushDecision, wakeDecision, mergeDecision };
if (require.main === module) main();

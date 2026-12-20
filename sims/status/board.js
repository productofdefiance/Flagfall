#!/usr/bin/env node
/* Status board (Brief 021, page redesign Brief 023). Builds one small board for the Editor: VERSION, RESULTS, FLAGS,
   BUILDS, CHATS. BOARD.md is the plain text for chats; board.json adds the structured facts the page (page.js) draws.
   - buildBoard(facts) turns plain facts into the board (text, sections, json). No network: the test feeds it fixtures.
   - gather(opts) collects the facts from the repository: files through git (no API limit), pull requests, checks and
     the night checks through `gh api` with the workflow's token.
   Run:  node sims/status/board.js <out folder>      (from the top of a clone whose `origin` is the GitHub repository)
   Writes BOARD.md, board.json and index.html into <out folder> (each through a temp file, then renamed), and prints
   `changed=true` or `changed=false`: false when the board says the same as the one already on the `status` branch.
   Node 20, no packages. */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const LIMITS = { results: 8, flags: 12, pageFlags: 8, issueChars: 300, needChars: 160, merged: 3, closedChats: 5, staleDays: 3, maxBytes: 4096 };
const REPO = "productofdefiance/Flagfall";
const PLAY = "https://productofdefiance.github.io/Flagfall/";
/** Brief 044: the Roadmap's Open questions (the Dev Handover lives outside the repository; the page can't count them). */
const OPEN_QUESTIONS = "https://claude.ai/artifact/KhpffTCgS7PbfDPo5UMmct#159e39c5-a970";
const PAGE = require("./page.js");
const CAP = require("../lab/capacity.js");
const NO = require("../lab/night_once.js");   // Brief 047-2: did tonight's night checks start?
const SV = require("../../tools/stamp-version.js");   // Brief 031: the one counting script
const WO = require("../../tools/waits-on.js");
const RF = require("../lab/release_files.js");   // Brief 031-2: a pull request's latest release checks
const TR = require("./trends.js");   // Brief 037: the Trends tab, from the release runs in results/
const FLAG_OPEN = ["OPEN", "ASK", "DECIDE", "TEST"];
const FLAG_BANG = ["ASK", "DECIDE"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ---------- small helpers ----------

/** "20 Nov 2026, 3:40 am ET" (US Eastern). */
function etTime(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true
  }).formatToParts(new Date(d)).map((x) => [x.type, x.value]));
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute} ${String(p.dayPeriod).toLowerCase()} ET`;
}
/** "20 Nov" (US Eastern). */
function etDay(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric" })
    .formatToParts(new Date(d)).map((x) => [x.type, x.value]));
  return `${p.day} ${p.month}`;
}
/** "2026-11-20" → "20 Nov". */
function isoDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}` : String(s || "");
}
/** Plain one-line text, cut at a word boundary to about n characters. */
function cut(s, n) {
  s = String(s || "").replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
  if (s.length <= n) return s;
  const head = s.slice(0, n);
  const sp = head.lastIndexOf(" ");
  return (sp > n * 0.6 ? head.slice(0, sp) : head).replace(/[\s,;:.(–-]+$/, "") + "…";
}
/** Plain one-line text, whole (no cut): markdown bold and code marks removed. */
function plain(s) { return String(s || "").replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim(); }
const pad3 = (n) => String(n).padStart(3, "0");
/** "v3.10.00" → [3,10,0] (null if not a version). */
function ver(v) { const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(String(v || "")); return m ? m.slice(1).map(Number) : null; }
function verGreater(a, b) {
  const x = ver(a), y = ver(b);
  if (!x || !y) return false;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
/** "20 Nov" (no year) → a Date, taking the year that puts it no more than ~2 months in the future. */
function flagDate(s, now) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "").trim());   // Brief 044: some flag files write 2026-12-11
  if (iso) return new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));
  const m = /(\d{1,2})\s+([A-Za-z]{3})/.exec(String(s || ""));
  if (!m) return new Date(0);
  const mon = MONTHS.findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
  if (mon < 0) return new Date(0);
  const n = new Date(now);
  let d = new Date(Date.UTC(n.getUTCFullYear(), mon, Number(m[1])));
  if (d - n > 62 * 864e5) d = new Date(Date.UTC(n.getUTCFullYear() - 1, mon, Number(m[1])));
  return d;
}
/** Natural order of flag names: F9 < F10 < F021-1 < F021-2. */
function nameKey(name) {
  return String(name).replace(/\d+/g, (d) => d.padStart(6, "0"));
}
/** The brief number a pull request title names: "v3.10.00 · 011 Rules · …", "019 Bot · … (YY)", "Brief 006: …". */
function briefFromTitle(title) {
  const m = /(?:^|·\s*|\bBrief\s+)(\d{3}(?:-\d+)?)(?=[\s:·]|$)/i.exec(String(title || ""));   // NNN-2: a follow-up (Brief 031, A4)
  return m ? m[1] : null;
}
/** The short name after "NNN Lane · " in a title, without a trailing "(YY)". */
function nameFromTitle(title) {
  const t = String(title || "");
  const m = /\d{3}(?:-\d+)?\s+\w+\s+·\s+(.+)$/.exec(t) || /Brief\s+\d{3}[^:]*:\s*(.+)$/i.exec(t);
  return m ? m[1].replace(/\s*\((X|YY|ZZ|none)\)\s*$/i, "").trim() : t;
}
/** "victory-values" → "Victory values"; "012-2-cavalry-follow-ups" → "Cavalry follow ups" (Brief 044: a follow-up's
    number is the brief's, not part of its name). */
function nameFromSlug(slug) {
  const s = String(slug || "").replace(/^\d{3}(?:-\d+)?-(?!\d)/, "").replace(/-/g, " ").trim();
  return s ? s[0].toUpperCase() + s.slice(1) : "";
}
/** Brief 044 (the 012 / 012-2 mix-up): the brief number a branch slug or file name starts with, a follow-up included:
    "012-cavalry" → "012", "012-2-cavalry-follow-ups" → "012-2". null when it starts with none. */
function briefNumOf(name) {
  const m = /^(\d{3}(?:-\d+)?)-(?!\d)/.exec(String(name || ""));
  return m ? m[1] : null;
}
/** A brief file belongs to brief `num` only when the number is followed by "-" and a non-digit: briefs/012-x.md is 012's,
    briefs/012-2-x.md is not. */
function briefFileOf(file, num) {
  const b = path.basename(String(file || ""));
  return b.endsWith(".md") && briefNumOf(b) === num;
}
/** The briefs on brief/NNN-* branches, in the order `for-each-ref` lists them. A follow-up branch (012-2-…) is its own
    brief. Two branches for one brief: the first counts. ls(ref, dir) and show(ref, file) read the branch. */
function briefsFromRefs(refs, prefix, ls, show) {
  const out = [];
  for (const ref of refs) {
    const slug = ref.slice(prefix.length);
    const num = briefNumOf(slug);
    if (!num || out.find((b) => b.num === num)) continue;
    const file = ls(ref, "briefs").find((f) => briefFileOf(f, num));
    const parsed = parseBrief(file ? show(ref, file) : "");
    out.push({ num, slug, waitsOn: file ? parsed.waitsOn : null, size: parsed.size });
  }
  return out;
}
/** The brief a pull request added, from its added files (briefs/NNN-….md or briefs/NNN-2-….md). */
function addedBrief(files) {
  for (const f of files || []) {
    const m = /^briefs\/([^/]+\.md)$/.exec(f);
    const num = m && briefNumOf(m[1]);
    if (num) return num;
  }
  return null;
}
/** A text's first sentence, cut with an ellipsis at about n characters (Brief 044: Needs you and Open flags). */
function firstSentence(s, n) {
  const t = plain(s);
  const m = /^(.+?[.!?])(?=\s+[A-Z“"(0-9]|$)/.exec(t);
  return cut(m ? m[1] : t, n || LIMITS.needChars);
}
/** The link to a flag's row on GitHub: its file on its branch, scrolled to the name (a text fragment). */
function flagHref(f) {
  const ref = String(f.ref || "main").split("/").map(encodeURIComponent).join("/");
  const name = encodeURIComponent(String(f.name || "").replace(/ \(PR #\d+\)$/, "")).replace(/-/g, "%2D");
  return `https://github.com/${REPO}/blob/${ref}/${f.file || "FLAGS.md"}#:~:text=${name}`;
}
/** "brain11" → "Brain 11"; anything else as written (Brief 044: the status line). */
function brainLabel(b) { const m = /^brain\s*(\d+)$/i.exec(String(b || "").trim()); return m ? `Brain ${m[1]}` : (b || null); }
/** "a", "a and b", "a, b and c". */
function andList(xs) { return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`; }

// ---------- parsing files ----------

/** Rows of a flags table (FLAGS.md or flags/NNN.md): name, date, status, issue. */
function parseFlags(md) {
  const rows = [];
  for (const line of String(md || "").split("\n")) {
    if (!/^\|\s*F[\w-]*\d/.test(line)) continue;
    const c = line.split("|").slice(1, -1).map((x) => x.trim());
    if (c.length < 5) continue;
    rows.push({ name: c[0], date: c[1], issue: c[3], next: c[5] || "", status: (c[4].replace(/[`*]/g, "").split(/\s+/)[0] || "").toUpperCase(), raw: line.trim() });
  }
  return rows;
}
/** A brief's header: the `Waits on` row (null when the row is missing) and the size of its version bump. */
function parseBrief(md) {
  const text = String(md || "");
  const row = (label) => {
    const m = new RegExp(`^\\|\\s*${label}\\s*\\|(.*)\\|\\s*$`, "im").exec(text);
    return m ? m[1].trim() : null;
  };
  const w = row("Waits on");
  let waitsOn = null;
  if (w !== null) waitsOn = /^\**\s*none\b/i.test(w.replace(/[<>"]/g, "")) ? [] : (w.match(/\b\d{3}\b/g) || []);
  const g = row("Game version");
  let size = null;
  if (g !== null) {
    if (/^\**\s*none\b/i.test(g)) size = "none";
    else { const m = /\b(X|YY|ZZ)\b/.exec(g); size = m ? m[1] : null; }
  }
  const title = (/^#\s+(.+)$/m.exec(text) || [])[1] || "";
  return { waitsOn, size, title };
}
/** A tiny CSV reader (quotes, doubled quotes, commas and newlines inside quotes). */
function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  const s = String(text || "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(f); f = ""; }
    else if (ch === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (ch !== "\r") f += ch;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  if (!rows.length) return [];
  const head = rows[0];
  return rows.slice(1).filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] || ""])));
}
/** A chat log file: `key: value` lines. */
function parseChat(md) {
  const o = {};
  for (const line of String(md || "").split("\n")) {
    const m = /^\s*([a-z][a-z ]*?)\s*:\s*(.*)$/i.exec(line);
    if (m && !(m[1].toLowerCase() in o)) o[m[1].toLowerCase()] = m[2].trim();
  }
  return { name: o.name || "", subject: o.subject || "", opened: o.opened || "", status: (o.status || "").toLowerCase(), closed: o.closed || "", finalName: o["final name"] || "", outcome: o.outcome || "" };
}
/** "2026-11-20 15:40 ET" or "20 Nov 2026, 3:40 pm ET" → "20 Nov"; anything else is shown as written. */
function shortChatDate(s) {
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  if (iso) return `${Number(iso[3])} ${MONTHS[Number(iso[2]) - 1]}`;
  const dm = /(\d{1,2})\s+([A-Za-z]{3})/.exec(String(s || ""));
  return dm ? `${Number(dm[1])} ${dm[2]}` : String(s || "");
}

// ---------- Brief 023: needs sync, build state, results shares ----------

/** Paths that never make a build "behind main": lab results merge to main all day. (Kept for old callers; since
    Brief 031 being behind main is no reason to sync: versions no longer conflict.) */
const SYNC_IGNORE = /^(results|studies)\//;
/** "conflict" when GitHub says the pull request can't merge cleanly (a real conflict, or a branch behind main that
    GitHub can't merge), else null. Brief 031: being behind main no longer means "Needs sync": no pull request carries a
    version number, so builds merge in any order. mergeable: true | false | null (unknown); behindFiles is ignored. */
function syncState(mergeable, behindFiles) {   // eslint-disable-line no-unused-vars
  if (mergeable === false) return "conflict";
  return null;
}
/** One state per building row, in the brief's order: Broken, Needs sync, On hold, Ready to merge, Review, Running. */
function buildState(p) {
  if (p.checks === "fail" || p.release === "fail") return "broken";   // Brief 031-2: its latest release checks failed
  if (p.sync) return "sync";
  if (p.review === "hold") return "hold";
  if (p.review === "merge") return "merge";
  if (!p.draft && p.checks === "pass") return "review";
  return "running";
}
/** Share of games that ended on the turn limit, per format, from a run's own tables/outcomes.csv: the first mirror
    matchup of that format (same brain both sides), else the format's only matchup. A format with several matchups and
    no mirror has no number. Also the fallback line (matchups and games). */
function resultShares(outcomesCsv) {
  const rows = parseCsv(outcomesCsv || "").filter((r) => r.matchup);
  const out = { share5: null, share7: null, line: null };
  if (!rows.length) return out;
  const pick = (n) => {
    const of = rows.filter((r) => new RegExp(`${n}$`).test(r.format || ""));
    const r = of.find((x) => x.a && x.a === x.b) || (of.length === 1 ? of[0] : null);
    if (!r) return null;
    const g = Number(r.games), t = Number(r.turn_limit);
    return g > 0 && Number.isFinite(t) && r.turn_limit !== "" ? t / g : null;
  };
  out.share5 = pick(5); out.share7 = pick(7);
  const games = rows.reduce((a, r) => a + (Number(r.games) || 0), 0);
  out.line = `${rows.length} ${rows.length === 1 ? "matchup" : "matchups"}, ${games.toLocaleString("en-US")} games`;
  return out;
}
const pct1 = (x) => `${(Math.round(x * 1000) / 10).toFixed(1)}%`;
/** The short BOARD.md form of a result: "release v3.11.00 · 5v5 36.7% · 7v7 41.4% on the turn limit · 20 Nov". */
function resultLine(r, chars) {
  const head = [r.kind, r.version].filter(Boolean).join(" ");
  const sh = [r.share5 != null ? `5v5 ${pct1(r.share5)}` : null, r.share7 != null ? `7v7 ${pct1(r.share7)}` : null].filter(Boolean);
  const mid = sh.length ? `${sh.join(" · ")} on the turn limit` : (r.line || cut(r.answer, chars || 60));
  return `${head} · ${mid} · ${isoDay(r.date)}`;
}

// ---------- Brief 044 (F038-2): main broken ----------

/** main's newest release run (by its version, then its id) and its release checks, from its run folder's
    tables/checks.csv. null when there is no release run or the run has no checks file (runs before Brief 038). */
function latestReleaseChecks(indexRows, show) {
  const rel = (indexRows || []).filter((r) => r.kind === "release" && r.path && TR.versionOfId(r.id))
    .sort((a, b) => TR.verCmp(TR.versionOfId(a.id), TR.versionOfId(b.id)) || String(a.id).localeCompare(String(b.id)));
  const r = rel[rel.length - 1];
  if (!r) return null;
  const text = show(`results/${r.path}/tables/checks.csv`);
  if (text == null) return null;
  const v = RF.checksVerdict(text);
  return { version: TR.versionOfId(r.id), path: r.path, passed: v.passed, failed: v.failed, href: `https://github.com/${REPO}/tree/main/results/${r.path}` };
}
// ---------- Brief 048 (F044-4): a release run on main that failed before filing ----------

/** The lab run conclusions that mean a run finished (a skipped run never started: the gate's "not for main").
    Brief 061: a cancelled run is not one of them. A run GitHub dropped from the queue (a newer start in the lab-main
    group replaces a waiting one, as on 15 Dec: run 49525931083, cancelled with no job ever started) or one stopped
    before it finished didn't run: it never makes main read Broken, and the next lab run on main plays the version. */
const LAB_DONE = ["success", "failure", "timed_out", "startup_failure"];
/** A release run on main that failed or was cancelled before filing its results, read from the lab workflow's own runs
    (GitHub's API), not from results/: such a run leaves no folder. Every lab run on main plays the oldest version that
    has neither a release run nor a same-games line in results/ (release_files.js backlog), so when main's newest finished
    lab run failed and such a version existed when it started, that version's release run failed before filing.
    labRuns: actions/workflows/lab.yml/runs (newest first or any order); history: stamp-version.js count history;
    indexRows: results/index.csv rows; contains(versionSha, runSha): the version's commit is in the run's commit.
    { version, prefiled: true, cancelled, passed: false, failed: [], href, run } or null. A later lab run that passes
    (or the version's folder reaching results/) clears it. */
function releaseRunFailed(labRuns, history, indexRows, contains) {
  const done = (labRuns || []).filter((r) => r && r.status === "completed" && r.event !== "pull_request" && LAB_DONE.includes(r.conclusion))
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  const run = done[0];
  if (!run || run.conclusion === "success") return null;
  const filedV = new Set((indexRows || []).filter((r) => (r.kind === "release" && r.path) || r.kind === "same").map((r) => r.version || TR.versionOfId(r.id)).filter(Boolean));
  const seen = new Set();
  for (const h of history || []) {
    if (!h.brief || h.bump === "none" || seen.has(h.game)) continue;
    seen.add(h.game);
    if (filedV.has(h.game)) continue;
    if (contains && !contains(h.sha, run.head_sha)) return null;   // merged after the run started: not what it played
    return { version: h.game, prefiled: true, cancelled: run.conclusion === "cancelled", passed: false, failed: [], href: run.html_url || null, run: run.html_url || null };
  }
  return null;
}
/** The release cause of a broken main: main's newest filed release run (latestReleaseChecks) and a release run that
    failed before filing (releaseRunFailed). A filed pass for the same or a newer version clears the failed run; of two
    failures, the newer version's is shown. null when neither is broken. */
function releaseBroken(filed, failedRun) {
  const bad = filed && !filed.passed ? filed : null;
  if (!failedRun) return bad;
  if (filed && TR.verCmp(filed.version, failedRun.version) >= 0) return bad;
  return failedRun;
}
// ---------- Brief 044-3 (F048-2): a results delivery that never merges ----------

/** Hours a lab delivery pull request (lab/**) may stay open before Needs you shows "Results waiting to merge"
    (Brief 061: its own row, never "Main is broken": main itself is fine). */
const STUCK_HOURS = 6;
/** Release versions a delivery carries, from the files it changes: results/<version>/<date>_release_… folders. */
function deliveryVersions(files) {
  const vs = new Set();
  for (const f of files || []) { const m = /^results\/(v\d+\.\d+\.\d+)\/[^/]*_release_[^/]*\//.exec(f); if (m) vs.add(m[1]); }
  return [...vs].sort(TR.verCmp);
}
/** The lab's results delivery pull requests that are still open more than STUCK_HOURS after they opened: the oldest one,
    or null. deliveries: [{ number, state ("open"|"closed"|"merged"), headRef, createdAt, versions: [...], checks:
    "pass"|"fail"|"running"|"none"|"unknown" }]. A merged or closed one never counts; a pull request from any other
    branch never counts. { number, versions, hours, checks, href }. */
function stuckDelivery(deliveries, now) {
  const t = new Date(now).getTime();
  const stuck = (deliveries || []).filter((d) => d && d.state === "open" && /^lab\//.test(String(d.headRef || "")) && d.createdAt &&
    (t - new Date(d.createdAt).getTime()) > STUCK_HOURS * 3600e3)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const d = stuck[0];
  if (!d) return null;
  return { number: d.number, versions: d.versions || [], hours: Math.floor((t - new Date(d.createdAt).getTime()) / 3600e3), checks: d.checks || null,
    href: `https://github.com/${REPO}/pull/${d.number}`, more: stuck.length - 1 };
}
const STUCK_CHECKS = { fail: ": their checks failed", running: ": their checks are still running", pass: ": their checks passed, but it hasn't merged", none: ": no checks ran on it" };
/** The sentence for a stuck delivery, e.g. "v4.02.00's results are waiting to merge in #148 (open 23 h): their checks failed." */
function stuckText(st) {
  const what = st.versions.length ? `${andList(st.versions)}'s results are` : "The lab's results are";
  return `${what} waiting to merge in #${st.number} (open ${st.hours} h)${STUCK_CHECKS[st.checks] || ""}.${st.more ? ` ${st.more} more ${st.more === 1 ? "delivery is" : "deliveries are"} waiting too.` : ""}`;
}
/** One "main is broken" state from its two causes: the checks workflow failed on main's head (checks: { since, run }),
    and/or main's newest release run failed its release checks (release: latestReleaseChecks(...), not passed).
    { since, kind: "checks"|"release"|"both", reason, href, linkText } or null.
    Brief 061: a stuck results delivery is no longer a cause (a third argument is ignored); it has its own Needs you row,
    "Results waiting to merge" (stuckRow). */
function brokenState(checks, release) {
  if (!checks && !release) return null;
  const parts = [];
  if (checks) parts.push(`The checks fail on main since ${checks.since}.`);
  if (release && release.prefiled) parts.push(`${release.version}'s release run ${release.cancelled ? "was cancelled" : "failed"} before filing its results.`);   // Brief 048 (F044-4)
  else if (release) parts.push(`${release.version}'s release run failed its release checks${release.failed && release.failed.length ? `: ${release.failed.slice(0, 3).join(", ")}${release.failed.length > 3 ? ` and ${release.failed.length - 3} more` : ""}` : ""}.`);
  return { since: checks ? checks.since : release.version, kind: checks && release ? "both" : checks ? "checks" : "release", reason: parts.join(" "),
    href: checks ? checks.run || null : release.href || null, linkText: checks ? "See the failing checks" : release.prefiled ? "Open the failed run" : "Open the release run",
    releaseNote: release ? (release.prefiled ? `release run ${release.cancelled ? "cancelled" : "failed"}` : "release checks failed") : null };
}
/** Brief 061: the Needs you row for a results delivery open past STUCK_HOURS (stuckDelivery), or null. */
function stuckRow(st) {
  if (!st) return null;
  return { kind: "stuck", pill: "Heads up", title: "Results waiting to merge", body: stuckText(st), action: { text: "Open the pull request", href: st.href }, pr: st.number };
}

// ---------- Brief 044: Needs you ----------

const NEED_REVIEW = "Your move: play it, then type “review” in a design chat.";
const NEED_MERGE = "Your move: do the hands-on check, then merge.";
/** The rows of Needs you, in the brief's order: main broken; results waiting to merge (Brief 061); builds waiting for
    review; builds labelled review: merge;
    flags with status ASK or DECIDE, newest first; stale chats as one row. (The Open questions row is always added
    after these by the page and BOARD.md, and is never counted.) */
function needsYouRows(ctx) {
  const rows = [];
  const b = ctx.broken;
  if (b) rows.push({ kind: "broken", pill: "Broken", title: "Main is broken", body: b.reason, action: b.href ? { text: b.linkText, href: b.href } : null });
  const st = stuckRow(ctx.stuck);
  if (st) rows.push(st);
  for (const p of ctx.building.filter((x) => x.state === "review")) {
    rows.push({ kind: "review", pill: "Review", title: `Review ${p.brief} ${p.name}`, body: NEED_REVIEW, action: { text: "Play this build", href: p.play }, pr: p.pr });
  }
  for (const p of ctx.building.filter((x) => x.state === "merge")) {
    rows.push({ kind: "merge", pill: "Ready to merge", title: `Hands-on check, then merge ${p.brief} ${p.name}`, body: NEED_MERGE,
      action: { text: "Open the pull request", href: `https://github.com/${REPO}/pull/${p.pr}` }, pr: p.pr });
  }
  for (const f of ctx.asks) {
    rows.push({ kind: "ask", pill: "Needs an answer", title: `${f.name} · ${shortChatDate(f.date)}`, body: firstSentence(f.issue, LIMITS.needChars), action: { text: "Read the flag", href: flagHref(f) }, flag: f.name });
  }
  const stale = ctx.staleChats;
  if (stale.length) {
    rows.push({ kind: "stale", pill: "Stale?", title: `${stale.length} ${stale.length === 1 ? "chat looks" : "chats look"} stale`,
      body: `${andList(stale.map((c) => `${String(c.name).replace(/\s+-\s*$/, "")}${c.opened ? ` (opened ${c.opened})` : ""}`))}. Your move: say “end” in ${stale.length === 1 ? "it" : "each"}, or carry on there.`,
      action: { text: "See chats", href: "#chats" } });
  }
  return rows;
}
const NEED_LAST = { kind: "questions", pill: "Open questions", title: "Questions waiting in the Dev Handover", body: "This page can’t read the Dev Handover, so it can’t count them.",
  action: { text: "Roadmap, Open questions", href: OPEN_QUESTIONS } };

// ---------- Brief 044: Results ----------

/** A result's title on the Status tab: a screen is "NNN test screen", a same-games run "Same games as vX", a study its
    question cut short. */
function runTitle(r) {
  if (r.kind === "screen") return r.brief ? `${r.brief} test screen` : "Test screen";
  if (r.kind === "same") { const m = /same games as (v\d+\.\d{2}\.\d{2})/.exec(r.answer || ""); return m ? `Same games as ${m[1]}` : "Same games"; }
  if (r.kind === "study") return cut(r.question || r.tags || "Study", 70);
  return [r.kind ? r.kind[0].toUpperCase() + r.kind.slice(1) : "Run", r.version].filter(Boolean).join(" ");
}
/** A result's one line: the first sentence of its answer (at most 160 characters); a same-games run in plain words. */
function runLine(r) {
  if (r.kind === "same") {
    const m = /same games as (v\d+\.\d{2}\.\d{2})/.exec(r.answer || "");
    if (m && r.version) return `${r.version} changed no game, so the lab reused ${m[1]}’s release games.`;
  }
  return firstSentence(r.answer, LIMITS.needChars);
}
/** The latest release run and its 3 × 4 indicator table, from the trends (the newest version with its own release run). */
function releaseView(trends, now) {
  if (!trends || !trends.latest) return null;
  const p = trends.versions.find((q) => q.version === trends.latest);
  if (!p || !p.ind) return null;
  const day = (/^(\d{4}-\d{2}-\d{2})/.exec(String(p.id || "")) || [])[1] || p.date || null;
  const games = trends.formats.map((f) => (p.formats[f] ? p.formats[f].games : null)).filter((g) => g != null);
  const same = games.length && games.every((g) => g === games[0]);
  const cell = (f, k) => {
    const o = p.ind[f] && p.ind[f][k];
    if (!o) return { f, text: "–", state: null, full: null };
    const text = k === "speed" ? TR.secText(o.value) : o.value == null ? "–" : pct1(o.value);
    return { f, text, state: o.verdict ? o.verdict.state : null, full: o.verdict ? o.verdict.full : null };
  };
  return {
    version: p.version, id: p.id, url: p.url, date: day, dateText: isoDay(day), recent: !!(day && day >= new Date(new Date(now) - 864e5).toISOString().slice(0, 10)),
    gamesText: same ? `${games[0].toLocaleString("en-US")} games per format` : games.length ? `${games.reduce((a, g) => a + g, 0).toLocaleString("en-US")} games` : null,
    formats: trends.formats.slice(),
    rows: TR.INDICATORS.map((k) => ({ key: k, name: (trends.targets || TR.TARGETS)[k].name, cells: trends.formats.map((f) => cell(f, k)) }))
  };
}
/**
 * Brief 047-2: the Nightly checks facts from night-checks.yml's runs on main. A cancelled run is left out (a backup
 * start that stood down, or a run someone stopped). From 03:00 UTC with no run since the window opened, the state is
 * "missed" (time: when the window opened) instead of the last, older result.
 */
function nightlyFacts(runs, now) {
  const own = (runs || []).filter((r) => r.event !== "pull_request" && r.conclusion !== "cancelled");
  if (NO.missed(own, now)) return { conclusion: "missed", time: NO.nightStart(now).toISOString() };
  const r = own.find((x) => x.status === "completed") || own[0];
  if (!r) return null;
  return { conclusion: r.status !== "completed" ? "running" : r.conclusion === "success" ? "pass" : r.conclusion === "failure" ? "fail" : r.conclusion, time: r.run_started_at || r.created_at };
}
/** "Didn't start tonight (window opened 14 Dec, 7:00 pm ET)". */
function missedText(time) { return `didn't start tonight (window opened ${etTime(time).replace(/^(\d+ \w+) \d{4},/, "$1,")})`; }
/** The other runs of the last 24 hours: nightly runs and the latest release left out; older release runs on one row. */
function otherRuns(recent, latestId) {
  const out = [], early = [];
  for (const r of recent) {
    if (r.kind === "nightly" || r.id === latestId) continue;
    if (r.kind === "release") { early.push(r); continue; }
    out.push({ id: r.id, title: runTitle(r), dateText: isoDay(r.date), line: runLine(r) });
  }
  if (early.length) {
    const vs = early.map((r) => TR.versionOfId(r.id) || r.version).filter(Boolean);
    out.push({ id: "earlier-releases", title: "Earlier release runs", dateText: isoDay(early[0].date),
      line: `${andList(vs)}, ${vs.length === 1 ? "on Trends" : vs.length === 2 ? "both on Trends" : "all on Trends"}.` });
  }
  return out;
}

// ---------- the board ----------

/** Brief 036 (F027-1): the lab's key expiry line, from the repository variable LAB_TOKEN_EXPIRES (YYYY-MM-DD).
    From 30 days before the date: a warning; after it: expired; earlier, or no date: no line. */
function labKeyLine(expires, now) {
  if (!expires || !/^\d{4}-\d{2}-\d{2}$/.test(String(expires).trim())) return null;
  const day = String(expires).trim();
  const left = Math.round((Date.parse(day + "T00:00:00Z") - Date.parse(new Date(now).toISOString().slice(0, 10) + "T00:00:00Z")) / 864e5);
  if (isNaN(left) || left > 30) return null;
  if (left < 0) return { state: "expired", date: day, text: `Lab key expired on ${day}: results can't reach main` };
  return { state: "soon", date: day, text: `Lab key expires on ${day}: renew it` };
}

/**
 * facts = {
 *   now, main: { game, build, rules, brain }, nightly: { conclusion, time } | null,
 *   results: [{ id, date, version, kind, answer }]            (main and open lab pull requests; duplicates allowed),
 *   flags:   [{ name, date, status, issue, fromPr, pr, added }] (main rows, and rows a pull request added or changed;
 *            added = the name was not in the pull request's merge base),
 *   briefs:  [{ num, slug, waitsOn: [..] | null, size }]       (one per brief/NNN-* branch),
 *   prs:     [{ number, title, state: "open"|"merged", draft, mergedAt, brief, checks, release, review, game, size }],
 *            (release: "pass"|"fail"|null, the latest release run the lab posted on it; Brief 031-2)
 *   chats:   [{ file, name, subject, opened, status, closed, finalName, outcome, lastChange }]
 * }
 */
function buildBoard(facts, opts) {
  opts = opts || {};
  const L = Object.assign({ resultChars: 110, flagChars: 90, needChars: 120 }, opts.lengths);
  const now = new Date(facts.now);
  const sections = [];
  const line = (text, indent, mark) => ({ text, indent: indent || 1, mark: mark || null });

  // Briefs and their pull requests.
  const briefs = new Map();
  for (const b of facts.briefs || []) briefs.set(b.num, b);
  const prs = (facts.prs || []).filter((p) => p.brief);
  const open = prs.filter((p) => p.state === "open").sort((a, b) => a.brief.localeCompare(b.brief) || a.number - b.number);
  const merged = prs.filter((p) => p.state === "merged").sort((a, b) => String(b.mergedAt).localeCompare(String(a.mergedAt)));
  // Merged: a merged pull request, or main's releases/ (and BASE.json's list of old-way briefs: Brief 031, B1).
  const mergedSet = new Set(merged.map((p) => p.brief).concat(facts.mergedBriefs || []));
  const openSet = new Set(open.map((p) => p.brief));
  const briefName = (num, pr) => {
    const b = briefs.get(num);
    return (b && b.slug ? nameFromSlug(b.slug) : "") || (pr ? nameFromTitle(pr.title) : "");
  };

  // VERSION. Brief 031: a pull request carries no number; the board says what it would get if it merged next (the same
  // counting as tools/stamp-version.js), and what it still waits on.
  const m = facts.main || {};
  const sizeOf = (p) => p.size || (briefs.get(p.brief) || {}).size || null;
  const nextOf = (p) => { const z = sizeOf(p); try { return z && z !== "none" && m.game ? SV.bump(m.game, z) : null; } catch (e) { return null; } };
  const building = open.map((p) => {
    const z = sizeOf(p), next = nextOf(p);
    return [`${p.brief} → ${z || "?"}`, z === "none" ? "no version" : next ? `would be ${next} if merged next` : null, p.waits && p.waits.length ? `waits on ${p.waits.join(", ")}` : null].filter(Boolean).join(" · ");
  });
  // Brief 044 (F038-2): a broken main carries its reason (checks, release checks or both); an older fact has only "since".
  const mb = facts.mainBroken ? Object.assign({ kind: "checks", reason: `The checks fail on main since ${facts.mainBroken.since}.`, href: facts.mainBroken.run || null, linkText: "See the failing checks" }, facts.mainBroken) : null;
  const note = !mb ? [] : mb.kind === "checks" ? [] : [mb.kind === "both" ? (/^release run/.test(mb.releaseNote || "") ? "checks and release run" : "checks and release checks") : mb.releaseNote || "release checks failed"];
  const notes = note.length ? ` (${note.join("; ")})` : "";
  const broken = mb ? [line(`! main broken since ${mb.since}${notes}`, 1, "ask")] : [];
  // Brief 061: a results delivery open past STUCK_HOURS is its own line, not a broken main.
  if (facts.stuckDelivery) broken.push(line(`! results waiting to merge: ${stuckText(facts.stuckDelivery)}`, 1, "ask"));
  const key = labKeyLine(facts.labKeyExpires, now);
  if (key) broken.push(line(`! ${key.text}`, 1, "ask"));
  sections.push({ title: "VERSION", lines: [
    line(`On main: ${[m.game, m.build ? `Build ${m.build}` : null, m.rules ? `Rules ${m.rules}` : null, brainLabel(m.brain)].filter(Boolean).join(" · ")}`),
    ...broken,
    line(`Building: ${building.length ? building.join("; ") : "none"}`)
  ] });

  // RESULTS
  const rl = [];
  if (facts.nightly && facts.nightly.conclusion === "missed") rl.push(line(`Nightly checks: ${missedText(facts.nightly.time)}`));
  else if (facts.nightly) rl.push(line(`Nightly checks: ${facts.nightly.conclusion} (${etTime(facts.nightly.time).replace(/^(\d+ \w+) \d{4},/, "$1,")})`));
  else rl.push(line("Nightly checks: no run found"));
  // Brief 024: how deep GitHub's queue is, and how many machines the lab holds.
  const queue = facts.queue !== undefined ? CAP.queueLine(facts.queue) : null;
  if (queue) rl.push(line(queue.text));
  const since = new Date(now - 864e5).toISOString().slice(0, 10);
  const seen = new Set();
  const recent = (facts.results || []).filter((r) => {
    if (!r.id || seen.has(r.id) || String(r.date) < since) return false;
    seen.add(r.id); return true;
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
  for (const r of recent.slice(0, LIMITS.results)) rl.push(line(resultLine(r, L.resultChars)));
  if (!recent.length) rl.push(line("none"));
  if (recent.length > LIMITS.results) rl.push(line(`+${recent.length - LIMITS.results} more in results/INDEX.md`));
  sections.push({ title: "RESULTS (last 24 hours)", lines: rl });

  // TRENDS (Brief 037): per format, the last three versions' turn-limit share and first mover's share. Only when the
  // facts carry trends (the status build always does).
  if (facts.trends) sections.push({ title: "TRENDS (latest release run: stalls, fairness, bot speed)", lines: TR.boardLines(facts.trends).map((t) => line(t)) });

  // FLAGS: a row seen in several places counts once; a pull request's copy wins.
  // An old-style number a pull request added that main has since given to another flag is a clash, not a copy: both
  // are shown, the pull request's marked with its number.
  const mainNames = new Set((facts.flags || []).filter((f) => !f.fromPr).map((f) => f.name));
  const byName = new Map();
  for (const f of facts.flags || []) {
    const clash = f.fromPr && f.added && mainNames.has(f.name);
    const key = clash ? `${f.name}@${f.pr}` : f.name;
    const row = clash ? Object.assign({}, f, { name: `${f.name} (PR #${f.pr})` }) : f;
    const had = byName.get(key);
    if (!had || f.fromPr) byName.set(key, row);
  }
  const live = [...byName.values()].filter((f) => FLAG_OPEN.includes(f.status))
    .sort((a, b) => (flagDate(b.date, now) - flagDate(a.date, now)) || nameKey(b.name).localeCompare(nameKey(a.name)));
  const fl = live.slice(0, LIMITS.flags).map((f) => {
    const bang = FLAG_BANG.includes(f.status);
    return line(`${bang ? "! " : "  "}${f.name} · ${f.status} · ${shortChatDate(f.date)} · ${cut(f.issue, L.flagChars)}`, 1, bang ? "ask" : null);
  });
  if (!live.length) fl.push(line("none"));
  if (live.length > LIMITS.flags) fl.push(line(`+${live.length - LIMITS.flags} older in FLAGS.md`));
  sections.push({ title: "FLAGS (open, newest first)", lines: fl });

  // BUILDS
  const bl = [];
  bl.push(line("Building"));
  for (const p of open) {
    const review = p.review ? `reviewed: ${p.review}` : "not reviewed";
    bl.push(line(`${p.brief} ${briefName(p.brief, p)} · PR #${p.number} · ${p.sync ? "needs sync" : p.draft ? "Draft" : "Ready"} · ${p.checks && p.checks !== "none" ? `checks ${p.checks}` : "no checks yet"}${p.release === "fail" ? " · release checks failed" : ""} · ${review}${p.waits && p.waits.length ? ` · waits on ${p.waits.join(", ")}` : ""}`, 2));
  }
  if (!open.length) bl.push(line("none", 2));
  const ready = [], waiting = [];
  const nums = [...briefs.keys()].filter((n) => !mergedSet.has(n) && !openSet.has(n)).sort();
  for (const n of nums) {
    const b = briefs.get(n);
    const name = `${n} ${briefName(n)}`;
    if (b.waitsOn === null || b.waitsOn === undefined) { waiting.push(line(`${name} ← not stated`, 2)); continue; }
    const missing = b.waitsOn.filter((w) => !mergedSet.has(w));
    if (missing.length) waiting.push(line(`${name} ← ${missing.join(", ")}`, 2)); else ready.push(line(name, 2));
  }
  bl.push(line("Ready to start")); bl.push(...(ready.length ? ready : [line("none", 2)]));
  bl.push(line("Waiting")); bl.push(...(waiting.length ? waiting : [line("none", 2)]));
  bl.push(line(`Merged (last ${LIMITS.merged})`));
  const lastMerged = [];
  for (const p of merged) { if (!lastMerged.find((x) => x.brief === p.brief)) lastMerged.push(p); if (lastMerged.length >= LIMITS.merged) break; }
  // Merged builds show the number they got: counted (Brief 031), or the one in an old-way title.
  const mergedVersion = (p) => p.version || (/\bv\d+\.\d+\.\d+\b/.exec(p.title) || /\bBuild \d+\b/.exec(p.title) || [])[0] || null;
  for (const p of lastMerged) {
    const v = mergedVersion(p);
    bl.push(line([`${p.brief} ${briefName(p.brief, p)}`, v, p.mergedAt ? etDay(p.mergedAt) : null].filter(Boolean).join(" · "), 2));
  }
  if (!lastMerged.length) bl.push(line("none", 2));
  sections.push({ title: "BUILDS", lines: bl });

  // CHATS
  const cl = [];
  const chats = facts.chats || [];
  const openChats = chats.filter((c) => c.status === "open").sort((a, b) => String(a.file).localeCompare(String(b.file)));
  const closedChats = chats.filter((c) => c.status === "closed").sort((a, b) => String(b.lastChange).localeCompare(String(a.lastChange)) || String(b.file).localeCompare(String(a.file)));
  cl.push(line("Open"));
  for (const c of openChats) {
    const stale = c.lastChange && now - new Date(c.lastChange) >= LIMITS.staleDays * 864e5;
    cl.push(line([c.name || c.file, c.subject, c.opened ? `opened ${shortChatDate(c.opened)}` : null].filter(Boolean).join(" · ") + (stale ? " stale?" : ""), 2));
  }
  if (!openChats.length) cl.push(line("none", 2));
  cl.push(line(`Closed (last ${LIMITS.closedChats})`));
  for (const c of closedChats.slice(0, LIMITS.closedChats)) {
    cl.push(line([c.finalName || c.name || c.file, c.closed ? `closed ${shortChatDate(c.closed)}` : "closed", c.outcome ? cut(c.outcome, 80) : null].filter(Boolean).join(" · "), 2));
  }
  if (!closedChats.length) cl.push(line("none", 2));
  sections.push({ title: "CHATS", lines: cl });

  // The page's structured facts (Brief 023). Everything the page draws comes from here, never kept separately.
  const view = {
    schema: 2,
    updatedText: etTime(now),
    main: { game: m.game || null, build: m.build || null, rules: m.rules || null, brain: m.brain || null, brainName: brainLabel(m.brain), broken: mb ? mb.since : null,
      brokenKind: mb ? mb.kind : null, brokenReason: mb ? mb.reason : null, brokenLink: mb ? mb.href : null },
    labKey: key ? { state: key.state, date: key.date, text: key.text } : null,   // Brief 036
    queue: queue ? { text: queue.text, mark: queue.mark, jobsWaiting: facts.queue ? facts.queue.jobsWaiting : null, oldestWaitMin: facts.queue ? facts.queue.oldestWaitMin : null, labUsing: facts.queue ? facts.queue.labUsing : null } : null,
    nightly: facts.nightly ? { state: facts.nightly.conclusion, time: facts.nightly.time, timeText: facts.nightly.conclusion === "missed" ? missedText(facts.nightly.time).replace(/^d/, "D") : etTime(facts.nightly.time).replace(/^(\d+ \w+) \d{4},/, "$1,") } : null,
    builds: {
      building: open.map((p) => {
        return { brief: p.brief, name: briefName(p.brief, p), pr: p.number, draft: !!p.draft, checks: p.checks || "none", review: p.review || null,
          sync: p.sync || null, release: p.release || null, state: buildState(p), version: null, next: nextOf(p), waitsOn: p.waits && p.waits.length ? p.waits : null, size: sizeOf(p),
          play: `${PLAY}pr/${p.number}/`, inNeeds: ["review", "merge"].includes(buildState(p)) };
      }),
      waiting: nums.map((n) => {
        const b = briefs.get(n);
        const w = b.waitsOn === null || b.waitsOn === undefined ? null : b.waitsOn.filter((x) => !mergedSet.has(x));
        return { brief: n, name: briefName(n), waitsOn: w && w.length ? w : null, ready: !!(w && !w.length), stated: !!w };
      }).sort((a, b) => Number(a.ready) - Number(b.ready) || a.brief.localeCompare(b.brief)),
      merged: lastMerged.map((p) => ({ brief: p.brief, name: briefName(p.brief, p), pr: p.number,
        version: mergedVersion(p), date: p.mergedAt ? etDay(p.mergedAt) : null })),
      mergedLimit: LIMITS.merged
    },
    results: recent.slice(0, LIMITS.results).map((r) => ({ id: r.id, kind: r.kind || null, version: r.version || null, date: r.date, dateText: isoDay(r.date),
      share5: r.share5 != null ? r.share5 : null, share7: r.share7 != null ? r.share7 : null, line: r.line || cut(r.answer, 60) })),
    resultsMore: Math.max(0, recent.length - LIMITS.results),
    // The issue's first ~300 characters (the two-line preview), plus the whole issue and its "Resolved in / next step"
    // text for the rows shown, so a tap on the row can open them.
    flags: live.slice(0, LIMITS.pageFlags).map((f) => ({ name: f.name, status: f.status, date: f.date, issue: cut(f.issue, LIMITS.issueChars),
      issueFull: plain(f.issue), next: plain(f.next) })),
    chats: {
      open: openChats.map((c) => ({ name: c.name || c.file, subject: c.subject || null, opened: c.opened ? shortChatDate(c.opened) : null,
        stale: !!(c.lastChange && now - new Date(c.lastChange) >= LIMITS.staleDays * 864e5) })),
      closed: closedChats.slice(0, LIMITS.closedChats).map((c) => ({ name: c.finalName || c.name || c.file, closed: c.closed ? shortChatDate(c.closed) : null, outcome: c.outcome ? cut(c.outcome, 120) : null })),
      closedLimit: LIMITS.closedChats
    }
  };
  if (facts.trends) view.trends = facts.trends;   // Brief 037: the Trends tab draws from here
  // Brief 044: Needs you, the latest release run's indicators, the other runs, and the open flags that need nothing.
  const asksAll = live.filter((f) => FLAG_BANG.includes(f.status));
  const staleChats = openChats.filter((c) => c.lastChange && now - new Date(c.lastChange) >= LIMITS.staleDays * 864e5)
    .map((c) => ({ name: c.name || c.file, opened: c.opened ? shortChatDate(c.opened) : null, openedAt: c.opened || "" }))
    .sort((a, b) => String(a.openedAt).localeCompare(String(b.openedAt)));
  const needRows = needsYouRows({ broken: mb, stuck: facts.stuckDelivery || null, building: view.builds.building, asks: asksAll, staleChats });
  view.needsYou = { count: needRows.length, rows: needRows, last: NEED_LAST };
  view.release = releaseView(facts.trends, now);
  view.otherRuns = otherRuns(recent, view.release ? view.release.id : null);
  const quiet = live.filter((f) => !FLAG_BANG.includes(f.status));
  view.openFlags = quiet.slice(0, LIMITS.pageFlags).map((f) => ({ name: f.name, status: f.status, date: shortChatDate(f.date), issue: firstSentence(f.issue, LIMITS.needChars), href: flagHref(f) }));
  view.openFlagsCount = quiet.length;
  view.openFlagsMore = Math.max(0, quiet.length - LIMITS.pageFlags);
  // A brief whose Waits on row is missing shows "Waits on not stated" (waitsOn null, ready false).
  const asks = live.filter((f) => FLAG_BANG.includes(f.status));
  const shownFlags = live.slice(0, LIMITS.pageFlags);
  view.tiles = {
    building: open.length,
    flagsAsk: asks.length,
    flagsNewest: asks.length ? asks[0].name : null,
    flagsMoreAsk: asks.length - shownFlags.filter((f) => FLAG_BANG.includes(f.status)).length,
    flagsMoreOpen: (live.length - asks.length) - shownFlags.filter((f) => !FLAG_BANG.includes(f.status)).length
  };

  // Brief 044: NEEDS YOU first, the same rows in the same order as the page.
  const needLines = (links, chars, keep) => {
    const rows = needRows.slice(0, keep == null ? needRows.length : keep);
    const out = rows.map((r, i) => line(`${i + 1}. ${r.title} · ${cut(r.body, chars)}${links && r.action && /^https?:/.test(r.action.href) ? ` · ${r.action.href}` : ""}`, 1, "ask"));
    if (rows.length < needRows.length) out.push(line(`+${needRows.length - rows.length} more on the status page`, 1, "ask"));
    if (!needRows.length) out.push(line("Nothing needs you."));
    out.push(line("Also: questions waiting in the Dev Handover (Roadmap, Open questions)"));
    return out;
  };
  sections.unshift({ title: `NEEDS YOU · ${needRows.length}`, lines: needLines(true, L.needChars) });

  const header = `STATUS · updated ${etTime(now)}`;
  const render = (secs) => secs.map((s) => [s.title, ...s.lines.map((l) => "  ".repeat(l.indent) + l.text)].join("\n")).join("\n\n");
  let body = render(sections);
  let text = `${header}\n\n${body}\n`;
  // Keep BOARD.md small: shorten the cut lines if the board grows past the limit.
  if (Buffer.byteLength(text) > LIMITS.maxBytes && L.resultChars > 50) {
    return buildBoard(facts, { lengths: { resultChars: L.resultChars - 20, flagChars: L.flagChars - 15, needChars: Math.max(60, L.needChars - 20) } });
  }
  // Still too big: cut from the bottom, a line at a time, never from NEEDS YOU.
  if (Buffer.byteLength(text) > LIMITS.maxBytes) {
    const secs = sections.map((x) => ({ title: x.title, lines: x.lines.slice() }));
    const tail = "(cut to fit: the rest is on the status page)";
    const size = () => Buffer.byteLength(`${header}\n\n${render(secs)}\n${tail}\n`);
    while (size() > LIMITS.maxBytes && secs.length > 1) {
      const last = secs[secs.length - 1];
      if (last.lines.length) last.lines.pop(); else secs.pop();
    }
    // NEEDS YOU alone still too big (a very crowded board): its rows lose their links, then shorten, then the last rows
    // fold into "+N more". Every row it keeps stays in order; the count in its title stays the full count.
    if (size() > LIMITS.maxBytes) secs[0].lines = needLines(false, L.needChars);
    if (size() > LIMITS.maxBytes) secs[0].lines = needLines(false, 60);
    for (let keep = needRows.length - 1; size() > LIMITS.maxBytes && keep >= 0; keep--) secs[0].lines = needLines(false, 60, keep);
    body = render(secs);
    text = `${header}\n\n${body}\n${tail}\n`;
  }
  return { text, header, body, sections, updated: now.toISOString(), view };
}

/** The page data: board.json without the plain-text copies and the cache. */
function pageData(json) {
  const d = Object.assign({}, json);
  delete d.board; delete d.sections; delete d.cache;
  return d;
}
/** The status page (Brief 023): one self-contained file. Drawn once here from the board, and redrawn in the browser
    by the same code (page.js, inlined) when a newer board arrives. */
function renderHtml(board, json) {
  const data = pageData(json || boardJson(board, {}));
  const src = fs.readFileSync(path.join(__dirname, "page.js"), "utf8");
  // JSON inside a script element: "<" is escaped so no text can close the element early.
  const dataJson = JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flagfall status</title>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
${PAGE.CSS}
</style>
</head>
<body>
<div id="app">${PAGE.renderApp(data, {})}</div>
<script id="board-data" type="application/json">${dataJson}</script>
<script>
${src.replace(/<\/script/gi, "<\\/script")}
</script>
</body>
</html>
`;
}

/** board.json: the facts the page shows, plus a cache of which brief each closed pull request built. */
function boardJson(board, cache) {
  return Object.assign({ updated: board.updated, board: board.text, sections: board.sections, cache: cache || {} }, board.view || {});
}

/** True when the new board says something different from the old one (the "updated" line aside). */
function changed(oldJson, newJson) {
  if (!oldJson) return true;
  const strip = (j) => { const o = Object.assign({}, j); delete o.updated; delete o.updatedText; delete o.board; return JSON.stringify(o); };
  return strip(oldJson) !== strip(newJson);
}

// ---------- gathering (network) ----------

function gather(opts) {
  const repoDir = opts.repoDir || process.cwd();
  const repo = opts.repo || process.env.GITHUB_REPOSITORY || "productofdefiance/Flagfall";
  const sh = (cmd, args, o) => execFileSync(cmd, args, Object.assign({ cwd: repoDir, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] }, o));
  const git = (...args) => sh("git", args);
  const show = (ref, file) => { try { return git("show", `${ref}:${file}`); } catch (e) { return null; } };
  const ls = (ref, dir) => { try { return git("ls-tree", "--name-only", ref, `${dir}/`).split("\n").filter(Boolean); } catch (e) { return []; } };
  const api = (p, paginate) => JSON.parse(sh("gh", ["api", ...(paginate ? ["--paginate", "--slurp"] : []), `repos/${repo}/${p}`]));
  const NS = "refs/statusboard";
  /** The required `checks` job on a commit: pass, fail, running or none. */
  const checksOf = (sha) => {
    const runs = api(`commits/${sha}/check-runs?per_page=100`).check_runs || [];
    const c = runs.filter((r) => r.name === "checks").sort((a, b) => String(b.started_at).localeCompare(String(a.started_at)))[0];
    return !c ? (runs.some((r) => r.status !== "completed") ? "running" : "none") : c.status !== "completed" ? "running" : c.conclusion === "success" ? "pass" : "fail";
  };

  // Pull requests (open ones, and every closed one for Merged).
  const allPrs = api("pulls?state=all&per_page=100", true).flat();
  const openPrs = allPrs.filter((p) => p.state === "open");

  // Main and the briefs in one fetch, then each pull request's head on its own (Brief 036-2): a pull request whose
  // refs/pull/N/head is missing on GitHub is left off the board with a one-line warning, not the whole board.
  const fetched = new Set(WO.fetchHeads((specs) => git("fetch", "-q", "--no-tags", "origin", ...specs), openPrs.map((p) => p.number), NS,
    [`+refs/heads/main:${NS}/main`, `+refs/heads/brief/*:${NS}/brief/*`], (l) => process.stderr.write(l + "\n")));
  for (let i = openPrs.length - 1; i >= 0; i--) if (!fetched.has(openPrs[i].number)) openPrs.splice(i, 1);
  let hasStatus = true;
  try { git("fetch", "-q", "--no-tags", "origin", `+refs/heads/status:${NS}/status`); } catch (e) { hasStatus = false; }
  const MAIN = `${NS}/main`;

  // main: game version, build, newest rule set, default brain. Brief 031: counted from merge order (tools/stamp-version.js,
  // the one counting script); a main from before Brief 031 still has its number in board/version.js.
  const vjs = show(MAIN, "board/version.js") || "";
  const main = { game: (/game:\s*"([^"]+)"/.exec(vjs) || [])[1], build: Number((/build:\s*(\d+)/.exec(vjs) || [])[1]) || null, rules: null, brain: null };
  let counted = null;
  try { counted = SV.countAt(repoDir, MAIN, MAIN); main.game = counted.game; main.build = counted.build; } catch (e) { counted = null; }
  try {
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "sb-"));
    fs.writeFileSync(path.join(tmp, "data.js"), show(MAIN, "board/data.js"));
    const D = require(path.join(tmp, "data.js"));
    main.rules = D.PRESETS[D.PRESETS.length - 1].id;
  } catch (e) { /* left blank, never guessed */ }
  // The default brain: the changelog's version table row for the game version on main.
  const cl = show(MAIN, "CHANGELOG.md") || "";
  const vrow = cl.split("\n").find((l) => main.game && l.startsWith(`| ${main.game} |`));
  if (vrow) main.brain = vrow.split("|").map((x) => x.trim())[3] || null;
  // After Brief 031: the newest brain a releases file names, else the last row of CHANGELOG.md's table.
  if (!vrow && counted) {
    const named = counted.history.filter((h) => h.brain).pop();
    const first = cl.split("\n").find((l) => /^\|\s*v\d/.test(l));
    main.brain = named ? named.brain : first ? first.split("|").map((x) => x.trim())[3] || null : null;
  }
  const versionOfBrief = new Map(((counted && counted.history) || []).filter((h) => h.brief && h.bump !== "none").map((h) => [h.brief, h.game]));
  /** Which briefs main has merged (releases/NNN.json, plus BASE.json's list of old-way briefs). */
  let mergedOnMain = new Set();
  try { mergedOnMain = WO.mergedOnMain(repoDir, MAIN); } catch (e) { mergedOnMain = new Set(); }

  // Briefs on brief/NNN-* branches.
  const briefRefs = git("for-each-ref", "--format=%(refname)", `${NS}/brief/`).split("\n").filter(Boolean);
  // Brief 044: a follow-up branch (brief/012-2-…) is brief 012-2, never a second branch for 012.
  const briefs = briefsFromRefs(briefRefs, `${NS}/brief/`, ls, show);

  // Closed pull requests: which brief each one built (title first; otherwise the brief file it added, cached).
  let old = null;
  if (hasStatus) { try { old = JSON.parse(show(`${NS}/status`, "board.json") || "null"); } catch (e) { old = null; } }
  const cache = Object.assign({}, (old && old.cache) || {});
  cache.prBrief = Object.assign({}, cache.prBrief || {});

  const prs = [];
  for (const p of allPrs) {
    if (p.state !== "open" && !p.merged_at) continue;
    if (/^lab\//.test(p.head.ref)) continue;
    let brief = briefFromTitle(p.title);
    const rec = { number: p.number, title: p.title, state: p.state === "open" ? "open" : "merged", draft: !!p.draft, mergedAt: p.merged_at, brief: null, headRef: p.head.ref };
    if (p.state === "open") {
      const head = `${NS}/pr/${p.number}`;
      let base = null;
      try { base = git("merge-base", MAIN, head).trim(); } catch (e) { base = null; }
      if (!brief && base) brief = addedBrief(git("diff", "--name-only", "--diff-filter=A", base, head, "--", "briefs/").split("\n").filter(Boolean));
      rec.brief = brief;
      if (brief) {
        // An old-way pull request (opened before Brief 031) may still carry a number in version.js.
        const hv = show(head, "board/version.js") || "";
        rec.game = (/game:\s*"([^"]+)"/.exec(hv) || [])[1] || null;
        const bf = ls(head, "briefs").find((f) => briefFileOf(f, brief));
        // waits-on (Brief 031): the same verdict as the required check, worked out below for every open pull request.
        rec.size = (briefs.find((b) => b.num === brief) || {}).size || (bf ? parseBrief(show(head, bf)).size : null);
        // Checks: the required `checks` job on the head commit.
        try { rec.checks = checksOf(p.head.sha); } catch (e) { rec.checks = "unknown"; }
        // Brief 031-2: the latest release run the lab posted on it (its machine-readable checks line).
        try { rec.release = RF.latestRelease(api(`issues/${p.number}/comments?per_page=100`, true).flat().filter((c) => c.user && c.user.login === RF.LAB_BOT).map((c) => c.body || "")); } catch (e) { rec.release = null; }
        const labels = (p.labels || []).map((l) => l.name);
        rec.review = labels.includes("review: hold") ? "hold" : labels.includes("review: merge") ? "merge" : null;
        // Needs sync (Brief 023): GitHub's mergeable (worked out lazily: ask once more after a short wait if unknown),
        // and the files main changed since the pull request last met it, lab results and job orders aside.
        let mergeable = null;
        for (let i = 0; i < 2 && mergeable === null; i++) {
          if (i) sh("sleep", ["5"]);
          try { const one = api(`pulls/${p.number}`); mergeable = typeof one.mergeable === "boolean" ? one.mergeable : null; } catch (e) { mergeable = null; }
        }
        let behind = [];
        try { if (base) behind = git("diff", "--name-only", base, MAIN).split("\n").filter(Boolean); } catch (e) { behind = []; }
        rec.sync = syncState(mergeable, behind);
      }
      rec.base = base;
    } else {
      if (!brief) {
        const k = String(p.number);
        if (!(k in cache.prBrief)) {
          try { cache.prBrief[k] = addedBrief(api(`pulls/${p.number}/files?per_page=100`, true).flat().filter((f) => f.status === "added").map((f) => f.filename)); }
          catch (e) { cache.prBrief[k] = null; }
        }
        brief = cache.prBrief[k];
      }
      rec.brief = brief;
      if (brief && versionOfBrief.has(brief)) rec.version = versionOfBrief.get(brief);
    }
    prs.push(rec);
  }

  // Flags: main, plus every row an open pull request added or changed (rows it only carries from an older main are
  // left out, so a pull request that is behind main can't bring back a row main has since closed).
  const flagFiles = (ref) => ["FLAGS.md", ...ls(ref, "flags").filter((f) => /\.md$/.test(f) && !/README\.md$/i.test(f))];
  const rowsAt = (ref) => flagFiles(ref).flatMap((f) => parseFlags(show(ref, f) || "").map((r) => Object.assign(r, { file: f })));
  const flags = rowsAt(MAIN).map((r) => Object.assign(r, { fromPr: false, ref: "main" }));
  const results = [];
  // Each run's two shares come from its own tables/outcomes.csv, read at the same place as its index row.
  const csvRows = (ref) => parseCsv(show(ref, "results/index.csv") || "").map((r) =>
    Object.assign(r, r.path ? resultShares(show(ref, `results/${r.path}/tables/outcomes.csv`)) : { share5: null, share7: null, line: null }));
  results.push(...csvRows(MAIN));
  for (const p of openPrs) {
    const head = `${NS}/pr/${p.number}`;
    if (/^lab\//.test(p.head.ref)) { results.push(...csvRows(head)); continue; }
    const rec = prs.find((x) => x.number === p.number);
    const base = rec && rec.base;
    const baseRows = base ? rowsAt(base) : [];
    const baseRaw = new Set(baseRows.map((r) => r.raw)), baseNames = new Set(baseRows.map((r) => r.name));
    for (const r of rowsAt(head)) if (!baseRaw.has(r.raw)) flags.push(Object.assign(r, { fromPr: true, pr: p.number, added: !baseNames.has(r.name), ref: p.head.ref }));
  }

  // GitHub's queue right now (Brief 024). null when it can't be read: the board says "Queue: unknown".
  let queue = null;
  try { queue = CAP.gatherQueue((p) => api(p), { selfRun: process.env.GITHUB_RUN_ID }); } catch (e) { queue = null; }

  // The last night-checks run on main (Brief 047-2: or that tonight's didn't start).
  let nightly = null;
  try { nightly = nightlyFacts(api("actions/workflows/night-checks.yml/runs?branch=main&per_page=50").workflow_runs || [], opts.now || new Date()); } catch (e) { nightly = null; }

  // The chat log, on the status branch.
  const chats = [];
  if (hasStatus) {
    for (const f of ls(`${NS}/status`, "chats")) {
      if (!/\.md$/.test(f) || /README\.md$/i.test(f)) continue;
      const c = parseChat(show(`${NS}/status`, f));
      let lastChange = null;
      try { lastChange = git("log", "-1", "--format=%cI", `${NS}/status`, "--", f).trim() || null; } catch (e) { lastChange = null; }
      chats.push(Object.assign({ file: path.basename(f), lastChange }, c));
    }
  }

  // waits-on (Brief 031, amendment 8): the same script and the same copy-of-the-brief rule as the required check.
  try {
    const briefRefMap = {};
    for (const b of briefs) briefRefMap[b.num] = `${NS}/brief/${b.slug}`;
    const open = openPrs.map((p) => ({ number: p.number, title: p.title, head: `${NS}/pr/${p.number}`, headRef: p.head.ref }));
    const verdicts = WO.evaluate(repoDir, MAIN, open, briefRefMap);
    for (const rec of prs) { const v = verdicts.get(rec.number); if (v && v.state === "failure") { rec.waits = v.waits && v.waits.length ? v.waits : null; rec.waitsWhy = v.description; } }
  } catch (e) { /* left blank, never guessed */ }

  // main broken (amendment 11, M6; Brief 044, F038-2): either the newest finished checks run on main failed ("since" is
  // the brief whose merge started the run of failures, else the commit), or main's newest release run failed its release
  // checks (its run folder's tables/checks.csv: the verdict that turns the lab run red).
  let checksBroken = null;
  try {
    const runs = (api("actions/workflows/checks.yml/runs?branch=main&event=push&per_page=30").workflow_runs || []).filter((r) => r.status === "completed");
    if (runs.length && runs[0].conclusion === "failure") {
      let first = runs[0];
      for (const r of runs) { if (r.conclusion !== "failure") break; first = r; }
      let since = first.head_sha.slice(0, 7);
      try {
        const added = git("diff-tree", "--no-commit-id", "--name-only", "--diff-filter=A", "-r", "-m", "--first-parent", first.head_sha, "--", "releases/").split("\n").map(SV.briefOfFile).filter(Boolean);
        if (added.length) since = added[0];
      } catch (e) { /* the commit, then */ }
      checksBroken = { since, run: runs[0].html_url };
    }
  } catch (e) { checksBroken = null; }
  let filedRelease = null, indexRows = [];
  try { indexRows = parseCsv(show(MAIN, "results/index.csv") || ""); filedRelease = latestReleaseChecks(indexRows, (f) => show(MAIN, f)); } catch (e) { filedRelease = null; }
  // Brief 048 (F044-4): a release run on main that failed or was cancelled before filing its results (no folder).
  let failedRun = null;
  try {
    const labRuns = (api("actions/workflows/lab.yml/runs?branch=main&per_page=30").workflow_runs || []);
    const contains = (a, b) => { try { git("merge-base", "--is-ancestor", a, b); return true; } catch (e) { try { git("cat-file", "-e", `${b}^{commit}`); return false; } catch (e2) { return true; } } };
    failedRun = releaseRunFailed(labRuns, (counted && counted.history) || [], indexRows, contains);
  } catch (e) { failedRun = null; }
  // Brief 044-3 (F048-2): a results delivery (lab/**) still open more than STUCK_HOURS after it opened.
  let stuck = null;
  try {
    const deliveries = openPrs.filter((p) => /^lab\//.test(p.head.ref)).map((p) => {
      let files = [], checks = "unknown";
      try { files = git("diff", "--name-only", `${MAIN}...${NS}/pr/${p.number}`, "--", "results/").split("\n").filter(Boolean); } catch (e) { files = []; }
      try { checks = checksOf(p.head.sha); } catch (e) { checks = "unknown"; }
      return { number: p.number, state: "open", headRef: p.head.ref, createdAt: p.created_at, versions: deliveryVersions(files), checks };
    });
    stuck = stuckDelivery(deliveries, opts.now || new Date());
  } catch (e) { stuck = null; }
  const mainBroken = brokenState(checksBroken, releaseBroken(filedRelease, failedRun));   // Brief 061: a stuck delivery is not a cause

  for (const p of prs) delete p.base;
  // Brief 037: the Trends tab, from every release run on main (never from a pull request's results).
  let trends = null;
  try {
    const reader = { text: (f) => show(MAIN, f), buffer: (f) => { try { return execFileSync("git", ["show", `${MAIN}:${f}`], { cwd: repoDir, maxBuffer: 256 << 20, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return null; } } };
    trends = TR.gather(reader, (counted && counted.history) || []);
  } catch (e) { trends = null; process.stderr.write(`Trends not built: ${e.message}\n`); }
  // Brief 036 (F027-1): the lab key's expiry date, a repository variable (never the key itself).
  const labKeyExpires = (process.env.LAB_TOKEN_EXPIRES || "").trim() || null;
  return { facts: { now: (opts.now || new Date()).toISOString(), main, mainBroken, stuckDelivery: stuck, labKeyExpires, trends, mergedBriefs: [...mergedOnMain].sort(), nightly, queue, results, flags, briefs, prs, chats }, cache, old };
}

/** Write a file through a temp file and a rename, so a failed run never leaves half a file. */
function writeAtomic(file, content) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

function main() {
  const out = process.argv[2] || "status-out";
  const t0 = Date.now();
  const { facts, cache, old } = gather({});
  const board = buildBoard(facts);
  const json = boardJson(board, cache);
  // Everything is worked out before anything is written.
  if (process.env.STATUS_FORCE === "true") process.stderr.write("Forced: a rebuild asked for on demand always publishes.\n");
  const html = renderHtml(board, json);
  fs.mkdirSync(out, { recursive: true });
  writeAtomic(path.join(out, "BOARD.md"), board.text);
  writeAtomic(path.join(out, "board.json"), JSON.stringify(json, null, 1) + "\n");
  writeAtomic(path.join(out, "index.html"), html);
  // Brief 037: the trend rows on their own too, for chats and scripts (one row per version and format live in it).
  if (facts.trends) writeAtomic(path.join(out, "trends.json"), JSON.stringify(facts.trends, null, 1) + "\n");
  process.stderr.write(board.text + `\n(${Buffer.byteLength(board.text)} bytes, ${((Date.now() - t0) / 1000).toFixed(1)} s)\n`);
  process.stdout.write(`changed=${process.env.STATUS_FORCE === "true" || changed(old, json)}\n`);
}

module.exports = { nightlyFacts, missedText, briefNumOf, briefFileOf, briefsFromRefs, addedBrief, nameFromSlug, firstSentence, flagHref, brainLabel, latestReleaseChecks, releaseRunFailed, releaseBroken, brokenState, STUCK_HOURS, deliveryVersions, stuckDelivery, stuckText, stuckRow, needsYouRows, runTitle, runLine, releaseView, otherRuns, labKeyLine, buildBoard, renderHtml, boardJson, pageData, changed, syncState, buildState, resultShares, resultLine, parseFlags, parseBrief, parseCsv, parseChat, briefFromTitle, nameFromTitle, cut, etTime, LIMITS };
if (require.main === module) main();

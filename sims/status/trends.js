#!/usr/bin/env node
/* Trends (Brief 037): every merged version's release run as one point, per format, so the status page's Trends tab and
   BOARD.md's TRENDS section show how games end version by version, and which moves are bigger than the noise.
   - Reads the release run folders in results/ (index.csv rows of kind `release`) and the `same games as` rows
     (results/same.csv), through a reader, so the status build reads main through git and the test reads the files.
   - A run's version comes from its id (`release-v3-15-00` is v3.15.00), never from index.csv's `version` column or the
     run's own run.json `version`: both hold the version main had when the run was filed (v3.15.00's run is filed under
     v3.16.00, v3.19.00's under v3.20.00).
   - Numbers are worked out from each run's games.csv with the lab's own definitions (sims/lab/merge.js, outcomes()), so
     they match the run's SUMMARY.md key table.
   - Real or noise: a change from the previous version in the same format counts as real when it is more than 2 standard
     errors of the difference of two independent samples (each release run has its own seeds).
   Run alone: node sims/status/trends.js [results folder]   (prints the rows as JSON; default ./results)
   Node 20, no packages. */
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const REPO_TREE = "https://github.com/productofdefiance/Flagfall/tree/main/results/";

/** The measures, in table order. kind: share (a fraction of n games), mean (per game, with its spread), ms (lab machine
    time: no noise test, the machine differs from run to run). head: the four the Editor reads first. */
const MEASURES = [
  { key: "ko", label: "KO/TKO wins", kind: "share" },
  { key: "tiebreak", label: "Tiebreak wins", short: "Tiebreak", kind: "share", head: 3 },
  { key: "draw", label: "Draws", kind: "share" },
  { key: "holder_ko", label: "Holder KO", kind: "share" },
  { key: "pull_ko", label: "Pull KO", kind: "share" },
  { key: "tko", label: "TKO", kind: "share" },
  { key: "turn_limit", label: "Ended on the turn limit", short: "Turn limit", kind: "share", head: 1 },
  { key: "pull", label: "Games with a pull", short: "With a pull", kind: "share" },
  { key: "avg_turn", label: "Average turn", short: "Avg turn", kind: "mean" },
  { key: "first_mover", label: "First mover's share of decisive", short: "First mover", kind: "share", n: "decisive", head: 2 },
  { key: "first_contact", label: "First contact turn", short: "First contact", kind: "mean" },
  { key: "bot_median", label: "Bot side-turn, median game (lab machine)", short: "Bot turn, median", kind: "ms" },
  { key: "bot_worst", label: "Worst bot side-turn (lab machine)", short: "Worst bot turn", kind: "ms", head: 4 }
];

// ---------- small helpers ----------

/** A tiny CSV reader (quotes, doubled quotes, commas and newlines inside quotes). Rows as objects. */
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
  return rows.slice(1).filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] === undefined ? "" : r[i]])));
}
/** "v3.10.00" → [3,10,0] (null if not a version). */
function ver(v) { const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(String(v || "")); return m ? m.slice(1).map(Number) : null; }
function verCmp(a, b) {
  const x = ver(a), y = ver(b);
  if (!x || !y) return String(a).localeCompare(String(b));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}
/** A release run's version from its id: "2026-11-22_release_release-v3-15-00" → "v3.15.00". null if the id names none. */
function versionOfId(id) {
  const m = /release-v(\d+)-(\d{2})-(\d{2})(?:-\d+)?$/.exec(String(id || ""));
  return m ? `v${Number(m[1])}.${m[2]}.${m[3]}` : null;
}
/** "blitz5" → "5v5", "std7" → "7v7", "std13" → "13v13": the format's team size. Anything else as written. */
function formatLabel(format) {
  const m = /(\d+)$/.exec(String(format || ""));
  return m ? `${m[1]}v${m[1]}` : String(format || "?");
}
function sizeOfLabel(label) { const m = /^(\d+)v/.exec(label); return m ? Number(m[1]) : 999; }
/** "brain8" → "Brain 8"; anything else as written. */
function brainName(id) { const m = /^brain(\d+)$/i.exec(String(id || "")); return m ? `Brain ${m[1]}` : String(id || ""); }
const r4 = (x) => (x == null || !isFinite(x) ? null : Math.round(x * 10000) / 10000);
const r2 = (x) => (x == null || !isFinite(x) ? null : Math.round(x * 100) / 100);
const num = (s) => (s === "" || s == null ? null : Number(s));

// ---------- one run ----------

/** The numbers for one format's games (rows of games.csv), with the lab's own definitions (sims/lab/merge.js). A column
    the run doesn't have, or that holds no value, gives null (a gap), never 0. */
function summarize(rows, columns) {
  const has = (c) => columns.includes(c);
  const ok = rows.filter((r) => !r.error);
  const n = ok.length;
  const c = (f) => ok.filter(f).length;
  const share = (k, d) => (d ? k / d : null);
  const o = { games: rows.length };
  if (has("a_result")) {
    o.ko = r4(share(c((r) => r.a_result === "win" || r.a_result === "loss"), rows.length));
    o.tiebreak = r4(share(c((r) => r.a_result === "win_tiebreak" || r.a_result === "loss_tiebreak"), rows.length));
    o.draw = r4(share(c((r) => r.a_result === "draw"), rows.length));
  } else o.ko = o.tiebreak = o.draw = null;
  for (const k of ["holder_ko", "pull_ko", "tko"]) o[k] = has("end") ? r4(share(c((r) => r.end === k), rows.length)) : null;
  o.turn_limit = has("turn_limit") ? r4(share(c((r) => r.end !== "unfinished" && Number(r.turn_limit) === 1), rows.length)) : null;
  o.pull = has("pulls") ? r4(share(c((r) => Number(r.pulls) > 0), rows.length)) : null;
  // Average turn (merge.js: over every game but errors), with its spread for the noise test.
  const turns = ok.map((r) => num(r.turns)).filter((x) => x != null);
  o.avg_turn = turns.length ? +(turns.reduce((a, b) => a + b, 0) / turns.length).toFixed(2) : null;   // as merge.js rounds it
  o.avg_turn_sd = turns.length > 1 ? r2(sd(turns)) : null;
  if (has("decisive") && has("first_won")) {
    const dec = ok.filter((r) => r.end !== "unfinished" && Number(r.decisive) === 1);
    o.decisive = dec.length;
    o.first_mover = dec.length ? r4(dec.filter((r) => Number(r.first_won) === 1).length / dec.length) : null;
  } else { o.decisive = null; o.first_mover = null; }
  const fc = has("first_contact_turn") ? ok.map((r) => num(r.first_contact_turn)).filter((x) => x != null) : [];
  o.first_contact = fc.length ? r2(fc.reduce((a, b) => a + b, 0) / fc.length) : null;
  o.first_contact_sd = fc.length > 1 ? r2(sd(fc)) : null;
  o.first_contact_n = fc.length || null;
  // Bot side-turn time on the lab machine: the median game's average side-turn, and the worst single side-turn.
  if (has("bot_ms") && has("bot_turns")) {
    const per = ok.map((r) => { const t = num(r.bot_turns), ms = num(r.bot_ms); return t > 0 && ms != null ? ms / t : null; }).filter((x) => x != null).sort((a, b) => a - b);
    o.bot_median = per.length ? Math.round(per.length % 2 ? per[(per.length - 1) / 2] : (per[per.length / 2 - 1] + per[per.length / 2]) / 2) : null;
  } else o.bot_median = null;
  if (has("bot_ms_max_turn")) {
    const w = ok.map((r) => num(r.bot_ms_max_turn)).filter((x) => x != null);
    o.bot_worst = w.length ? Math.max(...w) : null;
  } else o.bot_worst = null;
  void n;
  return o;
}
function sd(xs) {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) * (b - m), 0) / (xs.length - 1));
}
/** Every format in one run's games.csv text: { "5v5": numbers, "7v7": numbers }. */
function summarizeRun(gamesCsv) {
  const text = String(gamesCsv || "");
  const columns = (text.split("\n")[0] || "").replace(/\r$/, "").split(",");
  const rows = parseCsv(text);
  const by = new Map();
  for (const r of rows) { const k = formatLabel(r.format); if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
  const out = {};
  for (const [k, list] of by) out[k] = summarize(list, columns);
  return out;
}

// ---------- real or noise ----------

/** Two independent shares p1 (of n1 games) and p2 (of n2): the change, its standard error, and whether it is real
    (more than 2 standard errors). */
function realOrNoise(p1, n1, p2, n2) {
  if (p1 == null || p2 == null || !n1 || !n2) return null;
  const se = Math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2);
  const diff = p2 - p1;
  return { diff, se, real: se > 0 ? Math.abs(diff) > 2 * se : diff !== 0 };
}
/** The same for two means (with their spreads and sample sizes). */
function realOrNoiseMean(m1, s1, n1, m2, s2, n2) {
  if (m1 == null || m2 == null || s1 == null || s2 == null || !n1 || !n2) return null;
  const se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2);
  const diff = m2 - m1;
  return { diff, se, real: se > 0 ? Math.abs(diff) > 2 * se : diff !== 0 };
}
/** One measure's standard error at one point (for the ±2 standard error band). null when it has none. */
function seOf(m, f) {
  if (!f || f[m.key] == null) return null;
  if (m.kind === "share") { const n = m.n === "decisive" ? f.decisive : f.games; return n ? Math.sqrt(f[m.key] * (1 - f[m.key]) / n) : null; }
  if (m.kind === "mean") {
    const s = f[`${m.key}_sd`], n = m.key === "first_contact" ? f.first_contact_n : f.games;
    return s != null && n ? s / Math.sqrt(n) : null;
  }
  return null;
}
/** The change in one measure between two points of the same format. */
function compare(m, a, b) {
  if (!a || !b || a[m.key] == null || b[m.key] == null) return null;
  let t = null;
  if (m.kind === "share") {
    const n1 = m.n === "decisive" ? a.decisive : a.games, n2 = m.n === "decisive" ? b.decisive : b.games;
    t = realOrNoise(a[m.key], n1, b[m.key], n2);
  } else if (m.kind === "mean") {
    const nk = m.key === "first_contact" ? "first_contact_n" : "games";
    t = realOrNoiseMean(a[m.key], a[`${m.key}_sd`], a[nk], b[m.key], b[`${m.key}_sd`], b[nk]);
  }
  if (t) return { diff: m.kind === "share" ? r4(t.diff) : r2(t.diff), real: t.real };
  return { diff: m.kind === "ms" ? b[m.key] - a[m.key] : r2(b[m.key] - a[m.key]), real: null };   // ms: no noise test
}

// ---------- what each version is ----------

/** Facts about each version from the changelog: build, date, brief and name.
    - CHANGELOG.md (up to Brief 031): the version table (version → rule set, default brain, build) and the headings
      "## v3.15.00 · Build 20 — Brief 022, Brain 8: … (22 Nov 2026)".
    - history (tools/stamp-version.js countAt(...).history, after Brief 031): { game, build, brief, rules, brain, date }
      per merge, and changelog/NNN.md for the brief's name ("## Brief 029 · Rematch").
    Returns Map version → { build, date, brief, name, rules, brain }. */
function versionMeta(changelogMd, history, changelogFiles) {
  const meta = new Map();
  const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  const get = (v) => { if (!meta.has(v)) meta.set(v, {}); return meta.get(v); };
  for (const line of String(changelogMd || "").split("\n")) {
    const t = /^\|\s*(v\d+\.\d{2}\.\d{2})\s*\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|\s*(\d+)\s*\|/.exec(line);
    if (t) { const o = get(t[1]); o.rules = t[2].trim() || null; o.brain = t[3].trim() || null; o.build = Number(t[5]); continue; }
    const h = /^##\s+(v\d+\.\d{2}\.\d{2})\s*·\s*Build\s+(\d+)\s*—\s*(?:Brief\s+(\d{3}[\w-]*)[^,]*,\s*)?(.*?)\s*\((\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\)\s*$/.exec(line);
    if (h) {
      const o = get(h[1]);
      o.build = o.build || Number(h[2]);
      o.brief = h[3] || null;
      o.name = h[4] || null;
      o.date = `${h[7]}-${String(MON[h[6]] || 1).padStart(2, "0")}-${String(h[5]).padStart(2, "0")}`;
    }
  }
  const names = changelogFiles || {};
  for (const e of history || []) {
    if (!e.game || !e.brief || e.bump === "none") continue;
    const o = get(e.game);
    if (e.build) o.build = e.build;
    if (e.date) o.date = String(e.date).slice(0, 10);
    o.brief = e.brief;
    const head = /^##\s+(.+)$/m.exec(String(names[e.brief] || ""));
    if (head) o.name = head[1].replace(/^Brief\s+\d{3}[\w-]*\s*·\s*/, "").trim();
    if (e.rules) o.rules = e.rules;
    if (e.brain) o.brain = e.brain;
  }
  // A version reached by a merge with no releases file of its own keeps the build of its last merge.
  for (const e of history || []) if (e.game && e.build && meta.has(e.game) && !meta.get(e.game).build) meta.get(e.game).build = e.build;
  return meta;
}

// ---------- all versions ----------

/** runs: [{ id, path, run (run.json object or null), games (games.csv text or null) }]
    same: [{ version, as }]   (results/same.csv: `version` played the same games as `as`)
    meta: versionMeta(...)
    Returns the trends object the page and BOARD.md draw. */
function buildTrends(runs, same, meta) {
  meta = meta || new Map();
  const unread = [];
  const byVersion = new Map();
  for (const r of runs) {
    const v = versionOfId(r.id) || (r.run && r.run.version) || null;
    if (!v) { unread.push({ id: r.id, why: "no version in its id" }); continue; }
    if (!r.games) { unread.push({ id: r.id, why: "no games.csv" }); continue; }
    const formats = summarizeRun(r.games);
    if (!Object.keys(formats).length) { unread.push({ id: r.id, why: "games.csv has no games" }); continue; }
    const mus = (r.run && r.run.settings && r.run.settings.matchups) || [];
    const mu = mus[0] || {};
    const rows = parseCsv(r.games);
    const point = {
      version: v, id: r.id, path: r.path, url: r.path ? REPO_TREE + r.path : null,
      rules: mu.rules || (rows[0] && rows[0].rules) || null,
      brain: brainName(mu.a || (rows[0] && rows[0].brain_n) || ""),
      same: null, formats
    };
    // A second release run for one version (a re-run): the later one counts.
    const had = byVersion.get(v);
    if (!had || String(r.id) > String(had.id)) byVersion.set(v, point);
  }
  for (const s of same || []) {
    if (!s.version || byVersion.has(s.version)) continue;
    const src = byVersion.get(s.as);
    if (!src) { unread.push({ id: `same-${s.version}`, why: `same games as ${s.as}, which has no release run here` }); continue; }
    byVersion.set(s.version, { version: s.version, id: src.id, path: src.path, url: src.url, rules: src.rules, brain: src.brain, same: s.as, formats: src.formats });
  }
  const versions = [...byVersion.values()].sort((a, b) => verCmp(a.version, b.version));
  const formats = [...new Set(versions.flatMap((p) => Object.keys(p.formats)))].sort((a, b) => sizeOfLabel(a) - sizeOfLabel(b));
  // Facts from the changelog, and what changed at each version (against the previous point: what the release run played).
  let prev = null;
  for (const p of versions) {
    const m = meta.get(p.version) || {};
    p.build = m.build || null; p.date = m.date || null; p.brief = m.brief || null; p.name = m.name || null;
    p.change = { rules: prev && prev.rules !== p.rules ? p.rules : null, brain: prev && prev.brain !== p.brain ? p.brain : null };
    p.d = {};
    if (!p.same) {
      for (const f of Object.keys(p.formats)) {
        // The previous version with its own run in this format.
        const before = [...versions.slice(0, versions.indexOf(p))].reverse().find((q) => !q.same && q.formats[f]);
        if (!before) continue;
        const crossed = before.rules !== p.rules || before.brain !== p.brain;
        const o = { from: before.version, crossed };
        for (const ms of MEASURES) o[ms.key] = compare(ms, before.formats[f], p.formats[f]);
        p.d[f] = o;
      }
    }
    prev = p;
  }
  return { schema: 1, formats, measures: MEASURES.map((m) => Object.assign({}, m)), versions, unread };
}

// ---------- BOARD.md ----------

const pct1 = (x) => (x == null ? "–" : `${(Math.round(x * 1000) / 10).toFixed(1)}%`);
/** The TRENDS section: per format, the last three versions' turn-limit share and first mover's share, with any real
    change marked (and "game changed" where the rule set or the default brain changed). At most four lines. */
function boardLines(trends) {
  if (!trends || !trends.versions || !trends.versions.length) return ["none"];
  const lines = [];
  for (const f of trends.formats.slice(0, 4)) {
    const pts = trends.versions.filter((p) => p.formats[f]).slice(-3);
    if (!pts.length) continue;
    const part = (key) => pts.map((p) => {
      const d = p.d[f] && p.d[f][key];
      const mark = d && d.real ? (p.d[f].crossed ? " (real, game changed)" : " (real)") : "";
      return `${pct1(p.formats[f][key])}${p.same ? " (same games)" : mark}`;
    }).join(" → ");
    lines.push(`${f} ${pts[0].version}…${pts[pts.length - 1].version}: turn limit ${part("turn_limit")} · first mover ${part("first_mover")}`);
  }
  return lines.length ? lines : ["none"];
}

// ---------- reading results ----------

/** reader: { text(path) → string | null (path from the top of the repository) }. Reads every release run on index.csv,
    same.csv, the changelog, and builds the trends. history: tools/stamp-version.js countAt(...).history (or []). */
function gather(reader, history) {
  const index = parseCsv(reader.text("results/index.csv") || "");
  const runs = [];
  const seen = new Set();
  for (const row of index) {
    if (row.kind !== "release" || !row.path || seen.has(row.path)) continue;
    seen.add(row.path);
    let run = null;
    try { run = JSON.parse(reader.text(`results/${row.path}/run.json`) || "null"); } catch (e) { run = null; }
    let games = reader.text(`results/${row.path}/games.csv`);
    if (games == null && reader.buffer) {
      const gz = reader.buffer(`results/${row.path}/games.csv.gz`);
      if (gz) { try { games = zlib.gunzipSync(gz).toString("utf8"); } catch (e) { games = null; } }
    }
    runs.push({ id: (run && run.id) || row.id, path: row.path, run, games });
  }
  const same = parseCsv(reader.text("results/same.csv") || "").map((r) => {
    const m = /same games as (v\d+\.\d{2}\.\d{2})/.exec(r.answer || "");
    return { version: r.version, as: m ? m[1] : versionOfId(path.basename(String(r.path || ""))) };
  }).filter((s) => s.version && s.as);
  const cl = {};
  for (const e of history || []) if (e.brief && !(e.brief in cl)) cl[e.brief] = reader.text(`changelog/${e.brief}.md`) || "";
  return buildTrends(runs, same, versionMeta(reader.text("CHANGELOG.md") || "", history || [], cl));
}
/** A reader over a folder on disk (the top of a clone). */
function fileReader(top) {
  return {
    text: (p) => { try { return fs.readFileSync(path.join(top, p), "utf8"); } catch (e) { return null; } },
    buffer: (p) => { try { return fs.readFileSync(path.join(top, p)); } catch (e) { return null; } }
  };
}

module.exports = { MEASURES, summarize, summarizeRun, realOrNoise, realOrNoiseMean, compare, seOf, versionOfId, formatLabel, brainName,
  versionMeta, buildTrends, boardLines, gather, fileReader, parseCsv, verCmp };

if (require.main === module) {
  const top = path.resolve(process.argv[2] || ".");
  let history = [];
  try { history = require("../../tools/stamp-version.js").countAt(top, "HEAD", "HEAD").history; } catch (e) { history = []; }
  const t = gather(fileReader(top), history);
  process.stdout.write(JSON.stringify(t, null, 1) + "\n");
}

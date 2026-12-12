#!/usr/bin/env node
/* Trends (Brief 037, judged over stretches since Brief 037-2): every merged version's release run as one point, per
   format, so the status page's Trends tab and BOARD.md's TRENDS section show how games end version by version.
   - Reads the release run folders in results/ (index.csv rows of kind `release`) and the `same games as` rows
     (results/same.csv), through a reader, so the status build reads main through git and the test reads the files.
   - A run's version comes from its id (`release-v3-15-00` is v3.15.00), never from index.csv's `version` column or the
     run's own run.json `version`: both hold the version main had when the run was filed (v3.15.00's run is filed under
     v3.16.00, v3.19.00's under v3.20.00).
   - Numbers are worked out from each run's games.csv with the lab's own definitions (sims/lab/merge.js, outcomes()), so
     they match the run's SUMMARY.md key table.
   - Judging (Brief 037-2). A stretch is a run of consecutive versions with the same rule set and default brain in a
     format. Within a stretch a version is judged against the pooled other versions of its stretch: marked "outside"
     beyond 3 standard errors, or "drifting" when three versions in a row each sit more than 1.5 standard errors the same
     way. At a new rule set or brain the step is judged stretch against stretch (pooled), at 3 standard errors: "game
     changed". One run is never a finding on its own.
   - The bot's side-turn (Brief 037-2): median and 95th percentile of the positions scored per side-turn, from the lab's
     per-game histograms (sims/lab/sideturn.js), judged like the rest; the worst side-turn is listed, never judged (one
     game's maximum); milliseconds are shown as a guide ("lab machine"), never judged.
   Run alone: node sims/status/trends.js [top of a clone]   (prints the rows as JSON)
   Node 20, no packages. */
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const ST = require("../lab/sideturn.js");

const REPO_TREE = "https://github.com/productofdefiance/Flagfall/tree/main/results/";
const OUTSIDE = 3, DRIFT = 1.5, DRIFT_RUN = 3;   // standard errors; versions in a row

/** The measures, in table order. kind: share (a fraction of n games), mean (per game, with its spread), quant (a quantile
    of every bot side-turn's positions), max (the worst side-turn: listed, never judged), ms (lab machine time: shown,
    never judged). head: the tiles, in order. */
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
  { key: "pos_median", label: "Bot side-turn, median (positions)", short: "Bot turn, median", kind: "quant", p: 0.5, head: 4, ms: "ms_median" },
  { key: "pos_p95", label: "Bot side-turn, 95th percentile (positions)", short: "Bot turn, 95th", kind: "quant", p: 0.95, ms: "ms_p95" },
  { key: "pos_worst", label: "Bot side-turn, worst (positions)", short: "Bot turn, worst", kind: "max", head: 5, ms: "ms_worst" },
  { key: "ms_median", label: "Bot side-turn, median (ms, lab machine)", short: "Median ms", kind: "ms" },
  { key: "ms_p95", label: "Bot side-turn, 95th percentile (ms, lab machine)", short: "95th ms", kind: "ms" },
  { key: "ms_worst", label: "Bot side-turn, worst (ms, lab machine)", short: "Worst ms", kind: "ms" },
  // Brief 044: the flag holder, per side (two per game), from brief 040's hs_* columns. Context only, never judged.
  { key: "holder_left", label: "Holder left its flag (per side)", short: "Left its flag", kind: "side" },
  { key: "holder_lost_after", label: "Of those sides, lost the game", short: "Lost after leaving", kind: "side" },
  { key: "holder_fell_off", label: "Of those sides, flag fell while it was off", short: "Flag fell while off", kind: "side" }
];
/** Brief 044: the three key indicators and their targets (sims/status/targets.json: a design chat edits only that file). */
const TARGETS = JSON.parse(fs.readFileSync(path.join(__dirname, "targets.json"), "utf8"));
const INDICATORS = ["stalls", "fairness", "speed"];
const JUDGED = (m) => m.kind === "share" || m.kind === "mean" || m.kind === "quant";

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
function sd(xs) {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) * (b - m), 0) / (xs.length - 1));
}

// ---------- one run ----------

/** The numbers for one format's games (rows of games.csv), with the lab's own definitions (sims/lab/merge.js). A column
    the run doesn't have, or that holds no value, gives null (a gap), never 0. Per-game side-turn histograms are kept
    apart (not in the output) for pooling. */
function summarize(rows, columns) {
  const has = (c) => columns.includes(c);
  const ok = rows.filter((r) => !r.error);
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
  // The bot's side-turns. Median and 95th from the per-game histograms (Brief 037-2 on); worst from the per-game maximum.
  const posCells = has("bot_pos_hist") ? ok.map((r) => r.bot_pos_hist || "").filter(Boolean) : [];
  const msCells = has("bot_ms_hist") ? ok.map((r) => r.bot_ms_hist || "").filter(Boolean) : [];
  const pos = ST.sum(posCells), ms = ST.sum(msCells);
  const q = (m, p) => { const v = ST.quantile(m, p); return v == null ? null : v; };
  o.pos_median = ST.count(pos) ? Math.round(q(pos, 0.5)) : null;
  o.pos_p95 = ST.count(pos) ? Math.round(q(pos, 0.95)) : null;
  o.pos_median_se = posCells.length > 1 ? r2(ST.quantileSE(posCells, 0.5)) : null;
  o.pos_p95_se = posCells.length > 1 ? r2(ST.quantileSE(posCells, 0.95)) : null;
  const worst = (col) => { if (!has(col)) return null; const w = ok.map((r) => num(r[col])).filter((x) => x != null); return w.length ? Math.max(...w) : null; };
  o.pos_worst = worst("bot_positions_max_turn");
  o.ms_median = ST.count(ms) ? r2(q(ms, 0.5)) : null;
  o.ms_p95 = ST.count(ms) ? r2(q(ms, 0.95)) : null;
  o.ms_worst = worst("bot_ms_max_turn");
  // Brief 044: the flag holder per side. A side "left" when its holder left its flag at least once (join, threat or free
  // sorties); of those, the share that lost the game (tiebreak losses included) and the share whose flag fell meanwhile.
  if (has("hs_a_join") && has("a_result")) {
    let sides = 0, left = 0, lost = 0, fell = 0;
    const n = (r, s, k) => Number(r[`hs_${s}_${k}`]) || 0;
    for (const r of ok) {
      for (const s of ["a", "b"]) {
        sides++;
        if (n(r, s, "join") + n(r, s, "threat") + n(r, s, "free") <= 0) continue;
        left++;
        if (s === "a" ? /^loss/.test(r.a_result) : /^win/.test(r.a_result)) lost++;
        if (n(r, s, "join_fell") + n(r, s, "threat_fell") + n(r, s, "free_fell") > 0) fell++;
      }
    }
    // Six decimals, not four: shown to 0.1%, and four would round twice (0.1468% stored as 0.0015 shows as 0.2%).
    const r6 = (x) => Math.round(x * 1e6) / 1e6;
    o.holder_left = sides ? r6(left / sides) : null;
    o.holder_lost_after = left ? r6(lost / left) : null;
    o.holder_fell_off = left ? r6(fell / left) : null;
  } else o.holder_left = o.holder_lost_after = o.holder_fell_off = null;
  // Brief 044: the format's turn limit, as the games show it (the longest game that ended on the limit); null when none did.
  const capped = has("turn_limit") ? ok.filter((r) => Number(r.turn_limit) === 1).map((r) => num(r.turns)).filter((x) => x != null) : [];
  o.turn_cap = capped.length ? Math.max(...capped) : null;
  Object.defineProperty(o, "_pos", { value: posCells, enumerable: false });   // for pooling; never written out
  return o;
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

// ---------- pooling and judging ----------

/** Two independent shares p1 (of n1 games) and p2 (of n2): the change, its standard error, and z. */
function realOrNoise(p1, n1, p2, n2) {
  if (p1 == null || p2 == null || !n1 || !n2) return null;
  const se = Math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2);
  const diff = p2 - p1;
  return { diff, se, z: se > 0 ? diff / se : 0, real: se > 0 ? Math.abs(diff) > 2 * se : diff !== 0 };
}
/** The n behind one measure at one point. */
function nOf(m, f) { return m.n === "decisive" ? f.decisive : m.key === "first_contact" ? f.first_contact_n : f.games; }
/** Several points pooled for one measure: { value, se } (their games together). null when none has the number. */
function pool(m, points) {
  const ps = points.filter((f) => f && f[m.key] != null && nOf(m, f));
  if (!ps.length) return null;
  if (m.kind === "share") {
    const N = ps.reduce((a, f) => a + nOf(m, f), 0), k = ps.reduce((a, f) => a + f[m.key] * nOf(m, f), 0), p = k / N;
    return { value: p, se: Math.sqrt(p * (1 - p) / N), n: N };
  }
  if (m.kind === "mean") {
    const N = ps.reduce((a, f) => a + nOf(m, f), 0);
    const mean = ps.reduce((a, f) => a + f[m.key] * nOf(m, f), 0) / N;
    const sds = ps.map((f) => f[`${m.key}_sd`]);
    if (sds.some((s) => s == null)) return null;
    return { value: mean, se: Math.sqrt(ps.reduce((a, f, i) => a + nOf(m, f) * sds[i] * sds[i], 0)) / N, n: N };
  }
  if (m.kind === "quant") {
    const cells = ps.flatMap((f) => f._pos || []);
    if (cells.length < 2) {   // no histograms kept (a point built from stored numbers): fall back on its own se
      if (ps.length !== 1 || ps[0][`${m.key}_se`] == null) return null;
      return { value: ps[0][m.key], se: ps[0][`${m.key}_se`], n: ps[0].games };
    }
    const v = ST.quantile(ST.sum(cells), m.p), se = ST.quantileSE(cells, m.p);
    return v == null || se == null ? null : { value: v, se, n: cells.length };
  }
  return null;
}
/** The standard error of the difference between two pools. Shares: the classic two-share test (the two pooled together
    under "no change": sqrt(P(1-P)(1/n1 + 1/n2))). Means and quantiles: the two standard errors combined. */
function diffSE(m, a, b) {
  if (m.kind === "share") { const P = (a.value * a.n + b.value * b.n) / (a.n + b.n); return Math.sqrt(P * (1 - P) * (1 / a.n + 1 / b.n)); }
  return Math.sqrt(a.se * a.se + b.se * b.se);
}
/** One version's number against a pool: the change and z (the difference over its standard error). */
function against(m, point, pl) {
  const own = pool(m, [point]);
  if (!own || !pl) return null;
  const se = diffSE(m, own, pl);
  const diff = own.value - pl.value;
  return { diff: m.kind === "share" ? r4(diff) : r2(diff), z: se > 0 ? r2(diff / se) : 0 };
}

/** The stretches of one format, in order: [{ rules, brain, versions: [points], real: [points with their own run] }]. */
function stretchesOf(versions, f) {
  const out = [];
  for (const p of versions) {
    if (!p.formats[f]) continue;
    const last = out[out.length - 1];
    if (!last || last.rules !== p.rules || last.brain !== p.brain) out.push({ rules: p.rules, brain: p.brain, versions: [], real: [] });
    out[out.length - 1].versions.push(p);
    if (!p.same) out[out.length - 1].real.push(p);
  }
  return out;
}

/** Judge every version in every format: p.j[f][key] = { vs, diff, z, mark } within its stretch (mark: "outside",
    "drifting" or null; null entry when the stretch has no other version), and p.step[f][key] at the first version of a
    stretch after another (stretch against stretch: { from, diff, z, real, single }). Returns the stretches drawn on the
    charts: per format, [{ from, to, rules, brain, versions, n, pooled: { key: { value, band } } }]. */
function judge(versions, formats) {
  const drawn = {};
  for (const f of formats) {
    const ss = stretchesOf(versions, f);
    drawn[f] = [];
    ss.forEach((s, si) => {
      const pooled = {};
      for (const m of MEASURES) {
        if (!JUDGED(m)) continue;
        const pts = s.real.filter((p) => p.formats[f][m.key] != null);
        // Within the stretch: each version against the pooled others. First pass: who is outside. Second pass: the rest
        // again, leaving the outside ones out of the pools, so one far-out run can't make its neighbours look like a drift.
        const judgeOne = (p, skip) => {
          const others = pts.filter((q) => q !== p && !skip.has(q)).map((q) => q.formats[f]);
          const pl = others.length ? pool(m, others) : null;
          const a = pl ? against(m, p.formats[f], pl) : null;
          return a ? { vs: m.kind === "share" ? r4(pl.value) : r2(pl.value), diff: a.diff, z: a.z, mark: Math.abs(a.z) > OUTSIDE ? "outside" : null } : null;
        };
        const pass1 = new Map(pts.map((p) => [p, judgeOne(p, new Set())]));
        const out = new Set(pts.filter((p) => pass1.get(p) && pass1.get(p).mark));
        const zs = [];
        for (const p of pts) {
          const j = out.has(p) ? pass1.get(p) : (out.size ? judgeOne(p, out) : pass1.get(p));
          p.j[f] = p.j[f] || {};
          p.j[f][m.key] = j && !out.has(p) && j.mark ? Object.assign(j, { mark: null }) : j;   // second pass: no new "outside"
          zs.push(j && !out.has(p) ? j.z : null);
        }
        // Drifting: DRIFT_RUN versions in a row, each more than DRIFT standard errors the same way.
        for (let i = 0; i + DRIFT_RUN <= zs.length; i++) {
          const run = zs.slice(i, i + DRIFT_RUN);
          if (run.every((z) => z != null && z > DRIFT) || run.every((z) => z != null && z < -DRIFT)) {
            for (let k = i; k < i + DRIFT_RUN; k++) if (!pts[k].j[f][m.key].mark) pts[k].j[f][m.key].mark = "drifting";
          }
        }
        // The band drawn: where one more run of this stretch would land by chance (3 standard errors of the difference).
        const all = pool(m, pts.map((p) => p.formats[f]));
        if (all && pts.length > 1) {
          // One typical run of the stretch (its average size and spread), against the whole stretch.
          const ones = pts.map((p) => pool(m, [p.formats[f]])).filter(Boolean);
          const one = { value: all.value, n: ones.reduce((a, x) => a + x.n, 0) / ones.length, se: ones.reduce((a, x) => a + x.se, 0) / ones.length };
          pooled[m.key] = { value: m.kind === "share" ? r4(all.value) : r2(all.value), band: r4(OUTSIDE * diffSE(m, one, all)) };
        } else if (all) pooled[m.key] = { value: m.kind === "share" ? r4(all.value) : r2(all.value), band: null };
        // At the marker: this stretch against the one before, pooled.
        const prev = si > 0 ? ss[si - 1] : null;
        const first = s.real[0];
        if (prev && first && prev.real.length) {
          const a = pool(m, pts.map((p) => p.formats[f])), b = pool(m, prev.real.map((p) => p.formats[f]).filter((x) => x[m.key] != null));
          if (a && b) {
            const se = diffSE(m, a, b), diff = a.value - b.value;
            first.step[f] = first.step[f] || {};
            first.step[f][m.key] = { from: `${prev.versions[0].version}–${prev.versions[prev.versions.length - 1].version}`, diff: m.kind === "share" ? r4(diff) : r2(diff),
              z: se > 0 ? r2(diff / se) : 0, real: se > 0 && Math.abs(diff) > OUTSIDE * se, single: pts.length === 1 };
          }
        }
      }
      drawn[f].push({ from: s.versions[0].version, to: s.versions[s.versions.length - 1].version, rules: s.rules, brain: s.brain,
        versions: s.versions.length, runs: s.real.length, pooled });
    });
  }
  return drawn;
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
    const rows = parseCsv(r.games.slice(0, 20000));
    const point = {
      version: v, id: r.id, path: r.path, url: r.path ? REPO_TREE + r.path : null,
      rules: mu.rules || (rows[0] && rows[0].rules) || null,
      brain: brainName(mu.a || (rows[0] && rows[0].brain_n) || ""),
      same: null, formats
    };
    const had = byVersion.get(v);   // a second release run for one version (a re-run): the later one counts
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
  let prev = null;
  for (const p of versions) {
    const m = meta.get(p.version) || {};
    p.build = m.build || null; p.date = m.date || null; p.brief = m.brief || null; p.name = m.name || null;
    p.change = { rules: prev && prev.rules !== p.rules ? p.rules : null, brain: prev && prev.brain !== p.brain ? p.brain : null };
    p.j = {}; p.step = {};
    prev = p;
  }
  const stretches = judge(versions, formats);
  // Where the bot's numbers start (per measure, the first version with the number in any format).
  const since = {};
  for (const m of MEASURES) { const p = versions.find((q) => formats.some((f) => q.formats[f] && q.formats[f][m.key] != null)); since[m.key] = p ? p.version : null; }
  return addIndicators({ schema: 2, formats, measures: MEASURES.map((m) => Object.assign({}, m)), rule: { outside: OUTSIDE, drift: DRIFT, driftRun: DRIFT_RUN },
    versions, stretches, since, unread });
}

// ---------- verdicts (shared by BOARD.md; the page has its own copy in page.js) ----------

/** The verdict on one version's number: { word, diff, against, marked } or null.
    "game changed" / "first version of a new stretch" at a marker; else "outside the stretch", "drifting", "within the
    stretch"; null for a measure that isn't judged or a version with nothing to judge against. */
function verdictOf(p, f, key) {
  const st = p.step && p.step[f] && p.step[f][key];
  if (st) return { word: st.single ? (st.real ? "game changed · first version of a new stretch" : "first version of a new stretch") : st.real ? "game changed" : "new stretch, no clear step",
    diff: st.diff, against: `the stretch ${st.from}`, marked: !!st.real };
  const j = p.j && p.j[f] && p.j[f][key];
  if (!j) return null;
  return { word: j.mark === "outside" ? "outside the stretch" : j.mark === "drifting" ? "drifting" : "within the stretch", diff: j.diff, against: "its stretch", marked: !!j.mark };
}

// ---------- Brief 044: the three key indicators ----------

const VERDICT_WORDS = {
  in: { word: "In zone", full: "In the good zone" },
  above: { word: "Above", full: "Above the good zone" },
  below: { word: "Below", full: "Below the good zone" },
  under: { word: "Under", full: "Under the ceiling" },
  over: { word: "Over", full: "Over the ceiling" }
};
/** The one verdict function (Brief 044). spec: a targets.json entry. Stalls and Fairness: value is the pooled share of
    the stretch; lo ≤ v ≤ hi is "in" (both edges in), above hi "above", below lo "below". Bot speed: value is the slowest
    side-turn in ms, median the median side-turn in ms; "under" when value ≤ ceiling_ms and median ≤ median_ceiling_ms
    (a missing median judges on the slowest alone), else "over". null when there is no number. Returns
    { state, word, full }. */
function indicatorVerdict(spec, value, median) {
  if (!spec || value == null || !isFinite(value)) return null;
  let state;
  if (spec.zone) state = value < spec.zone[0] ? "below" : value > spec.zone[1] ? "above" : "in";
  else if (spec.ceiling_ms != null) state = value <= spec.ceiling_ms && (median == null || !(median > spec.median_ceiling_ms)) ? "under" : "over";
  else return null;
  return Object.assign({ state }, VERDICT_WORDS[state]);
}
/** Per version and format, the three indicators: p.ind[f] = { stalls, fairness, speed }. Stalls and Fairness: the
    version's own value, the stretch's pooled value through this version (its own release runs on the same rule set and
    brain), how many runs that pools, and the verdict on the pooled value. Bot speed: the version's slowest and median
    side-turn (ms) and the verdict. Also sets t.targets, t.latest (the newest version with its own release run) and
    t.latestStretchRuns (that version's stretch, runs so far). */
function addIndicators(t, targets) {
  targets = targets || TARGETS;
  t.targets = targets;
  for (const f of t.formats) {
    for (const s of stretchesOf(t.versions, f)) {
      for (const p of s.versions) {
        const pts = s.real.filter((q) => verCmp(q.version, p.version) <= 0).map((q) => q.formats[f]);
        const x = p.formats[f], o = {};
        for (const k of ["stalls", "fairness"]) {
          const spec = targets[k], m = MEASURES.find((mm) => mm.key === spec.measure);
          const pl = m ? pool(m, pts) : null;
          o[k] = { value: x[spec.measure] == null ? null : x[spec.measure], pooled: pl ? r4(pl.value) : null, runs: pts.filter((q) => q[spec.measure] != null).length,
            verdict: pl ? indicatorVerdict(spec, r4(pl.value)) : null };
        }
        const sp = targets.speed;
        o.speed = { value: x[sp.measure] == null ? null : x[sp.measure], median: x[sp.median_measure] == null ? null : x[sp.median_measure],
          verdict: indicatorVerdict(sp, x[sp.measure], x[sp.median_measure]) };
        p.ind = p.ind || {};
        p.ind[f] = o;
      }
    }
  }
  const real = t.versions.filter((p) => !p.same);
  t.latest = real.length ? real[real.length - 1].version : null;
  const f0 = t.formats[0];
  const ss = f0 ? t.stretches[f0] : null;
  t.latestStretchRuns = ss && ss.length ? ss[ss.length - 1].runs : 0;
  return t;
}
/** The versions drawn on the x axis: every version with its own release run (same-games versions are skipped). */
function chartVersions(t) { return ((t && t.versions) || []).filter((p) => !p.same); }

// ---------- BOARD.md ----------

const pct1 = (x) => (x == null ? "–" : `${(Math.round(x * 1000) / 10).toFixed(1)}%`);
/** Positions as short text: 386, 4,210, 19.3k, 1.93M. */
function posText(x) {
  if (x == null) return "–";
  if (x < 10000) return Math.round(x).toLocaleString("en-US");
  if (x < 1e6) return `${(x / 1000).toPrecision(3)}k`;
  return `${(x / 1e6).toPrecision(3)}M`;
}
/** Seconds from milliseconds as the page writes them: 0.73 s, 1.5 s (fixed: always two decimals, as 0.09 s). */
function secText(ms, fixed) {
  if (ms == null || !isFinite(ms)) return "–";
  const s = ms / 1000;
  return `${fixed || s < 1 ? s.toFixed(2) : s < 10 ? s.toFixed(1) : String(Math.round(s))} s`;
}
/** The TRENDS section (Brief 044): per format, the latest release run's three key indicators with their verdicts
    (Stalls and Fairness on the stretch's pooled share, as the page judges them). At most four lines. */
function boardLines(trends) {
  if (!trends || !trends.versions || !trends.versions.length) return ["none"];
  const p = trends.versions.find((q) => q.version === trends.latest);
  if (!p || !p.ind) return ["none"];
  const lines = [];
  for (const f of trends.formats.slice(0, 4)) {
    const o = p.ind[f];
    if (!o) continue;
    const w = (v) => (v && v.verdict ? ` ${v.verdict.word}` : "");
    lines.push(`${f} ${p.version}: stalls ${pct1(o.stalls.pooled)}${w(o.stalls)} · fairness ${pct1(o.fairness.pooled)}${w(o.fairness)} · bot speed ${secText(o.speed.value)}${w(o.speed)}`);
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

module.exports = { TARGETS, INDICATORS, VERDICT_WORDS, indicatorVerdict, addIndicators, chartVersions, MEASURES, OUTSIDE, DRIFT, DRIFT_RUN, summarize, summarizeRun, realOrNoise, pool, against, judge, stretchesOf, verdictOf, posText, secText,
  versionOfId, formatLabel, brainName, versionMeta, buildTrends, boardLines, gather, fileReader, parseCsv, verCmp };

if (require.main === module) {
  const top = path.resolve(process.argv[2] || ".");
  let history = [];
  try { history = require("../../tools/stamp-version.js").countAt(top, "HEAD", "HEAD").history; } catch (e) { history = []; }
  const t = gather(fileReader(top), history);
  process.stdout.write(JSON.stringify(t, null, 1) + "\n");
}

#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for the Trends tab (Brief 037; stretches and the bot's side-turn, Brief 037-2), no network: the back-fill from the release runs in results/, the "same games"
   rows, the real-or-noise rule, gaps, the rule-set and brain markers, the #trends address and the Status tab left as it
   was. Run: node sims/status/test_trends.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const TR = require("./trends.js");
const P = require("./page.js");
const B = require("./board.js");

const TOP = path.join(__dirname, "..", "..");
let fails = 0;
const near = (a, b) => Math.abs(a - b) / b <= 0.0222;
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };

// ---------- 1. The back-fill from results/ ----------
let history = [];
try { history = require("../../tools/stamp-version.js").countAt(TOP, "HEAD", "HEAD").history; } catch (e) { history = []; }
// Brief 037-3: the checks on the real back-fill read only the versions they were written for (up to FROZEN), so a new
// release run on main can never fail them. Later runs are left out of index.csv and same.csv as the reader sees them.
const FROZEN = "v3.22.00";
const csvCell = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
function frozenReader(reader, upTo) {
  const keep = (r) => {
    const v = r.kind === "release" ? TR.versionOfId(r.id) : r.kind === "same" ? r.version : null;
    return !v || TR.verCmp(v, upTo) <= 0;
  };
  const filter = (text) => {
    if (text == null) return text;
    const head = String(text).split("\n")[0].replace(/\r$/, "").split(",");
    const rows = TR.parseCsv(text).filter((r) => keep(Object.assign({ kind: r.kind || "same" }, r)));
    return head.join(",") + "\n" + rows.map((r) => head.map((h) => csvCell(r[h] == null ? "" : r[h])).join(",")).join("\n") + (rows.length ? "\n" : "");
  };
  return Object.assign({}, reader, { text: (p) => (p === "results/index.csv" || p === "results/same.csv" ? filter(reader.text(p)) : reader.text(p)) });
}
const t = TR.gather(frozenReader(TR.fileReader(TOP), FROZEN), history);
const vs = t.versions;
const real = vs.filter((p) => !p.same);
check("back-fill: at least the 20 release runs filed by 2 Dec (v3.05.02 to v3.21.00)", real.length >= 20, `${real.length} runs`);
check(`back-fill frozen at ${FROZEN}: exactly 22 versions (20 release runs, 2 same-games), the newest ${FROZEN}`, vs.length === 22 && real.length === 20 && vs[vs.length - 1].version === FROZEN, `${vs.length} versions, ${real.length} runs, newest ${vs.length && vs[vs.length - 1].version}`);
{ // A release run filed after FROZEN never reaches the frozen checks.
  const base = TR.fileReader(TOP), idx = base.text("results/index.csv") || "", head = idx.split("\n")[0];
  const extra = head.split(",").map((h) => ({ id: "2099-01-01_release_release-v9-99-00", date: "2099-01-01", version: "v9.99.00", kind: "release", path: "v9.99.00/x" }[h] || "")).join(",");
  const fake = Object.assign({}, base, { text: (p) => (p === "results/index.csv" ? idx.replace(/\n/, "\n" + extra + "\n") : base.text(p)) });
  const seen = TR.parseCsv(frozenReader(fake, FROZEN).text("results/index.csv")).map((r) => r.id);
  check("frozen back-fill: a release run filed later (v9.99.00) is left out; every earlier row is kept", !seen.includes("2099-01-01_release_release-v9-99-00") &&
    seen.length === TR.parseCsv(idx).filter((r) => !(r.kind === "release" && TR.verCmp(TR.versionOfId(r.id), FROZEN) > 0) && !(r.kind === "same" && TR.verCmp(r.version, FROZEN) > 0)).length); }
check("back-fill: no release run couldn't be read", t.unread.length === 0, JSON.stringify(t.unread));
const names = vs.map((p) => p.version);
check("back-fill: no version twice", new Set(names).size === names.length, names.join(" "));
// The index.csv trap: v3.15.00's run is filed under v3.16.00 and v3.19.00's under v3.20.00 (folder, index.csv and run.json).
const byV = Object.fromEntries(vs.map((p) => [p.version, p]));
check("back-fill: v3.15.00 is its own point, from release-v3-15-00 (filed under v3.16.00)", byV["v3.15.00"] && /release-v3-15-00$/.test(byV["v3.15.00"].id), byV["v3.15.00"] && byV["v3.15.00"].id);
check("back-fill: v3.16.00 is its own point, from release-v3-16-00", byV["v3.16.00"] && /release-v3-16-00$/.test(byV["v3.16.00"].id));
check("back-fill: v3.19.00 is its own point, from release-v3-19-00 (filed under v3.20.00)", byV["v3.19.00"] && /release-v3-19-00$/.test(byV["v3.19.00"].id));
check("back-fill: v3.20.00 is its own point, from release-v3-20-00", byV["v3.20.00"] && /release-v3-20-00$/.test(byV["v3.20.00"].id));
check("back-fill: the versions are in merge order", names.every((v, i) => !i || TR.verCmp(names[i - 1], v) < 0), names.join(" "));
check("back-fill: one row per version and format (5v5 and 7v7 in every run so far)", real.every((p) => p.formats["5v5"] && p.formats["7v7"] && Object.keys(p.formats).length === 2));
check("back-fill: the formats come from the games (5v5, 7v7)", t.formats.join(",") === "5v5,7v7", t.formats.join(","));

/** The key table of a run's SUMMARY.md: per format, the shares as printed. */
function summaryRows(md) {
  const out = {};
  for (const line of String(md).split("\n")) {
    const m = /^\|\s*(\d+v\d+):[^|]*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*([\d.]+)%\s*\|\s*([\d.]+)%\s*\|\s*([\d.]+)%\s*\|\s*([\d.]+)%\s*\|\s*([\d.]+)%\s*\|\s*([\d.]+)\s*\|\s*([\d.]+%|-)\s*\|/.exec(line);
    if (!m) continue;
    const g = Number(m[2]);
    out[m[1]] = { games: g, ko: (Number(m[3]) + Number(m[4])) / g, tiebreak: (Number(m[5]) + Number(m[6])) / g, draw: Number(m[7]) / g,
      holder_ko: m[8], pull_ko: m[9], tko: m[10], turn_limit: m[11], pull: m[12], avg_turn: Number(m[13]), first_mover: m[14] };
  }
  return out;
}
const p1 = (x) => (x == null ? "-" : (100 * x).toFixed(1));
function matchesSummary(p) {
  const md = fs.readFileSync(path.join(TOP, "results", p.path, "SUMMARY.md"), "utf8");
  const s = summaryRows(md);
  const bad = [];
  for (const f of Object.keys(p.formats)) {
    const a = p.formats[f], b = s[f];
    if (!b) { bad.push(`${f}: no row in SUMMARY.md`); continue; }
    if (a.games !== b.games) bad.push(`${f} games ${a.games} vs ${b.games}`);
    for (const k of ["ko", "tiebreak", "draw"]) if (Math.abs(a[k] - b[k]) > 1e-9) bad.push(`${f} ${k} ${a[k]} vs ${b[k]}`);
    for (const k of ["holder_ko", "pull_ko", "tko", "turn_limit", "pull"]) if (p1(a[k]) !== b[k]) bad.push(`${f} ${k} ${p1(a[k])} vs ${b[k]}`);
    if (Math.abs(a.avg_turn - b.avg_turn) > 0.006) bad.push(`${f} avg turn ${a.avg_turn} vs ${b.avg_turn}`);
    if (`${p1(a.first_mover)}%` !== b.first_mover) bad.push(`${f} first mover ${p1(a.first_mover)}% vs ${b.first_mover}`);
  }
  return bad;
}
for (const v of ["v3.05.02", "v3.15.00", "v3.21.00"]) {
  const bad = byV[v] ? matchesSummary(byV[v]) : ["missing"];
  check(`spot-check: ${v}'s numbers equal its SUMMARY.md key table`, !bad.length, bad.join("; "));
}
const allBad = real.flatMap((p) => matchesSummary(p).map((x) => `${p.version} ${x}`));
check("every release run's numbers equal its SUMMARY.md key table", !allBad.length, allBad.slice(0, 5).join("; "));
check("v3.21.00 by hand: 5v5 26.4% on the turn limit, first mover 42.4%; 7v7 14.6%, 48.1%",
  byV["v3.21.00"] && byV["v3.21.00"].formats["5v5"].turn_limit === 0.264 && byV["v3.21.00"].formats["5v5"].first_mover === 0.4239 &&
  byV["v3.21.00"].formats["7v7"].turn_limit === 0.146 && byV["v3.21.00"].formats["7v7"].first_mover === 0.4813);
check("worst bot side-turn in ms = the run's tables/timing.csv (v3.21.00: 897 and 3318 ms)", byV["v3.21.00"] && byV["v3.21.00"].formats["5v5"].ms_worst === 897 && byV["v3.21.00"].formats["7v7"].ms_worst === 3318);
check("the version facts come from the changelog: v3.15.00 is Build 20, merged 22 Nov, Brief 022", byV["v3.15.00"] && byV["v3.15.00"].build === 20 && byV["v3.15.00"].date === "2026-11-22" && byV["v3.15.00"].brief === "022",
  byV["v3.15.00"] && JSON.stringify([byV["v3.15.00"].build, byV["v3.15.00"].date, byV["v3.15.00"].brief]));
check("the Editor's check: 7v7 turn limit drops from about 45% to about 12% at v3.15.00, marked Brain 8 and \"game changed\"",
  byV["v3.15.00"].change.brain === "Brain 8" && byV["v3.14.01"].formats["7v7"].turn_limit > 0.42 && byV["v3.15.00"].formats["7v7"].turn_limit < 0.14 && TR.verdictOf(byV["v3.15.00"], "7v7", "turn_limit").word === "game changed");
check("the Editor's check: 5v5 drops from about 43% to about 22–26% at v3.19.00, marked rule set v3.10 and \"game changed\"",
  byV["v3.19.00"].change.rules === "v3.10" && byV["v3.18.00"].formats["5v5"].turn_limit > 0.42 && byV["v3.19.00"].formats["5v5"].turn_limit < 0.27 && TR.verdictOf(byV["v3.19.00"], "5v5", "turn_limit").word === "game changed");

// ---------- 2. A "same games as" version ----------
check("v3.20.02 (same games as v3.20.01) copies v3.20.01's numbers, is marked, and is not judged on its own", byV["v3.20.02"] && byV["v3.20.02"].same === "v3.20.01" &&
  JSON.stringify(byV["v3.20.02"].formats) === JSON.stringify(byV["v3.20.01"].formats) && Object.keys(byV["v3.20.02"].j).length === 0);

// ---------- 2b. Stretches (Brief 037-2) ----------
const st5 = t.stretches["5v5"], st7 = t.stretches["7v7"];
const starts = vs.filter((p, i) => i && (p.rules !== vs[i - 1].rules || p.brain !== vs[i - 1].brain)).map((p) => p.version);
check("stretches split at every rule-set or brain change, and only there", JSON.stringify(st5.slice(1).map((s) => s.from)) === JSON.stringify(starts) && JSON.stringify(st7.map((s) => s.from)) === JSON.stringify(st5.map((s) => s.from)),
  `${st5.map((s) => s.from).join(" ")} vs changes at ${starts.join(" ")}`);
check("every stretch keeps one rule set and one brain", t.stretches["5v5"].every((s) => vs.filter((p) => TR.verCmp(p.version, s.from) >= 0 && TR.verCmp(p.version, s.to) <= 0).every((p) => p.rules === s.rules && p.brain === s.brain)));
const last5 = st5[st5.length - 1];
check("a same-games version joins its stretch with no games (v3.19.00–v3.22.00: 6 versions, 4 runs)", last5.from === "v3.19.00" && TR.verCmp(last5.to, "v3.22.00") >= 0 && last5.versions - last5.runs >= 2, JSON.stringify(last5).slice(0, 200));
check("the 5v5 wobble 25.9% → 21.6% → 26.5% (v3.19.00 to v3.20.01, one stretch): no version marked on the turn limit",
  ["v3.19.00", "v3.20.00", "v3.20.01"].every((v) => byV[v].j["5v5"].turn_limit && !byV[v].j["5v5"].turn_limit.mark) && TR.verdictOf(byV["v3.20.00"], "5v5", "turn_limit").word === "within the stretch" && TR.verdictOf(byV["v3.20.01"], "5v5", "turn_limit").word === "within the stretch",
  ["v3.19.00", "v3.20.00", "v3.20.01"].map((v) => JSON.stringify(byV[v].j["5v5"].turn_limit)).join(" "));
check("7v7 at v3.19.00 (rule set v3.10, no clear step on the turn limit) is not marked", TR.verdictOf(byV["v3.19.00"], "7v7", "turn_limit").word === "new stretch, no clear step");
check("each stretch of two or more runs carries its pooled average and band for the charts", st5.filter((s) => s.runs > 1).every((s) => s.pooled.turn_limit.value > 0 && s.pooled.turn_limit.band > 0));

// A small synthetic set: two runs, a same-games version between them, and a rule-set change.
function games(rows, cols) {
  const head = cols || ["seed", "rules", "format", "brain_n", "turns", "end", "turn_limit", "decisive", "pulls", "a_result", "first_won", "bot_turns", "bot_ms", "bot_ms_max_turn"];
  return head.join(",") + "\n" + rows.map((r) => head.map((h) => (r[h] === undefined ? "" : r[h])).join(",")).join("\n") + "\n";
}
function mk(n, tl, rules) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const lim = i < tl;
    rows.push({ seed: i, rules, format: "blitz5", brain_n: "brain8", turns: lim ? 25 : 12, end: lim ? "tiebreak_win" : "pull_ko", turn_limit: lim ? 1 : 0, decisive: lim ? 0 : 1, pulls: lim ? 0 : 1,
      a_result: lim ? "win_tiebreak" : i % 2 ? "win" : "loss", first_won: lim ? "" : i % 3 ? 1 : 0, bot_turns: 40, bot_ms: 400 + i, bot_ms_max_turn: 50 + i });
  }
  return rows;
}
const run = (id, n, tl, rules, cols) => ({ id, path: `x/${id}`, run: { settings: { matchups: [{ rules, a: "brain8", format: "blitz5" }] } }, games: games(mk(n, tl, rules), cols) });
const syn = TR.buildTrends([
  run("2026-01-01_release_release-v1-00-00", 1000, 265, "v3.9"),
  run("2026-01-02_release_release-v1-01-00", 1000, 132, "v3.9"),
  run("2026-01-04_release_release-v1-02-01", 1000, 140, "v3.10", ["seed", "rules", "format", "brain_n", "turns", "end", "turn_limit", "decisive", "pulls", "a_result", "first_won"])
], [{ version: "v1.02.00", as: "v1.01.00" }], new Map());
const sv = Object.fromEntries(syn.versions.map((p) => [p.version, p]));
check("synthetic: the same-games version copies the earlier numbers and is marked", sv["v1.02.00"] && sv["v1.02.00"].same === "v1.01.00" && sv["v1.02.00"].formats["5v5"].turn_limit === 0.132);
check("synthetic: a 26.5% → 13.2% drop at a new rule set, one version in the new stretch: \"first version of a new stretch\"", /first version of a new stretch/.test(TR.verdictOf(sv["v1.02.01"], "5v5", "turn_limit").word));
check("synthetic: the stretch before it (v1.00.00 to v1.02.00) is one stretch with a same-games version", syn.stretches["5v5"][0].versions === 3 && syn.stretches["5v5"][0].runs === 2);

// Made-up stretches: four versions with the last 5 standard errors out; three in a row each about 1.7 out; alternating.
function share(id, k, rules) { return run(id, 1000, k, rules || "v3.9"); }
const stretchOf = (ks, rules) => TR.buildTrends(ks.map((k, i) => share(`2026-02-0${i + 1}_release_release-v2-0${i}-00`, k, rules)), [], new Map());
const pick = (tt, v) => tt.versions.find((p) => p.version === v);
{ const tt = stretchOf([250, 250, 250, 330]);
  const v = TR.verdictOf(pick(tt, "v2.03.00"), "5v5", "turn_limit");
  check("made up: the last of four versions, 5 standard errors out, is marked \"outside the stretch\"", v && v.word === "outside the stretch" && v.marked && Math.abs(pick(tt, "v2.03.00").j["5v5"].turn_limit.z) > 4.5, JSON.stringify(pick(tt, "v2.03.00").j["5v5"].turn_limit));
  check("made up: the other three are within the stretch", ["v2.00.00", "v2.01.00", "v2.02.00"].every((x) => !TR.verdictOf(pick(tt, x), "5v5", "turn_limit").marked)); }
{ const tt = stretchOf([250, 250, 250, 250, 290, 290, 290]);
  const z = ["v2.04.00", "v2.05.00", "v2.06.00"].map((x) => pick(tt, x).j["5v5"].turn_limit);
  check("made up: three in a row each about 1.5 standard errors the same way are marked \"drifting\"", z.every((j) => j.mark === "drifting" && j.z > 1.5 && j.z < 3), JSON.stringify(z));
  check("made up: the versions before the drift are not marked", ["v2.00.00", "v2.01.00", "v2.02.00", "v2.03.00"].every((x) => !pick(tt, x).j["5v5"].turn_limit.mark)); }
{ const tt = stretchOf([250, 290, 250, 290, 250, 290, 250]);
  check("made up: alternating up and down is never marked", tt.versions.every((p) => !p.j["5v5"].turn_limit.mark), tt.versions.map((p) => p.j["5v5"].turn_limit.z).join(" ")); }
{ const tt = stretchOf([250]);
  check("made up: a stretch of one version has nothing to judge against: no mark", pick(tt, "v2.00.00").j["5v5"].turn_limit === null && TR.verdictOf(pick(tt, "v2.00.00"), "5v5", "turn_limit") === null); }


// The bot's side-turn (Brief 037-2): an older run without histograms, then two with them.
{ const ST = require("../lab/sideturn.js");
  const COLS = ["seed", "rules", "format", "brain_n", "turns", "end", "turn_limit", "decisive", "pulls", "a_result", "first_won", "bot_turns", "bot_ms", "bot_ms_max_turn", "bot_positions", "bot_positions_max_turn"];
  const botRun = (id, hist) => {
    const rows = mk(200, 50, "v3.10").map((r, i) => {
      const per = [10, 40, 90, 300, 2000 + i];
      return Object.assign(r, { bot_positions: per.reduce((x, y) => x + y, 0), bot_positions_max_turn: hist ? Math.max(...per) : 5000 },
        hist ? { bot_pos_hist: ST.encode(per), bot_ms_hist: ST.encode(per.map((x) => x / 10)) } : {});
    });
    return { id, path: `x/${id}`, run: { settings: { matchups: [{ rules: "v3.10", a: "brain8", format: "blitz5" }] } }, games: games(rows, hist ? COLS.concat(["bot_pos_hist", "bot_ms_hist"]) : COLS) };
  };
  const old = botRun("2026-03-01_release_release-v4-00-00", false);
  const withHist = (id) => botRun(id, true);
  const bt = TR.buildTrends([old, withHist("2026-03-02_release_release-v4-01-00"), withHist("2026-03-03_release_release-v4-02-00")], [], new Map());
  const bv = Object.fromEntries(bt.versions.map((p) => [p.version, p]));
  check("bot turn: an older run without histograms has no median or 95th (a gap), but keeps its worst", bv["v4.00.00"].formats["5v5"].pos_median === null && bv["v4.00.00"].formats["5v5"].pos_p95 === null && bv["v4.00.00"].formats["5v5"].pos_worst === 5000);
  check("bot turn: median and 95th of every side-turn from the histograms (90 and about 2,000 positions)", near(bv["v4.01.00"].formats["5v5"].pos_median, 90) && bv["v4.01.00"].formats["5v5"].pos_p95 > 1900 && bv["v4.01.00"].formats["5v5"].pos_p95 < 2300,
    JSON.stringify([bv["v4.01.00"].formats["5v5"].pos_median, bv["v4.01.00"].formats["5v5"].pos_p95]));
  check("bot turn: where each line starts is recorded (median from v4.01.00, worst from v4.00.00)", bt.since.pos_median === "v4.01.00" && bt.since.pos_worst === "v4.00.00");
  check("bot turn: the median is judged within its stretch; the worst and the milliseconds never are", bv["v4.02.00"].j["5v5"].pos_median && !bv["v4.02.00"].j["5v5"].pos_median.mark && bv["v4.02.00"].j["5v5"].pos_worst === undefined && bv["v4.02.00"].j["5v5"].ms_median === undefined);
  check("the real back-fill: no median yet, worst positions from v3.11.00 (Brief 019)", t.since.pos_median === null && t.since.pos_worst === "v3.11.00");
}

// ---------- 3. Real or noise ----------
const a = TR.realOrNoise(0.265, 1000, 0.132, 1000), b2 = TR.realOrNoise(0.265, 1000, 0.249, 1000);
check("real or noise: 26.5% against 13.2% on 1,000 each → real", a.real === true, JSON.stringify(a));
check("real or noise: 26.5% against 24.9% on 1,000 each → noise", b2.real === false, JSON.stringify(b2));
check("real or noise: 2 standard errors is about 4 points at 25% and 3 at 10%", Math.abs(2 * TR.realOrNoise(0.25, 1000, 0.25, 1000).se - 0.039) < 0.001 && Math.abs(2 * TR.realOrNoise(0.1, 1000, 0.1, 1000).se - 0.027) < 0.001);
check("lab machine times and the worst side-turn are never judged", syn.versions.every((p) => !p.j["5v5"] || (p.j["5v5"].ms_worst === undefined && p.j["5v5"].pos_worst === undefined)));

// ---------- 4. A missing column is a gap, never 0 ----------
check("synthetic: a run without bot timing has a gap (null), not 0", sv["v1.02.01"].formats["5v5"].ms_worst === null && sv["v1.02.01"].formats["5v5"].pos_median === null);
check("back-fill: v3.05.02 (before the stall measure) has no first contact turn: a gap, not 0", byV["v3.05.02"].formats["5v5"].first_contact === null && byV["v3.09.01"].formats["5v5"].first_contact > 0);
// ---------- 5. Brief 044: the page draws the three indicators ----------
const synPage = P.renderApp({ trends: syn }, { tab: "trends" });
check("synthetic: the minor data points show a gap as a dash (v1.02.01 has no bot timing)", (() => {
  const h = P.renderMinor(syn, { minorV: "v1.02.01" });
  return /data-row="ms_p95"[^]*?<td class="num">–<\/td>/.test(h) && !/>0\.00 s</.test(h);
})());
check("synthetic: the stalls chart draws no dot for a gap and no zero", (() => {
  const gap = Object.assign({}, syn, { versions: syn.versions.map((p) => Object.assign({}, p, { ind: { "5v5": Object.assign({}, p.ind["5v5"], { stalls: Object.assign({}, p.ind["5v5"].stalls, { value: p.version === "v1.01.00" ? null : p.ind["5v5"].stalls.value }) }) } })) });
  const c = P.chartSvg(gap, "stalls", "desktop", null);
  return /d="M[\d.]+ [\d.]+ M/.test(c) || (c.match(/<path class="ln"/g) || []).length === 1;
})());
check("synthetic: a rule-set change is a marker on the chart, labelled v3.10", (() => { const c = P.chartSvg(syn, "stalls", "desktop", null); return /class="mk"/.test(c) && />v3\.10<\/text>/.test(c); })());
check("synthetic: the phone chart has the marker but no marker labels", (() => { const c = P.chartSvg(syn, "stalls", "phone", null); return /class="mk"/.test(c) && !/class="mkt"/.test(c); })());
const fullPage = P.renderApp({ trends: t }, { tab: "trends" });
check("the real data: Brain 8 and v3.10 are markers on the stalls chart", (() => { const c = P.chartSvg(t, "stalls", "desktop", null); return />Brain 8<\/text>/.test(c) && />v3\.10<\/text>/.test(c); })());
check("the Trends tab: the top strip, three indicator cards in order (Stalls, Fairness, Bot speed) and the minor data points",
  /Latest · v3\.21\.00/.test(fullPage) && (fullPage.match(/class="card icard"/g) || []).length === 3 &&
  fullPage.indexOf('data-ind="stalls"') < fullPage.indexOf('data-ind="fairness"') && fullPage.indexOf('data-ind="fairness"') < fullPage.indexOf('data-ind="speed"') && /Minor data points/.test(fullPage));
check("the old Trends parts are gone: no tiles, no five old charts, no every-version table", !/class="tile/.test(fullPage) && !/Every version/.test(fullPage) && !/class="chartbox"/.test(fullPage));
check("the top strip's note counts the runs of the latest stretch", /this stretch has \d+ runs? so far/.test(fullPage));

// ---------- 6. The tab switch, #trends ----------
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "status-tab-036.json"), "utf8"));
const nowStatus = P.renderApp(Object.assign({ trends: t }, fixture), {});
check("the tab switch shows Status and Trends, Status chosen by default", /<a href="#status" class="tab on" aria-current="page">Status<\/a><a href="#trends" class="tab">Trends<\/a>/.test(nowStatus));

/** The page's own script in a sandbox with a fake browser at a given address. Returns what it drew. */
function boot(hash, data) {
  const html = B.renderHtml({ text: "", sections: [], updated: "x", view: {} }, data);
  const script = html.split("<script>")[1].split("</script>")[0];
  const app = { innerHTML: "" };
  const listeners = {};
  const doc = {
    getElementById: (id) => (id === "app" ? app : id === "board-data" ? { textContent: JSON.stringify(data) } : null),
    addEventListener: () => {}, visibilityState: "visible"
  };
  const win = { location: { hash }, localStorage: null, addEventListener: (k, f) => { listeners[k] = f; }, scrollTo: () => {}, fetch: () => Promise.reject(new Error("no")) };
  const ctx = { Promise, setTimeout, setInterval: () => 0, JSON, Date, Math, String, Number, Object, Array, RegExp, Error, document: doc, window: win };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(script.replace(/\}\)\(this\);\s*$/, "})(self);"), ctx);
  return { app, win, listeners };
}
const data = Object.assign({ trends: t }, fixture);
const atTrends = boot("#trends", data);
check("#trends opens the Trends tab", /class="tab on" aria-current="page">Trends</.test(atTrends.app.innerHTML) && /Minor data points/.test(atTrends.app.innerHTML) && !/class="sboard"/.test(atTrends.app.innerHTML));
const atStatus = boot("", data);
check("no address opens the Status tab", /class="tab on" aria-current="page">Status</.test(atStatus.app.innerHTML) && /class="sboard"/.test(atStatus.app.innerHTML));
atStatus.win.location.hash = "#trends"; atStatus.listeners.hashchange();
check("tapping Trends (the address changes to #trends) switches the tab", /Minor data points/.test(atStatus.app.innerHTML));
check("the page drawn before any script runs is the Status tab", /class="tab on" aria-current="page">Status</.test(B.renderHtml({ text: "", sections: [], updated: "x", view: {} }, data)));
check("every text from the results is escaped", !/<script>alert/.test(P.renderApp({ trends: Object.assign({}, syn, { versions: syn.versions.map((p) => Object.assign({}, p, { rules: "<script>alert(1)</script>" })) }) }, { tab: "trends" })));
check("no trends yet: the tab says so", /No release runs/.test(P.renderApp({}, { tab: "trends" })));

// ---------- 6b. Brief 044: verdicts, targets, the holder measures, the x axis ----------
{ const S = TR.TARGETS.stalls, F = TR.TARGETS.fairness, V = TR.TARGETS.speed;
  const w = (spec, v, m) => { const x = TR.indicatorVerdict(spec, v, m); return x ? x.word : null; };
  check("targets.json: stalls 10% in 0–15%, fairness 50% in 45–55%, bot speed ceiling 10 s and median 3 s", S.target === 0.1 && S.zone[0] === 0 && S.zone[1] === 0.15 &&
    F.target === 0.5 && F.zone[0] === 0.45 && F.zone[1] === 0.55 && V.ceiling_ms === 10000 && V.median_ceiling_ms === 3000);
  check("verdict edges, stalls: 0.15 in zone, 0.1501 above, 0 in zone", w(S, 0.15) === "In zone" && w(S, 0.1501) === "Above" && w(S, 0) === "In zone");
  check("verdict edges, fairness: 0.45 and 0.55 in zone, 0.4499 below, 0.5501 above", w(F, 0.45) === "In zone" && w(F, 0.55) === "In zone" && w(F, 0.4499) === "Below" && w(F, 0.5501) === "Above");
  check("verdict edges, bot speed: 10,000 ms under, 10,001 over; median 3,000 under, 3,001 over", w(V, 10000, 100) === "Under" && w(V, 10001, 100) === "Over" && w(V, 500, 3000) === "Under" && w(V, 500, 3001) === "Over");
  check("every verdict carries its full label for screen readers", TR.indicatorVerdict(S, 0.2).full === "Above the good zone" && TR.indicatorVerdict(F, 0.3).full === "Below the good zone" &&
    TR.indicatorVerdict(S, 0.1).full === "In the good zone" && TR.indicatorVerdict(V, 1).full === "Under the ceiling" && TR.indicatorVerdict(V, 20000).full === "Over the ceiling");
  check("no number, no verdict", TR.indicatorVerdict(S, null) === null && TR.indicatorVerdict(V, null, 5) === null); }
{ // Stalls and Fairness are judged on the stretch's pooled share: two runs of one stretch, 140 and 170 of 1,000 → 15.5%: above.
  const two = TR.buildTrends([run("2026-05-01_release_release-v5-00-00", 1000, 140, "v3.9"), run("2026-05-02_release_release-v5-01-00", 1000, 170, "v3.9")], [], new Map());
  const p2 = two.versions[1], o = p2.ind["5v5"].stalls;
  check("Stalls are judged on the pooled stretch (14.0% and 17.0% → 15.5%: Above), the value shown is the version's own", o.value === 0.17 && o.pooled === 0.155 && o.runs === 2 && o.verdict.word === "Above",
    JSON.stringify(o));
  check("the first version of the stretch is judged on itself (14.0%: In zone)", two.versions[0].ind["5v5"].stalls.verdict.word === "In zone"); }
{ const all = TR.gather(TR.fileReader(TOP), history);
  const v4 = all.versions.find((p) => p.version === "v4.01.00");
  const want = { "5v5": [0.697, 0.411, 0.001], "7v7": [0.681, 0.332, 0.001], "9v9": [0.568, 0.276, 0.002], "13v13": [0.612, 0.366, 0.001] };
  const bad = v4 ? Object.keys(want).filter((f) => {
    const x = v4.formats[f]; if (!x) return true;
    // As the page shows them (one decimal), from the stored numbers.
    return [x.holder_left, x.holder_lost_after, x.holder_fell_off].some((v, i) => (Math.round(v * 1000) / 10).toFixed(1) !== (want[f][i] * 100).toFixed(1));
  }) : ["no v4.01.00"];
  check("holder measures at v4.01.00: 5v5 69.7/41.1/0.1%, 7v7 68.1/33.2/0.1%, 9v9 56.8/27.6/0.2%, 13v13 61.2/36.6/0.1%", !bad.length,
    bad.map((f) => v4 && v4.formats[f] ? `${f} ${[v4.formats[f].holder_left, v4.formats[f].holder_lost_after, v4.formats[f].holder_fell_off].join("/")}` : f).join("; "));
  check("runs before v3.25.00 have no holder numbers (a gap, not 0)", all.versions.filter((p) => TR.verCmp(p.version, "v3.25.00") < 0).every((p) => Object.values(p.formats).every((x) => x.holder_left === null)));
  check("every existing measure key is kept (KO/TKO wins stays in the data)", ["ko", "tiebreak", "draw", "holder_ko", "pull_ko", "tko", "turn_limit", "pull", "avg_turn", "first_mover", "first_contact", "pos_median", "pos_p95", "pos_worst", "ms_median", "ms_p95", "ms_worst"]
    .every((k) => all.measures.some((m) => m.key === k)) && v4.formats["5v5"].ko != null);
  check("v4.01.00's speed at 9v9: slowest 2.1 s, median 0.03 s, Under", v4.ind["9v9"].speed.verdict.word === "Under" && P.secText(v4.ind["9v9"].speed.value) === "2.1 s" && P.secText(v4.ind["9v9"].speed.median, true) === "0.03 s"); }
{ const xs = P.xVersions(t), sames = t.versions.filter((p) => p.same);
  const c = P.chartSvg(t, "stalls", "desktop", null);
  check("x axis: one point per version with its own release run; same-games versions are skipped", sames.length >= 2 && xs.length === t.versions.length - sames.length &&
    xs.every((p) => !p.same) && Number((/data-n="(\d+)"/.exec(c) || [])[1]) === xs.length && (c.match(/class="hit"/g) || []).length === xs.length);
  check("x axis: the first version and the latest (bold) are labelled", c.includes(">" + xs[0].version + "</text>") && new RegExp('class="ax axl"[^>]*>' + xs[xs.length - 1].version.replace(/\./g, "\\.")).test(c)); }

// ---------- 7. BOARD.md's TRENDS section ----------
const facts = { now: "2026-12-02T08:40:00Z", main: { game: "v3.21.00" }, nightly: null, results: [], flags: [], briefs: [], prs: [], chats: [] };
const without = B.buildBoard(facts), withT = B.buildBoard(Object.assign({ trends: t }, facts));
const tsec = withT.sections.find((s) => s.title.startsWith("TRENDS"));
check("BOARD.md has a TRENDS section of at most four lines", tsec && tsec.lines.length >= 1 && tsec.lines.length <= 4, tsec && tsec.lines.map((l) => l.text).join(" | "));
check("TRENDS (Brief 044): per format, the latest release run's stalls, fairness and bot speed with their verdict words", tsec && /^5v5 v3\.21\.00: stalls [\d.]+% (In zone|Above|Below) · fairness [\d.]+% (In zone|Above|Below) · bot speed [\d.]+ s (Under|Over)$/.test(tsec.lines[0].text), tsec && tsec.lines[0].text);
check("BOARD.md's other sections are unchanged", withT.sections.filter((s) => !s.title.startsWith("TRENDS")).map((s) => JSON.stringify(s)).join() === without.sections.map((s) => JSON.stringify(s)).join());
check("BOARD.md stays under its size limit", Buffer.byteLength(withT.text) <= B.LIMITS.maxBytes, `${Buffer.byteLength(withT.text)} bytes`);
check("board.json carries the trends for the page", B.boardJson(withT, {}).trends === t);

console.log(fails ? `\n${fails} check(s) failed` : "\nAll trends checks passed");
process.exit(fails ? 1 : 0);

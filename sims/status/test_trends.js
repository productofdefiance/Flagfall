#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for the Trends tab (Brief 037), no network: the back-fill from the release runs in results/, the "same games"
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
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };

// ---------- 1. The back-fill from results/ ----------
let history = [];
try { history = require("../../tools/stamp-version.js").countAt(TOP, "HEAD", "HEAD").history; } catch (e) { history = []; }
const t = TR.gather(TR.fileReader(TOP), history);
const vs = t.versions;
const real = vs.filter((p) => !p.same);
check("back-fill: at least the 20 release runs filed by 2 Dec (v3.05.02 to v3.21.00)", real.length >= 20, `${real.length} runs`);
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
check("worst bot side-turn = the run's tables/timing.csv (v3.21.00: 897 and 3318 ms)", byV["v3.21.00"] && byV["v3.21.00"].formats["5v5"].bot_worst === 897 && byV["v3.21.00"].formats["7v7"].bot_worst === 3318);
check("the version facts come from the changelog: v3.15.00 is Build 20, merged 22 Nov, Brief 022", byV["v3.15.00"] && byV["v3.15.00"].build === 20 && byV["v3.15.00"].date === "2026-11-22" && byV["v3.15.00"].brief === "022",
  byV["v3.15.00"] && JSON.stringify([byV["v3.15.00"].build, byV["v3.15.00"].date, byV["v3.15.00"].brief]));
check("the Editor's check: 7v7 turn limit drops from about 45% to about 12% at v3.15.00, marked Brain 8",
  byV["v3.15.00"].change.brain === "Brain 8" && byV["v3.14.01"].formats["7v7"].turn_limit > 0.42 && byV["v3.15.00"].formats["7v7"].turn_limit < 0.14 && byV["v3.15.00"].d["7v7"].crossed);
check("the Editor's check: 5v5 drops from about 43% to about 22–26% at v3.19.00, marked rule set v3.10",
  byV["v3.19.00"].change.rules === "v3.10" && byV["v3.18.00"].formats["5v5"].turn_limit > 0.42 && byV["v3.19.00"].formats["5v5"].turn_limit < 0.27);

// ---------- 2. A "same games as" version ----------
check("v3.20.02 (same games as v3.20.01) copies v3.20.01's numbers and is marked", byV["v3.20.02"] && byV["v3.20.02"].same === "v3.20.01" &&
  JSON.stringify(byV["v3.20.02"].formats) === JSON.stringify(byV["v3.20.01"].formats) && Object.keys(byV["v3.20.02"].d).length === 0);
check("the version after it is compared with the last real run (v3.21.00 against v3.20.01)", byV["v3.21.00"].d["5v5"].from === "v3.20.01");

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
check("synthetic: a 26.5% → 13.2% drop on 1,000 games each is real", sv["v1.01.00"].d["5v5"].turn_limit.real === true && sv["v1.01.00"].d["5v5"].turn_limit.diff === -0.133);

// ---------- 3. Real or noise ----------
const a = TR.realOrNoise(0.265, 1000, 0.132, 1000), b2 = TR.realOrNoise(0.265, 1000, 0.249, 1000);
check("real or noise: 26.5% against 13.2% on 1,000 each → real", a.real === true, JSON.stringify(a));
check("real or noise: 26.5% against 24.9% on 1,000 each → noise", b2.real === false, JSON.stringify(b2));
check("real or noise: 2 standard errors is about 4 points at 25% and 3 at 10%", Math.abs(2 * TR.realOrNoise(0.25, 1000, 0.25, 1000).se - 0.039) < 0.001 && Math.abs(2 * TR.realOrNoise(0.1, 1000, 0.1, 1000).se - 0.027) < 0.001);
check("real or noise: lab machine times get no noise test", sv["v1.01.00"].d["5v5"].bot_worst.real === null);

// ---------- 4. A missing column is a gap, never 0 ----------
check("synthetic: a run without bot timing has a gap (null), not 0", sv["v1.02.01"].formats["5v5"].bot_worst === null && sv["v1.02.01"].formats["5v5"].bot_median === null);
check("back-fill: v3.05.02 (before the stall measure) has no first contact turn: a gap, not 0", byV["v3.05.02"].formats["5v5"].first_contact === null && byV["v3.09.01"].formats["5v5"].first_contact > 0);
const synData = { trends: syn };
const synPage = P.renderApp(synData, { tab: "trends" });
const synRow = (synPage.split('data-version="v1.02.01"')[1] || "").split("</tr>")[0];
check("the table shows the gap as a dash", /<td class="num">–<\/td>/.test(synRow) && !/>0 ms</.test(synRow), synRow.slice(0, 300));
const worstChart = P.renderChart(syn, "bot_worst");
check("the chart draws no dot for the gap", !/v1\.02\.01 · 5v5/.test(worstChart) && /v1\.01\.00 · 5v5/.test(worstChart));

// ---------- 5. A rule-set change is marked on the chart and the table ----------
check("synthetic: the rule-set change is recorded at v1.02.01", sv["v1.02.01"].change.rules === "v3.10" && sv["v1.02.01"].d["5v5"].crossed === true && sv["v1.01.00"].change.rules === null);
const tlChart = P.renderChart(syn, "turn_limit");
check("the chart marks the rule-set change (a marker line labelled v3.10)", /class="mk"/.test(tlChart) && />v3\.10<\/text>/.test(tlChart));
check("the line across the change is dotted (a different game, not drift)", /stroke-dasharray="1.5 3"/.test(tlChart));
check("the table marks the rule-set change on that version", /data-change="rule set v3\.10"/.test((synPage.split('data-version="v1.02.01"')[1] || "").split("</tr>")[0]));
const fullPage = P.renderApp({ trends: t }, { tab: "trends" });
check("the real data: Brain 8 and v3.10 marked on the turn-limit chart", (() => { const c = P.renderChart(t, "turn_limit"); return />Brain 8<\/text>/.test(c) && />v3\.10<\/text>/.test(c); })());
check("the real data: the table marks v3.15.00 (Brain 8) and v3.19.00 (v3.10)", /data-version="v3.15.00"[^]*?data-change="Brain 8 default"/.test(fullPage) && /data-version="v3.19.00"[^]*?data-change="rule set v3.10"/.test(fullPage));
check("a version in the table links to its release run folder on GitHub", fullPage.includes('href="https://github.com/productofdefiance/Flagfall/tree/main/results/v3.16.00/2026-11-22_release_release-v3-15-00"'));
check("the Trends tab has four headline measures per format, four charts and the footnote", (fullPage.match(/class="tile[" ]/g) || []).length === 4 * t.formats.length &&
  (fullPage.match(/class="chartbox"/g) || []).length === 4 && /2 standard errors/.test(fullPage));
check("a real change across a new brain says the game changed there (v3.15.00, 7v7 turn limit)", /data-version="v3.15.00"[^]*?title="▼ 32\.5 since v3\.14\.01 · real · game changed"/.test(fullPage));

// ---------- 6. The tab switch, #trends, and the Status tab as it was ----------
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "status-tab-036.json"), "utf8"));
const before = fs.readFileSync(path.join(__dirname, "fixtures", "status-tab-036.html"), "utf8").replace(/\n$/, "");
const nav = /<nav class="tabs"[\s\S]*?<\/nav>/;
const nowStatus = P.renderApp(Object.assign({ trends: t }, fixture), {});
check("the Status tab is byte-identical to Brief 036's apart from the tab switch", nowStatus.replace(nav, "") === before,
  `lengths ${nowStatus.replace(nav, "").length} vs ${before.length}`);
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
check("#trends opens the Trends tab", /class="tab on" aria-current="page">Trends</.test(atTrends.app.innerHTML) && /Every version/.test(atTrends.app.innerHTML) && !/class="cols"/.test(atTrends.app.innerHTML));
const atStatus = boot("", data);
check("no address opens the Status tab", /class="tab on" aria-current="page">Status</.test(atStatus.app.innerHTML) && /class="cols"/.test(atStatus.app.innerHTML));
atStatus.win.location.hash = "#trends"; atStatus.listeners.hashchange();
check("tapping Trends (the address changes to #trends) switches the tab", /Every version/.test(atStatus.app.innerHTML));
check("the page drawn before any script runs is the Status tab", /class="tab on" aria-current="page">Status</.test(B.renderHtml({ text: "", sections: [], updated: "x", view: {} }, data)));
check("every text from the results is escaped", !/<script>alert/.test(P.renderApp({ trends: Object.assign({}, syn, { unread: [{ id: "<script>alert(1)</script>", why: "x" }] }) }, { tab: "trends" })));
check("no trends yet: the tab says so", /No release runs/.test(P.renderApp({}, { tab: "trends" })));

// ---------- 7. BOARD.md's TRENDS section ----------
const facts = { now: "2026-12-02T08:40:00Z", main: { game: "v3.21.00" }, nightly: null, results: [], flags: [], briefs: [], prs: [], chats: [] };
const without = B.buildBoard(facts), withT = B.buildBoard(Object.assign({ trends: t }, facts));
const tsec = withT.sections.find((s) => s.title.startsWith("TRENDS"));
check("BOARD.md has a TRENDS section of at most four lines", tsec && tsec.lines.length >= 1 && tsec.lines.length <= 4, tsec && tsec.lines.map((l) => l.text).join(" | "));
check("TRENDS: per format, the last three versions' turn-limit and first mover's shares", tsec && /^5v5 v3\.\d+\.\d+…v3\.\d+\.\d+: turn limit [\d.]+%.* → .* → .* · first mover /.test(tsec.lines[0].text), tsec && tsec.lines[0].text);
check("TRENDS: a real change is marked, and a same-games version says so", /\(real/.test(TR.boardLines(t).join("\n")) || /same games/.test(TR.boardLines(t).join("\n")));
check("BOARD.md's other sections are unchanged", withT.sections.filter((s) => !s.title.startsWith("TRENDS")).map((s) => JSON.stringify(s)).join() === without.sections.map((s) => JSON.stringify(s)).join());
check("BOARD.md stays under its size limit", Buffer.byteLength(withT.text) <= B.LIMITS.maxBytes, `${Buffer.byteLength(withT.text)} bytes`);
check("board.json carries the trends for the page", B.boardJson(withT, {}).trends === t);

console.log(fails ? `\n${fails} check(s) failed` : "\nAll trends checks passed");
process.exit(fails ? 1 : 0);

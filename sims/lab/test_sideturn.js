// @test job=rules quick=yes release=yes night=no
// Brief 037-2 checks: every bot side-turn as a histogram per game (sims/lab/sideturn.js, the timing measure's
// bot_pos_hist and bot_ms_hist), and tables/sideturn.csv from merge.js: median, 95th percentile and worst equal the ones
// worked out from every side-turn directly, within one bucket (2.2% either way); the old timing columns unchanged.
// node sims/lab/test_sideturn.js
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const root = path.join(__dirname, "..", "..");
const W = require(path.join(root, "board", "watch.js")), V = require(path.join(root, "board", "version.js"));
const Bot = require(path.join(root, "board", "bot.js"));
const { MEASURES } = require("./measures.js");
const ST = require("./sideturn.js");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } else console.log("  ok:", m); };
const near = (a, b) => b === 0 ? a === 0 : Math.abs(a - b) / b <= 0.0222;
/** Exact nearest-rank quantile of a list. */
function exact(list, p) { const s = list.slice().sort((a, b) => a - b); return s[Math.max(1, Math.ceil(p * s.length)) - 1]; }

// ---- the buckets ----
ok(ST.bucket(0) === "z" && ST.valueOf("z") === 0, "a side-turn of 0 is bucket z, read back as 0");
ok([1, 2, 3, 5, 7, 11, 13, 17, 19, 22].every((v) => Math.round(ST.valueOf(ST.bucket(v))) === v), "whole numbers under about 23 read back exactly");
{ let worst = 0; for (let v = 1; v < 5e6; v *= 1.013) worst = Math.max(worst, Math.abs(ST.valueOf(ST.bucket(v)) - v) / v);
  ok(worst <= 0.0222, `any value reads back within 2.2% (worst ${(100 * worst).toFixed(2)}%)`); }
ok(ST.encode([5, 5, 0, 300]) === "z:1 37:2 131:1", `a game's cell: "index:count" pairs, lowest first (got "${ST.encode([5, 5, 0, 300])}")`);
ok(ST.count(ST.sum(["37:2 z:1", "37:1 131:4"])) === 8 && ST.sum(["37:2", "37:1"]).get("37") === 3, "cells add up");

// ---- the timing measure on made-up side-turns ----
{ const fake = { stats5: { values: 0 } };
  const m = MEASURES.timing.make({ Bot: fake });
  const turns = [[10, 120], [40, 3], [7, 900], [250, 64000], [1, 0], [33, 5100]];   // [ms, positions] per side-turn
  turns.forEach(([ms, pos], i) => {
    const st = { turn: 1 + Math.floor(i / 2), toMove: i % 2 ? "S" : "N" };
    // two choices per side-turn, the work split between them
    fake.stats5.values += Math.floor(pos / 2); m.before(st, {}, ms / 2);
    fake.stats5.values += pos - Math.floor(pos / 2); m.before(st, {}, ms / 2);
  });
  const r = m.end({});
  ok(r.bot_turns === 6 && r.bot_ms === 341 && r.bot_ms_max_turn === 250 && r.bot_positions_max_turn === 64000, "the old timing columns count as before");
  const pos = ST.decode(r.bot_pos_hist), ms = ST.decode(r.bot_ms_hist);
  ok(ST.count(pos) === 6 && ST.count(ms) === 6, "one histogram entry per side-turn");
  for (const p of [0.5, 0.95]) {
    ok(near(ST.quantile(pos, p), exact(turns.map((t) => t[1]), p)), `positions ${p}: ${ST.quantile(pos, p).toFixed(1)} vs exact ${exact(turns.map((t) => t[1]), p)}`);
    ok(near(ST.quantile(ms, p), exact(turns.map((t) => t[0]), p)), `milliseconds ${p}: ${ST.quantile(ms, p).toFixed(1)} vs exact ${exact(turns.map((t) => t[0]), p)}`);
  }
}

// ---- real games: the lab's histogram against every side-turn counted directly ----
const specs = ["blitz5", "std7"].map((format, i) => ({ seed: `ST-${i}`, v: V.game || null, rules: "v3.10", format, n: "brain8", s: "brain8", mixN: "mixed", mixS: "mixed", first: "N" }));
const allExact = [], cells = [];
for (const spec of specs) {
  const m = MEASURES.timing.make({ Bot });
  const per = []; let key = "", last = Bot.stats5.values, cur = 0;
  W.playOut(spec, { before: (st, c, ms) => {
    m.before(st, c, ms);
    const k = st.turn + st.toMove; if (k !== key) { if (key) per.push(cur); key = k; cur = 0; }
    cur += Bot.stats5.values - last; last = Bot.stats5.values;
  } });
  if (key) per.push(cur);
  const r = m.end({});
  cells.push(r.bot_pos_hist); allExact.push(...per);
  ok(ST.count(ST.decode(r.bot_pos_hist)) === per.length && r.bot_turns === per.length, `${spec.format}: every side-turn is in the histogram (${per.length})`);
  ok(Math.max(...per) === r.bot_positions_max_turn, `${spec.format}: the worst side-turn is exact (${r.bot_positions_max_turn})`);
}
{ const all = ST.sum(cells);
  for (const p of [0.5, 0.95]) ok(near(ST.quantile(all, p), exact(allExact, p)), `both games, positions ${p}: ${ST.quantile(all, p).toFixed(1)} vs exact ${exact(allExact, p)} (within one bucket)`); }

// ---- merge.js writes tables/sideturn.csv, and leaves timing.csv's columns as they were ----
if (V.game) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sideturn-"));
  const order = { id: "sideturn-check", kind: "experiment", question: "Does the side-turn table add up?", measures: [],
    matchups: [{ name: "m5", a: "brain8", b: "brain8", rules: "v3.10", format: "blitz5", mix: "mixed", games: 2 }] };
  const of = path.join(tmp, "order.json"); fs.writeFileSync(of, JSON.stringify(order));
  const node = (args) => cp.execFileSync("node", args, { encoding: "utf8", cwd: root, stdio: ["ignore", "pipe", "ignore"] });
  fs.mkdirSync(path.join(tmp, "parts"), { recursive: true });
  node([path.join(__dirname, "play.js"), "--part", "0", "--parts", "1", "--out", path.join(tmp, "parts", "p0.jsonl"), of]);
  node([path.join(__dirname, "merge.js"), "--results", path.join(tmp, "results"), "--parts", path.join(tmp, "parts"), of]);
  const vdir = path.join(tmp, "results", V.game), dir = path.join(vdir, fs.readdirSync(vdir)[0]);
  const rows = fs.readFileSync(path.join(tmp, "parts", "p0.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const tab = fs.readFileSync(path.join(dir, "tables", "sideturn.csv"), "utf8").trim().split("\n");
  const head = tab[0].split(","), row = Object.fromEntries(tab[1].split(",").map((v, i) => [head[i], v]));
  ok(head.join(",") === "matchup,games,side_turns,pos_median,pos_p95,pos_worst,ms_median,ms_p95,ms_worst", `sideturn.csv columns (${head.join(",")})`);
  const hist = ST.sum(rows.map((r) => r.bot_pos_hist));
  ok(Number(row.side_turns) === rows.reduce((a, r) => a + r.bot_turns, 0) && Number(row.pos_median) === Math.round(ST.quantile(hist, 0.5)) &&
    Number(row.pos_worst) === Math.max(...rows.map((r) => r.bot_positions_max_turn)), `sideturn.csv: side-turns, median and worst from the games (${tab[1]})`);
  // F037-2-2 (the Editor, 2 Dec): timing.csv's worst side-turn in positions is the worst game's worst, not the sum.
  { const tl = fs.readFileSync(path.join(dir, "tables", "timing.csv"), "utf8").trim().split("\n"), th = tl[0].split(","), tr = Object.fromEntries(tl[1].split(",").map((v, i) => [th[i], v]));
    const worst = Math.max(...rows.map((r) => r.bot_positions_max_turn)), summed = rows.reduce((a, r) => a + r.bot_positions_max_turn, 0);
    ok(Number(tr.bot_positions_max_turn) === worst && worst !== summed, `timing.csv bot_positions_max_turn is the maximum of the per-game worsts (${tr.bot_positions_max_turn}; max ${worst}, sum ${summed})`);
    ok(Number(tr.bot_ms_max_turn) === Math.max(...rows.map((r) => r.bot_ms_max_turn)), "timing.csv bot_ms_max_turn is still the maximum"); }
  const timing = fs.readFileSync(path.join(dir, "tables", "timing.csv"), "utf8").split("\n")[0];
  ok(timing === "matchup,games,bot_turns,bot_ms,bot_ms_max_turn,bot_positions,bot_positions_max_turn", `timing.csv keeps its columns (${timing})`);
  const gh = fs.readFileSync(path.join(dir, "games.csv"), "utf8").split("\n")[0].split(",");
  ok(gh.includes("bot_pos_hist") && gh.includes("bot_ms_hist") && gh.indexOf("bot_positions_max_turn") < gh.indexOf("bot_pos_hist"), "games.csv adds the two columns after the old timing ones");
  fs.rmSync(tmp, { recursive: true, force: true });
} else ok(false, "board/version.js is stamped (run tools/stamp-version.js --local first)");

console.log(fails ? `\n${fails} of ${n} checks failed` : `\nAll ${n} side-turn checks passed`);
process.exit(fails ? 1 : 0);

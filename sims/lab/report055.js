// Brief 055 (Cavalry lab): the brief's reading tables from the lab's run folders.
// node sims/lab/report055.js <run folder> [...]   (any mix of cavlab-r1-*, cavlab-r2-*, cavlab-r4-* runs; markdown out)
// Reading 1 (r1-<size>-<version>-<third> lines, summed over the six third types) and Measurement 3 (m3-<size>-0): the
// riders' side (brain A) share of decisive games (KO and TKO) with its standard error, then wins, tiebreak wins, draws,
// tiebreak losses and losses apart. Reading 3 (every r1 and m3 game): Charge and Breakaway warmed, fired, fired per warm-up,
// average multiplier, damage and kills per firing, both sides together; the six foot specials' damage and kills per firing
// (the specials measure), and their average. Reading 2 (r2-<size>-<version>-<a>-v-<b>): the first-named type's share
// (wins incl. tiebreak + half draws) and decisive share, with SE. Reading 4 (r4-<format>-<version>): Light Anti-Cavalry's
// share of damage (card_damage) first (F055-1), then the turn-limit share and the first-mover share of decisive games. Bot speed: per format and
// version, the median and slowest side-turn in ms and positions (the timing measure's histograms; the slowest exact).
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const ST = require("./sideturn.js");

function readCsv(dir) {
  let f = path.join(dir, "games.csv"), txt;
  if (fs.existsSync(f)) txt = fs.readFileSync(f, "utf8"); else txt = zlib.gunzipSync(fs.readFileSync(f + ".gz")).toString("utf8");
  const parse = (line) => { const out = []; let cur = "", q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; };
  const lines = txt.split("\n").filter(Boolean), head = parse(lines[0]);
  return lines.slice(1).map((l) => { const c = parse(l), r = {}; head.forEach((h, i) => { r[h] = c[i]; }); return r; });
}
const pct = (x) => (x === null || isNaN(x) ? "–" : (100 * x).toFixed(1) + "%");
const se = (p, n) => (n ? Math.sqrt(p * (1 - p) / n) : NaN);
const num = (r, k) => +r[k] || 0;
const sumOf = (rows, k) => rows.reduce((s, r) => s + num(r, k), 0);
const per = (a, b) => (b ? (a / b).toFixed(2) : "–");
// Stage B's djav2 (D with the Javelin left at x2, which became v3.16) and the 13v13 extra-slot order's v316<unit> lines.
const VORDER = ["0", "a", "b", "c", "cplus", "d", "djav2", "v316hr", "v316lr", "v316la"];
const VNAME = { 0: "0", a: "A", b: "B", c: "C", cplus: "C+", d: "D", djav2: "D with the Javelin at x2", v316hr: "v3.16, extra unit Heavy Ranged", v316lr: "v3.16, extra unit Light Ranged", v316la: "v3.16, extra unit Light Anti-Cavalry" };

/** Brain A's results in a group of games. */
function results(rows) {
  const o = { n: rows.length, win: 0, win_tiebreak: 0, draw: 0, loss: 0, loss_tiebreak: 0, unfinished: 0 };
  for (const r of rows) if (r.a_result in o) o[r.a_result]++;
  o.decisive = o.win + o.loss;
  o.dshare = o.decisive ? o.win / o.decisive : null;
  o.share = o.n ? (o.win + o.win_tiebreak + 0.5 * o.draw) / o.n : null;
  return o;
}
const resLine = (o) => `${pct(o.dshare)} ± ${pct(se(o.dshare || 0, o.decisive))} of ${o.decisive} decisive · overall ${pct(o.share)} ± ${pct(se(o.share || 0, o.n))} · ${o.win} KO/TKO, ${o.win_tiebreak} tiebreak wins, ${o.draw} draws, ${o.loss_tiebreak} tiebreak losses, ${o.loss} losses (${o.n} games)`;

function specials(rows) {
  const s = (k) => sumOf(rows, "cv_a_" + k) + sumOf(rows, "cv_b_" + k);
  const out = [];
  for (const [name, p] of [["Charge", "charge"], ["Breakaway", "break"]]) {
    const warm = s(p + "_warm"), fired = s(p + "_fired");
    out.push(`${name}: warmed ${warm}, fired ${fired} (${warm ? pct(fired / warm) : "–"} of warm-ups)` + (p === "charge" ? `, × ${per(s("charge_mult"), fired)}, head-on ${s("charge_headon")}` : `, hits ${per(s("break_hits"), fired)} a firing`) +
      `, damage ${per(s(p + "_dmg"), fired)} and kills ${per(s(p + "_kills"), fired)} a firing`);
  }
  let fd = 0, ff = 0;
  const foot = ["arcHit", "pickOff", "bullseye", "arrowStorm", "skewer", "javelin"].map((k) => {
    const f = sumOf(rows, `sp_${k}_fired`), d = sumOf(rows, `sp_${k}_dmg`), kl = sumOf(rows, `sp_${k}_kills`); fd += d; ff += f;
    return `${k} ${f} fired, ${per(d, f)} dmg / ${per(kl, f)} kills a firing`;
  });
  out.push(`Foot specials: ${foot.join("; ")}. All foot specials: ${per(fd, ff)} damage a firing.`);
  return out;
}
function speed(rows) {
  const pos = ST.sum(rows.map((r) => r.bot_pos_hist)), ms = ST.sum(rows.map((r) => r.bot_ms_hist));
  const worstMs = Math.max(0, ...rows.map((r) => num(r, "bot_ms_max_turn"))), worstPos = Math.max(0, ...rows.map((r) => num(r, "bot_positions_max_turn")));
  const med = (m) => { const v = ST.quantile(m, 0.5); return v === null ? "–" : Math.round(v); };
  return `median side-turn ${med(ms)} ms / ${med(pos)} positions; slowest ${Math.round(worstMs)} ms / ${worstPos} positions (${ST.count(ms)} side-turns)`;
}

const rows = [];
for (const dir of process.argv.slice(2)) rows.push(...readCsv(dir));
const groups = (re, key) => { const m = new Map(); for (const r of rows) { const x = re.exec(r.matchup || ""); if (!x) continue; const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };

const r1 = groups(/^r1-(\d+)-([a-z0-9]+)-/, (x) => `${x[1]}|${x[2]}`), m3 = groups(/^m3-(\d+)-0$/, (x) => x[1]);
if (r1.size || m3.size) {
  console.log("## Reading 1: a rider against 1.5 foot units (the riders' side, brain A)\n");
  for (const size of ["9", "13"]) for (const v of VORDER) { const g = r1.get(`${size}|${v}`); if (g) console.log(`- ${size}v${size}, version ${VNAME[v]}: ${resLine(results(g))}`); }
  for (const size of ["9", "13"]) if (m3.get(size)) console.log(`- ${size}v${size}, version 0, Measurement 3 (2-for-1): ${resLine(results(m3.get(size)))}`);
  console.log("\n## Reading 3: specials (both sides, every Reading 1 game)\n");
  for (const size of ["9", "13"]) for (const v of VORDER) { const g = r1.get(`${size}|${v}`); if (g) console.log(`- ${size}v${size}, version ${VNAME[v]}:\n  - ${specials(g).join("\n  - ")}`); }
  console.log("\n## Bot speed (Reading 1 games)\n");
  for (const size of ["9", "13"]) for (const v of VORDER) { const g = r1.get(`${size}|${v}`); if (g) console.log(`- ${size}v${size}, version ${VNAME[v]}: ${speed(g)}`); }
}
const r2 = groups(/^r2-(\d+)-([a-z0-9]+)-(.+)$/, (x) => `${x[1]}|${x[2]}|${x[3]}`);
if (r2.size) {
  console.log("\n## Reading 2: lineup screen (the first-named type's share)\n");
  for (const [k, g] of r2) { const [size, v, pair] = k.split("|"), o = results(g); console.log(`- ${size}v${size}, version ${VNAME[v]}, ${pair}: overall ${pct(o.share)} ± ${pct(se(o.share || 0, o.n))}; decisive ${pct(o.dshare)} of ${o.decisive}; ${o.win}/${o.win_tiebreak}/${o.draw}/${o.loss_tiebreak}/${o.loss} (${o.n} games)`); }
  const cav = groups(/^r2-(\d+)-([a-z0-9]+)-.*cav.*$/, (x) => `${x[1]}|${x[2]}`);
  console.log("\nBot speed with the Cavalry-only squad in play:");
  for (const [k, g] of cav) { const [size, v] = k.split("|"); console.log(`- ${size}v${size}, version ${VNAME[v]}: ${speed(g)}`); }
}
const r4 = groups(/^r4-([a-z0-9]+)-([a-z0-9]+)$/, (x) => `${x[1]}|${x[2]}`);
if (r4.size) {
  console.log("\n## Reading 4: 5v5 and 7v7, version 0 against Javelin x1.5 alone\n");
  for (const [k, g] of r4) {
    const [f, v] = k.split("|"), n = g.length, tl = sumOf(g, "turn_limit") / n, dec = sumOf(g, "decisive"), fw = sumOf(g, "first_won");
    const la = sumOf(g, "cd_total") ? sumOf(g, "cd_LA") / sumOf(g, "cd_total") : null;
    // F055-1 (the Editor, 21 Dec): Light Anti-Cavalry's share of damage is read first, then the turn-limit and first-mover shares.
    console.log(`- ${f}, ${v === "0" ? "version 0" : "Javelin x1.5"}: Light Anti-Cavalry ${pct(la)} of damage; turn limit ${pct(tl)} ± ${pct(se(tl, n))}; first mover ${pct(dec ? fw / dec : null)} ± ${pct(se(dec ? fw / dec : 0, dec))} of ${dec} decisive; Javelin fired ${sumOf(g, "sp_javelin_fired")}, ${per(sumOf(g, "sp_javelin_dmg"), sumOf(g, "sp_javelin_fired"))} damage a firing (${n} games)`);
  }
}

// Brief 033's tables from lab run folders (the work cap). node sims/lab/report033.js <run folder> [...]
// Per matchup: games, brain A's result (wins, tiebreak wins, draws, losses, share), and for each brain (a, b): side-turns,
// median, 95th percentile and worst side-turn in ms, worst positions scored, share of side-turns where the cap bit, plans
// narrowed / not made / one-unit fallbacks, and the widths capped plans used (from the sideturn measure). For matchups
// that share deals (seed_as), the number of games whose action fingerprints are identical (hash measure).
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
function readCsv(dir) {
  let f = path.join(dir, "games.csv"), txt;
  if (fs.existsSync(f)) txt = fs.readFileSync(f, "utf8"); else txt = zlib.gunzipSync(fs.readFileSync(f + ".gz")).toString("utf8");
  const rows = [], parse = (line) => { const out = []; let cur = "", q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; };
  const lines = txt.split("\n").filter(Boolean), head = parse(lines[0]);
  for (const l of lines.slice(1)) { const c = parse(l), r = {}; head.forEach((h, i) => { r[h] = c[i]; }); rows.push(r); }
  return rows;
}
const q = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : "");
for (const dir of process.argv.slice(2)) {
  const rows = readCsv(dir), byMu = new Map();
  for (const r of rows) { if (!byMu.has(r.matchup)) byMu.set(r.matchup, []); byMu.get(r.matchup).push(r); }
  console.log(`# ${path.basename(dir)}`);
  for (const [mu, list] of byMu) {
    const res = { win: 0, win_tiebreak: 0, draw: 0, loss: 0, loss_tiebreak: 0 };
    for (const r of list) if (r.a_result in res) res[r.a_result]++;
    const n = list.length, share = n ? (res.win + res.win_tiebreak + 0.5 * res.draw) / n : 0;
    console.log(`\n## ${mu} (${n} games)`);
    console.log(`A ${list[0].brain_n === list[0].brain_s ? list[0].brain_n : ""}: wins ${res.win} (KO/TKO), tiebreak wins ${res.win_tiebreak}, draws ${res.draw}, tiebreak losses ${res.loss_tiebreak}, losses ${res.loss}; share ${(100 * share).toFixed(1)}%`);
    for (const x of ["a", "b"]) {
      const turns = [];
      let widths = {}, narrow = 0, kept = 0, fb = 0, worstPos = 0, worst = null;
      for (const r of list) {
        const tms = String(r.side_turn_ms || "").split(" ");
        String(r.side_turns || "").split(" ").filter(Boolean).forEach((t, i) => { const [o, v, p, u, c, bit] = t.split(":"); if (o === x) turns.push({ ms: +tms[i] || 0, v: +v, p: +p, u: +u, c: +c, bit: !!bit, seed: r.seed }); });
        narrow += +r[x + "_cap_narrow"] || 0; kept += +r[x + "_cap_kept"] || 0; fb += +r[x + "_cap_fallback"] || 0;
        for (const w of String(r[x + "_widths"] || "").split(" ").filter(Boolean)) { const [k, v] = w.split(":"); widths[k] = (widths[k] || 0) + +v; }
      }
      for (const t of turns) { if (t.v > worstPos) worstPos = t.v; if (!worst || t.ms > worst.ms) worst = t; }
      const ms = turns.map((t) => t.ms).sort((a, b) => a - b), bit = turns.filter((t) => t.bit).length;
      const brain = x === "a" ? (list[0].a_side === "N" ? list[0].brain_n : list[0].brain_s) : (list[0].a_side === "N" ? list[0].brain_s : list[0].brain_n);
      console.log(`${x} (${brain}): ${turns.length} side-turns; ms median ${q(ms, 0.5)}, 95th ${q(ms, 0.95)}, worst ${ms[ms.length - 1]}` +
        (worst ? ` (${worst.seed}, ${worst.v} positions, ${worst.p} plans, ${worst.u} units, Command ${worst.c})` : "") +
        `; worst positions ${worstPos}; cap bit in ${bit} side-turns (${turns.length ? (100 * bit / turns.length).toFixed(2) : 0}%): ${narrow} plans narrowed, ${kept} not made, ${fb} one-unit plans` +
        (Object.keys(widths).length ? `; widths ${Object.entries(widths).map(([k, v]) => k + ":" + v).join(" ")}` : ""));
    }
  }
  // identical games across matchups on the same deals
  const groups = new Map();
  for (const [mu, list] of byMu) { const base = mu.replace(/-(b10-vs-b8|b8-mirror)$/, ""); if (base === mu) continue; if (!groups.has(base)) groups.set(base, {}); groups.get(base)[mu] = list; }
  for (const [base, g] of groups) {
    const names = Object.keys(g); if (names.length !== 2) continue;
    const a = new Map(g[names[0]].map((r) => [r.seed, r.actions_hash])); let same = 0, total = 0;
    for (const r of g[names[1]]) if (a.has(r.seed)) { total++; if (a.get(r.seed) === r.actions_hash) same++; }
    console.log(`\n${base}: ${same} of ${total} games identical (${names.join(" / ")})`);
  }
}

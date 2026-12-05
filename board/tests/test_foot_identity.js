// @test job=slow quick=2 release=200 night=200
// Foot identity check (Brief 012 §6): v3.11 with `cavalry`, `fort` and `aimedReacts` off (a sim-only copy; Mark rewritten,
// `markWhereStands`, stays on) must play v3.10's games exactly at 5v5 and 7v7. regress_engine.js seeds by rule-set name,
// so this check gives the copy v3.10's id, name and seeds and compares game by game: every log line, action and result.
// N games per format with the default brain (the brief's count is 200), then 3 per format with every other brain (1 on a quick run, under 100 games).
// If any game differs it prints the first one (seed, brain, format, the first log line that differs) and fails: raise an
// ASK with it (the brief).
// node tests/test_foot_identity.js [games per format with the default brain]
"use strict";
const E = require("../engine.js"), Bot = require("../bot.js");
const { PRESETS } = require("../data.js"); const { DEFAULT_BRAINS, DEFAULT_OPPONENT } = require("../brain.js");
const N = +(process.argv[2] || 6);
const V310 = PRESETS.find((p) => p.id === "v3.10"), V311 = PRESETS.find((p) => p.id === "v3.11");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

const FOOT = JSON.parse(JSON.stringify(V311));
for (const k of ["cavalry", "fort", "aimedReacts"]) FOOT.switches[k] = false;
FOOT.id = V310.id; FOOT.name = V310.name; FOOT.note = V310.note;
ok(FOOT.switches.markWhereStands === true, "the copy keeps the rewritten Mark (markWhereStands) on");

function play(base, size, g, brain) {
  const rs = JSON.parse(JSON.stringify(base));
  const codes = size === 5 ? ["HM", "HM", "HA", "LM", "LR"] : ["HM", "HM", "LM", "HR", "LR", "HA", "LA"];
  const cnt = {}; const line = codes.map((c) => { cnt[c] = (cnt[c] || 0) + 1; return { id: cnt[c] === 1 ? c : c + cnt[c], card: c, fk: false }; });
  const rnd = E.seededRandom(`regress-${base.id}-${size}-${g}-${brain}`);
  const first = g % 2 ? "S" : "N", B = DEFAULT_BRAINS[brain];
  const st = E.newMatch(rs, { first, lineups: { N: line, S: line } });
  for (const t of [first, E.foeOf(first)]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) });
  let k = 0;
  while (st.phase === "play" && k++ < 6000) { const a = Bot.chooseAction(st, B, rnd).action; const r = E.act(st, a, () => E.rollWith(st, rnd)); if (!r.ok) E.act(st, { type: "end" }); }
  return st;
}
const others = Object.keys(DEFAULT_BRAINS).filter((b) => b !== DEFAULT_OPPONENT);
let games = 0, first = null;
for (const size of [5, 7]) {
  const runs = [];
  for (let g = 0; g < N; g++) runs.push([g, DEFAULT_OPPONENT]);
  for (const b of others) for (let g = 0; g < (N >= 100 ? 3 : 1); g++) runs.push([g, b]);
  let same = 0;
  for (const [g, b] of runs) {
    const a = play(V310, size, g, b), c = play(FOOT, size, g, b);
    games++;
    const ka = JSON.stringify(a.log) + JSON.stringify(a.actions) + JSON.stringify(a.result), kc = JSON.stringify(c.log) + JSON.stringify(c.actions) + JSON.stringify(c.result);
    if (ka === kc) { same++; continue; }
    if (!first) {
      const i = a.log.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(c.log[j]));
      first = `${size}v${size} game ${g} (${b}), seed regress-v3.10-${size}-${g}-${b}, turn ${a.log[i] && a.log[i].turn}: v3.10 "${a.log[i] && a.log[i].text}" / copy "${c.log[i] && c.log[i].text}"`;
    }
  }
  ok(same === runs.length, `${size}v${size}: ${same} of ${runs.length} games identical (${N} with ${DEFAULT_OPPONENT}, ${N >= 100 ? 3 : 1} with each of ${others.length} other brains)`);
  console.log(`  ${size}v${size}: ${same}/${runs.length} identical`);
}
if (first) console.log("  first difference:", first);
console.log(`${n} checks, ${fails} failures (${games} game pairs)`);
process.exit(fails ? 1 : 0);

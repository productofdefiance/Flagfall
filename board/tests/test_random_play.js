// @test job=invariants quick=2 release=20 night=100
// Random-play test (Brief 049, item 5): games with random legal actions on the newest preset, in all four formats.
// Brief 050: and on the candidate rule set v3.14 (banked Evade) while it is not the newest preset; the newest's games and
// seeds are unchanged.
// Deploys as the board does (watch.js setupMatch and deployBots), then each step plays one action picked at random (a kind,
// then an action of that kind) from what E.options lists (moves, attacks, pulls, braces, swaps, specials: warm-ups, targets, Charge rides, Arc Hit
// centres), plus End unit and End turn, with dice and choices from tests/rng.js. It fails on a crash, a listed action
// the engine refuses (unless its kind is on the allow-list below, each with its ASK row), an impossible state (what
// redteam/invariants.js looks for: two units on one hex, HP not a half point or out of range, a unit off the field or
// on the enemy flag, negative Stamina or Command, a flag out of range), or a game with no result.
// node tests/test_random_play.js [games per format, default 2]
"use strict";
const E = require("../engine.js"), W = require("../watch.js");
const { PRESETS } = require("../data.js");
const rng = require("./rng.js");
const NEWEST = PRESETS[PRESETS.length - 1];
const SETS = [NEWEST].concat(PRESETS.filter((p) => p.id === "v3.14" && p !== NEWEST));   // Brief 050: the candidate too
const games = +(process.argv[2] || 2), EPS = 1e-9, t0 = Date.now();
// Listed-then-refused kinds this test knows about and does not fail on: name -> { flag, test(action, error) }. Each one
// has an ASK row in the flags of the brief that found it, so the night checks stay green and the hole stays visible.
// F012-2-1 (a rider listed its own hex) is fixed by Brief 049, so it is not here.
const ALLOW = {};
const problems = [], allowed = {};
let actions = 0, listed = 0, ends = {};
const played = {};   // actions played (accepted), by kind, so the Report can say what was reached
const bad = (msg) => { if (problems.length < 100) problems.push(msg); };
const isHalf = (x) => Math.abs(x * 2 - Math.round(x * 2)) < EPS;

/** Every action E.options lists for the side to move, plus End unit for each unit that may act and End turn. */
function listed5(st) {
  const out = [];
  for (const u of E.alive(st)) {
    if (u.team !== st.toMove || u.done) continue;
    const o = E.options(st, u.uid);
    if (o.moves && o.moves[u.hex]) bad(`${u.uid} lists its own hex ${u.hex} as a move (F012-2-1)`);   // checked every step, not only when picked
    for (const h of Object.keys(o.moves || {})) out.push({ type: "move", uid: u.uid, to: h });
    for (const a of o.attacks || []) out.push({ type: "attack", uid: u.uid, target: a.target });
    if (o.pull) out.push({ type: "pull", uid: u.uid });
    if (o.brace) out.push({ type: "brace", uid: u.uid });
    for (const f of o.swaps || []) out.push({ type: "swap", uid: u.uid, with: f });
    const sp = o.special;
    if (sp) {
      if (sp.warmup) out.push({ type: "warmup", uid: u.uid });
      if (sp.fire) {
        if (sp.kind === "charge" && sp.rides) { for (const r of sp.rides) for (const x of r.targets || []) out.push({ type: "special", uid: u.uid, target: x.target, from: r.from }); }
        else if (sp.kind === "breakaway") { for (const p of sp.targets || []) out.push({ type: "special", uid: u.uid, target: p.target || p.uid, taps: [] }); }
        else for (const p of sp.targets || []) out.push({ type: "special", uid: u.uid, target: p.target || p.uid });
        for (const c of sp.centres || []) out.push({ type: "special", uid: u.uid, centre: c.centre || c.hex });
      }
    }
    out.push({ type: "done", uid: u.uid });
  }
  out.push({ type: "end" });
  return out;
}
function invariants(st, g) {
  const F = E.fieldOf(st), al = E.alive(st), hexes = al.map((u) => u.hex);
  if (new Set(hexes).size !== hexes.length) bad(`${g}: two units on one hex`);
  for (const u of al) {   // the same HP reading as test_invariants.js: a holder's HP is its share of the pool (F21)
    if (u.hp > u.maxHp + EPS) bad(`${g}: ${u.uid} HP ${u.hp} above its maximum`);
    const lastHalf = E.isHolder(st, u) && Math.abs(E.poolSplit(st, u.team).pool - 0.5) < EPS;
    if (!isHalf(E.hpShown(st, u)) || (E.hpShown(st, u) < 0.5 - EPS && !lastHalf)) bad(`${g}: ${u.uid} shows HP ${E.hpShown(st, u)}`);
    if (!E.isHolder(st, u) && (!isHalf(u.hp) || u.hp < 0.5 - EPS)) bad(`${g}: ${u.uid} HP ${u.hp} is not a whole half point`);
    if (!F.CELLSET.has(u.hex)) bad(`${g}: ${u.uid} off the field`);
    if (u.hex === F.FLAG[E.foeOf(u.team)]) bad(`${g}: ${u.uid} on the enemy flag`);
    if (u.stam < -EPS) bad(`${g}: ${u.uid} negative Stamina`);
  }
  if (st.cmd < -EPS) bad(`${g}: negative Command`);
  for (const t of ["N", "S"]) if (st.pole[t] < -EPS || st.pole[t] > st.rs.game.poleHP + EPS) bad(`${g}: flag ${t} out of range ${st.pole[t]}`);
}

for (const RS of SETS) for (const fm of W.FORMATS) {
  for (let g = 0; g < games; g++) {
    const rnd = rng(`random-play:${RS.id}:${fm.id}`, g), name = `${RS.id} ${fm.id} game ${g}`;
    const seed = W.seedFrom(rnd);
    try {
      const m = W.setupMatch({ rules: RS.id, format: fm.id, seed, n: "brain12", s: "brain12" }), rand = W.matchRand(m);
      const st = E.newMatch(m.rs, m.opts);
      W.deployBots(m, st, rand);
      let n = 0;
      while (st.phase === "play" && n++ < 50000) {
        const list = listed5(st);
        // A kind first (each listed kind equally likely; End turn a third as likely), then one action of that kind, so
        // attacks, pulls and specials are played as often as moves although far fewer are listed
        const kinds = {}; for (const x of list) (kinds[x.type] = kinds[x.type] || []).push(x);
        const names = Object.keys(kinds), wts = names.map((k) => (k === "end" ? 1 / 3 : 1)), tot = wts.reduce((p, q) => p + q, 0);
        let pick = rnd() * tot, ki = 0; while (ki < names.length - 1 && pick >= wts[ki]) pick -= wts[ki++];
        const pool = kinds[names[ki]], a = pool[Math.floor(rnd() * pool.length)];
        const r = E.act(st, a, () => E.rollWith(st, rnd));
        actions++; if (a.type !== "end" && a.type !== "done") listed++;
        if (r.ok) { const k = a.type === "special" ? (a.centre ? "special-centre" : a.from !== undefined ? "special-charge" : a.taps ? "special-breakaway" : "special") : a.type; played[k] = (played[k] || 0) + 1; }
        if (!r.ok) {
          const k = Object.keys(ALLOW).find((x) => ALLOW[x].test(a, r.error));
          if (k) allowed[k] = (allowed[k] || 0) + 1;
          else bad(`${name}: listed then refused: ${JSON.stringify(a)}: ${r.error}`);
          E.act(st, { type: "end" });
        }
        invariants(st, name);
      }
      if (!st.result) bad(`${name}: no result after ${n} actions`);
      const how = st.result ? st.result.how : "none"; ends[how] = (ends[how] || 0) + 1;
    } catch (e) { bad(`${name}: crash: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`random play on ${SETS.map((r) => r.id).join(" and ")}: ${games} game(s) per format, ${W.FORMATS.length} formats, ${actions} actions (${listed} listed actions besides End unit and End turn), ${secs} s`);
console.log("endings:", JSON.stringify(ends));
console.log("played:", JSON.stringify(played));
if (Object.keys(allowed).length) console.log("allowed (known, flagged):", JSON.stringify(allowed));
for (const p of problems) console.log("FAIL: " + p);
console.log(problems.length ? `${problems.length} problem(s)` : "0 problems");
process.exit(problems.length ? 1 : 0);

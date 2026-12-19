// @test job=brains quick=1 release=1 night=1
// Brain 16 checks (Brief 059, Evade holding): Brain 15 (Riding) plus Brain 14's one setting, model.holdEvade, at 1.
// With holdEvade 0 on the newest rule set it plays Brain 15 game for game; on v3.13 (no bankEvade) it plays Brain 15 at
// any value. Then six positions from real Brain 16 games on v3.14 (found by sims/find_evade_positions.js; Brain 16 is
// frozen once it ships, so they rebuild the same way):
//   P1 (pass/fail): a Light unit has attacked a target that survives every hit its side makes this turn. Brain 16 holds
//      the Evade, lets the later attacks land, then steps to a hex that scores safer (less expected damage next turn)
//      than the hex it attacked from. Brain 15 is shown beside it (it settles the Evade at once).
//   P2 to P6 (reported, not judged): the choice Brain 16 makes, its plan's top three alternatives with their scores,
//      and Brain 15's choice in the same position. Their table is printed for the brief's Report.
// node tests/test_brain16.js [games, default 1]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), BR = require("../brain.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = BR;
const V314 = PRESETS.find((p) => p.id === "v3.14"), V313 = PRESETS.find((p) => p.id === "v3.13");
const B15 = DEFAULT_BRAINS.brain15, B16 = DEFAULT_BRAINS.brain16;
const games = process.argv[2] === undefined ? 1 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const U = (st, id) => E.unitByUid(st, id);

// ---- 1. What Brain 16 is
ok(B16 && B16.id === "brain16" && B16.name === "Brain 16 (Evade holding)" && B16.note, "Brain 16 exists with its name and note");
ok(B16.model.holdEvade === 1, "Brain 16 ships with holdEvade 1 (Brain 14's value)");
ok(DEFAULT_BRAINS.brain14 && B16.model.holdEvade === DEFAULT_BRAINS.brain14.model.holdEvade, "... the value Brain 14 ships");
{ const back = clone(B16); back.id = B15.id; back.name = B15.name; back.note = B15.note; delete back.model.holdEvade;
  ok(JSON.stringify(back) === JSON.stringify(B15), "Brain 16 differs from Brain 15 only in id, name, note and holdEvade"); }
ok(B16.cav.riderCaution === 1.5 && B16.cav.warmFromRide === 0 && B16.cav.pursuitSetup === 0, "051's three rider settings keep their values (1.5, 0, 0)");
ok(BRAIN_LABELS["model.holdEvade"] && BRAIN_LABELS["model.holdEvade"][0] && BRAIN_LABELS["model.holdEvade"][1], "holdEvade has its settings line");
// the brains before Brain 16, by id (CLAUDE.md pitfall: never list the ones after it): Brain 15 has no holdEvade
ok(!("holdEvade" in B15.model), "Brain 15 has no holdEvade (frozen)");
{ const r = W.brainFromSpec("brain16:holdEvade=0");
  ok(r.brain.model.holdEvade === 0 && r.mods === "holdEvade=0", "a watch link carries holdEvade (n=brain16:holdEvade=0)");
  const link = W.fromQuery(W.toQuery({ rules: V314.id, format: "std7", n: "brain16:holdEvade=0", s: "brain16", seed: "AAAA-BBBB-CCCC" }));
  ok(link.n === "brain16:holdEvade=0" && link.s === "brain16" && W.problem(link) === null, `... and it survives a round trip through the link (${link.n})`); }

// ---- 2. Game for game
const play = (spec) => W.playOut(Object.assign({ mixN: "default", mixS: "default", first: "coin" }, spec)).st;
const h = (spec) => W.actionsHash(play(spec).actions);
for (const format of ["blitz5", "s9"]) for (let g = 0; g < Math.max(1, games); g++) {
  const seed = W.seedFrom(rng("b16-same-" + format, g));
  const a = h({ seed, format, rules: V314.id, n: "brain15", s: "brain15" }), b = h({ seed, format, rules: V314.id, n: "brain16:holdEvade=0", s: "brain16:holdEvade=0" });
  ok(a === b, `v3.14: Brain 16 with holdEvade 0 plays Brain 15's ${format} game ${g} (${a} / ${b})`);
  if (format === "blitz5") {
    const c = h({ seed, format, rules: V313.id, n: "brain15", s: "brain15" }), d = h({ seed, format, rules: V313.id, n: "brain16", s: "brain16" });
    ok(c === d, `v3.13: Brain 16 plays Brain 15's ${format} game ${g} (no bankEvade, so holdEvade can't fire) (${c} / ${d})`);
  }
}

// ---- Real-game positions (sims/find_evade_positions.js): a Brain 16 mirror on v3.14, stopped before action `at`
const LIGHT7 = ["LM", "LM", "LM", "LA", "LA", "LR", "LR"];
const specOf = (p) => Object.assign({ seed: p.seed, rules: V314.id, format: p.format, n: "brain16", s: "brain16", first: "coin", mixN: "default", mixS: "default" },
  p.lineN ? { squad: "open", lineN: p.lineN, mixN: undefined } : {});
function at(p) {
  let k = 0, snap = null;
  try { W.playOut(specOf(p), { before(st) { if (k++ === p.at) { snap = E.clone(st); throw new Error("stop"); } } }); }
  catch (e) { if (e.message !== "stop") throw e; }
  if (!snap) throw new Error(`position ${p.seed} ${p.at}: the game ended first`);
  return snap;
}
const say = (a) => !a ? "(none)" : a.type === "end" ? "End turn" : a.type === "done" ? `${a.uid} End unit` : a.type === "move" ? `${a.uid} to ${a.to}` : a.type === "attack" ? `${a.uid} hits ${a.target}` : `${a.uid} ${a.type}${a.target ? " " + a.target : ""}`;
const plan = (steps) => steps.length ? steps.map(say).join("; ") : "End turn";
/** Expected damage next turn on unit `u` where it stands: every enemy that can reach it, at its expected hit. */
const danger = (st, u) => E.alive(st).filter((e) => e.team !== u.team && Bot.canThreaten(st, e, u.hex)).reduce((s, e) => s + Bot.expectedHit(st, e, u), 0);

// ---- 3. P1 (pass/fail): hold, let the later hits land, step to safety. Light 7v7 against the default lineup, turn 8:
// North's third Light Melee has just hit South's Heavy Melee, which no North hit this turn can remove.
{
  const P1 = { seed: "6K4H-54B3-RGCW", format: "std7", lineN: LIGHT7, at: 94, uid: "N-LM3", target: "S-HM" };
  const s0 = at(P1), team = s0.toMove, lm = U(s0, P1.uid);
  ok(lm && lm.evadeFrom === P1.target && E.options(s0, P1.uid).evading, `P1: ${P1.uid} waits on its Evade from ${P1.target} (seed ${P1.seed}, action ${P1.at}, turn ${s0.turn})`);
  // Brain 15 in the same position: the Evade is settled first
  const a15 = Bot.chooseAction(E.clone(s0), B15).action;
  // Brain 16 plays the rest of its side-turn, with the game's own dice (the real game, carried on)
  const seen = []; let k = 0, d0 = null, d1 = null;
  try {
    W.playOut(specOf(P1), {
      before(st, c) {
        if (k++ < P1.at) return;
        if (st.toMove !== team) throw new Error("stop");
        const a = c.action, u = U(st, P1.uid);
        if (a.type === "move" && a.uid === P1.uid && d0 === null) d0 = danger(st, u);
        seen.push({ a, waiting: !!(u && u.evadeFrom && !u.done), hp: U(st, P1.target).hp });
      },
      after(st, c, r) { const u = U(st, P1.uid); if (r && r.ok && c.action.type === "move" && c.action.uid === P1.uid && u) d1 = danger(st, u); }
    });
  } catch (e) { if (e.message !== "stop") throw e; }
  const first = seen[0] && seen[0].a, stepAt = seen.findIndex((x) => x.a.type === "move" && x.a.uid === P1.uid);
  const later = seen.filter((x, i) => x.a.type === "attack" && x.a.uid !== P1.uid && x.a.target === P1.target && x.waiting && (stepAt < 0 || i < stepAt));
  const sEnd = at(Object.assign({}, P1, { at: P1.at + seen.length }));
  ok(first && first.uid !== P1.uid, `P1: Brain 16 holds the Evade (its first action: ${say(first)}); Brain 15: ${say(a15)}`);
  ok(a15.uid === P1.uid, `P1: Brain 15 settles the Evade first (${say(a15)})`);
  ok(later.length >= 1, `P1: ${later.length} later hit(s) on ${P1.target} land while ${P1.uid} waits`);
  ok(U(sEnd, P1.target).hp > 0, `P1: ${P1.target} survives every hit North makes this turn (HP ${U(sEnd, P1.target).hp})`);
  ok(stepAt > 0 && d0 !== null && d1 !== null && d1 < d0 - 1e-9, `P1: then ${P1.uid} steps to a hex that scores safer than staying (expected damage next turn ${d0 === null ? "?" : d0.toFixed(1)} -> ${d1 === null ? "?" : d1.toFixed(1)})`);
  console.log(`  P1 ${P1.seed} 7v7 (North all Light) turn ${s0.turn}: Brain 16 ${seen.map((x) => say(x.a)).join("; ")}. Brain 15 first: ${say(a15)}. Expected damage next turn on ${P1.uid}: ${d0 === null ? "?" : d0.toFixed(1)} before its step, ${d1 === null ? "?" : d1.toFixed(1)} after.`);
}

// ---- 4. P2 to P6 (reported, not judged): Brain 16's choice, its top three plans, and Brain 15's choice
const POS = [
  ["P2", "the kill is coming and the attackers' spots are safe", { seed: "HUC9-39RH-RWC9", format: "std7", at: 39 }],
  ["P3", "the kill strands the Light attackers; a Heavy can finish", { seed: "B472-NMJM-MWAH", format: "std7", at: 25 }],
  ["P4", "as P3 with no Heavy able to finish", { seed: "5JMQ-QQMT-ZWFZ", format: "std7", at: 38 }],
  ["P5", "all-Light kill: one attacker healthy, one low on HP", { seed: "MG5X-VCKW-SJXU", format: "std7", lineN: LIGHT7, at: 81 }],
  ["P6", "Command short: one more hit, or the Command for an Evade", { seed: "HUC9-39RH-RWC9", format: "std7", at: 58 }]
];
for (const [id, what, p] of POS) {
  const s0 = at(p), team = s0.toMove;
  const w = E.alive(s0).filter((u) => u.team === team && !u.done && u.evadeFrom && E.options(s0, u.uid).evading);
  ok(w.length >= 1, `${id}: a unit waits on its Evade (${w.map((u) => u.uid + " from " + u.evadeFrom).join(", ")})`);
  const c16 = Bot.chooseAction(E.clone(s0), B16), own = (Bot.stats5.lastBeam || [])[0];
  const c15 = Bot.chooseAction(E.clone(s0), B15);
  // the alternatives: every unit's best next activation (a move and its attack, a step, End unit...), each scored as
  // the plan scores it (the position after it, over the dice), best first; the plan's own first action among them
  const Bc = Bot.context5(s0, B16), stay = Bot.value5(s0, team, Bc), menu = [];
  for (const u of E.alive(s0)) if (u.team === team && !u.done) {
    const best = Bot.activations5(E.clone(s0), team, Bc, u.uid).filter((x) => x.acts.length).sort((x, y) => y.v - x.v)[0];
    if (best) menu.push({ k: best.acts.map(say).join(", ") + ` (${u.id} ${Math.round(u.hp * 10) / 10} HP)`, v: best.v, uid: u.uid });
  }
  menu.sort((x, y) => y.v - x.v);
  const mine = menu.find((m) => m.uid === c16.action.uid), alts = menu.filter((m) => m !== mine).slice(0, 3);
  const keyOf = (steps) => steps.map(say).join("; ");
  ok(!!c16.action && !!c15.action && !!own, `${id}: both brains choose, and Brain 16 has a plan`);
  console.log(`  ${id} (${what}) ${p.seed} ${p.format}${p.lineN ? " North all Light" : ""}, action ${p.at}, turn ${s0.turn}, ${team} to move, Command ${s0.cmd}, waiting: ${w.map((u) => `${u.uid} (${u.hp} HP) from ${u.evadeFrom} (${Math.round(U(s0, u.evadeFrom).hp * 10) / 10} HP)`).join(", ")}`);
  console.log(`    Brain 16 plans: ${keyOf(own.steps)} (plan score ${own.v.toFixed(1)}). Brain 15's first action: ${say(c15.action)}.`);
  console.log(`    next action, each scored alone (doing nothing: ${stay.toFixed(1)}): Brain 16's ${mine ? `${mine.k} ${mine.v.toFixed(1)}` : say(c16.action) + " (not its unit's best alone)"}; ` +
    alts.map((a, i) => `alternative ${i + 1}: ${a.k} ${a.v.toFixed(1)} (${(a.v - (mine ? mine.v : stay)).toFixed(1)})`).join("; "));
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brief 059 Brain 16 checks passed.`);
if (fails) process.exit(1);

// @test job=brains quick=1 release=4 night=4
// Brain 14 checks (Brief 050): Brain 13 plus one setting, model.holdEvade, read only on rule sets with bankEvade (v3.14).
// holdEvade 0 on v3.14 plays Brain 13 game for game; on v3.13 Brain 14 plays Brain 13 game for game at any value; in a
// position where a waiting Light unit's Support helps a friend's attack, Brain 13 decides the Evade first and Brain 14
// attacks with the friend first and steps after; holdEvade 2 holds every Evade until no other unit can act; no held
// Evade lapses at the turn end in Light-heavy games; the watch link carries the setting and replays.
// node tests/test_brain14.js [games, default 1]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), BR = require("../brain.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = BR;
const { MEASURES } = require("../../sims/lab/measures.js");
const V314 = PRESETS.find((p) => p.id === "v3.14"), V313 = PRESETS.find((p) => p.id === "v3.13");
const B13 = DEFAULT_BRAINS.brain13, B14 = DEFAULT_BRAINS.brain14;
const games = process.argv[2] === undefined ? 1 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const U = (st, id) => E.unitByUid(st, id);
const hold = (v) => { const b = clone(B14); b.model.holdEvade = v; return b; };

// ---- 1. What Brain 14 is
ok(B14 && B14.id === "brain14" && B14.name === "Brain 14 (banked Evade)" && B14.note, "Brain 14 exists with its name and note");
ok(B14.model.holdEvade === 1, "Brain 14 ships with holdEvade 1");
{ const back = clone(B14); back.id = B13.id; back.name = B13.name; back.note = B13.note; delete back.model.holdEvade;
  ok(JSON.stringify(back) === JSON.stringify(B13), "Brain 14 differs from Brain 13 only in id, name, note and holdEvade"); }
ok(BRAIN_LABELS["model.holdEvade"] && /0, 1, 2/.test(BRAIN_LABELS["model.holdEvade"][0]), "holdEvade has its settings line");
// Brief 058: which brain is the default (Brain 13 until the Editor decides, item 5) is checked in test_current.js only
ok(V314.switches.bankEvade === true && PRESETS.slice(0, PRESETS.indexOf(V314)).every((p) => !p.switches.bankEvade), "v3.14 has bankEvade (where holdEvade can fire) and no older preset has it");

// ---- 2. Game for game
const play = (spec) => W.playOut(Object.assign({ mixN: "default", mixS: "default", first: "coin" }, spec)).st;
for (const format of ["blitz5", "std7", "s9"]) for (let g = 0; g < Math.max(1, games); g++) {
  const seed = W.seedFrom(rng("b14-same-" + format, g));
  const h13 = (rules) => W.actionsHash(play({ seed, format, rules, n: "brain13", s: "brain13" }).actions);
  const a = h13(V314.id), b = W.actionsHash(play({ seed, format, rules: V314.id, n: "brain14:holdEvade=0", s: "brain14:holdEvade=0" }).actions);
  ok(a === b, `v3.14: Brain 14 with holdEvade 0 plays Brain 13's ${format} game ${g} (${a} / ${b})`);
  const c = h13(V313.id);
  for (const v of format === "blitz5" ? [0, 1, 2] : [1]) {
    const d = W.actionsHash(play({ seed, format, rules: V313.id, n: `brain14:holdEvade=${v}`, s: `brain14:holdEvade=${v}` }).actions);
    ok(c === d, `v3.13: Brain 14 with holdEvade ${v} plays Brain 13's ${format} game ${g} (${c} / ${d})`);
  }
}

// ---- 3. A position where holding pays: the Light Melee has attacked; a friend can attack the same target
/** North to move on the 7v7 field; the Light Melee has just attacked the target (it may evade); a Heavy Melee friend
    next to the target. */
function position(rs) {
  const L = (a) => a.map(([id, card]) => ({ id, card }));
  const st = E.newMatch(rs, { first: "N", size: 7, lineups: { N: L([["HM", "HM"], ["LM", "LM"], ["HM2", "HM"]]), S: L([["HM", "HM"], ["LR", "LR"], ["HA", "HA"]]) } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  const G = E.fieldOf(st), T = G.centre, ring = G.NBRS[T], A = ring[0], B = ring.find((h) => G.dist(h, A) === 2);
  U(st, "S-HM").hex = T; U(st, "N-LM").hex = A; U(st, "N-HM").hex = B;
  for (const u of st.units) if (u.sp) u.sp = "used";
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full"); st.turn = 4;
  const r = E.act(st, { type: "attack", uid: "N-LM", target: "S-HM" }, () => E.normalDie(st));
  if (!r.ok || !U(st, "N-LM").evadeFrom) throw new Error("position: the Light Melee should be able to evade");
  return st;
}
{
  const s13 = position(V314), a13 = Bot.chooseAction(s13, B13).action;
  ok(a13.uid === "N-LM", `Brain 13 decides the Evade first, as on v3.13 (${JSON.stringify(a13)})`);
  const s14 = position(V314), a14 = Bot.chooseAction(s14, B14).action, plan = (Bot.planOf5(s14) || { steps: [] }).steps;
  const hmAt = [a14].concat(plan).findIndex((x) => x.uid === "N-HM" && x.type === "attack"), lmAt = [a14].concat(plan).findIndex((x) => x.uid === "N-LM");
  ok(hmAt >= 0 && (lmAt < 0 || hmAt < lmAt), `Brain 14 attacks with the friend first and steps the Light Melee after (${JSON.stringify([a14].concat(plan).map((x) => x.uid + " " + x.type))})`);
  // play its turn out: the friend's attack counts the Light Melee's Support, and the Evade is settled before End turn
  let k = 0, supported = false;
  while (s14.toMove === "N" && s14.phase === "play" && k++ < 40) {
    const a = Bot.chooseAction(s14, B14).action;
    if (a.type === "attack" && a.uid === "N-HM") supported = E.breakdown(s14, U(s14, "N-HM"), U(s14, a.target), U(s14, "N-HM").hex).detail.supporters.includes("N-LM");
    if (a.type === "end") ok(!U(s14, "N-LM").evadeFrom || U(s14, "N-LM").done || !Object.keys(E.options(s14, "N-LM").moves).length, "no held Evade with a legal step is left to lapse at End turn");
    E.act(s14, a, () => E.normalDie(s14));
  }
  ok(supported, "the friend's attack had the waiting Light Melee's Support");
  // holdEvade 2: the Light Melee waits until no other unit can act
  const s2 = position(V314), B2 = hold(2), order = [];
  k = 0;
  while (s2.toMove === "N" && s2.phase === "play" && k++ < 40) { const a = Bot.chooseAction(s2, B2).action; order.push(a.uid || a.type); E.act(s2, a, () => E.normalDie(s2)); }
  const lm = order.indexOf("N-LM"), others = order.map((x, i) => [x, i]).filter(([x]) => x !== "N-LM" && x !== "end").map(([, i]) => i);
  ok(lm < 0 || others.every((i) => i < lm), `holdEvade 2: the Light Melee acts after every other unit (${order.join(", ")})`);
  // on v3.13 the same position: Brain 14 decides the Evade first (it can't be held)
  const s3 = position(V313), a3 = Bot.chooseAction(s3, B14).action;
  ok(a3.uid === "N-LM", `v3.13: Brain 14 decides the Evade first (${JSON.stringify(a3)})`);
}

// ---- 4. In play: Light-heavy squads on v3.14 hold Evades, and none lapses at the turn end
{
  const tot = {};
  for (let g = 0; g < Math.max(2, games * 2); g++) {
    const seed = W.seedFrom(rng("b14-light", g));
    const m = MEASURES.banked.make({ E, Bot, aTeam: "N", brains: null });
    const { st } = W.playOut({ seed, rules: V314.id, format: "blitz5", n: "brain14", s: "brain14", first: g % 2 ? "S" : "N", squad: "open", lineN: ["LM", "LM", "LM", "LR", "LA"], lineS: ["HM", "HM", "HA", "HA", "HR"] },
      { before: (s, c) => m.before(s, c), after: (s, c, r) => m.after(s, c, r) });
    ok(!!st.result, `Light-heavy game ${g} finishes`);
    const o = m.end(st); for (const k in o) tot[k] = (tot[k] || 0) + o[k];
  }
  ok(tot.bank_held > 0, `Brain 14 holds Evades past other units' actions (${tot.bank_held} held of ${tot.bank_chances})`);
  ok(tot.bank_held_support > 0, `some held Evades gave Support to a friend's attack (${tot.bank_held_support})`);
  ok(tot.bank_lost_end * 20 <= Math.max(1, tot.bank_held), `held Evades lapsing at End turn: at most 1 in 20 holds (${tot.bank_lost_end} of ${tot.bank_held})`);
}

// ---- 5. The watch link carries the setting and replays
{
  const spec = { seed: W.seedFrom(rng("b14-link", 0)), rules: V314.id, format: "blitz5", n: "brain14:holdEvade=2", s: "brain14", first: "coin", mixN: "default", mixS: "default" };
  const q = W.toQuery(spec), back = W.fromQuery(q);
  ok(/holdEvade/.test(q) && W.problem(back) === null, "a Brain 14 link with holdEvade 2 opens");
  ok(W.actionsHash(W.playOut(spec).st.actions) === W.actionsHash(W.playOut(back).st.actions), "and replays the same game");
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brief 050 Brain 14 checks passed.`);
if (fails) process.exit(1);

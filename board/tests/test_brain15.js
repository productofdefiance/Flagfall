// @test job=brains quick=1 release=3 night=3
// Brain 15 checks (Brief 051, Riding): Brain 13 plus three Cavalry settings (cav.warmFromRide, cav.pursuitSetup,
// cav.riderCaution), each read only when its side has a mounted unit. At the base values (0, 0, 1) Brain 15 plays
// Brain 13 game for game; at any values it plays Brain 13's 5v5 and 7v7 games (no riders there); untaught, the settings
// are never read. Each setting changes the choice in the position built for it: a rider whose best ride next turn is
// the strike alone; a Light Cavalry beside an enemy that can step away; a rider riding in alone (a real 9v9 game, turn 2).
// node tests/test_brain15.js [games, default 1]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), BR = require("../brain.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = BR;
const RS = PRESETS.find((p) => p.id === "v3.14");   // pinned by id (Brief 058): the rule set these checks were written on
const B13 = DEFAULT_BRAINS.brain13, B15 = DEFAULT_BRAINS.brain15;
const games = process.argv[2] === undefined ? 1 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const L = (a) => a.map(([id, card]) => ({ id, card }));
const U = (st, id) => E.unitByUid(st, id);
const NEW = { warmFromRide: 0, pursuitSetup: 0, riderCaution: 1 };   // the base values: play as Brain 13
const base = () => { const b = clone(B15); Object.assign(b.cav, NEW); return b; };
const with15 = (k, v) => { const b = base(); b.cav[k] = v; return b; };
const steps = (p, uid) => p.steps.filter((a) => a.uid === uid).map((a) => a.type + (a.to ? " " + a.to : a.target ? " " + a.target : "")).join(", ") || "(nothing)";
const FIVE = [["HM", "HM"], ["HM2", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
const LCN = [["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
const CAV_N = [["HC", "HC"], ["HM", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
/** A position on v3.14 (RS): these lineups deployed, then each unit where the test says ([hex, hp]), North to
    move on turn 4 with a full turn's Command. Specials are spent except `keep`'s. (test_brain12's setup.) */
function setup(lineN, lineS, place, opt) {
  opt = opt || {};
  const st = E.newMatch(RS, { first: "N", lineups: { N: L(lineN), S: L(lineS) } });
  for (const team of ["N", "S"]) { const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0; for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++]; E.act(st, { type: "deploy", team, placements: p }); }
  for (const uid in place) { const [hex, hp] = place[uid]; U(st, uid).hex = hex; U(st, uid).hp = hp; }
  for (const u of st.units) if (u.sp && !(opt.keep || []).includes(u.uid)) u.sp = "used";
  st.turn = 4; st.cmd = RS.game.command;
  return st;
}
const play = (spec) => W.playOut(Object.assign({ rules: RS.id, mixN: "default", mixS: "default", first: "coin" }, spec)).st;

// ---- 1. What Brain 15 is
ok(B15 && B15.id === "brain15" && B15.name === "Brain 15 (Riding)" && B15.note, "Brain 15 exists with its name and note");
ok(B15.cav.riderCaution === 1.5 && B15.cav.warmFromRide === 0 && B15.cav.pursuitSetup === 0, "Brain 15 ships Stage A's picks: riderCaution 1.5, warmFromRide 0, pursuitSetup 0");
{ const back = clone(B15); back.id = B13.id; back.name = B13.name; back.note = B13.note; for (const k in NEW) delete back.cav[k];
  ok(JSON.stringify(back) === JSON.stringify(B13), "Brain 15 differs from Brain 13 only in id, name, note and the three new Cavalry settings"); }
for (const k in NEW) {
  ok(typeof B15.cav[k] === "number", `Brain 15 carries cav.${k}`);
  ok(BRAIN_LABELS["cav." + k] && BRAIN_LABELS["cav." + k][0] && BRAIN_LABELS["cav." + k][1], `cav.${k} has a settings line`);
  const r = W.brainFromSpec(`brain15:${k}=0.75`);
  ok(r.brain.cav[k] === 0.75, `a watch link carries cav.${k} (n=brain15:${k}=0.75)`);
  const link = W.fromQuery(W.toQuery({ rules: RS.id, format: "s9", n: `brain15:${k}=0.75`, s: "brain15", seed: "AAAA-BBBB-CCCC" }));
  ok(link.n === `brain15:${k}=0.75`, `... and it survives a round trip through the link (${link.n})`);
}
// the brains before Brain 15, by id (CLAUDE.md pitfall, 17 Dec: never list the brains that come after one)
const BEFORE = ["standard", "easy", "kitA", "kitA2", "kitC", "kitB", "batchC", "kitD", "brain5", "brain6", "brain7", "brain8", "brain9", "brain10", "brain11", "brain12", "brain13", "brain14"];
for (const id of BEFORE) if (DEFAULT_BRAINS[id]) ok(!(DEFAULT_BRAINS[id].cav && Object.keys(NEW).some((k) => k in DEFAULT_BRAINS[id].cav)), `${id} has none of the new settings (frozen)`);

// ---- 2. Game for game
const h = (spec) => W.actionsHash(play(spec).actions);
const spec15 = (b) => Object.keys(NEW).map((k) => `${k}=${b.cav[k]}`).join(",");
for (let g = 0; g < Math.max(1, games); g++) {
  // at the base values, Brain 15 is Brain 13 (9v9, riders on both sides)
  const seed = W.seedFrom(rng("b15-same-s9", g)), b = spec15(base());
  const a = h({ seed, format: "s9", n: "brain13", s: "brain13" }), c = h({ seed, format: "s9", n: `brain15:${b}`, s: `brain15:${b}` });
  ok(a === c, `9v9 game ${g}: Brain 15 at the base values plays Brain 13's game (${a} / ${c})`);
  // the 5v5 and 7v7 identity: no rider, so the shipped values and every screened value play Brain 13's game
  for (const format of ["blitz5", "std7"]) {
    const s2 = W.seedFrom(rng("b15-same-" + format, g)), a2 = h({ seed: s2, format, n: "brain13", s: "brain13" });
    for (const m of ["", ":warmFromRide=1,pursuitSetup=2,riderCaution=2.5"]) {
      const c2 = h({ seed: s2, format, n: "brain15" + m, s: "brain15" + m });
      ok(a2 === c2, `${format} game ${g}: Brain 15${m || " (shipped)"} plays Brain 13's game (${a2} / ${c2})`);
    }
  }
}
{ // read only when taught: untaught, the three settings change nothing (9v9)
  const seed = W.seedFrom(rng("b15-untaught", 0));
  const a = h({ seed, format: "s9", n: "brain15:taught=0", s: "brain15:taught=0" }), b = h({ seed, format: "s9", n: "brain15:taught=0,warmFromRide=1,pursuitSetup=2,riderCaution=2.5", s: "brain15:taught=0,warmFromRide=1,pursuitSetup=2,riderCaution=2.5" });
  ok(a === b, `the settings are read only when cav.taught is 1 (untaught 9v9 game identical: ${a} / ${b})`);
}

// ---- 3. cav.warmFromRide (F043-3): the warm-up's worth from the ride next turn
{ // the reading: a Heavy Cavalry on E8 with a Heavy Anti-Cavalry on D10 (own hex: 1.5; a move hex first: 1.75)
  const st = setup(CAV_N, FIVE, { "N-HC": ["E8", 22], "S-HA": ["D10", 20] }), u = U(st, "N-HC"); u.sp = "warm";
  const own = Bot.rideNext5(st, u, 99), best = Bot.rideBest51(st, u, B15.cav), none = Bot.rideBest51(st, u, Object.assign({}, B15.cav, { rideHexes: 0 }));
  console.log(`  warmFromRide: best Charge next turn from E8 alone ${own}, from E8 and its best move hexes ${best} (guess ${B15.cav.chargeGuess})`);
  ok(none === own && best > own, "warmFromRide: the ride from its own hex is rideNext5's; a move hex first can do better");
  const e0 = Bot.warmEdge(st, u, B15.model, base().cav), e5 = Bot.warmEdge(st, u, B15.model, with15("warmFromRide", 0.5).cav), e1 = Bot.warmEdge(st, u, B15.model, with15("warmFromRide", 1).cav);
  ok(e0 > e5 && e5 > e1 && e1 > 0, `warmFromRide: a ride under the guess lowers the warm-up's worth in steps (0: ${e0.toFixed(2)}, 0.5: ${e5.toFixed(2)}, 1: ${e1.toFixed(2)})`);
  const s2 = setup(CAV_N, FIVE, { "N-HC": ["E8", 22], "S-HA": ["E11", 20] }), u2 = U(s2, "N-HC"); u2.sp = "warm";
  ok(Bot.rideBest51(s2, u2, B15.cav) === B15.cav.chargeGuess && Bot.warmEdge(s2, u2, B15.model, with15("warmFromRide", 1).cav) === Bot.warmEdge(s2, u2, B15.model, base().cav), "warmFromRide: a ride worth the guess keeps the warm-up's worth");
}
{ // the plan: a Light Cavalry that can't move this turn, a lone Heavy Melee in reach: next turn it can only strike it (1 hit)
  const at = (b) => { const st = setup(LCN, FIVE, { "N-LC": ["E8", 14], "S-HM": ["E11", 20] }, { keep: ["N-LC"] }); const u = U(st, "N-LC"); u.moved = E.capOf(st, u); return { st, p: Bot.planTurn5(st, b) }; };
  const p0 = at(B13).p, pb = at(base()).p, p1 = at(with15("warmFromRide", 1)).p;
  { const { st } = at(B13), s2 = E.cloneLite(st), u = U(s2, "N-LC"); u.sp = "warm"; ok(Bot.rideBest51(s2, u, B15.cav) === 1, "warmFromRide plan: the Light Cavalry's best ride next turn is the strike alone (1 hit; guess 2)"); }
  console.log(`  warmFromRide plan: Brain 13 ${steps(p0, "N-LC")}; warmFromRide 1 ${steps(p1, "N-LC")}`);
  ok(steps(pb, "N-LC") === steps(p0, "N-LC") && p0.steps.some((a) => a.uid === "N-LC" && a.type === "warmup"), "warmFromRide 0 plays as Brain 13: it warms Breakaway");
  ok(!p1.steps.some((a) => a.uid === "N-LC" && a.type === "warmup"), "warmFromRide 1: it doesn't warm for a one-hit ride");
}

// ---- 4. cav.pursuitSetup: a braced Light Cavalry beside an enemy that can step away (the plan: the archer two hexes
// off; it rides next to it and braces at 2)
{ const G = E.fieldOf(setup(LCN, FIVE, {}));
  const at = (b) => Bot.planTurn5(setup(LCN, FIVE, { "N-LC": ["E8", 14], "S-LR": ["D9", 12] }), b);
  const p0 = at(B13), pb = at(base()), p2 = at(with15("pursuitSetup", 2));
  console.log(`  pursuitSetup plan: Brain 13 ${steps(p0, "N-LC")}; pursuitSetup 2 ${steps(p2, "N-LC")}`);
  ok(steps(pb, "N-LC") === steps(p0, "N-LC") && !p0.steps.some((a) => a.uid === "N-LC" && a.type === "brace"), "pursuitSetup 0 plays as Brain 13: it attacks the Light Ranged");
  ok(p2.steps.some((a) => a.uid === "N-LC" && a.type === "brace"), "pursuitSetup 2: it braces beside the Light Ranged (Pursuit ready, the archer must choose)");
  // the value: per enemy next to the braced rider with an open hex not next to it; Pursuit's damage x hp + Stamina x stamina
  const st = setup(LCN, FIVE, { "N-LC": ["E8", 14], "S-LR": ["D8", 12] }), u = U(st, "N-LC"); u.braced = true;
  const W = B15.model, c = E.card(st, u), per = W.hp * E.half(c.str * RS.game.pursuitDamagePct / 100) + W.stamina * RS.game.pursuitStamina;
  const cv = (v) => Object.assign({}, B15.cav, { pursuitBrace: 0, pursuitSetup: v, lastFoot: 0 });
  ok(Math.abs(Bot.cav5(st, "N", W, cv(1)) - per) < 1e-9 && Bot.cav5(st, "N", W, cv(0)) === 0, `pursuitSetup: one enemy that can step away is worth ${per.toFixed(2)} at 1, nothing at 0`);
  // the same archer with every open hex next to the rider or taken: it can't step away, so nothing
  const ring = G.NBRS.D8.filter((x) => x !== "E8"), fill = ["S-HM2", "S-HA", "S-LM", "S-HM"], place = { "N-LC": ["E8", 14], "S-LR": ["D8", 12] };
  let i = 0; for (const x of ring) if (G.dist(x, "E8") !== 1 && i < fill.length) place[fill[i++]] = [x, 20];
  if (i === ring.filter((x) => G.dist(x, "E8") !== 1).length) {
    const s3 = setup(LCN, FIVE, place), u3 = U(s3, "N-LC"); u3.braced = true;
    const stuck = !G.NBRS.D8.some((x) => !E.alive(s3).some((y) => y.hex === x) && !G.onFlag(x) && G.dist(x, "E8") !== 1);
    const others = E.alive(s3).filter((e) => e.team === "S" && e.uid !== "S-LR" && G.dist(e.hex, "E8") === 1 && G.NBRS[e.hex].some((x) => !E.alive(s3).some((y) => y.hex === x) && !G.onFlag(x) && G.dist(x, "E8") !== 1)).length;
    ok(stuck && Math.abs(Bot.cav5(s3, "N", W, cv(1)) - others * per) < 1e-9, `pursuitSetup: an enemy with no open hex away from the rider adds nothing (${others} other enemies next to it can step away)`);
  } else ok(false, "pursuitSetup: the test couldn't hem the archer in");
}

// ---- 5. cav.riderCaution: the rider rides in alone (queue item 2), a real 9v9 game
{ // Brain 13 mirror (Brain 15 at its base values when the position was found), 9v9, seed from rng("mine51-s9", 0), South's turn 2: Brain 13 rides its Light Cavalry deep to hit an
  // archer, alone among North's units; at 2.5 it strikes nearer and steps back.
  const seed = W.seedFrom(rng("mine51-s9", 0)), seen = []; let last = null;
  W.playOut({ seed, rules: RS.id, format: "s9", n: "brain13", s: "brain13", mixN: "default", mixS: "default", first: "coin" }, { before(st) { const k = st.turn + st.toMove; if (k !== last && st.phase === "play") { last = k; seen.push(E.cloneLite(st)); } } });
  const st = seen.find((s) => s.turn === 2 && s.toMove === "S"), G = st && E.fieldOf(st);
  if (!st) ok(false, "riderCaution: South's turn 2 position not found");
  else {
    const p0 = Bot.planTurn5(st, B13), pb = Bot.planTurn5(st, base()), p2 = Bot.planTurn5(st, with15("riderCaution", 2.5));
    const end = (p) => { const s = E.cloneLite(st); for (const a of p.steps) E.apply(s, a, () => E.normalDie(s)); return s; };
    const lone = (s) => { const u = U(s, "S-LC"); if (!u || u.hp <= 0) return null; return { hex: u.hex, friend: E.alive(s).some((f) => f.team === "S" && f !== u && G.dist(f.hex, u.hex) === 1), reach: E.alive(s).filter((e) => e.team === "N" && Bot.canThreaten(s, e, u.hex)).length }; };
    const a = lone(end(p0)), c = lone(end(p2));
    console.log(`  riderCaution, seed ${seed} South turn 2: Brain 13 ${steps(p0, "S-LC")} (ends ${JSON.stringify(a)}); 2.5 ${steps(p2, "S-LC")} (ends ${JSON.stringify(c)})`);
    ok(steps(pb, "S-LC") === steps(p0, "S-LC"), "riderCaution 1 plays as Brain 13");
    ok(a && !a.friend && a.reach >= 3, "riderCaution: Brain 13 ends the Light Cavalry alone, in reach of at least three enemies");
    ok(c && (c.friend || c.reach < a.reach), "riderCaution 2.5: it ends next to a friend or in reach of fewer enemies");
  }
}
{ // who counts as out alone: a rider next to a friend, or one whose attack removed an enemy this turn, is scored as now
  const st = setup(CAV_N, FIVE, { "N-HC": ["E10", 22], "N-HM": ["E9", 20], "S-LM": ["E12", 12] }), G = E.fieldOf(st);
  const c25 = with15("riderCaution", 2.5);
  ok(Bot.riderCare51(st, "N", c25) === null, "riderCaution: a rider next to a friend is not out alone");
  U(st, "N-HM").hex = "B4";
  const care = Bot.riderCare51(st, "N", c25);
  ok(care && care.set.has(U(st, "N-HC")) && care.mult === 2.5, "riderCaution: with the friend gone it is out alone, its hits x 2.5");
  ok(Bot.riderCare51(st, "N", base()) === null && Bot.riderCare51(st, "N", with15("riderCaution", 2.5)) !== null, "riderCaution 1: nobody is marked");
  const r1 = Bot.risk5(st, "N", c25, true), r2 = Bot.risk5(st, "N", c25, true, care);
  ok(r2 >= r1, `riderCaution: its risk counts more out alone (${r1.toFixed(2)} -> ${r2.toFixed(2)})`);
  // a kill this turn: the mark on a planned position, and the match's own actions when a plan is made again after a roll
  const s2 = E.cloneLite(st); U(s2, "S-LM").hp = 0; Bot.markKill51(st, s2, "N-HC", c25);
  ok(U(s2, "N-HC")._kill51 === true && Bot.riderCare51(s2, "N", c25) === null, "riderCaution: a rider whose attack removed an enemy this turn is scored as now");
  const s3 = E.cloneLite(st); s3.actions = [{ type: "end" }, { type: "attack", uid: "N-HC", target: "S-LM" }]; U(s3, "S-LM").hp = 0; s3.toMove = "N";
  ok(Bot.kills51(s3, c25) && Bot.kills51(s3, c25).has("N-HC") && Bot.kills51(s3, base()) === null, "riderCaution: an earlier kill this turn is read from the match's actions");
  s3.actions = [{ type: "attack", uid: "N-HC", target: "S-LM" }, { type: "end" }];
  ok(Bot.kills51(s3, c25) === null, "riderCaution: ... but not one from an earlier turn");
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brief 051 Brain 15 checks passed.`);
if (fails) process.exit(1);

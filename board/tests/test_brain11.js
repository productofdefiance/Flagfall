// @test job=brains quick=2 release=10 night=10
// Brain 11 checks (Brief 040): the fort flag (model.fortFlag). Brain 11 is Brain 10 plus one setting that prices our empty
// flag by the threat to it. The four positions of the brief: (1) Brain 10 steps off its flag and lets an adjacent enemy
// finish it, Brain 11 attacks from the flag instead; (2) no enemy can reach the flag, Brain 11 still steps out to attack;
// (3) B4, holder joins, plays as Brain 10; (4) fortFlag 0 plays game for game as Brain 10. Then the fort cost's three
// cases, the rules it reads (the holder's pool, flag pulls and Reload, the goal zone, B4's race check), and legal play.
// node tests/test_brain11.js [games per format, default 10]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"); const BR = require("../brain.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = BR;
const RS = PRESETS.find((p) => p.id === "v3.14");   // pinned by id (Brief 058): the rule set these games were last checked on
const B10 = DEFAULT_BRAINS.brain10, B11 = DEFAULT_BRAINS.brain11;
const RS_B4 = PRESETS.find((p) => p.id === "v3.6");   // Brain 7's holder-joins position (test_brain7.js, test_brain8.js) was built on v3.6
const games = process.argv[2] === undefined ? 10 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const withFort = (v) => { const b = clone(B11); b.model.fortFlag = v; return b; };
const L = (a) => a.map(([id, card]) => ({ id, card }));
const U = (st, id) => E.unitByUid(st, id);
const FIVE = [["HM", "HM"], ["HM2", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
/** A 5v5 position: deploy, then put every unit where the test says ([hex, hp]; hp 0 removes it), `first` to move on
    turn `turn` with a full turn's Command. Specials are spent, so a position is about what it says it is. */
function setup(place, turn, first, rs, pole) {
  rs = rs || RS;
  const st = E.newMatch(rs, { first, lineups: { N: L(FIVE), S: L(FIVE) } });
  for (const team of [first, E.foeOf(first)]) { const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0; for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++]; E.act(st, { type: "deploy", team, placements: p }); }
  for (const uid in place) { const [hex, hp] = place[uid]; U(st, uid).hex = hex; U(st, uid).hp = hp; }
  for (const u of st.units) if (u.sp) u.sp = "used";
  Object.assign(st.pole, pole || {});
  st.turn = turn; st.cmd = rs.game.command;
  return st;
}
const fmt = (p) => p.steps.map((a) => a.type + (a.to ? " " + a.to : a.target ? " " + a.target : "") + "(" + a.uid + ")").join(", ") || "(nothing)";
const after = (st, p) => { const s = E.cloneLite(st); for (const a of p.steps) E.apply(s, a, () => E.normalDie(s)); return s; };
const holderMoves = (p, uid) => p.steps.some((a) => a.uid === uid && a.type === "move");

// ---- The brain and its setting ----
ok(B11 && B11.id === "brain11" && B11.name === "Brain 11 (fort flag)", "Brain 11 exists, named in full");
// Brief 012: Brain 11 also carries its Cavalry settings (the cav group), read only on rule sets with mounted cards.
// Brief 041: and model.arcEmpty (Arc Hit at a hex), read only on rule sets with arcEmptyCentre (v3.12).
{ const a = clone(B11), b = clone(B10); for (const x of [a, b]) { delete x.id; delete x.name; delete x.note; } delete a.model.fortFlag; delete a.model.arcEmpty; delete a.cav;
  delete a.model.arcPair; delete a.model.fortBrace; delete a.model.fortGuard;   // Brief 043: added at values that play as before (test_brain12.js)
  ok(JSON.stringify(a) === JSON.stringify(b), "Brain 11 is Brain 10 (work cap included) with model.fortFlag set and nothing else changed (Cavalry settings and arcEmpty aside)"); }
ok(B11.plan5.workCap === B10.plan5.workCap && B11.plan5.workCap > 0, "Brain 11 keeps Brain 10's work cap");
ok(B11.model.fortFlag > 0, `Brain 11 ships with a fort flag (${B11.model.fortFlag})`);
// Brief 043: Brain 12 is a copy of Brain 11, fort flag included (test_brain12.js checks it differs only in two settings)
// Brief 058: every brain older than Brain 11 (the kits, Brain 5 to Brain 10) has none; brains from Brain 11 on may keep it
const fromB11 = (id) => { const m = /^brain(\d+)$/.exec(id); return !!m && +m[1] >= 11; };
for (const id of Object.keys(DEFAULT_BRAINS)) if (!fromB11(id)) ok(!(DEFAULT_BRAINS[id].model && DEFAULT_BRAINS[id].model.fortFlag), `${id} has no fort flag (frozen)`);
// Brief 043: Brain 12 (a copy of Brain 11 with two settings changed) took over as the default; it keeps the fort flag.
// Brief 058: checked as a property of whichever brain is the default (test_current.js names it).
ok(DEFAULT_BRAINS[BR.DEFAULT_OPPONENT].model && DEFAULT_BRAINS[BR.DEFAULT_OPPONENT].model.fortFlag === B11.model.fortFlag, `the default opponent keeps Brain 11's fort flag (found ${BR.DEFAULT_OPPONENT})`);
ok(BRAIN_LABELS["model.fortFlag"] && BRAIN_LABELS["model.fortFlag"][0] === "Fort flag" && /0 = Brain 10's old cost/.test(BRAIN_LABELS["model.fortFlag"][1]), "the fort flag has the brief's label");
{ const r = W.brainFromSpec("brain11:fortFlag=100");
  ok(r.brain.model.fortFlag === 100 && r.mods === "fortFlag=100", "a watch link can carry a changed fort flag (n=brain11:fortFlag=100)"); }

// ---- 1. The fort: Brain 10 steps off and lets an adjacent enemy finish the flag; Brain 11 attacks from the flag ----
// From a Brain 10 mirror (5v5, v3.10, turn 8, South to move): South's holder on D15 with its pooled flag on 1.2, North's
// Heavy Melee on C14 next to South's goal zone, North's Heavy Archer on E14 next to the holder.
const P1 = { "N-HM": ["D3", 20], "N-HM2": ["C14", 16.5], "N-HA": ["E14", 10.5], "N-LM": ["B10", 0], "N-LR": ["C7", 0],
  "S-HM": ["D15", 2.3333333333333], "S-HM2": ["D11", 15.5], "S-HA": ["E11", 0], "S-LM": ["B11", 0], "S-LR": ["F7", 0] };
{ const st = setup(P1, 8, "S", RS, { S: 8.8333333333333 });
  const p10 = Bot.planTurn5(st, B10), p11 = Bot.planTurn5(st, B11), s10 = after(st, p10), s11 = after(st, p11);
  const left = E.flagLeft(s10, "S"), thr = Bot.flagThreat(s10, "S");
  console.log(`  1. fort: flag ${left.toFixed(1)} left. Brain 10: ${fmt(p10)} (then North could pull ${thr.toFixed(1)}). Brain 11: ${fmt(p11)}`);
  ok(st.toMove === "S" && E.holderOf(st, "S") && E.holderOf(st, "S").uid === "S-HM", "1. South's holder starts on its flag");
  ok(holderMoves(p10, "S-HM") && !E.holderOf(s10, "S"), "1. Brain 10's holder steps off its flag");
  ok(thr >= left && thr > 0, "1. ... where North's units could finish the empty flag next turn");
  ok(Bot.canPullStep(s10, U(s10, "N-HM2"), [...E.fieldOf(s10).GOAL.S]), "1. North's Heavy Melee can step onto South's goal zone and pull (the goal zone read)");
  ok(!holderMoves(p11, "S-HM") && E.holderOf(s11, "S") && E.holderOf(s11, "S").uid === "S-HM", "1. Brain 11's holder stays on its flag");
  ok(p11.steps.some((a) => a.uid === "S-HM" && a.type === "attack"), "1. ... and attacks from it");
  ok(Bot.flagThreat(s11, "S") === 0, "1. a held flag carries no fort cost (attacks on the holder are in the threat sum)");
  // the fort cost read on the position Brain 10 leaves: the enemy could finish it, so it costs the price of a lost match
  ok(Bot.fortCost(s10, "S", B11.model) === B11.model.fortFlag, "1. the fort cost there is fortFlag");
  ok(holderMoves(Bot.planTurn5(st, withFort(0)), "S-HM"), "1. with fortFlag 0 the holder steps off again (Brain 10's play)");
}

// ---- 2. No threat: no enemy can reach the flag, Brain 11's holder still steps out to attack ----
// From a Brain 10 mirror (5v5, v3.10, turn 6, North to move): a lone South Light Melee on F3 by North's goal zone.
const P2 = { "N-HM": ["D3", 20], "N-HM2": ["F6", 14], "N-LM": ["A7", 5.5], "N-LR": ["G10", 0], "N-HA": ["C6", 18],
  "S-HM": ["D15", 20], "S-HM2": ["F9", 20], "S-LM": ["F3", 16], "S-LR": ["D7", 0], "S-HA": ["D10", 18] };
{ const st = setup(P2, 6, "N");
  const p10 = Bot.planTurn5(st, B10), p11 = Bot.planTurn5(st, B11), s11 = after(st, p11);
  console.log(`  2. free: Brain 10: ${fmt(p10)}. Brain 11: ${fmt(p11)} (then South could pull ${Bot.flagThreat(s11, "N").toFixed(1)})`);
  ok(holderMoves(p11, "N-HM") && !E.holderOf(s11, "N"), "2. Brain 11's holder steps off its flag");
  ok(p11.steps.some((a) => a.uid === "N-HM" && a.type === "attack"), "2. ... to attack");
  ok(Bot.flagThreat(s11, "N") === 0 && Bot.fortCost(s11, "N", B11.model) === 0, "2. no enemy could pull the empty flag next turn: no fort cost");
  ok(fmt(p10) === fmt(p11), "2. Brain 11 plays Brain 10's plan here");
}

// ---- 3. B4, holder joins: Brain 11 joins exactly as Brain 10 (Brain 7's position, v3.6) ----
{ const place = { "N-HM": ["E3", 20], "N-HM2": ["D7", 20], "N-HA": ["F7", 18], "N-LM": ["E6", 16], "N-LR": ["B2", 0],
    "S-HM": ["B14", 0], "S-HM2": ["B15", 0], "S-HA": ["B16", 0], "S-LM": ["E17", 16], "S-LR": ["C13", 0] };
  const mk = () => setup(place, 10, "N", RS_B4);
  const st = mk(), c10 = Bot.approach8Context(st, B10), c11 = Bot.approach8Context(st, B11), p10 = Bot.planTurn5(st, B10), p11 = Bot.planTurn5(st, B11);
  console.log(`  3. join: race ${c11.race.us} / ${c11.race.them}, joins ${c11.join}. Brain 10: ${fmt(p10)}. Brain 11: ${fmt(p11)}`);
  ok(c10.join && c11.join && c10.race.us === c11.race.us && c10.race.them === c11.race.them, "3. B4's race check reads the same for both brains, and passes");
  ok(holderMoves(p11, "N-HM"), "3. Brain 11's holder leaves its flag to join the storm");
  ok(fmt(p10) === fmt(p11), "3. Brain 11's plan is Brain 10's");
  // the race check still keeps the holder home when the enemy holder would win the race
  const v = mk(); v.pole.N = 5; const cv = Bot.approach8Context(v, B11), pv = Bot.planTurn5(v, B11);
  ok(!cv.join && !holderMoves(pv, "N-HM"), "3. when the enemy holder would win the race, Brain 11's holder stays (B4's race check)");
}

// ---- The fort cost's three cases, and the rules it reads ----
{ const st = setup(P1, 8, "S", RS, { S: 8.8333333333333 }), M = B11.model;
  const s = E.cloneLite(st); U(s, "S-HM").hex = "E15";   // the holder off its flag: the flag is empty
  const t = Bot.flagThreat(s, "S"), left = E.flagLeft(s, "S");
  ok(t > 0 && t >= left && Bot.fortCost(s, "S", M) === M.fortFlag, `cost: a threat (${t.toFixed(1)}) that could finish the flag (${left.toFixed(1)}) costs fortFlag`);
  const s2 = E.cloneLite(s); s2.pole.S = 0; U(s2, "N-HM2").hex = "C9"; U(s2, "N-HA").hex = "E13"; U(s2, "N-HA").attackedThis = false;   // a fresh flag, only the archer in reach: it can't finish it
  const t2 = Bot.flagThreat(s2, "S");
  ok(t2 < E.flagLeft(s2, "S") && Math.abs(Bot.fortCost(s2, "S", M) - M.pull * t2) < 1e-9, `cost: a smaller threat costs model.pull × threat (${(M.pull * t2).toFixed(1)})`);
  const s3 = E.cloneLite(s); U(s3, "N-HM2").hex = "C9"; U(s3, "N-HA").hex = "E9";   // nobody in reach of South's goal zone
  ok(Bot.flagThreat(s3, "S") === 0 && Bot.fortCost(s3, "S", M) === 0, "cost: no threat costs nothing");
  const s4 = E.cloneLite(s); s4.pole.S = RS.game.poleHP;   // a flag already down
  ok(Bot.flagThreat(s4, "S") === 0, "cost: a flag already down carries no threat");
  // red team H2: a pull is made standing on a goal-zone hex, so a foe counts only if it can step onto one next turn
  // (its walk after the pull's Stamina cost, within its cap), with no attack range added
  { const F = E.fieldOf(s3), goal = [...F.GOAL.S], gd = (h) => Math.min(...goal.map((g) => F.dist(h, g)));
    const lr = U(s3, "N-LR"), c = E.card(s3, lr); lr.hp = c.hp; lr.attackedThis = false; lr.attackedLast = false;
    const hexAt = (d) => F.CELLS.find((h) => gd(h) === d && !E.alive(s3).some((u) => u !== lr && u.hex === h));
    const steps = Math.max(0, Math.min(E.capOf(s3, lr), Math.floor((E.nextStamina(s3, lr) - RS.game.attackCost) / c.hexCost + 1e-9)));
    const at = (d) => { lr.hex = hexAt(d); return { thr: Bot.flagThreat(s3, "S"), hit: goal.some((g) => Bot.canThreaten(s3, lr, g)) }; };
    const far = at(7), near = at(steps), shot = at(steps + 1);
    ok(c.range > 1 && far.thr === 0, `H2: a Light Ranged 7 hexes from our goal zone is no threat (${far.thr})`);
    ok(near.thr > 0, `H2: a Light Ranged that can step into our goal zone (${steps} hexes, its walk after the pull's cost) is a threat (${near.thr.toFixed(1)})`);
    ok(shot.hit && shot.thr === 0, `H2: one hex further (${steps + 1}) it could still shoot a goal-zone hex (canThreaten), but can't stand on one to pull: no threat`);
    lr.hp = 0;
  }
  // Reload: a Reload unit that pulled last turn can't pull next turn, so it adds no threat (v3.10 counts pulls for Reload)
  {
    const s5 = E.cloneLite(s3); U(s5, "N-HA").hex = "E13";
    const base = Bot.flagThreat(s5, "S"); U(s5, "N-HA").attackedThis = true;
    const reload = !!E.card(s5, U(s5, "N-HA")).reload && s5.rs.switches.pullCountsForReload;
    ok(!reload || (base > 0 && Bot.flagThreat(s5, "S") === 0), `Reload: an archer that just pulled or attacked adds no threat next turn (${reload ? "read" : "not in this rule set"})`);
  }
  // the pool: with the holder on its flag, a hit on the holder reaches the flag, so the empty-flag cost doesn't apply
  const s6 = E.cloneLite(st); ok(E.isHolder(s6, U(s6, "S-HM")) && Bot.fortCost(s6, "S", M) === 0, "pool: a holder on its flag shares damage with the flag (one pool), so no fort cost");
}

// ---- 4. fortFlag 0 plays game for game as Brain 10; Brain 11 plays legal, finished games ----
// Brief 041: on v3.12 Brain 11 also differs from Brain 10 by model.arcEmpty, so both are off here.
const zero = () => { const b = withFort(0); b.model.arcEmpty = 0; return b; };
const play = (seed, format, brains) => { const { st } = W.playOut({ seed, rules: RS.id, format, n: "brain10", s: "brain10", mixN: "mixed", mixS: "mixed", first: "coin" }, { brains }); return st; };
for (const format of ["blitz5", "std7"]) for (let g = 0; g < Math.max(1, Math.ceil(games / 5)); g++) {
  const seed = W.seedFrom(rng(`b11-zero:${format}`, g));
  const a = W.actionsHash(play(seed, format, { N: B10, S: B10 }).actions), b = W.actionsHash(play(seed, format, { N: zero(), S: zero() }).actions);
  ok(a === b, `4. ${format} game ${g}: fortFlag 0 plays the same game as Brain 10 (${a} / ${b})`);
}
{ const seed = W.seedFrom(rng("b11-flagdanger", 0)), b = clone(B11); b.model.flagDanger = 0;
  ok(W.actionsHash(play(seed, "blitz5", { N: B11, S: B11 }).actions) === W.actionsHash(play(seed, "blitz5", { N: b, S: b }).actions), "with the fort flag on, flagDanger has no effect (the fort cost replaces it)"); }
{ let finished = 0, total = 0;
  for (const format of ["blitz5", "std7"]) for (let g = 0; g < games; g++) {
    const seed = W.seedFrom(rng(`b11-legal:${format}`, g));
    const st = play(seed, format, g % 2 ? { N: B11, S: B10 } : { N: B10, S: B11 });
    total++; if (st.result) finished++;
  }
  ok(finished === total, `Brain 11 against Brain 10: every game finishes (${finished}/${total})`);
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brain 11 checks passed.`);
process.exit(fails ? 1 : 0);

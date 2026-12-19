// @test job=brains quick=2 release=6 night=6
// Brain 13 checks (Brief 049): Brain 12 plus Brain 9's victory values, an empty per-format block and two holder
// settings from Game 4 (model.fortPull, model.loneHold). With playToFinish, fortPull and loneHold all 0 it plays Brain 12
// game for game; the empty per-format block changes nothing; Game 4's position (seed SWBG-YNVY-7PUT, v3.12, 13v13, turn
// 13): Brain 12 walks its lone holder off the flag, Brain 13 doesn't (both settings, each alone); the settings stay
// silent where they shouldn't fire; the fort flag and the victory term together still guard a flag the enemy could finish
// near the limit; legal play.
// node tests/test_brain13.js [games, default 2]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = require("../brain.js");
const V313 = PRESETS.find((p) => p.id === "v3.13"), V312 = PRESETS.find((p) => p.id === "v3.12");
const B9 = DEFAULT_BRAINS.brain9, B12 = DEFAULT_BRAINS.brain12, B13 = DEFAULT_BRAINS.brain13;
const games = process.argv[2] === undefined ? 2 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const L = (a) => a.map(([id, card]) => ({ id, card }));
const U = (st, id) => E.unitByUid(st, id);
const with13 = (o) => { const b = clone(B13); for (const k in o) { const [g, key] = k.split("."); b[g][key] = o[k]; } return b; };
const steps = (p) => p.steps.map((a) => a.type + (a.to ? " " + a.to : a.target ? " " + a.target : "")).join(", ") || "(nothing)";
const after = (st, p) => { const s = E.cloneLite(st); for (const a of p.steps) E.apply(s, a, () => E.normalDie(s)); return s; };
/** A position on `rs`: these lineups deployed, then each unit where the test says ([hex] or [hex, hp]), `first` to move
    on `turn` with a full turn's Command; specials spent. */
function setup(rs, lineN, lineS, place, opt) {
  opt = opt || {};
  const first = opt.first || "N", st = E.newMatch(rs, Object.assign({ first, lineups: { N: L(lineN), S: L(lineS) } }, opt.size ? { size: opt.size } : {}));
  for (const team of [first, E.foeOf(first)]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in place) { const [hex, hp] = [].concat(place[uid]); U(st, uid).hex = hex; if (hp !== undefined) U(st, uid).hp = hp; }
  for (const u of st.units) if (u.sp) u.sp = "used";
  Object.assign(st.pole, opt.pole || {});
  st.turn = opt.turn || 4; st.toMove = first; st.cmd = E.commandFor(st, first, "full");
  return st;
}

// ---- 1. What Brain 13 is ----
ok(B13 && B13.id === "brain13" && B13.name === "Brain 13 (plays to finish)", "Brain 13 exists, named \"Brain 13 (plays to finish)\"");
ok(JSON.stringify(B13.victory) === JSON.stringify(B9.victory), `Brain 13 carries Brain 9's victory group exactly (${JSON.stringify(B13.victory)})`);
ok(B13.victory.playToFinish === 1 && B13.victory.finish === 3 && B13.victory.clockWin === 1 && B13.victory.draw === 0 && B13.victory.clockLoss === -1 && B13.victory.finished === -1
  && B13.victory.endWeight === 20 && B13.victory.endTurns === 5 && B13.victory.guardBlocks === 1, "... as the brief lists it (1, 3, 1, 0, -1, -1, 20, 5, 1)");
ok(!B13.spend, "Brain 13 has no spend group (it cost wins in brief 020)");
ok(JSON.stringify(B13.perFormat) === JSON.stringify({ 5: {}, 7: {}, 9: {}, 13: {} }), "Brain 13's per-format block is there and empty for 5v5, 7v7, 9v9 and 13v13");
ok(B13.model.fortPull === 1 && B13.model.loneHold === 1, "Brain 13 ships fortPull 1 and loneHold 1");
{ const a = clone(B12), b = clone(B13);
  for (const k of ["id", "name", "note"]) { delete a[k]; delete b[k]; }
  delete b.victory; delete b.perFormat; delete b.model.fortPull; delete b.model.loneHold;
  ok(JSON.stringify(a) === JSON.stringify(b), "Brain 13 is Brain 12 plus victory, perFormat, fortPull and loneHold, nothing else"); }
for (const k of ["model.fortPull", "model.loneHold"]) {
  ok(BRAIN_LABELS[k] && BRAIN_LABELS[k][0] && BRAIN_LABELS[k][1], `${k} has a label on the Opponent tab`);
  const key = k.split(".")[1], r = W.brainFromSpec(`brain13:${key}=0`);
  ok(r.brain.model[key] === 0 && r.mods === `${key}=0`, `a watch link carries ${k} (n=brain13:${key}=0)`);
  const link = W.fromQuery(W.toQuery({ rules: V313.id, format: "blitz5", n: `brain13:${key}=0`, s: "brain13", seed: "AAAA-BBBB-CCCC" }));
  ok(link.n === `brain13:${key}=0`, `... and it survives a round trip through the link (${link.n})`);
}
for (const id of ["standard", "easy", "kitA", "kitA2", "kitC", "kitB", "batchC", "kitD", "brain5", "brain6", "brain7", "brain8", "brain9", "brain10", "brain11", "brain12"]) if (DEFAULT_BRAINS[id]) {   // Brief 059: the brains before Brain 13, by id (CLAUDE.md pitfall: never list the ones after it)
  const b = DEFAULT_BRAINS[id];
  ok(!(b.model && ("fortPull" in b.model || "loneHold" in b.model)), `${id} has neither holder setting (frozen)`);
}
ok(W.brainFromSpec("brain13:fortPull=0").brain.model.fortPull === 0 && W.brainFromSpec("brain13:endWeight.5=40").brain.perFormat[5].endWeight === 40, "a watch link sets a 5v5-only value in the per-format block (endWeight.5=40)");

// ---- 2. Off, it is Brain 12; the empty per-format block changes nothing ----
const play = (spec, brains) => W.playOut(Object.assign({ mixN: "default", mixS: "default", first: "coin" }, spec), brains ? { brains } : undefined).st;
{ const off = with13({ "victory.playToFinish": 0, "model.fortPull": 0, "model.loneHold": 0 });
  for (const [rules, format] of [[V313.id, "blitz5"], [V313.id, "s9"], [V312.id, "std7"]]) for (let g = 0; g < Math.max(1, Math.ceil(games / 2)); g++) {
    const seed = W.seedFrom(rng(`b13-off:${rules}:${format}`, g));
    const a = play({ seed, format, rules, n: "brain12", s: "brain12" }), b = play({ seed, format, rules, n: "brain12", s: "brain12" }, { N: off, S: off });
    ok(W.actionsHash(a.actions) === W.actionsHash(b.actions), `${rules} ${format} game ${g}: Brain 13 with playToFinish, fortPull and loneHold 0 plays Brain 12's game (${W.actionsHash(a.actions)} / ${W.actionsHash(b.actions)})`);
  }
  const none = clone(B13); delete none.perFormat;
  for (const format of ["blitz5", "s13"]) {
    const seed = W.seedFrom(rng(`b13-pf:${format}`, 0));
    const a = play({ seed, format, rules: V313.id, n: "brain13", s: "brain13" }), b = play({ seed, format, rules: V313.id, n: "brain13", s: "brain13" }, { N: none, S: none });
    ok(W.actionsHash(a.actions) === W.actionsHash(b.actions), `${format}: the empty per-format block plays the same game as none at all (${W.actionsHash(a.actions)} / ${W.actionsHash(b.actions)})`);
  } }

// ---- 3. Game 4 (seed SWBG-YNVY-7PUT, rule set v3.12, 13v13, North to move on turn 13, specials spent) ----
const G4S = [["HA", "HA"], ["HA2", "HA"], ["HA3", "HA"], ["HM2", "HM"], ["HM3", "HM"], ["HR", "HR"], ["HR2", "HR"], ["HR3", "HR"], ["HR4", "HR"]];
const G4P = { "N-HM": "G4", "S-HA3": "G7", "S-HM2": "I7", "S-HM3": "E7", "S-HA": "J6", "S-HA2": "D6", "S-HR3": "F8", "S-HR4": "H8", "S-HR": "F9", "S-HR2": "H9" };
const g4 = (extraN, extraP) => setup(V312, [["HM", "HM"]].concat(extraN || []), G4S, Object.assign({}, G4P, extraP || {}), { size: 13, turn: 13 });
{ const st = g4();
  ok(E.fieldOf(st).FLAG.N === "G4" && E.isHolder(st, U(st, "N-HM")) && E.alive(st).filter((u) => u.team === "N").length === 1, "Game 4: North's Heavy Melee holds G4, its side's last unit");
  const p12 = Bot.planTurn5(st, B12), s12 = after(st, p12);
  ok(U(s12, "N-HM").hex === "G2", `Brain 12 walks its holder to G2, as in Game 4 (${steps(p12)})`);
  const t12 = Bot.flagThreat(s12, "N"), b12 = Bot.bestPull13(s12, "N");
  ok(Math.abs(t12 - 8) < 1e-9 && E.flagLeft(s12, "N") === 10, `... where flagThreat reads 8 against 10 left (${t12})`);
  ok(b12 >= 10, `... while the best single pull with Support, on the top die, reaches the flag (${b12} against 10)`);
  const race = Bot.race13(st, "N", B13);
  ok(!race.ok && race.them < race.us, `the lone holder's race: its attack needs ${race.us} turns, the enemy's pulls ${race.them}: leaving doesn't win`);
  for (const [label, B] of [["both settings", B13], ["fortPull alone", with13({ "model.loneHold": 0 })], ["loneHold alone", with13({ "model.fortPull": 0 })]]) for (let run = 0; run < 3; run++) {
    const p = Bot.planTurn5(g4(), B), s = after(g4(), p);
    ok(U(s, "N-HM").hex === "G4", `Brain 13, ${label}, run ${run + 1}: the holder stays on G4 (${steps(p)})`);
  }
  const off = with13({ "model.fortPull": 0, "model.loneHold": 0 }), po = Bot.planTurn5(g4(), off), so = after(g4(), po);
  console.log(`  Brain 13 with both holder settings off (Brain 12 + victory values), Game 4: ${steps(po)}; holder ends on ${U(so, "N-HM").hex}`);
  ok(true, "both off: Brain 13 may leave (printed above)"); }

// ---- 4. The settings stay silent where they shouldn't fire ----
{ // (a) no enemy can pull next turn: South's two units are too far from North's goal zone to step in and pull, one of
  // them in reach of North's lone holder. The holder steps out to attack, with the settings on and off alike.
  const st = setup(V313, [["HM", "HM"]], [["LR", "LR"], ["HR", "HR"]], { "N-HM": "G4", "S-LR": ["G7", 3], "S-HR": "G20" }, { size: 13, turn: 13 });
  const t = (s) => E.alive(s).filter((e) => e.team === "S").some((e) => Bot.canPullStep(s, e, [...E.fieldOf(s).GOAL.N]));
  const p13 = Bot.planTurn5(st, B13), s13 = after(st, p13), pOff = Bot.planTurn5(st, with13({ "model.fortPull": 0, "model.loneHold": 0 }));
  ok(!t(s13), "(a) no South unit can step onto North's goal zone and pull next turn, after the holder's move");
  ok(U(s13, "N-HM").hex !== "G4" && p13.steps.some((a) => a.type === "attack"), `(a) the lone holder still steps out to attack (${steps(p13)})`);
  ok(steps(p13) === steps(pOff), `(a) the same plan with both settings off (${steps(pOff)})`); }
{ // (b) the holder isn't the last unit: loneHold is silent (a second North unit far away, Game 4 otherwise)
  const st = g4([["LR", "LR"]], { "N-LR": "G24" });
  ok(Bot.lone13Context(st, B13) === null, "(b) with a second North unit there is no lone-holder reading");
  const a = Bot.planTurn5(st, B13), b = Bot.planTurn5(g4([["LR", "LR"]], { "N-LR": "G24" }), with13({ "model.loneHold": 0 }));
  ok(steps(a) === steps(b), `(b) loneHold on and off play the same turn (${steps(a)} / ${steps(b)})`); }
{ // (c) fortPull is silent while our flag is held, and when no enemy can pull next turn
  const st = g4();
  ok(Bot.bestPull13(st, "N") === 0, "(c) the best pull reads 0 while the holder is on the flag");
  const far = setup(V313, [["HM", "HM"]], [["LR", "LR"], ["HR", "HR"]], { "N-HM": "G10", "S-LR": "G20", "S-HR": "H20" }, { size: 13, turn: 13 });
  ok(Bot.bestPull13(far, "N") === 0 && Bot.fortCost(far, "N", B13.model) === 0, "(c) and 0 (no fort cost) when no enemy can pull next turn"); }

// ---- 5. The fort flag and the victory term both price being finished (interaction) ----
// 5v5, v3.13, North to move on turn 24 of 25; North's flag (D3) has 4 left; South's Heavy Melee (4 HP) at D5, two hexes
// out, its Heavy Anti-Cavalry and Light Melee next to the goal zone. North's holder could step to D4 and finish the hurt
// Heavy Melee, leaving the flag where one pull ends the match. Brain 13 guards the flag at least as Brain 12 does.
{ const FIVE = [["HM", "HM"], ["HM2", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
  const mk = () => setup(V313, FIVE, FIVE, { "N-HM": "D3", "N-HM2": "D9", "N-HA": "C9", "N-LM": "E9", "N-LR": "D10", "S-HM": "D15", "S-HM2": ["D5", 4], "S-HA": "E5", "S-LM": "C5", "S-LR": "C11" }, { size: 5, turn: 24, pole: { N: 6 } });
  const st = mk(), left = E.flagLeft(st, "N");
  ok(E.fieldOf(st).FLAG.N === "D3" && E.isHolder(st, U(st, "N-HM")) && left === 4, `set-up: North's holder on D3 with ${left} left`);
  const p12 = Bot.planTurn5(mk(), B12), p13 = Bot.planTurn5(mk(), B13), s12 = after(mk(), p12), s13 = after(mk(), p13);
  const on12 = E.isHolder(s12, U(s12, "N-HM")), on13 = E.isHolder(s13, U(s13, "N-HM"));
  ok(!on12 || on13, `near the limit: Brain 13's holder stays whenever Brain 12's does (12: ${steps(p12)}; 13: ${steps(p13)})`);
  ok(on13, "Brain 13's holder stays on its flag");
  // what each pricing says about the holder stepping to D4, from the same position
  const off = E.cloneLite(st); U(off, "N-HM").hex = "D4";
  const fort = Bot.fortCost(off, "N", B13.model), d = Bot.victory9Detail(off, "N", B13), d0 = Bot.victory9Detail(st, "N", B13);
  console.log(`  interaction: holder on D4: fortCost ${fort.toFixed(1)}; victory term's chance of being finished ${d0.them.toFixed(2)} on the flag -> ${d.them.toFixed(2)} off it (expected ending ${d0.ev.toFixed(2)} -> ${d.ev.toFixed(2)})`);
  ok(fort >= B13.model.fortFlag - 1e-9 && d.ev <= d0.ev + 1e-9, "both prices agree: leaving costs the fort flag and lowers the expected ending (they add, never cancel)"); }

// ---- 6. Legal play: Brain 13 against Brain 12, every format, v3.13 ----
{ let played = 0, unfinished = 0;
  for (const format of ["blitz5", "std7", "s9", "s13"]) for (let g = 0; g < Math.max(1, Math.floor(games / 2)); g++) {
    const seed = W.seedFrom(rng(`b13-legal:${format}`, g));
    const { st } = W.playOut({ rules: V313.id, format, seed, n: "brain13", s: "brain12", first: "coin", mixN: "default", mixS: "default" }, { step: () => {} });
    played++; if (!st.result) unfinished++;
  }
  ok(unfinished === 0, `Brain 13 against Brain 12 finishes every game (${played} games, all four formats)`); }


// F049-1 (the Editor, 14 Dec): Brain 13 is the default opponent; the release run reads it from brain.js
{ const BRd = require("../brain.js"); ok(!!BRd.DEFAULT_BRAINS[BRd.DEFAULT_OPPONENT], "the default opponent is a built-in brain (Brain 13 was it from F049-1; Brief 051: this test no longer names the default)"); }

console.log(`${n - fails}/${n} Brain 13 checks passed`);
process.exit(fails ? 1 : 0);

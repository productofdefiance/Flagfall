// @test job=brains quick=1 release=2 night=2
// Brain 18 checks (Brief 067): Brain 17 plus settings that ship off (approach.respectOnce, standoff, quietStart;
// model.killBonus, fortSoon) and a new value of an old one (model.holdEvade 3). As copied it plays Brain 17 game for
// game; each setting has a position that differs with it on; approach.respect's trap (any value above 0 is "on") is
// recorded; six hand-made positions (P1 to P6) print Brain 17 beside Brain 18; the lab's new readings are checked.
// Every position here is made up by hand.
// node tests/test_brain18.js [games, default 1]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = require("../brain.js");
const { MEASURES } = require("../../sims/lab/measures.js");
const RS = PRESETS.find((p) => p.id === "v3.18"), B17 = DEFAULT_BRAINS.brain17, B18 = DEFAULT_BRAINS.brain18;
const games = process.argv[2] === undefined ? 1 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const U = (st, id) => E.unitByUid(st, id);
const spec18 = (mods) => W.brainFromSpec("brain18:" + mods).brain;
const NEW = { "approach.respectOnce": 0, "approach.standoff": 0, "approach.quietStart": 6, "model.killBonus": 0, "model.fortSoon": 0 };
const OFF = "respect=0,respectOnce=0,standoff=0,killBonus=0,fortSoon=0,fortBrace=0,fortGuard=0,holdEvade=1";

/** A position on v3.18: `units` { uid: [card, hex, hp?] } on the field of `size`, `toMove` to move with a full turn's
    Command, every unit rested, specials spent except those in `warm` (warmed last turn) and `ready` (charged). */
function setup(units, opt) {
  const o = opt || {}, rs = o.rs || RS, L = (t) => Object.keys(units).filter((k) => k[0] === t).map((k) => ({ id: k.slice(2), card: units[k][0] }));
  const st = E.newMatch(rs, { first: "N", size: o.size || 7, lineups: { N: L("N"), S: L("S") } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in units) { const u = U(st, uid), [, hex, hp] = units[uid]; u.hex = hex; if (hp !== undefined) u.hp = hp; }
  for (const u of st.units) { u.sp = !u.sp ? u.sp : (o.warm || []).includes(u.uid) ? "warm" : (o.ready || []).includes(u.uid) ? "charged" : "used"; u.stam = E.baseStamina ? E.baseStamina(st, u) : E.card(st, u).stamina || rs.game.stamina; u.done = false; u.moved = 0; u.braced = (o.braced || []).includes(u.uid); }
  st.toMove = o.toMove || "N"; st.turn = o.turn || 5; st.cmd = E.commandFor(st, st.toMove, "full");
  return st;
}
const say = (a) => a.type === "end" ? "End turn" : `${a.uid} ${a.type}${a.to ? " " + a.to : a.target ? " " + a.target : ""}`;
/** The brain plays the side to move to its End turn, every roll the normal one. Returns its actions. */
function playTurn(st, B) {
  const team = st.toMove, out = [];
  for (let i = 0; i < 60 && st.phase === "play" && st.toMove === team; i++) {
    const a = Bot.chooseAction(st, B, () => 0.5).action, r = E.act(st, a, () => E.normalDie(st));
    if (!r.ok) throw new Error(`refused: ${say(a)}: ${r.error}`);
    out.push(a);
  }
  return out;
}
const isHit = (a) => a.type === "attack" || a.type === "special" || a.type === "pull";
/** The other side only does this each turn: `each(st)` gives its actions; then it ends its turn. */
function script(st, each) { for (const a of each(st)) E.act(st, a, () => E.normalDie(st)); if (st.phase === "play") E.act(st, { type: "end" }); }

// ---- 1. What Brain 18 is
ok(B18 && B18.id === "brain18" && /^Brain 18 \(/.test(B18.name) && B18.note, "Brain 18 exists with its name and note");
for (const [k, v] of Object.entries(NEW)) {
  const [g, key] = k.split(".");
  ok(typeof B18[g][key] === "number" && !(key in B17[g]), `Brain 18 carries ${k}; Brain 17 has none (frozen)`);
  ok(BRAIN_LABELS[k] && BRAIN_LABELS[k][0] && BRAIN_LABELS[k][1], `${k} has a label on the Opponent tab`);
  const s = `brain18:${key}=3`, link = W.fromQuery(W.toQuery({ rules: RS.id, format: "blitz5", n: s, s: "brain18", seed: "AAAA-BBBB-CCCC" }));
  ok(W.brainFromSpec(s).brain[g][key] === 3 && link.n === s && W.problem(link) === null, `a watch link carries ${k} (${link.n})`);
  const back = clone(W.brainFromSpec("brain18:" + OFF).brain); ok(back[g][key] === v, `${k} is ${v} with every setting off`);
}
ok(/3: as 1/.test(BRAIN_LABELS["model.holdEvade"][1]), "holdEvade's line explains the value 3");
{ const back = clone(spec18(OFF)); for (const k of Object.keys(NEW)) { const [g, key] = k.split("."); delete back[g][key]; }
  for (const f of Object.keys(back.perFormat)) for (const key of ["respect", "respectOnce", "warmedRespect", "standoff", "killBonus", "fortSoon", "tempoFirst", "tempoSecond"]) delete back.perFormat[f][key];
  back.approach.warmedRespect = B17.approach.warmedRespect;   // read only with respect on
  Object.assign(back, { id: B17.id, name: B17.name, note: B17.note });
  ok(JSON.stringify(back) === JSON.stringify(B17), "with every new setting off, Brain 18 is Brain 17 but for its id, name, note and the new keys"); }

// ---- 2. Game for game with everything off, all four formats
const hash = (o) => W.actionsHash(W.playOut(Object.assign({ rules: RS.id, mixN: "default", mixS: "default", first: "coin" }, o)).st.actions);
for (const [format, count] of [["blitz5", games * 2], ["std7", games], ["s9", games], ["s13", games]]) for (let g = 0; g < count; g++) {
  const seed = W.seedFrom(rng("b18-same-" + format, g)), off = "brain18:" + OFF;
  const a = hash({ seed, format, n: "brain17", s: "brain17" }), b = hash({ seed, format, n: off, s: off });
  ok(a === b, `${format}: Brain 18 with every new setting off plays Brain 17's game ${g} (${a} / ${b})`);
}

// ---- 3. approach.respect is a switch (the trap): 0.5 and 1 play the same game; 0 plays another
{ const format = "blitz5"; let differ = 0;
  for (let g = 0; g < 4; g++) {
    const seed = W.seedFrom(rng("b18-respect", g)), h = (r) => { const s = "brain18:respect=" + r; return hash({ seed, format, n: s, s }); };
    const half = h(0.5), one = h(1);
    ok(half === one, `respect 0.5 and 1 play the same game ${g} (${half} / ${one}): the weight is warmedRespect`);
    if (h(0) !== one) differ++;
    if (g >= 1 && differ) break;
  }
  ok(differ, "respect 0 plays a different game (the switch is read)"); }

// ---- 4. respectOnce: a warm special charges one unit, not every unit in its reach
{ const st = setup({ "N-H": ["HM", "E3"], "N-HM2": ["HM", "D8"], "N-LM": ["LM", "E8"], "N-LR": ["LR", "F8"], "S-H": ["HM", "E17"], "S-HR": ["HR", "E12"] }, { warm: ["S-HR"] });
  const cost = (m) => { const B = spec18("respect=1,warmedRespect=1," + m), Bc = Bot.context5(st, B); return Bot.approach8Cost(st, "N", Bc, Bc._c8); };
  const hr = U(st, "S-HR"), lose = (id) => { const u = U(st, id), d = Bot.specHit(st, hr, u, B18.cav, Bot.arcPairOn(st, B18)), hp = E.effHp(st, u); return Math.min(d, hp) + (d >= hp - 1e-9 ? B18.model.unit : 0); };
  const each = ["N-HM2", "N-LM", "N-LR"].map(lose), all = cost("respectOnce=0"), once = cost("respectOnce=1");
  ok(["N-HM2", "N-LM", "N-LR"].every((id) => Bot.canThreaten(st, hr, U(st, id).hex, Bot.reachNext(st, hr))), "respectOnce: three units stand in one Bullseye's reach");
  ok(Math.abs(all - each.reduce((a, b) => a + b, 0)) < 1e-9, `respectOnce 0: it charges all three (${all.toFixed(2)})`);
  ok(Math.abs(once - Math.max(...each)) < 1e-9 && once < all, `respectOnce 1: it charges only the dearest (${once.toFixed(2)})`);
  const sq = setup({ "N-H": ["HM", "F4"], "N-HM2": ["HM", "F10"], "S-H": ["HM", "F20"], "S-HC": ["HC", "F13"] }, { size: 9, warm: ["S-HC"] });
  const c9 = (m) => { const Bc = Bot.context5(sq, spec18("respect=1,warmedRespect=1," + m)); return Bot.approach8Cost(sq, "N", Bc, Bc._c8); };
  const hc = U(sq, "S-HC"), t = U(sq, "N-HM2");
  ok(Math.abs(c9("respectOnce=1") - Math.min(20, Bot.specHit(sq, hc, t, B18.cav, 0))) < 1e-9 && c9("respectOnce=1") > c9("respectOnce=0"),
    `respectOnce 1: a warm Charge counts at chargeGuess (${c9("respectOnce=1")}), not at a plain hit (${c9("respectOnce=0")})`); }

// ---- 5. standoff: fear falls after quietStart quiet side-turns, never in the opening
{ const st = setup({ "N-H": ["HM", "E3"], "N-HM2": ["HM", "E8", 19], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E12"] });
  const after = (list) => { st.actions = list.map((type) => ({ type })); return st; }, ends = (k) => Array(k).fill("end"), A = spec18("standoff=0.5").approach;
  const fear = (k) => Bot.fear18(after(["attack"].concat(ends(k + 1))), A);
  ok(Bot.quiet18(after(["attack"].concat(ends(1)))) === 0 && Bot.quiet18(after(["attack"].concat(ends(4)))) === 3 && Bot.quiet18(after(ends(9).concat(["move", "attack"]))) === 0, "quiet side-turns are counted from the action list, and an attack resets them");
  ok(["special", "pull"].every((t) => Bot.quiet18(after(ends(9).concat([t, "end"]))) === 0) && Bot.quiet18(after(["attack"].concat(ends(3), ["move", "brace", "warmup"]))) === 2, "a special or pull resets it too; a move, brace or warm-up doesn't");
  ok(fear(0) === 1 && fear(6) === 1 && fear(7) === 0.875 && fear(8) === 0.75 && fear(10) === 0.5 && fear(20) === 0.5, `standoff 0.5: full fear to 6 quiet side-turns, half from 10 (${[6, 7, 8, 9, 10, 20].map(fear).join(", ")})`);
  ok(Bot.fear18(after(["attack"].concat(ends(20))), B17.approach) === 1, "Brain 17's fear never falls");
  const Bc = Bot.context5(after(["attack"].concat(ends(21))), spec18("standoff=0.5,respect=1,warmedRespect=0.5"));
  ok(Bc.model.risk === B18.model.risk * 0.5 && Bc._c8.respect === 0.25, "both model.risk and warmedRespect fall");
  U(st, "N-HM2").hp = 20;
  ok(Bot.opening8(st) && Bot.fear18(after(ends(20)), A) === 1, "never during the opening (no unit hurt yet)"); }

// ---- 6. holdEvade 3: a waiting unit holds only for a friend whose attack would count its Support
{ const at = (o) => { const st = setup({ "N-H": ["HM", "E3"], "N-LM": ["LM", "E10"], "N-HM2": ["HM", o.friend], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E11"] }, { rs: o.rs });
    const lm = U(st, "N-LM"); Object.assign(lm, { evadeFrom: "S-HM2", attackedThis: true, moved: 0, stam: 2 }); if (o.done) U(st, "N-HM2").done = true; return st; };
  const may = (o) => { const st = at(o); return Bot.mayHold18(st, U(st, "N-LM")); };
  const F = E.fieldOf(at({ friend: "E5" })), beside = F.NBRS.E11.find((h) => h !== "E10" && F.dist(h, "E10") > 1), near = F.NBRS[beside].find((h) => F.dist(h, "E11") === 2);
  const brake = W.rulesFor({ rules: RS.id, set: { "switches.evadeWaitSupport": false } });
  ok(may({ friend: beside }), "holdEvade 3: a friend next to the target that can still attack: it may wait");
  ok(may({ friend: near }), "holdEvade 3: ... or one that can move there and attack");
  ok(!may({ friend: beside, done: true }), "holdEvade 3: a friend that has ended its turn: it may not");
  ok(!may({ friend: "E5" }), "holdEvade 3: a friend too far to attack: it may not");
  ok(!may({ friend: beside, rs: brake }), "holdEvade 3: never under the brake (a waiting unit gives no Support)");
  const B3 = spec18("holdEvade=3"), B1 = spec18("holdEvade=1"), firstOf = (st, B) => { const p = Bot.planTurn5(st, B); return p.steps[0]; };
  // the friend has a kill of its own elsewhere, on a target the waiting unit isn't next to
  const s3 = setup({ "N-H": ["HM", "E3"], "N-LM": ["LM", "E10"], "N-HM2": ["HM", "B8"], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E11"], "S-LA": ["LA", "B9", 3] });
  Object.assign(U(s3, "N-LM"), { evadeFrom: "S-HM2", attackedThis: true, stam: 2 });
  const a3 = firstOf(E.clone(s3), B3), a1 = firstOf(E.clone(s3), B1);
  console.log(`  holdEvade: no friend can use the wait. 3 opens with ${say(a3)}; 1 opens with ${say(a1)}`);
  ok(a3 && a3.uid === "N-LM" && a3.type === "move", "holdEvade 3: with nobody to support, it settles its step before any other unit acts");
  ok(a1 && a1.uid !== "N-LM", "holdEvade 1: another unit goes first and the Evade waits"); }

// ---- 7. killBonus: extra for each enemy unit removed, nothing for our own losses
{ const units = { "N-H": ["HM", "E3"], "N-HM2": ["HM", "E9"], "N-LM": ["LM", "B9"], "S-H": ["HM", "E17"], "S-LM": ["LM", "E10"], "S-LA": ["LA", "H9"] };
  const st = setup(units), v = (s, k) => Bot.value5(s, "N", Bot.context5(s, spec18("killBonus=" + k)));
  const dead = (id) => { const s = E.clone(st); U(s, id).hp = 0; return s; };
  ok(Math.abs(v(st, 5) - v(st, 0)) < 1e-9, "killBonus: nothing while no enemy unit is removed");
  ok(Math.abs(v(dead("S-LM"), 5) - v(dead("S-LM"), 0) - 5) < 1e-9, "killBonus 5: an enemy unit removed is worth 5 more");
  ok(Math.abs(v(dead("N-LM"), 5) - v(dead("N-LM"), 0)) < 1e-9, "killBonus 5: our own loss keeps its price"); }

// ---- 8. fortSoon: fort defence two enemy turns ahead
{ const st = setup({ "N-H": ["HM", "E3", 6], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E9"], "S-HM3": ["HM", "D8"], "S-HA": ["HA", "F9"] }, { braced: ["N-H"] });
  st.pole.N = 6;
  const W0 = spec18("fortBrace=1").model, W1 = spec18("fortBrace=1,fortSoon=1").model, h = U(st, "N-H");
  ok(!E.alive(st).some((e) => e.team === "S" && Bot.canThreaten(st, e, h.hex)) && Bot.fortDefence(st, "N", W0) === 0, "fortSoon 0: enemies six hexes off can't strike next turn, so a brace on the flag is worth nothing");
  ok(E.alive(st).filter((e) => e.team === "S" && Bot.threatSoon18(st, e, h.hex)).length === 3, "fortSoon 1: three of them could strike within two turns; the one on its own flag couldn't");
  ok(Bot.fortDefence(st, "N", W1) > 0, `fortSoon 1: the brace is worth the HP it saves over those hits (${Bot.fortDefence(st, "N", W1)})`);
  const braces = (B) => playTurn(E.clone(Object.assign(clone(st), { units: clone(st).units.map((u) => Object.assign(u, { braced: false })) })), B).some((a) => a.uid === "N-H" && a.type === "brace");
  const b0 = braces(spec18("fortBrace=1")), b1 = braces(spec18("fortBrace=1,fortSoon=1"));
  ok(!b0 && b1, `fortSoon: alone on its flag with them two turns away, it braces at 1 (${b1}) and not at 0 (${b0})`); }

// ---- 8b. warmSlack below 0: a warm special counts for a target still that many hexes out of reach next turn
{ const at = (hex) => setup({ "N-H": ["HM", "E3"], "N-HR": ["HR", "E5"], "S-H": ["HM", "E17"], "S-HM2": ["HM", hex] }, { warm: ["N-HR"] });
  const edge = (st, k) => { const B = spec18("warmSlack=" + k), off = spec18("warmSlack=" + k + ",special=0"); return Bot.value5(st, "N", Bot.context5(st, B)) - Bot.value5(st, "N", Bot.context5(st, off)); };
  const far = {}; for (const k of [0, -1, -2, -3]) { far[k] = 0; for (let r = 6; r <= 15; r++) if (edge(at("E" + r), k) > 1e-9) far[k] = r; }
  ok(far[0] > 0 && far[-1] === far[0] + 1 && far[-2] === far[0] + 2 && far[-3] === far[0] + 3, `warmSlack: each step below 0 values a warm Bullseye one hex further (${JSON.stringify(far)})`); }

// ---- 9. The positions: Brain 17 beside Brain 18
const SHIP = B18, STAND = spec18("standoff=" + (B18.approach.standoff || 1));
/** P1: four Heavy foot units five hexes from two Heavy Cavalry that warm Charge again every turn. */
function p1(B) {
  const st = setup({ "N-H": ["HM", "F4"], "N-HM2": ["HM", "D8"], "N-HA": ["HA", "E8"], "N-HM3": ["HM", "G8"], "N-HA2": ["HA", "H8", 17],
    "S-H": ["HM", "F20"], "S-HC": ["HC", "E13"], "S-HC2": ["HC", "G13"] }, { size: 9, warm: ["S-HC", "S-HC2"] });
  for (let t = 1; t <= 14; t++) {
    if (playTurn(st, B).some(isHit)) return t;
    if (st.phase !== "play") return null;
    script(st, (s) => ["S-HC", "S-HC2"].filter((uid) => E.options(s, uid).special && E.options(s, uid).special.warmup).map((uid) => ({ type: "warmup", uid })));
  }
  return null;
}
{ const t17 = p1(B17), t18 = p1(SHIP), tOn = p1(STAND), w = (t) => (t === null ? "none in 14" : `turn ${t}`);
  console.log(`  P1 first attack, of its own turns: Brain 17 ${w(t17)}; Brain 18 ${w(t18)}; Brain 18 with standoff ${STAND.approach.standoff} ${w(tOn)}`);
  ok(tOn !== null && tOn <= 12, `P1: with standoff on it attacks within 12 of its own turns (${w(tOn)})`);
  if (SHIP.approach.standoff > 0) ok(t18 !== null && t18 <= 12, `P1: Brain 18 as shipped attacks within 12 of its own turns (${w(t18)})`); }
/** P2: seven units four and five hexes from a lone keeper that braces every turn. */
function p2(B) {
  const st = setup({ "N-HM": ["HM", "E12"], "N-HA": ["HA", "D12"], "N-HR": ["HR", "F12"], "N-LM": ["LM", "C13"], "N-LA": ["LA", "G13"], "N-LR": ["LR", "D13"], "N-HM2": ["HM", "F13", 15], "S-H": ["HM", "E17"] }, { braced: ["S-H"] });
  for (let t = 1; t <= 12; t++) { if (playTurn(st, B).some(isHit)) return t; if (st.phase !== "play") return t; script(st, () => [{ type: "brace", uid: "S-H" }]); }
  return null;
}
/** P3: Light units one move from three warm Breakaways: how many end in reach. */
function p3(B) {
  const st = setup({ "N-H": ["HM", "F4"], "N-LM": ["LM", "D7"], "N-LA": ["LA", "E7"], "N-LR": ["LR", "G7"], "N-LM2": ["LM", "H7", 15], "S-H": ["HM", "F20"], "S-LC": ["LC", "D16"], "S-LC2": ["LC", "F17"], "S-LC3": ["LC", "H16"] }, { size: 9, warm: ["S-LC", "S-LC2", "S-LC3"] });
  const inReach = () => ["N-LM", "N-LA", "N-LR", "N-LM2"].filter((id) => E.alive(st).some((e) => e.team === "S" && e.sp === "warm" && Bot.canThreaten(st, e, U(st, id).hex, Bot.reachNext(st, e)))).length;
  const before = inReach(); playTurnNoEnd(st, B); return `${before} -> ${inReach()}`;
}
function playTurnNoEnd(st, B) { for (let i = 0; i < 60; i++) { const a = Bot.chooseAction(st, B, () => 0.5).action; if (a.type === "end") return; const r = E.act(st, a, () => E.normalDie(st)); if (!r.ok) throw new Error(r.error); } }
/** P4: a 2 HP enemy next to a unit that has not acted, a healthy target elsewhere: which one it hits. */
function p4(B) {
  const st = setup({ "N-H": ["HM", "E3"], "N-HM2": ["HM", "E9"], "S-H": ["HM", "E17"], "S-LA": ["LA", "E10", 2], "S-LR": ["LR", "D9"] });
  st.cmd = 1;
  return playTurn(st, B).filter(isHit).map((a) => a.target).join(", ") || "neither";
}
/** P5: its lone holder on its flag, enough enemies in reach to remove it even if braced: does it brace? */
function p5(B) {
  const st = setup({ "N-H": ["HM", "E3", 6], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E6"], "S-HM3": ["HM", "D6"], "S-HA": ["HA", "F6"], "S-LM": ["LM", "G7"] });
  st.pole.N = 6;
  return playTurn(st, B).filter((a) => a.type !== "end").map(say).join(", ") || "End turn";
}
/** P6: two lines of six Heavy Ranged six hexes apart, the enemy's Bullseyes warm: over five of its turns. */
function p6(B) {
  const cols = ["B", "C", "D", "F", "G", "H"], units = { "N-H": ["HM", "E3"], "S-H": ["HM", "E17"] };
  cols.forEach((c, i) => { units["N-R" + i] = ["HR", c + 8, i ? 14 : 13]; units["S-R" + i] = ["HR", c + 14]; });
  const foes = cols.map((c, i) => "S-R" + i), st = setup(units, { warm: foes, ready: cols.map((c, i) => "N-R" + i) }), F = E.fieldOf(st);
  let most = 0, warm = 0, alone = 0;
  const near = (h) => Math.min(...E.alive(st).filter((e) => e.team === "S").map((e) => F.dist(e.hex, h)));
  for (let t = 1; t <= 5 && st.phase === "play"; t++) {
    const acts = playTurn(st, B), hit = new Set(acts.filter(isHit).map((a) => a.uid));
    most = Math.max(most, hit.size); warm += acts.filter((a) => a.type === "warmup").length;
    if (st.phase !== "play") break;
    const inside = E.alive(st).filter((u) => u.team === "N" && u.card === "HR" && near(u.hex) <= 4); if (inside.length === 1) alone++;
    script(st, (s) => foes.filter((uid) => U(s, uid).hp > 0 && E.options(s, uid).special && E.options(s, uid).special.warmup).map((uid) => ({ type: "warmup", uid })));
  }
  return `most units attacking on one turn ${most}, warm-ups ${warm}, turns ending with one unit alone inside range ${alone}`;
}
{ const T = (f, ons) => ["Brain 17 " + f(B17), "Brain 18 " + f(SHIP)].concat(ons.map((m) => `with ${m}: ${f(spec18(m))}`)).join("; ");
  const t2 = (B) => { const t = p2(B); return t === null ? "none in 12" : `turn ${t}`; };
  console.log(`  P2 first attack on the braced lone keeper: ${T(t2, ["standoff=1"])}`);
  console.log(`  P3 Light units in reach of a warm Breakaway: ${T(p3, ["respect=1,respectOnce=1,warmedRespect=0.25", "respect=1,respectOnce=1,warmedRespect=0.5"])}`);
  console.log(`  P4 with one attack to spend it hits: ${T(p4, ["killBonus=10"])}`);
  console.log(`  P5 the lone holder: ${T(p5, ["fortBrace=1", "fortBrace=1,fortSoon=1"])}`);
  console.log(`  P6 six against six Bullseyes, five turns: ${T(p6, ["standoff=1", "respect=1,respectOnce=1,warmedRespect=0.25"])}`); }

// ---- 10. The lab's new readings
{ const ctx = { E, Bot, aTeam: "N", brains: { N: B18, S: B18 } };
  const units = { "N-H": ["HM", "E3"], "N-HM2": ["HM", "E9"], "N-LM": ["LM", "D10"], "N-HA": ["HA", "F10"], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E10", 20], "S-LA": ["LA", "E12", 2] };
  const run = (name, acts, mk) => { const st = mk ? mk() : setup(units, { braced: ["S-HM2"] }), m = MEASURES[name].make(ctx); for (const a of acts) { const c = { action: a }; if (m.before) m.before(st, c, 0); const r = E.act(st, a, () => E.normalDie(st)); if (!r.ok) throw new Error(`${say(a)}: ${r.error}`); if (m.after) m.after(st, c, r); } return m.end(st); };
  const hit = (uid) => ({ type: "attack", uid, target: "S-HM2" }), END = { type: "end" };
  const t3 = run("together", [hit("N-HM2"), hit("N-LM"), hit("N-HA"), END, END, hit("N-HM2"), END]);
  ok(t3.tg_turns_a === 2 && t3.tg_any_a === 2 && t3.tg_three_a === 1 && t3.tg_turns_b === 1 && t3.tg_any_b === 0, `together: three units on one turn, one on the next, none for the other side (${JSON.stringify(t3)})`);
  const u1 = run("unfinished", [END]), u2 = run("unfinished", [{ type: "brace", uid: "N-HA" }, { type: "brace", uid: "N-LM" }, { type: "brace", uid: "N-HM2" }, END]);
  ok(u1.uf_left_a === 1 && u1.uf_could_a === 1, `unfinished: a 2 HP enemy left, and an idle unit could have hit it (${JSON.stringify(u1)})`);
  ok(u2.uf_left_a === 1 && u2.uf_could_a === 0, `unfinished: left, but every unit near it had acted (${JSON.stringify(u2)})`);
  const lrs = () => setup({ "N-H": ["HM", "E3"], "N-LR": ["LR", "E9"], "S-H": ["HM", "E17"], "S-HM2": ["HM", "E12"] });
  const aw = run("archer_wait", [{ type: "brace", uid: "N-LR" }, END, END, END, END, { type: "attack", uid: "N-LR", target: "S-HM2" }, END], lrs);
  ok(aw.aw_br_n_a === 1 && aw.aw_br_next_a === 1 && aw.aw_br_wait_a === 2 && aw.aw_un_n_a === 2 && aw.aw_un_next_a === 1 && aw.aw_un_wait_a === 1, `archer_wait: braced, then two turns to its next attack (${JSON.stringify(aw)})`);
  const g = {}; { const ms = MEASURES.specialsafety.make(ctx); W.playOut({ seed: W.seedFrom(rng("b18-safety", 0)), format: "std7", rules: RS.id, n: "brain18", s: "brain18", mixN: "default", mixS: "default", first: "N" }, { before: (s, c, t) => ms.before(s, c, t), after: (s, c, r) => ms.after(s, c, r), end: (s) => Object.assign(g, ms.end(s)) }); }
  ok(["sw_threat_turns", "sw_units_start", "sw_entered", "sw_exposed_end", "sw_hit_next"].every((k) => g[k] === g[k + "_a"] + g[k + "_b"]) && g.sw_threat_turns > 0, "specialsafety: the two sides' columns add up to the old ones"); }

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brain 18 checks passed.`);
process.exit(fails ? 1 : 0);

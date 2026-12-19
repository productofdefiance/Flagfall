// @test job=brains quick=2 release=6 night=6
// Brief 043 checks (Cavalry tuning round): the four settings added to Brain 11 at values that play as before
// (cav.warmRide, model.arcPair, model.fortBrace, model.fortGuard), their test positions, and the sim-only Pursuit probe
// (game.pursuitDamagePct 0 through a lab order's set; no engine change).
// node tests/test_brain12.js [games, default 2]
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = require("../brain.js");
const RS = PRESETS.find((p) => p.id === "v3.12"), B11 = DEFAULT_BRAINS.brain11;
const games = process.argv[2] === undefined ? 2 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const L = (a) => a.map(([id, card]) => ({ id, card }));
const U = (st, id) => E.unitByUid(st, id);
const FIVE = [["HM", "HM"], ["HM2", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
const steps = (p, uid) => p.steps.filter((a) => !uid || a.uid === uid).map((a) => a.type + (a.to ? " " + a.to : a.target ? " " + a.target : "") + (uid ? "" : "(" + a.uid + ")")).join(", ") || "(nothing)";
const after = (st, p) => { const s = E.cloneLite(st); for (const a of p.steps) E.apply(s, a, () => E.normalDie(s)); return s; };
/** A position on `rs`: these lineups deployed, then each unit where the test says ([hex, hp]; hp 0 removes it), `first`
    to move on `turn` with a full turn's Command. Specials are spent except `keep`'s. */
function setup(rs, lineN, lineS, place, opt) {
  opt = opt || {};
  const first = opt.first || "N", st = E.newMatch(rs, { first, lineups: { N: L(lineN), S: L(lineS) } });
  for (const team of [first, E.foeOf(first)]) { const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0; for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++]; E.act(st, { type: "deploy", team, placements: p }); }
  for (const uid in place) { const [hex, hp] = place[uid]; U(st, uid).hex = hex; U(st, uid).hp = hp; }
  for (const u of st.units) if (u.sp && !(opt.keep || []).includes(u.uid)) u.sp = "used";
  Object.assign(st.pole, opt.pole || {});
  st.turn = opt.turn || 4; st.cmd = rs.game.command;
  return st;
}
const play = (spec, brains) => W.playOut(Object.assign({ rules: RS.id, mixN: "default", mixS: "default", first: "coin", n: "brain11", s: "brain11" }, spec), brains ? { brains } : undefined).st;
const NEW = { "cav.warmRide": 0, "model.arcPair": 0.5, "model.fortBrace": 0, "model.fortGuard": 0 };

// ---- The settings: on Brain 11 at values that play as before; labelled; carried by watch links ----
for (const [k, v] of Object.entries(NEW)) {
  const [g, key] = k.split(".");
  ok(B11[g] && B11[g][key] === v, `Brain 11 carries ${k} at ${v}`);
  ok(BRAIN_LABELS[k] && BRAIN_LABELS[k][0] && BRAIN_LABELS[k][1], `${k} has a label on the Opponent tab`);
  const r = W.brainFromSpec(`brain11:${key}=0.75`);
  ok(r.brain[g][key] === 0.75 && r.mods === `${key}=0.75`, `a watch link carries ${k} (n=brain11:${key}=0.75)`);
  const link = W.fromQuery(W.toQuery({ rules: RS.id, format: "blitz5", n: `brain11:${key}=0.75`, s: "brain11", seed: "AAAA-BBBB-CCCC" }));
  ok(link.n === `brain11:${key}=0.75`, `... and it survives a round trip through the link (${link.n})`);
}
for (const id of ["standard", "easy", "kitA", "kitA2", "kitC", "kitB", "batchC", "kitD", "brain5", "brain6", "brain7", "brain8", "brain9", "brain10"]) if (DEFAULT_BRAINS[id]) {   // Brief 059: the brains before Brain 11, by id (CLAUDE.md pitfall)
  const b = DEFAULT_BRAINS[id];
  ok(!(b.model && ("arcPair" in b.model || "fortBrace" in b.model || "fortGuard" in b.model)) && !(b.cav && "warmRide" in b.cav), `${id} has none of the new settings (frozen)`);
}
// Every new setting at its Brain 11 value plays the same game as a Brain 11 without them (5v5 and 9v9, v3.12)
{ const bare = clone(B11); delete bare.cav.warmRide; delete bare.model.arcPair; delete bare.model.fortBrace; delete bare.model.fortGuard;
  for (const format of ["blitz5", "s9"]) for (let g = 0; g < Math.max(1, Math.ceil(games / 2)); g++) {
    const seed = W.seedFrom(rng(`b12-neutral:${format}`, g));
    const a = W.actionsHash(play({ seed, format }).actions), b = W.actionsHash(play({ seed, format }, { N: bare, S: bare }).actions);
    ok(a === b, `${format} game ${g}: the new settings at Brain 11's values play the same game as before (${a} / ${b})`);
  }
}

// ---- model.arcPair (F041-1): the hex-centre pair's weight, split from the friend next to the target ----
{ // the formula, on every unit pair of positions from two v3.12 5v5 games: at 0.5 exactly Brief 041's
  let checked = 0, pairs = 0, same = true, zero = true, quarter = true;
  for (let g = 0; g < 2; g++) {
    const seen = [];
    W.playOut({ seed: W.seedFrom(rng("b12-arcpair", g)), rules: RS.id, format: "blitz5", n: "brain11", s: "brain11", mixN: "default", mixS: "default" }, { before(st) { if (seen.length < 40 && st.turn % 2 === 0) seen.push(E.cloneLite(st)); } });
    for (const st of seen) for (const e of E.alive(st)) {
      if (E.card(st, e).special !== "arcHit") continue;
      const e2 = Object.assign({}, e, { sp: "warm" }), mult = RS.specials.arcHit.mult;
      for (const u of E.alive(st)) {
        if (u.team === e.team) continue;
        const near = E.alive(st).filter((f) => f.team === u.team && f !== u && E.fieldOf(st).dist(f.hex, u.hex) === 1).length, ap = Bot.arcPairs(st, u);
        const old = mult * (1 + 0.5 * Math.min(2, Math.max(near, Math.min(1, ap))));
        checked++; if (ap) pairs++;
        if (Bot.specMult(st, e2, u, null, 0.5) !== old || Bot.specMult(st, e2, u, null, true) !== old) same = false;
        if (Bot.specMult(st, e2, u, null, 0) !== mult * (1 + 0.5 * Math.min(2, near))) zero = false;
        if (Bot.specMult(st, e2, u, null, 0.25) !== mult * (1 + Math.max(0.5 * Math.min(2, near), 0.25 * Math.min(1, ap)))) quarter = false;
      }
    }
  }
  ok(checked > 100 && pairs > 0, `arcPair: ${checked} unit pairs read, ${pairs} with a hex-centre pair`);
  ok(same, "arcPair 0.5: the Arc Hit estimate equals Brief 041's formula exactly on every pair");
  ok(zero, "arcPair 0: a hex-centre pair adds nothing (only friends next to the target count)");
  ok(quarter, "arcPair 0.25: a lone pair counts a quarter hit, never more than a friend next to the target");
  // the warm-up value: a Heavy Melee warmed with its target alone but for one friend two hexes off the line
  // the friend's hex: the first, in field order, that makes a hex-centre pair with the target and isn't next to it
  const at = (lr) => setup(RS, FIVE, FIVE, { "N-HM2": ["E8", 20], "S-LM": ["E9", 10], "S-LR": [lr, 10] }, { keep: ["N-HM2"] });
  const lrHex = E.fieldOf(at("A1")).CELLS.find((h) => { const s0 = at(h); return E.fieldOf(s0).dist(h, "E9") === 2 && !E.alive(s0).some((x) => x.hex === h && x.uid !== "S-LR") && Bot.arcPairs(s0, U(s0, "S-LM")) === 1; });
  const st = at(lrHex), hm = U(st, "N-HM2"); hm.sp = "warm";
  const W0 = Object.assign({}, B11.model, { arcPair: 0 }), W5 = B11.model, lm = U(st, "S-LM");
  const ap = Bot.arcPairs(st, lm), nearLm = E.alive(st).filter((f) => f.team === "S" && f !== lm && E.fieldOf(st).dist(f.hex, lm.hex) === 1).length;
  console.log(`  arcPair: S-LM has ${nearLm} friends next to it and ${ap} hex-centre pair(s); warm-up value at 0.5 ${Bot.warmEdge(st, hm, W5, null).toFixed(2)}, at 0 ${Bot.warmEdge(st, hm, W0, null).toFixed(2)}`);
  ok(ap === 1 && nearLm === 0 && Bot.warmEdge(st, hm, W0, null) < Bot.warmEdge(st, hm, W5, null), `arcPair: a lone hex-centre pair (friend on ${lrHex}) raises the warm-up's value at 0.5 and not at 0`);
  // the threat reading uses the same estimate
  ok(Bot.arcPairOn(st, B11) === 0.5 && Bot.arcPairOn(st, Object.assign({}, B11, { model: W0 })) === 0 && Bot.arcPairOn(setup(PRESETS.find((p) => p.id === "v3.11"), FIVE, FIVE, {}), B11) === null,
    "the threat reading (risk5) reads the brain's arcPair on v3.12, and nothing on v3.11 (no hex centres)");
}
{ // game for game: Brain 11 with arcPair 0.5 written out is Brain 11 on v3.12 (5v5 and 7v7)
  for (const format of ["blitz5", "std7"]) {
    const seed = W.seedFrom(rng(`b12-arc05:${format}`, 0));
    const a = W.actionsHash(play({ seed, format }).actions), b = W.actionsHash(play({ seed, format, n: "brain11:arcPair=0.5", s: "brain11:arcPair=0.5" }).actions);
    ok(a === b, `${format}: brain11:arcPair=0.5 plays game for game as Brain 11 on v3.12 (${a} / ${b})`);
  }
  let differ = 0;
  const two = { format: "blitz5", lineN: "HM HM HA LM LR", lineS: "HM HM HA LM LR" };   // two Heavy Melee a side: Arc Hits to weigh
  for (let g = 0; g < 12 && !differ; g++) { const seed = W.seedFrom(rng("b12-arc0", g)); if (W.actionsHash(play(Object.assign({ seed }, two)).actions) !== W.actionsHash(play(Object.assign({ seed, n: "brain11:arcPair=0", s: "brain11:arcPair=0" }, two)).actions)) differ++; }
  ok(differ, "arcPair 0 changes play on v3.12 5v5 within twelve games (the setting is read)");
}

// ---- cav.warmRide (F012-7): a rider warms only for a ride worth warmRide x its guess ----
const CAV_N = [["HC", "HC"], ["HM", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
const wr = (v) => { const b = clone(B11); b.cav.warmRide = v; return b; };
{ // the reading: a Heavy Cavalry on E8, one enemy (Light Melee) on hexes nearer and further down the same line
  const readAt = (hex) => { const st = setup(RS, CAV_N, FIVE, { "N-HC": ["E8", 22], "S-LM": [hex, 12] }); const u = U(st, "N-HC"); u.sp = "warm"; return { st, u }; };
  const r11 = readAt("E11"), r10 = readAt("E10"), r13 = readAt("E13");
  const ride11 = Bot.rideNext5(r11.st, r11.u, 99), ride10 = Bot.rideNext5(r10.st, r10.u, 99), ride13 = Bot.rideNext5(r13.st, r13.u, 99);
  console.log(`  warmRide: best Charge next turn from E8 with the enemy on E11 ${ride11}, on E10 ${ride10}, on E13 ${ride13} (guess ${B11.cav.chargeGuess})`);
  ok(ride11 === 1 + 2 * RS.game.chargePerHex + RS.game.chargeHeadOn, "warmRide: two hexes ridden, head-on: the Charge's multiplier (2)");
  ok(ride10 === 1 + RS.game.chargePerHex + RS.game.chargeHeadOn, "warmRide: one hex ridden, head-on (1.75)");
  ok(ride13 === 0, "warmRide: no enemy a ride could strike: 0");
  const cv1 = wr(1).cav, cv0 = B11.cav;
  ok(Bot.warmEdge(r11.st, r11.u, B11.model, cv1) > 0 && Bot.warmEdge(r11.st, r11.u, B11.model, cv1) === Bot.warmEdge(r11.st, r11.u, B11.model, cv0), "warmRide 1: a ride worth the guess keeps the warm-up's value");
  ok(Bot.warmEdge(r10.st, r10.u, B11.model, cv1) === 0 && Bot.warmEdge(r10.st, r10.u, B11.model, cv0) > 0, "warmRide 1: a ride worth less than the guess makes the warm-up worth nothing (Brain 11 values it)");
  ok(Bot.warmEdge(r10.st, r10.u, B11.model, wr(0.75).cav) > 0, "warmRide 0.75: 1.75 is worth 0.75 x 2, so it warms");
}
{ // the plan: a Heavy Cavalry that can't move this turn (its cap spent), its enemy two or three hexes down the line
  const planAt = (hc, t, b) => { const st = setup(RS, CAV_N, FIVE, { "N-HC": [hc, 22], "S-LM": [t, 12] }, { keep: ["N-HC"] }); const u = U(st, "N-HC"); u.moved = E.capOf(st, u); return Bot.planTurn5(st, b); };
  const no11 = planAt("E10", "E12", B11), no1 = planAt("E10", "E12", wr(1)), yes11 = planAt("E9", "E12", B11), yes1 = planAt("E9", "E12", wr(1));
  console.log(`  warmRide plans, HC on E10 (best ride 1.75): Brain 11 ${steps(no11, "N-HC")}; warmRide 1 ${steps(no1, "N-HC")}. HC on E9 (ride 2): ${steps(yes11, "N-HC")}; ${steps(yes1, "N-HC")}`);
  ok(no11.steps.some((a) => a.uid === "N-HC" && a.type === "warmup"), "warmRide plan: Brain 11 warms with only a 1.75 ride next turn");
  ok(!no1.steps.some((a) => a.uid === "N-HC" && a.type === "warmup"), "warmRide plan: warmRide 1 doesn't (no ride worth its guess of 2)");
  ok(yes1.steps.some((a) => a.uid === "N-HC" && a.type === "warmup") && yes11.steps.some((a) => a.uid === "N-HC" && a.type === "warmup"), "warmRide plan: with a 2 ride there, both warm");
  ok(steps(planAt("E10", "E12", wr(0))) === steps(no11), "warmRide 0 plays as Brain 11");
}
{ // Breakaway: hits next turn = the strike plus the enemies ridden over (soft units, as rideCands5 picks taps)
  const LCN = [["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
  const st = setup(RS, LCN, FIVE, { "N-LC": ["E8", 14], "S-LR": ["E9", 9], "S-HM": ["E11", 20] }), u = U(st, "N-LC"); u.sp = "warm";
  const st2 = setup(RS, LCN, FIVE, { "N-LC": ["E8", 14], "S-HM": ["E11", 20] }), u2 = U(st2, "N-LC"); u2.sp = "warm";
  ok(Bot.rideNext5(st, u, 99) === 2 && Bot.rideNext5(st2, u2, 99) === 1, `warmRide Breakaway: riding over a Light Ranged to strike counts 2 hits, the strike alone 1 (${Bot.rideNext5(st, u, 99)}, ${Bot.rideNext5(st2, u2, 99)})`);
}
{ // read only when taught: Brain 11 untaught plays the same game with warmRide 1 (9v9)
  const seed = W.seedFrom(rng("b12-untaught", 0));
  const a = W.actionsHash(play({ seed, format: "s9", n: "brain11:taught=0", s: "brain11:taught=0" }).actions), b = W.actionsHash(play({ seed, format: "s9", n: "brain11:taught=0,warmRide=1", s: "brain11:taught=0,warmRide=1" }).actions);
  ok(a === b, `warmRide is read only when cav.taught is 1 (untaught 9v9 game identical: ${a} / ${b})`);
}

// ---- model.fortBrace and model.fortGuard (F040-3): fort defence ----
// From a Brain 11 (North) v Brain 10 (South) game, v3.12 5v5, seed 9XUU-W3YG-CHDB, turn 12, South to move: South's holder
// on D15 with 2 HP and 1 flag point left, its Heavy Melee on D11, North's Heavy Melee (C14) and Heavy Archer (E14) next
// to the holder. Brain 10 sends the Heavy Melee away and the holder falls alone on its flag next turn (F040-3's pattern).
const FORT = { "N-HM": ["D3", 20], "N-HM2": ["C14", 14.5], "N-LM": ["F10", 0], "N-LR": ["E7", 0], "N-HA": ["E14", 8.5],
  "S-HM": ["D15", 2], "S-HM2": ["D11", 11], "S-LM": ["F11", 0], "S-LR": ["B7", 0], "S-HA": ["C10", 0] };
const fort = (b, g) => { const x = clone(B11); x.model.fortBrace = b; x.model.fortGuard = g; return x; };
{ const st = setup(RS, FIVE, FIVE, FORT, { first: "S", turn: 12, pole: { S: 9 } });
  st.toMove = "S";
  const h = E.holderOf(st, "S"), pool = E.effHp(st, h);
  const p11 = Bot.planTurn5(st, B11), pB = Bot.planTurn5(st, fort(2, 0)), pG = Bot.planTurn5(st, fort(0, 1));
  const s11 = after(st, p11), sG = after(st, pG), G = E.fieldOf(st);
  const guards = (s) => E.alive(s).filter((f) => f.team === "S" && !E.isHolder(s, f) && G.dist(f.hex, "D15") <= 2).length;
  console.log(`  fort: pool ${pool.toFixed(1)}. Brain 11: ${steps(p11)}. fortBrace 2: ${steps(pB)}. fortGuard 1: ${steps(pG)}`);
  ok(h && h.uid === "S-HM" && Bot.fortDefence(st, "S", fort(0, 1).model) === 0, "fort: South's holder on its flag, no friend within 2 yet: no guard value");
  ok(guards(s11) === 0 && !p11.steps.some((a) => a.uid === "S-HM" && a.type === "brace"), "fort: Brain 11 leaves its holder alone and unbraced (F040-3)");
  ok(guards(sG) >= 1, "fortGuard 1: a friend ends its turn within 2 hexes of the holder");
  ok(pB.steps.some((a) => a.uid === "S-HM" && a.type === "brace"), "fortBrace 2: the holder braces on its flag");
  ok(!Bot.planTurn5(st, fort(1, 0)).steps.some((a) => a.uid === "S-HM" && a.type === "brace"), "fortBrace 1: here attacking from the flag still beats the brace (it saves 4 of a 3-point pool that falls anyway)");
  { const s1 = E.cloneLite(st); E.apply(s1, { type: "brace", uid: "S-HM" });
    ok(Bot.fortDefence(s1, "S", fort(1, 0).model) === 2 * RS.game.braceReduction, `fortBrace: a braced holder is worth the HP its brace saves over the two hits it could take (${Bot.fortDefence(s1, "S", fort(1, 0).model)})`); }
  // no enemy able to finish the pool: neither setting changes anything
  const safe = Object.assign({}, FORT, { "N-HM2": ["C8", 14.5], "N-HA": ["E9", 8.5] }), st2 = setup(RS, FIVE, FIVE, safe, { first: "S", turn: 12, pole: { S: 9 } });
  st2.toMove = "S";
  ok(Bot.fortDefence(st2, "S", fort(2, 1).model) === 0, "fort: with no enemy able to finish the pool, no fort value");
  ok(steps(Bot.planTurn5(st2, fort(2, 1))) === steps(Bot.planTurn5(st2, B11)), "fort: ... and both settings on play exactly as Brain 11 there");
  // a pool the threat can't reach: big holder, same attackers
  const st3 = setup(RS, FIVE, FIVE, Object.assign({}, FORT, { "S-HM": ["D15", 20] }), { first: "S", turn: 12 }); st3.toMove = "S";
  ok(Bot.fortDefence(st3, "S", fort(2, 1).model) === 0, "fort: a pool bigger than the enemy's hits next turn: no fort value");
}

// ---- The Pursuit probe (sim-only, amendment of 12 Dec): game.pursuitDamagePct 0 through a lab order's set, no engine change ----
// A Pursued unit loses only Stamina: Pursuit still fires, still marks the unit Pursued (1 Stamina down next turn), but
// deals 0. Read through for the 0 case: nothing else reads Pursuit's damage except the bot's value of a braced Light
// Cavalry (cav.pursuitBrace x the damage: 0 at 0, so the bot isn't taught the variant) and the unit card's wording.
{ const LCN = [["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]], HCS = [["HC", "HC"], ["HM2", "HM"], ["HA", "HA"], ["LM", "LM"], ["LR", "LR"]];
  const V = W.rulesFor({ rules: RS.id, set: { "game.pursuitDamagePct": 0 } });
  ok(V.game.pursuitDamagePct === 0 && RS.game.pursuitDamagePct > 0 && V.game.pursuitStamina === RS.game.pursuitStamina, "Pursuit probe: set= turns Pursuit's damage to 0 and keeps its Stamina loss");
  const step = (rs, hp) => {   // South's Light Melee steps away from North's braced Light Cavalry
    const st = setup(rs, LCN, FIVE, { "N-LC": ["E8", 14], "S-LM": ["E9", hp] }, { first: "S" });
    st.toMove = "S"; U(st, "N-LC").braced = true; U(st, "S-LM").stam = 3; U(st, "S-LM").moved = 0;
    const r = E.act(st, { type: "move", uid: "S-LM", to: "E10" });
    return { st, r, lm: U(st, "S-LM") };
  };
  const a = step(RS, 12), b = step(V, 12), c = step(RS, 1), d = step(V, 1);
  console.log(`  Pursuit probe: today ${12 - a.lm.hp} damage, Stamina next turn ${E.nextStamina(a.st, a.lm)}; at 0: ${12 - b.lm.hp} damage, Stamina ${E.nextStamina(b.st, b.lm)}`);
  ok(a.r.ok && b.r.ok && /pursues/.test(a.st.log.map((l) => l.text).join(" ")) && /pursues/.test(b.st.log.map((l) => l.text).join(" ")), "Pursuit probe: Pursuit fires under both");
  ok(a.lm.hp < 12 && b.lm.hp === 12, "Pursuit probe: at 0 it deals no damage (today it does)");
  ok(b.lm.pursuedTurn && (b.lm.staminaMods || []).some((m) => m.effect === "pursued") && E.nextStamina(b.st, b.lm) === E.nextStamina(a.st, a.lm), "Pursuit probe: at 0 the unit is still Pursued, 1 Stamina down next turn as today");
  ok(U(b.st, "N-LC").pursuitUsed, "Pursuit probe: the Light Cavalry's Pursuit is still spent for the turn");
  ok(c.lm.hp <= 0 && d.lm.hp === 1, "Pursuit probe: a 1-HP unit Pursuit removes today survives at 0");
  { // a ride: a 1-HP Heavy Cavalry whose Charge line leaves a braced Light Cavalry; today the ride lists "Pursuit removes it", at 0 never
    const ride = (rs) => { const st = setup(rs, HCS, LCN, { "N-HC": ["E8", 1], "S-LC": ["D8", 14], "S-HM": ["E12", 20] }, { keep: ["N-HC"] }); U(st, "S-LC").braced = true; U(st, "N-HC").sp = "charged"; return E.chargeRides(st, U(st, "N-HC")); };
    const r0 = ride(RS), r1 = ride(V);
    ok(r0.some((r) => r.removed && r.why === "Pursuit removes it on the way"), "Pursuit probe: today a 1-HP rider's ride past a braced Light Cavalry is refused (Pursuit removes it)");
    ok(!r1.some((r) => r.removed) && r1.length >= r0.length, "Pursuit probe: at 0 no ride is refused for Pursuit");
  }
  { // the bot's value of a braced Light Cavalry with Pursuit ready: pursuitBrace x the damage, so 0 at 0
    const mk = (rs) => { const st = setup(rs, LCN, FIVE, { "N-LC": ["E8", 14], "S-LM": ["E9", 12] }); U(st, "N-LC").braced = true; return st; };
    const cv = B11.cav, M = B11.model;
    ok(Bot.cav5(mk(RS), "N", M, cv) > Bot.cav5(mk(V), "N", M, cv) && Bot.cav5(mk(V), "N", M, Object.assign({}, cv, { pursuitBrace: 0 })) === Bot.cav5(mk(V), "N", M, cv), "Pursuit probe: the bot values a braced Light Cavalry's Pursuit at nothing at 0 (it isn't taught the Stamina loss)");
  }
  // with today's number written out, a 9v9 game plays as the preset (no engine change, so every preset replays as now)
  const seed = W.seedFrom(rng("b12-pursuit", 0));
  const h0 = W.actionsHash(play({ seed, format: "s9" }).actions), h1 = W.actionsHash(play({ seed, format: "s9", set: { "game.pursuitDamagePct": RS.game.pursuitDamagePct } }).actions);
  ok(h0 === h1, `Pursuit probe: set= of today's number plays the same game as the preset (${h0} / ${h1})`);
}

// ---- Brain 12: Brain 11 with Stage A's winners (arcPair 0, trampleBrace 0), nothing else changed
{ const B12 = DEFAULT_BRAINS.brain12;
  ok(B12 && B12.id === "brain12" && B12.name === "Brain 12 (Cavalry tuning)" && B12.note, "Brain 12 exists with its name and note");
  ok(B12.model.arcPair === 0 && B12.cav.trampleBrace === 0, "Brain 12: arcPair 0, trampleBrace 0");
  const back = clone(B12); back.id = B11.id; back.name = B11.name; back.note = B11.note; back.model.arcPair = B11.model.arcPair; back.cav.trampleBrace = B11.cav.trampleBrace;
  ok(JSON.stringify(back) === JSON.stringify(B11), "Brain 12 differs from Brain 11 only in id, name, note, arcPair and trampleBrace");
  ok(B11.model.arcPair === 0.5 && B11.cav.trampleBrace === 0.5, "Brain 11 keeps arcPair 0.5 and trampleBrace 0.5");
  // game for game: Brain 12 with Brain 11's two values written out plays Brain 11's games (5v5 and 9v9)
  for (const format of ["blitz5", "s9"]) for (let g = 0; g < Math.max(1, games); g++) {
    const seed = W.seedFrom(rng("b12-brain12-" + format, g));
    const a = W.actionsHash(play({ seed, format }).actions);
    const b = W.actionsHash(play({ seed, format, n: "brain12:arcPair=0.5,trampleBrace=0.5", s: "brain12:arcPair=0.5,trampleBrace=0.5" }).actions);
    ok(a === b, `Brain 12 with arcPair 0.5 and trampleBrace 0.5 plays Brain 11's ${format} game ${g} (${a} / ${b})`);
  }
  // the link carries the brain and replays
  const spec = { seed: W.seedFrom(rng("b12-brain12-link", 0)), rules: RS.id, format: "s9", n: "brain12", s: "brain11", first: "coin", mixN: "default", mixS: "default" };
  const q = W.toQuery(spec), back2 = W.fromQuery(q);
  ok(/n=brain12/.test(q) && W.problem(back2) === null, "a Brain 12 watch link opens");
  ok(W.actionsHash(W.playOut(spec).st.actions) === W.actionsHash(W.playOut(back2).st.actions), "a Brain 12 watch link replays the same game");
}

// Brief 043, rule for the default (Stage B held: no format lost beyond 2 SE, 5v5 turn-limit share 32.4% -> 27.3%)
// Brief 049 (F049-1): Brain 13 took over as the default
{ const BRd = require("../brain.js"); ok(!!BRd.DEFAULT_BRAINS[BRd.DEFAULT_OPPONENT], "the default opponent is a built-in brain (Brain 12 was it from Brief 043; Brief 051: this test no longer names the default)"); }

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brief 043 checks passed.`);
process.exit(fails ? 1 : 0);

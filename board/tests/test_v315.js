// @test job=rules quick=yes release=yes night=yes
// Rule set v3.15 checks (Brief 060, Game Laws 6.17 Breakaway row with 1.12 and 6.12, locked by the Editor 18 Dec): the
// Breakaway weave. Any enemy not on a flag hex may be tapped; each enemy tapped before the strike is hit on the way,
// ridden over (Vault as a move) or from the side; one hex, one hit; no unit hit on the way reacts. Each scene runs on
// v3.15 and the same position on v3.14 gives today's answer. Plus the ability line, Brain 17's tap pool, and 5v5/7v7
// identity (no riders there).
// node tests/test_v315.js
const E = require("../engine.js"), Bot = require("../bot.js"), AB = require("../abilities.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS } = require("../brain.js");
const byId = (id) => PRESETS.find((p) => p.id === id);
const V315 = byId("v3.15"), V314 = byId("v3.14");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const copy = (o) => JSON.parse(JSON.stringify(o));
const U = (st, id) => E.unitByUid(st, id);

// ---------------------------------------------------------------- 1. The preset
ok(V315 && V314 && PRESETS.indexOf(V315) === PRESETS.indexOf(V314) + 1 && /^v3\.15 \(\d{4}-\d\d-\d\d\)$/.test(V315.name), `v3.15 follows v3.14, with its date in its name (${V315 && V315.name})`);
ok(PRESETS.slice(0, PRESETS.indexOf(V315)).every((p) => !p.switches.breakawayWeave), "no preset older than v3.15 has breakawayWeave");
{ const a = copy(V314), b = copy(V315);
  for (const k of ["id", "name", "note"]) { delete a[k]; delete b[k]; }
  delete b.switches.breakawayWeave;
  ok(JSON.stringify(a) === JSON.stringify(b), "v3.15 is v3.14 plus the one switch (every number kept)"); }
ok(V315.game.breakawayMaxTargets === 3 && V315.specials.breakaway.mult === 1 && V315.cards.LC.stamina === V314.cards.LC.stamina, "Breakaway's numbers stay: at most 3 enemies, ×1, Light Cavalry's Stamina");

// ---------------------------------------------------------------- 2. The ability line (item 7)
ok(AB.special(V315, "breakaway").text === "Rides past up to 2 enemies, hitting each once as it goes, then strikes a last one. A normal hit each.", `v3.15's Breakaway line (${AB.special(V315, "breakaway").text})`);
ok(AB.special(V314, "breakaway").text === "Rides over up to 2 enemies, hitting each once, then strikes a last one. A normal hit each.", "v3.14 keeps today's line");

// ---------------------------------------------------------------- Positions (the 13v13 field)
const L = (a) => a.map(([id, card]) => ({ id, card }));
const NLINE = [["LC", "LC"], ["HM", "HM"]];
/** North (the rider N-LC, charged, and a Heavy Melee far off) to move on `rs`, these South units placed as `place` says. */
function setup(rs, S, place, braced, N) {
  const st = E.newMatch(rs, { first: "N", size: 13, lineups: { N: L(N || NLINE), S: L(S) } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  Object.assign(place, Object.assign({ "N-HM": "M18" }, place));
  for (const uid in place) U(st, uid).hex = place[uid];
  for (const uid of braced || []) U(st, uid).braced = true;
  for (const u of st.units) { u.sp = u.uid === "N-LC" ? "charged" : "used"; u.done = false; u.moved = 0; u.stam = E.card(st, u).stamina !== undefined ? E.card(st, u).stamina : st.rs.game.stamina; }
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  return st;
}
const G = E.fieldOf(setup(V315, [["HM", "HM"]], {}));
const plan = (st, taps, t) => E.breakawayPlan(st, U(st, "N-LC"), taps, U(st, t));
/** The most hits one Breakaway could make now: every strike, every ordered list of up to two other enemies tapped. */
function best(st) {
  const u = U(st, "N-LC"), foes = E.alive(st).filter((e) => e.team !== u.team && !G.onFlag(e.hex));
  let b = { n: 0 };
  for (const t of foes) {
    const others = foes.filter((x) => x !== t), lists = [[]];
    for (const a of others) { lists.push([a]); for (const c of others) if (c !== a) lists.push([a, c]); }
    for (const l of lists) { const p = E.breakawayPlan(st, u, l.map((x) => x.hex), t); if (p.why || p.removed) continue; if (1 + p.over.length > b.n) b = { n: 1 + p.over.length, p, t: t.uid, taps: l.map((x) => x.uid) }; }
  }
  return b;
}
const distinctHexes = (p) => { const side = p.hitPlan.filter((h) => !h.over).map((h) => h.from), over = p.hitPlan.filter((h) => h.over).map((h) => h.from); return new Set(side).size === side.length && side.every((h) => !over.includes(h)) && p.hitPlan.every((h) => h.from !== p.landing); };
const fire = (st, taps, t) => { const r = E.act(st, { type: "special", uid: "N-LC", target: t, taps }, () => E.normalDie(st)); return r; };

// ---------------------------------------------------------------- 3. The mock scenes (Rounds 1 and 2)
const SCENES = [
  { name: "the Editor's line, the spear unit nearest and unbraced", S: [["HA", "HA"], ["LR", "LR"], ["LM", "LM"]], place: { "N-LC": "G19", "S-HA": "G17", "S-LR": "G16", "S-LM": "G15" }, v314: 2, v315: 3 },
  { name: "the line archer-first", S: [["HA", "HA"], ["LR", "LR"], ["LM", "LM"]], place: { "N-LC": "G19", "S-LR": "G17", "S-LM": "G16", "S-HA": "G15" }, v314: 3, v315: 3 },
  { name: "the spear unit braced (Heavy Melee in its ring)", S: [["HA", "HA"], ["HM", "HM"], ["LR", "LR"]], place: { "N-LC": "G20", "S-HM": "G16", "S-HA": "G15", "S-LR": "C4" }, braced: ["S-HA"], v314: 1, v315: 2 },
  { name: "Cavalry only", S: [["HC", "HC"], ["LC", "LC"], ["HC2", "HC"]], place: { "N-LC": "G19", "S-HC": "G17", "S-LC": "F15", "S-HC2": "G14" }, v314: 1, v315: 3 },
  { name: "three riders round one hex", S: [["HC", "HC"], ["LC", "LC"], ["HC2", "HC"]], place: { "N-LC": "G20", "S-HC": "F16", "S-LC": "H16", "S-HC2": "G15" }, v314: 1, v315: 3 },
  { name: "the Editor's example: two Light Cavalry on the way to a Heavy Anti-Cavalry", S: [["HA", "HA"], ["LC", "LC"], ["LC2", "LC"]], place: { "N-LC": "G20", "S-LC": "F17", "S-LC2": "H16", "S-HA": "G14" }, v314: 1, v315: 3 },
  { name: "the same with the spearman braced", S: [["HA", "HA"], ["LC", "LC"], ["LC2", "LC"]], place: { "N-LC": "G20", "S-LC": "F17", "S-LC2": "H16", "S-HA": "G14" }, braced: ["S-HA"], v314: 1, v315: 3 }
];
for (const sc of SCENES) {
  const b14 = best(setup(V314, sc.S, Object.assign({}, sc.place), sc.braced)), b15 = best(setup(V315, sc.S, Object.assign({}, sc.place), sc.braced));
  ok(b14.n === sc.v314, `${sc.name}: v3.14 hits ${sc.v314} at most (got ${b14.n})`);
  ok(b15.n === sc.v315, `${sc.name}: v3.15 hits ${sc.v315} at most (got ${b15.n}, ${b15.p && b15.p.path.join(">")})`);
  if (b15.p) ok(distinctHexes(b15.p), `${sc.name}: each hit on the way from its own hex, none from the landing (${JSON.stringify(b15.p.hitPlan)}, landing ${b15.p.landing})`);
}
{ // The spear unit braced: the Heavy Melee is hit from the side from a hex wide of the ring, the rider lands beside the spearman and takes the spear
  const st = setup(V315, SCENES[2].S, Object.assign({}, SCENES[2].place), SCENES[2].braced), p = plan(st, ["G16"], "S-HA");
  ok(!p.why && p.side.includes("S-HM") && G.dist(p.hitPlan[0].from, "G15") > 1, `braced spear: the Heavy Melee hit from the side wide of the ring (${p.why || JSON.stringify(p.hitPlan)})`);
  ok(!p.why && p.events.some((e) => e.type === "spear" && e.by === "S-HA") && G.dist(p.landing, "G15") === 1, `braced spear: it lands beside the spearman and takes the spear (${p.why || JSON.stringify(p.events)})`);
  const st14 = setup(V314, SCENES[2].S, Object.assign({}, SCENES[2].place), SCENES[2].braced);
  ok(!!plan(st14, ["G16"], "S-HA").why, "braced spear on v3.14: the Heavy Melee in the ring can't be tapped");
}
{ // The Editor's example, braced: 3 hits, the rider taking the spear as it lands
  const sc = SCENES[6], st = setup(V315, sc.S, Object.assign({}, sc.place), sc.braced), p = plan(st, ["F17", "H16"], "S-HA");
  ok(!p.why && p.over.length === 2 && p.side.length === 2 && p.events.some((e) => e.type === "spear"), `the Editor's example braced: two from the side, then the spearman, the spear taken as it lands (${p.why || p.path.join(">")})`);
  const r = fire(st, ["F17", "H16"], "S-HA");
  ok(r.ok && /hits LC from the side/.test(st.log[st.log.length - 1].text) && /hits LC2 from the side/.test(st.log[st.log.length - 1].text), `the log says "hits X from the side" (${r.error || st.log[st.log.length - 1].text})`);
}
{ // Cavalry only on v3.14: tapping a Cavalry unit ends the taps; v3.15: it doesn't
  const sc = SCENES[3];
  ok(/never ridden over/.test(plan(setup(V314, sc.S, Object.assign({}, sc.place)), ["G17"], "S-LC").why || ""), "v3.14: a Cavalry unit can only be the strike");
  ok(!plan(setup(V315, sc.S, Object.assign({}, sc.place)), ["G17"], "S-LC").why, "v3.15: a Cavalry unit can be hit on the way");
}

// ---------------------------------------------------------------- 4. One hex, one hit (item 3)
{ // Three riders round one hex: two hits forced from the same hex (each tap followed by the same waypoint) are refused
  const sc = SCENES[4], st = setup(V315, sc.S, Object.assign({}, sc.place));
  const W = G.NBRS["F16"].find((h) => G.dist(h, "H16") === 2 && G.NBRS[h].some((x) => G.dist(x, "H16") === 1)) || null;
  const common = G.CELLS.find((h) => G.dist(h, "F16") === 1 && G.dist(h, "H16") === 1 && !E.alive(st).some((x) => x.hex === h));
  ok(!!common, `a hex next to both riders exists (${common})`);
  const p = plan(st, ["F16", common, "H16", common], "S-HC2");
  ok(!!p.why, `two hits from ${common} refused (${p.why || p.path.join(">")})`);
  const loose = E.breakawayPlan(st, U(st, "N-LC"), ["F16", common, "H16", common], U(st, "S-HC2"), { relaxOneHex: true });
  ok(!loose.why, `the same taps without the one-hex rule would ride (so the refusal is that rule's: ${loose.why || "ok"})`);
  const ok3 = plan(st, ["F16", "H16"], "S-HC2");
  ok(!ok3.why && ok3.over.length === 2 && distinctHexes(ok3), `3 by separate hexes (${ok3.why || JSON.stringify(ok3.hitPlan)})`);
  void W;
}
{ // No hit on the way from the landing hex: a rider with two steps whose only way passes the tapped unit at the landing
  let found = null;
  for (const R0 of ["G20", "G19", "F19", "H19"]) for (const A of G.NBRS["G17"]) for (const T of G.NBRS["G17"]) {
    if (A === T || A === R0 || T === R0 || G.dist(A, T) < 2 || found) continue;
    const st = setup(V315, [["HC", "HC"], ["LC", "LC"]], { "N-LC": R0, "S-HC": A, "S-LC": T });
    U(st, "N-LC").stam = 1 + 2 * E.card(st, U(st, "N-LC")).hexCost;   // two steps with the strike kept back
    const strict = plan(st, [A], "S-LC"), loose = E.breakawayPlan(st, U(st, "N-LC"), [A], U(st, "S-LC"), { relaxOneHex: true });
    if (strict.why && !loose.why) found = { R0, A, T, strict, loose };
  }
  ok(!!found, `a position where the only hit on the way would come from the landing is refused, and allowed without the rule (${found ? JSON.stringify({ R0: found.R0, A: found.A, T: found.T, landing: found.loose.landing, from: found.loose.hitPlan[0].from }) : "none found"})`);
  if (found) ok(found.loose.hitPlan[0].from === found.loose.landing, "there, the relaxed ride takes the hit from its landing hex");
}
{ // Two units in a row ridden over (6.14, as a plain move vaults them): both hit, from the same last empty hex
  const S = [["LR", "LR"], ["LM", "LM"], ["HM", "HM"]], place = { "N-LC": "G20", "S-LR": "G18", "S-LM": "G17", "S-HM": "G15" };
  for (const rs of [V314, V315]) {
    const p = plan(setup(rs, S, Object.assign({}, place)), ["G18", "G17"], "S-HM");
    ok(!p.why && p.path.includes("G18") && p.path.includes("G17") && p.rideHits.length === 2 && p.rideHits.every((h) => h.from === "G19"), `${rs.id}: two in a row ridden over, both hit, counted from G19 (${p.why || JSON.stringify(p.rideHits.map((h) => h.from))})`);
  }
}
{ // A waypoint next to a tapped enemy, tapped right after it, is the hex its hit comes from
  const sc = SCENES[3], st = setup(V315, sc.S, Object.assign({}, sc.place));
  const p0 = plan(st, ["G17"], "S-LC");
  const other = G.NBRS["G17"].find((h) => h !== p0.hitPlan[0].from && !E.alive(st).some((x) => x.hex === h) && h !== "G19" && G.dist(h, "G19") <= 2);
  const p1 = plan(st, ["G17", other], "S-LC");
  ok(!p1.why && p1.hitPlan[0].from === other && p0.hitPlan[0].from !== other, `the waypoint ${other} chooses the side (${p0.hitPlan[0].from} without it, ${p1.why || p1.hitPlan[0].from} with it)`);
}

// ---------------------------------------------------------------- 5. The spear ring (6.15, 6.14)
{ const S = [["HA", "HA"], ["LR", "LR"], ["HM", "HM"]];
  // Arriving next to a live spear while passing stops there: a waypoint in the ring before another strike is refused
  const st = setup(V315, S, { "N-LC": "G19", "S-HA": "G16", "S-LR": "C4", "S-HM": "G14" }, ["S-HA"]);
  ok(!!plan(st, ["G17"], "S-HM").why, "6.15: a waypoint where the rider arrives next to a live spear can't come before another strike");
  const p = plan(st, ["G17"], "S-HA");
  ok(!p.why && p.landing === "G17" && p.events.some((e) => e.type === "stop"), `6.15: there the spearman is the only strike (${p.why || p.landing})`);
  // A rider that starts next to a braced Heavy Anti-Cavalry passes it along the ring and hits it on the way
  const st2 = setup(V315, S, { "N-LC": "G16", "S-HA": "G15", "S-LR": "C4", "S-HM": "E15" }, ["S-HA"]), p2 = plan(st2, ["G15"], "S-HM");
  ok(!p2.why && p2.side.includes("S-HA") && !p2.events.some((e) => e.type === "spear"), `6.15: starting next to the spearman, it passes it along the ring and hits it (${p2.why || p2.path.join(">")})`);
  // The closed ring: no vault over an occupied hex next to a live spear; the unit is still hit from the side from a hex not next to it
  for (const rs of [V314, V315]) {
    const s3 = setup(rs, S, { "N-LC": "G20", "S-LR": "G16", "S-HA": "G15", "S-HM": "D17" }, ["S-HA"]), p3 = plan(s3, ["G16"], "S-HM");
    if (rs === V314) ok(/live spear/.test(p3.why || ""), "v3.14: the archer in the ring can't be ridden over");
    else ok(!p3.why && !p3.path.includes("G16") && p3.side.includes("S-LR") && G.dist(p3.hitPlan[0].from, "G15") > 1, `v3.15: the archer in the ring is hit from the side, from a hex not next to the spear (${p3.why || JSON.stringify(p3.hitPlan)})`);
  }
}

// ---------------------------------------------------------------- 6. Pursuit (6.12) and no reaction (1.12)
{ const S = [["LC", "LC"], ["LC2", "LC"], ["HM", "HM"]];
  // a tapped braced Light Cavalry never Pursues during the ride, even when the rider leaves contact with it
  const place = { "N-LC": "G20", "S-LC": "F18", "S-LC2": "C4", "S-HM": "G14" };
  const st = setup(V315, S, Object.assign({}, place), ["S-LC"]), p = plan(st, ["F18"], "S-HM");
  const leaves = !p.why && p.path.some((h, i) => i > 0 && G.dist(p.path[i - 1], "F18") === 1 && G.dist(h, "F18") !== 1);
  ok(!p.why && leaves && !p.events.some((e) => e.type === "pursuit"), `a tapped braced Light Cavalry never Pursues during the ride (${p.why || p.path.join(">")}, leaves contact ${leaves})`);
  const r = fire(st, ["F18"], "S-HM");
  ok(r.ok && !U(st, "S-LC").pursuitUsed && U(st, "N-LC").hp === U(st, "N-LC").maxHp, `fired: no Pursuit (${r.error || st.log[st.log.length - 1].text})`);
  // an untapped one beside the route does
  const st2 = setup(V315, S, Object.assign({}, place), ["S-LC"]), p2 = plan(st2, [], "S-HM");
  ok(!p2.why && (p2.events.some((e) => e.type === "pursuit" && e.by === "S-LC") || !p2.path.some((h, i) => i > 0 && G.dist(p2.path[i - 1], "F18") === 1 && G.dist(h, "F18") !== 1)), `an untapped braced Light Cavalry beside the route Pursues if the route leaves it (${p2.why || p2.path.join(">")})`);
  const st2b = setup(V315, S, { "N-LC": "F19", "S-LC": "F18", "S-LC2": "C4", "S-HM": "G14" }, ["S-LC"]), p2b = plan(st2b, [], "S-HM");
  ok(!p2b.why && p2b.events.some((e) => e.type === "pursuit" && e.by === "S-LC"), `starting next to an untapped braced Light Cavalry, the ride takes its Pursuit (${p2b.why || JSON.stringify(p2b.events)})`);
  const st2c = setup(V315, S, { "N-LC": "F19", "S-LC": "F18", "S-LC2": "C4", "S-HM": "G14" }, ["S-LC"]), p2c = plan(st2c, ["F18"], "S-HM");
  ok(!p2c.why && !p2c.events.some((e) => e.type === "pursuit"), `the same Light Cavalry tapped: no Pursuit (${p2c.why || JSON.stringify(p2c.events)})`);
  // the strike's target never Pursues during the ride either (it is tapped too; F060-2), even when the rider leaves it
  { const s3 = setup(V315, S, { "N-LC": "F19", "S-LC": "F18", "S-LC2": "C4", "S-HM": "G14" }, ["S-LC"]);
    const free = E.alive(s3).find((x) => x.uid === "S-LC");
    const p3 = plan(s3, [], "S-LC"), leaves3 = !p3.why && p3.path.some((h, i) => i > 0 && G.dist(p3.path[i - 1], free.hex) === 1 && G.dist(h, free.hex) !== 1);
    ok(!p3.why && !p3.events.some((e) => e.type === "pursuit"), `the strike's braced Light Cavalry never Pursues during the ride (${p3.why || p3.path.join(">")}, leaves contact ${leaves3})`);
    const s3b = setup(V314, S, { "N-LC": "F19", "S-LC": "F18", "S-LC2": "C4", "S-HM": "G14" }, ["S-LC"]), p3b = plan(s3b, [], "S-LC");
    ok(!p3b.why && p3b.path.join(">") !== "" , `v3.14: the same ride plans as today (${p3b.why || p3b.path.join(">")}, ${JSON.stringify(p3b.events)})`); }
  // the struck one Pursues on the rider's Evade, as today
  for (const rs of [V314, V315]) {
    const s4 = setup(rs, S, { "N-LC": "G20", "S-LC": "G17", "S-LC2": "C4", "S-HM": "C6" }, ["S-LC"]);
    const r4 = fire(s4, [], "S-LC");
    const ev = Object.keys(E.options(s4, "N-LC").moves || {}).find((h) => G.dist(h, "G17") > 1);
    const r5 = ev ? E.act(s4, { type: "move", uid: "N-LC", to: ev }, () => E.normalDie(s4)) : { ok: false };
    ok(r4.ok && r5.ok && U(s4, "S-LC").pursuitUsed, `${rs.id}: the struck Light Cavalry Pursues on the rider's Evade (${r4.error || r5.error || st.log[st.log.length - 1].text})`);
  }
}
{ // 1.12: a braced Heavy Melee ridden over: 2 less, no parry; a braced Heavy Cavalry hit from the side: no Trample
  const st = setup(V315, [["HM", "HM"], ["HC", "HC"], ["LR", "LR"]], { "N-LC": "G20", "S-HM": "G18", "S-HC": "F16", "S-LR": "G14" }, ["S-HM", "S-HC"]);
  const p = plan(st, ["G18", "F16"], "S-LR");
  const hm = !p.why && p.rideHits.find((h) => h.uid === "S-HM"), hc = !p.why && p.rideHits.find((h) => h.uid === "S-HC");
  ok(hm && hm.detail.brace === 2 && !p.side.includes("S-HM"), `the braced Heavy Melee ridden over: its 2 less counts (${p.why || JSON.stringify(hm && hm.detail.brace)})`);
  ok(hc && p.side.includes("S-HC") && hc.detail.brace === 2, `the braced Heavy Cavalry hit from the side: its 2 less counts (${p.why || JSON.stringify(hc && hc.detail.brace)})`);
  const hp0 = U(st, "N-LC").hp, r = fire(st, ["G18", "F16"], "S-LR"), lc = U(st, "N-LC");
  ok(r.ok && lc.hp === hp0 && !U(st, "S-HC").trampleUsed && !/parries|tramples/.test(st.log[st.log.length - 1].text) && lc.hex === p.landing, `no parry and no Trample from units hit on the way (${r.error || st.log[st.log.length - 1].text})`);
}

// ---------------------------------------------------------------- 7. Targets offered, flags, tackle, Evade
{ // 1.16: a target is offered only if a legal ride to it exists (the options list and the plan agree)
  const sc = SCENES[5], st = setup(V315, sc.S, Object.assign({}, sc.place));
  const offered = new Set(E.options(st, "N-LC").special.targets.map((p) => p.target));
  for (const t of E.alive(st).filter((x) => x.team === "S")) ok(offered.has(t.uid) === !plan(st, [], t.uid).why, `1.16: ${t.uid} offered exactly when a ride to it exists`);
  // breakawayReach lights an enemy for the next tap only if a ride can still pass it
  const reach = E.breakawayReach(st, U(st, "N-LC"), []);
  ok(reach.includes("F17") && reach.includes("H16"), `the reach lights the Light Cavalry it can pass (${reach.filter((h) => E.alive(st).some((x) => x.hex === h)).join(",")})`);
}
{ // 4.5 and 4.9: a flag holder is never tapped or hit; a flag hex is never on the path
  const st = E.newMatch(V315, { first: "N", size: 9, lineups: { N: L(NLINE), S: L([["HM", "HM"], ["LR", "LR"]]) } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  const G9 = E.fieldOf(st), flag = G9.FLAG.S, nb = G9.NBRS[flag].filter((h) => G9.CELLSET.has(h));
  U(st, "S-HM").hex = flag; U(st, "S-LR").hex = nb[0];
  const start = G9.CELLS.find((h) => G9.dist(h, flag) === 2 && G9.dist(h, nb[0]) === 2 && !G9.onFlag(h));
  U(st, "N-LC").hex = start; U(st, "N-LC").sp = "charged"; U(st, "N-LC").stam = 4; st.toMove = "N"; st.cmd = 20; U(st, "N-LC").done = false;
  ok(/flag holder/.test(E.breakawayPlan(st, U(st, "N-LC"), [flag], U(st, "S-LR")).why || ""), "4.5: the flag holder can't be tapped");
  ok(/flag holder/.test(E.breakawayPlan(st, U(st, "N-LC"), [], U(st, "S-HM")).why || ""), "4.5: nor struck");
  let onFlag = false;
  for (const h of G9.CELLS) { const x = E.breakawayPlan(st, U(st, "N-LC"), [], U(st, "S-LR")); if (!x.why && x.path.some((y) => G9.onFlag(y))) onFlag = true; void h; break; }
  ok(!onFlag, "4.9: no flag hex on the path");
}
{ // 3.9 and 6.6: tackle from the start hex to the landing only; passing beside a Melee unit mid-ride costs nothing more
  const st = setup(V315, [["LM", "LM"], ["HM", "HM"], ["LR", "LR"]], { "N-LC": "G20", "S-LM": "F18", "S-HM": "H17", "S-LR": "G14" });
  const p = plan(st, ["H17"], "S-LR"), c = E.card(st, U(st, "N-LC"));
  ok(!p.why && p.cost === (p.path.length - 1) * c.hexCost && !p.tackle, `passing beside Melee units mid-ride costs only its hexes (${p.why || p.cost})`);
  const st2 = setup(V315, [["LM", "LM"], ["HM", "HM"], ["LR", "LR"]], { "N-LC": "G20", "S-LM": "G19", "S-HM": "H17", "S-LR": "G15" }), p2 = plan(st2, ["H17"], "S-LR");
  ok(!p2.why && p2.tackle && p2.cost === (p2.path.length - 1) * c.hexCost + E.tackleCostFor(st2, U(st2, "N-LC")), `leaving a Light Melee from the start hex costs tackle once (${p2.why || p2.cost})`);
}
{ // 6.5: Evade after the strike uses what is left
  const sc = SCENES[3], st = setup(V315, sc.S, Object.assign({}, sc.place)), p = plan(st, ["G17", "F15"], "S-HC2"), s0 = U(st, "N-LC").stam;
  const r = fire(st, ["G17", "F15"], "S-HC2"), u = U(st, "N-LC");
  ok(r.ok && Math.abs(u.stam - (s0 - p.cost - st.rs.game.attackCost)) < 1e-9 && (U(st, "S-HC2").hp <= 0 || u.evadeFrom === "S-HC2"), `6.5: after the strike it may Evade with ${u.stam} Stamina left (${r.error || ""})`);
}

// ---------------------------------------------------------------- 8. Brain 17's tap pool (Bot minimum)
{ const B16 = DEFAULT_BRAINS.brain16, B17 = DEFAULT_BRAINS.brain17;
  ok(B17 && B17.cav.weaveTaps === 1 && (() => { const a = copy(B16), b = copy(B17); for (const k of ["id", "name", "note"]) { delete a[k]; delete b[k]; } delete b.cav.weaveTaps; delete b.model.quickDrawBrace; delete b.perFormat[5].quickDrawBrace; return JSON.stringify(a) === JSON.stringify(b); })(), "Brain 17 is Brain 16 plus cav.weaveTaps 1 (and Brief 069's quickDrawBrace, read only from v3.18)");
  // On the Editor's example, Brain 17's Breakaway candidates weave through both Light Cavalry; Brain 16's can't (they aren't soft)
  const sc = SCENES[5], st = setup(V315, sc.S, Object.assign({}, sc.place));
  const c17 = Bot.rideCands5(st, "N", B17, "N-LC", B17.cav), c16 = Bot.rideCands5(st, "N", B16, "N-LC", B16.cav);
  ok(c17.some((a) => (a.taps || []).length === 2 && a.target === "S-HA"), `Brain 17 tries the weave through both Light Cavalry to the spearman (${JSON.stringify(c17.slice(0, 3))})`);
  ok(!c16.some((a) => (a.taps || []).filter((h) => E.alive(st).some((x) => x.hex === h)).length), `Brain 16 tries no tap through a rider (${JSON.stringify(c16.slice(0, 3))})`);
  // and on v3.14 Brain 17 tries exactly Brain 16's candidates (the switch is read only with the weave)
  const s14 = setup(V314, sc.S, Object.assign({}, sc.place));
  ok(JSON.stringify(Bot.rideCands5(s14, "N", B17, "N-LC", B17.cav)) === JSON.stringify(Bot.rideCands5(s14, "N", B16, "N-LC", B16.cav)), "v3.14: Brain 17's Breakaway candidates are Brain 16's");
  // warming up: the best ride next turn counts the weave (3 hits) for Brain 17
  ok(Bot.rideNext5(st, U(st, "N-LC"), Infinity, DEFAULT_BRAINS.brain17.cav) === 3 && Bot.rideNext5(st, U(st, "N-LC"), Infinity, DEFAULT_BRAINS.brain16.cav) === 1, "warming up: Brain 17 reads the 3-hit weave next turn, Brain 16 one hit");
}

// ---------------------------------------------------------------- 9. 5v5 and 7v7 on v3.15 play v3.14 game for game (no riders)
{ const B = DEFAULT_BRAINS.brain16;
  for (const size of [5, 7]) for (let g = 0; g < 2; g++) {
    const run = (rs) => {
      const codes = size === 5 ? ["HM", "HM", "HA", "LM", "LR"] : ["HM", "HM", "LM", "HR", "LR", "HA", "LA"];
      const k = {}, line = codes.map((c) => { k[c] = (k[c] || 0) + 1; return { id: k[c] === 1 ? c : c + k[c], card: c }; });
      const rnd = E.seededRandom(`v315-foot-${size}-${g}`), st = E.newMatch(rs, { first: g % 2 ? "S" : "N", size, lineups: { N: line, S: line } });
      for (const t of [st.first || (g % 2 ? "S" : "N"), g % 2 ? "N" : "S"]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) });
      let i = 0;
      while (st.phase === "play" && i++ < 4000) { const a = Bot.chooseAction(st, B, rnd).action; const r = E.act(st, a, () => E.rollWith(st, rnd)); if (!r.ok) E.act(st, { type: "end" }); }
      return JSON.stringify(st.log.map((x) => x.text)) + JSON.stringify(st.result);
    };
    ok(run(V314) === run(V315), `${size}v${size} game ${g}: v3.15 plays v3.14 exactly (no riders)`);
  }
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} v3.15 checks passed.`);
process.exit(fails ? 1 : 0);

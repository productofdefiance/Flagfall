// @test job=rules quick=1 release=1 night=no
// v3.12 checks (Brief 041, Game Laws 6.17, 1.12, 4.5, 4.9, 6.11, 6.16): Arc Hit on an empty centre or a friend's hex.
// Every item of the brief's "Rules it touches" is a check here, in the brief's order, on hand-placed positions at 7v7
// (foot) or 9v9 (Trample needs a Heavy Cavalry). The refusals are also checked on v3.11 and older.
// node tests/test_v312.js
"use strict";
const E = require("../engine.js"), W = require("../watch.js"), Bot = require("../bot.js");
const { PRESETS } = require("../data.js");
const { DEFAULT_BRAINS } = require("../brain.js");
const V312 = PRESETS.find((p) => p.id === "v3.12"), V311 = PRESETS.find((p) => p.id === "v3.11"), V310 = PRESETS.find((p) => p.id === "v3.10");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const copy = (x) => JSON.parse(JSON.stringify(x));
const U = (st, id) => E.unitByUid(st, id);
const noRoll = () => { throw new Error("this action must never roll"); };
const roll7 = () => 7;
const A = (st, a, r) => E.act(st, a, r || noRoll);
const lastLog = (st) => st.log[st.log.length - 1].text;
const L7 = [["HM", "HM"], ["HM2", "HM"], ["LM", "LM"], ["HR", "HR"], ["LR", "LR"], ["HA", "HA"], ["LA", "LA"]];
const L9 = [["HC", "HC"], ["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]];

/** A match on `rs` at `size`, every unit hand-placed (the rest parked on the field's edge), North to move, full Stamina
    and Command (as test_v311.js). */
function setup(place, opt) {
  opt = opt || {};
  const rs = copy(opt.rs || V312), size = opt.size || 7;
  const L = (a) => a.map(([id, card]) => ({ id, card }));
  const N = opt.N || (size === 7 ? L7 : L9), S = opt.S || N;
  const st = E.newMatch(rs, { first: "N", size, lineups: { N: L(N), S: L(S) } });
  const G = E.fieldOf(st);
  for (const t of ["N", "S"]) {
    const z = E.deployZone(st, t).filter((h) => !G.onFlag(h)), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === t)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team: t, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  const edge = { N: G.CELLS.filter((h) => /^A/.test(h)), S: G.CELLS.filter((h) => new RegExp("^" + G.COLS[G.COLS.length - 1]).test(h)) };
  for (const u of st.units) if (!place[u.uid]) u.hex = edge[u.team].shift();
  for (const uid in place) { if (!G.CELLSET.has(place[uid])) throw new Error("no hex " + place[uid]); U(st, uid).hex = place[uid]; }
  const seen = new Set(); for (const u of st.units) { if (seen.has(u.hex)) throw new Error("two units on " + u.hex); seen.add(u.hex); }
  for (const u of st.units) { u.done = false; u.moved = 0; u.stam = E.baseStamina(st, u); u.braced = false; }
  st.cmd = 99;
  return st;
}
const brace = (st, uid) => { const u = U(st, uid); u.braced = true; u.spikeUsed = false; u.parryUsed = false; u.trampleUsed = false; u.pursuitUsed = false; };
const charge = (st, uid) => { U(st, uid).sp = "charged"; };
/** The state the rules read (units, flags, Command, turn), for "same result" comparisons. */
const stateKey = (st) => JSON.stringify({ units: st.units, pole: st.pole, cmd: st.cmd, turn: st.turn, toMove: st.toMove, result: st.result });

// Geometry the checks lean on (7v7): E10's neighbours D9 D10 E9 E11 F9 F10, in a ring D9-D10-E11-F10-F9-E9. The arc
// centred on E11 from E10 is E11 D10 F10, so enemies on D10 and F10 are hit together only by centring on E11.
{ const st = setup({});
  const G = E.fieldOf(st);
  ok(G.id === "7v7" && JSON.stringify(G.NBRS.E10) === JSON.stringify(["D9", "D10", "E9", "E11", "F9", "F10"]), "7v7 geometry as the checks expect");
  ok(JSON.stringify(G.arcOf("E10", "E11")) === JSON.stringify(["E11", "D10", "F10"]) && !G.arcOf("E10", "D10").includes("F10") && !G.arcOf("E10", "F10").includes("D10"), "D10 and F10 share only the arc centred on E11"); }

// ---------------------------------------------------------------- 1. The preset
// Brief 049: v3.13 follows v3.12 (and keeps its switch), so v3.12 is read by name.
ok(V312.id === "v3.12" && PRESETS.indexOf(V312) === PRESETS.findIndex((p) => p.switches.arcEmptyCentre), "v3.12 is the first preset with arcEmptyCentre");
ok(V312.switches.arcEmptyCentre === true && PRESETS.slice(0, PRESETS.indexOf(V312)).every((p) => !p.switches.arcEmptyCentre), "no preset before v3.12 has arcEmptyCentre");
{ const a = copy(V311), b = copy(V312);
  for (const k of ["id", "name", "note"]) { delete a[k]; delete b[k]; }
  delete b.switches.arcEmptyCentre;
  ok(JSON.stringify(a) === JSON.stringify(b), "v3.12 is v3.11 plus the one switch"); }

// ---------------------------------------------------------------- 2. Centre choice
/** North's Heavy Melee on E10, charged, South's units placed by `place`. */
function arcSetup(place, opt) {
  const st = setup(Object.assign({ "N-HM": "E10" }, place), opt);
  charge(st, "N-HM");
  return st;
}
{ const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" });
  const o = E.options(st, "N-HM").special, cs = o.centres.map((c) => c.centre);
  ok(o.fire && cs.includes("E11"), `an empty hex between two enemies is offered (${cs})`);
  ok(!cs.includes("D10") && !cs.includes("F10"), "an enemy's hex is never a hex centre (it is a target)");
  ok(o.targets.map((t) => t.target).sort().join() === "S-HR,S-LM", "both enemies are still targets as before");
  ok(cs.every((h) => E.fieldOf(st).arcOf("E10", h).some((x) => x === "D10" || x === "F10")), "every offered centre has an enemy in its arc");
  ok(!cs.includes("E9"), "E9 (no enemy in its arc) is not offered");
  ok(E.arcCentreWhy(st, U(st, "N-HM"), "E9") === "No enemy in that arc", "the reason for an empty arc");
  ok(E.arcCentreWhy(st, U(st, "N-HM"), "E12") === "Not next to HM" && /aim at it/.test(E.arcCentreWhy(st, U(st, "N-HM"), "D10")), "the reasons for a far hex and an enemy's hex");
  const p = o.centres.find((c) => c.centre === "E11");
  ok(p && p.target === null && p.hits.map((h) => h.uid).sort().join() === "S-HR,S-LM" && JSON.stringify(p.arc) === JSON.stringify(["E11", "D10", "F10"]), "the preview: both hits, the arc, no target unit");
  const r = A(st, { type: "special", uid: "N-HM", centre: "E11" });
  ok(r.ok && U(st, "S-LM").hp < 16 && U(st, "S-HR").hp < 14, `firing at the empty centre hits both: ${lastLog(st)}`);
  ok(r.ok && p.hits.every((h) => Math.abs(U(st, h.uid).hp - (h.hpBefore - h.dmg)) < 1e-9), "the preview's numbers are exact"); }
{ // A friend on the middle hex: a legal centre; never hit.
  const st = arcSetup({ "S-LM": "D10", "S-HR": "F10", "N-LA": "E11" });
  const cs = E.options(st, "N-HM").special.centres;
  const p = cs.find((c) => c.centre === "E11");
  ok(p && p.friend === "N-LA" && p.hits.every((h) => h.uid !== "N-LA") && p.hits.length === 2, "a friend's hex is offered, the friend is never in the hits");
  const hp0 = U(st, "N-LA").hp, r = A(st, { type: "special", uid: "N-HM", centre: "E11" });
  ok(r.ok && U(st, "N-LA").hp === hp0 && U(st, "S-LM").hp < 16 && U(st, "S-HR").hp < 14, `the friend in the centre takes nothing; both enemies are hit: ${lastLog(st)}`); }
{ // A friend on a side hex is skipped too.
  const st = arcSetup({ "S-LM": "D10", "N-LA": "F10" });
  const p = E.options(st, "N-HM").special.centres.find((c) => c.centre === "E11");
  const hp0 = U(st, "N-LA").hp, r = A(st, { type: "special", uid: "N-HM", centre: "E11" });
  ok(p && p.hits.length === 1 && r.ok && U(st, "N-LA").hp === hp0, "a friend on a side hex of the arc is skipped"); }
{ // A holder beside the centre doesn't count; a flag hex is never a centre.
  const G = E.fieldOf(setup({}));
  const st = arcSetup({ "N-HM": "E16", "S-HM": "E17" });   // South's Heavy Melee holds its flag E17; North's beside it
  const far = G.NBRS.E16.find((h) => G.dist(h, "E17") === 2);
  U(st, "S-LM").hex = far;   // an enemy beside North's Heavy Melee, away from the flag, so Arc Hit can fire at something
  const why = (h) => E.arcCentreWhy(st, U(st, "N-HM"), h);
  ok(E.isHolder(st, U(st, "S-HM")) && G.FLAG.S === "E17", "South's Heavy Melee holds its flag");
  ok(why("E17") === "No special on a flag hex", "the flag hex is never a centre");
  const near = G.NBRS.E16.filter((h) => G.dist(h, "E17") === 1);
  const only = near.filter((h) => !G.arcOf("E16", h).includes(far));
  ok(only.length && only.every((h) => why(h) === "No enemy in that arc"), `a hex whose only enemy beside it is the holder is refused (${only})`);
  ok(E.options(st, "N-HM").special.centres.every((c) => !only.includes(c.centre)), "none of them is offered");
  const near0 = near; near.length = 0; near.push(...only); void near0;
  const r = A(st, { type: "special", uid: "N-HM", centre: near[0] });
  ok(!r.ok && /No enemy in that arc/.test(r.error), `refused: ${r.error}`); }
{ // Refusals (section 4): every one leaves the state untouched.
  const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" });
  const tries = [
    [{ type: "special", uid: "N-HM", centre: "E12" }, /Not next to/],
    [{ type: "special", uid: "N-HM", centre: "D10" }, /aim at it/],
    [{ type: "special", uid: "N-HM", centre: "E9" }, /No enemy in that arc/],
    [{ type: "special", uid: "N-HM", centre: "E11", target: "S-LM" }, /never both/],
    [{ type: "special", uid: "N-HM", centre: "Z99" }, /not on the field/]
  ];
  for (const [a, re] of tries) { const r = A(st, a); ok(!r.ok && re.test(r.error), `refused ${JSON.stringify(a)}: ${r.error}`); }
  U(st, "N-LA").hex = "E12"; U(st, "N-LA").sp = "charged";   // Javelin: no hex centres
  const r = A(st, { type: "special", uid: "N-LA", centre: "E11" });
  ok(!r.ok && /doesn't aim at a hex/.test(r.error), `a unit whose special isn't Arc Hit: ${r.error}`);
  const s2 = arcSetup({ "S-LM": "D10", "S-HR": "F10" }); U(s2, "N-HM").sp = "unused";
  const r2 = A(s2, { type: "special", uid: "N-HM", centre: "E11" });
  ok(!r2.ok && /Warm it up first/.test(r2.error), `an uncharged Arc Hit can't fire at a hex: ${r2.error}`);
  const s3 = arcSetup({ "S-LM": "D10", "S-HR": "F10" }); const k3 = stateKey(s3);
  A(s3, { type: "special", uid: "N-HM", centre: "E9" });
  ok(stateKey(s3) === k3, "a refused hex centre changes nothing"); }
{ // The same refusals on v3.11 and older, for every centre action.
  for (const rs of PRESETS.filter((p) => !p.switches.arcEmptyCentre && p.switches.specials)) {   // Brief 049: v3.13 keeps the switch
    const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }, { rs });
    const r = A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(!r.ok && /aims only at an enemy/.test(r.error), `${rs.id} refuses a centre action: ${r.error}`);
    ok(!("centres" in E.options(st, "N-HM").special), `${rs.id} lists no hex centres`);
  }
  for (const rs of PRESETS.filter((p) => !p.switches.specials)) {
    const st = arcSetup({ "S-LM": "D10" }, { rs });
    ok(!A(st, { type: "special", uid: "N-HM", centre: "E11" }).ok, `${rs.id} refuses a centre action`);
  } }

// ---------------------------------------------------------------- 3. The arc and the damage
{ // Damage: a hex-centre hit on a unit equals the enemy-centred hit on the same unit from the same hex, with Support,
  // Armor, Dodge room, the shared brace, Weave (LM braced) and Fend (LA braced) in play.
  const place = { "S-LM": "D10", "S-HR": "F10", "S-HA": "D9", "S-LA": "F9", "N-HM2": "C10", "N-LR": "G10" };
  for (const br of [[], ["S-LM"], ["S-LA"], ["S-HA", "S-HR"], ["S-LM", "S-LA", "S-HA", "S-HR"]]) {
    const st = arcSetup(place); for (const b of br) brace(st, b);
    const u = U(st, "N-HM"), cs = E.options(st, "N-HM").special.centres;
    let same = cs.length > 0, seen = 0;
    for (const c of cs) for (const h of c.hits) { seen++; const d = E.specialHits(st, u, U(st, h.uid))[0]; if (d.uid !== h.uid || Math.abs(d.dmg - h.dmg) > 1e-9) same = false; }
    ok(same && seen > 0, `braced ${br.join("+") || "none"}: every hex-centre hit equals the enemy-centred hit on that unit (${seen} hits)`);
  }
  const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }); U(st, "S-LM").hp = 0.5;
  const h = E.specialHits(st, U(st, "N-HM"), "E11");
  ok(h.every((x) => x.dmg >= st.rs.game.minDamage && x.dmg * 2 === Math.round(x.dmg * 2)), "half points, minimum 0.5"); }
{ // Enemies on two hexes with one hex between: hit together only through the middle; each side aim misses the other.
  const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }), u = U(st, "N-HM");
  ok(E.specialHits(st, u, U(st, "S-LM")).length === 1 && E.specialHits(st, u, U(st, "S-HR")).length === 1 && E.specialHits(st, u, "E11").length === 2, "aiming at either enemy hits one; the middle hex hits both"); }

// ---------------------------------------------------------------- 4. Who reacts to a hex centre (1.12)
/** Two braced Heavy Melee on D10 and F10, empty (or friendly) centre E11. */
function parrySetup(friend, opt) {
  const place = { "S-HM": "D10", "S-HM2": "F10" }; if (friend) place["N-LA"] = "E11";
  const st = arcSetup(place, opt); brace(st, "S-HM"); brace(st, "S-HM2");
  return st;
}
const parried = (st) => /parries/.test(lastLog(st));
for (const friend of [false, true]) {
  const tag = friend ? "friend centre" : "empty centre";
  { // More HP left after the hit parries; the other keeps its parry and parries the next attack that turn.
    const st = parrySetup(friend); U(st, "S-HM").hp = 12;   // HM2 has more HP left
    const p = E.options(st, "N-HM").special.centres.find((c) => c.centre === "E11");
    ok(p.react && p.react.kind === "parry" && p.react.by === "S-HM2" && p.parry && p.parry.by === "S-HM2", `${tag}: the preview names the parry by HM2 (more HP left)`);
    const hm0 = U(st, "N-HM").hp, r = A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(r.ok && U(st, "N-HM").hp < hm0 && U(st, "S-HM2").parryUsed && !U(st, "S-HM").parryUsed && /HM2 parries/.test(lastLog(st)), `${tag}: HM2 parries, HM keeps its parry: ${lastLog(st)}`);
    U(st, "N-HM2").hex = "C10"; U(st, "N-HM2").done = false; U(st, "S-HM").hp = 20;
    const h2 = U(st, "N-HM2").hp, r2 = A(st, { type: "attack", uid: "N-HM2", target: "S-HM" }, roll7);
    ok(r2.ok && U(st, "N-HM2").hp < h2 && /parry deals/.test(lastLog(st)), `${tag}: HM parries the next attack that turn: ${lastLog(st)}`); }
  { // Equal HP left → higher base HP.
    const st = parrySetup(friend); U(st, "S-HM").maxHp = 24; U(st, "S-HM").hp = 20;
    A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(U(st, "S-HM").parryUsed && !U(st, "S-HM2").parryUsed, `${tag}: equal HP left, the higher base HP parries: ${lastLog(st)}`); }
  { // Then the lower unit number.
    const st = parrySetup(friend);
    A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(U(st, "S-HM").parryUsed && !U(st, "S-HM2").parryUsed, `${tag}: all equal, HM (unit 1) parries before HM2: ${lastLog(st)}`); }
  { // Then card order in the rule set (a test card list: HM and a copy HX, both unit 1).
    for (const order of [["HM", "HX"], ["HX", "HM"]]) {
      const rs = copy(V312), cards = {};
      for (const k of order) cards[k] = copy(rs.cards.HM);
      for (const k in rs.cards) if (!cards[k]) cards[k] = rs.cards[k];
      rs.cards = cards;
      const S = [["HM", "HM"], ["HX", "HX"], ["LM", "LM"]], N = [["HM", "HM"], ["LA", "LA"], ["LM", "LM"]];
      const place = { "N-HM": "E10", "S-HM": "D10", "S-HX": "F10" }; if (friend) place["N-LA"] = "E11";
      const st = setup(place, { rs, N, S }); charge(st, "N-HM"); brace(st, "S-HM"); brace(st, "S-HX");
      A(st, { type: "special", uid: "N-HM", centre: "E11" });
      ok(U(st, "S-" + order[0]).parryUsed && !U(st, "S-" + order[1]).parryUsed, `${tag}: cards ${order}: ${order[0]} parries (card order): ${lastLog(st)}`);
    } }
  { // A side unit removed by its hit never reacts; the next in order does.
    const st = parrySetup(friend); U(st, "S-HM").hp = 0.5; U(st, "S-HM").maxHp = 30;
    A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(U(st, "S-HM").hp <= 0 && U(st, "S-HM2").parryUsed && /HM2 parries/.test(lastLog(st)), `${tag}: the removed unit never reacts, the next does: ${lastLog(st)}`); }
  { // A parry already used this turn is skipped.
    const st = parrySetup(friend); U(st, "S-HM2").parryUsed = true; U(st, "S-HM").hp = 10;
    const p = E.options(st, "N-HM").special.centres.find((c) => c.centre === "E11");
    A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(p.react.by === "S-HM" && /HM parries/.test(lastLog(st)) && !/HM2 parries/.test(lastLog(st)), `${tag}: a used parry is skipped: ${lastLog(st)}`); }
  { // Only one reaction ever fires.
    const st = parrySetup(friend); const hm0 = U(st, "N-HM").hp;
    A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok((lastLog(st).match(/parries/g) || []).length === 1 && hm0 - U(st, "N-HM").hp === E.parryAmount(st, U(st, "N-HM")), `${tag}: exactly one parry`); }
  { // Nobody ready: nobody reacts.
    const st = arcSetup(Object.assign({ "S-HM": "D10", "S-HM2": "F10" }, friend ? { "N-LA": "E11" } : {}));
    const hm0 = U(st, "N-HM").hp, p = E.options(st, "N-HM").special.centres.find((c) => c.centre === "E11");
    A(st, { type: "special", uid: "N-HM", centre: "E11" });
    ok(p.react === null && U(st, "N-HM").hp === hm0, `${tag}: unbraced sides, nobody reacts`); }
}
{ // Enemy centre on v3.12: unchanged (only the centre's unit; none ready → nobody).
  const st = arcSetup({ "S-LM": "E11", "S-HM": "D10" }); brace(st, "S-HM");
  const hm0 = U(st, "N-HM").hp; A(st, { type: "special", uid: "N-HM", target: "S-LM" });
  ok(U(st, "N-HM").hp === hm0 && !U(st, "S-HM").parryUsed, "enemy centre: a braced side unit doesn't parry and keeps it (v3.11's rule)"); }

// ---------------------------------------------------------------- 5. Trample from a side Heavy Cavalry (9v9)
// 9v9: F10's neighbours E9 E10 F9 F11 G9 G10.
function cavSetup(place, opt) {
  const st = setup(Object.assign({ "N-HM": "F10" }, place), Object.assign({ size: 9 }, opt || {}));
  charge(st, "N-HM");
  return st;
}
const ring9 = (() => { const st = setup({}, { size: 9 }), G = E.fieldOf(st);
  for (const m of G.NBRS.F10) { const a = G.arcOf("F10", m); if (a.length === 3) return { m, a: a[1], b: a[2] }; } })();
ok(!!ring9, `a 9v9 arc round F10 (${JSON.stringify(ring9)})`);
for (const friend of [false, true]) {
  const tag = friend ? "friend centre" : "empty centre";
  const fp = friend ? { "N-LA": ring9.m } : {};
  { // A braced HC on a side, alone: it Tramples exactly as when aimed at: 25% of its Strength, the swap.
    const st = cavSetup(Object.assign({ "S-HC": ring9.a, "S-LR": ring9.b }, fp)); brace(st, "S-HC");
    const p = E.options(st, "N-HM").special.centres.find((c) => c.centre === ring9.m);
    ok(p && p.react && p.react.kind === "trample" && p.react.by === "S-HC" && p.react.amount === 2.5 && p.react.swap, `${tag}: the preview names the Trample (${JSON.stringify(p && p.react)})`);
    const hm0 = U(st, "N-HM").hp, r = A(st, { type: "special", uid: "N-HM", centre: ring9.m });
    ok(r.ok && hm0 - U(st, "N-HM").hp === 2.5 && U(st, "N-HM").hex === ring9.a && U(st, "S-HC").hex === "F10" && U(st, "S-HC").trampleUsed, `${tag}: Trample 2.5 and the swap: ${lastLog(st)}`); }
  { // No swap when the Trample removes the Heavy Melee.
    const st = cavSetup(Object.assign({ "S-HC": ring9.a, "S-LR": ring9.b }, fp)); brace(st, "S-HC"); U(st, "N-HM").hp = 2;
    A(st, { type: "special", uid: "N-HM", centre: ring9.m });
    ok(U(st, "N-HM").hp <= 0 && U(st, "S-HC").hex === ring9.a && /no swap/.test(lastLog(st)), `${tag}: the Heavy Melee removed, no swap: ${lastLog(st)}`); }
  { // A braced HM and a braced HC on the sides: the order picks one (more HP left), the other keeps its reaction.
    const st = cavSetup(Object.assign({ "S-HC": ring9.a, "S-HM": ring9.b }, fp)); brace(st, "S-HC"); brace(st, "S-HM");
    A(st, { type: "special", uid: "N-HM", centre: ring9.m });   // HC (25 HP, Armor 3) has more HP left than HM (20)
    ok(U(st, "S-HC").trampleUsed && !U(st, "S-HM").parryUsed && !/parries/.test(lastLog(st)), `${tag}: HC Tramples, HM keeps its parry: ${lastLog(st)}`);
    const s2 = cavSetup(Object.assign({ "S-HC": ring9.a, "S-HM": ring9.b }, fp)); brace(s2, "S-HC"); brace(s2, "S-HM"); U(s2, "S-HC").hp = 10;
    A(s2, { type: "special", uid: "N-HM", centre: ring9.m });
    ok(U(s2, "S-HM").parryUsed && !U(s2, "S-HC").trampleUsed && /parries/.test(lastLog(s2)), `${tag}: HM parries (more HP left), HC keeps its Trample: ${lastLog(s2)}`); }
  { // A Trample already used this enemy turn is skipped.
    const st = cavSetup(Object.assign({ "S-HC": ring9.a, "S-HM": ring9.b }, fp)); brace(st, "S-HC"); brace(st, "S-HM"); U(st, "S-HC").trampleUsed = true;
    A(st, { type: "special", uid: "N-HM", centre: ring9.m });
    ok(U(st, "S-HM").parryUsed && /parries/.test(lastLog(st)), `${tag}: a used Trample is skipped, the HM parries: ${lastLog(st)}`); }
  { // Both arrive (6.11): a set spear next to the HM's new hex fires on it.
    const st = cavSetup(Object.assign({ "S-HC": ring9.a, "S-LR": ring9.b }, fp)); brace(st, "S-HC");
    const G = E.fieldOf(st), spot = G.NBRS[ring9.a].find((h) => h !== "F10" && G.dist(h, "F10") > 1 && !st.units.some((x) => x.hex === h) && !G.onFlag(h));
    U(st, "S-HA").hex = spot; brace(st, "S-HA");
    A(st, { type: "special", uid: "N-HM", centre: ring9.m });
    ok(U(st, "N-HM").hex === ring9.a && U(st, "S-HA").spikeUsed, `${tag}: the Heavy Melee arrives on its new hex (set spear fires): ${lastLog(st)}`); }
}
{ // Never swaps a holder (fort off, so the holder's Arc Hit meets the Trample).
  const rs = copy(V312); rs.switches.fort = false; rs.id = "v3.12-no-fort";
  const st = setup({ "N-HM": "E3" }, { rs }); const G = E.fieldOf(st);
  const m = G.NBRS.E3.find((h) => G.arcOf("E3", h).length === 3), arc = G.arcOf("E3", m);
  ok(!!m && E.isHolder(st, U(st, "N-HM")), "North's Heavy Melee holds its flag E3");
  const s9 = setup({ "N-HM": "E3" }, { rs, N: [["HM", "HM"], ["LA", "LA"]], S: [["HC", "HC"], ["LR", "LR"]] });
  charge(s9, "N-HM"); U(s9, "S-HC").hex = arc[1]; U(s9, "S-LR").hex = arc[2]; brace(s9, "S-HC");
  const r = A(s9, { type: "special", uid: "N-HM", centre: m });
  ok(r.ok && U(s9, "N-HM").hex === "E3" && U(s9, "S-HC").trampleUsed && /no swap/.test(lastLog(s9)), `fort off: the holder is trampled but never swapped: ${lastLog(s9)}`); }

// ---------------------------------------------------------------- 6. The fort (4.5)
{ const st = setup({ "N-HM": "E3" }); const G = E.fieldOf(st);
  const m = G.NBRS.E3.find((h) => G.arcOf("E3", h).length === 3), arc = G.arcOf("E3", m);
  charge(st, "N-HM"); U(st, "S-HM").hex = arc[1]; U(st, "S-HM2").hex = arc[2]; brace(st, "S-HM"); brace(st, "S-HM2");
  const p = E.options(st, "N-HM").special.centres.find((c) => c.centre === m);
  ok(p && p.react && p.react.fort && !p.parry, "the preview says the fort stops any reaction");
  const hm0 = E.effHp(st, U(st, "N-HM")), r = A(st, { type: "special", uid: "N-HM", centre: m });
  ok(r.ok && E.effHp(st, U(st, "N-HM")) === hm0 && !U(st, "S-HM").parryUsed && !U(st, "S-HM2").parryUsed && /nobody reacts/.test(lastLog(st)), `the holder's hex-centred Arc Hit from its flag: nobody reacts, nobody's reaction is used: ${lastLog(st)}`); }

// ---------------------------------------------------------------- 7. Enemy centre on v3.12 = v3.11
{ const out = {};
  for (const rs of [V311, V312]) {
    const st = setup({ "N-HM": "E10", "S-LM": "E11", "S-HM": "D10", "S-HR": "F10" }, { rs }); charge(st, "N-HM"); brace(st, "S-HM"); brace(st, "S-LM");
    const r = A(st, { type: "special", uid: "N-HM", target: "S-LM" });
    out[rs.id] = { ok: r.ok, key: stateKey(st), log: lastLog(st) };
  }
  ok(out["v3.11"].ok && out["v3.11"].key === out["v3.12"].key && out["v3.11"].log === out["v3.12"].log, "an enemy-centred Arc Hit: same state and log on v3.11 and v3.12");
  // A braced HM at the centre parries as on v3.11.
  for (const rs of [V311, V312]) {
    const st = setup({ "N-HM": "E10", "S-HM": "E11", "S-LM": "D10" }, { rs }); charge(st, "N-HM"); brace(st, "S-HM");
    A(st, { type: "special", uid: "N-HM", target: "S-HM" }); out[rs.id] = stateKey(st);
  }
  ok(out["v3.11"] === out["v3.12"], "a parry at the enemy centre: identical on v3.11 and v3.12"); }

// ---------------------------------------------------------------- 8. Never takes a hex; the special is used; warm-up lapses
{ const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }); U(st, "S-LM").hp = 1; U(st, "S-HR").hp = 1;
  const r = A(st, { type: "special", uid: "N-HM", centre: "E11" });
  ok(r.ok && U(st, "S-LM").hp <= 0 && U(st, "S-HR").hp <= 0 && U(st, "N-HM").hex === "E10", "two kills, the Heavy Melee stays on E10");
  ok(U(st, "N-HM").sp === "used" && U(st, "N-HM").done && U(st, "N-HM").attackedThis, "the special is used and counts as the unit's attack");
  ok(E.specialState(st, U(st, "N-HM")) === "Used" && /Used|ended its turn/.test(E.fireBlock(st, U(st, "N-HM"))), "no second fire"); }
{ const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" });
  A(st, { type: "end" });
  ok(U(st, "N-HM").sp === "unused", "a charged Arc Hit not fired lapses at the end of the turn"); }
{ // Costs: an attack's Stamina and Command, as any special.
  const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }); const s0 = U(st, "N-HM").stam, c0 = st.cmd;
  A(st, { type: "special", uid: "N-HM", centre: "E11" });
  ok(s0 - U(st, "N-HM").stam === st.rs.game.attackCost && c0 - st.cmd === st.rs.game.attackCost, "costs one attack"); }

// ---------------------------------------------------------------- 9. The record: actionsHash and the event
{ const a = [{ type: "special", uid: "N-HM", centre: "E11" }], b = [{ type: "special", uid: "N-HM", centre: "E9" }], c = [{ type: "special", uid: "N-HM" }];
  ok(W.actionsHash(a) !== W.actionsHash(b) && W.actionsHash(a) !== W.actionsHash(c), "actionsHash tells two centres apart");
  const old = [{ type: "special", uid: "N-HM", target: "S-LM" }, { type: "attack", uid: "N-HM", target: "S-LM", die: 3 }, { type: "move", uid: "N-HM", to: "E10" }, { type: "end" }];
  const known = (() => { let h = 2166136261 >>> 0; const s = JSON.stringify(old.map((x) => [x.type, x.uid || x.team || "", x.target || x.to || "", x.die || 0]));
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, "0") + ":" + old.length; })();
  ok(W.actionsHash(old) === known, "older actions hash exactly as before"); }
{ const st = arcSetup({ "S-HM": "D10", "S-HM2": "F10" }); st.events = []; brace(st, "S-HM2");
  A(st, { type: "special", uid: "N-HM", centre: "E11" });
  const ev = st.events.find((e) => e.kind === "special" && e.action === "special");
  ok(ev && ev.centre === "E11" && ev.reacted === "S-HM2" && ev.targets.length === 2 && ev.targets.every((t) => t.team === "S"), `the event carries the centre and who reacted (${ev && JSON.stringify({ c: ev.centre, r: ev.reacted })})`);
  const s2 = arcSetup({ "S-LM": "E11" }); s2.events = [];
  A(s2, { type: "special", uid: "N-HM", target: "S-LM" });
  const e2 = s2.events.find((e) => e.kind === "special" && e.action === "special");
  ok(e2 && e2.centre === "E11" && e2.reacted === null, "an enemy-centred Arc Hit's event carries its centre and nobody reacted"); }
{ // A saved match with a hex centre replays.
  const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" });
  A(st, { type: "special", uid: "N-HM", centre: "E11" });
  const rec = st.actions.find((a) => a.centre);
  ok(rec && rec.centre === "E11" && !("target" in rec) && JSON.parse(JSON.stringify(rec)).centre === "E11", "the record keeps { type, uid, centre }, no target"); }

// ---------------------------------------------------------------- 10. Bot minimum (Brain 11, model.arcEmpty)
/** North to move: its charged Heavy Melee on E10, two weakened enemies on D10 and F10 (no enemy-centred arc hits both). */
function botSetup(friend) {
  const place = { "N-HM": "E10", "S-LM": "D10", "S-HR": "F10" }; if (friend) place["N-LA"] = "E11";
  const st = arcSetup(place); U(st, "S-LM").hp = 5; U(st, "S-HR").hp = 5;
  return st;
}
/** The Heavy Melee's action this turn as Brain 11 (model.arcEmpty = ae) plays it, or null. */
function hmAction(st, ae) {
  const B = copy(DEFAULT_BRAINS.brain11); B.model.arcEmpty = ae;
  for (let i = 0; i < 16 && st.toMove === "N"; i++) {
    const c = Bot.chooseAction(st, B);
    if (c.action.type === "end") break;
    if (c.action.uid === "N-HM" && (c.action.type === "special" || c.action.type === "attack")) return c;
    if (!E.act(st, c.action, roll7).ok) break;
  }
  return null;
}
ok(DEFAULT_BRAINS.brain11.model.arcEmpty === 1, "Brain 11 has model.arcEmpty 1");
for (const friend of [false, true]) {
  const tag = friend ? "a friend on the middle hex" : "an empty middle hex";
  const on = hmAction(botSetup(friend), 1), off = hmAction(botSetup(friend), 0);
  ok(on && on.action.type === "special" && on.action.centre === "E11" && !on.action.target && /centred on E11/.test(on.reason), `${tag}: Brain 11 fires Arc Hit centred on E11 (${on && on.reason})`);
  ok(!off || !off.action.centre, `${tag}: with model.arcEmpty 0 it never aims at a hex (${off && off.reason})`);
}
{ // On v3.11 the same position plays exactly as with the setting off (the setting is read only on v3.12).
  const run = (ae) => { const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }, { rs: V311 }); U(st, "S-LM").hp = 5; U(st, "S-HR").hp = 5;
    const B = copy(DEFAULT_BRAINS.brain11); B.model.arcEmpty = ae; const out = [];
    for (let i = 0; i < 16 && st.toMove === "N"; i++) { const c = Bot.chooseAction(st, B); out.push(c.action); if (c.action.type === "end" || !E.act(st, c.action, roll7).ok) break; }
    return JSON.stringify(out); };
  ok(run(1) === run(0), "v3.11: model.arcEmpty changes nothing"); }
{ // The warm-up estimate: a warmed Arc Hit's multiplier on a unit with a friend two hexes away (an open hex between).
  const mk = (rs) => { const st = arcSetup({ "S-LM": "D10", "S-HR": "F10" }, { rs }); U(st, "N-HM").sp = "warm"; return st; };
  const a = mk(V312), b = mk(V311);
  const m12 = Bot.specMult(a, U(a, "N-HM"), U(a, "S-LM"), null, true), m12off = Bot.specMult(a, U(a, "N-HM"), U(a, "S-LM"), null, false), m11 = Bot.specMult(b, U(b, "N-HM"), U(b, "S-LM"));
  ok(Bot.arcPairs(a, U(a, "S-LM")) === 1 && m12 === 1.5 && m12off === 1 && m11 === 1, `the pair counts half a hit on v3.12 only (${m12}, ${m12off}, ${m11})`);
  U(a, "S-HM").hex = "E11";   // an enemy (of the Heavy Melee) on the middle hex: that is an enemy centre, already counted as "near"
  ok(Bot.arcPairs(a, U(a, "S-LM")) === 0, "no hex-centre pair through a hex held by u's own side");
  ok(Bot.specMult(a, U(a, "N-HM"), U(a, "S-LM"), null, true) === Bot.specMult(a, U(a, "N-HM"), U(a, "S-LM"), null, false), "with the middle hex held by u's own side, the old count already covers it"); }
{ // Watch links carry the setting and replay.
  const spec = { seed: "ARCH-EMPT-0041", rules: "v3.12", format: "blitz5", n: "brain11:arcEmpty=0", s: "brain11", first: "coin" };
  ok(W.brainFromSpec("brain11:arcEmpty=0").brain.model.arcEmpty === 0, "brainFromSpec reads model.arcEmpty");
  const back = W.fromQuery(W.toQuery(spec));
  ok(back.n === "brain11:arcEmpty=0", "the watch link keeps the brain setting");
  const a = W.playOut(back), b = W.playOut(back);
  ok(a.st.phase === "over" && W.actionsHash(a.st.actions) === W.actionsHash(b.st.actions), "a v3.12 game with the setting replays identically"); }

console.log(`${n} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);

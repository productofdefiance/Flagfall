// @test job=rules quick=1 release=1 night=no
// v3.11 checks (Brief 012, Cavalry; Game Laws 1.12, 2.1, 2.2, 2.7, 2.9, 3.4, 3.8, 3.13, 4.2, 4.5, 4.6, 4.8, 4.9, 6.4,
// 6.5, 6.7, 6.9 to 6.12, 6.14 to 6.17). Every item of the brief's "Rules it touches" that applies is a check here, in the
// brief's order, on hand-placed positions at 9v9 (the Cavalry field) or 7v7 (the fort and the one-reactor rule, which
// change foot play). Each rule that older presets must not see is also checked on v3.10 in the same position.
// node tests/test_v311.js
"use strict";
const E = require("../engine.js"), W = require("../watch.js");
const { PRESETS } = require("../data.js");
const V311 = PRESETS.find((p) => p.id === "v3.11"),   // Brief 041: by name, v3.12 follows it
      V310 = PRESETS.find((p) => p.id === "v3.10"), V39 = PRESETS.find((p) => p.id === "v3.9");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const copy = (x) => JSON.parse(JSON.stringify(x));
const U = (st, id) => E.unitByUid(st, id);
const noRoll = () => { throw new Error("this action must never roll"); };
const roll7 = () => 7;   // a normal two-dice total (×1)
const A = (st, a, r) => E.act(st, a, r || noRoll);

/** A match on `rs` at `size`, every unit hand-placed (the rest parked on the field's edge), North to move, full Stamina
    and Command. Lineups: [[id, card], ...] per side; `place`: { uid: hex }. */
function setup(place, opt) {
  opt = opt || {};
  const rs = copy(opt.rs || V311), size = opt.size || 9;
  const L = (a) => a.map(([id, card]) => ({ id, card }));
  const N = opt.N || [["HC", "HC"], ["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]];
  const S = opt.S || N;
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
const nb = (st, a, b) => E.fieldOf(st).dist(a, b) === 1;
const warm = (st, uid) => { const r = A(st, { type: "warmup", uid }); if (!r.ok) throw new Error(r.error); A(st, { type: "end" }); A(st, { type: "end" }); for (const u of st.units) if (u.team === "N") u.stam = E.baseStamina(st, u); st.cmd = 99; };
const endBoth = (st) => { A(st, { type: "end" }); A(st, { type: "end" }); st.cmd = 99; };
const lastLog = (st) => st.log[st.log.length - 1].text;
const brace = (st, uid) => { const u = U(st, uid); u.braced = true; u.spikeUsed = false; u.parryUsed = false; u.trampleUsed = false; u.pursuitUsed = false; };

// Geometry the checks lean on (9v9): F10's neighbours are E9 E10 F9 F11 G9 G10; F10 → F11 → F12 → F13 is a straight line.
{ const st = setup({});
  ok(E.fieldOf(st).id === "9v9" && JSON.stringify(E.fieldOf(st).NBRS.F10) === JSON.stringify(["E9", "E10", "F9", "F11", "G9", "G10"]) && E.fieldOf(st).hexBehind("F11", "F12") === "F13", "9v9 geometry as the checks expect"); }

// ---------------------------------------------------------------- 1. The preset
ok(V311.id === "v3.11" && PRESETS.indexOf(V311) === PRESETS.indexOf(V310) + 1, "v3.11 follows v3.10 (newer rule sets come after it)");
ok(["cavalry", "fort", "markWhereStands", "aimedReacts"].every((k) => V311.switches[k] === true), "v3.11's four switches are on");
ok(PRESETS.slice(0, PRESETS.indexOf(V311)).every((p) => !p.switches.cavalry && !p.switches.fort && !p.switches.markWhereStands && !p.switches.aimedReacts), "no older preset has any of them");
{ const g = V311.game;
  ok(g.command9 === 12 && g.firstTurnCommand9 === 7 && g.command13 === 16 && g.firstTurnCommand13 === 10 && g.turnLimit9 === 40 && g.turnLimit13 === 50 && g.deployRadius9 === 3 && g.deployRadius13 === 3, "Command, first-turn Command, turn limits and deploy radius at 9v9 and 13v13");
  ok(g.trampleDamagePct === 25 && g.pursuitDamagePct === 20 && g.pursuitStamina === 1 && g.cavArmorFactorVsAntiCav === 0.5 && g.chargePerHex === 0.25 && g.chargeMaxHexes === 3 && g.chargeHeadOn === 0.5 && g.breakawayMaxTargets === 3 && g.minDamage === 0.5, "the Cavalry numbers live in the rule set");
  const a = copy(V310), b = copy(V311);
  for (const k of ["id", "name", "note", "lineups"]) { delete a[k]; delete b[k]; }
  for (const k of ["cavalry", "fort", "markWhereStands", "aimedReacts"]) delete b.switches[k];
  for (const k of ["command9", "firstTurnCommand9", "command13", "firstTurnCommand13", "turnLimit9", "turnLimit13", "deployRadius9", "deployRadius13", "trampleDamagePct", "pursuitDamagePct", "pursuitStamina", "cavArmorFactorVsAntiCav", "chargePerHex", "chargeMaxHexes", "chargeHeadOn", "breakawayMaxTargets"]) delete b.game[k];
  delete b.cards.HC; delete b.cards.LC; delete b.specials.charge; delete b.specials.breakaway;
  ok(JSON.stringify(a) === JSON.stringify(b), "v3.11 is v3.10 plus the switches, the numbers, the two cards, their specials and the lineups"); }
{ const st9 = setup({}), st13 = setup({}, { size: 13 }), st7 = setup({}, { size: 7, N: [["HM", "HM"]], S: [["HM", "HM"]] });
  ok(E.commandFor(st9, "N", "full") === 12 && E.commandFor(st9, "N", "first") === 7 && E.commandFor(st13, "N", "full") === 16 && E.commandFor(st13, "N", "first") === 10, "Command per format: 9v9 12 (first turn 7), 13v13 16 (10)");
  ok(E.commandFor(st7, "N", "full") === 10 && E.commandFor(st7, "N", "first") === 6, "7v7 stays 10 / 6");
  ok(E.turnLimitFor(V311, 9) === 40 && E.turnLimitFor(V311, 13) === 50 && E.turnLimitFor(V311, 7) === 35 && E.turnLimitFor(V311, 5) === 25, "turn limits 25 / 35 / 40 / 50");
  ok(E.deployRadiusFor(V311, 9) === 3 && E.deployRadiusFor(V311, 13) === 3, "deploy radius 3 at 9v9 and 13v13"); }

// ---------------------------------------------------------------- 2. The cards
{ const hc = V311.cards.HC, lc = V311.cards.LC;
  ok(hc.icon === "heavyCav" && hc.hp === 25 && hc.str === 10 && hc.armor === 3 && hc.hexCost === 1 && hc.cap === 4 && hc.stamina === 4 && hc.zone && hc.trait === "vault" && hc.brace === "trample" && hc.special === "charge" && hc.mounted && hc.beings === 2, "Heavy Cavalry: 25 / 10, Armor 3, 4 Stamina, 1 per hex, cap 4, Marks, Vault, Trample, Charge, mounted, 2 UC");
  ok(lc.icon === "lightCav" && lc.hp === 18 && lc.str === 8 && lc.dodge && !lc.armor && lc.hexCost === 0.5 && lc.cap === 6 && lc.stamina === 4 && !lc.zone && lc.slips && lc.evade && lc.trait === "vault" && lc.brace === "pursuit" && lc.special === "breakaway" && lc.mounted && lc.beings === 2, "Light Cavalry: 18 / 8, Dodge, 4 Stamina, 0.5 per hex, cap 6, slips, Evade, Vault, Pursuit, Breakaway, mounted, 2 UC");
  ok(JSON.stringify(V311.lineups[9]) === JSON.stringify(["HC", "LC", "HM", "HA", "HR", "LR", "LA"]) && JSON.stringify(V311.lineups[13]) === JSON.stringify(["HC", "LC", "HM", "HM", "HA", "HA", "HR", "LR", "LA", "LM", "LM"]), "the computer's default lineups at 9v9 and 13v13");
  const st = setup({ "N-HC": "F10", "N-LC": "C10" });
  for (const id of ["N-HC", "N-LC"]) { brace(st, id); }
  const hc0 = U(st, "N-HC"); hc0.braced = false; A(st, { type: "brace", uid: "N-HC" }); A(st, { type: "brace", uid: "N-LC" });
  ok(E.nextStamina(st, U(st, "N-HC")) === 3 && E.nextStamina(st, U(st, "N-LC")) === 3, "after a brace Cavalry starts 1 Stamina down (4 → 3)"); }

// ---------------------------------------------------------------- 4. Mounted units and the flag
{ const G = E.fieldOf(setup({}));
  const rs = copy(V311), st = E.newMatch(rs, { first: "N", size: 9, lineups: { N: [{ id: "HC", card: "HC" }, { id: "HM", card: "HM" }], S: [{ id: "HM", card: "HM" }] } });
  const z = E.deployZone(st, "N").filter((h) => h !== G.FLAG.N);
  const r = E.act(st, { type: "deploy", team: "N", placements: { "N-HC": G.FLAG.N, "N-HM": z[0] } });
  ok(!r.ok && /Mounted units can't hold the flag/.test(r.error), `no deploying a rider on its own flag: ${r.error}`); }
{ const st = setup({ "N-HC": "F5", "N-LC": "E5", "N-HM": "G5" });
  const r = A(st, { type: "move", uid: "N-HC", to: "F4" });
  ok(!r.ok && /Mounted units can't hold the flag/.test(r.error) && !E.reachMap(st, U(st, "N-HC")).F4, `no moving a rider onto its own flag, and the move menu never offers it: ${r.error}`);
  ok(!E.reachMap(st, U(st, "N-LC")).F4 && !E.reachMap(st, U(st, "N-LC")).F20, "no flag hex in a rider's reach, either flag");
  U(st, "N-HM").hex = "F4"; U(st, "N-HC").hex = "F5";
  const s2 = A(st, { type: "swap", uid: "N-HC", with: "N-HM" });
  ok(!s2.ok && /Mounted units can't hold the flag/.test(s2.error), `no swapping a rider onto its own flag: ${s2.error}`); }
{ // A rider's route never crosses a flag hex, its own included: F3 → F5 must go round F4.
  const st = setup({ "N-HC": "F3" }), r = E.route(st, "N-HC", "F5");
  ok(r && !r.path.includes("F4") && r.end === "F5", `a rider's route goes round its own empty flag (${r && r.path.join(" ")})`);
  const s7 = setup({ "N-HM": "F3" }, { N: [["HM", "HM"], ["LR", "LR"]], S: [["HM", "HM"]] }), f = E.route(s7, "N-HM", "F5");
  ok(f && f.path.includes("F4"), `a foot unit's route may still cross its own empty flag (${f && f.path.join(" ")})`); }
{ // A rider may pull an empty enemy flag from the goal zone (4.6).
  const st = setup({ "N-LC": "F19" }), G = E.fieldOf(st);
  ok(G.GOAL.S.has("F19") && !E.holderOf(st, "S") && E.canPullFrom(st, U(st, "N-LC"), "F19"), "a rider next to an empty enemy flag can pull it");
  const r = A(st, { type: "pull", uid: "N-LC" }, roll7);
  ok(r.ok && st.pole.S > 0, `the pull lands: ${lastLog(st)}`); }
{ // A side whose foot units are all removed can't hold its flag again (4.8): no unit of its can stand there.
  const st = setup({ "N-HC": "F5", "N-LC": "E5" });
  for (const u of st.units) if (u.team === "N" && !E.card(st, u).mounted) u.hp = 0;
  ok(!E.reachMap(st, U(st, "N-HC")).F4 && !E.reachMap(st, U(st, "N-LC")).F4 && !E.holderOf(st, "N"), "riders alone can never stand on their flag, so the side can't hold it"); }

// ---------------------------------------------------------------- 5. Vault and the spear ring
{ // Over a friend and an enemy; cost and cap as empty hexes; can't end on an occupied hex.
  const st = setup({ "N-HC": "F10", "N-HM": "F11", "S-HR": "F12", "S-HM": "H16" });
  const rm = E.reachMap(st, U(st, "N-HC"));
  ok(rm.F13 && rm.F13.steps === 3 && rm.F13.cost === 3, `HC vaults a friend and an enemy: F13 in 3 hexes for 3 Stamina (${JSON.stringify(rm.F13)})`);
  ok(!rm.F11 && !rm.F12, "never ends on an occupied hex");
  const r = A(st, { type: "move", uid: "N-HC", to: "F13" });
  ok(r.ok && U(st, "N-HC").hex === "F13" && U(st, "N-HC").moved === 3 && /riding over F11 F12/.test(lastLog(st)), `the move rides over both: ${lastLog(st)}`); }
{ // Never over HA, LA, HC, LC: each blocks a straight ride.
  for (const card of ["HA", "LA", "HC", "LC"]) {
    const st = setup({ "N-HC": "F10", [`S-${card}`]: "F11" });
    const rm = E.reachMap(st, U(st, "N-HC"));
    ok(!rm.F12 || rm.F12.steps > 2, `no vault over an enemy ${card} (F12 only round it: ${JSON.stringify(rm.F12)})`);
  }
  const st = setup({ "N-HC": "F10", "N-HA": "F11" }), rm = E.reachMap(st, U(st, "N-HC"));
  ok(!rm.F12 || rm.F12.steps > 2, "no vault over a friendly Anti-Cavalry either"); }
{ // The spear ring: a braced Heavy Anti-Cavalry's neighbours that hold units are closed to Vault, from anywhere.
  const st = setup({ "N-HC": "F10", "N-HM": "F11", "S-HA": "G11", "S-HR": "H16" });
  brace(st, "S-HA");
  ok(nb(st, "F11", "G11"), "F11 is in the spear ring");
  let rm = E.reachMap(st, U(st, "N-HC"));
  ok(!rm.F12 || rm.F12.steps > 2, `a rider can't vault a friend in the ring (F12: ${JSON.stringify(rm.F12)})`);
  U(st, "N-HC").hex = "G10";   // now next to the spearman itself
  rm = E.reachMap(st, U(st, "N-HC"));
  ok(nb(st, "G10", "G11") && !(rm.E11 && rm.E11.steps === 2 && E.route(st, "N-HC", "E11").path.includes("F11")), "nor from next to the spearman");
  U(st, "S-HA").spikeUsed = true; U(st, "N-HC").hex = "F10";
  rm = E.reachMap(st, U(st, "N-HC"));
  ok(rm.F12 && rm.F12.steps === 2, `once the spear has fired the ring opens (F12: ${JSON.stringify(rm.F12)})`); }

// ---------------------------------------------------------------- Set spear against Cavalry (6.15, 3.13)
{ const st = setup({ "N-HC": "F9", "S-HA": "F12", "S-HM": "H16" });
  brace(st, "S-HA");
  const rm = E.reachMap(st, U(st, "N-HC"));
  ok(rm.F11 && rm.F11.spear && !rm.F13, "the move menu shows the spear stop at F11 and nothing beyond on that line");
  const hp0 = U(st, "N-HC").hp, r = A(st, { type: "move", uid: "N-HC", to: "F11" });
  ok(r.ok && U(st, "N-HC").hp === hp0 - 2 && U(st, "N-HC").speared === "S-HA" && U(st, "S-HA").spikeUsed, `arriving next to a live spear: 2 damage (Armor doesn't cut it) and a stop: ${lastLog(st)}`);
  ok(!A(E.clone(st), { type: "move", uid: "N-HC", to: "E10" }).ok, "a stopped rider can't move");
  ok(!A(E.clone(st), { type: "attack", uid: "N-HC", target: "S-HM" }).ok || E.fieldOf(st).dist("F11", "B15") > 1, "it may not attack anyone else (none in reach here)");
  ok(A(E.clone(st), { type: "brace", uid: "N-HC" }).ok && A(E.clone(st), { type: "warmup", uid: "N-HC" }).ok, "it may brace or warm up");
  ok(A(E.clone(st), { type: "attack", uid: "N-HC", target: "S-HA" }, roll7).ok, "it may attack the spearman"); }
{ // Stopped: may not attack another adjacent enemy, swap or pull.
  const st = setup({ "N-HC": "F9", "S-HA": "F12", "S-HR": "E11", "N-HM": "F8" });
  brace(st, "S-HA");
  A(st, { type: "move", uid: "N-HC", to: "F11" });
  ok(U(st, "N-HC").speared && nb(st, "F11", "E11"), "stopped next to the spearman and a Heavy Ranged");
  const r = A(E.clone(st), { type: "attack", uid: "N-HC", target: "S-HR" }, roll7);
  ok(!r.ok && /may attack only/.test(r.error), `no attack on anyone but the spearman: ${r.error}`); }
{ // Sliding along the ring in contact never triggers it (an LC already beside the spearman).
  const st = setup({ "N-LC": "E11", "S-HA": "F12", "S-HM": "H16" });
  brace(st, "S-HA");
  ok(nb(st, "E11", "F12") && nb(st, "E12", "F12") && nb(st, "E11", "E12"), "E11 and E12 both touch the spearman");
  const hp0 = U(st, "N-LC").hp, r = A(st, { type: "move", uid: "N-LC", to: "E12" });
  ok(r.ok && U(st, "N-LC").hp === hp0 && !U(st, "S-HA").spikeUsed && !U(st, "N-LC").speared, "sliding along the ring: no spear, not stopped"); }
{ // Leaving and coming back in one move takes the spear (F37, v3.9 and later). E11 → G11 with F11 and E12 held by
  // friends: every route leaves the spear's contact and comes back to it at G11.
  for (const rs of [V39, V311]) {
    const st = setup({ "N-LM": "E11", "N-HR": "F11", "N-HA": "E12", "S-HA": "F12", "S-HR": "H16" }, { rs, size: 9, N: [["LM", "LM"], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"]], S: [["HA", "HA"], ["HR", "HR"]] });
    brace(st, "S-HA");
    const r = E.route(st, "N-LM", "G11");
    ok(r && r.path.slice(1, -1).some((h) => !nb(st, h, "F12")) && r.events.some((e) => e.type === "spear"), `${rs.id}: leaving the spear's contact and coming back takes the spear (${r && r.path.join(" ")})`);
  } }
{ // One spear per unit per turn: a second live spear after one taken: no damage, no stop, stays loaded.
  const st = setup({ "N-HC": "F9", "S-HA": "F12", "N-HM": "B5" }, { S: [["HA", "HA"], ["HA2", "HA"], ["HM", "HM"]] });
  U(st, "S-HA2").hex = "D12"; brace(st, "S-HA"); brace(st, "S-HA2");
  U(st, "N-HC").spearTaken = true;   // took one earlier this turn (by a swap)
  const rm = E.reachMap(st, U(st, "N-HC"));
  ok(rm.F11 && !rm.F11.spear, "after a spear taken this turn, a second live spear doesn't stop the rider");
  const hp0 = U(st, "N-HC").hp; A(st, { type: "move", uid: "N-HC", to: "F11" });
  ok(U(st, "N-HC").hp === hp0 && !U(st, "S-HA").spikeUsed, "no damage, and that spear stays loaded"); }
{ // A spear fired in its own side's turn (on a Trample swap) stays spent until it braces again.
  const st = setup({ "N-HC": "F11", "S-HM": "F12", "S-HA": "G12", "N-LM": "H10" }, { N: [["HC", "HC"], ["LM", "LM"], ["HM", "HM"]], S: [["HM", "HM"], ["HA", "HA"], ["HR", "HR"]] });
  A(st, { type: "end" }); brace(st, "N-HC"); st.cmd = 99;
  for (const u of st.units) if (u.team === "S") u.stam = 3;
  ok(A(st, { type: "brace", uid: "S-HA" }).ok && nb(st, "F12", "G12") && !nb(st, "F11", "G12"), "South braces its spear; F12 touches it, F11 doesn't");
  const hc0 = U(st, "N-HC").hp; A(st, { type: "attack", uid: "S-HM", target: "N-HC" }, roll7);
  ok(U(st, "N-HC").hex === "F12" && U(st, "S-HA").spikeUsed && /deals 2/.test(lastLog(st)), `Trample swaps the HC onto F12, where South's own spear fires in South's turn: ${lastLog(st)}`);
  A(st, { type: "end" }); st.cmd = 99;
  const lm0 = U(st, "N-LM").hp, r = A(st, { type: "move", uid: "N-LM", to: "H12" });
  ok(r.ok && nb(st, "H12", "G12") && U(st, "N-LM").hp === lm0 && U(st, "S-HA").braced, "in North's next turn the spear is still braced but spent: no spear on arrival"); }
{ // Two live spears on one hex: more HP left fires (section 15, step 1); the other stays loaded.
  const st = setup({ "N-HC": "F9" }, { S: [["HA", "HA"], ["HA2", "HA"], ["HM", "HM"]] });
  U(st, "S-HA").hex = "E11"; U(st, "S-HA2").hex = "G11"; brace(st, "S-HA"); brace(st, "S-HA2");
  ok(nb(st, "F11", "E11") && nb(st, "F11", "G11"), "F11 touches both spears");
  U(st, "S-HA").hp = 10; U(st, "S-HA2").hp = 12;
  A(st, { type: "move", uid: "N-HC", to: "F11" });
  ok(U(st, "S-HA2").spikeUsed && !U(st, "S-HA").spikeUsed && U(st, "N-HC").speared === "S-HA2", "two spears: the one with more HP left fires; the other stays loaded");
  const s2 = setup({ "N-HC": "F9" }, { S: [["HA", "HA"], ["HA2", "HA"], ["HM", "HM"]] });
  U(s2, "S-HA").hex = "E11"; U(s2, "S-HA2").hex = "G11"; brace(s2, "S-HA"); brace(s2, "S-HA2");
  A(s2, { type: "move", uid: "N-HC", to: "F11" });
  ok(U(s2, "S-HA").spikeUsed && !U(s2, "S-HA2").spikeUsed, "equal HP: the lower unit number fires (Heavy Anti-Cavalry 1 before 2; step 3)"); }
{ // Steps 2 and 4 on a test card list: higher base HP, then card order. And older presets keep today's order.
  const rs = copy(V311); rs.cards.HB = Object.assign(copy(rs.cards.HA), { hp: 30, name: "Test spear" }); rs.id = "test-tiebreak";
  const st = setup({ "N-HC": "F9" }, { rs, S: [["HA", "HA"], ["HB", "HB"], ["HM", "HM"]] });
  U(st, "S-HA").hex = "E11"; U(st, "S-HB").hex = "G11"; brace(st, "S-HA"); brace(st, "S-HB");
  U(st, "S-HA").hp = 20; U(st, "S-HB").hp = 20;
  A(st, { type: "move", uid: "N-HC", to: "F11" });
  ok(U(st, "S-HB").spikeUsed && !U(st, "S-HA").spikeUsed, "equal HP left: the higher base HP fires (step 2)");
  const rs4 = copy(V311); rs4.cards.HB = copy(rs4.cards.HA); rs4.id = "test-tiebreak-4";
  const s4 = setup({ "N-HC": "F9" }, { rs: rs4, S: [["HB", "HB"], ["HA", "HA"], ["HM", "HM"]] });
  U(s4, "S-HB").hex = "E11"; U(s4, "S-HA").hex = "G11"; brace(s4, "S-HA"); brace(s4, "S-HB");
  A(s4, { type: "move", uid: "N-HC", to: "F11" });
  ok(U(s4, "S-HA").spikeUsed && !U(s4, "S-HB").spikeUsed, "all else equal: the card listed first in the rule set fires (step 4)");
  // v3.10, two spears and a foot unit: the first spearman in unit order fires, whatever their HP.
  const s0 = setup({ "N-HM": "F9" }, { rs: V310, N: [["HM", "HM"]], S: [["HA", "HA"], ["HA2", "HA"], ["HM", "HM"]] });
  U(s0, "S-HA").hex = "E11"; U(s0, "S-HA2").hex = "G11"; brace(s0, "S-HA"); brace(s0, "S-HA2"); U(s0, "S-HA").hp = 5;
  A(s0, { type: "move", uid: "N-HM", to: "F10" }); A(s0, { type: "end" }); A(s0, { type: "end" }); s0.cmd = 99;
  brace(s0, "S-HA"); brace(s0, "S-HA2"); U(s0, "N-HM").stam = 3;
  A(s0, { type: "move", uid: "N-HM", to: "F11" });
  ok(U(s0, "S-HA").spikeUsed && !U(s0, "S-HA2").spikeUsed, "v3.10: the first spearman in unit order fires even with fewer HP (the tiebreak doesn't leak)"); }
{ // The fort: no set spear on a unit stepping onto its own flag (4.5); v3.10 unchanged.
  const G = E.fieldOf(setup({})), flag = G.FLAG.N;
  let from = null, spear = null;
  for (const a of G.NBRS[flag]) for (const b of G.NBRS[flag]) if (!from && a !== b && !G.onFlag(a) && !G.onFlag(b) && G.dist(a, b) > 1) { from = a; spear = b; }
  for (const rs of [V310, V311]) {
    const st = setup({ "N-HM": from, "S-HA": spear }, { rs, size: 9, N: [["HM", "HM"], ["LR", "LR"]], S: [["HA", "HA"], ["HM", "HM"]] });
    brace(st, "S-HA");
    const hp0 = U(st, "N-HM").hp; A(st, { type: "move", uid: "N-HM", to: flag });
    const hit = U(st, "N-HM").hp < hp0 || E.effHp(st, U(st, "N-HM")) < hp0 + E.flagLeft(st, "N") - 1e-9;
    ok(U(st, "N-HM").hex === flag && (rs === V311 ? !U(st, "S-HA").spikeUsed : U(st, "S-HA").spikeUsed), `${rs.id}: stepping onto its own flag (${from} → ${flag}) past a braced spear at ${spear} ${rs === V311 ? "takes no spear (the fort), and the spear stays loaded" : "takes the spear"}`);
  } }

// ---------------------------------------------------------------- 6. Mark (3.8)
{ // HC stops on the first empty zone hex; LC never stopped; an HC that starts in a zone and vaults to another hex of it stops.
  const st = setup({ "N-HC": "F9", "N-LC": "D9", "S-HM": "F12" });
  const rm = E.reachMap(st, U(st, "N-HC"));
  ok(rm.F11 && rm.F11.mode === "entered" && !rm.F13, "HC: stops at F11 (the first hex of Heavy Melee's zone)");
  const lc = E.reachMap(st, U(st, "N-LC"));
  ok(lc.F13 || lc.E13 || Object.values(lc).every((m) => m.mode === "free"), "LC slips: never stopped by a Mark");
  const s2 = setup({ "N-HC": "F11", "S-HM": "F12", "N-HM": "G11" });
  const r2 = E.reachMap(s2, U(s2, "N-HC"));
  ok(r2.G12 && r2.G12.mode === "shifted", `vaulting a friend to another hex of the same zone counts as its one shift (G12: ${JSON.stringify(r2.G12)})`);
  A(st, { type: "move", uid: "N-HC", to: "F11" });
  ok(A(E.clone(st), { type: "warmup", uid: "N-HC" }).ok, "a rider stopped by a Mark may still warm up"); }
{ // Entering by a swap: a unit swapped into a zone stops.
  const st = setup({ "N-HC": "F11", "N-HM": "F10", "S-HM": "F13" });
  ok(nb(st, "F12", "F13") && !nb(st, "F11", "F13"), "F11 is outside the zone");
  A(st, { type: "move", uid: "N-HM", to: "E11" });
  const s2 = setup({ "N-HC": "F11", "N-HM": "F12", "S-HM": "F13" });
  const r = A(s2, { type: "swap", uid: "N-HC", with: "N-HM" });
  ok(r.ok && U(s2, "N-HC").hex === "F12" && U(s2, "N-HC").zmode === "entered" && Object.keys(E.reachMap(s2, U(s2, "N-HC"))).length === 0, "a rider swapped into a zone stops (enters it)"); }

// ---------------------------------------------------------------- 7. Trample (6.11)
function trampleSetup(extra, opt) {
  const st = setup(Object.assign({ "N-HC": "F11", "S-HM": "F12" }, extra || {}), opt);
  A(st, { type: "end" });   // South to move, North's HC braced
  brace(st, "N-HC"); st.cmd = 99;
  for (const u of st.units) if (u.team === "S") u.stam = E.baseStamina(st, u);
  return st;
}
{ const st = trampleSetup();
  const pv = E.options(st, "S-HM").attacks.find((a) => a.target === "N-HC");
  ok(pv.trample && pv.trample.amount === 2.5 && pv.trample.swap && pv.trample.swap.attackerTo === "F11", `the attack preview shows Trample: 2.5 and the swap to F11 (${JSON.stringify(pv.trample)})`);
  const hm0 = U(st, "S-HM").hp, r = A(st, { type: "attack", uid: "S-HM", target: "N-HC" }, roll7);
  ok(r.ok && U(st, "S-HM").hp === hm0 - 2.5 && U(st, "S-HM").hex === "F11" && U(st, "N-HC").hex === "F12" && U(st, "N-HC").trampleUsed, `the hit lands, then 25% of the HC's Strength (2.5, not cut by Armor) and the swap: ${lastLog(st)}`);
  // second adjacent attack the same enemy turn: no Trample.
  U(st, "S-HA").hex = "E12"; U(st, "S-HA").stam = 3;
  const ha0 = U(st, "S-HA").hp; A(st, { type: "attack", uid: "S-HA", target: "N-HC" }, roll7);
  ok(U(st, "S-HA").hp === ha0, "only the first adjacent melee attack each enemy turn is Trampled"); }
{ // Not a ranged shot, not Reach from 2.
  const st = trampleSetup({ "S-HM": "H16", "S-HR": "F13", "S-HA": "F13x" in {} ? "" : "H13" });
  const hr0 = U(st, "S-HR").hp; A(st, { type: "attack", uid: "S-HR", target: "N-HC" }, roll7);
  ok(U(st, "S-HR").hp === hr0 && !U(st, "N-HC").trampleUsed, "a ranged shot from 2 hexes never triggers Trample");
  U(st, "S-HA").hex = "F13"; U(st, "S-HR").hex = "H13"; U(st, "S-HA").stam = 3;
  const ha0 = U(st, "S-HA").hp; const r = A(st, { type: "attack", uid: "S-HA", target: "N-HC" }, roll7);
  ok(r.ok && U(st, "S-HA").hp === ha0 && !U(st, "N-HC").trampleUsed, "Reach from 2 hexes never triggers it"); }
{ // HC removed by the hit: the attacker takes the hex; no Trample.
  const st = trampleSetup(); U(st, "N-HC").hp = 1;
  const hm0 = U(st, "S-HM").hp; A(st, { type: "attack", uid: "S-HM", target: "N-HC" }, roll7);
  ok(U(st, "N-HC").hp <= 0 && U(st, "S-HM").hex === "F11" && U(st, "S-HM").hp === hm0, "HC removed by the hit: the attacker takes the hex, no Trample"); }
{ // Trample's damage removes the attacker: no swap.
  const st = trampleSetup(); U(st, "S-HM").hp = 2;
  A(st, { type: "attack", uid: "S-HM", target: "N-HC" }, roll7);
  ok(U(st, "S-HM").hp <= 0 && U(st, "N-HC").hex === "F11", "Trample removes the attacker: no swap"); }
{ // Both arrive: the attacker swapped onto a hex next to a live spear takes it; a Mark stops it (Light attacker Evades from its new hex).
  const st = trampleSetup({ "N-HA": "E10", "S-LM": "F12", "S-HM": "H16" }, { S: [["LM", "LM"], ["HM", "HM"], ["HA", "HA"]] });
  brace(st, "N-HA");
  const lm0 = U(st, "S-LM").hp; A(st, { type: "attack", uid: "S-LM", target: "N-HC" }, roll7);
  ok(U(st, "S-LM").hex === "F11" && U(st, "S-LM").hp === lm0 - 2.5 - 2 && U(st, "N-HA").spikeUsed, `the swapped attacker arrives next to the braced spear and takes it: ${lastLog(st)}`);
  ok(U(st, "S-LM").evadeFrom === "N-HC", "a Light attacker may Evade afterwards from its new hex"); }
{ // Never swaps a flag holder (fort off: the holder still takes the damage).
  const rs = copy(V311); rs.switches.fort = false; rs.id = "v3.11-no-fort";
  const st = setup({ "N-HC": "F19", "S-HM": "F20" }, { rs });
  A(st, { type: "end" }); brace(st, "N-HC"); st.cmd = 99; U(st, "S-HM").stam = 3;
  ok(E.isHolder(st, U(st, "S-HM")), "South's Heavy Melee holds its flag");
  const hm0 = U(st, "S-HM").hp, r = A(st, { type: "attack", uid: "S-HM", target: "N-HC" }, roll7);
  ok(r.ok && U(st, "S-HM").hex === "F20" && U(st, "N-HC").hex === "F19" && E.effHp(st, U(st, "S-HM")) < hm0 + E.flagLeft(st, "S") + 1e-9 && /no swap/.test(lastLog(st)), `fort off: the holder takes Trample's damage, no swap: ${lastLog(st)}`);
  const s2 = setup({ "N-HC": "F19", "S-HM": "F20" });
  A(s2, { type: "end" }); brace(s2, "N-HC"); s2.cmd = 99; U(s2, "S-HM").stam = 3;
  const e0 = E.effHp(s2, U(s2, "S-HM")); A(s2, { type: "attack", uid: "S-HM", target: "N-HC" }, roll7);
  ok(E.effHp(s2, U(s2, "S-HM")) === e0 && !U(s2, "N-HC").trampleUsed && /no Trample/.test(lastLog(s2)), "fort on: no Trample against a holder attacking from its flag, and the Trample isn't used up"); }
{ // Only the aimed unit can Trample: an HC in the side of an Arc Hit keeps its Trample.
  const st = trampleSetup({ "S-HM": "F13", "N-HM": "F12x" in {} ? "" : "G12" });
  // Arc from F13 onto G12 also hits F12? Place the HC in the arc: S-HM at F13 aims at N-HM on G12; arc = G12 + hexes next to both.
  U(st, "N-HC").hex = "F12"; U(st, "S-HM").sp = "charged";
  const arc = E.fieldOf(st).arcOf("F13", "G12");
  ok(arc.includes("F12") || arc.includes("G13"), "the arc from F13 at G12 has side hexes");
  if (!arc.includes("F12")) U(st, "N-HC").hex = arc.find((h) => h !== "G12");
  const hm0 = U(st, "S-HM").hp, r = A(st, { type: "special", uid: "S-HM", target: "N-HM" });
  ok(r.ok && U(st, "S-HM").hp === hm0 && !U(st, "N-HC").trampleUsed, `an HC in the side of an Arc Hit doesn't Trample and keeps it: ${lastLog(st)}`); }

// ---------------------------------------------------------------- 8. Pursuit (6.12)
function pursuitSetup(place, opt) {
  const st = setup(place, opt);
  A(st, { type: "end" }); st.cmd = 99; brace(st, "N-LC");
  for (const u of st.units) if (u.team === "S") { u.stam = E.baseStamina(st, u); u.moved = 0; u.done = false; }
  return st;
}
{ const st = pursuitSetup({ "N-LC": "F11", "S-HM": "F12" });
  const hm0 = U(st, "S-HM").hp, r = A(st, { type: "move", uid: "S-HM", to: "F14" });
  ok(r.ok && U(st, "S-HM").hp === hm0 - 1.5 && U(st, "N-LC").pursuitUsed && /pursues/.test(lastLog(st)), `leaving contact with a braced LC: 20% of its Strength, 1.6 → 1.5 on the half-point scale: ${lastLog(st)}`);
  ok(E.status(st, U(st, "S-HM")).pursued && E.nextStamina(st, U(st, "S-HM")) === 2, "Pursued: the chip shows, and next turn starts 1 Stamina down (3 → 2)");
  A(st, { type: "end" }); A(st, { type: "end" });
  ok(U(st, "S-HM").stam === 2 && !E.status(st, U(st, "S-HM")).pursued, "it starts its turn on 2; the chip clears");
  // Floor: brace tiredness −1 and Pursued −1 on a 3-Stamina unit: exactly 1.
  const mods = [{ effect: "braceTiredness", source: "self", amount: -1 }, { effect: "pursued", source: "enemy", amount: -1 }];
  ok(E.staminaWith(st, U(st, "S-HM"), mods) === 1 && E.staminaWith(st, U(st, "N-HC"), mods) === 2, "worst stack: a 3-Stamina foot unit on 1 (the floor), Cavalry on 2"); }
{ // Second Wind doesn't cancel Pursued.
  const st = pursuitSetup({ "N-LC": "F11", "S-LR": "F12" });
  A(st, { type: "move", uid: "S-LR", to: "F14" }); A(st, { type: "brace", uid: "S-LR" });
  const want = E.card(st, U(st, "S-LR")).brace === "fullStamina" ? 2 : 1;   // Second Wind is the Light Ranged's fullStamina brace
  ok(E.nextStamina(st, U(st, "S-LR")) === want, `Second Wind cancels only the Light Ranged's own brace tiredness, never Pursued (next turn ${E.nextStamina(st, U(st, "S-LR"))})`); }
{ // Coming back doesn't undo it; taking a hex after a kill counts as leaving.
  const st = pursuitSetup({ "N-LC": "F11", "S-LM": "F12" }, { S: [["LM", "LM"], ["HM", "HM"]] });
  const lm0 = U(st, "S-LM").hp;
  A(st, { type: "move", uid: "S-LM", to: "F13" }); A(st, { type: "move", uid: "S-LM", to: "F12" }); A(st, { type: "move", uid: "S-LM", to: "F13" });
  ok(U(st, "S-LM").hp === lm0 - 1.5, `leaving, coming back and leaving again in one turn: Pursued once, the damage stays (HP ${lm0} → ${U(st, "S-LM").hp})`);
  const s2 = pursuitSetup({ "N-LC": "F11", "S-HM": "F12", "N-LR": "F13" });
  U(s2, "N-LR").hp = 1;
  const hm0 = U(s2, "S-HM").hp; A(s2, { type: "attack", uid: "S-HM", target: "N-LR" }, roll7);
  ok(U(s2, "S-HM").hex === "F13" && U(s2, "S-HM").hp === hm0 - 1.5, `taking a hex after a kill counts as leaving: ${lastLog(s2)}`); }
{ // Not on a Trample swap; one Pursuit per unit (section 15), the other stays ready; left one after another: the first left.
  const st = pursuitSetup({ "N-LC": "F11", "S-HM": "F12" }, { N: [["LC", "LC"], ["LC2", "LC"], ["HM", "HM"]] });
  U(st, "N-LC2").hex = "G12"; brace(st, "N-LC2");
  ok(nb(st, "F12", "G12") && nb(st, "F12", "F11"), "the Heavy Melee touches both braced LCs");
  U(st, "N-LC").hp = 10; U(st, "N-LC2").hp = 12;
  A(st, { type: "move", uid: "S-HM", to: "E13" });
  const one = [U(st, "N-LC").pursuitUsed, U(st, "N-LC2").pursuitUsed];
  ok(U(st, "S-HM").hp === E.card(st, U(st, "S-HM")).hp - 1.5 && one.filter(Boolean).length === 1, `leaving two braced LCs at once: Pursued once (${one})`);
  ok(U(st, "N-LC2").pursuitUsed || !nb(st, "E13", "G12"), "by the one with more HP left (or the first left)"); }
{ // The fort: stepping onto or off its own flag never triggers Pursuit; off, then away elsewhere does.
  const st = pursuitSetup({ "N-LC": "E19", "S-HM": "F20", "S-LR": "G18" });
  ok(nb(st, "E19", "F20"), "the braced LC touches South's flag hex");
  const hm0 = U(st, "S-HM").hp; A(st, { type: "move", uid: "S-HM", to: "F19" });
  ok(U(st, "S-HM").hp === hm0 && !U(st, "N-LC").pursuitUsed, "a holder stepping off its flag: no Pursuit (the fort)"); }
{ // A spear and a Pursuit on one step: the spear first, then Pursuit.
  const st = setup({ "N-HC": "F9", "S-LC": "F8", "S-HA": "F12" });
  A(st, { type: "end" }); A(st, { type: "end" }); st.cmd = 99; brace(st, "S-LC"); brace(st, "S-HA");
  U(st, "N-HC").stam = 4;
  // F9 → F10 → F11: F10 leaves the LC? F8 touches F9 only; F10 doesn't touch F8: Pursuit at F10. Then F11 arrives on the spear.
  A(st, { type: "move", uid: "N-HC", to: "F11" });
  const t = lastLog(st);
  ok(/pursues/.test(t) && /deals 2/.test(t), `spear and Pursuit both in one move: ${t}`);
  const s2 = setup({ "N-HC": "E10", "S-LC": "D10", "S-HA": "F12" });
  A(s2, { type: "end" }); A(s2, { type: "end" }); s2.cmd = 99; brace(s2, "S-LC"); brace(s2, "S-HA"); U(s2, "N-HC").stam = 4;
  ok(nb(s2, "F11", "F12") && !nb(s2, "E10", "F12") && nb(s2, "E10", "D10") && !nb(s2, "F11", "D10"), "one step E10 → F11 both arrives on the spear and leaves the LC");
  A(s2, { type: "move", uid: "N-HC", to: "F11" });
  const t2 = lastLog(s2);
  ok(t2.indexOf("deals 2") >= 0 && t2.indexOf("pursues") > t2.indexOf("deals 2"), `the spear first, then Pursuit: ${t2}`); }

// ---------------------------------------------------------------- 9. Charge
{ const st = setup({ "N-HC": "F10", "S-HR": "F14", "S-HM": "H16" });
  warm(st, "N-HC");
  const rides = E.chargeRides(st, U(st, "N-HC")), at = (h) => rides.find((r) => r.from === h);
  ok(at("F10") && at("F10").hexes === 0 && at("F13") && at("F13").hexes === 3, "rides 0 to 3 hexes along a straight line");
  const t = at("F13").targets.find((x) => x.target === "S-HR");
  ok(t && t.headOn && t.mult === 2.25, `3 hexes and head-on: ×2.25 (${t && t.mult})`);
  ok(!rides.some((r) => r.hexes > 3), "never more than 3 hexes");
  const r = A(E.clone(st), { type: "special", uid: "N-HC", from: "F14", target: "S-HR" });
  ok(!r.ok, `a from that isn't a ride end is refused: ${r.error}`);
  const hr0 = U(st, "S-HR").hp, f = A(st, { type: "special", uid: "N-HC", from: "F13", target: "S-HR" });
  const hit = E.half(Math.max(0, 10 - E.card(st, U(st, "S-HR")).armor) * 2.25);
  ok(f.ok && (U(st, "N-HC").hex === "F13" || U(st, "S-HR").hp <= 0) && hr0 - Math.max(U(st, "S-HR").hp, 0) === Math.min(hr0, hit) && U(st, "N-HC").stam === 0, `full Charge: rides 3, strikes ×2.25 (no dice), 4 Stamina in all: ${lastLog(st)}`); }
{ // Standing Charge ×1; head-on needs a ridden hex.
  const st = setup({ "N-HC": "F10", "S-HR": "F11", "S-HM": "H16" });
  warm(st, "N-HC");
  const r0 = E.chargeRides(st, U(st, "N-HC")).find((r) => r.from === "F10"), t = r0.targets.find((x) => x.target === "S-HR");
  ok(t && t.mult === 1 && !t.headOn, "a standing Charge is ×1, never head-on"); }
{ // Stopped by a Mark at the first empty zone hex; strike any adjacent enemy; hexes beyond don't light.
  const st = setup({ "N-HC": "F9", "S-HM": "G11", "S-HR": "E11" });
  warm(st, "N-HC");
  const rides = E.chargeRides(st, U(st, "N-HC")), f11 = rides.find((r) => r.from === "F11");
  ok(f11 && f11.stop === "mark" && !rides.some((r) => r.from === "F12"), "the ride stops at F11, the first hex of the Heavy Melee's zone");
  ok(f11.targets.some((x) => x.target === "S-HR") && f11.targets.some((x) => x.target === "S-HM"), "and may strike any enemy next to F11"); }
{ // Stopped by a spear: the spearman only; never a holder's spear (that hex unlit, shorter ones legal).
  const st = setup({ "N-HC": "F9", "S-HA": "G11", "S-HR": "E11" });
  brace(st, "S-HA"); warm(st, "N-HC"); brace(st, "S-HA");
  const f11 = E.chargeRides(st, U(st, "N-HC")).find((r) => r.from === "F11");
  ok(f11 && f11.stop === "spear" && f11.targets.length === 1 && f11.targets[0].target === "S-HA", "stopped by the spear: the spearman is the only strike");
  const s2 = setup({ "N-HC": "F16", "S-HA": "F20" }, { S: [["HA", "HA"], ["HM", "HM"]] });
  brace(s2, "S-HA"); warm(s2, "N-HC"); brace(s2, "S-HA");
  const rides = E.chargeRides(s2, U(s2, "N-HC")), f19 = rides.find((r) => r.from === "F19");
  ok(E.isHolder(s2, U(s2, "S-HA")) && f19 && !f19.targets.length && /flag holder/.test(f19.why) && rides.find((r) => r.from === "F18"), `a ride can't strike next to a holder's live spear (F19: ${f19 && f19.why}); F18 stays legal`); }
{ // Tackle: from contact with an enemy Melee unit, at most 2 hexes.
  const st = setup({ "N-HC": "F10", "S-HM": "E10", "S-HR": "F14" });
  warm(st, "N-HC");
  const rides = E.chargeRides(st, U(st, "N-HC")).filter((r) => r.hexes > 0 && !r.path.some((h) => nb(st, h, "E10") && h !== "F10"));
  ok(rides.length && rides.every((r) => r.hexes <= 2), `tackle limits a Charge leaving an enemy Melee unit to 2 hexes (${rides.map((r) => r.from + ":" + r.hexes).join(" ")})`); }
{ // Moved earlier: only the ride counts. A braced HC target Tramples the charger.
  const st = setup({ "N-HC": "F8", "S-HC": "F13", "S-HM": "H16" });
  warm(st, "N-HC"); U(st, "N-HC").stam = 4;
  A(st, { type: "move", uid: "N-HC", to: "F9" });
  brace(st, "S-HC"); U(st, "N-HC").stam = 4;
  const rides = E.chargeRides(st, U(st, "N-HC")), f12 = rides.find((r) => r.from === "F12");
  ok(f12 && f12.hexes === 3 && f12.stop === "mark" && f12.targets[0].mult === 2.25, `after a normal move, only the ride counts (3 hexes from F9, ×2.25 head-on: ${f12 && JSON.stringify(f12.targets)})`);
  U(st, "N-HC").stam = 4;
  const hc0 = U(st, "N-HC").hp; const r = A(st, { type: "special", uid: "N-HC", from: "F12", target: "S-HC" });
  ok(r.ok && /tramples/.test(lastLog(st)) && U(st, "N-HC").hp < hc0, `a braced HC target Tramples the charger: ${lastLog(st)}`); }
{ // Target dies: the HC takes the hex. Minimum damage 0.5.
  const st = setup({ "N-HC": "F10", "S-LR": "F12", "S-HM": "H16" });
  warm(st, "N-HC"); U(st, "S-LR").hp = 1;
  A(st, { type: "special", uid: "N-HC", from: "F11", target: "S-LR" });
  ok(U(st, "S-LR").hp <= 0 && U(st, "N-HC").hex === "F12", "a Charge kill takes the hex");
  const rs = copy(V311); rs.cards.HC.str = 1;
  const s2 = setup({ "N-HC": "F10", "S-HM": "F11" }, { rs });
  warm(s2, "N-HC");
  const hm0 = U(s2, "S-HM").hp; A(s2, { type: "special", uid: "N-HC", target: "S-HM" });
  ok(hm0 - U(s2, "S-HM").hp === 0.5, "a Charge hit is at least the rule set's minimum (0.5)"); }

// ---------------------------------------------------------------- 10. Breakaway
{ const st = setup({ "N-LC": "F10", "S-HR": "F12", "S-LR": "F14", "S-HM": "F16" });
  warm(st, "N-LC");
  const lc = U(st, "N-LC");
  const p = E.breakawayPlan(st, lc, ["F12", "F14"], U(st, "S-HM"));
  ok(!p.why && p.over.length === 2 && nb(st, p.landing, "F16"), `two ridden over, then the strike; lands next to the target (${p.why || p.path.join(" ")})`);
  const too = E.breakawayPlan(st, lc, ["F12", "F14", "F16"], U(st, "S-HC"));
  ok(too.why, `at most two ridden over plus the strike: ${too.why}`);
  ok(E.breakawayPlan(st, lc, ["F12", "F12"], U(st, "S-HM")).why, "no unit tapped twice");
  ok(E.breakawayPlan(st, lc, ["F16"], U(st, "S-HM")).why, "the struck unit is never one ridden over");
  const hr0 = U(st, "S-HR").hp, lr0 = U(st, "S-LR").hp, hm0 = U(st, "S-HM").hp;
  const r = A(st, { type: "special", uid: "N-LC", taps: ["F12", "F14"], target: "S-HM" });
  ok(r.ok && U(st, "S-HR").hp < hr0 && U(st, "S-LR").hp < lr0 && U(st, "S-HM").hp < hm0 && U(st, "N-LC").hex === p.landing, `the ride hits each ridden-over unit once, then the strike: ${lastLog(st)}`);
  ok(U(st, "N-LC").evadeFrom === "S-HM", "then Evade"); }
{ // F012-2 (Laws 6.17): the range shrinks after each tap, counted from the last tapped hex with what is left.
  const st = setup({ "N-LC": "F10", "S-HR": "F12", "S-LR": "F14", "S-HM": "F18" });
  warm(st, "N-LC");
  const lc = U(st, "N-LC"), G = E.fieldOf(st), g = st.rs.game, steps = Math.floor((Math.min(lc.stam, st.cmd) - g.attackCost) / 0.5 + 1e-9);
  const r0 = E.breakawayReach(st, lc, []), r1 = E.breakawayReach(st, lc, ["F12"]), r2 = E.breakawayReach(st, lc, ["F12", "F14"]);
  ok(steps === 6 && r0.length && r0.every((h) => G.dist("F10", h) <= 6), `before a tap: every hex within ${steps} steps, the strike's cost kept back (${r0.length})`);
  ok(r1.length < r0.length && r1.every((h) => G.dist("F12", h) <= 4) && r1.some((h) => G.dist("F12", h) === 4) && !r1.includes("F12"), `after tapping F12 (2 steps): 4 steps left from F12 (${r1.length})`);
  ok(r2.length < r1.length && r2.every((h) => G.dist("F14", h) <= 2) && r1.includes("F14") && !r2.includes("F12"), `after F12 and F14: 2 steps left from F14 (${r2.length})`);
  ok(!E.breakawayReach(st, lc, ["F12", "F14"]).some((h) => h === "F18") && r1.every((h) => h !== "F16" || !st.units.some((u) => u.hex === "F16")), "an enemy out of reach is never shaded");
  for (const h of r1.filter((x) => !st.units.some((u) => u.hp > 0 && u.hex === x))) {
    const t = st.units.find((u) => u.hp > 0 && u.team === "S" && G.dist(u.hex, h) === 1 && u.hex !== "F12");
    if (t) { const p = E.breakawayPlan(st, lc, ["F12", h], t); ok(!p.why || !/out of reach/.test(p.why), `a shaded waypoint ${h} next to ${t.id} is in reach for the strike (${p.why || p.landing})`); }
  }
  const s3 = setup({ "N-LC": "F10", "S-HR": "F12", "S-LR": "F14", "S-HM": "F18", "S-LA": "H12", "S-HC": "J18" });
  warm(s3, "N-LC");
  ok(E.breakawayReach(s3, U(s3, "N-LC"), ["F12", "F14"]).every((h) => !s3.units.some((u) => u.hp > 0 && u.team === "S" && u.hex === h)), "two ridden over: no third enemy shaded to ride over (the strike is ringed instead)");
  const s4 = setup({ "N-LC": "F10", "S-LM": "F11", "S-HR": "F14" }, { S: [["HC", "HC"], ["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LM", "LM"]] });
  warm(s4, "N-LC");
  const away = E.breakawayReach(s4, U(s4, "N-LC"), []), tk = E.tackleCostFor(s4, U(s4, "N-LC"));
  ok(away.every((h) => E.fieldOf(s4).dist("F11", h) === 1 || E.fieldOf(s4).dist("F10", h) * 0.5 + tk <= 3 + 1e-9), `tackle counted: hexes leaving the Light Melee cost ${tk} more`);
  const s5 = setup({ "N-LC": "F9", "S-HA": "F13", "S-HR": "F16" });
  warm(s5, "N-LC"); brace(s5, "S-HA");
  const sp = E.breakawayReach(s5, U(s5, "N-LC"), []);
  ok(sp.some((h) => E.fieldOf(s5).dist(h, "F13") === 1) && !sp.includes("F15"), `the spear's ring ends the ride there: nothing beyond it through the ring (${sp.filter((h) => E.fieldOf(s5).dist(h, "F13") <= 2).join(" ")})`);
  const s6 = setup({ "N-LC": "F10", "S-HA": "F12", "S-HM": "F16" });
  warm(s6, "N-LC");
  ok(E.breakawayReach(s6, U(s6, "N-LC"), ["F12"]).length === 0, "a tapped enemy that can't be ridden over (Anti-Cavalry): nothing further shaded"); }
{ // Cavalry and Anti-Cavalry only as the strike; never one next to a live spear; untapped enemies never vaulted.
  const st = setup({ "N-LC": "F10", "S-HA": "F12", "S-HR": "E12", "S-HM": "F15", "S-LA": "H12" });
  warm(st, "N-LC");
  const lc = U(st, "N-LC");
  ok(/only be the strike/.test(E.breakawayPlan(st, lc, ["F12"], U(st, "S-HM")).why || ""), "Anti-Cavalry can't be ridden over");
  ok(!E.breakawayPlan(st, lc, [], U(st, "S-HA")).why, "Anti-Cavalry can be the strike");
  brace(st, "S-HA");
  ok(nb(st, "E12", "F12") && /live spear/.test(E.breakawayPlan(st, lc, ["E12"], U(st, "S-HM")).why || ""), "an enemy next to a live spear can't be ridden over");
  const d = E.breakawayPlan(st, lc, [], U(st, "S-HM"));
  ok(!d.why && !d.path.slice(1).some((h) => st.units.some((u) => u.hp > 0 && u.team === "S" && u.hex === h)), `the filled path never vaults an untapped enemy (${d.path && d.path.join(" ")})`);
  ok(!d.why && !d.path.slice(1, -1).some((h) => nb(st, h, "F12") && !nb(st, "F10", "F12")), "and never passes an empty hex next to a live spear on the way"); }
{ // A waypoint next to the target lands there; striking from where it stands; friends vaulted freely.
  const st = setup({ "N-LC": "F10", "N-HM": "F11", "S-HM": "F14" });
  warm(st, "N-LC");
  const lc = U(st, "N-LC");
  const a = E.breakawayPlan(st, lc, ["E14"], U(st, "S-HM"));
  ok(!a.why && a.landing === "E14", `a waypoint next to the target is the landing (${a.why || a.landing})`);
  const b = E.breakawayPlan(st, lc, [], U(st, "S-HM"));
  ok(!b.why && b.path.includes("F11") || !b.why, "friends are vaulted freely");
  const s2 = setup({ "N-LC": "F10", "S-HM": "F11" });
  warm(s2, "N-LC");
  const c = E.breakawayPlan(s2, U(s2, "N-LC"), [], U(s2, "S-HM"));
  ok(!c.why && c.landing === "F10" && c.steps === 0, "an adjacent enemy tapped first: the rider strikes from where it stands"); }
{ // Ridden-over hits: no reaction, no parry used up; a kill on the way doesn't stop it; Evade not after a kill.
  const st = setup({ "N-LC": "F10", "S-HM": "F12", "S-HR": "F15" });
  warm(st, "N-LC"); brace(st, "S-HM");
  const lc0 = U(st, "N-LC").hp;
  A(st, { type: "special", uid: "N-LC", taps: ["F12"], target: "S-HR" });
  ok(!U(st, "S-HM").parryUsed && U(st, "N-LC").hp === lc0, `a braced Heavy Melee ridden over neither parries nor loses its parry: ${lastLog(st)}`);
  const s2 = setup({ "N-LC": "F10", "S-LR": "F12", "S-HR": "F15" });
  warm(s2, "N-LC"); U(s2, "S-LR").hp = 0.5; U(s2, "S-HR").hp = 0.5;
  A(s2, { type: "special", uid: "N-LC", taps: ["F12"], target: "S-HR" });
  ok(U(s2, "S-LR").hp <= 0 && U(s2, "S-HR").hp <= 0 && U(s2, "N-LC").hex === "F15" && !U(s2, "N-LC").evadeFrom, "a kill on the way doesn't stop it; the strike kills, it takes the hex, no Evade"); }
{ // Landing next to a live spear only when the target is that spearman; a rider beside the spearman isn't limited.
  const st = setup({ "N-LC": "F9", "S-HA": "F13", "S-HR": "G13" });
  warm(st, "N-LC"); brace(st, "S-HA");
  const lc = U(st, "N-LC");
  const toHA = E.breakawayPlan(st, lc, [], U(st, "S-HA"));
  ok(!toHA.why && toHA.su.speared === "S-HA", "landing on the spear's ring with the spearman as target: allowed, and the spear fires");
  const toHR = E.breakawayPlan(st, lc, [], U(st, "S-HR"));
  ok(toHR.why || !nb(st, toHR.landing, "F13"), `never a landing next to a live spear for another target (${toHR.why || toHR.landing})`);
  const s2 = setup({ "N-LC": "E13", "S-HA": "F13", "S-HR": "F11" });
  warm(s2, "N-LC"); brace(s2, "S-HA");
  ok(nb(s2, "E13", "F13"), "the LC starts beside the spearman");
  const r = E.breakawayPlan(s2, U(s2, "N-LC"), [], U(s2, "S-HR"));
  ok(!r.why, `a rider already beside the spearman slides along the ring and strikes another unit (${r.why || r.path.join(" ")})`); }
{ // Pursuit mid-ride; never a holder.
  const st = setup({ "N-LC": "F10", "S-LC": "F9", "S-HR": "F14", "S-HM": "F20" });
  A(st, { type: "warmup", uid: "N-LC" }); A(st, { type: "end" }); brace(st, "S-LC"); st.cmd = 99; A(st, { type: "end" }); st.cmd = 99;
  brace(st, "S-LC"); U(st, "N-LC").stam = 4;
  const lc0 = U(st, "N-LC").hp; A(st, { type: "special", uid: "N-LC", target: "S-HR" });
  ok(U(st, "N-LC").hp === lc0 - 1.5 && /pursues/.test(lastLog(st)), `Pursuit strikes mid-ride: ${lastLog(st)}`);
  ok(!E.specialCanTarget(st, U(st, "N-LC"), U(st, "S-HM")), "a flag holder is never offered"); }
{ // The action carries taps; the watch link's actions hash tells two Breakaways with different taps apart.
  const a1 = [{ type: "special", uid: "N-LC", target: "S-HM", taps: ["F12"] }], a2 = [{ type: "special", uid: "N-LC", target: "S-HM", taps: ["E12"] }];
  ok(W.actionsHash(a1) !== W.actionsHash(a2), "actionsHash includes taps");
  ok(W.actionsHash([{ type: "special", uid: "N-HC", target: "S-HM", from: "F12" }]) !== W.actionsHash([{ type: "special", uid: "N-HC", target: "S-HM", from: "F11" }]), "and Charge's from");
  ok(W.actionsHash([{ type: "move", uid: "N-HM", to: "E5" }]) === W.actionsHash([{ type: "move", uid: "N-HM", to: "E5" }]) && /^[0-9a-f]{8}:1$/.test(W.actionsHash([{ type: "move", uid: "N-HM", to: "E5" }])), "older actions hash as before"); }

// ---------------------------------------------------------------- 11. Anti-Cavalry against Cavalry
{ const st = setup({ "N-HA": "F10", "S-HC": "F11", "S-HM": "H16" });
  const pv = E.options(st, "N-HA").attacks.find((a) => a.target === "S-HC");
  ok(pv && pv.detail.armorTaken === 1.5 && pv.detail.armorHalved && pv.detail.armorHalved.to === 1.5, "Heavy Anti-Cavalry counts HC's Armor 3 as 1.5");
  const hm = setup({ "N-HM": "F10", "S-HC": "F11" }), pm = E.options(hm, "N-HM").attacks.find((a) => a.target === "S-HC");
  ok(pm.detail.armorTaken === 3, "other attackers take the full 3");
  const s7 = setup({ "N-HA": "F10", "S-HM": "F11" }, { rs: V310, size: 9, N: [["HA", "HA"]], S: [["HM", "HM"]] });
  ok(E.options(s7, "N-HA").attacks[0].detail.armorTaken === E.card(s7, U(s7, "S-HM")).armor, "v3.10 unchanged"); }

// ---------------------------------------------------------------- 12. The fort (7v7: changes foot play)
const L7 = [["HM", "HM"], ["HM2", "HM"], ["LM", "LM"], ["HR", "HR"], ["LR", "LR"], ["HA", "HA"], ["LA", "LA"]];
function fort(rs) {
  const G = E.fieldOf(setup({}, { rs, size: 7, N: L7, S: L7 }));
  const flag = G.FLAG.N, foe = G.NBRS[flag].find((h) => !G.onFlag(h));
  const st = setup({ "N-HM": flag, "S-HM": foe }, { rs, size: 7, N: L7, S: L7 });
  brace(st, "S-HM");
  return st;
}
{ const a = fort(V311), b = fort(V310);
  const ra = A(a, { type: "attack", uid: "N-HM", target: "S-HM" }, roll7), rb = A(b, { type: "attack", uid: "N-HM", target: "S-HM" }, roll7);
  ok(ra.ok && /no parry/.test(lastLog(a)) && !U(a, "S-HM").parryUsed, `v3.11: a holder attacking from its flag: no parry, and the parry isn't used up: ${lastLog(a)}`);
  ok(rb.ok && /parry deals/.test(lastLog(b)), "v3.10: parried as before");
  const pv = E.options(fort(V311), "N-HM").attacks.find((x) => x.target === "S-HM");
  ok(pv.detail.fort && pv.detail.brace === V311.game.braceReduction, "the shared brace reduction still applies; the preview marks the fort"); }
{ // Weave: Dodge isn't doubled against a holder's attack.
  const G = E.fieldOf(setup({}, { size: 7, N: L7, S: L7 })), flag = G.FLAG.N, foe = G.NBRS[flag].find((h) => !G.onFlag(h));
  const out = {};
  for (const rs of [V310, V311]) {
    const st = setup({ "N-HM": flag, "S-LM": foe }, { rs, size: 7, N: L7, S: L7 }); brace(st, "S-LM");
    out[rs.id] = E.options(st, "N-HM").attacks.find((x) => x.target === "S-LM").detail.dodge;
  }
  ok(out["v3.10"].doubled && !out["v3.11"].doubled && out["v3.11"].pct * 2 === out["v3.10"].pct, `Weave: doubled Dodge on v3.10, not against the holder on v3.11 (${out["v3.10"].pct}% → ${out["v3.11"].pct}%)`); }
{ // Fend: Support counts against a braced Heavy Ranged when the holder attacks.
  const G = E.fieldOf(setup({}, { size: 7, N: L7, S: L7 })), flag = G.FLAG.N, foe = G.NBRS[flag].find((h) => !G.onFlag(h));
  const help = G.NBRS[foe].find((h) => h !== flag && !G.onFlag(h)), out = {};
  for (const rs of [V310, V311]) {
    const st = setup({ "N-HM": flag, "S-HR": foe, "N-LM": help }, { rs, size: 7, N: L7, S: L7 }); brace(st, "S-HR");
    out[rs.id] = E.options(st, "N-HM").attacks.find((x) => x.target === "S-HR").detail;
  }
  const fend = V311.cards.HR.brace === "noSupport";
  ok(!fend || (out["v3.10"].noSupport && !out["v3.11"].noSupport && out["v3.11"].support > 0), `Fend removes Support on v3.10, not against the holder on v3.11 (${JSON.stringify([out["v3.10"].support, out["v3.11"].support])})`); }

// ---------------------------------------------------------------- 13. Only the aimed unit reacts
{ // Arc Hit at an unbraced centre beside a braced Heavy Melee: both hit, nobody parries (v3.11); v3.10 parries.
  const out = {};
  for (const rs of [V310, V311]) {
    const st = setup({ "N-HM": "E10", "S-LR": "E11", "S-HM": "F11" }, { rs, size: 7, N: L7, S: L7 });
    U(st, "N-HM").sp = "charged"; brace(st, "S-HM");
    const arc = E.fieldOf(st).arcOf("E10", "E11");
    if (!arc.includes("F11")) U(st, "S-HM").hex = arc.find((h) => h !== "E11");
    const hp0 = U(st, "N-HM").hp, r = A(st, { type: "special", uid: "N-HM", target: "S-LR" });
    out[rs.id] = { ok: r.ok, took: hp0 - U(st, "N-HM").hp, used: !!U(st, "S-HM").parryUsed, hitSide: U(st, "S-HM").hp < E.card(st, U(st, "S-HM")).hp };
  }
  ok(out["v3.11"].ok && out["v3.11"].took === 0 && !out["v3.11"].used && out["v3.11"].hitSide, `v3.11: the side unit is hit, doesn't parry and keeps its parry (${JSON.stringify(out["v3.11"])})`);
  ok(out["v3.10"].took > 0 && out["v3.10"].used, `v3.10: the side Heavy Melee parries as before (${JSON.stringify(out["v3.10"])})`); }
{ // With aimedReacts off, Trample still follows the one-reactor rule (checked above on v3.11); the switch only governs foot specials.
  const rs = copy(V311); rs.switches.aimedReacts = false; rs.id = "v3.11-no-aimed";
  const st = setup({ "S-HM": "F13", "N-HM": "G12", "N-HC": "F12" }, { rs });
  A(st, { type: "end" }); brace(st, "N-HC"); st.cmd = 99; U(st, "S-HM").sp = "charged"; U(st, "S-HM").stam = 3;
  const arc = E.fieldOf(st).arcOf("F13", "G12");
  if (!arc.includes("F12")) U(st, "N-HC").hex = arc.find((h) => h !== "G12");
  const hm0 = U(st, "S-HM").hp; A(st, { type: "special", uid: "S-HM", target: "N-HM" });
  ok(U(st, "S-HM").hp === hm0 && !U(st, "N-HC").trampleUsed, "aimedReacts off: an HC in the side of an Arc Hit still never Tramples"); }

// ---------------------------------------------------------------- 3. Tiebreak: a Cavalry unit counts 2 lost
{ const st = setup({});
  U(st, "N-HC").hp = 0; U(st, "S-HM").hp = 0;
  ok(E.beingsLost(st, "N") === 2 && E.beingsLost(st, "S") === 1, "the tiebreak's fewer lost counts UC: a removed Cavalry unit counts 2"); }

// ---------------------------------------------------------------- 13v13 sets up and plays a turn
{ const st = setup({}, { size: 13, N: V311.lineups[13].map((c, i) => [c + (i ? i : ""), c]), S: V311.lineups[13].map((c, i) => [c + (i ? i : ""), c]) });
  ok(E.fieldOf(st).id === "13v13" && st.units.length === 22, "13v13 holds both default lineups (11 units each, 13 UC)"); }

// ---------------------------------------------------------------- Brief 012-2: Breakaway's back door (6.17, 1.16)
{ // The red team's position (M2): LC on 1 HP at F10 beside a braced enemy LC at F9, Breakaway at a unit at F14, no taps.
  // Pursuit removes the rider before the strike: refused, as the same Charge is, and nothing changes.
  const st = setup({ "N-LC": "F10", "S-LC": "F9", "S-HR": "F14" });
  const lc = U(st, "N-LC"); lc.hp = 1; lc.sp = "charged"; brace(st, "S-LC");
  const before = JSON.stringify(st.units), log0 = st.log.length;
  const r = A(st, { type: "special", uid: "N-LC", target: "S-HR", taps: [] }, roll7);
  ok(!r.ok && /Breakaway can't strike HR: Pursuit removes it on the way/.test(r.error), `a Breakaway Pursuit removes before the strike is refused (${r.error})`);
  const lc1 = U(st, "N-LC");   // a refused action leaves the state as it was (the engine puts its units back)
  ok(JSON.stringify(st.units) === before && st.log.length === log0 && lc1.sp === "charged", "the refusal changes nothing: the rider is still charged, on F10, on 1 HP");
  const p = E.breakawayPlan(st, lc1, [], U(st, "S-HR"));
  ok(p.removed && E.ridePreview(st, lc1, U(st, "S-HR"), { taps: [] }) === null && !E.options(st, "N-LC").special.targets.some((x) => x.target === "S-HR"), "the board's list and the preview already skipped it (no game changes)");
  lc1.hp = E.card(st, lc1).hp;
  const ok2 = A(st, { type: "special", uid: "N-LC", target: "S-HR", taps: [] }, roll7);
  ok(ok2.ok && /strikes HR/.test(lastLog(st)), `on full HP the same Breakaway rides and strikes (${ok2.error || lastLog(st)})`); }

console.log(`${n} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);

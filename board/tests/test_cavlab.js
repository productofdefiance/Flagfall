// @test job=rules quick=1 release=1 night=no
// Brief 055 (Cavalry lab) checks. The four candidate settings, each at its default on a fixed position (plays as today)
// and at its candidate value on a position built for it; the candidate rule sets (v3.15 plus the steps each letter
// names, kept out of PRESETS); every unit cap (UC) reader at 1.5 under the candidates and 2 on v3.15; Charge's ride under
// D: the brief's five worked numbers, Command spent as Stamina, and a Mark, a set spear and tackle stopping or costing a
// ride as on v3.15; the bot's reach readings under D (bot check a). Positions are hand-placed at 9v9.
// node tests/test_cavlab.js
"use strict";
const E = require("../engine.js"), W = require("../watch.js"), SQ = require("../squad.js"), Bot = require("../bot.js"), UI = require("../ui.js");
const AB = require("../abilities.js");
const { PRESETS, CANDIDATES } = require("../data.js");
const V315 = PRESETS.find((p) => p.id === "v3.15"), V316 = PRESETS.find((p) => p.id === "v3.16");
const C = (id) => CANDIDATES.find((p) => p.id === id);
const CA = C("v3.15-055A"), CB = C("v3.15-055B"), CC = C("v3.15-055C"), CCp = C("v3.15-055Cplus"), CD = C("v3.15-055D");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } }, okBase = ok;
const copy = (x) => JSON.parse(JSON.stringify(x));
const U = (st, id) => E.unitByUid(st, id);
const noRoll = () => { throw new Error("this action must never roll"); };
const A = (st, a) => E.act(st, a, noRoll);

/** A 9v9 match on `rs`, every unit hand-placed (the rest parked on the field's edge), North to move, full Stamina, 99
    Command. Lineups: [[id, card], ...] per side; `place`: { uid: hex }. (test_v311.js's setup.) */
function setup(rs, place, opt) {
  opt = opt || {};
  const L = (a) => a.map(([id, card]) => ({ id, card }));
  const N = opt.N || [["HC", "HC"], ["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]];
  const S = opt.S || N;
  const st = E.newMatch(copy(rs), { first: "N", size: 9, lineups: { N: L(N), S: L(S) } });
  const G = E.fieldOf(st);
  for (const t of ["N", "S"]) {
    const z = E.deployZone(st, t).filter((h) => !G.onFlag(h)), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === t)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team: t, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  const edge = { N: G.CELLS.filter((h) => /^A/.test(h)), S: G.CELLS.filter((h) => new RegExp("^" + G.COLS[G.COLS.length - 1]).test(h)) };
  for (const u of st.units) if (!place[u.uid]) u.hex = edge[u.team].shift();
  for (const uid in place) U(st, uid).hex = place[uid];
  const seen = new Set(); for (const u of st.units) { if (seen.has(u.hex)) throw new Error("two units on " + u.hex); seen.add(u.hex); }
  for (const u of st.units) { u.done = false; u.moved = 0; u.stam = E.baseStamina(st, u); u.braced = false; }
  st.cmd = 99;
  return st;
}
const warm = (st, uid) => { const r = A(st, { type: "warmup", uid }); if (!r.ok) throw new Error(r.error); A(st, { type: "end" }); A(st, { type: "end" }); for (const u of st.units) if (u.team === "N") u.stam = E.baseStamina(st, u); st.cmd = 99; };
const brace = (st, uid) => { const u = U(st, uid); u.braced = true; u.spikeUsed = false; u.parryUsed = false; u.trampleUsed = false; u.pursuitUsed = false; };
const lastLog = (st) => st.log[st.log.length - 1].text;

// ---------------------------------------------------------------- 1. The candidate rule sets
ok(CANDIDATES.length === 5 && [CA, CB, CC, CCp, CD].every(Boolean), "five candidates: A, B, C, C+ and D");
ok(CANDIDATES.every((c) => !PRESETS.includes(c) && !PRESETS.some((p) => p.id === c.id)), "no candidate is a preset (the newest preset, the new-game default, is untouched)");
ok(CANDIDATES.every((c) => c.candidate && c.candidate.base === "v3.15" && /candidate/.test(c.name)), "each is marked a candidate on v3.15, and says so in its name (New game's list)");
ok(CANDIDATES.every((c) => W.rulesById(c.id) === c), "a watch link and a lab order find each candidate by its id");
{ // Each is v3.15 plus exactly its steps: switches and cards (but HC HP) the same, and only the named numbers moved.
  const strip = (r) => { const x = copy(r); delete x.id; delete x.name; delete x.note; delete x.candidate; delete x.lineups; delete x.game.riderUC; delete x.game.chargeRideCost; delete x.game.chargeCountHexes; x.game.chargeMaxHexes = 3; x.specials.javelin.mult = 2; x.cards.HC.hp = 25; return JSON.stringify(x); };
  ok(CANDIDATES.every((c) => strip(c) === strip(V315)), "every candidate is v3.15 apart from its steps");
  ok(CA.game.riderUC === 1.5 && CA.specials.javelin.mult === 2 && CA.cards.HC.hp === 25 && CA.game.chargeRideCost === undefined, "A: riders at 1.5 UC only");
  ok(CB.game.riderUC === 1.5 && CB.specials.javelin.mult === 1.5 && CB.cards.HC.hp === 25, "B: A + Javelin ×1.5");
  ok(CC.specials.javelin.mult === 1.5 && CC.cards.HC.hp === 28 && CCp.cards.HC.hp === 30 && CCp.specials.javelin.mult === 1.5, "C: B + Heavy Cavalry 28 HP; C+: 30 HP");
  ok(CD.cards.HC.hp === 28 && CD.game.chargeRideCost === 0.5 && CD.game.chargeMaxHexes === 4 && CD.game.chargeCountHexes === 3, "D: C + Charge's ride (0.5 a hex, 4 hexes, the bonus counts 3)");
  ok(V315.game.riderUC === undefined && V315.game.chargeRideCost === undefined && V315.game.chargeCountHexes === undefined && V315.game.chargeMaxHexes === 3 && V315.specials.javelin.mult === 2 && V315.cards.HC.hp === 25, "v3.15 itself keeps every value (version 0)");
  ok(PRESETS.slice(0, PRESETS.indexOf(V316)).every((p) => p.game.riderUC === undefined && p.game.chargeRideCost === undefined && p.game.chargeCountHexes === undefined), "no preset older than v3.16 sets a new setting, so every older preset plays as before");
}
{ // Default lineups at 1.5 UC: each gains one foot unit (2).
  ok(JSON.stringify(CA.lineups[9]) === JSON.stringify(["HC", "LC", "HM", "HA", "HR", "LR", "LA", "LM"]), "9v9 default: v3.15's plus one Light Melee");
  ok(JSON.stringify(CA.lineups[13]) === JSON.stringify(V315.lineups[13].concat(["HR"])), "13v13 default: v3.15's plus one Heavy Ranged");
  for (const c of CANDIDATES) for (const size of [9, 13]) {
    const L = c.lineups[size].map((code, i) => ({ id: code + i, card: code }));
    ok(E.capOfLineup(c, L) === size, `${c.id} ${size}v${size} default lineup fills ${size} UC exactly (${E.capOfLineup(c, L)})`);
  }
  for (const size of [9, 13]) ok(E.capOfLineup(V315, V315.lineups[size].map((code, i) => ({ id: code + i, card: code }))) === size, `v3.15's ${size}v${size} default still fills ${size} UC`);
}

// ---------------------------------------------------------------- 2. Rider UC (game.riderUC): every reader
{
  ok(E.ucOf(V315, V315.cards.HC) === 2 && E.ucOf(V315, V315.cards.LC) === 2 && E.ucOf(V315, V315.cards.HM) === 1, "engine ucOf on v3.15: riders 2, foot 1");
  ok(E.ucOf(CA, CA.cards.HC) === 1.5 && E.ucOf(CA, CA.cards.LC) === 1.5 && E.ucOf(CA, CA.cards.HM) === 1, "engine ucOf under A: riders 1.5, foot 1");
  ok(CANDIDATES.every((c) => Object.keys(c.cards).every((k) => SQ.ucOf(c.cards[k], c) === E.ucOf(c, c.cards[k]))) && Object.keys(V315.cards).every((k) => SQ.ucOf(V315.cards[k], V315) === E.ucOf(V315, V315.cards[k])), "squad.js ucOf and the engine's agree on every card");
  ok(SQ.ucOf(V315.cards.HC) === 2 && E.ucOf(undefined, V315.cards.HC) === 2, "without a rule set, a card counts its own UC");
  // The squad check (2.2): a 9v9 squad at 8.5 UC accepted (short), 9.5 refused; the same picks on v3.15 count whole.
  const p85 = { keeper: null, counts: { HC: 3, LC: 2, HA: 1 } }, p95 = { keeper: null, counts: { HC: 3, LC: 2, HA: 1, HM: 1 } };
  const k85 = SQ.check(CA, 9, p85, "open"), k95 = SQ.check(CA, 9, p95, "open");
  ok(k85.status === "short" && k85.used === 8.5 && k85.short === 0.5, `A: a 9v9 squad at 8.5 UC is accepted, half a UC short (${k85.status} ${k85.used})`);
  ok(k95.status === "blocked" && k95.used === 9.5 && /0\.5 UC over the unit cap\. Remove a unit/.test(k95.reason), `A: 9.5 UC is refused (${k95.reason})`);
  const v85 = SQ.check(V315, 9, p85, "open");
  ok(v85.status === "blocked" && v85.used === 11, `v3.15: the same picks count 11 UC and are refused (${v85.used})`);
  ok(SQ.check(CA, 9, p85, "cavalry").status === "short", "A: Cavalry only at 8.5 UC is legal");
  // The Lineup row (+ button): with 8 UC used, a rider fits under A (9.5? no: 8 + 1.5 = 9.5) — a foot unit fits, a rider doesn't.
  const p8 = { keeper: null, counts: { HM: 8 } };
  ok(SQ.row(CA, "HM", "open", 9, p8).canAdd && !SQ.row(CA, "HC", "open", 9, p8).canAdd, "A: with 8 UC used, one more foot unit fits and a rider doesn't");
  const p75 = { keeper: null, counts: { HM: 6, HC: 1 } };
  ok(SQ.row(CA, "LC", "open", 9, p75).canAdd && !SQ.row(V315, "LC", "open", 9, { keeper: null, counts: { HM: 6, HC: 1 } }).canAdd, "A: at 7.5 UC a second rider fits (9); on v3.15 the same pick is 8 and a rider doesn't fit");
  // Cavalry only (Random's and the bot's): as many riders as the cap allows beside a Heavy Anti-Cavalry keeper, Heavy first.
  ok(JSON.stringify(SQ.cavalryCounts(CA, 9)) === JSON.stringify({ keeper: null, counts: { HA: 1, HC: 3, LC: 2 } }), `A 9v9 Cavalry only: HA + 3 HC + 2 LC (8.5 UC): ${JSON.stringify(SQ.cavalryCounts(CA, 9).counts)}`);
  ok(JSON.stringify(SQ.cavalryCounts(CA, 13).counts) === JSON.stringify({ HA: 1, HC: 4, LC: 4 }), `A 13v13 Cavalry only: HA + 4 HC + 4 LC (13 UC)`);
  ok(JSON.stringify(SQ.cavalryCounts(V315, 9).counts) === JSON.stringify({ HA: 1, HC: 2, LC: 2 }), "v3.15 9v9 Cavalry only: HA + 2 HC + 2 LC (9 UC), as before");
  // legalise (the bot's pick): fills the cap in UC, halves included.
  const lg = SQ.legalise(CA, 9, { keeper: null, counts: { HC: 2, LC: 2 } }, "open");
  ok(SQ.used(CA, lg) === 9 && SQ.footCount(CA, lg) >= 1, `A: the bot's pick is legalised to 9 UC with a foot unit (${JSON.stringify(lg.counts)})`);
  // watch.js: the default lineups, Random, the balanced fill, the mixes, all counted in UC.
  ok(JSON.stringify(W.mixCounts(CA, 9, "default", "s", "N")) === JSON.stringify({ keeper: null, counts: { HC: 1, LC: 1, HM: 1, HA: 1, HR: 1, LR: 1, LA: 1, LM: 1 } }), "A 9v9 default mix: the 1.5 UC lineup");
  for (let i = 0; i < 40; i++) {
    const r = W.mixCounts(CA, 9, "random", "seed" + i, "N"), u = SQ.used(CA, r);
    if (!(u <= 9 && u > 8 - 1e-9 && SQ.footCount(CA, r) >= 1)) { ok(false, `A: Random 9v9 fills 8 to 9 UC with a foot unit (seed${i}: ${u} ${JSON.stringify(r.counts)})`); break; }
    if (i === 39) ok(true, "A: Random 9v9 fills 8 to 9 UC with a foot unit, 40 seeds");
  }
  ok(SQ.used(CA, W.squadCounts(CA, 13, "cavalry", "s", "N")) === 13, "A: the bot's Cavalry only at 13v13 is 13 UC");
  // The engine: a match's size from its lineup, the unit cap lost, capOfLineup.
  const st = setup(CA, {}), st0 = setup(V315, {});
  ok(E.matchSize({ rs: st.rs, units: st.units }) === 8 && E.matchSize({ rs: st0.rs, units: st0.units }) === 9, "a match sized from its lineup (2 riders + 5 foot) counts 8 UC under A, 9 on v3.15");
  U(st, "N-HC").hp = 0; U(st, "N-HM").hp = 0; U(st0, "N-HC").hp = 0; U(st0, "N-HM").hp = 0;
  ok(E.beingsLost(st, "N") === 2.5 && E.beingsLost(st0, "N") === 3, `unit cap lost: a rider and a foot unit are 2.5 under A, 3 on v3.15 (${E.beingsLost(st, "N")}, ${E.beingsLost(st0, "N")})`);
  // The bot: its value of a kill (material) and its Pick lineup.
  const m = Bot.material7(setup(CA, {}), "N"), m0 = Bot.material7(setup(V315, {}), "N");
  ok(Math.abs(m - m0 + 1) < 1e-9, `the bot's material counts a full-health rider at 1.5 under A (7 units: ${m} against ${m0} on v3.15)`);
  ok(JSON.stringify(Bot.squadCounts(CA, 9, { squad: { 9: { HC: 2, LC: 2, HM: 3 } } })) === JSON.stringify({ HC: 2, LC: 2, HM: 3 }) && Bot.squadCounts(V315, 9, { squad: { 9: { HC: 2, LC: 2, HM: 3 } } }) === null, "the bot's Pick lineup (squadCounts) adds riders at 1.5 under A (2+2 riders + 3 foot = 9), 2 on v3.15 (11: refused)");
  // The unit card's type line and the scoreboard's text.
  ok(UI.cardTypeLine(CA.cards.HC, CA) === "Cavalry · Heavy · 1.5 UC" || /· 1\.5 UC$/.test(UI.cardTypeLine(CA.cards.HC, CA)), `unit card under A: ${UI.cardTypeLine(CA.cards.HC, CA)}`);
  ok(/· 2 UC$/.test(UI.cardTypeLine(V315.cards.HC, V315)) && /· 2 UC$/.test(UI.cardTypeLine(V315.cards.HC)), `unit card on v3.15: ${UI.cardTypeLine(V315.cards.HC, V315)}`);
}

// ---------------------------------------------------------------- 3. Javelin (specials.javelin.mult)
{ // A Light Anti-Cavalry's Javelin on a Heavy Cavalry from 3 hexes: (8 − Armor 3 × 0.5 − Reach 1) × mult. B: 8.25; v3.15: 11.
  const run = (rs) => {
    const st = setup(rs, { "N-LA": "F10", "S-HC": "F13" });
    warm(st, "N-LA");
    const hp0 = U(st, "S-HC").hp, r = A(st, { type: "special", uid: "N-LA", target: "S-HC" });
    return { ok: r.ok, dmg: hp0 - U(st, "S-HC").hp, log: lastLog(st), err: r.error };
  };
  const b = run(CB), v = run(V315), a = run(CA);
  // The brief's 8.25 is the hit before rounding: half points (Game Laws 3.2) round it to 8.5 dealt.
  ok(b.ok && /= 5\.5; no dice; ×1\.5 → 8\.5 damage/.test(b.log) && E.half(5.5 * 1.5) === 8.5 && b.dmg === 8.5, `B: Javelin on a Heavy Cavalry from 3 hexes is 5.5 × 1.5 = 8.25, dealt as 8.5 (half points) (${b.dmg}; ${b.log || b.err})`);
  ok(v.ok && v.dmg === 11 && a.ok && a.dmg === 11, `v3.15 and A: the same Javelin does 11 (${v.dmg}, ${a.dmg})`);
  const s2 = setup(CB, { "N-LA": "F10", "S-HC": "F11" }); warm(s2, "N-LA");
  ok(!A(s2, { type: "special", uid: "N-LA", target: "S-HC" }).ok, "B: Javelin's range stays 2 to 3 (refused next to its target)");
}

// ---------------------------------------------------------------- 4. Heavy Cavalry HP (cards.HC.hp)
{ // Two Bullseyes (13.5 each, 27) remove a full-health Heavy Cavalry on 25 HP; on 28 (C) and 30 (C+) it stays.
  const N = [["HR", "HR"], ["HR2", "HR"], ["HM", "HM"]], S = [["HC", "HC"], ["HM", "HM"]];
  const run = (rs) => {
    const st = setup(rs, { "N-HR": "F9", "N-HR2": "G9", "S-HC": "F13" }, { N, S });
    warm(st, "N-HR"); U(st, "N-HR2").sp = "charged";
    const hp0 = U(st, "S-HC").hp;
    const r1 = A(st, { type: "special", uid: "N-HR", target: "S-HC" }), r2 = A(st, { type: "special", uid: "N-HR2", target: "S-HC" });
    return { ok: r1.ok && r2.ok, hp0, hp: U(st, "S-HC").hp, err: r1.error || r2.error };
  };
  const v = run(V315), c = run(CC), cp = run(CCp);
  ok(v.ok && v.hp0 === 25 && v.hp <= 0, `v3.15: two Bullseyes remove a full-health Heavy Cavalry (25 HP: ${v.hp} left; ${v.err || ""})`);
  ok(c.ok && c.hp0 === 28 && c.hp === 1, `C: a Heavy Cavalry on 28 HP is alive after two Bullseyes (${c.hp} left; ${c.err || ""})`);
  ok(cp.ok && cp.hp0 === 30 && cp.hp === 3, `C+: on 30 HP, 3 left (${cp.hp})`);
}

// Sections 5 and 6 run on candidate D and on v3.16 (D with the Javelin left at x2, the Editor's lock, 25 Dec).
for (const RD of [CD, V316]) {
  const ok = (c, m) => okBase(c, `[${RD.id}] ${m}`);
// ---------------------------------------------------------------- 5. Charge's ride (D)
// On the 9v9 field F7 → F8 → ... → F13 is a straight line (test_v311.js's geometry). The target is a Heavy Ranged.
const rideAt = (st, h) => E.chargeRides(st, U(st, "N-HC")).find((r) => r.from === h);
const headOn = (r, t) => r && r.targets.find((x) => x.target === t && x.headOn);
{ // 1. Full Stamina (4): ride 4 straight and strike a unit 5 hexes away, ×2.25 (the bonus counts 3 of the 4 hexes).
  const st = setup(RD, { "N-HC": "F8", "S-HR": "F13" }); warm(st, "N-HC");
  const r = rideAt(st, "F12"), t = headOn(r, "S-HR");
  ok(r && r.hexes === 4 && t && t.mult === 2.25, `D, full Stamina: rides 4 to F12 and strikes F13 (5 away) head-on at ×2.25 (${t && t.mult})`);
  const hr0 = U(st, "S-HR").hp, f = A(st, { type: "special", uid: "N-HC", from: "F12", target: "S-HR" });
  const hit = E.half(Math.max(0, 10 - E.card(st, U(st, "S-HR")).armor) * 2.25);
  ok(f.ok && hr0 - Math.max(U(st, "S-HR").hp, 0) === Math.min(hr0, hit), `D: the strike deals ×2.25: ${lastLog(st)}`);
  ok(U(st, "N-HC").stam === 1 && st.cmd === 96, `D: the ride costs 2 Stamina and 2 Command, the strike 1 (Stamina ${U(st, "N-HC").stam}, Command ${st.cmd} of 99)`);
  const s0 = setup(CC, { "N-HC": "F8", "S-HR": "F13" }); warm(s0, "N-HC");
  ok(!rideAt(s0, "F12") && !E.chargeRides(s0, U(s0, "N-HC")).some((x) => x.targets.some((y) => y.target === "S-HR")), "C (today's ride): no ride reaches F12, nothing strikes F13");
  ok(Math.max(...E.chargeRides(s0, U(s0, "N-HC")).map((x) => x.hexes)) === 3, "C: at most 3 hexes, as today");
}
{ // 2. One step, then a 3-hex ride: strike 5 away at full multiplier.
  const st = setup(RD, { "N-HC": "F7", "S-HR": "F12" }); warm(st, "N-HC");
  ok(A(st, { type: "move", uid: "N-HC", to: "F8" }).ok, "D: a step first");
  const r = rideAt(st, "F11"), t = headOn(r, "S-HR");
  ok(r && r.hexes === 3 && t && t.mult === 2.25, `D: one step, then a 3-hex ride strikes F12 (5 from the start) at ×2.25 (${t && t.mult})`);
  ok(A(st, { type: "special", uid: "N-HC", from: "F11", target: "S-HR" }).ok && U(st, "N-HC").stam === 0.5, `D: 1 + 1.5 + 1 Stamina (${U(st, "N-HC").stam} left)`);
  const s0 = setup(CC, { "N-HC": "F7", "S-HR": "F12" }); warm(s0, "N-HC"); A(s0, { type: "move", uid: "N-HC", to: "F8" });
  ok(!rideAt(s0, "F11"), "C: after the same step a 3-hex ride is too dear (1 + 3 + 1 > 4)");
}
{ // 3. Braced last turn (3 Stamina): ride 4 straight, strike 5 away.
  const st = setup(RD, { "N-HC": "F8", "S-HR": "F13" }); warm(st, "N-HC"); U(st, "N-HC").stam = 3;
  const t = headOn(rideAt(st, "F12"), "S-HR");
  ok(t && t.mult === 2.25 && A(st, { type: "special", uid: "N-HC", from: "F12", target: "S-HR" }).ok && U(st, "N-HC").stam === 0, "D, 3 Stamina: rides 4 and strikes 5 away (2 + 1 Stamina)");
}
{ // 4. Braced last turn: one step, then ride 2, strike 4 away; a 3-hex ride is too dear.
  const st = setup(RD, { "N-HC": "F7", "S-HR": "F11" }); warm(st, "N-HC"); U(st, "N-HC").stam = 3;
  A(st, { type: "move", uid: "N-HC", to: "F8" });
  const t = headOn(rideAt(st, "F10"), "S-HR");
  ok(t && t.mult === 2, `D, 3 Stamina: one step, then ride 2 and strike F11 (4 from the start) at ×2 (${t && t.mult})`);
  ok(A(st, { type: "special", uid: "N-HC", from: "F10", target: "S-HR" }).ok && U(st, "N-HC").stam === 0, "D: 1 + 1 + 1 Stamina");
}
{ // 5. One step then ride 4: refused (5 hexes of movement), with 3 Stamina and with full Stamina.
  for (const stam of [3, 4]) {
    const st = setup(RD, { "N-HC": "F7", "S-HR": "F13" }); warm(st, "N-HC"); U(st, "N-HC").stam = stam;
    A(st, { type: "move", uid: "N-HC", to: "F8" });
    const r = A(E.clone(st), { type: "special", uid: "N-HC", from: "F12", target: "S-HR" });
    const most = Math.max(...E.chargeRides(st, U(st, "N-HC")).map((x) => x.hexes));
    ok(!rideAt(st, "F12") && !r.ok && most === (stam === 4 ? 3 : 2), `D, ${stam} Stamina: one step then a 4-hex ride is refused; ${most} hexes at most (${r.error})`);
  }
}
{ // The turn's movement cap covers the steps before the ride: two steps leave 2 hexes to ride.
  const st = setup(RD, { "N-HC": "F6", "S-HR": "F13" }); warm(st, "N-HC");
  A(st, { type: "move", uid: "N-HC", to: "F8" });
  ok(Math.max(...E.chargeRides(st, U(st, "N-HC")).map((x) => x.hexes)) === 2, "D: after 2 steps, a ride of 2 at most (cap 4)");
}
{ // A Mark stops the ride at the first zone hex; a set spear stops it with the spearman the only strike (as on v3.15).
  for (const rs of [RD, V315]) {
    const st = setup(rs, { "N-HC": "F9", "S-HM": "G11", "S-HR": "E11" }); warm(st, "N-HC");
    const rides = E.chargeRides(st, U(st, "N-HC")), f11 = rides.find((r) => r.from === "F11");
    ok(f11 && f11.stop === "mark" && !rides.some((r) => r.from === "F12"), `${rs.id}: a Mark stops the ride at F11`);
    const s2 = setup(rs, { "N-HC": "F9", "S-HA": "G11", "S-HR": "E11" }); brace(s2, "S-HA"); warm(s2, "N-HC"); brace(s2, "S-HA");
    const g11 = E.chargeRides(s2, U(s2, "N-HC")).find((r) => r.from === "F11");
    ok(g11 && g11.stop === "spear" && g11.targets.length === 1 && g11.targets[0].target === "S-HA", `${rs.id}: a set spear stops the ride; the spearman is the only strike`);
  }
}
{ // Tackle: leaving contact with an enemy Melee unit costs the tackle as today and a hex of the cap.
  const st = setup(RD, { "N-HC": "F10", "S-HM": "E10", "S-HR": "F15" }); warm(st, "N-HC");
  const rides = E.chargeRides(st, U(st, "N-HC")).filter((r) => r.hexes > 0 && r.tackle);
  ok(rides.length && rides.every((r) => r.hexes <= 3) && rides.some((r) => r.hexes === 3), `D: tackle takes a hex of the cap: at most 3 hexes ridden (${rides.map((r) => r.from + ":" + r.hexes).join(" ")})`);
  const r3 = rides.find((r) => r.hexes === 3);
  ok(r3 && r3.cost === 1.5 + E.tackleCostFor(st, U(st, "N-HC")), `D: and its Stamina as today (${r3 && r3.cost})`);
}
{ // Vault: a ride over a friend as on v3.15; a hex ridden over is never an end and counts toward the ride.
  const st = setup(RD, { "N-HC": "F8", "N-HM": "F10", "S-HR": "F13" }); warm(st, "N-HC");
  const rides = E.chargeRides(st, U(st, "N-HC"));
  ok(!rides.some((r) => r.from === "F10") && headOn(rides.find((r) => r.from === "F12"), "S-HR"), "D: rides over a friend at F10 (never an end) and still strikes from F12");
}
{ // Ability text: the ride's cost and the hexes counted, from the rule set; v3.15's line unchanged.
  ok(AB.special(V315, "charge").text === "Rides up to 3 hexes in a straight line, then strikes an enemy next to it: +0.25 for each hex ridden, +0.5 more head-on.", "v3.15's Charge line unchanged");
  ok(/up to 4 hexes .*half a move's Stamina and Command.*\(up to 3 hexes\)/.test(AB.special(RD, "charge").text), `D's Charge line: ${AB.special(RD, "charge").text}`);
  ok(/1\.5 times a normal hit/.test(AB.special(CB, "javelin").text) && /twice a normal hit/.test(AB.special(V315, "javelin").text), "the Javelin line reads its multiplier from the rule set");
}

// ---------------------------------------------------------------- 6. The bot under D (bot check a)
{
  const st = setup(RD, { "N-HC": "F8", "S-HR": "F13" }), s0 = setup(CC, { "N-HC": "F8", "S-HR": "F13" });
  const hc = U(st, "N-HC"), hc0 = U(s0, "N-HC");
  ok(Bot.chargeSteps(st, hc, 4, 4) === 4 && Bot.chargeSteps(st, hc, 3, 4) === 4 && Bot.chargeSteps(st, hc, 2, 4) === 2 && Bot.chargeSteps(st, hc, 4, 3) === 3, "D: a Charge covers 4 hexes from 4 or 3 Stamina, 2 from 2, 3 with 3 hexes of cap");
  ok(Bot.chargeSteps(s0, hc0, 4, 4) === null && Bot.chargeSteps(st, U(st, "N-LC"), 4, 6) === null, "elsewhere null (every other rule set and unit counts as before)");
  ok(Bot.chargeMoveCost(st, hc, 4) === 2 && Bot.chargeMoveCost(st, hc, 5) === 3 && Bot.chargeMoveCost(s0, hc0, 4) === null, "D: a Charge's movement costs 0.5 a hex ridden, 1 a hex walked");
  // A warmed Charge threatens 5 hexes away under D (4 ridden + the strike), 4 under C.
  hc.sp = "warm"; hc0.sp = "warm";
  ok(Bot.canThreaten(st, hc, "F13", Bot.reachNext(st, hc)) && !Bot.canThreaten(s0, hc0, "F13", Bot.reachNext(s0, hc0)), "D: the bot reads a warmed enemy Charge as a threat 5 hexes away (C: not)");
  ok(Bot.canThreaten(s0, hc0, "F12", Bot.reachNext(s0, hc0)), "C: 4 hexes away, as today");
}

}

// ---------------------------------------------------------------- 7. v3.16 (the Editor's lock, 25 Dec 2026)
{
  // v3.16 is v3.15 plus candidate D's settings with the Javelin left at x2, and the 1.5-UC lineups; nothing else.
  const diffs = [];
  const walk = (x, y, path) => {
    if (JSON.stringify(x) === JSON.stringify(y)) return;
    if (!x || !y || typeof x !== "object" || typeof y !== "object" || Array.isArray(x)) { diffs.push(path); return; }
    for (const k of new Set(Object.keys(x).concat(Object.keys(y)))) walk(x[k], y[k], path ? path + "." + k : k);
  };
  walk(V316, V315, "");
  const want = ["id", "name", "note", "game.chargeMaxHexes", "game.riderUC", "game.chargeRideCost", "game.chargeCountHexes", "cards.HC.hp", "lineups.9", "lineups.13"];
  ok(JSON.stringify(diffs.slice().sort()) === JSON.stringify(want.slice().sort()), `v3.16 differs from v3.15 only by the locked settings and the lineups (${diffs.join(", ")})`);
  ok(V316.game.riderUC === 1.5 && V316.cards.HC.hp === 28 && V316.game.chargeRideCost === 0.5 && V316.game.chargeMaxHexes === 4 && V316.game.chargeCountHexes === 3 && V316.specials.javelin.mult === 2, "v3.16: riders 1.5 UC, Heavy Cavalry 28 HP, Charge 0.5 a hex up to 4 (counting 3), Javelin x2");
  ok(JSON.stringify(V316.lineups[9]) === JSON.stringify(V315.lineups[9].concat(["LM"])) && JSON.stringify(V316.lineups[13]) === JSON.stringify(V315.lineups[13].concat(["HR"])), "v3.16's default lineups: 9v9 + Light Melee, 13v13 + Heavy Ranged");
  for (const size of [9, 13]) ok(E.capOfLineup(V316, V316.lineups[size].map((code, i) => ({ id: code + i, card: code }))) === size, `v3.16's ${size}v${size} default fills ${size} UC exactly`);
  ok(!V316.candidate && !/candidate/i.test(V316.name + " " + V316.note), "v3.16 is not a candidate (no flag, no word)");
  ok(CANDIDATES.every((c) => c.candidate && c.candidate.brief === "055"), "every candidate carries its candidate flag (the Rules lists leave them out by it)");
  // A Javelin on v3.16 does what it does on v3.15 (11 on a Heavy Cavalry from 3 hexes), unlike candidate D (8.5).
  const jav = (rs) => { const st = setup(rs, { "N-LA": "F10", "S-HC": "F13" }); warm(st, "N-LA"); const hp0 = U(st, "S-HC").hp; const r = A(st, { type: "special", uid: "N-LA", target: "S-HC" }); return r.ok ? hp0 - U(st, "S-HC").hp : null; };
  ok(jav(V316) === 11 && jav(V315) === 11 && jav(CD) === 8.5, `a Javelin on v3.16 deals what it deals on v3.15 (${jav(V316)}, ${jav(V315)}; candidate D ${jav(CD)})`);
  ok(AB.special(V316, "javelin").text === AB.special(V315, "javelin").text, "v3.16's Javelin line is v3.15's");
  ok(/up to 4 hexes .*half a move's Stamina and Command.*\(up to 3 hexes\)/.test(AB.special(V316, "charge").text), `v3.16's Charge line: ${AB.special(V316, "charge").text}`);
  ok(/· 1\.5 UC$/.test(UI.cardTypeLine(V316.cards.HC, V316)) && /· 1\.5 UC$/.test(UI.cardTypeLine(V316.cards.LC, V316)), "v3.16's unit card: a rider is 1.5 UC");
  // A candidate's old watch link still opens and replays: the same moves as the code Stage B played (pinned 25 Dec).
  const q = "?watch=CAVL-AB55-0D01&rules=v3.15-055D&format=s9&n=brain17&s=brain17&mixn=open&mixs=open&first=coin", spec = W.fromQuery(q);
  ok(W.problem(spec, null) === null && W.rulesById("v3.15-055D") === CD, "candidate D's old link opens (its rule set found by id)");
  const g = W.playOut(spec);
  ok(W.actionsHash(g.st.actions) === "1054c0a8:153" && g.m.rs.id === "v3.15-055D", `candidate D's old link replays move for move (${W.actionsHash(g.st.actions)})`);
}

// ---------------------------------------------------------------- 8. The short-squad warning (What to build, 6)
{ // The check's `room`: one more unit the squad rule allows still fits. The Lineup screen warns only when it does.
  const pk = (counts) => ({ keeper: null, counts });
  const a = SQ.check(V316, 13, pk({ HC: 1, HM: 11 }), "open");   // 12.5 UC: a foot unit (1) would make 13.5
  ok(a.status === "short" && a.used === 12.5 && a.room === false, `13v13 at 12.5 UC: nothing fits, no warning (${a.status}, room ${a.room})`);
  const b = SQ.check(V316, 13, pk({ HC: 1, HM: 10 }), "open");   // 11.5 UC: a foot unit fits
  ok(b.status === "short" && b.used === 11.5 && b.room === true, `13v13 at 11.5 UC: a foot unit fits, warning (${b.status}, room ${b.room})`);
  const c = SQ.check(V316, 9, pk({ HA: 1, HC: 3, LC: 2 }), "cavalry");   // 8.5 UC, the foot slot used, a rider would make 10
  ok(c.status === "short" && c.used === 8.5 && c.room === false, `Cavalry only at 9v9 with 8.5 UC: no warning (${c.status}, room ${c.room})`);
  const d = SQ.check(V315, 7, pk({ HM: 3, HR: 3 }), "foot");   // a foot squad 1 UC short on v3.15
  ok(d.status === "short" && d.short === 1 && d.room === true, `a foot squad 1 UC short on v3.15: warning as before (${d.status}, room ${d.room})`);
  const e = SQ.check(V315, 13, pk({ HA: 1, HC: 3, LC: 3 }), "cavalry");   // v3.15 Cavalry only at 13: 1 + 12 = 13, full
  ok(e.status === "ok" && e.room === false, "a full squad: no warning");
  const f = SQ.check(V315, 13, pk({ HA: 1, HC: 3, LC: 2 }), "cavalry");   // v3.15: 11 UC, a 2-UC rider fits
  ok(f.status === "short" && f.room === true, "v3.15 Cavalry only 2 UC short: a rider fits, warning");
}

console.log(`${n - fails}/${n} Cavalry lab checks passed`);
if (fails) process.exit(1);

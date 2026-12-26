// @test job=rules quick=yes release=yes night=yes
// Rule set v3.17 checks (Brief 068, Game Laws 6.17, locked by the Editor 25 Dec): Skewer hits the enemy next to it for 1.5
// times a normal hit (was 1) and the enemy behind that one for a normal hit. Every position runs on v3.17 and on v3.16,
// which keeps its old number. Plus the ability line, the special sheet and the bot's reading of the multiplier.
// node tests/test_v317.js
const E = require("../engine.js"), Bot = require("../bot.js"), UI = require("../ui.js"), AB = require("../abilities.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS } = require("../brain.js");
const byId = (id) => PRESETS.find((p) => p.id === id);
const V317 = byId("v3.17"), V316 = byId("v3.16");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const U = (st, id) => E.unitByUid(st, id);

// ---------------------------------------------------------------- 1. The preset, setting by setting
ok(V317 && PRESETS.indexOf(V317) === PRESETS.indexOf(V316) + 1 && /^v3\.17 \(\d{4}-\d\d-\d\d\)$/.test(V317.name), "v3.17 follows v3.16, with its date in its name");
{ const diffs = [];
  const walk = (x, y, path) => {
    if (JSON.stringify(x) === JSON.stringify(y)) return;
    if (!x || !y || typeof x !== "object" || typeof y !== "object" || Array.isArray(x)) { diffs.push(path); return; }
    for (const k of new Set(Object.keys(x).concat(Object.keys(y)))) walk(x[k], y[k], path ? path + "." + k : k);
  };
  walk(V317, V316, "");
  ok(diffs.sort().join() === "id,name,note,specials.skewer.first", `v3.17 differs from v3.16 only by Skewer's first hit (${diffs.join(", ")})`); }
ok(V317.specials.skewer.first === 1.5 && V317.specials.skewer.behind === 1 && V317.specials.skewer.behindReach === false, "Skewer: 1.5 on the first, 1 behind, no Reach penalty behind");
ok(PRESETS.slice(0, PRESETS.indexOf(V317)).every((p) => !p.specials || !p.specials.skewer || p.specials.skewer.first === 1), "every older preset keeps Skewer at 1");
ok(/Skewer/.test(V317.note) && /1\.5/.test(V317.note), "the note says what changed");

// ---------------------------------------------------------------- 2. The ability line
ok(AB.special(V317, "skewer").text === "1.5 times a normal hit on the enemy next to it, and a normal hit on the enemy behind that one.", `v3.17's line: ${AB.special(V317, "skewer").text}`);
ok(PRESETS.slice(PRESETS.indexOf(byId("v3.7")), PRESETS.indexOf(V317)).every((p) => AB.special(p, "skewer").text === "A full hit on the enemy next to it and on the enemy behind that one."), "v3.7 to v3.16 keep their line word for word");

// ---------------------------------------------------------------- Positions (the 13v13 field)
const L = (cards) => cards.map(([id, card]) => ({ id, card }));
/** North's charged Heavy Anti-Cavalry N-HA to move on `rs`; `foes` and `friends` are [id, card]; `place` puts units on hexes. */
function setup(rs, foes, place, opt) {
  const o = opt || {};
  const st = E.newMatch(rs, { first: "N", size: 13, lineups: { N: L([["HA", "HA"]].concat(o.friends || [])), S: L(foes) } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in place) U(st, uid).hex = place[uid];
  for (const uid of o.braced || []) U(st, uid).braced = true;
  for (const uid in o.hp || {}) U(st, uid).hp = o.hp[uid];
  for (const u of st.units) { u.sp = u.uid === "N-HA" ? "charged" : "used"; u.done = false; u.moved = 0; u.stam = E.card(st, u).stamina !== undefined ? E.card(st, u).stamina : st.rs.game.stamina; }
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  return st;
}
const F = E.fieldOf(setup(V317, [["HM", "HM"]], {}));
// Three hexes in a straight line in mid-field, no flag near; and the same line ending on South's flag.
const lines = [];
for (const a of F.CELLSET) for (const b of F.NBRS[a]) { const c = F.hexBehind(a, b); if (c) lines.push([a, b, c]); }
const farFlag = (h) => F.dist(h, F.FLAG.N) >= 6 && F.dist(h, F.FLAG.S) >= 6;
const [A0, A1, A2] = lines.find((l) => l.every(farFlag) && l.every((h) => F.NBRS[h].length === 6));
const [B0, B1, B2] = lines.find((l) => l[2] === F.FLAG.S && !F.onFlag(l[0]) && !F.onFlag(l[1]));
const aim = (st, t) => (E.options(st, "N-HA").special.targets || []).find((x) => x.target === t);
const noDice = () => { throw new Error("a special must never roll"); };
/** Fire at S-T: what every unit lost, and who stands where. */
function fire(st) {
  const hp = Object.fromEntries(st.units.map((u) => [u.uid, u.hp]));
  const r = E.act(st, { type: "special", uid: "N-HA", target: "S-T" }, noDice);
  if (!r.ok) throw new Error(r.error);
  return Object.assign((uid) => hp[uid] - U(st, uid).hp, { st });
}

// ---------------------------------------------------------------- 3. The brief's table, dealt
const lmAt10 = (rs) => {
  for (const h of F.NBRS[A1]) if (h !== A0 && h !== A2) {
    const st = setup(rs, [["T", "LM"], ["B", "HM"]], { "N-HA": A0, "S-T": A1, "S-B": h });
    if (E.breakdown(st, U(st, "N-HA"), U(st, "S-T"), A0).dodge === 10) return st;
  }
  throw new Error("no position with 10% Dodge");
};
for (const [name, card, braced, old, now] of [["Heavy Melee", "HM", false, 5, 7.5], ["Heavy Melee, braced", "HM", true, 3, 4.5], ["Heavy Cavalry", "HC", false, 6.5, 10], ["Light Melee", "LM", false, 7, 11]]) {
  for (const [rs, want] of [[V316, old], [V317, now]]) {
    // The Light Melee has 10% Dodge (two open hexes) because a teammate fills one beside it.
    const st = card === "LM" ? lmAt10(rs) : setup(rs, [["T", card]], { "N-HA": A0, "S-T": A1 }, { braced: braced ? ["S-T"] : [] });
    const p = aim(st, "S-T"), d = fire(st);
    ok(p.hits.length === 1 && p.hits[0].dmg === want && d("S-T") === want, `${rs.id}, ${name}: ${want} (previewed ${p.hits[0].dmg}, dealt ${d("S-T")})`);
    ok(braced ? d("N-HA") === E.parryAmount(st, U(st, "N-HA")) && d("N-HA") > 0 && U(st, "S-T").parryUsed : d("N-HA") === 0, `${rs.id}, ${name}: ${braced ? "then its parry" : "no reaction"} (${d("N-HA")})`);
    ok(U(st, "N-HA").hex === A0, `${rs.id}, ${name}: Skewer stays put`);
  }
}

// ---------------------------------------------------------------- 4. Behind (6.17), the flag (4.9, 6.16)
for (const [rs, first] of [[V316, 5], [V317, 7.5]]) {
  { const st = setup(rs, [["T", "HM"], ["B", "HM"]], { "N-HA": A0, "S-T": A1, "S-B": A2 }), d = fire(st);
    ok(d("S-T") === first && d("S-B") === 5, `${rs.id}: ${first} on the first, 5 on the one behind, without Reach's 1 less (${d("S-T")}, ${d("S-B")})`); }
  { const st = setup(rs, [["T", "HM"]], { "N-HA": A0, "S-T": A1, "N-F": A2 }, { friends: [["F", "LR"]] });
    const s = E.breakdown(st, U(st, "N-HA"), U(st, "S-T"), A0).value, p = aim(st, "S-T"), d = fire(st);
    ok(p.hits.length === 1 && d("N-F") === 0 && d("S-T") === s * rs.specials.skewer.first, `${rs.id}: a friend behind is never hit, one hit only (${d("S-T")})`); }
  { const st = setup(rs, [["T", "HM"], ["B", "HM"]], { "N-HA": B0, "S-T": B1, "S-B": B2 });
    const pool = E.effHp(st, U(st, "S-B"));
    ok(E.isHolder(st, U(st, "S-B")), "the unit behind holds South's flag");
    const p = aim(st, "S-T"), d = fire(st);
    ok(p.hits.length === 1 && d("S-B") === 0 && E.effHp(st, U(st, "S-B")) === pool && st.pole.S === 0, `${rs.id}: a unit on a flag behind is skipped, flag untouched`); }
  { const st = setup(rs, [["T", "HM"], ["B", "HM"]], { "N-HA": B1, "S-T": B2, "S-B": B0 });
    ok(!aim(st, "S-T") && !E.act(st, { type: "special", uid: "N-HA", target: "S-T" }, noDice).ok, `${rs.id}: the first enemy is never a unit on a flag`); }
}

// ---------------------------------------------------------------- 5. Reactions (1.12)
for (const rs of [V316, V317]) {
  { const st = setup(rs, [["T", "LM"], ["B", "HM"]], { "N-HA": A0, "S-T": A1, "S-B": A2 }, { braced: ["S-B"] }), d = fire(st);
    ok(d("S-B") === 3 && d("N-HA") === 0 && !U(st, "S-B").parryUsed, `${rs.id}: a braced Heavy Melee behind takes 3, never parries and keeps its parry`); }
  { const st = setup(rs, [["T", "LM"], ["B", "HC"]], { "N-HA": A0, "S-T": A1, "S-B": A2 }, { braced: ["S-B"] }), d = fire(st);
    ok(d("S-B") > 0 && d("N-HA") === 0 && !U(st, "S-B").trampleUsed && U(st, "N-HA").hex === A0, `${rs.id}: a braced Heavy Cavalry behind never Tramples and keeps its Trample`); }
  { const st = setup(rs, [["T", "HC"]], { "N-HA": A0, "S-T": A1 }, { braced: ["S-T"] }), d = fire(st);
    ok(U(st, "S-T").hp > 0 && d("N-HA") > 0 && U(st, "S-T").trampleUsed && U(st, "N-HA").hex === A1 && U(st, "S-T").hex === A0, `${rs.id}: the first enemy, a braced Heavy Cavalry that survives, Tramples and swaps`); }
}
{ // 4 HP left on a braced Heavy Melee: 3 leaves it standing on v3.16 (it parries), 4.5 removes it on v3.17 (it doesn't).
  const go = (rs) => { const st = setup(rs, [["T", "HM"]], { "N-HA": A0, "S-T": A1 }, { braced: ["S-T"], hp: { "S-T": 4 } }), d = fire(st); return [U(st, "S-T").hp > 0, d("N-HA") > 0].join(); };
  ok(go(V316) === "true,true" && go(V317) === "false,false", `a braced Heavy Melee at 4 HP parries only if it survives (v3.16 ${go(V316)}, v3.17 ${go(V317)})`); }

// ---------------------------------------------------------------- 6. After a kill (6.16); Support (3.x) before the 1.5
{ const st = setup(V317, [["T", "HM"], ["B", "HM"]], { "N-HA": A0, "S-T": A1, "S-B": A2 }, { hp: { "S-T": 7.5 } }), d = fire(st);
  ok(U(st, "S-T").hp <= 0 && U(st, "N-HA").hex === A0 && d("S-B") === 5, "Skewer removes the first enemy, never takes its hex, and still hits the one behind"); }
{ // A friend next to the first enemy only (not to the one behind)
  const side = F.NBRS[A1].find((h) => h !== A0 && h !== A2 && F.dist(h, A2) > 1);
  for (const [rs, plain, braced] of [[V316, 6, 4], [V317, 9, 6]]) for (const br of [false, true]) {
    const st = setup(rs, [["T", "HM"], ["B", "HM"]], { "N-HA": A0, "S-T": A1, "S-B": A2, "N-F": side }, { friends: [["F", "LR"]], braced: br ? ["S-T"] : [] }), d = fire(st);
    ok(d("S-T") === (br ? braced : plain) && d("S-B") === 5, `${rs.id}: Support${br ? " and Brace count" : " counts"} before the multiplier (${d("S-T")})`);
  } }

// ---------------------------------------------------------------- 7. The special sheet: Strength 8, "×1.5 / ×1", each row exact
{ const st = setup(V317, [["T", "HM"], ["B", "LM"]], { "N-HA": A0, "S-T": A1, "S-B": A2 });
  const p = aim(st, "S-T"), sh = UI.specialSheet(st, U(st, "N-HA"), U(st, "S-T"), p);
  ok(sh.attacker.str === "8" && sh.attacker.mult === "×1.5 / ×1", `two enemies: Strength ${sh.attacker.str}, ${sh.attacker.mult}`);
  ok(sh.rows.map((r) => `${r.uid} ${r.dmg}`).join() === "S-T 7.5,S-B 6", `the rows, in the multipliers' order, each its exact damage (${sh.rows.map((r) => `${r.uid} ${r.dmg}`).join()})`);
  const d = fire(st);
  ok(sh.rows.every((r) => d(r.uid) === r.dmg), "and the engine deals exactly those");
  const s1 = setup(V317, [["T", "HM"]], { "N-HA": A0, "S-T": A1 }), one = UI.specialSheet(s1, U(s1, "N-HA"), U(s1, "S-T"), aim(s1, "S-T"));
  ok(one.attacker.mult === "×1.5" && one.rows.length === 1 && one.rows[0].dmg === 7.5, `nobody behind: a single hit at ${one.attacker.mult}`); }

// ---------------------------------------------------------------- 8. The bot reads the multiplier from the rule set
{ const cv = DEFAULT_BRAINS.brain17, m = (rs) => { const st = setup(rs, [["T", "HM"]], { "N-HA": A0, "S-T": A1 }); U(st, "N-HA").sp = "warm"; return Bot.specMult(st, U(st, "N-HA"), U(st, "S-T"), cv); };
  ok(m(V316) === 1 && m(V317) === 1.5, `Brain 17 values a lone Skewer at 1 on v3.16 and 1.5 on v3.17 (${m(V316)}, ${m(V317)})`); }

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} v3.17 checks passed.`);
process.exit(fails ? 1 : 0);

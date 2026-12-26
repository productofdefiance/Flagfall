// @test job=rules quick=yes release=yes night=no
// The checks of sims/moments (Briefs 065 and 065-2) its scorecard (065-4) and its trades (065-3): each on a hand-built position where it must fire and a near miss where it must
// stay silent; then the public bank: every item still raises its moment, and a certain removal works on all 11 rolls.
// node sims/moments/test_checks.js
"use strict";
const path = require("path");
const Core = require("./core.js"), { E } = Core, { byId, context, moments, hindsight } = require("./checks.js"), { rolls, after, specialDamage } = require("./chances.js"), { readBank, verdict } = require("./exam.js"), { tally, scorecard, printScorecard } = require("./scorecard.js"), { find: findTrades, join, trades, printTrades } = require("./trades.js"), { counts } = require("./report.js");
const D = require("../../board/data.js"), RULES = D.PRESETS.find((p) => p.id === "v3.15");
let fails = 0;
const ok = (c, m) => { console.log(c ? "  ok:" : "FAIL:", m); if (!c) fails++; };

/** A made-up 5v5 position (flags D3 and D15), then actions, as a loaded match. units: { N: [[card, hex, changes]], S: … };
    South moves first, turn 5, full Command. Attacks carry their die. */
function pose(units, actions) {
  const lineups = {};
  for (const t of ["N", "S"]) lineups[t] = units[t].map(([c], i) => ({ id: c + (i || ""), card: c }));
  const st = E.newMatch(RULES, { first: "S", size: 5, lineups });
  for (const t of ["N", "S"]) units[t].forEach(([, hex, change], i) => Object.assign(st.units.find((u) => u.uid === `${t}-${lineups[t][i].id}`), { hex }, change || {}));
  Object.assign(st, { phase: "play", turn: 5, toMove: "S", cmd: E.commandFor(st, "S", "full"), deployed: { N: true, S: true } });
  const m = { loaded: true, ok: true, hash: "made-up", record: { opts: {} }, lite: [E.cloneLite(st)], events: [], actions, length: 0, turns: [{ index: 0, turn: 5, side: "S", start: 0, end: 0, ended: false }], result: null };
  for (const a of actions) {
    const n = st.events.length, t = m.turns[m.turns.length - 1], r = E.act(st, a, () => a.die);
    if (!r.ok) throw new Error(`made-up position: ${r.error}`);
    m.lite.push(E.cloneLite(st)); m.events.push(st.events.slice(n).find((e) => e.action) || null); m.length++;
    t.end = a.type === "end" ? m.length - 1 : m.length;
    if (a.type === "end") { t.ended = true; if (st.phase === "play") m.turns.push({ index: m.turns.length, turn: st.turn, side: st.toMove, start: m.length, end: m.length, ended: false }); }
  }
  m.result = st.result;
  return m;
}
const END = { type: "end" }, find = (id, units, actions, all) => byId(id).find(context(pose(units, actions), null, all));
const far = ["HM", "D3"], home = ["HM", "D15"];   // a holder on each flag, out of everyone's way

// missed_kill: a Heavy Melee's 10 less 3 Armor is 7; every roll of 4 or more does at least 6.5.
{
  const at = (hp, acts, sp) => find("missed_kill", { N: [far, ["HA", "D9", { hp }]], S: [home, ["HM", "D10", sp]] }, acts);
  let r = at(6.5, [END]);
  ok(r.length === 1 && r[0].subject === "N-HA1" && !r[0].certain && Math.abs(r[0].chance - 33 / 36) < 1e-9 && r[0].units[0] === "S-HM1", "missed_kill: a 92% removal not taken");
  r = at(3.5, [END]); ok(r.length === 1 && r[0].certain, "missed_kill: 3.5 HP is certain");
  ok(!at(7, [END]).length, "missed_kill, near miss: at 7 HP the chance is 72%, silent");
  ok(!at(3.5, [{ type: "attack", uid: "S-HM1", target: "N-HA1", die: 7 }, END]).length, "missed_kill, near miss: taken, silent");
  ok(!at(3.5, [{ type: "attack", uid: "S-HM1", target: "N-HA1", die: 7 }]).length, "missed_kill, near miss: the turn hasn't ended, silent");
  ok(!at(3.5, [END], { done: true }).length, "missed_kill, near miss: the unit had already acted, silent");
  r = find("missed_kill", { N: [far, ["HA", "D9", { hp: 3.5 }]], S: [home, ["HM", "D12"]] }, [END]); ok(r.length === 1 && r[0].actions.length === 2, "missed_kill: found after a move");
  ok(!find("missed_kill", { N: [far, ["HA", "D9", { hp: 3.5 }]], S: [home, ["HM", "D13"]] }, [END]).length, "missed_kill, near miss: three hexes away leaves no Stamina to attack, silent");
  r = find("missed_kill", { N: [far, ["HM", "D9", { hp: 10 }]], S: [home, ["HR", "D12", { sp: "charged" }]] }, [END]); ok(r.length === 1 && r[0].special === undefined && r[0].actions[r[0].actions.length - 1].type === "special" && r[0].certain, "missed_kill: a charged Bullseye counts, and is certain");
  ok(!find("missed_kill", { N: [far, ["HM", "D9", { hp: 10 }]], S: [home, ["HR", "D12"]] }, [END]).length, "missed_kill, near miss: the same special not warmed, silent");
  // The marks (065-2): beside a plain one, the same unit removes another; and the holder on its flag.
  const two = { N: [far, ["HA", "D9", { hp: 3.5 }], ["LR", "E10", { hp: 1 }]], S: [home, ["HM", "D10"]] }, hit = { type: "attack", uid: "S-HM1", target: "N-LR2", die: 7 };
  r = find("missed_kill", two, [END]); ok(r.length === 2 && r.every((x) => !x.swap && !x.holder), "missed_kill: two plain ones when it struck nobody");
  r = find("missed_kill", two, [hit, END]); ok(r.length === 1 && r[0].subject === "N-HA1" && r[0].swap && !r[0].holder, "missed_kill: marked swap when the same unit removed the other");
  r = find("missed_kill", { N: [far, ["HA", "D14", { hp: 3.5 }], ["HA", "D9", { hp: 3.5 }]], S: [home, ["HM", "D10"]] }, [END]);
  const of = (id) => r.find((x) => x.subject === id); ok(r.length === 2 && of("N-HA1").holder && !of("N-HA1").swap && !of("N-HA2").holder, "missed_kill: marked holder beside a plain one");
}
// warm_reach (065-2): two Light Ranged with a warm Arrow Storm each, on a Heavy Melee; every number is asked of the engine.
{
  const pair = [["LR", "C6", { sp: "warm" }], ["LR", "E6", { sp: "warm" }]], units = (hp, more) => ({ N: [far, ...pair], S: [home, ["HM", "D12", Object.assign({ hp }, more)]] });
  const at = (hp, acts, more) => find("warm_reach", units(hp, more), acts || [END]);
  const m = pose(units(20), [END]), one = specialDamage(m.lite[1], E.unitByUid(m.lite[1], "N-LR1")).get("S-HM1"), sum = 2 * one.damage;
  { const s = after(m.lite[1], one.actions, 0); ok(20 - E.unitByUid(s, "S-HM1").hp === one.damage && one.damage < 20, `warm_reach: one Arrow Storm does the ${one.damage} it says when fired`); }
  let r = at(sum); ok(r.length === 1 && r[0].specials.length === 2 && r[0].total === sum && r[0].specials.every((x) => x.damage < r[0].hp), `warm_reach: two specials that remove it only together (${sum} against ${sum} HP)`);
  ok(r[0].could_leave && r[0].how === "stayed", "warm_reach: says it stayed and could have left");
  ok(!at(sum + 1).length, "warm_reach, near miss: the same pair 1 HP short, silent");
  r = find("warm_reach", { N: [far, pair[0]], S: [home, ["HM", "D12", { hp: sum }]] }, [END]); ok(!r.length, "warm_reach, near miss: one of the two alone, silent");
  ok(!find("warm_reach", { N: [far, ["LR", "C6"], ["LR", "E6"]], S: [home, ["HM", "D12", { hp: 1 }]] }, [END]).length, "warm_reach, near miss: not warm, silent");
  r = at(sum, null, { done: true }); ok(r.length === 1 && !r[0].could_leave, "warm_reach: with no legal move it had no way out, and is still flagged");
  r = find("warm_reach", { N: [far, ...pair], S: [home, ["HM", "D14", { hp: sum }]] }, [{ type: "move", uid: "S-HM1", to: "D12" }, END]);
  ok(r.length === 1 && r[0].how === "entered", "warm_reach: says it entered");
  ok(!find("warm_reach", { N: [far, ["LR", "D12", { sp: "warm" }]], S: [["HM", "D15", { hp: 1 }]] }, [END]).length, "warm_reach, near miss: a flag holder is left out");
  // A Breakaway that can only hit it on its way: the riders' friends stand on every hex next to it, so there is nowhere to
  // strike it from, but the ride passes over it to strike the Heavy Melee behind.
  const ring = E.fieldOf(m.lite[0]).NBRS.D9.map((h) => ["LM", h]), boxed = (over) => pose({ N: [far, ["LC", "D7", { sp: "warm" }], ...ring], S: [home, ["LR", "D9", { hp: 3 }], ["HM", over]] }, [END]);
  r = byId("warm_reach").find(context(boxed("D12"))); ok(r.length === 1 && r[0].subject === "S-LR1" && r[0].specials[0].actions[0].target === "S-HM2", "warm_reach: a Breakaway that can only hit it on the way to another still counts");
  ok(!byId("warm_reach").find(context(boxed("D14"))).length, "warm_reach, near miss: with nobody behind it to strike, silent");
  // Hindsight: a normal hit first, then the special finishes it. The sum was short, so only the second list has it.
  const shot = (uid) => ({ type: "special", uid, target: "S-HM1" }), late = pose({ N: [far, pair[0], ["HM", "D10"]], S: [home, ["HM", "D12", { hp: one.damage + 4 }]] }, [END, { type: "move", uid: "N-HM2", to: "D11" }, { type: "attack", uid: "N-HM2", target: "S-HM1", die: 7 }, ...(one.actions.length > 1 ? [one.actions[0]] : []), shot("N-LR1"), END]);
  const found = moments(late), h = hindsight(late, found);
  ok(!found.some((x) => x.check === "warm_reach") && h.length === 1 && h[0].subject === "S-HM1" && h[0].step === 0, "warm_reach: removed next turn though the sum fell short: in the second list only");
  const flagged = pose(units(one.damage), [END, ...one.actions, END]), f2 = moments(flagged);
  ok(f2.some((x) => x.check === "warm_reach" && x.result === "removed") && !hindsight(flagged, f2).length, "warm_reach: one that was flagged is never in the second list");
}
// wounded_reach: a Heavy Melee does 7 to Heavy Anti-Cavalry on an average roll.
{
  const reply = [{ type: "move", uid: "N-HM1", to: "D8" }, { type: "attack", uid: "N-HM1", target: "S-HA1", die: 7 }, END];
  const at = (hp, extra) => find("wounded_reach", { N: [far, ["HM", "D7"]], S: [home, ["HA", "D9", Object.assign({ hp }, extra)]] }, [END, ...reply]);
  let r = at(7); ok(r.length === 1 && r[0].subject === "S-HA1" && r[0].why === "open" && r[0].result === "removed", "wounded_reach: 7 HP in reach with a safe hex still open, and it was removed");
  ok(!at(7.5).length, "wounded_reach, near miss: 7.5 HP survives an average roll, silent");
  ok(!at(7, { done: true }).length, "wounded_reach, near miss: no legal move was left, silent");
  // It walked in with its last Stamina: no safe hex is open at the end, but all it did was move.
  const walk = { N: [far, ["HM", "D7"]], S: [home, ["HA", "D12", { hp: 7 }]] }, step = (to) => ({ type: "move", uid: "S-HA1", to });
  r = find("wounded_reach", walk, [step("D11"), step("D10"), step("D9"), END]); ok(r.length === 1 && r[0].why === "moved" && !r[0].safe.still, "wounded_reach: it only moved, with no safe hex left at the end");
  // It attacked first and has no way back: only with --all.
  const fight = { N: [far, ["HM", "D8"]], S: [home, ["HA", "D11", { hp: 7 }]] }, hit = [step("D9"), { type: "attack", uid: "S-HA1", target: "N-HM1", die: 7 }, END];
  ok(!find("wounded_reach", fight, hit).length, "wounded_reach, near miss: it attacked first and had no safe hex left, silent");
  r = find("wounded_reach", fight, hit, true); ok(r.length === 1 && r[0].aside && r[0].why === "acted", "wounded_reach: the same with --all is listed, marked aside");
  ok(!find("wounded_reach", { N: [far, ["HM", "D13"]], S: [["HM", "D15", { hp: 1 }]].map((x) => x), }, [END], true).length, "wounded_reach, near miss: the flag holder is left out, with --all too");
}
// idle
{
  const units = { N: [far], S: [home, ["LM", "A12"], ["LR", "G12"]] }, turn = (...a) => a.concat([END, END]), step = (uid, to) => ({ type: "move", uid, to });
  let r = find("idle", units, [...turn(step("S-LR2", "G11")), ...turn(step("S-LR2", "G10")), ...turn(step("S-LR2", "G11"))]);
  ok(r.length === 1 && r[0].subject === "S-LM1" && r[0].turns === 3, "idle: three turns of nothing with Command to spare (the holder and the unit that moved are left out)");
  ok(!find("idle", units, [...turn(step("S-LR2", "G11")), ...turn(step("S-LR2", "G10"))]).length, "idle, near miss: two turns, silent");
  ok(!find("idle", units, [...turn(step("S-LR2", "G11")), ...turn(step("S-LR2", "G10"), step("S-LM1", "A11")), ...turn(step("S-LR2", "G11"))]).length, "idle, near miss: it moved on the second, silent");
}
// luck: Heavy Melee on Heavy Anti-Cavalry, 7: an 11 does 8.5 to 9, a 10 does 7.5 to 8.
{
  const at = (hp, die) => find("luck", { N: [far, ["HA", "D9", { hp }]], S: [home, ["HM", "D10"]] }, [{ type: "attack", uid: "S-HM1", target: "N-HA1", die }, END]);
  let r = at(8.5, 11); ok(r.length === 1 && r[0].landed && Math.abs(r[0].chance - 3 / 36) < 1e-9, "luck: an 8% removal that landed");
  ok(!at(7.5, 10).length, "luck, near miss: a 28% removal that landed, silent");
  r = at(6, 3); ok(r.length === 1 && !r[0].landed, "luck: a 92% removal that failed");
  ok(!at(7, 5).length, "luck, near miss: a 72% removal that failed, silent");
  const s = byId("luck").sides(context(pose({ N: [far, ["HA", "D9"]], S: [home, ["HM", "D10"]] }, [{ type: "attack", uid: "S-HM1", target: "N-HA1", die: 12 }, END])));
  ok(s.S.dealt === 10.5 && s.S.luck > 3 && s.N.luck === 0, "luck: damage dealt less the damage expected, per side");
}
// lone_holder
{
  const at = (hex, acts) => find("lone_holder", { N: [far, ["HM", hex]], S: [home] }, acts), brace = { type: "brace", uid: "S-HM" };
  let r = at("D13", [END]); ok(r.length === 1 && r[0].what === "unbraced", "lone_holder: unbraced with an enemy in reach");
  ok(!at("D13", [brace, END]).length, "lone_holder, near miss: braced, silent");
  ok(!at("D10", [END]).length, "lone_holder, near miss: no enemy can attack it next turn, silent");
  r = at("D10", [{ type: "move", uid: "S-HM", to: "D14" }, END]); ok(r.length === 1 && r[0].what === "left" && r[0].step === 0, "lone_holder: it left its flag");
  ok(!find("lone_holder", { N: [far, ["HM", "D13"]], S: [home, ["LM", "A12"]] }, [END]).length, "lone_holder, near miss: another unit stands, silent");
}

// The scorecard (065-4): numbers asked of the engine's own states, attribution read off the card.
{
  const card = (units, acts, change) => { const m = pose(units, acts); if (change) change(m); const d = scorecard(m); d.m = m; d.of = (uid) => d[uid[0]].rows.find((r) => r.unit === uid); return d; };
  const lostHp = (d, uid) => E.unitByUid(d.m.lite[0], uid).hp - Math.max(E.unitByUid(d.m.lite[d.m.length], uid).hp, 0), sum = (x) => x.hp + x.flag;
  const attack = (uid, target, die) => ({ type: "attack", uid, target, die });
  const balanced = (d) => [["N", "S"], ["S", "N"]].every(([a, b]) => Math.abs(sum(d[a].total.damage_taken) - sum(d[b].total.damage_dealt)) < 1e-9 && d[a].total.lost === d[b].total.kills && !d[a].total.unattributed);
  // Overkill: a 7 on a unit with 3.5 HP left counts 3.5.
  let d = card({ N: [far, ["HA", "D9", { hp: 3.5 }]], S: [home, ["HM", "D10"]] }, [attack("S-HM1", "N-HA1", 7), END]);
  ok(d.of("S-HM1").damage_dealt.hp === 3.5 && d.of("S-HM1").kills === 1 && d.of("N-HA1").turn_lost === 5 && d.of("N-HA1").by === "S-HM1" && balanced(d), "scorecard: overkill isn't counted; the turn and the unit that removed it");
  ok(d.of("S-HM1").special === "unused" && d.N.rows[0].unit === "N-HA1" && d.N.rows[1].turn_lost === null && /\| HM ⚑ +\| – +\| – /.test(printScorecard(d)), "scorecard: the unit that fell comes first, one never lost shows two dashes");
  // One Arc Hit removes two: the aimed unit's hit lands first, though it stands later in its squad.
  d = card({ N: [far, ["LR", "C9", { hp: 1 }], ["LM", "D9", { hp: 2 }]], S: [home, ["HM", "D10", { sp: "charged" }]] }, [{ type: "special", uid: "S-HM1", target: "N-LM2" }, END]);
  ok(d.of("S-HM1").kills === 2 && d.of("S-HM1").damage_dealt.hp === 3 && d.of("S-HM1").special === "fired" && d.N.rows.map((r) => r.unit).join(" ") === "N-LM2 N-LR1 N-HM" && balanced(d) && /3 \(2\)\* /.test(printScorecard(d)), "scorecard: one special removes two: both kills, in the order the hits landed, and a star");
  // A hit on a holder is shared with its flag, for the one hit and the one hitting.
  d = card({ N: [far], S: [home, ["HM", "D4"]] }, [attack("S-HM1", "N-HM", 7), END]);
  { const h = d.of("N-HM").damage_taken, hit = d.of("S-HM1").damage_dealt; ok(h.hp > 0 && h.flag > 0 && Math.abs(h.hp - lostHp(d, "N-HM")) < 1e-9 && Math.abs(sum(h) - E.act(E.cloneLite(d.m.lite[0]), attack("S-HM1", "N-HM"), () => 7).dmg) < 1e-9 && h.hp === hit.hp && h.flag === hit.flag && balanced(d) && /\/\d+ \+ flag /.test(printScorecard(d)), "scorecard: a hit on a holder is split between its HP and its flag"); }
  // A pull on a flag nobody holds: the puller's damage, in the side's total, in no unit's row.
  d = card({ N: [["HM", "A9"]], S: [home, ["LR", "D4"]] }, [{ type: "pull", uid: "S-LR1", die: 2 }, END]);
  ok(d.of("S-LR1").damage_dealt.flag > 0 && d.of("S-LR1").damage_dealt.hp === 0 && d.N.total.damage_taken.flag === d.of("S-LR1").damage_dealt.flag && sum(d.of("N-HM").damage_taken) === 0 && balanced(d) && !d.N.rows.some((r) => r.held_flag), "scorecard: a pull counts for the puller; no mark when nobody held the flag");
  // Warmed, never fired.
  d = card({ N: [far], S: [home, ["HM", "D10"]] }, [{ type: "warmup", uid: "S-HM1" }, END]);
  ok(d.of("S-HM1").special === "warmed only" && !/\(\d+\)\* /.test(printScorecard(d)), "scorecard: warming up alone earns no star");
  // The answer in the enemy's turn: a parry removes the attacker.
  d = card({ N: [far, ["HM", "D9", { braced: true }]], S: [home, ["HM", "D10", { hp: 1 }]] }, [attack("S-HM1", "N-HM1", 7), END]);
  ok(d.of("N-HM1").kills === 1 && d.of("N-HM1").damage_dealt.hp === 1 && d.of("S-HM1").by === "N-HM1" && balanced(d), "scorecard: a parry counts for the unit that parried");
  // A holder that changes: one turn each is a tie, so the later one; then the one with more turns.
  const move = (uid, to) => ({ type: "move", uid, to }), two = { N: [far], S: [["HM", "D15"], ["LM", "D13"]] }, swap = [END, END, move("S-HM", "C15"), move("S-LM1", "D15"), END];
  const mark = (x) => x.S.rows.filter((r) => r.held_flag).map((r) => r.unit).join();
  d = card(two, swap); ok(d.of("S-HM").turns_held === 2 && d.of("S-LM1").turns_held === 1 && mark(d) === "S-HM", "scorecard: the mark goes to the unit that held the flag at the end of the most side-turns");
  d = card(two, [...swap, END]); ok(d.of("S-LM1").turns_held === 2 && mark(d) === "S-LM1", "scorecard: on a tie, to the later holder");
  d = card(two, swap, (m) => { E.unitByUid(m.lite[0], "S-LM1").fk = true; }); ok(mark(d) === "S-LM1", "scorecard: a designated Flagkeeper has the mark instead");
  // A hurt holder swaps off its flag: the pool is rounded then, which is nobody's damage and stays with the one leaving.
  d = card({ N: [far, ["LM", "D14"]], S: [home, ["LM", "C15"]] }, [END, attack("N-LM1", "S-HM", 5), END, { type: "swap", uid: "S-LM1", with: "S-HM" }, END]);
  { const raw = E.unitByUid(d.m.lite[3], "S-HM").hp; ok(raw * 2 % 1 !== 0 && Math.abs(d.of("S-HM").damage_taken.hp - lostHp(d, "S-HM")) < 1e-9 && d.of("S-HM").damage_taken.flag > 0 && sum(d.of("S-LM1").damage_taken) === 0 && balanced(d), "scorecard: a hurt holder swapped off its flag keeps its damage; the one stepping on took none"); }
  // Totals come from the exact sum: three quarters of a point are 1 (0.75 rounds up), never three rounded halves.
  d = scorecard(pose({ N: [far], S: [home] }, [END]));
  for (const r of [0, 1, 2]) d.S.rows[r] = Object.assign({}, d.S.rows[0], { damage_taken: { hp: 0.25, flag: 0 } });
  d.S.total.damage_taken.hp = 0.75; ok(/\*\*1\*\*/.test(printScorecard(d)), "scorecard: totals are rounded once, from the exact sum");
}

// The trades (065-3): Heavy Melee against Heavy Melee; 1 HP left makes a hit remove.
{
  const hit = (uid, target) => ({ type: "attack", uid, target, die: 7 }), low = { hp: 1 };
  const see = (n, s, acts, change) => { const m = pose({ N: [far, ...n], S: [home, ...s] }, acts); if (change) change(m); const d = trades(m); d.m = m; return d; };
  const lost = (d, i) => `${d.rows[i].S.lost.join(" ")}/${d.rows[i].N.lost.join(" ")}`, S1 = "S-HM1", N1 = "N-HM1", N2 = "N-HM2";
  const front = (a, b) => [["HM", "D9", a], ["HM", "D8", b]], one = (x) => [["HM", "D10", x]];
  let d = see(front(low), one(low), [hit(S1, N1), END, hit(N2, S1), END]);
  ok(d.rows.length === 1 && lost(d, 0) === "S-HM1/N-HM1" && d.rows[0].N.hp === 1 && d.rows[0].S.hp === 1 && !d.outside.length, "trades: a kill for a kill, overkill not counted on either side");
  ok(d.rows[0].trades.length === 1 && d.rows[0].trades[0].unit === S1 && d.rows[0].trades[0].turn === 5 && /South lost .*North lost/.test(printTrades(d)) && /Lost outside a trade: none/.test(printTrades(d)), "trades: the unit and the turn; South on the left when nobody or everybody is human");
  d = see([["HM", "D9"]], one(low), [hit(S1, N1), END, hit(N1, S1), END]); ok(d.rows.length === 1 && lost(d, 0) === "S-HM1/" && d.rows[0].N.hp > 1 && /\n\| +\*\*HM1\*\* \| +1 \| +5 +\| \S+ +\| +\|\n/.test(printTrades(d)), "trades: damage for a kill; the side that lost nobody has an empty cell");
  d = see(front(low), one(), [hit(S1, N1), END, hit(N2, S1), END]); ok(d.rows.length === 1 && lost(d, 0) === "/N-HM1" && d.rows[0].S.hp > 1, "trades: a kill for damage");
  d = see([["HM", "D9"]], one(), [hit(S1, N1), END, hit(N1, S1), END]); ok(!d.rows.length && /^No trades/.test(printTrades(d)), "trades: damage both ways with nobody lost is none");
  d = see(front(low), one(low), [hit(S1, N1), END, END, END, hit(N2, S1), END]); ok(!d.rows.length && /South: HM1 \(turn 6\) · North: HM1 \(turn 5\)/.test(printTrades(d)), "trades: a unit lost two turns after its kill is none; both are named under the table");
  d = see(front(low), one(), [hit(S1, N1), END, END]); ok(!d.rows.length && d.outside.length === 1, "trades: a kill never answered is none");
  d = see(front(low), [["HM", "D10"], ["LR", "C8"]], [hit(S1, N1), END, hit(N2, "S-LR2"), END]); ok(tally(d.m).hits.length === 2 && !d.rows.length, "trades: a teammate hit instead is none");
  d = see([["LR", "C9", low], ["LM", "D9", low], ["LR", "E9", low], ["HM", "D11"]], one({ sp: "charged" }), [{ type: "special", uid: S1, target: "N-LM2" }, END, hit("N-HM4", S1), END]);
  ok(d.rows.length === 1 && d.rows[0].N.lost.length === 3 && d.rows[0].N.lost[0] === "N-LM2" && d.rows[0].N.hp === 3 && d.rows[0].trades.length === 1, "trades: one special that removes three is one trade");
  d = see([["HM", "D9", low], ["HM", "D8", low], ["HM", "D7"]], one(), [hit(S1, N1), END, hit(N2, S1), END, hit(S1, N2), END, hit("N-HM3", S1), END]);
  { const h = tally(d.m).hits, all = (t) => h.filter((x) => x.side === t).reduce((a, x) => a + x.hp, 0); ok(h.length === 4 && d.rows.length === 1 && d.rows[0].trades.length === 3 && d.rows[0].hits === 4 && d.rows[0].S.hp === all("S") && d.rows[0].N.hp === all("N") && lost(d, 0) === "/N-HM1 N-HM2" && /5–6/.test(printTrades(d)), "trades: three in a chain are one row over both turns, each hit counted once"); }
  d = see([["HM", "B9", low], ["HM", "B8"], ["HM", "F9", low], ["HM", "F8"]], [["HM", "B10"], ["HM", "F10"]], [hit(S1, N1), hit("S-HM2", "N-HM3"), END, hit("N-HM4", "S-HM2"), hit(N2, S1), END]);
  ok(d.rows.length === 2 && lost(d, 0) === "/N-HM1" && lost(d, 1) === "/N-HM3", "trades: two in the same turns with no shared hit are two rows, by first hit");
  d = trades(pose({ N: [["HM", "D9", low]], S: [home, ["HM", "D10"]] }, [hit(S1, "N-HM")])); ok(!d.rows.length && d.outside.length === 1, "trades: the match ending before the reply makes none");
  const bot = (t) => (m) => { m.record = { opts: { players: { [t]: { type: "bot", brainId: "brain17" } } }, brains: {} }; }, acts = [hit(S1, N1), END, hit(N2, S1), END];
  ok(/^\| +You lost .* Bot lost/.test(printTrades(see(front(low), one(), acts, bot("N")))) && see(front(low), one(), acts, bot("S")).left === "N", "trades: the human is on the left, on either side");
  // The exam: a flagged unit that dealt damage is traded; one that only moved or warmed up still failed.
  const say = (acts, hex) => { const m = pose({ N: [far, ["LR", "C6", { sp: "warm" }], ["LR", "E6", { sp: "warm" }], ["HM", "D13"]], S: [home, ["HM", hex || "D12", low]] }, acts.concat([END])); return verdict(byId("warm_reach"), context(m, [m.turns[0]]), m.turns[0], S1); };
  ok(say([hit(S1, "N-HM3")]) === "traded" && say([{ type: "warmup", uid: S1 }]) === "failed" && say([]) === "failed" && say([{ type: "move", uid: S1, to: "D12" }], "D11") === "failed", "exam: flagged after dealing damage is traded; after only moving, warming up or nothing, failed");
}

// The bank: every item's moment is still found, and a certain removal really removes on every roll.
{
  const bank = readBank(path.join(__dirname, "bank")), lost = [], unsure = [], per = {};
  for (const it of bank) {
    const m = Core.load(it.record), x = m.ok && moments(m, [it.check]).find((y) => y.step === it.step && y.subject === it.subject);
    per[m.hash] = (per[m.hash] || 0) + 1;
    if (!x || x.address !== it.address) { lost.push(it.id); continue; }
    if (!it.certain) continue;
    for (const [die] of rolls(m.lite[0])) {
      const st = Core.open(m, it.step);
      if (!x.actions.every((a) => E.act(st, a, () => die).ok) || E.unitByUid(st, it.subject).hp > 0) unsure.push(`${it.id} on ${die}`);
    }
  }
  const off = [], torn = [];   // the scorecard: every point one side lost was dealt by a unit of the other, as COUNTS has it by type
  for (const m of new Map(bank.map((it) => [JSON.stringify(it.record), it.record])).values()) {
    const l = Core.load(m), d = scorecard(l), c = counts(l), all = (x) => x.hp + x.flag;
    const tr = trades(l), inRows = join(findTrades(l, tally(l).hits)).flatMap((g) => [...new Set(g.flatMap((x) => x.hits))]);
    if (new Set(inRows).size !== inRows.length || inRows.length !== tr.rows.reduce((a, r) => a + r.hits, 0)) torn.push(l.hash);
    for (const [t, foe] of [["N", "S"], ["S", "N"]]) {
      if (tr.total[t].lost + tr.outside.filter((x) => x.side === t).length !== d[t].total.lost) torn.push(l.hash);
      if (Math.abs(all(d[t].total.damage_taken) - all(d[foe].total.damage_dealt)) > 1e-6 || d[t].total.lost !== d[foe].total.kills || d[t].total.unattributed) off.push(l.hash);
      for (const k of new Set(d[t].rows.map((r) => r.card))) if (Math.abs(d[t].rows.filter((r) => r.card === k).reduce((a, r) => a + all(r.damage_dealt), 0) - (c[t].damage[k] || 0)) > 0.1) off.push(`${l.hash} ${k}`);
    }
  }
  ok(!off.length, `the scorecard balances in every match of the bank, both ways and by type${off.length ? `: not ${off.join(", ")}` : ""}`);
  ok(!torn.length, `the trades of every match of the bank: no hit in two rows, and every unit lost is in a row or named under it${torn.length ? `: not ${torn.join(", ")}` : ""}`);
  const certain = bank.filter((x) => x.certain).length;
  ok(!lost.length, `every bank item's moment is found at its address${lost.length ? `: not ${lost.join(", ")}` : ""}`);
  ok(rolls(Core.load(bank[0].record).lite[0]).length === 11 && !unsure.length, `each of ${certain} certain removals works on all 11 rolls${unsure.length ? `: not ${unsure.join(", ")}` : ""}`);
  ok(bank.length === 40 && certain >= 12 && new Set(bank.map((x) => x.record.opts.format)).size === 4 && Math.max(...Object.values(per)) <= 2, `the bank: ${bank.length} items, ${certain} certain, four formats, at most 2 from a match`);
  ok(bank.every((x) => x.version === byId(x.check).version), "every bank item was picked with today's version of its check");
  ok(!bank.some((x) => { const y = moments(Core.load(x.record), [x.check]).find((z) => z.step === x.step && z.subject === x.subject); return y && (y.swap || y.holder); }), "no swap or holder item in the bank");
}

console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);

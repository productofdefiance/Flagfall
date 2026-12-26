// @test job=rules quick=yes release=yes night=no
// The checks of sims/moments (Brief 065): each on a hand-built position where it must fire and a near miss where it must
// stay silent; then the public bank: every item still raises its moment, and a certain removal works on all 11 rolls.
// node sims/moments/test_checks.js
"use strict";
const path = require("path");
const Core = require("./core.js"), { E } = Core, { byId, context, moments } = require("./checks.js"), { rolls } = require("./chances.js"), { readBank } = require("./exam.js");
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
const END = { type: "end" }, find = (id, units, actions) => byId(id).find(context(pose(units, actions)));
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
}
// warm_reach: a Light Ranged moves 4 hexes and shoots 3.
{
  const at = (hex, acts, more) => find("warm_reach", { N: [far, ["LR", "D5", Object.assign({ sp: "warm" }, more)]], S: [home, ["HM", hex]] }, acts);
  let r = at("D12", [END]); ok(r.length === 1 && r[0].how === "stayed" && r[0].specials[0].special === "arrowStorm", "warm_reach: 7 hexes away is in reach");
  ok(!at("D13", [END]).length, "warm_reach, near miss: 8 hexes away, silent");
  r = at("D13", [{ type: "move", uid: "S-HM1", to: "D12" }, END]); ok(r.length === 1 && r[0].how === "entered", "warm_reach: says it entered");
  ok(!at("D12", [END], { sp: "unused" }).length, "warm_reach, near miss: not warm, silent");
  r = at("D8", [END, { type: "special", uid: "N-LR1", target: "S-HM1" }, END]); ok(r[0].result === "hit", "warm_reach: says the special hit next turn");
  ok(!find("warm_reach", { N: [far, ["LR", "D12", { sp: "warm" }]], S: [home] }, [END]).length, "warm_reach, near miss: a flag holder is left out");
}
// wounded_reach: a Heavy Melee does 7 to Heavy Anti-Cavalry on an average roll.
{
  const at = (hp, extra) => find("wounded_reach", { N: [far, ["HM", "D7"]], S: [home, ["HA", "D9", Object.assign({ hp }, extra)]] }, [END, { type: "move", uid: "N-HM1", to: "D8" }, { type: "attack", uid: "N-HM1", target: "S-HA1", die: 7 }, END]);
  const r = at(7); ok(r.length === 1 && r[0].subject === "S-HA1" && r[0].safe.still && r[0].result === "removed", "wounded_reach: 7 HP in reach with a safe hex open, and it was removed");
  ok(!at(7.5).length, "wounded_reach, near miss: 7.5 HP survives an average roll, silent");
  ok(!at(7, { done: true }).length, "wounded_reach, near miss: no legal move was left, silent");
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
  const certain = bank.filter((x) => x.certain).length;
  ok(!lost.length, `every bank item's moment is found at its address${lost.length ? `: not ${lost.join(", ")}` : ""}`);
  ok(rolls(Core.load(bank[0].record).lite[0]).length === 11 && !unsure.length, `each of ${certain} certain removals works on all 11 rolls${unsure.length ? `: not ${unsure.join(", ")}` : ""}`);
  ok(bank.length === 40 && certain >= 12 && new Set(bank.map((x) => x.record.opts.format)).size === 4 && Math.max(...Object.values(per)) <= 2, `the bank: ${bank.length} items, ${certain} certain, four formats, at most 2 from a match`);
}

console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);

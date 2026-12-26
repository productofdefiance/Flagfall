// @test job=rules quick=yes release=yes night=no
// The checks of sims/moments (Briefs 065 and 065-2): each on a hand-built position where it must fire and a near miss where it must
// stay silent; then the public bank: every item still raises its moment, and a certain removal works on all 11 rolls.
// node sims/moments/test_checks.js
"use strict";
const path = require("path");
const Core = require("./core.js"), { E } = Core, { byId, context, moments, hindsight } = require("./checks.js"), { rolls, after, specialDamage } = require("./chances.js"), { readBank } = require("./exam.js");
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
  ok(bank.every((x) => x.version === byId(x.check).version), "every bank item was picked with today's version of its check");
  ok(!bank.some((x) => { const y = moments(Core.load(x.record), [x.check]).find((z) => z.step === x.step && z.subject === x.subject); return y && (y.swap || y.holder); }), "no swap or holder item in the bank");
}

console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);

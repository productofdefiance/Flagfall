// @test job=board quick=yes release=yes night=no
// The every-lesson check (Brief 046): every lesson in board/primer/lessons.js, on every rule set the game ships (the
// presets), builds as a real match, fills its text, can be won within the turn (a search of the player's taught actions,
// at most 8 actions and 20,000 positions), isn't won before the first action, and its must-fail variant can't be won.
// A failure names the lesson and the rule set: "ch1.support on v3.12: must-fail solvable".
// Also: steady dice (attack, pull and special, d6 and 2d6), the text filler, the search's own verdicts, progress by id,
// and the acceptance test (the build-once promise): the newest rule set with changed numbers, no edit to lessons.js.
// node tests/test_primer.js            (no browser)
"use strict";
const fs = require("fs"), path = require("path");
const E = require("../engine.js"), D = require("../data.js"), P = require("../primer/primer.js");
const PRIMER = P.PRIMER;
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (x) => JSON.parse(JSON.stringify(x));
const newest = P.newestRules(D);
// The rule sets the game ships: the original Match 3 set (data.js DEFAULT_RULESET, one d6) and every preset.
const SHIPPED = [D.DEFAULT_RULESET].concat(D.PRESETS.filter((p) => p.id !== D.DEFAULT_RULESET.id));

// ---------- 1. Every lesson on every rule set the game ships ----------
// Every rule set the game ships still plays, so none is skipped. (Presets before v3.8 have no `fields` switch: their
// lessons run on the legacy field, as any match on them does.)
const SKIPPED = {};   // id → reason; none today
console.log(`Every lesson on every rule set the game ships (${PRIMER.lessons.length} lessons: ${PRIMER.lessons.map((l) => l.id).join(", ")})`);
for (const rs of SHIPPED) {
  if (SKIPPED[rs.id]) { console.log(`  ${rs.id}: skipped (${SKIPPED[rs.id]})`); continue; }
  const f = P.checkAll(rs);
  for (const line of f) ok(false, line);
  console.log(`  ${rs.id}: ${f.length ? f.length + " problem(s)" : "all lessons ok"}`);
}

// ---------- 2. The lessons are data ----------
{
  const ids = PRIMER.lessons.map((l) => l.id);
  ok(new Set(ids).size === ids.length, "lesson ids are unique");
  for (const l of PRIMER.lessons) {
    for (const k of ["id", "chapter", "name", "subject", "teaches", "setup", "goal", "text", "done", "missed"]) ok(l[k] !== undefined, `${l.id}: has ${k}`);
    ok(PRIMER.chapters.some((c) => c.id === l.chapter), `${l.id}: its chapter exists`);
    ok(["reach", "removed"].includes(l.goal.type), `${l.id}: goal type is one this build knows`);
  }
  // No lesson-specific code anywhere else: no lesson id appears in the runner or the screen code.
  const files = [path.join(__dirname, "../primer/primer.js")].concat(fs.readdirSync(path.join(__dirname, "../app")).map((f) => path.join(__dirname, "../app", f)));
  for (const f of files) { const s = fs.readFileSync(f, "utf8"); for (const id of ids) ok(!s.includes(id), `${path.basename(f)} names no lesson id (${id})`); }
}

// ---------- 3. The set-up each lesson computes on the newest rule set ----------
{
  console.log(`Set-ups on ${newest.id}:`);
  for (const l of PRIMER.lessons) {
    const b = P.build(l, newest), st = b.st, side = b.side;
    const desc = Object.keys(b.roles).map((r) => { const u = E.unitByUid(st, b.roles[r]); return `${r} ${u.card} ${u.hex} HP ${E.fmt(u.hp)}`; }).join(", ");
    console.log(`  ${l.id}: ${desc}${Object.keys(b.marks).length ? "; marks " + JSON.stringify(b.marks) : ""}; Command ${E.fmt(st.cmd)}`);
    ok(st.phase === "play" && st.toMove === side, `${l.id}: starts in play, the player's side to move`);
    ok(st.cmd === E.commandFor(st, side, "full") && st.cmd !== E.commandFor(st, side, "first") || E.commandFor(st, side, "full") === E.commandFor(st, side, "first"), `${l.id}: a normal turn's Command, not the first turn's`);
    ok(st.steadyDice === true, `${l.id}: steady dice on`);
    ok(st.actions.length === 0, `${l.id}: the record starts empty`);
    ok(b.st.units.every((u) => !E.fieldOf(st).onFlag(u.hex)), `${l.id}: nobody on a flag`);
  }
  // Lesson 3: dummy HP = one supported normal hit (with the friend walked in beside it), more than one unsupported hit.
  const l3 = PRIMER.lessons.find((l) => l.mustFail);
  if (l3) {
    const b = P.build(l3, newest), v = P.build(l3, newest, { without: l3.mustFail.without });
    const rule = l3.setup.units.find((u) => u.role === "dummy").hp;
    const hitV = (bb) => { const u = E.unitByUid(bb.st, bb.roles.you), t = E.unitByUid(bb.st, bb.roles.dummy), x = E.breakdown(bb.st, u, t, u.hex); return E.applyDie(bb.st, x.value, E.normalDie(bb.st), x.dodge); };
    const unsup = hitV(b), sup = P.normalHit(l3, newest, "you", "dummy", rule.placing), hp = E.unitByUid(b.st, b.roles.dummy).hp;
    console.log(`  ${l3.id}: unsupported hit ${E.fmt(unsup)}, supported hit ${E.fmt(sup)}, dummy HP ${E.fmt(hp)} (the must-fail variant keeps HP ${E.fmt(E.unitByUid(v.st, v.roles.dummy).hp)})`);
    ok(hp === sup && sup > unsup, `${l3.id}: dummy HP is one supported hit, more than one unsupported hit`);
    const fr = E.unitByUid(b.st, b.roles.friend), dm = E.unitByUid(b.st, b.roles.dummy);
    ok(E.fieldOf(b.st).dist(fr.hex, dm.hex) > 1, `${l3.id}: the friend starts away from the target (it must move in: lessons stack)`);
    const sol = P.search(b);
    ok(sol.status === "solvable" && sol.path.some((a) => a.type === "move" && a.uid === b.roles.friend), `${l3.id}: the solution walks the friend in (${(sol.path || []).map((a) => a.type).join(", ")})`);
    // The first attack decides: attacking alone first is missed at once, with the HP it left in the line.
    const s1 = E.cloneLite(b.st), lone = { type: "attack", uid: b.roles.you, target: b.roles.dummy };
    E.apply(s1, lone);
    ok(P.decided(b, s1, lone) === "missed", `${l3.id}: a lone first attack decides the lesson: missed`);
    const tx = P.lessonText(l3, newest, b.st, P.runtimeText(b, s1));
    ok(tx.afterAttack && tx.afterAttack.line.includes(`${E.fmt(hp - unsup)} HP`), `${l3.id}: the missed line says what was left: "${tx.afterAttack && tx.afterAttack.line}"`);
    ok(E.unitByUid(v.st, v.roles.dummy).hp === hp, `${l3.id}: the must-fail variant keeps the full lesson's dummy HP`);
  }
}

// ---------- 4. The search's verdicts ----------
{
  const base = clone(PRIMER.lessons[0]);
  const trivial = Object.assign(clone(base), { id: "t.trivial", setup: Object.assign(clone(base.setup), { marks: { goal: [] } }) });
  ok(P.check(trivial, newest).some((x) => /t\.trivial on .*: trivial/.test(x)), "a goal met before any action fails as trivial");
  const far = Object.assign(clone(base), { id: "t.far", setup: Object.assign(clone(base.setup), { marks: { goal: ["behind", "behind", "behind", "behind", "behind"] } }) });
  ok(P.check(far, newest).some((x) => /t\.far on .*: impossible/.test(x)), "an out-of-reach goal fails as impossible");
  ok(P.check(base, newest, { cap: 3 }).some((x) => /too big to check/.test(x)), "a lesson over the position cap fails as too big to check");
  const badTok = Object.assign(clone(base), { id: "t.tok", text: { goal: "Spend {nothing} and {unit:ZZ}.", why: "x" } });
  ok(P.check(badTok, newest).some((x) => /t\.tok on .*: unfilled \{nothing\}, \{unit:ZZ\}/.test(x)), "an unfilled token fails, naming it");
  const badClass = clone(base); badClass.id = "t.class"; badClass.setup.units[0].card = "ZZ";
  ok(P.check(badClass, newest).some((x) => /t\.class on .*: cannot build \(unknown class ZZ\)/.test(x)), "an unknown class fails");
  const offField = clone(base); offField.id = "t.off"; offField.setup.units[0].at = Array(20).fill("aheadLeft");
  ok(P.check(offField, newest).some((x) => /cannot build \(you is placed off the field\)/.test(x)), "a place off the field fails");
  // Untaught actions are not searched: the Attack lesson with only Move taught can't be won.
  const noAttack = clone(PRIMER.lessons.find((l) => l.goal.type === "removed")); noAttack.id = "t.noatt"; noAttack.teaches = ["move"];
  ok(P.check(noAttack, newest).some((x) => /impossible/.test(x)), "the search uses only the lesson's taught actions");
}

// ---------- 5. The text filler ----------
{
  const b = P.build(PRIMER.lessons[0], newest), g = newest.game, hm = newest.cards.HM;
  const f = P.fill("{stamina}|{heavyHexCost}|{heavyMoveCap}|{command}|{unit:HM}|{supportBonus}|{game:attackCost}|{card:HM.str}", newest, b.st);
  ok(f.missing.length === 0, "filler: every known token fills");
  ok(f.text === [E.fmt(g.stamina), E.fmt(hm.hexCost), E.fmt(hm.cap), E.fmt(E.commandFor(b.st, PRIMER.side, "full")), hm.name, E.fmt(g.supportBonus), E.fmt(g.attackCost), E.fmt(hm.str)].join("|"), `filler: values from the rule set (${f.text})`);
  ok(P.fill("{nope}", newest, b.st).missing[0] === "nope", "filler: an unknown token is reported");
  for (const l of PRIMER.lessons) { const t = P.lessonText(l, newest, P.build(l, newest).st); ok(!/\{|\}/.test([t.goal, t.why, t.done.title, t.done.line, t.missed.title, t.missed.line].join(" ")), `${l.id}: no brace left in its text`); }
}

// ---------- 6. Steady dice (the one engine change) ----------
{
  const plain = E.newMatch(newest, {});
  ok(!("steadyDice" in plain), "without the flag a match has no steadyDice key (replays unchanged)");
  const d6 = SHIPPED.find((p) => !(p.switches && p.switches.dice2d6)), d12 = newest;
  ok(!!d6, "there is a d6 rule set to test on");
  const lesson = (units) => ({ id: "t.dice", chapter: "ch1", name: "x", subject: "x", teaches: ["move", "attack", "pull", "special"], setup: { units }, goal: { type: "removed", unit: "dummy" }, text: { goal: "x", why: "x" }, done: { title: "x", line: "x" }, missed: { title: "x", line: "x" } });
  for (const rs of [d6, d12]) {
    const label = `${rs.id} (${rs.switches && rs.switches.dice2d6 ? "2d6" : "d6"})`;
    // Attack: whatever the roll source says, the die is the normal one.
    for (const raw of [() => 1, () => 12, () => 6]) {
      const b = P.build(lesson([{ role: "you", side: "player", card: "HM", at: [] }, { role: "dummy", side: "enemy", card: "HM", at: ["ahead"] }]), rs);
      const u = E.unitByUid(b.st, b.roles.you), t = E.unitByUid(b.st, b.roles.dummy), x = E.breakdown(b.st, u, t, u.hex);
      const want = E.applyDie(b.st, x.value, E.normalDie(b.st), x.dodge), hp0 = t.hp;
      const r = E.act(b.st, { type: "attack", uid: u.uid, target: t.uid }, raw);
      ok(r.ok && r.die === E.normalDie(b.st) && Math.abs(hp0 - t.hp - want) < 1e-9, `steady dice, attack on ${label}: die ${r.die}, damage ${E.fmt(hp0 - t.hp)} (normal ${E.fmt(want)})`);
    }
    // Pull: from next to the enemy flag.
    {
      const b = P.build(lesson([{ role: "you", side: "player", card: "HM", at: ["ahead", "ahead", "ahead", "ahead", "ahead"] }, { role: "dummy", side: "enemy", card: "HM", at: ["behind", "behind"] }]), rs);
      const u = E.unitByUid(b.st, b.roles.you), G = E.fieldOf(b.st), foe = b.side === "S" ? "N" : "S";
      if (!G.GOAL[foe].has(u.hex)) u.hex = [...G.GOAL[foe]].find((h) => !b.st.units.some((x) => x.hex === h));   // the legacy field is longer
      const o = E.options(b.st, u.uid);
      ok(!!o.pull, `pull test set-up on ${label}: a pull is possible from ${u.hex}`);
      if (o.pull) {
        const want = E.applyDie(b.st, E.pullValue(b.st, u).value, E.normalDie(b.st));
        const before = b.st.pole.N, r = E.act(b.st, { type: "pull", uid: u.uid }, () => 2);
        ok(r.ok && r.die === E.normalDie(b.st) && Math.abs(b.st.pole.N - before - want) < 1e-9, `steady dice, pull on ${label}: die ${r.die}, flag damage ${E.fmt(b.st.pole.N - before)} (normal ${E.fmt(want)})`);
      }
    }
    // Special (rule sets with specials only): no dice, so steady dice leaves it exactly as without the flag.
    if (rs.switches && rs.switches.specials) {
      const res = [];
      for (const steady of [true, false]) {
        const b = P.build(lesson([{ role: "you", side: "player", card: "HM", at: [] }, { role: "dummy", side: "enemy", card: "HM", at: ["ahead"] }]), rs);
        if (!steady) delete b.st.steadyDice;
        const u = E.unitByUid(b.st, b.roles.you), t = E.unitByUid(b.st, b.roles.dummy);
        u.sp = "charged";
        const r = E.act(b.st, { type: "special", uid: u.uid, target: t.uid }, () => 12);
        res.push(r.ok ? t.hp : "refused: " + r.error);
      }
      ok(typeof res[0] === "number" && res[0] === res[1], `steady dice, special on ${label}: the same result with and without (HP left ${res.join(" / ")})`);
    }
  }
}

// ---------- 7. Progress is kept by id ----------
{
  const ls = P.lessonsOf("ch1"), none = P.doneSet([]), first = P.doneSet([ls[0].id, "gone.lesson"]);
  ok(P.rowState(ls[0], none) === "next" && (ls.length < 2 || P.rowState(ls[1], none) === "locked"), "fresh: the first lesson is next, the rest locked");
  ok(P.rowState(ls[0], first) === "done" && (ls.length < 2 || P.rowState(ls[1], first) === "next"), "after lesson 1: done, then next");
  ok(!first.has("gone.lesson"), "an id no lesson has is dropped");
  ok(P.progress("ch1", first).done === 1 && P.progress("ch1", first).of === ls.length, "chapter progress counts by id");
  ok(P.chapters().every((c) => P.lessonsOf(c.id).length), "only chapters with lessons show");
  ok(P.introOf(P.chapters()[0]).startsWith(P.numberWord(ls.length) + " lessons"), `chapter intro counts its lessons ("${P.introOf(P.chapters()[0])}")`);
  ok(P.nextLesson(ls[ls.length - 1]) === null, "after the last built lesson there is no next");
}

// ---------- 8. Acceptance test: the build-once promise ----------
{
  console.log(`Acceptance test on copies of ${newest.id} (no edit to lessons.js):`);
  const probe = "{card:HM.str}|{heavyHexCost}|{stamina}|{supportBonus}|{heavyMoveCap}|{command}";
  const baseB = P.build(PRIMER.lessons[0], newest), baseProbe = P.fill(probe, newest, baseB.st).text;
  const dummyHp = (rs, id) => { const l = PRIMER.lessons.find((x) => x.id === id); const b = P.build(l, rs); return E.unitByUid(b.st, b.roles.dummy).hp; };
  const removedIds = PRIMER.lessons.filter((l) => l.setup.units.some((u) => u.hp && u.hp.normalHitFrom)).map((l) => l.id);
  const variants = [
    ["Heavy Melee strength +2", (rs) => { rs.cards.HM.str += 2; }, 0],
    ["Heavy hex cost halved", (rs) => { rs.cards.HM.hexCost /= 2; }, 1],
    ["Stamina +1", (rs) => { rs.game.stamina += 1; }, 2],
    ["support bonus doubled", (rs) => { rs.game.supportBonus *= 2; }, 3]
  ];
  for (const [name, change, slot] of variants) {
    const rs = clone(newest); rs.id = newest.id + " (" + name + ")"; change(rs);
    const f = P.checkAll(rs);
    const p = P.fill(probe, rs, P.build(PRIMER.lessons[0], rs).st).text;
    const moved = p.split("|")[slot] !== baseProbe.split("|")[slot];
    const hps = removedIds.map((id) => `${id} dummy HP ${E.fmt(dummyHp(newest, id))} → ${E.fmt(dummyHp(rs, id))}`).join(", ");
    console.log(`  ${name}: ${f.length ? f.join("; ") : "every lesson builds, is solvable, not trivial; must-fail still fails"}; card numbers ${baseProbe} → ${p}; ${hps}`);
    ok(!f.length, `acceptance, ${name}: every lesson still works (${f.join("; ")})`);
    ok(moved, `acceptance, ${name}: the card number changes to match`);
    if (slot === 0 || slot === 3) ok(removedIds.some((id) => dummyHp(rs, id) !== dummyHp(newest, id)), `acceptance, ${name}: the dummy's HP follows the rule set`);
  }
  const zero = clone(newest); zero.id = newest.id + " (support bonus 0)"; zero.game.supportBonus = 0;
  const fz = P.checkAll(zero);
  console.log(`  support bonus 0: ${fz.length ? fz.join("; ") : "no failure (wrong!)"}`);
  ok(fz.some((x) => x.startsWith("ch1.support on ")), "acceptance: support bonus 0 makes the check fail, naming ch1.support");
}

console.log(`${n - fails}/${n} primer checks passed`);
if (fails) process.exit(1);

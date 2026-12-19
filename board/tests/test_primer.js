// @test job=board quick=yes release=yes night=no
// The every-lesson check (Brief 046; Brief 053): every lesson in board/primer/lessons.js, on every rule set the game ships
// (the presets), builds as a real match, fills its text, can be won (a search of the player's taught actions, at most 8
// actions and 20,000 positions a turn, with the opponent's scripted turn played after End turn and both turns of a
// two-turn lesson), isn't won before the first action or by ending the turn at once, and its must-fail variant can't be
// won. A failure names the lesson and the rule set: "ch1.support on v3.12: must-fail solvable". A lesson whose `needs`
// a rule set lacks is reported as not applicable there (F053-1); every lesson applies to the newest preset.
// Also: steady dice (attack, pull and special, d6 and 2d6), the text filler, the search's own verdicts, progress by id,
// the acceptance test (the build-once promise): the newest rule set with changed numbers, no edit to lessons.js;
// (Brief 053) the opponent's turn, the new goals, two-turn lessons, the new HP rules and the shared ability text; and
// (Brief 054) deployment, real dice, the last turn, a unit on its own flag, the win goal and Your first match's row.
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
  const f = P.checkAll(rs), na = PRIMER.lessons.filter((l) => !P.applies(l, rs)).map((l) => `${l.id} (needs ${l.needs.filter((k) => !(rs.switches && rs.switches[k])).join(", ")})`);
  for (const line of f) ok(false, line);
  console.log(`  ${rs.id}: ${f.length ? f.length + " problem(s)" : "all lessons ok"}${na.length ? "; not applicable: " + na.join(", ") : ""}`);
}
ok(PRIMER.lessons.every((l) => P.applies(l, newest)), `every lesson applies to the newest preset ${newest.id} (lessons run on it)`);

// ---------- 2. The lessons are data ----------
{
  const ids = PRIMER.lessons.map((l) => l.id);
  ok(new Set(ids).size === ids.length, "lesson ids are unique");
  for (const l of PRIMER.lessons) {
    for (const k of ["id", "chapter", "name", "subject", "teaches", "setup", "goal", "text", "done", "missed"]) ok(l[k] !== undefined, `${l.id}: has ${k}`);
    ok(PRIMER.chapters.some((c) => c.id === l.chapter), `${l.id}: its chapter exists`);
    ok(P.GOAL_TYPES.includes(l.goal.type), `${l.id}: goal type is one this build knows`);
    ok((l.needs || []).every((k) => Object.prototype.hasOwnProperty.call(newest.switches, k)), `${l.id}: needs only switches the rule sets have`);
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
    if (l.start === "deploy") {   // Brief 054: deploying, both squads unplaced
      const sq = (t) => st.units.filter((u) => u.team === t).map((u) => u.card).join(" ");
      console.log(`  ${l.id}: deploying; your squad ${sq(side)}; the opponent's ${sq(side === "S" ? "N" : "S")}`);
      ok(st.phase === "deploy" && st.first === side && st.units.every((u) => !u.hex), `${l.id}: starts at deployment, nothing placed, the player's side first`);
      ok(st.actions.length === 0, `${l.id}: the record starts empty`);
      continue;
    }
    const desc = Object.keys(b.roles).map((r) => { const u = E.unitByUid(st, b.roles[r]); return `${r} ${u.card} ${u.hex} HP ${E.fmt(u.hp)}`; }).join(", ");
    console.log(`  ${l.id}: ${desc}${Object.keys(b.marks).length ? "; marks " + JSON.stringify(b.marks) : ""}; Command ${E.fmt(st.cmd)}${l.turn === "last" ? `; turn ${st.turn} of ${E.turnLimit(st)}` : ""}${l.dice === "real" ? "; real dice" : ""}`);
    ok(st.phase === "play" && st.toMove === side, `${l.id}: starts in play, the player's side to move`);
    ok(st.cmd === E.commandFor(st, side, "full") && st.cmd !== E.commandFor(st, side, "first") || E.commandFor(st, side, "full") === E.commandFor(st, side, "first"), `${l.id}: a normal turn's Command, not the first turn's`);
    ok(l.dice === "real" ? !st.steadyDice && P.build(l, newest, { steady: true }).st.steadyDice === true : st.steadyDice === true, `${l.id}: ${l.dice === "real" ? "real dice (steady only for the check)" : "steady dice on"}`);
    ok(st.actions.length === 0, `${l.id}: the record starts empty`);
    const onFlag = (r) => l.setup.units.find((x) => x.role === r).at === "ownFlag";
    ok(Object.keys(b.roles).every((r) => onFlag(r) ? E.fieldOf(st).FLAG[E.unitByUid(st, b.roles[r]).team] === E.unitByUid(st, b.roles[r]).hex : !E.fieldOf(st).onFlag(E.unitByUid(st, b.roles[r]).hex)), `${l.id}: nobody on a flag but a unit placed on its own`);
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
  for (const l of PRIMER.lessons) { const bl = P.build(l, newest), t = P.lessonText(l, newest, bl.st, P.runtimeText(bl, bl.st)); ok(!/\{|\}/.test([t.goal, t.why, t.done.title, t.done.line, t.missed.title, t.missed.line].join(" ")), `${l.id}: no brace left in its text`); }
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
  const probe = "{card:HM.str}|{heavyHexCost}|{stamina}|{supportBonus}|{heavyMoveCap}|{command}|{game:braceReduction}";
  const baseB = P.build(PRIMER.lessons[0], newest), baseProbe = P.fill(probe, newest, baseB.st).text;
  // The HP every HP rule gives, by lesson and role.
  const hpRules = PRIMER.lessons.flatMap((l) => (l.setup.units || []).filter((u) => u.hp).map((u) => ({ id: l.id, role: u.role })));
  const hpOf = (rs, x) => { const l = P.lessonById(x.id), b = P.build(l, rs); return E.unitByUid(b.st, b.roles[x.role]).hp; };
  const hpLine = (rs) => hpRules.map((x) => `${x.id} ${x.role} ${E.fmt(hpOf(newest, x))} → ${E.fmt(hpOf(rs, x))}`).join(", ");
  // F053-2: lessons 4 (Stamina) and 5 (Command) are set up so the plan spends exactly all of that number: their
  // must-fail ("one less: impossible") is what proves it. A copy that gives more of it (more Stamina, cheaper steps)
  // leaves room to spare, and the check rightly says so. Those failures, and only those, are expected here.
  const EXPECTED = {
    "Heavy hex cost halved": ["ch1.stamina on ${rs}: must-fail solvable", "ch1.command on ${rs}: must-fail solvable"],
    "Stamina +1": ["ch1.stamina on ${rs}: must-fail solvable"]
  };
  const variants = [
    ["Heavy Melee strength +2", (rs) => { rs.cards.HM.str += 2; }, 0],
    ["Heavy hex cost halved", (rs) => { rs.cards.HM.hexCost /= 2; }, 1],
    ["Stamina +1", (rs) => { rs.game.stamina += 1; }, 2],
    ["support bonus doubled", (rs) => { rs.game.supportBonus *= 2; }, 3]
  ];
  for (const [name, change, slot] of variants) {
    const rs = clone(newest); rs.id = newest.id + " (" + name + ")"; change(rs);
    const f = P.checkAll(rs), want = (EXPECTED[name] || []).map((x) => x.replace("${rs}", rs.id));
    const p = P.fill(probe, rs, P.build(PRIMER.lessons[0], rs).st).text;
    const moved = p.split("|")[slot] !== baseProbe.split("|")[slot];
    console.log(`  ${name}: ${f.length ? f.join("; ") : "every lesson builds, is solvable, not trivial; must-fail still fails"}; card numbers ${baseProbe} → ${p}; HP ${hpLine(rs)}`);
    ok(JSON.stringify(f) === JSON.stringify(want), `acceptance, ${name}: every lesson still works${want.length ? " but the expected " + want.join("; ") : ""} (${f.join("; ") || "no failure"})`);
    ok(moved, `acceptance, ${name}: the card number changes to match`);
    if (slot === 0 || slot === 3) ok(hpRules.some((x) => hpOf(rs, x) !== hpOf(newest, x)), `acceptance, ${name}: the lessons' HP follows the rule set`);
  }
  const zero = clone(newest); zero.id = newest.id + " (support bonus 0)"; zero.game.supportBonus = 0;
  const fz = P.checkAll(zero);
  console.log(`  support bonus 0: ${fz.length ? fz.join("; ") : "no failure (wrong!)"}`);
  ok(fz.some((x) => x.startsWith("ch1.support on ")), "acceptance: support bonus 0 makes the check fail, naming ch1.support");
  // Brief 053 §G.3: brace reduction 0 must fail the check, naming ch1.brace (a braced unit would take the whole hit).
  const nob = clone(newest); nob.id = newest.id + " (brace reduction 0)"; nob.game.braceReduction = 0;
  const fb = P.checkAll(nob);
  console.log(`  brace reduction 0: ${fb.length ? fb.join("; ") : "no failure (wrong!)"}`);
  ok(fb.length > 0 && fb.every((x) => x.startsWith("ch1.brace on ")), "acceptance: brace reduction 0 makes the check fail, naming ch1.brace (and nothing else)");
}

// ---------- 9. Brief 053: the lessons' own rules, on the newest rule set ----------
{
  const L = (id) => P.lessonById(id), B = (id) => P.build(L(id), newest);
  const U = (b, st, role) => E.unitByUid(st, b.roles[role]);
  const play = (b, acts) => { const st = E.cloneLite(b.st); let r = null; for (const a of acts) { if (a.type === "end") { r = P.endTurn(b, st); if (r !== "next") break; } else { E.apply(st, a); r = P.decided(b, st, a); if (r) break; } } return { st, r }; };
  const step = (b, role, to) => ({ type: "move", uid: b.roles[role], to });
  const hexOf = (b, mark) => b.marks[mark][0];
  console.log("Brief 053 lessons on " + newest.id + ":");

  // §F: each lesson's mustFail is the brief's.
  const MF = { "ch1.stamina": { stamina: -1 }, "ch1.command": { command: -1 }, "ch1.brace": { withoutTeach: ["brace"] }, "ch1.block": { without: ["you"] },
    "ch1.special": { withoutTeach: ["special"] }, "ch1.flag": undefined, "ch1.hold": { withoutTeach: ["move"] } };
  for (const id in MF) ok(JSON.stringify(L(id).mustFail) === JSON.stringify(MF[id]), `${id}: mustFail as the brief (${JSON.stringify(L(id).mustFail)})`);

  // Lesson 4: one normal hit from two ahead; the plan spends exactly all Stamina.
  { const b = B("ch1.stamina"), hp = U(b, b.st, "foe").hp, hit = P.normalHit(L("ch1.stamina"), newest, "you", "foe", { you: "beside" });
    const sol = P.search(b), spent = (() => { const st = E.cloneLite(b.st); for (const a of sol.path) E.apply(st, a); return newest.game.stamina - U(b, st, "you").stam; })();
    console.log(`  ch1.stamina: foe HP ${E.fmt(hp)} = one normal hit; the plan (${sol.path.map((a) => a.type).join(", ")}) spends ${E.fmt(spent)} of ${E.fmt(newest.game.stamina)} Stamina`);
    ok(hp === hit && spent === newest.game.stamina, "ch1.stamina: foe HP is one normal hit, and the plan spends every point of Stamina"); }

  // Lesson 5: the most this turn; one Command less deals less.
  { const b = B("ch1.command"), hp = U(b, b.st, "foe").hp, v = P.variant(L("ch1.command"), newest);
    const t = U(v, v.st, "foe"); t.hp = 1e6; const less = P.mostDamage(v, t.uid);
    const sol = P.search(b), attackers = new Set(sol.path.filter((a) => a.type === "attack").map((a) => a.uid));
    console.log(`  ch1.command: foe HP ${E.fmt(hp)} = the most four units deal with ${E.fmt(b.st.cmd)} Command (the design chat estimated 34); with ${E.fmt(v.st.cmd)} Command the most is ${E.fmt(less.damage)}; the plan: ${sol.path.map((a) => a.type + (a.to ? " " + a.to : "")).join(", ")}`);
    ok(less.status === "ok" && less.damage < hp, "ch1.command: one Command less deals less than the foe's HP");
    ok(attackers.size === 4, "ch1.command: the plan attacks with all four units");
    const spent = (() => { const st = E.cloneLite(b.st); for (const a of sol.path) E.apply(st, a); return b.st.cmd - st.cmd; })();
    ok(spent === b.st.cmd, `ch1.command: the plan spends all ${E.fmt(b.st.cmd)} Command (${E.fmt(spent)})`); }

  // Lesson 6: brace on the hex; the opponent attacks; no Parry anywhere (the spear unit's brace is Set Spear).
  { const b = B("ch1.brace"), you = b.roles.you, hold = hexOf(b, "hold"), hp0 = U(b, b.st, "you").hp;
    ok(E.card(b.st, U(b, b.st, "you")).brace !== "parry", "ch1.brace: your unit's brace is not Parry");
    const done = play(b, [step(b, "you", hold), { type: "brace", uid: you }, { type: "end" }]);
    const left = U(b, done.st, "you").hp, logText = done.st.log.map((x) => x.text).join(" | ");
    console.log(`  ch1.brace: your unit HP ${E.fmt(hp0)} (one normal hit from the foe); braced on ${hold} it is hit and keeps ${E.fmt(left)} HP`);
    ok(done.r === "done" && Math.abs(left - newest.game.braceReduction) < 1e-9, `ch1.brace: braced, the hit takes ${E.fmt(newest.game.braceReduction)} less and the hex is held`);
    ok(!/parr/i.test(logText), `ch1.brace: no Parry fires (${logText.slice(0, 80)}…)`);
    const hit = play(b, [step(b, "you", hold), { type: "attack", uid: you, target: b.roles.foe }, { type: "end" }]);
    ok(hit.r === "missed" && P.missedWhy(b, hit.st) === "removed", "ch1.brace: attacking instead of bracing: removed by the opponent's hit, missed (Removed)");
    const away = play(b, [{ type: "brace", uid: you }, { type: "end" }]);
    ok(away.r === "missed" && P.missedWhy(b, away.st) === "turn" && U(b, away.st, "you").hp === hp0, "ch1.brace: bracing off the hex: the opponent can't reach, missed (Not on the hex)");
    const tx = P.lessonText(L("ch1.brace"), newest, b.st);
    ok(tx.removed && tx.removed.title === "Removed" && tx.missed.title === "Not on the hex", "ch1.brace: two missed lines, chosen by what happened"); }

  // Lesson 7: ending at once lets it through; only a stop beside your unit works.
  { const b = B("ch1.block"), you = b.roles.you, G = E.fieldOf(b.st);
    const none = play(b, [{ type: "end" }]);
    ok(none.r === "missed" && b.marks.flagSide.includes(U(b, none.st, "foe").hex), `ch1.block: ending the turn at once: it reaches ${U(b, none.st, "foe").hex}, next to your flag`);
    const ends = [null].concat(Object.keys(E.options(b.st, you).moves));
    const won = [];
    for (const h of ends) { const r = play(b, (h ? [step(b, "you", h)] : []).concat([{ type: "end" }])); if (r.r === "done") won.push({ at: h || U(b, b.st, "you").hex, foe: U(b, r.st, "foe").hex, beside: G.dist(U(b, r.st, "foe").hex, U(b, r.st, "you").hex) === 1 }); }
    const detours = won.filter((w) => !w.beside);
    console.log(`  ch1.block: ${won.length} of ${ends.length} ways to end the turn (stay, or one move) keep it out (the design chat found 5 of 32): ${won.map((w) => `${w.at} (opponent ${w.beside ? "stopped beside it on" : "detours, out of Stamina on"} ${w.foe})`).join(", ")}`);
    ok(won.length > 0 && won.length < ends.length && won.filter((w) => w.beside).length > 0, "ch1.block: some ways work, most by stopping the opponent next to your unit");
    // F053-3: standing next to your own flag (one way) also works, by making it detour until its Stamina runs out. Kept
    // visible here so a change is noticed. The done line was reworded to fit both wins (the Editor's ruling on F053-3).
    ok(detours.length <= 1, `ch1.block: at most the one known detour win (F053-3): ${detours.map((w) => w.at).join(", ") || "none"}`);
    ok(!/stepped next to yours/.test(P.lessonText(L("ch1.block"), newest).done.line), "ch1.block: the done line doesn't claim the opponent stopped beside your unit (F053-3: the detour win stops nowhere near it)");
    // walkTo never moves away: an opponent already on the mark stays.
    const st = E.cloneLite(b.st); E.apply(st, { type: "end" }); U(b, st, "foe").hex = b.marks.flagSide[0];
    ok(P.opponentStep(b, st, 0) === null, "ch1.block: an opponent already on the mark doesn't move"); }

  // Lesson 8: two turns; the special warms up on the first and fires on the second.
  { const b = B("ch1.special"), you = b.roles.you, from = hexOf(b, "from");
    const hps = ["middle", "left", "right"].map((r) => U(b, b.st, r).hp), sp = P.specialOn(L("ch1.special"), newest, "you", "middle", "middle", { you: "from" });
    console.log(`  ch1.special: the three opponent units have HP ${hps.map(E.fmt).join(", ")} = what {special:HM} (${P.fill("{special:HM}", newest).text}) does from ${from} centred on the middle one`);
    ok(hps.every((h) => h === sp), "ch1.special: each HP is the special's hit on it");
    const s1 = E.cloneLite(b.st); E.apply(s1, step(b, "you", from));
    ok(!P.moves(b, s1).some((a) => a.type === "special") && P.moves(b, s1).some((a) => a.type === "warmup"), "ch1.special: on the first turn it can only warm up");
    E.apply(s1, { type: "warmup", uid: you });
    const r1 = P.endTurn(b, s1);
    ok(r1 === "next" && s1.toMove === b.side && s1.turn === 2 && s1.cmd === E.commandFor(s1, b.side, "full") && U(b, s1, "you").stam === newest.game.stamina && U(b, s1, "you").sp === "charged",
      `ch1.special: End turn passes to the player's next turn, Stamina and Command back, the special ready (${r1}, turn ${s1.turn}, Command ${E.fmt(s1.cmd)}, Stamina ${E.fmt(U(b, s1, "you").stam)})`);
    ok(["middle", "left", "right"].every((r) => U(b, s1, r).hex === U(b, b.st, r).hex), "ch1.special: the opponent's units held still (opponent hold)");
    const fire = { type: "special", uid: you, target: b.roles.middle }; E.apply(s1, fire);
    ok(P.decided(b, s1, fire) === "done", "ch1.special: fired on the second turn, it removes all three");
    const noWarm = play(b, [step(b, "you", from), { type: "end" }, { type: "end" }]);
    ok(noWarm.r === "missed", "ch1.special: no warm-up on the first turn: missed after the second"); }

  // Lesson 9: a pull brings the flag down; the engine ends the match and the lesson is done.
  { const b = B("ch1.flag"), sol = P.search(b), r = play(b, sol.path);
    ok(r.r === "done" && r.st.phase === "over" && E.flagLeft(r.st, "N") <= 1e-9, `ch1.flag: the pull fells the flag and the match ends (${r.st.result && r.st.result.how})`); }

  // Lesson 10: the opponent pulls if it can; on your flag it can't, and attacks.
  { const b = B("ch1.hold"), you = b.roles.you, G = E.fieldOf(b.st), flag = G.FLAG[b.side];
    const none = play(b, [{ type: "end" }]);
    ok(none.r === "missed" && E.flagLeft(none.st, b.side) <= 1e-9, "ch1.hold: ending at once: the opponent pulls the flag down");
    const on = E.cloneLite(b.st); E.apply(on, step(b, "you", flag)); E.apply(on, { type: "end" });
    const acts = P.playOpponent(b, on);
    ok(acts.length === 1 && acts[0].type === "attack" && P.final(b, on) === "done" && on.pole[b.side] > 0, `ch1.hold: on the flag, the opponent attacks instead and the flag stands with the hit shared (flag HP ${E.fmt(E.flagLeft(on, b.side))})`);
    const beside = Object.keys(E.options(b.st, you).moves).find((h) => G.dist(h, U(b, b.st, "foe").hex) === 1 && h !== flag);
    if (beside) { const st = E.cloneLite(b.st); E.apply(st, step(b, "you", beside)); E.apply(st, { type: "end" }); const a = P.playOpponent(b, st); ok(a[0] && a[0].type === "pull", `ch1.hold: next to the opponent but off the flag, it still pulls first (${beside})`); } }

  // "act" picks the lowest HP it can hit; ties go to set-up order.
  { const mk = (hpA, hpB) => ({ id: "t.act", chapter: "ch1", name: "x", subject: "x", teaches: ["move"], opponent: "act",
      setup: { units: [{ role: "a", side: "player", card: "HM", at: ["aheadLeft"] }, { role: "b", side: "player", card: "HM", at: ["aheadRight"] }, { role: "foe", side: "enemy", card: "HM", at: ["ahead"] }] },
      goal: { type: "flagStands", side: "player" }, text: { goal: "x", why: "x" }, done: { line: "x" }, missed: { title: "x", line: "x" } });
    for (const [ha, hb, want] of [[20, 9, "b"], [9, 20, "a"], [12, 12, "a"]]) {
      const l = mk(), b = P.build(l, newest); U(b, b.st, "a").hp = ha; U(b, b.st, "b").hp = hb;
      const st = E.cloneLite(b.st); E.apply(st, { type: "end" }); const a = P.playOpponent(b, st);
      ok(a.length === 1 && a[0].target === b.roles[want], `opponent "act": HP ${ha} and ${hb}: it attacks ${want}`);
    } }
}

// ---------- 10. Brief 053 §D: one ability text for the unit card and the lessons ----------
{
  const UI = require("../ui.js"), AB = require("../abilities.js");
  for (const k in AB.SPECIAL) ok(AB.SPECIAL[k].name === E.specialName(k), `abilities.js: ${k} is named as the engine names it (${AB.SPECIAL[k].name})`);
  let cards = 0, same = 0;
  for (const rs of SHIPPED) for (const code in rs.cards) {
    const c = rs.cards[code], secs = UI.cardSections(rs, code), items = [].concat(...secs.map((x) => x.items));
    cards++;
    const br = c.brace && AB.brace(rs, c.brace), spc = rs.switches && rs.switches.specials && c.special && AB.special(rs, c.special);
    const okBrace = !br || items.some((x) => x.name === br.name && x.text === br.text), okSp = !spc || items.some((x) => x.name === spc.name && x.text === spc.text && x.special === c.special);
    if (okBrace && okSp && (!c.brace || br)) same++;
  }
  ok(same === cards, `the unit card's brace and special text is abilities.js's, on every card of every shipped rule set (${same} of ${cards})`);
  ok(P.fill("{special:HM}", newest).text === AB.special(newest, newest.cards.HM.special).name, `{special:HM} is the card's special name (${P.fill("{special:HM}", newest).text})`);
  ok(P.fill("{special:HM}", D.PRESETS.find((p) => !(p.switches && p.switches.specials))).missing[0] === "special:HM", "{special:HM} is unfilled on a rule set without specials");
}

// ---------- 11. Brief 054: lessons 11 to 13 and Your first match ----------
{
  const WT = require("../watch.js"), BR = require("../brain.js");
  const L = (id) => P.lessonById(id), U = (b, st, role) => E.unitByUid(st, b.roles[role]);
  const d6 = SHIPPED.find((p) => !(p.switches && p.switches.dice2d6));
  console.log("Brief 054 lessons on " + newest.id + ":");
  ok(["ch1.deploy", "ch1.dice", "ch1.ends"].every((id) => L(id) && L(id).group === "first"), "lessons 11 to 13 sit under Your first match");
  ok(P.lessonsOf("ch1").slice(-3).map((l) => l.id).join() === "ch1.deploy,ch1.dice,ch1.ends", "they are lessons 11, 12 and 13, in that order");

  // Lesson 11: deployment, with the computer's Heavy-only pick (the first match's squad); Ready decides it at once.
  { const l = L("ch1.deploy"), b = P.build(l, newest), st = b.st, side = b.side;
    const want = WT.toLineup(newest, WT.squadCounts(newest, 5, "heavy", "any seed", side, BR.DEFAULT_BRAINS[BR.DEFAULT_OPPONENT])).map((x) => x.card).sort().join();
    ok(st.units.filter((u) => u.team === side).map((u) => u.card).sort().join() === want, `ch1.deploy: your squad is the computer's Pick lineup under Heavy only (${want})`);
    ok(st.units.every((u) => E.card(st, u).weight === "Heavy" || /^H/.test(u.card)), "ch1.deploy: every unit on both sides is Heavy");
    ok(!P.goalMet(b, st), "ch1.deploy: not done before Ready");
    const p = P.deployPlacements(b, st), zone = new Set(E.deployZone(st, side));
    ok(!!p && Object.values(p).every((h) => zone.has(h)), "ch1.deploy: placed on the deployment screen's own legal hexes");
    const s = E.clone(st), a = { type: "deploy", team: side, placements: p };
    ok(E.act(s, a).ok && P.decided(b, s, a) === "done", "ch1.deploy: Ready with every unit placed: done at once (the opponent hasn't deployed yet)");
    const tx = P.lessonText(l, newest, st);
    ok(tx.why.includes(`within ${E.fmt(E.deployRadiusFor(newest, 5))} hexes`), `ch1.deploy: {deployRings} is the 5v5 deploy distance (${tx.why})`);
    ok(!(l.teaches || []).includes("fill"), "ch1.deploy: Fill rest is not taught (dimmed)");
    ok(!l.mustFail, "ch1.deploy: no mustFail");
    const half = E.clone(st), u0 = half.units.find((u) => u.team === side), one = { [u0.uid]: p[u0.uid] };
    ok(!E.act(half, { type: "deploy", team: side, placements: one }).ok, "ch1.deploy: Ready with a unit unplaced is refused (the goal needs every unit)"); }

  // Lesson 12: real dice; the first attack decides it, any result; {dealt} is that attack's damage.
  { const l = L("ch1.dice"), b = P.build(l, newest), you = b.roles.you, foe = b.roles.foe;
    ok(!b.st.steadyDice && P.check(l, newest).length === 0, "ch1.dice: real dice on the board, steady for the check, and the check passes");
    const seen = new Set();
    for (const die of [2, 7, 12]) {
      const st = E.clone(b.st); Object.defineProperty(st, "events", { value: [], writable: true, enumerable: false });
      const G = E.fieldOf(st), step = G.NBRS[U(b, st, "foe").hex].find((h) => E.options(st, you).moves[h]);
      E.act(st, { type: "move", uid: you, to: step });
      const a = { type: "attack", uid: you, target: foe }, hp0 = U(b, st, "foe").hp, r = E.act(st, a, () => die);
      const dealt = hp0 - U(b, st, "foe").hp, rt = P.runtimeText(b, st);
      seen.add(E.fmt(dealt));
      ok(r.ok && r.die === die && P.decided(b, st, a) === "done", `ch1.dice: an attack rolling ${die} decides it: done`);
      ok(rt.dealt === E.fmt(dealt) && P.lessonText(l, newest, st, rt).done.line.includes(`gave ${E.fmt(dealt)} damage`), `ch1.dice: the done line says ${E.fmt(dealt)} damage (${rt.dealt})`);
    }
    ok(seen.size > 1, `ch1.dice: the roll changes the damage (${[...seen].join(", ")})`);
    const none = E.cloneLite(b.st);
    ok(P.endTurn(b, none) === "missed", "ch1.dice: End turn without attacking: missed (No attack)");
    ok(P.fill("{dice}", newest).text === (newest.switches.dice2d6 ? "two dice" : "a die") && P.fill("{dice}", d6).text === "a die", "{dice}: two dice on 2d6, a die on d6"); }

  // Lesson 13: the last turn; ending at once is a draw; attacking the holder puts damage on the flag and wins.
  { const l = L("ch1.ends"), b = P.build(l, newest), st = b.st, G = E.fieldOf(st), foe = U(b, st, "foe");
    ok(st.turn === E.turnLimit(st), `ch1.ends: the match starts on its last turn (${st.turn} of ${E.turnLimit(st)})`);
    ok(foe.hex === G.FLAG.N && E.isHolder(st, foe), `ch1.ends: the opponent's unit holds its flag (${foe.hex})`);
    ok(st.pole.N === 0 && st.pole.S === 0, "ch1.ends: both flags undamaged");
    const once = E.cloneLite(st);
    ok(P.endTurn(b, once) === "missed" && once.phase === "over" && once.result.winner === null, `ch1.ends: ending the turn at once: a draw at the limit, missed (${once.result && once.result.how})`);
    ok(!P.trivial(b), "ch1.ends: not trivial");
    const sol = P.search(b), w = E.cloneLite(st);
    let r = null; for (const a of sol.path) { if (a.type === "end") r = P.endTurn(b, w); else E.apply(w, a); }
    console.log(`  ch1.ends: the plan ${sol.path.map((a) => a.type + (a.to ? " " + a.to : "")).join(", ")} puts ${E.fmt(w.pole.N)} damage on the opponent's flag (the design chat estimated 2.33): ${w.result && w.result.how}`);
    ok(r === "done" && w.result.winner === b.side && /turn limit/.test(w.result.how), "ch1.ends: attack the holder, end the turn: you win at the turn limit");
    ok(sol.path.some((a) => a.type === "attack" && a.target === foe.uid), "ch1.ends: the plan attacks the unit on the flag");
    const beside = E.cloneLite(st), adj = G.NBRS[G.FLAG.N].find((h) => E.options(beside, b.roles.you).moves[h]);
    E.apply(beside, { type: "move", uid: b.roles.you, to: adj });
    ok(!E.options(beside, b.roles.you).pull, `ch1.ends: no pull while the flag is held (from ${adj})`);
    ok(P.search(P.variant(l, newest)).status === "impossible", "ch1.ends: without attack it can't be won (mustFail)");
    const lose = E.cloneLite(st); lose.pole.S = 1;
    ok(P.endTurn(b, lose) === "missed" && lose.result.winner === "N", "win: a loss is missed");
    ok(P.endsAtOnce(b, st) === false && P.opponentEnds(b, st) === true, "ch1.ends: End turn plays on to the limit (the opponent holds, then its turn ends)"); }

  // The win goal decided when the match ends mid-turn (a flag falls), and the earlier lessons' End turn unchanged.
  { const fl = P.lessonById("ch1.flag"), b = P.build(Object.assign({}, fl, { goal: { type: "win" } }), newest), sol = P.search(b);
    ok(sol.status === "solvable" && !sol.path.some((a) => a.type === "end"), "win: decided at once when a pull fells the flag mid-turn");
    for (const l of PRIMER.lessons.filter((x) => !x.turn && !x.start)) { const bb = P.build(l, newest, { steady: true }); ok(P.endsAtOnce(bb, bb.st) === (!P.opponentActs(l) && P.turnsOf(l) === 1), `${l.id}: End turn works as before`); } }

  // Your first match: the chapter row.
  { const ch = PRIMER.chapters.find((c) => c.id === "ch1"), fin = P.finaleOf(ch), ids = P.lessonsOf("ch1").map((l) => l.id);
    ok(!!fin && fin.after === ids[ids.length - 1] && fin.id && !P.lessonById(fin.id), "the finale follows lesson 13 and has its own progress id");
    ok(P.finaleState(fin, P.doneSet(ids.slice(0, -1))) === "soon", "before lesson 13 is done the row shows as before");
    ok(P.finaleState(fin, P.doneSet(ids)) === "next", "once lesson 13 is done it is the next row");
    ok(P.doneSet(ids.concat([fin.id])).has(fin.id) && P.finaleState(fin, P.doneSet(ids.concat([fin.id]))) === "done", "its id is kept, and the row is done once the match ends");
    ok(P.progress("ch1", P.doneSet(ids.concat([fin.id]))).done === ids.length, "the chapter still counts lessons only");
    ok(fin.match.size === 5 && fin.match.squad === "heavy" && fin.sheet.rows.length === 5, "the first match: 5v5, Heavy only, five rows on its sheet");
    ok(fin.match.first === "computer" && fin.sheet.rows.some(([k, v]) => k === "Moves first" && v === "The computer"), "the first match: the computer moves first, and the sheet says so (the Editor, 18 Dec)"); }
}

console.log(`${n - fails}/${n} primer checks passed`);
if (fails) process.exit(1);

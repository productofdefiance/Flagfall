// @test job=brains quick=2 release=20 night=20
// Brain 10 checks (Brief 033): the work cap (plan5.workCap). Brain 10 is Brain 8 with a cap and nothing else; a cap of 0
// plays exactly as no cap for every brain; a capped side-turn scores at most the cap plus the plan that crossed it; every
// unit still acts; the same position gives the same move however slow the machine is; the cap rides in the watch link;
// nothing the bot's choice depends on reads a clock. Then Brain 10 against Brain 8 at balanced 5v5 and 7v7: every game
// identical (the cap never bites there).
// node tests/test_brain10.js [games per format, default 20]
const fs = require("fs"), path = require("path");
const E = require("../engine.js"), Bot = require("../bot.js"), W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"); const BR = require("../brain.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = BR;
const RS = PRESETS.find((p) => p.id === "v3.14");   // pinned by id (Brief 058): the rule set these games were last checked on
const B8 = DEFAULT_BRAINS.brain8, B10 = DEFAULT_BRAINS.brain10;
const games = process.argv[2] === undefined ? 20 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));
const withCap = (b, cap) => { const c = clone(b); c.plan5.workCap = cap; return c; };
/** Play a seeded match through the lab's own path (watch.js). Returns { hash, st, turns } where turns lists each
    side-turn's positions scored, plans made and the biggest single plan. */
function play(seed, format, brains, mix) {
  const S = Bot.stats5, turns = [];
  let key = "", cur = null;
  const spec = { seed, rules: RS.id, format, n: "brain8", s: "brain8", mixN: mix || "mixed", mixS: mix || "mixed", first: "coin" };
  const { st } = W.playOut(spec, { brains, before(s) {
    const k = s.turn + s.toMove;
    if (k !== key) { key = k; cur = { side: s.toMove, values: 0, maxPlan: 0, fallbacks: 0, acted: new Set(), firstPlan: null }; turns.push(cur); }
  }, after(s, c) { if (c.action && c.action.uid && cur) cur.acted.add(c.action.uid); } });
  void S;
  return { hash: W.actionsHash(st.actions), st, turns };
}
/** The same, with each call to the bot measured: values and plans per call, so a side-turn's work and its biggest plan
    are known. */
function playMeasured(seed, format, brains, mix) {
  const S = Bot.stats5, turns = [], realChoose = Bot.chooseAction;
  let key = "", cur = null;
  const spec = { seed, rules: RS.id, format, n: "brain8", s: "brain8", mixN: mix || "mixed", mixS: mix || "mixed", first: "coin" };
  const m = W.setupMatch(spec), rand = W.matchRand(m), st = E.newMatch(m.rs, m.opts);
  W.deployBots(m, st, rand);
  let guard = 0;
  while (st.phase === "play" && guard++ < 20000) {
    const k = st.turn + st.toMove;
    if (k !== key) { key = k; cur = { side: st.toMove, values: 0, maxPlan: 0, fallbacks: 0, acted: new Set(), planned: null, alive0: new Set(E.alive(st).filter((u) => u.team === st.toMove).map((u) => u.uid)) }; turns.push(cur); }
    const v0 = S.values, p0 = S.plans, f0 = S.capFallback;
    const c = realChoose(st, brains[st.toMove], rand);
    const dv = S.values - v0;
    cur.values += dv;
    if (S.plans > p0) cur.maxPlan = Math.max(cur.maxPlan, dv);
    cur.fallbacks += S.capFallback - f0;
    if (cur.planned === null) { const p = Bot.planOf5(st); cur.planned = new Set(((p && p.steps) || []).map((a) => a.uid).concat(c.action.uid ? [c.action.uid] : [])); }
    if (c.action.uid) cur.acted.add(c.action.uid);
    const r = E.act(st, c.action, () => E.rollWith(st, rand));
    if (!r.ok) E.act(st, { type: "end" });
  }
  return { hash: W.actionsHash(st.actions), st, turns };
}

// ---- The brain and its setting ----
ok(B10 && B10.name === "Brain 10 (work cap)", "Brain 10 exists, named in full");
ok(B10.note === "Brain 8 with a ceiling on how hard it thinks in one turn. It plays the same wherever the ceiling isn't reached.", "Brain 10's note is the brief's");
{ const a = clone(B10), b = clone(B8); for (const x of [a, b]) { delete x.id; delete x.name; delete x.note; } delete a.plan5.workCap;
  ok(JSON.stringify(a) === JSON.stringify(b), "Brain 10 is Brain 8 with plan5.workCap set and nothing else changed"); }
ok(B10.plan5.workCap > 0, `Brain 10 ships with a work cap (${B10.plan5.workCap} positions per side-turn)`);
for (const id of ["brain5", "brain6", "brain7", "brain8", "brain9"]) ok(!DEFAULT_BRAINS[id].plan5.workCap, `${id} has no work cap (frozen)`);
ok(DEFAULT_BRAINS[BR.DEFAULT_OPPONENT].plan5.workCap === B10.plan5.workCap, `the default opponent keeps Brain 10's work cap (found ${BR.DEFAULT_OPPONENT})`);
ok(BRAIN_LABELS["plan5.workCap"] && BRAIN_LABELS["plan5.workCap"][0] === "Work cap" && /0 means no cap/.test(BRAIN_LABELS["plan5.workCap"][1]), "the work cap has a plain label and help line");
ok(JSON.stringify(Bot.widths5(5, 3)) === JSON.stringify([[5, 3], [4, 3], [3, 3], [2, 3], [1, 3], [1, 2], [1, 1]]), "a capped plan steps down: fewer choices per unit, then a narrower beam, down to 1 and 1");

// ---- A cap of 0 plays exactly as no setting at all, for every brain (Brains 5 to 10) ----
for (const id of ["brain5", "brain6", "brain7", "brain8", "brain9", "brain10"]) for (const format of ["blitz5", "std7"]) {
  const seed = W.seedFrom(rng(`b10-zero:${id}:${format}`, 0));
  const plain = clone(DEFAULT_BRAINS[id]); delete plain.plan5.workCap;
  const a = play(seed, format, { N: plain, S: plain }).hash, b = play(seed, format, { N: withCap(plain, 0), S: withCap(plain, 0) }).hash;
  ok(a === b, `${id} ${format}: workCap 0 plays the same game as no workCap (${a} / ${b})`);
}
{ const seed = W.seedFrom(rng("b10-zero:b8", 0));
  ok(play(seed, "std7", { N: withCap(B10, 0), S: B8 }).hash === play(seed, "std7", { N: B8, S: B8 }).hash, "Brain 10 with workCap 0 is Brain 8"); }

// ---- With a cap: never more than the cap plus the plan that crossed it; every unit still acts ----
{ let turns = 0, bit = 0, over = 0, skipped = 0, fallbacks = 0, worst = "";
  for (let g = 0; g < Math.max(2, Math.ceil(games / 5)); g++) for (const cap of [1, 400, 1500]) {
    const seed = W.seedFrom(rng(`b10-cap:${cap}`, g)), Bc = withCap(B8, cap);
    const r = playMeasured(seed, "std7", { N: Bc, S: B8 }, g % 2 ? "light" : "mixed");
    for (const t of r.turns) {
      if (t.side !== "N") continue;
      turns++;
      if (t.values > cap) bit++;
      if (t.values > cap + t.maxPlan * (1 + t.fallbacks)) { over++; worst = `${seed} cap ${cap}: ${t.values} positions, biggest plan ${t.maxPlan}`; }
      fallbacks += t.fallbacks;
      // cap 1: the first plan is the only one made (the budget is spent), so every unit it gave steps to must still act,
      // unless it was removed first. (Under a bigger cap a new plan made within budget may rightly choose to leave a unit
      // idle, as Brain 8 does.)
      const st = r.st;
      if (cap === 1) for (const uid of t.planned || []) if (!t.acted.has(uid)) { const u = E.unitByUid(st, uid); if (u && u.hp > 0) skipped++; }
    }
    ok(!r.st.result || r.st.phase === "over", `cap ${cap} game ${seed} finishes`);
  }
  ok(bit > 0, `the small caps bite (${bit} of ${turns} capped side-turns went past the cap)`);
  ok(over === 0, `no side-turn scores more than the cap plus the plan that crossed it (and any one-unit plans) (${over}; ${worst})`);
  ok(skipped === 0, `every unit a capped turn planned for still acts (${skipped} skipped; ${fallbacks} one-unit plans)`);
}

// ---- Same position, same budget: same move, however slow the scorer is ----
{ const seed = W.seedFrom(rng("b10-same", 0)), Bc = withCap(B8, 500);
  const base = playMeasured(seed, "std7", { N: Bc, S: Bc }).hash;
  const real = E.nextStamina;
  E.nextStamina = function (st, u) { const until = process.hrtime.bigint() + BigInt(Math.floor(Math.random() * 20000)); while (process.hrtime.bigint() < until); return real(st, u); };
  let slow;
  try { slow = playMeasured(seed, "std7", { N: Bc, S: Bc }).hash; } finally { E.nextStamina = real; }
  ok(base === slow, `a capped game plays the same with a random delay in the scorer (${base} / ${slow})`);
  ok(playMeasured(seed, "std7", { N: Bc, S: Bc }).hash === base, "and the same again");
}

// ---- The watch link carries the cap ----
{ const spec = { seed: W.seedFrom(rng("b10-link", 0)), rules: RS.id, format: "std7", n: "brain10:workCap=300", s: "brain8", first: "N" };
  const back = W.fromQuery(W.toQuery(spec));
  ok(back.n === "brain10:workCap=300" && W.problem(back, null) === null, "a link with workCap reads back and is playable: " + W.toQuery(spec));
  ok(W.brainFromSpec("brain10:workCap=300").brain.plan5.workCap === 300, "the link's workCap reaches the brain");
  const a = W.playOut(spec).st, b = W.playOut(back).st;
  ok(W.actionsHash(a.actions) === W.actionsHash(b.actions), "a link with workCap replays identically");
  const c = W.playOut(Object.assign({}, spec, { n: "brain10:workCap=0" })).st, d = W.playOut(Object.assign({}, spec, { n: "brain8" })).st;
  ok(W.actionsHash(c.actions) === W.actionsHash(d.actions), "a link without a cap (Brain 8) plays as Brain 10 with workCap 0");
  ok(W.actionsHash(a.actions) !== W.actionsHash(c.actions), "and a small cap changes that game (the cap is really applied)");
}

// ---- Nothing the bot's choice depends on reads a clock ----
for (const f of ["bot.js", "brain.js", "engine.js"]) {
  const src = fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  ok(!/Date\.now|performance\.now|new Date\(|hrtime/.test(src), `${f} reads no clock`);
}

// ---- Bot minimum: Brain 10 against Brain 8 at balanced 5v5 and 7v7, every game identical ----
for (const format of ["blitz5", "std7"]) {
  let same = 0, bitTurns = 0;
  const c0 = Bot.stats5.capNarrow + Bot.stats5.capKept;
  for (let g = 0; g < games; g++) {
    const seed = W.seedFrom(rng(`b10-vs-b8:${format}`, g)), side = g % 2 ? "S" : "N";
    const brains = side === "N" ? { N: B10, S: B8 } : { N: B8, S: B10 };
    const a = play(seed, format, brains), b = play(seed, format, { N: B8, S: B8 });
    if (a.hash === b.hash) same++;
    ok(a.st.phase === "over", `${format} game ${seed} finishes`);
  }
  bitTurns = Bot.stats5.capNarrow + Bot.stats5.capKept - c0;
  ok(same === games, `${format}: Brain 10 against Brain 8 plays the same game as the Brain 8 mirror (${same} of ${games})`);
  ok(bitTurns === 0, `${format}: the cap never bit (${bitTurns} plans narrowed or not made)`);
  console.log(`${format}: ${same} of ${games} games identical to Brain 8's; cap bit ${bitTurns} times`);
}

console.log(`${n - fails}/${n} Brain 10 checks passed`);
if (fails) process.exit(1);

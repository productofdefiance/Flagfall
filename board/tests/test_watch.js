// @test job=rules quick=yes release=yes night=no
// Watch checks (Brief 008): watch links, the board's lineups and seeded matches. node tests/test_watch.js
// The browser half (10 simulated games and the same games opened on the board, identical moves) is
// sims/lab/board_check.js; it needs Playwright, so it runs in its own job.
const path = require("path");
const W = require("../watch.js"), E = require("../engine.js"), D = require("../data.js"), BR = require("../brain.js");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

// 1. The lineups a bot side gets are exactly what the board gave before Brief 008 moved them into watch.js
//    (fixtures recorded from the board's screen code as it was then, app.js before Brief 045: every rule set, both
//    formats, every mix, three brains).
const before = require("./lineups_before_008.json");
let diff = 0;
for (const key in before) {
  const [rsId, size, mix, brainId] = key.split("|");
  const rs = W.rulesById(rsId);
  const now = W.toLineup(rs, W.mixCounts(rs, +size, mix, "ABCD-EFGH-JKLM", "N", BR.DEFAULT_BRAINS[brainId])).map((x) => x.id + ":" + x.card + (x.fk ? "*" : "")).join(" ");
  if (now !== before[key]) { diff++; if (diff < 4) console.log("  differs:", key, now, "was", before[key]); }
}
ok(diff === 0, `bot lineups unchanged for ${Object.keys(before).length} setups (${diff} differ)`);

// 2. A seeded match plays the same every time, and the board's random stream is the same formula as before
//    (draw n of a seed is seededRandom(seed + "#" + n)).
const spec = { seed: "TJBH-QBDJ-395W", rules: "v3.4", format: "blitz5", n: "brain5", s: "standard", mixN: "mixed", mixS: "light", first: "coin" };
const a = W.playOut(spec), b = W.playOut(spec);
ok(W.actionsHash(a.st.actions) === W.actionsHash(b.st.actions), "the same seed plays the same game twice");
const m = { opts: { seed: "TJBH-QBDJ-395W" }, draws: 0 }, r = W.matchRand(m);
ok(r() === E.seededRandom("TJBH-QBDJ-395W#0")() && r() === E.seededRandom("TJBH-QBDJ-395W#1")() && m.draws === 2, "the match stream is draw n of seed#n, as the board's");
// A known game, pinned: if this hash moves, a brain, a rule or the board's set-up changed for seeded matches.
const PIN = "4748ae76";
const got = W.actionsHash(a.st.actions).split(":")[0];
console.log(`  pinned game ${spec.seed}: ${W.actionsHash(a.st.actions)} (${a.st.result.how})`);
ok(got === PIN, `pinned seeded game unchanged (got ${got}, want ${PIN})`);

// 3. Watch links: round trip, and plain words when this board can't play one exactly
const q = W.toQuery(Object.assign({ v: "v3.05.01" }, spec));
ok(JSON.stringify(W.fromQuery(q)) === JSON.stringify(W.fromQuery(W.toQuery(W.fromQuery(q)))) && W.fromQuery(q).seed === spec.seed && W.fromQuery(q).v === "v3.05.01" && W.fromQuery(q).mixS === "light", "a watch link reads back as the same setup: " + q);
ok(W.fromQuery("?seed=x") === null, "a page without ?watch= isn't a watch link");
ok(W.problem(spec) === null, "a setup this board has is playable");
ok(/brain "brain99" is not on this board/.test(W.problem(Object.assign({}, spec, { n: "brain99" }))), "a missing brain is named");
ok(/Rule set v9 is not on this board/.test(W.problem(Object.assign({}, spec, { rules: "v9" }))), "a missing rule set is named");
ok(/not playable/.test(W.problem(Object.assign({}, spec, { format: "s9" }))), "a format that isn't playable yet is named");

// 3b. Brief 019: a brain with changed settings travels in the link (n=brain7:stormLead=1), so a sweep's games replay
{ const sp = Object.assign({}, spec, { rules: "v3.6", n: "brain7:stormLead=1,care=0", s: "brain5", mixS: "mixed" });
  const back = W.fromQuery(W.toQuery(sp));
  ok(back.n === "brain7:stormLead=1,care=0", "a changed brain reads back from the link: " + W.toQuery(sp));
  ok(W.problem(back) === null, "a changed brain this board has is playable");
  const m = W.setupMatch(back);
  ok(m.brains.N.lead.stormLead === 1 && m.brains.N.lead.care === 0 && m.brains.N.lead.storm === 1 && m.opts.players.N.brainId === "brain7", "the link's settings are applied to the match's copy of the brain, and only those");
  ok(BR.DEFAULT_BRAINS.brain7.lead.stormLead !== 1, "the board's own Brain 7 is left unchanged");
  ok(/has no setting nope/.test(W.problem(Object.assign({}, sp, { n: "brain7:nope=1" }))), "an unknown setting is named");
  const A = W.playOut(back), B = W.playOut(back, { brains: { N: W.brainFromSpec("brain7:stormLead=1,care=0").brain, S: W.brainFromSpec("brain5").brain } });
  ok(W.actionsHash(A.st.actions) === W.actionsHash(B.st.actions), "the link plays the same game as the lab's copy of the changed brain");
}

// 3c. Brief 022: Brain 8's settings travel the same way, including a negative opening tempo
{ const sp = Object.assign({}, spec, { n: "brain8:tempoFirst=-1,tempoSecond=1,respect=1", s: "brain5", mixS: "mixed" });
  const back = W.fromQuery(W.toQuery(sp));
  ok(back.n === "brain8:tempoFirst=-1,tempoSecond=1,respect=1" && W.problem(back) === null, "a Brain 8 link with a negative tempo reads back and is playable: " + W.toQuery(sp));
  const m = W.setupMatch(back), a = m.brains.N.approach;
  ok(a.tempoFirst === -1 && a.tempoSecond === 1 && a.respect === 1 && a.safe === BR.DEFAULT_BRAINS.brain8.approach.safe && BR.DEFAULT_BRAINS.brain8.approach.tempoFirst === 0 && BR.DEFAULT_BRAINS.brain8.approach.respect === 0, "the link's Brain 8 settings are applied to the match's copy only");
}

// 4. Board seeds dealt by tests/rng.js look like the board's own
const rnd = require("./rng.js")("watch-test", 0), s1 = W.seedFrom(rnd);
ok(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(s1), "a dealt seed has the board's form: " + s1);
ok(W.seedFrom(require("./rng.js")("watch-test", 0)) === s1, "the same stream deals the same seed");

// 3. Brief 012-2 (red team M1, L2): the link guard, tracking fields, the turn field.
{
  const base = "?watch=TJBH-QBDJ-395W&rules=v3.11&format=s9&n=brain11&s=brain11&mixn=default&mixs=default&first=N";
  const why = (q) => W.problem(W.fromQuery(base + q));
  const protoBefore = Object.getOwnPropertyNames(Object.prototype).join(","), toStr = Object.prototype.toString;
  for (const [q, re, what] of [
    ["&set=__proto__.toString:1", /has no __proto__\.toString/, "set=__proto__.toString:1"],
    ["&set=constructor.prototype.x:1", /has no constructor\.prototype\.x/, "set=constructor.prototype.x:1"],
    ["&set=game.prototype:1", /has no game\.prototype/, "set=game.prototype:1"],
    ["&set=game.toString:1", /has no game\.toString/, "set=game.toString:1 (an inherited key, not the rule set's own)"],
    ["&set=game.hasOwnProperty.x:1", /has no game\.hasOwnProperty\.x/, "a path through an inherited key"],
    ["&off=constructor", /has no switch constructor/, "off=constructor"],
    ["&off=__proto__", /has no switch __proto__/, "off=__proto__"],
    ["&off=toString", /has no switch toString/, "off=toString (inherited)"],
    ["&set=game.attackCost:abc", /game\.attackCost needs a number, not "abc"/, "set=game.attackCost:abc"],
    ["&set=game:1", /game is a group/, "set=game:1 (a group, not a number)"],
    ["&set=switches.fort:2", /switches\.fort needs true or false/, "a number for a switch"],
    ["&off=cavalry", /North's lineup has mounted units, and the link turns Cavalry off/, "off=cavalry with riders in the 9v9 default lineups"],
    ["&squad=cavalry&off=cavalry", /mounted units/, "off=cavalry under Cavalry only"],
    ["&ln=HM.HM.HC.HA.HR.LR.LA&off=cavalry", /North's lineup has mounted units/, "off=cavalry with a rider in North's own lineup"],
    ["&t=0", /isn't a turn number/, "t=0"], ["&t=abc", /isn't a turn number/, "t=abc"], ["&t=2.5", /isn't a turn number/, "t=2.5"],
    ["&foo=1", /a field this board doesn't know \(foo\)/, "an unknown field is still refused"],
    ["&fbclid=x&foo=1", /doesn't know \(foo\)/, "a tracking field doesn't hide another unknown field"]]) {
    const w = why(q); ok(w && re.test(w), `refused with its reason: ${what} (${w})`);
  }
  ok(Object.getOwnPropertyNames(Object.prototype).join(",") === protoBefore && Object.prototype.toString === toStr && ({}).toString === toStr, "no refused link changed Object.prototype");
  try { W.rulesFor(W.fromQuery(base + "&set=__proto__.toString:1")); ok(false, "rulesFor must throw on __proto__"); } catch (e) { ok(({}).toString === toStr, "rulesFor throws on __proto__ before touching anything: " + e.message); }
  ok(why("&squad=foot&off=cavalry") === null, "off=cavalry at 9v9 with foot-only lineups still opens (no rider to play)");
  ok(W.problem(W.fromQuery("?watch=TJBH-QBDJ-395W&rules=v3.11&format=std7&n=brain11&s=brain11&off=cavalry")) === null, "off=cavalry at 7v7 (Measurement 1's fort-only games) still opens");
  ok(why("&set=game.poleHP:12&off=tackleUsesCap") === null, "a real sim-only link (a number changed, a switch off) still opens");
  // Tracking fields (L2): ignored, and the game is the same as without them.
  const t5 = "?watch=TJBH-QBDJ-395W&rules=v3.11&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=coin";
  const tracked = W.fromQuery(t5 + "&fbclid=x&utm_source=y&utm_medium=z&gclid=g&igshid=i&msclkid=m");
  ok(W.problem(tracked) === null, "a v3.11 link with fbclid, gclid, igshid, msclkid and utm_* opens");
  ok(W.toQuery(tracked) === W.toQuery(W.fromQuery(t5)), "the tracking fields never reach the spec (its link is the same)");
  ok(W.actionsHash(W.playOut(tracked).st.actions) === W.actionsHash(W.playOut(W.fromQuery(t5)).st.actions), "and it plays the same game as without them");
  ok(W.isTracking("utm_campaign") && W.isTracking("fbclid") && !W.isTracking("utm") && !W.isTracking("set"), "utm_ is a prefix; utm alone and real fields are not tracking");
  // The turn field (brief 012-2 §6): where watching starts; never part of the game.
  const at = W.fromQuery(t5 + "&t=3");
  ok(at.t === 3 && W.problem(at) === null && /&t=3$/.test(W.toQuery(at)), "t=3 reads as turn 3 and round-trips in the link");
  ok(!/[?&]t=/.test(W.toQuery(W.fromQuery(t5))), "a link without t= gets none");
  ok(W.actionsHash(W.playOut(at).st.actions) === W.actionsHash(W.playOut(W.fromQuery(t5)).st.actions), "t= doesn't change the game");
}

console.log(`${n} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);

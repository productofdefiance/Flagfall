// @test job=brains quick=1 release=1 night=1
// Brain 17 checks (Brief 060, Breakaway weave): Brain 16 plus one setting, cav.weaveTaps, at 1. With weaveTaps 0 on v3.15
// it plays Brain 16 game for game; on v3.14 (no weave) it plays Brain 16 at any value; at 5v5 (no riders) on v3.15 it
// plays Brain 16 too. A watch link carries the setting.
// node tests/test_brain17.js [games, default 1]
const W = require("../watch.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = require("../brain.js");
const V315 = PRESETS.find((p) => p.id === "v3.15"), V314 = PRESETS.find((p) => p.id === "v3.14");
const B16 = DEFAULT_BRAINS.brain16, B17 = DEFAULT_BRAINS.brain17;
const games = process.argv[2] === undefined ? 1 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const clone = (b) => JSON.parse(JSON.stringify(b));

// ---- 1. What Brain 17 is
ok(B17 && B17.id === "brain17" && B17.name === "Brain 17 (Breakaway weave)" && B17.note, "Brain 17 exists with its name and note");
ok(B17.cav.weaveTaps === 1, "Brain 17 ships with weaveTaps 1");
{ const back = clone(B17); back.id = B16.id; back.name = B16.name; back.note = B16.note; delete back.cav.weaveTaps; delete back.model.quickDrawBrace; delete back.perFormat[5].quickDrawBrace;   // quickDrawBrace: Brief 069, read only on rule sets with Quick Draw (test_v318.js)
  ok(JSON.stringify(back) === JSON.stringify(B16), "Brain 17 differs from Brain 16 only in id, name, note, weaveTaps and quickDrawBrace (its 5v5 value included)"); }
ok(!("weaveTaps" in B16.cav), "Brain 16 has no weaveTaps (frozen)");
ok(B17.cav.breakGuess === B16.cav.breakGuess, `breakGuess keeps Brain 16's value until a screen moves it (${B17.cav.breakGuess})`);
ok(BRAIN_LABELS["cav.weaveTaps"] && BRAIN_LABELS["cav.weaveTaps"][0] && BRAIN_LABELS["cav.weaveTaps"][1], "weaveTaps has its settings line");
{ const r = W.brainFromSpec("brain17:weaveTaps=0");
  ok(r.brain.cav.weaveTaps === 0 && r.mods === "weaveTaps=0", "a watch link carries weaveTaps (n=brain17:weaveTaps=0)");
  const link = W.fromQuery(W.toQuery({ rules: V315.id, format: "s9", n: "brain17:weaveTaps=0", s: "brain17", seed: "AAAA-BBBB-CCCC" }));
  ok(link.n === "brain17:weaveTaps=0" && link.s === "brain17" && W.problem(link) === null, `... and it survives a round trip through the link (${link.n})`); }

// ---- 2. Game for game
const h = (spec) => W.actionsHash(W.playOut(Object.assign({ mixN: "default", mixS: "default", first: "coin" }, spec)).st.actions);
for (let g = 0; g < Math.max(1, games); g++) {
  const seed = W.seedFrom(rng("b17-same-s9", g));
  const a = h({ seed, format: "s9", rules: V315.id, n: "brain16", s: "brain16" }), b = h({ seed, format: "s9", rules: V315.id, n: "brain17:weaveTaps=0", s: "brain17:weaveTaps=0" });
  ok(a === b, `v3.15: Brain 17 with weaveTaps 0 plays Brain 16's 9v9 game ${g} (${a} / ${b})`);
  const c = h({ seed, format: "s9", rules: V314.id, n: "brain16", s: "brain16" }), d = h({ seed, format: "s9", rules: V314.id, n: "brain17", s: "brain17" });
  ok(c === d, `v3.14: Brain 17 plays Brain 16's 9v9 game ${g} (no weave, so weaveTaps is never read) (${c} / ${d})`);
  const s5 = W.seedFrom(rng("b17-same-blitz5", g));
  const e = h({ seed: s5, format: "blitz5", rules: V315.id, n: "brain16", s: "brain16" }), f = h({ seed: s5, format: "blitz5", rules: V315.id, n: "brain17", s: "brain17" });
  ok(e === f, `v3.15 5v5: Brain 17 plays Brain 16's game ${g} (no riders) (${e} / ${f})`);
}

// ---- 3. quickDrawBrace (Brief 069) is never read before v3.18: v3.17 plays the same at 0 and at 3
for (let g = 0; g < Math.max(1, games); g++) {
  const seed = W.seedFrom(rng("b17-quickdraw", g)), run = (q) => h({ seed, format: "s9", rules: "v3.17", n: "brain17:quickDrawBrace=" + q, s: "brain17:quickDrawBrace=" + q });
  const a = run(0), b = run(3);
  ok(a === b, `v3.17: quickDrawBrace changes nothing, game ${g} (${a} / ${b})`);
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Brain 17 checks passed.`);
process.exit(fails ? 1 : 0);

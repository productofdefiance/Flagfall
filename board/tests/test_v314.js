// @test job=rules quick=yes release=yes night=yes
// Rule set v3.14 checks (Brief 050, Game Laws 6.5 as amended 14 Dec, locked by the Editor 17 Dec, without the brake): a banked
// Evade. Rulings 1 to 4: the Evade is lost when the attacked unit is removed (by a friend's attack or a special); a
// waiting unit gives Support (and, with the brake evadeWaitSupport off, doesn't); a waiting unit may only Evade or end
// its turn; the Evade may be split around other units' actions, each step further from where the target stands then
// (a Trample swap moves it). End turn clears waiting Evades. Tackle and set spear cost a later step what they cost an
// immediate one; the zone exception stays the first step's. v3.14 with bankEvade off plays v3.13 game for game; v3.13
// and older are unchanged (another unit acting ends a pending Evade).
// node tests/test_v314.js
const E = require("../engine.js"), Bot = require("../bot.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS } = require("../brain.js");
const byId = (id) => PRESETS.find((p) => p.id === id);
const V314 = byId("v3.14"), V313 = byId("v3.13");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const copy = (o) => JSON.parse(JSON.stringify(o));
const U = (st, id) => E.unitByUid(st, id);
const steady = (st) => () => E.normalDie(st);
const act = (st, a) => E.act(st, a, steady(st));

// ---------------------------------------------------------------- 1. The preset
ok(V314 && V313, "v3.14 and v3.13 are presets");
// Brief 058: which preset is the newest (the new-game default) is checked in test_current.js only
ok(PRESETS.indexOf(V314) === PRESETS.indexOf(V313) + 1 && /^v3\.14 \(\d{4}-\d\d-\d\d\)$/.test(V314.name), `v3.14 follows v3.13, with its date in its name (Brief 050, locked 17 Dec): ${V314.name}`);
ok(V314.switches.evadeWaitSupport === true, "locked without the brake: a waiting unit gives Support");
ok(V314.switches.bankEvade === true && V314.switches.evadeWaitSupport === true, "v3.14 has bankEvade and evadeWaitSupport on");
ok(PRESETS.slice(0, PRESETS.indexOf(V314)).every((p) => !p.switches.bankEvade && p.switches.evadeWaitSupport === undefined), "no preset older than v3.14 has the two switches (newer ones built on it keep them)");
{ const a = copy(V313), b = copy(V314);
  for (const k of ["id", "name", "note"]) { delete a[k]; delete b[k]; }
  delete b.switches.bankEvade; delete b.switches.evadeWaitSupport;
  ok(JSON.stringify(a) === JSON.stringify(b), "v3.14 is v3.13 plus the two switches"); }

// ---------------------------------------------------------------- A position
/** North to move on `rs` (7v7 field unless size), these North and South units, the rest of each side far away on its
    own deploy zone. place: uid -> hex; braced: uids braced. Specials spent unless keep names the unit. */
function setup(rs, lineN, lineS, place, opt) {
  opt = opt || {};
  const L = (a) => a.map(([id, card]) => ({ id, card }));
  const st = E.newMatch(rs, Object.assign({ first: "N", lineups: { N: L(lineN), S: L(lineS) } }, opt.size ? { size: opt.size } : {}));
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in place) U(st, uid).hex = place[uid];
  for (const uid of opt.braced || []) U(st, uid).braced = true;
  for (const u of st.units) if (u.sp && !(opt.keep || []).includes(u.uid)) u.sp = "used";
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  for (const u of st.units) { u.done = false; u.moved = 0; u.stam = E.card(st, u).stamina !== undefined ? E.card(st, u).stamina : st.rs.game.stamina; }
  return st;
}
// Geometry on the 7v7 field: the target T at the centre; the Light Melee on A, a friend on B (both next to T, not next
// to each other), and the hexes the Light Melee may step to are free.
const probe = E.newMatch(V314, { size: 7 }), G = E.fieldOf(probe), T = G.centre;
const ring = G.NBRS[T];
const A = ring[0], B = ring.find((h) => G.dist(h, A) >= 2 && G.dist(h, ring[0]) === 2) || ring[3];
const C = ring.find((h) => h !== A && h !== B && G.dist(h, A) >= 2 && G.dist(h, B) >= 2);
const LINE_N = [["LM", "LM"], ["HM", "HM"], ["HM2", "HM"], ["LR", "LR"]], LINE_S = [["HM", "HM"], ["HA", "HA"], ["LR", "LR"]];
const base = (rs, opt) => setup(rs, LINE_N, LINE_S, Object.assign({ "N-LM": A, "N-HM": B, "S-HM": T }, (opt && opt.place) || {}), opt);
const further = (st, from, to, tgt) => G.dist(to, tgt) > G.dist(from, tgt);

// ---------------------------------------------------------------- 2. Rulings 3 and 4: other units act first; a split Evade
{
  const st = base(V314);
  let r = act(st, { type: "attack", uid: "N-LM", target: "S-HM" });
  ok(r.ok && U(st, "S-HM").hp > 0 && U(st, "N-LM").evadeFrom === "S-HM" && !U(st, "N-LM").done, `the Light Melee attacked and may evade (${r.error || ""})`);
  // Ruling 2: the friend's attack preview counts the waiting unit's Support
  const pre = E.options(st, "N-HM").attacks.find((a) => a.target === "S-HM");
  ok(pre && pre.detail.supporters.includes("N-LM") && pre.detail.support > 0, `the friend's attack counts the waiting Light Melee's Support (${pre && JSON.stringify(pre.detail.supporters)})`);
  r = act(st, { type: "attack", uid: "N-HM", target: "S-HM" });
  ok(r.ok, `a friend may attack while the Light Melee waits (${r.error || ""})`);
  ok(U(st, "N-LM").evadeFrom === "S-HM" && !U(st, "N-LM").done, "the Evade survives the friend's attack");
  ok(E.options(st, "N-LM").evading === "S-HM" && Object.keys(E.options(st, "N-LM").moves).length > 0, "the waiting unit's options are still its Evade steps");
  // A split Evade: one step, another unit acts, another step
  const o = E.options(st, "N-LM"), one = Object.keys(o.moves).find((h) => o.moves[h].steps === 1 && further(st, A, h, T));
  r = act(st, { type: "move", uid: "N-LM", to: one });
  ok(r.ok && U(st, "N-LM").hex === one && U(st, "N-LM").evadeFrom === "S-HM", `a first Evade step of one hex (${r.error || ""})`);
  ok(U(st, "N-LM").evadeMoved === true, "evadeMoved is set by the first step");
  r = act(st, { type: "move", uid: "N-HM2", to: Object.keys(E.options(st, "N-HM2").moves)[0] });
  ok(r.ok && U(st, "N-LM").evadeFrom === "S-HM" && U(st, "N-LM").evadeMoved === true, "another unit moves; the rest of the Evade waits and evadeMoved is kept");
  const o2 = E.options(st, "N-LM");
  ok(o2.evading && Object.keys(o2.moves).length > 0 && Object.keys(o2.moves).every((h) => G.dist(h, T) > G.dist(one, T)), "the second part steps further from the target again");
  const two = Object.keys(o2.moves)[0];
  r = act(st, { type: "move", uid: "N-LM", to: two });
  ok(r.ok && U(st, "N-LM").hex === two, `the second Evade move (${r.error || ""})`);
  // Ruling 3: while waiting, only Evade or End unit
  const st2 = base(V314, { keep: ["N-LM"] });
  act(st2, { type: "attack", uid: "N-LM", target: "S-HM" });
  for (const a of [{ type: "attack", uid: "N-LM", target: "S-HM" }, { type: "brace", uid: "N-LM" }, { type: "pull", uid: "N-LM" }, { type: "warmup", uid: "N-LM" },
    { type: "special", uid: "N-LM", target: "S-HM" }, { type: "swap", uid: "N-HM", with: "N-LM" }, { type: "swap", uid: "N-LM", with: "N-HM" }]) {
    const s = E.clone(st2), rr = E.act(s, a, steady(s));
    ok(!rr.ok, `a waiting unit may not ${a.type}${a.with ? " (" + a.uid + " with " + a.with + ")" : ""} (${rr.error || "allowed"})`);
  }
  { const s = E.clone(st2); U(s, "N-LM").sp = "charged"; const rr = E.act(s, { type: "special", uid: "N-LM", target: "S-HM" }, steady(s)); ok(!rr.ok, "nor fire a charged special"); }
  const br = E.blockReasons(st2, "N-LM");
  ok(/may only evade or end/.test(br.attack) && /may only evade or end/.test(br.brace), "its buttons say it may only evade or end");
  // End turn clears every waiting Evade
  r = act(st2, { type: "end" });
  ok(r.ok && U(st2, "N-LM").evadeFrom === null, "End turn clears the waiting Evade");
  ok(st2.toMove === "S" && !E.options(st2, "N-LM").evading, "and it is gone on the enemy's turn");
  // End unit ends it too
  const st3 = base(V314); act(st3, { type: "attack", uid: "N-LM", target: "S-HM" });
  r = act(st3, { type: "done", uid: "N-LM" });
  ok(r.ok && U(st3, "N-LM").done && !U(st3, "N-LM").evadeFrom, "End unit ends the Evade");
}

// ---------------------------------------------------------------- 3. Ruling 1: the target removed
{
  // by a friend's attack
  const st = base(V314);
  act(st, { type: "attack", uid: "N-LM", target: "S-HM" });
  U(st, "S-HM").hp = 0.5;
  const r = act(st, { type: "attack", uid: "N-HM", target: "S-HM" });
  ok(r.ok && U(st, "S-HM").hp <= 0, "the friend's attack removes the target");
  ok(U(st, "N-LM").evadeFrom === null && U(st, "N-LM").done === true, "the waiting Evade is lost and the Light Melee's turn ends (as after a kill)");
  ok(st.log.some((l) => /N?LM's Evade is lost/.test(l.text)), "the log says the Evade is lost");
  ok(!E.options(st, "N-LM").evading && Object.keys(E.options(st, "N-LM").moves).length === 0 && E.options(st, "N-LM").attacks.length === 0, "it has no moves or attacks left");
  // by a friend's special (Arc Hit)
  const s2 = base(V314, { keep: ["N-HM"] });
  act(s2, { type: "attack", uid: "N-LM", target: "S-HM" });
  U(s2, "N-HM").sp = "charged"; U(s2, "S-HM").hp = 0.5;
  const r2 = act(s2, { type: "special", uid: "N-HM", target: "S-HM" });
  ok(r2.ok && U(s2, "S-HM").hp <= 0, `a friend's special removes the target (${r2.error || ""})`);
  ok(U(s2, "N-LM").evadeFrom === null && U(s2, "N-LM").done === true, "the Evade is lost after a special too");
  // a part-taken Evade is lost the same way
  const s3 = base(V314);
  act(s3, { type: "attack", uid: "N-LM", target: "S-HM" });
  const o = E.options(s3, "N-LM"), one = Object.keys(o.moves).find((h) => o.moves[h].steps === 1);
  act(s3, { type: "move", uid: "N-LM", to: one });
  U(s3, "S-HM").hp = 0.5; act(s3, { type: "attack", uid: "N-HM", target: "S-HM" });
  ok(U(s3, "S-HM").hp <= 0 && U(s3, "N-LM").evadeFrom === null && U(s3, "N-LM").done, "an Evade part-way through is lost, the part not taken included");
  // the attacker's own kill: no Evade (3.6, unchanged)
  const s4 = base(V314); U(s4, "S-HM").hp = 0.5;
  act(s4, { type: "attack", uid: "N-LM", target: "S-HM" });
  ok(U(s4, "S-HM").hp <= 0 && !U(s4, "N-LM").evadeFrom && U(s4, "N-LM").done, "no Evade after the attacker's own kill");
}

// ---------------------------------------------------------------- 4. Ruling 2's brake (evadeWaitSupport off)
{
  const brake = copy(V314); brake.switches.evadeWaitSupport = false;
  const st = base(brake);
  act(st, { type: "attack", uid: "N-LM", target: "S-HM" });
  const pre = E.options(st, "N-HM").attacks.find((a) => a.target === "S-HM");
  ok(pre && !pre.detail.supporters.includes("N-LM") && pre.detail.support === 0, `brake: a waiting unit gives no Support (${pre && JSON.stringify(pre.detail)})`);
  act(st, { type: "done", uid: "N-LM" });
  const pre2 = E.options(st, "N-HM").attacks.find((a) => a.target === "S-HM");
  ok(pre2 && pre2.detail.supporters.includes("N-LM"), "brake: once it ends its turn there, it gives Support again");
  // without the brake: Support from where it stands part-way through a split Evade
  const s2 = base(V314);
  act(s2, { type: "attack", uid: "N-LM", target: "S-HM" });
  // a first step that keeps it next to the target is impossible (every step goes further), so Support part-way comes
  // from a second target: the Light Melee steps next to another enemy's hex and supports an attack on it.
  const o = E.options(s2, "N-LM"), keep = Object.keys(o.moves).filter((h) => o.moves[h].steps === 1);
  ok(keep.length > 0, "the Light Melee has one-hex Evade steps");
  const h1 = keep[0], other = G.NBRS[h1].find((h) => G.dist(h, T) >= 2 && !E.alive(s2).some((u) => u.hex === h) && G.NBRS[h].some((x) => G.dist(x, h1) === 2 && !E.alive(s2).some((u) => u.hex === x)));
  act(s2, { type: "move", uid: "N-LM", to: h1 });
  U(s2, "S-LR").hex = other;
  const fh = G.NBRS[other].find((h) => h !== h1 && !E.alive(s2).some((u) => u.hex === h));
  U(s2, "N-HM2").hex = fh;
  const pre3 = E.options(s2, "N-HM2").attacks.find((a) => a.target === "S-LR");
  ok(pre3 && pre3.detail.supporters.includes("N-LM"), "it gives Support from a hex part-way through its Evade");
}

// ---------------------------------------------------------------- 5. Ruling 4: steps measured from where the target stands now (Trample)
{
  const LN = [["LM", "LM"], ["HM", "HM"], ["HM2", "HM"]], LS = [["HC", "HC"], ["HA", "HA"]];
  // A friend's attack sets off the Trample (the Light Melee's own attack didn't: the HC braces after it, a fixture)
  const st = setup(V314, LN, LS, { "N-LM": A, "N-HM": B, "S-HC": T }, { size: 7 });
  let r = act(st, { type: "attack", uid: "N-LM", target: "S-HC" });
  ok(r.ok && U(st, "N-LM").evadeFrom === "S-HC", "the Light Melee attacks the Heavy Cavalry and may evade");
  U(st, "S-HC").braced = true; U(st, "S-HC").trampleUsed = false;
  r = act(st, { type: "attack", uid: "N-HM", target: "S-HC" });
  ok(r.ok && U(st, "S-HC").hex === B && U(st, "N-HM").hex === T, `the friend's attack sets off the Trample: they swap (${U(st, "S-HC").hex})`);
  const mv = Object.keys(E.options(st, "N-LM").moves);
  ok(mv.length > 0 && mv.every((h) => G.dist(h, B) > G.dist(A, B)), "the Evade's steps now go away from the Heavy Cavalry's new hex");
  ok(U(st, "N-LM").evadeFrom === "S-HC", "the Evade is kept");
  // The attacker's own attack sets off the Trample: no movement used, steps away from the HC's new hex (its old one)
  const s2 = setup(V314, LN, LS, { "N-LM": A, "N-HM": B, "S-HC": T }, { size: 7, braced: ["S-HC"] });
  r = act(s2, { type: "attack", uid: "N-LM", target: "S-HC" });
  ok(r.ok && U(s2, "N-LM").hex === T && U(s2, "S-HC").hex === A && U(s2, "N-LM").moved === 0, "its own attack's Trample swaps it, using none of its movement");
  const mv2 = Object.keys(E.options(s2, "N-LM").moves);
  ok(U(s2, "N-LM").hp <= 0 || (mv2.length > 0 && mv2.every((h) => G.dist(h, A) > G.dist(T, A))), "and its Evade steps away from the Heavy Cavalry's new hex");
}

// ---------------------------------------------------------------- 6. Tackle, set spear and the zone exception on a later step
{
  // Tackle: the Heavy Melee target tackles; the step away costs the same later as at once
  const st = base(V314);
  act(st, { type: "attack", uid: "N-LM", target: "S-HM" });
  const now = E.clone(st), later = E.clone(st);
  act(later, { type: "move", uid: "N-HM2", to: Object.keys(E.options(later, "N-HM2").moves)[0] });
  const mNow = E.options(now, "N-LM").moves, mLater = E.options(later, "N-LM").moves;
  ok(JSON.stringify(mNow) === JSON.stringify(mLater), "the Evade's steps and their costs (tackle included) are the same after another unit acted");
  const h = Object.keys(mNow)[0];
  act(now, { type: "move", uid: "N-LM", to: h }); act(later, { type: "move", uid: "N-LM", to: h });
  ok(U(now, "N-LM").stam === U(later, "N-LM").stam && U(now, "N-LM").moved === U(later, "N-LM").moved && U(now, "N-LM").tackled === U(later, "N-LM").tackled, "tackle costs a later step what it costs an immediate one");
  // Set spear: a braced Heavy Anti-Cavalry next to the step's hex
  const s2 = base(V314);
  act(s2, { type: "attack", uid: "N-LM", target: "S-HM" });
  const steps = Object.keys(E.options(s2, "N-LM").moves), dest = steps.find((x) => G.NBRS[x].some((y) => G.dist(y, T) >= 2 && !E.alive(s2).some((u) => u.hex === y) && !steps.includes(y)));
  const spot = G.NBRS[dest].find((y) => G.dist(y, T) >= 2 && !E.alive(s2).some((u) => u.hex === y) && !steps.includes(y));
  U(s2, "S-HA").hex = spot; U(s2, "S-HA").braced = true; U(s2, "S-HA").spikeUsed = false;
  const a1 = E.clone(s2), a2 = E.clone(s2);
  act(a2, { type: "move", uid: "N-HM2", to: Object.keys(E.options(a2, "N-HM2").moves)[0] });
  const r1 = act(a1, { type: "move", uid: "N-LM", to: dest }), r2 = act(a2, { type: "move", uid: "N-LM", to: dest });
  ok(r1.ok && r2.ok && U(a1, "N-LM").hp === U(a2, "N-LM").hp && U(a1, "N-LM").hex === U(a2, "N-LM").hex, `set spear hits a later step as it hits an immediate one (HP ${U(a1, "N-LM").hp} / ${U(a2, "N-LM").hp})`);
  ok(U(a1, "N-LM").hp < U(s2, "N-LM").hp || U(a1, "N-LM").hex !== dest, "and it did hit (or stop) the step");
  // The zone exception is the first step's only: evadeMoved keeps its meaning across split moves
  const s3 = base(V314);
  act(s3, { type: "attack", uid: "N-LM", target: "S-HM" });
  ok(!U(s3, "N-LM").evadeMoved, "before any step, the first-step zone exception applies");
  const one = Object.keys(E.options(s3, "N-LM").moves).find((x) => E.options(s3, "N-LM").moves[x].steps === 1);
  act(s3, { type: "move", uid: "N-LM", to: one });
  act(s3, { type: "move", uid: "N-HM2", to: Object.keys(E.options(s3, "N-HM2").moves)[0] });
  ok(U(s3, "N-LM").evadeMoved === true, "after the first step (and another unit acting) it no longer applies");
}

// ---------------------------------------------------------------- 7. 1.16: a held Evade with no legal step leaves End unit only
{
  const st = base(V314);
  act(st, { type: "attack", uid: "N-LM", target: "S-HM" });
  U(st, "N-LM").stam = 0;
  const o = E.options(st, "N-LM");
  ok(o.evading && Object.keys(o.moves).length === 0 && o.attacks.length === 0 && !o.brace && !o.pull, "no legal step: no moves, attacks, brace or pull");
  act(st, { type: "move", uid: "N-HM2", to: Object.keys(E.options(st, "N-HM2").moves)[0] });
  ok(E.options(st, "N-LM").evading && act(E.clone(st), { type: "done", uid: "N-LM" }).ok, "it still waits after another unit acts, and may End unit");
}

// ---------------------------------------------------------------- 8. Older rule sets unchanged
{
  for (const rs of [V313, byId("v3.3")]) {
    const st = base(rs);
    act(st, { type: "attack", uid: "N-LM", target: "S-HM" });
    ok(U(st, "N-LM").evadeFrom === "S-HM", `${rs.id}: the Light Melee may evade`);
    const r = act(st, { type: "attack", uid: "N-HM", target: "S-HM" });
    ok(r.ok && U(st, "N-LM").evadeFrom === null && U(st, "N-LM").done, `${rs.id}: another unit acting ends the Evade (as before)`);
  }
  const off = copy(V314); off.switches.bankEvade = false;
  const st = base(off);
  act(st, { type: "attack", uid: "N-LM", target: "S-HM" }); act(st, { type: "attack", uid: "N-HM", target: "S-HM" });
  ok(U(st, "N-LM").evadeFrom === null && U(st, "N-LM").done, "v3.14 with bankEvade off: another unit acting ends the Evade");
}

// ---------------------------------------------------------------- 9. v3.14 with bankEvade off plays v3.13 game for game
{
  const games = +(process.argv[2] || 2);
  const off = copy(V314); off.switches.bankEvade = false;
  const play = (rs, size, g, brain) => {
    const codes = size === 5 ? ["HM", "HM", "HA", "LM", "LR"] : size === 7 ? ["HM", "HM", "LM", "HR", "LR", "HA", "LA"] : rs.lineups[size];
    const k = {}; const line = codes.map((c) => { k[c] = (k[c] || 0) + 1; return { id: k[c] === 1 ? c : c + k[c], card: c }; });
    const rnd = E.seededRandom(`v314-off-${size}-${g}`), B = DEFAULT_BRAINS[brain], first = g % 2 ? "S" : "N";
    const st = E.newMatch(rs, { first, lineups: { N: line, S: line }, size });
    for (const t of [first, E.foeOf(first)]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) });
    let i = 0;
    while (st.phase === "play" && i++ < 6000) { const a = Bot.chooseAction(st, B, rnd).action; const r = E.act(st, a, () => E.rollWith(st, rnd)); if (!r.ok) E.act(st, { type: "end" }); }
    return JSON.stringify(st.log) + JSON.stringify(st.actions) + JSON.stringify(st.result);
  };
  for (const size of [5, 7, 9]) for (let g = 0; g < games; g++)
    ok(play(off, size, g, "brain13") === play(V313, size, g, "brain13"), `v3.14 with bankEvade off = v3.13 (${size}v${size}, game ${g}, Brain 13)`);
}

console.log(`v3.14 (banked Evade): ${n - fails}/${n} checks passed`);
if (fails) process.exit(1);

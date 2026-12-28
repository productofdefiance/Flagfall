// @test job=invariants quick=30 release=100 night=100
// Impossible-state check on the newest preset (Brief 002, F17). Follows the last entry in PRESETS automatically.
// Plays seeded bot games and fails on anything redteam/invariants.js looks for: two units on one hex, HP outside
// its range, a unit off the field or on the enemy flag, negative Stamina or Command, a flag out of range, a refused
// bot action, a bot error, a game with no result, or a refused action that changes the match.
// node tests/test_invariants.js [games, default 30]
const E = require("../engine.js"), Bot = require("../bot.js");
const { PRESETS } = require("../data.js"); const { DEFAULT_BRAINS } = require("../brain.js");
const rs = JSON.parse(JSON.stringify(PRESETS[PRESETS.length - 1]));
const rnd = require("./rng.js")(`invariants:${rs.id}`, 0);
const games = +(process.argv[2] || 30), EPS = 1e-9;
const isHalf = (x) => Math.abs(x * 2 - Math.round(x * 2)) < EPS;
const mk = (codes) => { const n = {}; return codes.filter((c) => rs.cards[c]).map((c) => { n[c] = (n[c] || 0) + 1; return { id: n[c] === 1 ? c : c + n[c], card: c }; }); };
const lines = [["HM", "HM", "LM", "HR", "LR", "HA", "LA"], ["LM", "LM", "LR", "LR", "LR", "LA", "LA"], ["HM", "HM", "HM", "HR", "HR", "HA", "HA"], ["HA", "HA", "HA", "LA", "LA", "LM", "HR"]];
const problems = []; let actions = 0, refused = 0, botErrors = 0, warmups = 0, specials = 0;
const bad = (g, msg) => { if (problems.length < 200) problems.push(`game ${g}: ${msg}`); };
for (let g = 0; g < games; g++) {
  const first = g % 2 ? "S" : "N";
  const st = E.newMatch(rs, { first, lineups: { N: mk(lines[g % 4]), S: mk(lines[(g + 1) % 4]) } });
  // Brief 011: every third game is the default brain (Brain 5) on both sides, so a rule set with specials has them played.
  const B = g % 3 === 2 && DEFAULT_BRAINS.brain5 ? { N: DEFAULT_BRAINS.brain5, S: DEFAULT_BRAINS.brain5 } : { N: DEFAULT_BRAINS.kitB, S: g % 3 ? DEFAULT_BRAINS.standard : DEFAULT_BRAINS.easy };
  for (const t of [first, E.foeOf(first)]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B[t], rnd) });
  let n = 0;
  while (st.phase === "play" && n++ < 6000) {
    let a;
    try { a = Bot.chooseAction(st, B[st.toMove], rnd).action; } catch (e) { botErrors++; bad(g, "bot threw: " + e.message); a = { type: "end" }; }
    const r = E.act(st, a, () => E.rollWith(st, rnd)); actions++;
    if (r.ok && a.type === "warmup") warmups++;
    if (r.ok && a.type === "special") specials++;
    if (!r.ok) { refused++; bad(g, "engine refused a bot action: " + JSON.stringify(a) + " " + r.error); E.act(st, { type: "end" }); }
    const al = E.alive(st), hexes = al.map((u) => u.hex);
    if (new Set(hexes).size !== hexes.length) bad(g, "two units on one hex");
    for (const u of al) {
      if (u.hp > u.maxHp + EPS) bad(g, `${u.uid} HP ${u.hp} above its maximum ${u.maxHp}`);
      // A holder may show 0 while its pool is down to the last half point: by design (v3.1) the flag keeps that half
      // point on screen (poolSplit). Any other living unit must show at least 0.5. See FLAGS.md F21.
      const lastHalf = E.isHolder(st, u) && Math.abs(E.poolSplit(st, u.team).pool - 0.5) < EPS;
      if (!isHalf(E.hpShown(st, u)) || (E.hpShown(st, u) < 0.5 - EPS && !lastHalf)) bad(g, `${u.uid} shows HP ${E.hpShown(st, u)}`);
      if (!E.isHolder(st, u) && (!isHalf(u.hp) || u.hp < 0.5 - EPS)) bad(g, `${u.uid} HP ${u.hp} is not a whole half point`);
      if (!E.fieldOf(st).CELLSET.has(u.hex)) bad(g, `${u.uid} off the field`);
      if (u.hex === E.fieldOf(st).FLAG[E.foeOf(u.team)]) bad(g, `${u.uid} on the enemy flag`);
      if (u.stam < -EPS) bad(g, `${u.uid} negative Stamina`);
      // Specials (Brief 011): a known state, only on cards that have one, and a warmed-up unit never attacked that turn
      if (u.sp !== undefined && !["unused", "warm", "charged", "used"].includes(u.sp)) bad(g, `${u.uid} special state ${u.sp}`);
      if (u.sp !== undefined && !E.specialOf(st, u)) bad(g, `${u.uid} has a special state without a special`);
      if (u.sp === "warm" && u.attackedThis && u.team === st.toMove) bad(g, `${u.uid} warmed up and attacked in one turn`);
      if (u.sp === "charged" && u.team !== st.toMove) bad(g, `${u.uid} still charged on the enemy's turn (it should have lapsed)`);
    }
    if (st.cmd < -EPS) bad(g, "negative Command");
    for (const t of ["N", "S"]) if (st.pole[t] < -EPS || st.pole[t] > rs.game.poleHP + EPS) bad(g, `flag damage out of range: ${st.pole[t]}`);
  }
  if (!st.result) bad(g, "no result");
}
// Brief 012: v3.11's Cavalry formats. Legal 9v9 and 13v13 lineups (the defaults, Cavalry-heavy, Cavalry only, mixed
// foot), with size; Brain 11 plays a share. Extra invariants: no mounted unit on a flag hex; no vault over a closed hex;
// no unit Pursued twice a turn; at most one Trample per action; every Charge ride offered can be fired; no unit starts
// its turn below the Stamina floor. The 9v9 game count is a third of the 7v7 count (at least 4), 13v13 a sixth (at least 2).
const cav = { 9: 0, 13: 0 };
if (Object.values(rs.cards).some((c) => c.mounted)) {
  const SQ = require("../squad.js");
  const L9 = [rs.lineups[9], ["HC", "HC", "LC", "HM", "HA", "HR"], ["HC", "HC", "LC", "LC", "HA"], ["HM", "LM", "LM", "HR", "LR", "HA", "LA", "HC"]];
  const L13 = [rs.lineups[13], ["HC", "HC", "LC", "LC", "HM", "HM", "HA", "HR", "LR"], ["HC", "HC", "HC", "LC", "LC", "LC", "LA"]];
  // Brief 055: with riders at 1.5 UC (game.riderUC) these leave room; top each up with Heavy Melee while a unit fits.
  // On a rule set with 2-UC riders every lineup is already full and stays exactly as it was.
  const topUp = (L, size) => { const out = L.slice(); while (SQ.checkLineup(rs, size, mk(out), "open").room) out.push("HM"); return out; };
  for (let i = 0; i < L9.length; i++) L9[i] = topUp(L9[i], 9);
  for (let i = 0; i < L13.length; i++) L13[i] = topUp(L13[i], 13);
  const brains = [DEFAULT_BRAINS.brain11, DEFAULT_BRAINS.kitB, DEFAULT_BRAINS.standard, DEFAULT_BRAINS.brain8].filter(Boolean);
  for (const size of [9, 13]) {
    const n = Math.max(size === 9 ? 4 : 2, Math.floor(games / (size === 9 ? 3 : 4))), pool = size === 9 ? L9 : L13;
    for (let g = 0; g < n; g++) {
      const lnN = mk(pool[g % pool.length]), lnS = mk(pool[(g + 1) % pool.length]);
      for (const ln of [lnN, lnS]) { const c = SQ.checkLineup(rs, size, ln, "open"); if (!(c.status === "ok" || (c.status === "short" && !c.room))) bad(`${size}v${size} ${g}`, "test lineup not legal and full: " + (c.reason || c.used + " UC")); }
      const first = g % 2 ? "S" : "N", Bn = brains[g % brains.length], Bs = brains[(g + (g % 2)) % brains.length];
      const B = { N: Bn, S: g % 3 === 0 ? DEFAULT_BRAINS.brain11 || Bs : Bs };
      const st = E.newMatch(rs, { first, size, lineups: { N: lnN, S: lnS } }), G = E.fieldOf(st), tag = `${size}v${size} game ${g}`;
      for (const t of [first, E.foeOf(first)]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B[t], rnd) });
      let k = 0;
      while (st.phase === "play" && k++ < 9000) {
        let a;
        try { a = Bot.chooseAction(st, B[st.toMove], rnd).action; } catch (e) { botErrors++; bad(tag, "bot threw: " + e.message); a = { type: "end" }; }
        const u = a.uid ? E.unitByUid(st, a.uid) : null, rider = u && E.card(st, u).mounted;
        if (a.type === "move" && rider) {   // no vault over a closed hex: Anti-Cavalry, Cavalry, or an occupied hex in a live spear's ring
          const r = E.route(st, a.uid, a.to), ring = new Set();
          for (const e of E.alive(st)) if (e.team !== u.team && e.braced && E.card(st, e).brace === "spike" && !e.spikeUsed) for (const h of G.NBRS[e.hex]) ring.add(h);
          for (const h of (r && r.vaulted) || []) { const x = E.alive(st).find((y) => y.hex === h); if (!x || E.card(st, x).mounted || /anticav/i.test(E.card(st, x).icon) || ring.has(h)) bad(tag, `${a.uid} vaults closed hex ${h}`); }
        }
        if (u && u.sp === "charged" && E.specialOf(st, u) === "charge" && !u.done && !u.braced && !u.attackedThis) {   // every ride offered can be fired
          const o = E.options(st, a.uid);
          for (const ride of (o.special && o.special.rides) || []) for (const t of ride.targets) {
            const s2 = E.clone(st); if (!E.act(s2, { type: "special", uid: a.uid, from: ride.from, target: t.target }).ok) bad(tag, `Charge offered from ${ride.from} at ${t.target} but refused`);
          }
        }
        const n0 = st.log.length, side = st.toMove;
        const r = E.act(st, a, () => E.rollWith(st, rnd)); actions++;
        if (r.ok && a.type === "special") specials++;
        if (!r.ok) { refused++; bad(tag, "engine refused a bot action: " + JSON.stringify(a) + " " + r.error); E.act(st, { type: "end" }); }
        const text = st.log.slice(n0).map((x) => x.text).join(" | ");
        if ((text.match(/ tramples /g) || []).length > 1) bad(tag, "two Tramples in one action: " + text);
        if (a.type === "end" && st.phase === "play") for (const x of E.alive(st).filter((y) => y.team === st.toMove)) if (x.stam < Math.min(E.baseStamina(st, x), E.staminaFloor(st)) - EPS) bad(tag, `${x.uid} starts its turn on ${x.stam}, below the floor`);
        const al = E.alive(st), hexes = al.map((x) => x.hex);
        if (new Set(hexes).size !== hexes.length) bad(tag, "two units on one hex");
        for (const x of al) {
          if (E.card(st, x).mounted && G.onFlag(x.hex)) bad(tag, `${x.uid} (mounted) on a flag hex`);
          if (!E.isHolder(st, x) && (!isHalf(x.hp) || x.hp < 0.5 - EPS)) bad(tag, `${x.uid} HP ${x.hp} is not a whole half point`);
          if (x.stam < -EPS) bad(tag, `${x.uid} negative Stamina`);
          if (!G.CELLSET.has(x.hex)) bad(tag, `${x.uid} off the field`);
        }
        if (st.cmd < -EPS) bad(tag, "negative Command");
        void side;
      }
      // No unit Pursued twice in one turn (count the log's Pursuit lines per turn, side and unit).
      const seen = {};
      for (const x of st.log) for (const m of x.text.matchAll(/\) pursues (\S+) (?:for|\()/g)) { const key = `${x.turn}|${x.team}|${m[1]}`; seen[key] = (seen[key] || 0) + 1; if (seen[key] > 1) bad(tag, `${m[1]} Pursued twice on turn ${x.turn}`); }
      if (!st.result) bad(tag, "no result");
      cav[size]++;
    }
  }
}
// Brief 041 (v3.12, arcEmptyCentre): Brain 11 against itself at 7v7 and 9v9. Before every action, each charged Arc Hit of
// the side to move fires at every hex centre the engine offers, on a copy: none may be refused, no friend of the Heavy
// Melee loses HP, at most one reaction fires, and the Heavy Melee stays on its hex (only a Trample's swap moves it). The
// bot's own Arc Hits are checked the same way.
const arc = { games: 0, centres: 0, fired: 0 };
if (rs.switches.arcEmptyCentre && DEFAULT_BRAINS.brain11) {
  const B11 = DEFAULT_BRAINS.brain11;
  const L9a = rs.lineups && rs.lineups[9] ? [rs.lineups[9], ["HM", "HM", "HC", "LC", "HA", "HR"]] : [];
  const runs = [];
  for (let g = 0; g < Math.max(2, Math.floor(games / 10)); g++) runs.push({ size: 7, N: lines[g % 4], S: lines[(g + 2) % 4], g });
  for (let g = 0; g < Math.max(1, Math.floor(games / 20)) && L9a.length; g++) runs.push({ size: 9, N: L9a[g % 2], S: L9a[(g + 1) % 2], g });
  /** One Arc Hit (`a`) on `st`, checked; returns the act's result. */
  const checkArc = (st, a, tag) => {
    const u = E.unitByUid(st, a.uid), hex0 = u.hex, n0 = st.log.length;
    const friends = E.alive(st).filter((f) => f.team === u.team && f !== u).map((f) => [f, E.effHp(st, f)]);
    const r = E.act(st, a, () => E.rollWith(st, rnd));
    if (!r.ok) return r;
    const text = st.log.slice(n0).map((x) => x.text).join(" | ");
    for (const [f, hp] of friends) if (E.effHp(st, f) < hp - EPS) bad(tag, `Arc Hit hurt a friend ${f.uid}: ${text}`);
    if ((text.match(/ parries for | tramples /g) || []).length > 1) bad(tag, "two reactions to one Arc Hit: " + text);
    if (u.hp > 0 && u.hex !== hex0 && !/they swap/.test(text)) bad(tag, "an Arc Hit took a hex: " + text);
    return r;
  };
  for (const run of runs) {
    const first = run.g % 2 ? "S" : "N", tag = `arc ${run.size}v${run.size} game ${run.g}`;
    const st = E.newMatch(rs, { first, size: run.size, lineups: { N: mk(run.N), S: mk(run.S) } });
    for (const t of [first, E.foeOf(first)]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B11, rnd) });
    let k = 0;
    while (st.phase === "play" && k++ < 9000) {
      for (const u of E.alive(st)) {
        if (u.team !== st.toMove || u.sp !== "charged" || E.specialOf(st, u) !== "arcHit") continue;
        const o = E.options(st, u.uid);
        for (const c of (o.special && o.special.centres) || []) {
          arc.centres++;
          const s2 = E.clone(st), r = checkArc(s2, { type: "special", uid: u.uid, centre: c.centre }, tag);
          if (!r.ok) bad(tag, `hex centre ${c.centre} offered to ${u.uid} but refused: ${r.error}`);
          else for (const h of c.hits) { const x = E.unitByUid(s2, h.uid), x0 = E.unitByUid(st, h.uid); if (Math.abs(E.effHp(s2, x) - Math.max(0, E.effHp(st, x0) - h.dmg)) > EPS && x.hp > 0) bad(tag, `preview ${h.dmg} on ${h.uid} not dealt`); }
        }
      }
      let a;
      try { a = Bot.chooseAction(st, B11, rnd).action; } catch (e) { botErrors++; bad(tag, "bot threw: " + e.message); a = { type: "end" }; }
      const isArc = a.type === "special" && E.specialOf(st, E.unitByUid(st, a.uid)) === "arcHit";
      const r = isArc ? checkArc(st, a, tag) : E.act(st, a, () => E.rollWith(st, rnd)); actions++;
      if (r.ok && isArc) { specials++; if (a.centre) arc.fired++; }
      if (!r.ok) { refused++; bad(tag, "engine refused a bot action: " + JSON.stringify(a) + " " + r.error); E.act(st, { type: "end" }); }
    }
    if (!st.result) bad(tag, "no result");
    arc.games++;
  }
}
// Night checks (Brief 012): every brain a player can pick plays 1 game per Cavalry format with the squad rule rotating by
// brain, and Brain 11 plays under all six squad rules; each must finish with no illegal action and no bot error.
const night = { games: 0 };
if (games >= 100 && rs.cards && Object.values(rs.cards).some((c) => c && c.mounted)) {
  const W = require("../watch.js"), RULES = ["open", "light", "heavy", "foot", "cavalry", "random"];
  const runs = [];
  Object.keys(DEFAULT_BRAINS).forEach((id, i) => { for (const f of ["s9", "s13"]) runs.push([id, f, RULES[i % RULES.length]]); });
  for (const r of RULES) for (const f of ["s9", "s13"]) runs.push(["brain11", f, r]);
  runs.forEach(([id, format, squad], i) => {
    const tag = `night ${id} ${format} ${squad}`, spec = { rules: rs.id, format, n: id, s: id, first: i % 2 ? "S" : "N", squad, seed: W.seedFrom(require("./rng.js")("invariants-night", i)) };
    const why = W.problem(spec); if (why) { bad(tag, "can't be set up: " + why); return; }
    const { st } = W.playOut(spec, {
      before: (s, c) => { if (/error/i.test(c.reason || "")) { botErrors++; bad(tag, "bot error: " + c.reason); } },
      after: (s, c, r) => { if (!r.ok) { refused++; bad(tag, "engine refused a bot action: " + JSON.stringify(c.action) + " " + r.error); } }
    });
    if (!st.result) bad(tag, "no result");
    night.games++;
  });
}
// A refused action must leave the match exactly as it was.
{ const st = E.newMatch(rs, { first: "N", lineups: { N: mk(["HM", "LM"]), S: mk(["HM", "LM"]) } });
  for (const t of ["N", "S"]) { const z = E.deployZone(st, t).filter((h) => h !== E.fieldOf(st).FLAG[t]), p = {}; let i = 0; for (const u of st.units.filter((x) => x.team === t)) p[u.uid] = z[i++]; E.act(st, { type: "deploy", team: t, placements: p }); }
  const before = JSON.stringify(st);
  for (const a of [{ type: "swap", uid: "N-HM", with: "nope" }, { type: "move", uid: "N-HM", to: "Z9" }, { type: "attack", uid: "N-HM", target: "S-HM" }, { type: "pull", uid: "N-HM" }]) {
    const r = E.act(st, a); if (r.ok || JSON.stringify(st) !== before) bad("restore", "a refused action changed the match: " + JSON.stringify(a));
  }
}
console.log(JSON.stringify({ preset: rs.id, games, games9: cav[9], games13: cav[13], night: night.games, arc, actions, refused, botErrors, warmups, specials, problems: problems.length }));
for (const p of [...new Set(problems)].slice(0, 10)) console.log("FAIL:", p);
process.exit(problems.length ? 1 : 0);

// @test special job=slow (run by the compare job and the release run's hashes job, against an earlier board)
// Engine regression: plays seeded bot-vs-bot games and prints one hash per rule set, covering every log line,
// action and result. Run it against two copies of the board (before and after a change); rule sets that should
// not have changed must print the same hash.
// node tests/regress_engine.js <boardDir> [gamesPerSet] [all] [--part K/N]
// With "all" (Brief 013, for builds that must not change play at all): every preset including the newest, and one
// hash per rule set and brain, for every brain the hashed board has (Brain 5, Kit A–D, Standard, Easy...).
const path = require("path");
// Brief 062: --part K/N hashes only part K of N (see the cut below) and prints a "# part" line first, which
// sims/lab/join_hashes.js reads to put the parts back together. Without it, the output is exactly as before.
const argv = process.argv.slice(2), pi = argv.indexOf("--part"), PART = pi < 0 ? null : argv.splice(pi, 2)[1];
const dir = path.resolve(argv[0] || path.join(__dirname, ".."));
const E = require(path.join(dir, "engine.js")), Bot = require(path.join(dir, "bot.js"));
const { PRESETS, DEFAULT_RULESET } = require(path.join(dir, "data.js")); const { DEFAULT_BRAINS } = require(path.join(dir, "brain.js"));
const crypto = require("crypto");
const games = +(argv[1] || 20), ALL = argv[2] === "all";
// Leaves out only the newest preset (the one a build is adding or still changing). "Newest" is read from the board
// this script sits in, not the board being hashed, so an older board still prints a hash for every preset it has
// and the two outputs can be compared line by line (Brief 002, F18).
const NEWEST = (({ PRESETS: P }) => P[P.length - 1].id)(require(path.join(__dirname, "..", "data.js")));
const sets = [DEFAULT_RULESET, ...PRESETS].filter((r) => ALL || r.id !== NEWEST);
const brains = ["standard", "kitB", "batchC"].filter((b) => DEFAULT_BRAINS[b]);
const runs = [];
for (const base of sets) {
  if (!ALL) runs.push({ base, label: base.id, pick: (g) => brains[g % brains.length] });
  else for (const b of Object.keys(DEFAULT_BRAINS)) runs.push({ base, label: `${base.id} ${b}`, pick: () => b });
}
// Brief 012 §0.6: every preset with mounted cards also gets lines at 9v9 and 13v13 with its default lineups
// (rs.lineups), played by Brain 11 named, 3 games each. New lines, so the old ones still compare, and a later change of
// default brain can't move them. Presets without mounted cards add none.
const mounted = (rs) => Object.values(rs.cards || {}).some((c) => c.mounted === true);
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain11) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain11`, pick: () => "brain11", sizes: [size], games: 3 });
// Brief 043: the same lines for Brain 12 (new lines; the Brain 11 lines above don't move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain12) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain12`, pick: () => "brain12", sizes: [size], games: 3 });
// Brief 049: and for Brain 13 (new lines; none above move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain13) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain13`, pick: () => "brain13", sizes: [size], games: 3 });
// Brief 050: and for Brain 14 (new lines; none above move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain14) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain14`, pick: () => "brain14", sizes: [size], games: 3 });
// Brief 051: and for Brain 15 (new lines; none above move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain15) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain15`, pick: () => "brain15", sizes: [size], games: 3 });
// Brief 059: and for Brain 16 (new lines; none above move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain16) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain16`, pick: () => "brain16", sizes: [size], games: 3 });
// Brief 060: and for Brain 17 (new lines; none above move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain17) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain17`, pick: () => "brain17", sizes: [size], games: 3 });
// Brief 067: and for Brain 18 (new lines; none above move).
for (const base of sets) if (mounted(base) && DEFAULT_BRAINS.brain18) for (const size of [9, 13])
  if (base.lineups && base.lineups[size]) runs.push({ base, label: `${base.id} ${size}v${size} brain18`, pick: () => "brain18", sizes: [size], games: 3 });
// Brief 062: the cut. A run's kind is its label without the rule set ("brain17", "13v13 brain17", or nothing for the
// plain lines). Kind by kind, in list order, its runs are dealt round the parts, starting at the part with the least
// work so far (estimated as games × the squares of the team sizes; a part's own time is in its log). So every kind
// (each brain, each size) is spread evenly, and the slow 13v13 kinds' odd runs go to the lightest parts. Simpler cuts
// bunched: "every N-th run" put all the 13v13 lines in two of four parts, and a golden-ratio cut put each brain's
// lines in one part (21 brains). Each run plays exactly as in a whole run (its own seeds); the "# part" line lists
// the runs a part holds.
function cut(n) {
  const work = (r) => (r.games || games) * (r.sizes || [5, 7]).reduce((a, s) => a + s * s, 0);
  const kinds = new Map(), part = new Array(runs.length), load = new Array(n).fill(0);
  runs.forEach((r, i) => { const q = r.label.slice(r.base.id.length).trim(); if (!kinds.has(q)) kinds.set(q, []); kinds.get(q).push(i); });
  for (const idx of kinds.values()) {
    let p = load.indexOf(Math.min(...load));
    for (const i of idx) { part[i] = p + 1; load[p] += work(runs[i]); p = (p + 1) % n; }
  }
  return part;
}
let mine = runs;
if (PART !== null) {
  const m = /^(\d+)\/(\d+)$/.exec(String(PART)), k = m ? +m[1] : 0, n = m ? +m[2] : 0;
  if (!m || n < 1 || k < 1 || k > n) { console.error(`--part needs K/N with 1 <= K <= N (got ${PART})`); process.exit(2); }
  const part = cut(n), idx = runs.map((r, i) => i).filter((i) => part[i] === k);
  mine = idx.map((i) => runs[i]);
  console.log(`# part ${k}/${n} of ${runs.length} runs:${idx.map((i) => " " + i).join("")}`);
}
for (const { base, label, pick, sizes, games: own } of mine) {
  const t0 = Date.now();
  const h = crypto.createHash("sha256"); let ends = {};
  for (let g = 0; g < (own || games); g++) {
    for (const size of sizes || [5, 7]) {
      const rs = JSON.parse(JSON.stringify(base));
      const codes = size === 5 ? ["HM", "HM", "HA", "LM", "LR"] : size === 7 ? ["HM", "HM", "LM", "HR", "LR", "HA", "LA"] : rs.lineups[size];
      const n = {}; const line = codes.map((c) => { n[c] = (n[c] || 0) + 1; return { id: n[c] === 1 ? c : c + n[c], card: c, fk: false }; });
      if (!rs.switches.noKeeper) line[0].fk = true;
      if (!rs.cards.LA) { line.forEach((l) => { if (!rs.cards[l.card]) l.card = "HM"; }); }
      const rnd = E.seededRandom(`regress-${base.id}-${size}-${g}`);
      const first = g % 2 ? "S" : "N", B = DEFAULT_BRAINS[pick(g)];
      const st = E.newMatch(rs, Object.assign({ first, lineups: { N: line, S: line } }, sizes ? { size } : {}));
      for (const t of [first, E.foeOf(first)]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) });
      let k = 0;
      while (st.phase === "play" && k++ < 6000) { const a = Bot.chooseAction(st, B, rnd).action; const r = E.act(st, a, () => E.rollWith(st, rnd)); if (!r.ok) E.act(st, { type: "end" }); }
      h.update(JSON.stringify(st.log) + JSON.stringify(st.actions) + JSON.stringify(st.result));
      const key = st.result ? st.result.how : "stuck"; ends[key] = (ends[key] || 0) + 1;
    }
  }
  console.log(label.padEnd(ALL || sizes ? 20 : 12), h.digest("hex").slice(0, 16), JSON.stringify(ends));
  if (PART !== null) console.error(`time ${label}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);   // the log only, for resizing
}

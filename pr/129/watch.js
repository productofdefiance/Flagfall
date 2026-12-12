/* Flagfall Arena — watch a Computer vs Computer match from its setup (Brief 008).
   One place that says how the board sets up and plays a bot-vs-bot match from a game seed, so a simulated game and the
   same game opened on the board are the same game. The simulators (sims/lab) play through playOut() below; the board
   opens a "?watch=" link with setupMatch() and then plays it with its own bot loop, which takes the same steps.
   No screen code here, and no rule: it only calls the engine, the bot and the brains. */
(function (root) {
  "use strict";
  const node = typeof module !== "undefined";
  const E = node ? require("./engine.js") : root.GGEngine;
  const Bot = node ? require("./bot.js") : root.GGBot;
  const D = node ? require("./data.js") : root.GGData;
  const BR = node ? require("./brain.js") : root.GGBrain;
  const SQ = node ? require("./squad.js") : root.GGSquad;   // Brief 030: squad rules and the squad checks

  /** The board's formats (app.js uses this list). */
  const FORMATS = [
    { id: "blitz5", label: "5v5 Blitz", size: 5 },
    { id: "std7", label: "7v7", size: 7 },
    { id: "s9", label: "9v9", size: 9, soon: true },
    { id: "s13", label: "13v13", size: 13, soon: true }
  ];
  const formatOf = (id) => FORMATS.find((f) => f.id === id) || FORMATS[1];
  const noKeeper = (rs) => !!(rs.switches && rs.switches.noKeeper);
  /** The bot's lineup until Teams exist: one of each card, plus a Heavy Melee Flagkeeper. 5v5 uses the original five. */
  function balancedCounts(rs, size) {
    const want = size <= 5 ? ["HM", "HA", "LM", "LR"] : ["HM", "LM", "HR", "LR", "HA", "LA"];
    const have = want.filter((c) => rs.cards[c]);
    const slots = noKeeper(rs) ? size : size - 1;   // v3: no keeper slot; any unit may hold the flag
    // Brief 035 (F035-1): counted in UC, skipping a card that would go over the cap. With every card 1 UC this is the
    // old lineup exactly (the first `slots` cards, then the filler).
    const counts = {}, uc = (c) => rs.cards[c].beings || 1;
    let n = 0;
    for (const c of have) { if (n >= slots) break; if (n + uc(c) <= slots) { counts[c] = (counts[c] || 0) + 1; n += uc(c); } }
    const filler = rs.cards.HM ? "HM" : Object.keys(rs.cards)[0];
    while (n + uc(filler) <= slots) { counts[filler] = (counts[filler] || 0) + 1; n += uc(filler); }
    return { keeper: noKeeper(rs) ? null : (rs.cards.HM ? "HM" : Object.keys(rs.cards)[0]), counts };
  }
  /** Lineup in the engine's form: FK first, then each card; repeats get a number (HM, HM2). */
  function toLineup(rs, pick) {
    const out = pick.keeper && !noKeeper(rs) ? [{ id: "FK", card: pick.keeper, fk: true }] : [];
    for (const code of Object.keys(rs.cards)) {
      const n = pick.counts[code] || 0;
      for (let i = 0; i < n; i++) out.push({ id: i === 0 ? code : code + (i + 1), card: code });
    }
    return out;
  }
  /** Card counts for a bot side's mix, as the Teams screen picks them. Heavy and Light fill the slots in turn (HM, HA,
      HR or LM, LA, LR), so 7 gives 3-2-2. Open: the brain's own squad, or the balanced lineup. Random: drawn from the
      seed. Mixed (and anything else): the balanced lineup. */
  function mixCounts(rs, size, mix, seed, team, brain) {
    const noK = noKeeper(rs), slots = noK ? size : size - 1, keeper = noK ? null : (rs.cards.HM ? "HM" : Object.keys(rs.cards)[0]);
    // Brief 012 §0.1: a rule set that names default lineups for this size (rs.lineups[size], a card list) fields them for
    // the mixes default, open and mixed, so the board's computer opponent, a lab order with no mix and the release run
    // play the same squad. Elsewhere default is mixed. No preset before v3.11 has lineups, so they play as before.
    const named = defaultLineup(rs, size);
    if (named && (mix === "default" || mix === "open" || mix === "mixed")) return { keeper: null, counts: named };
    // Brief 035 (F035-1): the cards in turn, counted in UC, skipping a card that would go over the cap. With every card
    // 1 UC this is the old fill exactly (one card per slot, in turn).
    const fill = (order) => {
      const have = order.filter((c) => rs.cards[c]); if (!have.length) return null;
      const counts = {}, uc = (c) => rs.cards[c].beings || 1;
      for (let i = 0, n = 0, idle = 0; n < slots && idle < have.length; i++) { const c = have[i % have.length]; if (n + uc(c) > slots) { idle++; continue; } counts[c] = (counts[c] || 0) + 1; n += uc(c); idle = 0; }
      return { keeper, counts };
    };
    if (mix === "heavy") return fill(["HM", "HA", "HR"]) || balancedCounts(rs, size);
    if (mix === "light") return fill(["LM", "LA", "LR"]) || balancedCounts(rs, size);
    if (mix === "random") {
      // Brief 012 §0.3: only the cards allowed at this size are drawn (mounted units need 9v9 or 13v13). With no mounted
      // card in the rule set nothing is left out, so the draw is exactly the old one for the same seed.
      const r = E.seededRandom((seed || "") + "#team" + team), cards = Object.keys(rs.cards).filter((c) => !SQ.forbidden(rs, c, "open", size)), counts = {};
      // Brief 035: draws until the cap is filled in UC, skipping a card that would go over. With every card 1 UC this is
      // exactly the old draw (one card per slot, same order, same seed).
      const uc = (c) => rs.cards[c].beings || 1, least = Math.min(...cards.map(uc));
      for (let n = 0; n < slots && n + least <= slots;) { const c = cards[Math.floor(r() * cards.length)]; if (n + uc(c) > slots) continue; counts[c] = (counts[c] || 0) + 1; n += uc(c); }
      // A draw of riders only would leave no foot unit to hold the flag: made legal the bot's way (a no-op without mounted cards).
      return SQ.hasMounted(rs) ? SQ.legalise(rs, size, { keeper, counts }, "random") : { keeper, counts };
    }
    if (mix === "open") { const sq = Bot.squadCounts && Bot.squadCounts(rs, size, brain); return sq ? { keeper: null, counts: sq } : balancedCounts(rs, size); }
    return balancedCounts(rs, size);
  }

  /** Brief 012 §0.1: the rule set's default lineup for a size as card counts, or null (no preset before v3.11 has one). */
  function defaultLineup(rs, size) {
    const l = rs && rs.lineups && rs.lineups[size];
    if (!Array.isArray(l) || !l.length || l.some((c) => !rs.cards[c])) return null;
    const counts = {}; for (const c of l) counts[c] = (counts[c] || 0) + 1;
    return counts;
  }
  /** A lineup named as a card list (Brief 012 §0.1: a lab matchup's lineup_a / lineup_b, a link's ln / ls): an array of
      codes or one string with codes separated by spaces, dots or commas. Returns card counts, or null for none. */
  function lineCounts(list) {
    const codes = Array.isArray(list) ? list.map(String) : String(list || "").split(/[\s.,]+/).filter(Boolean);
    if (!codes.length) return null;
    const counts = {}; for (const c of codes) counts[c] = (counts[c] || 0) + 1;
    return counts;
  }
  const lineText = (counts) => (counts ? Object.keys(counts).flatMap((c) => Array(counts[c]).fill(c)).join(".") : null);

  /** Brief 030 §6: the bot's own lineup inside a squad rule. Open, Light only, Heavy only and Random are today's mixes
      (Open, light, heavy, random); Foot only is Open with foot units only; Cavalry only is mounted units in turn with
      one foot unit. Any other id (an old mix: mixed) is the old mix. A bot lineup always fills its cap where the cards'
      UC allow, and is legal under the rule (SQ.legalise never changes a legal one). */
  function squadCounts(rs, size, rule, seed, team, brain) {
    if (rule === "cavalry") return SQ.cavalryCounts(rs, size, brain);
    if (!SQ.isRule(rule)) return mixCounts(rs, size, rule, seed, team, brain);
    const pick = mixCounts(rs, size, rule === "foot" ? "open" : rule, seed, team, brain);
    return SQ.legalise(rs, size, pick, rule);
  }

  /** The board's random stream for a match: draw n is always the same number for the same seed (app.js rand()). */
  function matchRand(m) {
    return function rand() {
      if (!m || !m.opts.seed) return Math.random();
      const n = m.draws || 0; m.draws = n + 1;
      return E.seededRandom(m.opts.seed + "#" + n)();
    };
  }

  /** A brain as a watch link names it: an id, or id:key=value,... with settings changed (Brief 019: a sweep's games are
      replayable because the link carries the change). Returns { id, mods, brain } or throws in plain words. */
  const GROUPS = ["model", "plan5", "lead", "approach", "victory", "spend", "planner", "weights", "settings", "cav"];   // Brief 012: cav = Cavalry knowledge and keeperPick
  function brainFromSpec(spec) {
    const str = String(spec || ""), i = str.indexOf(":"), id = i < 0 ? str : str.slice(0, i), mods = i < 0 ? "" : str.slice(i + 1);
    if (!BR.DEFAULT_BRAINS[id]) throw new Error(`Brain ${id || "(none)"} is not on this board`);
    const b = E.clone(BR.DEFAULT_BRAINS[id]);
    for (const kv of mods.split(",").filter(Boolean)) {
      const [k0, v] = kv.split("="), fm = /^(\w+)\.(\d+)$/.exec(k0 || ""), k = fm ? fm[1] : k0;   // Brief 020: key.5=v is one format's own value
      const g = GROUPS.find((x) => b[x] && Object.prototype.hasOwnProperty.call(b[x], k));
      if (!g || v === undefined || v === "" || isNaN(+v)) throw new Error(`Brain ${id} has no setting ${k}`);
      if (fm) {
        if (!b.perFormat || !b.perFormat[fm[2]]) throw new Error(`Brain ${id} has no per-format settings for ${fm[2]}v${fm[2]}`);
        b.perFormat[fm[2]][k] = +v;
      } else b[g][k] = +v;
    }
    return { id, mods, brain: b };
  }
  const brainProblem = (spec) => { try { brainFromSpec(spec); return null; } catch (e) { return e.message; } };
  const rulesById = (id) => (D.PRESETS || []).concat([D.DEFAULT_RULESET]).find((p) => p && p.id === id) || null;
  /** What a watch link needs: { v, rules, format, n, s, mixN, mixS, first, seed, squad, lineN, lineS, off, set }. Missing
      parts take the defaults; a link without a squad rule is Open (Brief 030), so every older link plays as before.
      Brief 012 §0.1 and §0.2: lineN / lineS name a side's lineup as a card list; off lists rule switches turned off and
      set changes numbers ({ "specials.arrowStorm.mult": 1.5 }), as the lab's sim-only copies of a rule set use them. */
  function normalise(spec) {
    const out = {
      v: spec.v || null, rules: spec.rules, format: spec.format || "std7",
      n: spec.n, s: spec.s, mixN: spec.mixN || "open", mixS: spec.mixS || "open",
      first: spec.first || "coin", seed: String(spec.seed || "").toUpperCase(), squad: spec.squad || "open",
      lineN: lineText(lineCounts(spec.lineN)), lineS: lineText(lineCounts(spec.lineS)),
      off: (Array.isArray(spec.off) ? spec.off : String(spec.off || "").split(/[\s.,]+/)).filter(Boolean),
      set: Object.assign({}, typeof spec.set === "object" && spec.set ? spec.set : {})
    };
    if (spec.unknown && spec.unknown.length) out.unknown = spec.unknown.slice();
    if (spec.t !== undefined && spec.t !== null && spec.t !== "") out.t = typeof spec.t === "number" ? spec.t : String(spec.t).trim() !== "" && !isNaN(+spec.t) ? +spec.t : spec.t;   // Brief 012-2: where watching starts
    return out;
  }
  /** Brief 012-2 (red team M1): a link's off= and set= walk only the rule set's own keys, never these. */
  const BAD_KEY = new Set(["__proto__", "prototype", "constructor"]);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /** Brief 043: sim-only numbers the engine reads but no preset carries (absent = today's rule). A link's set= may add
      these where the rule set has the group above them; every other number must already be in the rule set. */
  const OPTIONAL_SET = new Set(["specials.breakaway.overBrace", "specials.breakaway.overStamina"]);
  /** The rule set a spec plays: the preset, with the spec's switches turned off and numbers changed (Brief 012 §0.2;
      the lab's sim-only copies, Briefs 011 and 015). Each switch and number must already exist in the rule set, so a
      typo is refused rather than playing the wrong rules. Throws in plain words. */
  function rulesFor(spec) {
    const s = normalise(spec), base = rulesById(s.rules);
    if (!base) throw new Error(`Rule set ${s.rules || "(none)"} is not on this board`);
    if (!s.off.length && !Object.keys(s.set).length) return base;
    const rs = E.clone(base);
    for (const k of s.off) {
      if (BAD_KEY.has(k) || !rs.switches || !own(rs.switches, k)) throw new Error(`Rule set ${s.rules} has no switch ${k}`);
      if (typeof rs.switches[k] !== "boolean") throw new Error(`Rule set ${s.rules} has no switch ${k}`);
      rs.switches[k] = false;
    }
    for (const pth of Object.keys(s.set)) {
      // Brief 012-2 (red team M1): own keys only, never __proto__, prototype or constructor, so a link can't reach
      // anything but the rule set's own numbers and switches.
      const keys = pth.split("."), last = keys.pop(); let o = rs;
      if (keys.concat([last]).some((k) => BAD_KEY.has(k))) throw new Error(`Rule set ${s.rules} has no ${pth}`);
      for (const k of keys) { if (!o || !own(o, k) || typeof o[k] !== "object" || o[k] === null) throw new Error(`Rule set ${s.rules} has no ${pth}`); o = o[k]; }
      if (!o || (!own(o, last) && !OPTIONAL_SET.has(pth))) throw new Error(`Rule set ${s.rules} has no ${pth}`);
      const was = own(o, last) ? o[last] : 0, v = s.set[pth];   // an optional number (Brief 043) counts as a number
      if (typeof was === "object" && was !== null) throw new Error(`Rule set ${s.rules}: ${pth} is a group, not one value`);
      if (typeof was === "number" && (typeof v !== "number" || !isFinite(v))) throw new Error(`Rule set ${s.rules}: ${pth} needs a number, not "${v}"`);
      if (typeof was === "boolean" && typeof v !== "boolean") throw new Error(`Rule set ${s.rules}: ${pth} needs true or false, not "${v}"`);
      o[last] = v;
    }
    return rs;
  }
  /** A side's lineup as the spec names it: its own card list (lineN / lineS), else the squad rule's or the mix's. */
  function lineupOf(rs, s, size, t, brain) {
    const own = lineCounts(t === "N" ? s.lineN : s.lineS);
    if (own) return toLineup(rs, { keeper: null, counts: own });
    // Brief 030: under a squad rule other than Open both bots pick inside it; Open keeps each side's mix as before.
    return toLineup(rs, s.squad !== "open" ? squadCounts(rs, size, s.squad, s.seed, t, brain) : mixCounts(rs, size, t === "N" ? s.mixN : s.mixS, s.seed, t, brain));
  }
  /** A format the board can play with this rule set: 5v5 and 7v7 always; 9v9 and 13v13 when the rule set has mounted
      units (Brief 012 §0.4; the same test app.js uses, Squad.hasMounted). */
  const playable = (rs, format) => FORMATS.some((f) => f.id === format && (!f.soon || (rs && SQ.hasMounted(rs))));
  /** Why this board can't play a spec exactly, in plain words; null if it can. `version` is this board's game version. */
  function problem(spec, version) {
    const s = normalise(spec), out = [];
    if (s.unknown && s.unknown.length) out.push(`The link has ${s.unknown.length === 1 ? "a field" : "fields"} this board doesn't know (${s.unknown.join(", ")}).`);
    if (!s.seed) out.push("The link has no game seed.");
    let rs = null;
    if (!rulesById(s.rules)) out.push(`Rule set ${s.rules || "(none)"} is not on this board.`);
    else { try { rs = rulesFor(s); } catch (e) { out.push(e.message + "."); } }
    for (const [side, id] of [["North", s.n], ["South", s.s]]) {
      const base = String(id || "").split(":")[0];
      if (!BR.DEFAULT_BRAINS[base]) out.push(`${side}'s brain "${base || "(none)"}" is not on this board.`);
      else if (brainProblem(id)) out.push(`${side}'s brain: ${brainProblem(id)}.`);
    }
    if (!playable(rulesById(s.rules), s.format)) out.push(`Format ${s.format} is not playable on this board${rs && !SQ.hasMounted(rs) && FORMATS.some((f) => f.id === s.format) ? " with this rule set" : ""}.`);
    // Brief 012-2 (red team M1): a switch turned off that the lineups need (mounted units with `cavalry` off) is refused,
    // not guessed: the board has no rules for a rider without Cavalry.
    if (rs && rs.switches && rs.switches.cavalry === false && s.off.includes("cavalry") && playable(rulesById(s.rules), s.format) && SQ.isRule(s.squad)) {
      for (const [side, t] of [["North", "N"], ["South", "S"]]) {
        let line = null;
        try { line = lineupOf(rs, s, formatOf(s.format).size, t, brainFromSpec(t === "N" ? s.n : s.s).brain); } catch (e) { line = null; }
        if (line && line.some((x) => SQ.isMounted(rs.cards[x.card]))) { out.push(`${side}'s lineup has mounted units, and the link turns Cavalry off (off=cavalry): the board can't play riders without the Cavalry rules.`); break; }
      }
    }
    if (s.t !== undefined && !(Number.isInteger(s.t) && s.t >= 1)) out.push(`The link's turn (t=${s.t}) isn't a turn number.`);
    if (!SQ.isRule(s.squad)) out.push(`Squad rule ${s.squad} is not on this board.`);
    else if (s.squad === "cavalry" && !SQ.cavalryFormat(formatOf(s.format).size)) out.push("Cavalry only needs 9v9 or 13v13.");
    else if (rs && playable(rs, s.format)) {
      for (const [side, t] of [["North", "N"], ["South", "S"]]) {
        const own = lineCounts(t === "N" ? s.lineN : s.lineS);
        if (!own) continue;
        const chk = SQ.check(rs, formatOf(s.format).size, { keeper: null, counts: own }, s.squad);
        if (chk.status === "blocked") out.push(`${side}'s lineup: ${chk.reason}`);
      }
    }
    return out.length ? out.join(" ") : null;
  }
  /** The match record the board makes for a Computer vs Computer match (app.js startMatch), before deployment: the same
      lineups, brains (the board's built-in copies, never a saved edit), seed and coin toss. */
  function setupMatch(spec, extra) {
    const s = normalise(spec), rs = rulesFor(s), fm = formatOf(s.format);
    const players = {}, brains = {}, names = {}, lineups = {};
    for (const t of ["N", "S"]) {
      const b = brainFromSpec(t === "N" ? s.n : s.s).brain;   // the built-in brain, with the link's setting changes (Brief 019)
      players[t] = { type: "bot", brainId: b.id }; brains[t] = b; names[t] = t === "N" ? "North" : "South";
      lineups[t] = lineupOf(rs, s, fm.size, t, b);
    }
    const opts = { first: "N", players, names, lineups, seed: s.seed, format: fm.id, size: fm.size, coin: s.first === "coin" };   // Brief 035: size from the format
    if (s.squad !== "open") opts.squadRule = s.squad;
    const m = Object.assign({ id: "w" + s.seed, started: null, rs: E.clone(rs), opts, brains, actions: [], draws: 0, watch: s }, extra || {});
    m.opts.first = s.first === "coin" ? (matchRand(m)() < 0.5 ? "N" : "S") : s.first;
    return m;
  }
  /** Deploy every bot side, first mover first, as the board does (app.js beginDeploy). */
  function deployBots(m, st, rand) {
    for (const t of [st.first, E.foeOf(st.first)]) {
      if (st.deployed[t]) continue;
      const r = E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, m.brains[t], rand) });
      if (!r.ok) throw new Error(r.error);
    }
  }
  /** Play a whole match from a spec, exactly as the board would. `onStep(st, step, before)` is called around every
      action (for measures): before(st, chosen) runs before it is played. Returns { m, st }. */
  function playOut(spec, hooks) {
    hooks = hooks || {};
    const m = setupMatch(spec), rand = matchRand(m);
    if (hooks.brains) m.brains = hooks.brains;   // a simulator's changed brain (a sweep); the board can't replay those
    if (hooks.rs) m.rs = hooks.rs;   // a simulator's changed rule set (one switch off, Brief 015); the board can't replay those
    const st = E.newMatch(m.rs, m.opts);
    deployBots(m, st, rand);
    if (hooks.start) hooks.start(st, m);
    const counter = { key: "", count: 0 };
    let n = 0;
    while (st.phase === "play" && n++ < 20000) {
      const B = m.brains[st.toMove];
      let c;
      const t0 = Date.now();
      try { c = Bot.chooseAction(st, B, rand); } catch (e) { c = { action: { type: "end" }, reason: "Hit an error; ends its turn" }; }
      const ms = Date.now() - t0;
      const key = st.turn + st.toMove;
      counter.count = counter.key === key ? counter.count + 1 : 1; counter.key = key;
      if (counter.count > 40) c = { action: { type: "end" }, reason: "Safety stop; ends its turn" };
      if (hooks.before) hooks.before(st, c, ms);
      const r = E.act(st, c.action, () => E.rollWith(st, rand));
      if (hooks.after) hooks.after(st, c, r);
      if (!r.ok) { E.act(st, { type: "end" }); if (hooks.after) hooks.after(st, { action: { type: "end" }, refusedEnd: true }, { ok: true }); }
    }
    if (hooks.end) hooks.end(st, m);
    return { m, st };
  }
  /** A short fingerprint of every action in a match (its type, unit, target, hex and dice), for the board check. */
  function actionsHash(actions) {
    let h = 2166136261 >>> 0;
    // v3.11 (Brief 012): Charge's `from` and Breakaway's `taps` join the row only when present, so older actions hash as before.
    const s = JSON.stringify(actions.map((a) => { const r = [a.type, a.uid || a.team || "", a.target || a.to || "", a.die || 0];
      if (a.from) r.push("from:" + a.from); if (Array.isArray(a.taps)) r.push("taps:" + a.taps.join("."));
      if (a.centre) r.push("centre:" + a.centre);   // v3.12 (Brief 041): an Arc Hit on a hex centre; older actions hash as before
      return r; }));
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(16).padStart(8, "0") + ":" + actions.length;
  }

  /** The watch link's query: ?watch=<seed>&v=&rules=&format=&n=&s=&mixn=&mixs=&first=&squad=&ln=&ls=&off=&set=&t=
      squad only when not Open; t (Brief 012-2: the turn the board starts showing from; earlier turns play with no
      animation, as Skip does; never part of the game) only when set; ln / ls (a side's own lineup, codes joined by dots), off (switches turned off, joined by
      dots) and set (numbers changed, path:value joined by commas) only when the spec has them (Brief 012 §0.1, §0.2),
      so every older link reads as before. */
  function toQuery(spec) {
    const s = normalise(spec), setText = Object.keys(s.set).map((k) => k + ":" + s.set[k]).join(",");
    const q = [["watch", s.seed], ["v", s.v], ["rules", s.rules], ["format", s.format], ["n", s.n], ["s", s.s], ["mixn", s.mixN], ["mixs", s.mixS], ["first", s.first], ["squad", s.squad === "open" ? null : s.squad],
      ["ln", s.lineN], ["ls", s.lineS], ["off", s.off.length ? s.off.join(".") : null], ["set", setText || null], ["t", s.t === undefined ? null : s.t]];
    return "?" + q.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
  }
  /** Every field a watch link may carry, and the board's own switches that can ride along (fast: the board check;
      shots: screenshots). Brief 012 §0.2: from this build on, a link with any other field is refused and says so. */
  const LINK_FIELDS = ["watch", "v", "rules", "format", "n", "s", "mixn", "mixs", "first", "squad", "ln", "ls", "off", "set", "t", "fast", "shots"];
  /** Brief 012-2 (red team L2): fields that sharing apps and ads add to a link. Ignored (never part of the game); every
      other unknown field is still refused. `utm_` is a prefix. */
  const TRACKING = ["fbclid", "gclid", "gbraid", "wbraid", "msclkid", "igshid"];
  const isTracking = (k) => TRACKING.includes(k) || /^utm_/.test(k);
  /** A set= value back to a number or true / false (anything else stays text). */
  const setValue = (v) => (v === "true" ? true : v === "false" ? false : v !== "" && !isNaN(+v) ? +v : v);
  function fromQuery(search) {
    const p = {}; String(search || "").replace(/^\?/, "").split("&").filter(Boolean).forEach((kv) => { const i = kv.indexOf("="); p[decodeURIComponent(i < 0 ? kv : kv.slice(0, i))] = i < 0 ? "" : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); });
    if (!p.watch) return null;
    const set = {};
    for (const kv of String(p.set || "").split(",").filter(Boolean)) { const i = kv.lastIndexOf(":"); if (i > 0) set[kv.slice(0, i)] = setValue(kv.slice(i + 1)); }
    const unknown = Object.keys(p).filter((k) => !LINK_FIELDS.includes(k) && !isTracking(k));
    return normalise({ seed: p.watch, v: p.v, rules: p.rules, format: p.format, n: p.n, s: p.s, mixN: p.mixn, mixS: p.mixs, first: p.first, squad: p.squad,
      lineN: p.ln, lineS: p.ls, off: p.off, set, unknown, t: p.t });
  }
  /** A board seed dealt from a simulator's random stream (tests/rng.js): the same form as the board's own seeds. */
  function seedFrom(rnd) {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let out = "";
    for (let i = 0; i < 12; i++) { out += abc[Math.floor(rnd() * abc.length)]; if (i === 3 || i === 7) out += "-"; }
    return out;
  }

  const api = { FORMATS, formatOf, balancedCounts, toLineup, mixCounts, squadCounts, matchRand, setupMatch, deployBots, playOut, actionsHash, toQuery, fromQuery, seedFrom, problem, rulesById, brainFromSpec,
    rulesFor, playable, defaultLineup, lineCounts, LINK_FIELDS, GROUPS, TRACKING, isTracking };
  if (node) module.exports = api; else root.GGWatch = api;
})(this);

/* Flagfall Arena — match moments, the core (Brief 065).
   Opens a match record at any step and plays on from there. No screen code, no file access and no rule: it only calls
   the engine, the bot and watch.js, in the same module shape, so a browser can load it after them.

   A record is what the Matches screen copies: { ruleset, opts, brains, actions (with their dice), result }. A compact
   record is the same with the rule set and brains named by id. A step is the number of actions already applied (0 =
   before deployment). An address is <match>@<step>, <match> being watch.js's actionsHash of the whole record.

   Every function takes a record or a match already loaded by load(record); loading once is faster. */
(function (root) {
  "use strict";
  const node = typeof module !== "undefined";
  const E = node ? require("../../board/engine.js") : root.GGEngine;
  const Bot = node ? require("../../board/bot.js") : root.GGBot;
  const D = node ? require("../../board/data.js") : root.GGData;
  const BR = node ? require("../../board/brain.js") : root.GGBrain;
  const W = node ? require("../../board/watch.js") : root.GGWatch;

  const CHECKPOINT = 40;        // a full copy of the state is kept every this many steps
  const TURN_ACTIONS = 40;      // the board's safety stop: a bot's side-turn never has more actions (watch.js playOut)
  const MAX_ACTIONS = 20000;    // as watch.js playOut

  // ---------- Records ----------
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const shippedRules = (id) => (D.PRESETS || []).concat([D.DEFAULT_RULESET]).find((p) => p && p.id === id) || null;
  /** A record with its rule set and brains whole (a compact one names the shipped ones). Never changes its input. */
  function expand(rec) {
    if (!rec || !rec.ruleset || !rec.opts || !Array.isArray(rec.actions)) throw new Error("not a match record (needs ruleset, opts and actions)");
    const out = Object.assign({}, rec);
    if (typeof rec.ruleset === "string") {
      out.ruleset = shippedRules(rec.ruleset);
      if (!out.ruleset) throw new Error(`rule set ${rec.ruleset} is not on this board`);
    }
    out.brains = {};
    for (const t of ["N", "S"]) {
      const b = rec.brains && rec.brains[t];
      if (!b) continue;
      out.brains[t] = typeof b === "string" ? BR.DEFAULT_BRAINS[b] : b;
      if (!out.brains[t]) throw new Error(`brain ${b} is not on this board`);
    }
    return E.clone(out);
  }
  /** A small copy: no start time, screen trail or bot reasons; a rule set or brain equal to the shipped one becomes its
      id, any other stays whole. */
  function compact(rec) {
    const r = expand(rec), out = { compact: 1 };
    for (const k of ["game", "build", "note"]) if (r[k]) out[k] = r[k];
    out.ruleset = same(shippedRules(r.ruleset.id), r.ruleset) ? r.ruleset.id : r.ruleset;
    out.opts = r.opts;
    if (out.opts.started) delete out.opts.started;
    out.brains = {};
    for (const t in r.brains) { const b = r.brains[t]; out.brains[t] = same(BR.DEFAULT_BRAINS[b.id], b) ? b.id : b; }
    out.actions = r.actions; out.result = r.result === undefined ? null : r.result;
    return out;
  }
  const sameResult = (a, b) => (!a && !b) || (!!a && !!b && (a.winner || null) === (b.winner || null) && a.how === b.how);

  // ---------- Replay ----------
  /** A full copy of a state, its display events (not enumerable) included. */
  function copyState(st) {
    const s = E.clone(st);
    Object.defineProperty(s, "events", { value: E.clone(st.events || []), writable: true, enumerable: false, configurable: true });
    return s;
  }
  const needsDie = (a) => a.type === "attack" || a.type === "pull";
  const dieOk = (st, d) => Number.isInteger(d) && (st.rs.switches && st.rs.switches.dice2d6 ? d >= 2 && d <= 12 : d >= 1 && d <= 6);
  /** Applies one saved action with its saved die; an error text if it is refused (the state is then spoiled). */
  function applySaved(st, a) {
    if (a && needsDie(a) && !dieOk(st, a.die)) return "it has no legal saved die";
    try { E.apply(st, a, () => a.die); return null; } catch (e) { return e.message; }
  }

  function blank(rec) {
    const st = E.newMatch(rec.ruleset, rec.opts);
    return { loaded: true, ok: true, error: null, at: null, record: rec, hash: W.actionsHash(rec.actions), actions: rec.actions, length: 0,
      lite: [E.cloneLite(st)], events: [], turns: [], points: [copyState(st)], result: null, unfinished: true, cur: st };
  }
  /** Adds one applied action to a loaded match: its light state, its event, and the side-turn it belongs to. */
  function push(m, st, a, before) {
    const i = m.length++;
    m.lite.push(E.cloneLite(st));
    m.events.push((st.events || []).slice(before.events).find((e) => e.action) || null);
    if (m.length % CHECKPOINT === 0) m.points.push(copyState(st));
    const open = m.turns[m.turns.length - 1];
    if (before.phase === "play") {
      open.end = a.type === "end" ? i : i + 1;
      if (a.type === "end") open.ended = true;
    }
    if (st.phase === "play" && (before.phase !== "play" || a.type === "end")) m.turns.push({ index: m.turns.length, turn: st.turn, side: st.toMove, start: i + 1, end: i + 1, ended: false });
  }
  /** Replays a record. Always returns a match: { ok, error, at, hash, result, unfinished, length, turns, lite, events }.
      Not ok: `at` is the step that was refused (the number of actions applied before it), or the last step when the
      result differs from the saved one, and `error` says why.
      lite[s]: the light state after s actions (no log or history; read only). events[s]: what action s did.
      turns: every side-turn { index, turn, side, start, end, ended }: `start` is its first step, `end` the step just
      before its end action (or the last step, when the match stopped inside it). */
  function load(record) {
    if (record && record.loaded) return record;
    let m;
    try { m = blank(expand(record)); } catch (e) { return { loaded: true, ok: false, error: e.message, at: 0, hash: null, length: 0, turns: [], lite: [], events: [], result: null, unfinished: true }; }
    const st = m.cur, bad = (at, error) => { m.ok = false; m.at = at; m.error = error; };
    for (let i = 0; i < m.actions.length; i++) {
      const before = { phase: st.phase, events: st.events.length }, a = m.actions[i], err = applySaved(st, a);
      if (err) { bad(i, `action ${i + 1} (${a && a.type}) at step ${i} doesn't replay: ${err}`); break; }
      push(m, st, a, before);
    }
    delete m.cur;
    m.result = m.ok ? st.result : null; m.unfinished = m.ok && !st.result;
    if (m.ok && m.record.result && !sameResult(m.record.result, st.result)) bad(m.length, `it replays to ${JSON.stringify(st.result)} at step ${m.length}, but the record saved ${JSON.stringify(m.record.result)}`);
    return m;
  }
  const replay = load;
  function good(x) { const m = load(x); if (!m.ok) throw new Error(m.error); return m; }
  function checkStep(m, step) { if (!Number.isInteger(step) || step < 0 || step > m.length) throw new Error(`step ${step} is not in this match (0 to ${m.length})`); }

  /** The engine's state after `step` actions: a full copy, the caller's to change. */
  function open(x, step) {
    const m = good(x);
    checkStep(m, step);
    let at = Math.min(Math.floor(step / CHECKPOINT), m.points.length - 1);
    const st = copyState(m.points[at]);
    for (let i = at * CHECKPOINT; i < step; i++) { const err = applySaved(st, m.actions[i]); if (err) throw new Error(err); }
    return st;
  }
  /** The side-turn a step falls in (the end action's own step included), or null during deployment. */
  function turnAt(x, step) {
    const m = good(x);
    checkStep(m, step);
    let out = null;
    for (const t of m.turns) if (t.start <= step) out = t;
    return out;
  }
  /** The step where the side-turn holding `step` began (0 during deployment). Bots plan there, so a study starts there. */
  function turnStart(x, step) { const t = turnAt(x, step); return t ? t.start : 0; }

  const address = (x, step) => `${load(x).hash}@${step}`;
  function parseAddress(text) {
    const k = /^([0-9a-f]{8}:\d+)@(\d+)$/.exec(String(text).trim());
    if (!k) throw new Error(`"${text}" is not an address (<match>@<step>)`);
    return { match: k[1], step: +k[2] };
  }

  // ---------- Dice ----------
  const isBot = (rec, t) => !!(rec.opts.players && rec.opts.players[t] && rec.opts.players[t].type === "bot");
  /** How many draws the match had taken at every step. A record saves its seed but not its draw counter, so it is worked
      out as the board takes them (the coin toss, each bot's deployment, a noisy brain's choices, two per roll) and
      checked against every saved die. { ok, at: [draws at step s], step, why } */
  function draws(x) {
    const m = good(x);
    if (m.dice) return m.dice;
    const rec = m.record, no = (why, step) => (m.dice = { ok: false, why, step: step === undefined ? null : step });
    if (!rec.opts.seed) return no("the record has no seed");
    const count = { opts: { seed: rec.opts.seed }, draws: rec.opts.coin ? 1 : 0 }, rand = W.matchRand(count), at = [count.draws];
    const st = E.newMatch(rec.ruleset, rec.opts);
    for (let i = 0; i < m.length; i++) {
      const a = m.actions[i], team = a.type === "deploy" ? a.team : st.toMove, B = isBot(rec, team) ? rec.brains[team] : null;
      if (B && a.type === "deploy") Bot.deploy(st, team, B, rand);
      else if (B && B.settings && B.settings.noise) { try { Bot.chooseAction(st, B, rand); } catch (e) { /* the board ends its turn */ } }
      if (needsDie(a) && !st.steadyDice) { const die = E.rollWith(st, rand); if (die !== a.die) return no(`the die at step ${i} is ${a.die}, but the seed gives ${die}`, i); }
      applySaved(st, a);
      at.push(count.draws);
    }
    return (m.dice = { ok: true, at, why: null, step: null });
  }

  // ---------- Playing on ----------
  /** The brain a spec names. Takes watch.js's form (brain17:unit=9) and the same with the setting's group written out
      (brain17:model.unit=9), which a watch link refuses; a group that doesn't hold the setting is an error. */
  function brainOf(spec) {
    const [id, mods] = String(spec).split(/:(.*)/s), plain = (mods || "").split(",").map((kv) => {
      const g = /^([a-zA-Z]\w*)\.([a-zA-Z]\w*)(?=[.=])/.exec(kv);
      if (!g) return kv;
      const b = BR.DEFAULT_BRAINS[id];
      if (b && !(b[g[1]] && Object.prototype.hasOwnProperty.call(b[g[1]], g[2]))) throw new Error(`Brain ${id} has no setting ${g[1]}.${g[2]}`);
      return kv.slice(g[1].length + 1);
    }).join(",");
    return W.brainFromSpec(plain ? `${id}:${plain}` : id).brain;
  }
  /** The brains that play on: the ones given ({ N, S } or one for both; objects or watch.js specs), else the record's. A
      side with none (a human's) gets the other side's. */
  function brainsFor(rec, given) {
    const read = (b) => (typeof b === "string" ? brainOf(b) : b), one = given && (typeof given === "string" || given.id);
    const g = one ? { N: given, S: given } : given || {}, out = {};
    for (const t of ["N", "S"]) out[t] = read(g[t]) || rec.brains[t];
    out.N = out.N || out.S; out.S = out.S || out.N;
    if (!out.N) throw new Error("the record has no brain: name one to play on with");
    return E.clone(out);
  }
  /** Plays on from a step on a separate copy; the record is never changed.
      opt: dice "same" (the draws the match itself would give from that step) or "fresh" (from opt.seed); brains (see
      brainsFor); turns: stop after this many side-turns (default: play to the end).
      The loop takes the same steps as watch.js playOut, which can only start from a set-up.
      Returns a loaded match (its actions: the record's up to `step`, then the new ones) with { from, midTurn, drawsUsed }. */
  function playOn(x, step, opt) {
    const m = good(x), o = opt || {}, brains = brainsFor(m.record, o.brains), st = open(m, step), count = { opts: {}, draws: 0 };
    if ((o.dice || "same") === "same") {
      const d = draws(m);
      if (!d.ok) throw new Error(`the same dice can't be given: ${d.why}`);
      count.opts.seed = m.record.opts.seed; count.draws = d.at[step];
    } else if (o.dice === "fresh") {
      if (!o.seed) throw new Error("fresh dice need a seed");
      count.opts.seed = String(o.seed);
    } else throw new Error(`dice "${o.dice}" is not "same" or "fresh"`);
    const rand = W.matchRand(count), draws0 = count.draws, t0 = turnAt(m, step), from = t0 ? t0.start : 0;
    const out = { loaded: true, ok: true, error: null, at: null, hash: null, length: step, lite: m.lite.slice(0, step + 1), events: m.events.slice(0, step),
      turns: m.turns.filter((t) => t.start <= step).map((t) => Object.assign({}, t)), points: m.points.slice(0, Math.floor(step / CHECKPOINT) + 1), result: null, unfinished: true,
      from: step, midTurn: !!t0 && st.phase === "play" && step > t0.start };
    if (t0 && st.phase === "play") { const t = out.turns[out.turns.length - 1]; t.end = step; t.ended = false; }
    const act = (a, roll) => {
      const before = { phase: st.phase, events: st.events.length }, r = E.act(st, a, roll);
      if (r.ok) push(out, st, st.actions[st.actions.length - 1], before);
      return r;
    };
    if (st.phase === "deploy") for (const t of [st.first, E.foeOf(st.first)]) {   // as watch.js deployBots
      if (st.deployed[t]) continue;
      const r = act({ type: "deploy", team: t, placements: Bot.deploy(st, t, brains[t], rand) });
      if (!r.ok) throw new Error(r.error);
    }
    const counter = { key: st.turn + st.toMove, count: step - from };
    let n = 0, left = o.turns || Infinity;
    while (st.phase === "play" && n++ < MAX_ACTIONS && left > 0) {
      const key = st.turn + st.toMove;
      let c;
      try { c = Bot.chooseAction(st, brains[st.toMove], rand); } catch (e) { c = { action: { type: "end" } }; }
      counter.count = counter.key === key ? counter.count + 1 : 1; counter.key = key;
      if (counter.count > TURN_ACTIONS) c = { action: { type: "end" } };
      if (!act(c.action, () => E.rollWith(st, rand)).ok) act({ type: "end" });
      if (st.phase !== "play" || st.turn + st.toMove !== key) left--;
    }
    out.actions = E.clone(st.actions); out.hash = W.actionsHash(out.actions);
    out.result = st.result; out.unfinished = !st.result;
    out.record = Object.assign({}, m.record, { brains, actions: out.actions, result: st.result });
    out.drawsUsed = count.draws - draws0;
    return out;
  }

  /** Who plays a side: "human", or the brain's id ("+" when its settings differ from the shipped brain's). */
  function who(x, t) {
    const rec = load(x).record;
    if (!isBot(rec, t)) return "human";
    const b = rec.brains[t], id = (b && b.id) || rec.opts.players[t].brainId || "bot";
    return b && !same(BR.DEFAULT_BRAINS[id], b) ? id + "+" : id;
  }

  const api = { E, Bot, W, expand, compact, load, replay, open, turnAt, turnStart, address, parseAddress, draws, brainOf, playOn, who, isBot };
  if (node) module.exports = api; else root.GGMoments = api;
})(this);

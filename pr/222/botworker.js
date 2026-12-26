/* Flagfall Arena — the computer opponent's thinking, off the screen's thread (Brief 034).
   The board asks this worker for the bot's next action so the screen keeps drawing while the bot thinks. It loads the
   same game files the simulators load (fields, engine, bot) and calls the same Bot.chooseAction, so the bot picks
   exactly what it would pick on the screen's thread.

   Same moves, exactly:
   - It keeps ONE copy of the match for as long as the board's match state stays the same object, and brings it up to
     date by playing every new action with the die that was rolled on the board. The bot's turn plan lives in WeakMaps
     keyed by that copy, so it survives from one action to the next, as it does on the board.
   - When the board's state is a new object (a new match, a reload, an Undo, a rematch) the board sends a fresh copy of
     it (`snap`), and the plan starts again, as it would on the board.
   - The dice: draw n of a seeded match is always seededRandom(seed + "#" + n). The worker draws from the board's count
     (`draws`) and reports how many it used; the board moves its count on by exactly that many when it plays the answer.
   - The brain: the board sends the brain the match uses; the worker keeps one object per side while its settings stay
     the same, so caches keyed by the brain behave as on the board.
   No rule and no choice lives here. */
/* global importScripts, self */
importScripts("fields.js?v=d5a4dc9e8f44", "engine.js?v=d5a4dc9e8f44", "bot.js?v=d5a4dc9e8f44");
(function () {
  "use strict";
  const E = self.GGEngine, Bot = self.GGBot;
  let st = null;
  const brains = {};
  function brainFor(team, B) {
    const j = JSON.stringify(B), had = brains[team];
    if (had && had.j === j) return had.B;
    brains[team] = { j, B };
    return B;
  }
  self.onmessage = (ev) => {
    const q = ev.data || {};
    if (q.type !== "choose") return;
    let used = 0;
    const t0 = Date.now();
    try {
      if (q.snap) st = q.snap;
      if (!st) throw new Error("No match state");
      if (st.actions.length > q.actions.length) throw new Error("Match state ahead of the board");
      for (let i = st.actions.length; i < q.actions.length; i++) {
        const a = q.actions[i], r = E.act(st, a, () => a.die);
        if (!r.ok) throw new Error("Could not bring the match up to date: " + r.error);
      }
      const rnd = q.seed ? () => E.seededRandom(q.seed + "#" + (q.draws + used++))() : Math.random;
      if (q.spinMs) { const end = Date.now() + q.spinMs; while (Date.now() < end) { /* a test-only long think */ } }
      const c = Bot.chooseAction(st, brainFor(st.toMove, q.brain), rnd);
      self.postMessage({ seq: q.seq, c, used, ms: Date.now() - t0 });
    } catch (e) {
      st = null;   // the next question brings a fresh copy
      self.postMessage({ seq: q.seq, error: String((e && e.stack) || e), used, ms: Date.now() - t0 });
    }
  };
})();

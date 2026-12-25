/* Flagfall Arena — board app (Brief 045): the bot's turns (named so it can't be confused with board/bot.js). */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, SK, Bot, esc, UI, sideName, ic, toast, Store, App, Anim, teamColor } = GGApp;   // core.js
  const { isBot, brainOf, rand, roll, loadMatches } = GGApp;   // matches.js
  const { revealHex } = GGApp;   // field.js
  const { skipping, startPlay, finishAll, botLandAt, revealAction } = GGApp;   // overlay.js
  const { renderUnitbar, named } = GGApp;   // bars.js
  // ---------- Bot turns ----------
  /* Brief 034: the bot thinks in a Web Worker (botworker.js), so the screen keeps drawing while it does. The worker
     keeps its own copy of the match and the bot's plan, and draws the same dice (see botworker.js). Every question
     carries a ticket: the answer is played only if the match, its state object, its action count, its dice count and
     the side to move are still the ones asked about. If the worker can't start (a page opened straight from a folder,
     in some browsers) or fails, the bot thinks on the screen's thread as before, for the rest of that match. */
  const Think = { url: "botworker.js?v=5f31ee7d3175", worker: null, st: null, seq: 0, pending: null, ready: null, brokenFor: null, spinMs: 0, used: { worker: 0, direct: 0 }, ms: [] };
  function thinkWorker() {
    if (Think.worker) return Think.worker;
    try {
      if (typeof Worker === "undefined") throw new Error("No Web Worker here");
      const w = new Worker(Think.url);
      w.onmessage = (e) => { if (Think.worker === w) onThought(e); };   // a stopped worker's last words count for nothing
      w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); if (Think.worker === w) thinkFail(e && (e.message || e.type)); };
      w.onmessageerror = () => { if (Think.worker === w) thinkFail("message error"); };
      Think.worker = w; Think.st = null;
      return w;
    } catch (e) { thinkFail(e && e.message); return null; }
  }
  function stopWorker() {
    if (Think.worker) { try { Think.worker.terminate(); } catch (e) { /* gone */ } }
    Think.worker = null; Think.st = null; Think.pending = null; Think.ready = null;
  }
  /** The worker couldn't start or died: think on the screen's thread for the rest of this match. */
  function thinkFail(why) {
    const t = Think.pending;
    if (why) console.error("Bot worker:", why);
    stopWorker();
    Think.brokenFor = App.match ? App.match.id : null;
    if (t && ticketLive(t)) { if (canLand()) holdOrLand(t, chooseDirect(t.st, brainOf(t.team)), null); else GGApp.render(); }
  }
  function chooseDirect(st, B) {
    const t0 = performance.now();
    let c;
    try { c = Bot.chooseAction(st, B, rand); } catch (e) { console.error(e); c = { action: { type: "end" }, reason: "Hit an error; ends its turn" }; }
    Think.used.direct++; Think.ms.push({ path: "direct", ms: performance.now() - t0 });
    return c;
  }
  /** Still the question that was asked: same match, same state object, nothing played and no dice drawn since. */
  function ticketLive(t) {
    const m = App.match, st = App.st;
    return !!(t && m && st && m.id === t.id && st === t.st && st.actions.length === t.n && (m.draws || 0) === t.draws && st.phase === "play" && st.toMove === t.team && isBot(t.team));
  }
  /** Brief 064: the rematch sheet is open over the match: the bot starts nothing new until it closes. */
  const held = () => !!(App.ui.sheet && App.ui.sheet.kind === "rematch");
  const canLand = () => App.view === "play" && !App.ui.cover && !held();
  function onThought(ev) {
    const d = ev.data || {}, t = Think.pending;
    if (!t || d.seq !== t.seq) return;   // an answer nobody is waiting for any more
    Think.pending = null;
    if (typeof d.ms === "number") Think.ms.push({ path: "worker", ms: performance.now() - t.at, think: d.ms });
    if (!ticketLive(t)) { Think.st = null; updateTurnLine(); return; }   // stale: thrown away
    let c = d.c;
    if (d.error) { console.error("Bot:", d.error); Think.st = null; c = { action: { type: "end" }, reason: "Hit an error; ends its turn" }; }
    Think.used.worker++;
    if (canLand()) holdOrLand(t, c, d.used);
    else Think.ready = { t, c, used: d.used };   // kept until the match is on screen again
  }
  function botTick() {
    if (App.lesson) { GGApp.lessonTick(); return; }   // Brief 053: a lesson's opponent is a script, never the bot
    const st = App.st;
    if (Think.pending && !ticketLive(Think.pending)) stopWorker();   // the match was left or changed: no old answer lands
    if (Think.ready && !ticketLive(Think.ready.t)) Think.ready = null;
    if (App.view !== "play" || !st || st.phase !== "play" || !isBot(st.toMove) || App.bot.timer || App.ui.cover || held() || Think.pending) return;
    if (Think.ready) { const r = Think.ready; Think.ready = null; holdOrLand(r.t, r.c, r.used); return; }
    const B = brainOf(st.toMove);
    App.bot.timer = setTimeout(() => {
      App.bot.timer = null;
      if (App.view !== "play" || App.st !== st || st.phase !== "play" || !isBot(st.toMove) || held()) { if (App.view === "play") botTick(); return; }   // the match changed during the pause: look again
      const t = { seq: ++Think.seq, id: App.match.id, st, n: st.actions.length, draws: App.match.draws || 0, team: st.toMove, at: performance.now() };
      const w = Think.brokenFor === App.match.id ? null : thinkWorker();
      if (!w) { holdOrLand(t, chooseDirect(st, B), null); return; }
      const snap = Think.st !== st ? st : null;
      Think.st = st; Think.pending = t;
      try {
        w.postMessage({ type: "choose", seq: t.seq, snap, actions: st.actions, brain: B, seed: App.match.opts.seed || null, draws: t.draws, spinMs: Think.spinMs || 0 });
      } catch (e) { thinkFail(e && e.message); return; }
      setTimeout(updateTurnLine, SHIMMER_AFTER_MS + 20);
    }, App.noAnim ? Math.max(0, +B.settings.pauseMs || 0) : 0);   // Brief 039: it thinks at once; the pause now holds the landing (holdOrLand)
  }
  /** Brief 039 §11.1: land the bot's decided action when the screen allows: not before the speed's start time after
      the last action, and not while an action sharing a unit is still playing. The screen only waits; it never changes
      what the bot chose, its pause setting or the dice. */
  function holdOrLand(t, c, used) {
    const wait = App.noAnim ? 0 : botLandAt(t.st, c.action) - performance.now();
    if (wait <= 0) { landBot(t, c, used); return; }
    Think.ready = { t, c, used };
    clearTimeout(App.bot.timer);
    App.bot.timer = setTimeout(() => { App.bot.timer = null; botTick(); }, wait);
  }
  /** Play the bot's chosen action `c` for ticket `t`. `used`: dice the worker drew (null when the draws were taken here). */
  function landBot(t, c, used) {
    const st = t.st;
    if (used != null && App.match.opts.seed) App.match.draws = t.draws + used;
    const key = st.turn + st.toMove;
    App.bot.count = App.bot.turnKey === key ? App.bot.count + 1 : 1; App.bot.turnKey = key;
    if (App.bot.count > 40) c = { action: { type: "end" }, reason: "Safety stop; ends its turn" };
    App.ui.botReason = c.reason;
    const idx = st.actions.length, team = st.toMove, turn = st.turn;
    revealAction(st, c.action);   // Brief 039 §4.9: the acting unit (and its target) in view before it plays
    const r = act(c.action);
    if (r.ok && c.action.type !== "end") {
      (App.match.botMoves = App.match.botMoves || []).push({ i: idx, team, turn, reason: c.reason });
      const u = c.action.uid && E.unitByUid(App.st, c.action.uid);
      if (u && u.hp > 0) revealHex(u.hex);
      Store.saveLive(App.match);
      if (App.view === "play") { renderUnitbar(); updateTurnLine(); }   // the bar's words and the line come from botMoves
    }
    if (!r.ok) act({ type: "end" });
  }
  // For the board check and test_botworker.js: which way the bot thought, and how long it took.
  window.GGBotPath = () => ({ worker: Think.used.worker, direct: Think.used.direct, broken: Think.brokenFor, ms: Think.ms.slice() });

  /* The turn line (Brief 034 §3): on the unit bar's top edge for the whole of a bot's turn. Fill = the bot's moves played
     out of its current plan, read from its own reasons (UI.turnFill); the shimmer = the bot is thinking. Everything it
     shows comes from the match record and the worker's real state, never kept apart from them. It ends only when the
     bot's turn ends (its end action, or the turn passing): full, a 0.5 s hold, a fade (F034-2, the Editor, 1 Dec). */
  const SHIMMER_AFTER_MS = 1000;   // a later think shimmers only once it has run this long (quick re-plans don't flicker)
  const LINE_HOLD_MS = 500, LINE_FADE_MS = 150, LINE_SLIDE_MS = 250;
  let Line = null;   // { key, team, turn, fill, end: null | "hold" | "fade" }
  /** The first action index of the turn now being played (after the last end of turn or deployment). */
  function turnStartIdx(st) {
    for (let i = st.actions.length - 1; i >= 0; i--) if (st.actions[i].type === "end" || st.actions[i].type === "deploy") return i + 1;
    return 0;
  }
  /** The bot's actions this turn, for UI.turnFill: { p: actions played this turn including it, reason }. */
  function botMovesThisTurn(st) {
    const s = turnStartIdx(st);
    return (App.match.botMoves || []).filter((b) => b.i >= s && b.team === st.toMove && b.turn === st.turn).map((b) => ({ p: b.i - s + 1, reason: b.reason }));
  }
  /** The unit bar's bot line (Brief 034 §2): "North is scheming" and three moving dots before its first action of the
      turn; after that its last reason this turn, without the plan's step count. */
  function botBarLine(st) {
    if (App.lesson) return `${ic("bot", 18)}<span>The opponent’s turn</span>`;   // Brief 053: a script: no "scheming" line
    const moves = botMovesThisTurn(st), last = moves[moves.length - 1];
    if (last) return `${ic("bot", 18)}<span>${esc(UI.botReasonShown(last.reason))}</span>`;
    return `${ic("bot", 18)}<span class="botthink">${esc(UI.botThinking(st.names[st.toMove] || sideName(st.toMove)))}<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span></span>`;
  }
  function lineEl() { return document.getElementById("turnline"); }
  function lineEnd() {
    if (!Line || Line.end) return;
    Line.end = "hold"; Line.fill = 1;
    const L = Line;
    setTimeout(() => { if (Line !== L) return; L.end = "fade"; updateTurnLine(); setTimeout(() => { if (Line === L) { Line = null; updateTurnLine(); } }, LINE_FADE_MS); }, LINE_SLIDE_MS + LINE_HOLD_MS);
  }
  function updateTurnLine() {
    const el = lineEl();
    if (!el) return;
    const st = App.st, m = App.match;
    const live = App.view === "play" && st && m && st.phase === "play" && !App.ui.cover && !App.lesson;   // Brief 053: a lesson's opponent doesn't think
    if (!st || !m || st.phase !== "play" || (Line && Line.match !== m.id)) Line = null;   // over, or another match: gone at once
    const bot = live && isBot(st.toMove) ? { key: m.id + ":" + st.turn + st.toMove, team: st.toMove, turn: st.turn } : null;
    if (Line && !Line.end && (!bot || bot.key !== Line.key)) lineEnd();   // its turn ended: run to full, hold, fade
    if (!Line && bot) Line = { key: bot.key, match: m.id, team: bot.team, turn: bot.turn, fill: 0, end: null };
    let think = false;
    if (Line && !Line.end && bot && bot.key === Line.key) {
      const moves = botMovesThisTurn(st);
      Line.fill = Math.max(Line.fill, UI.turnFill(moves));
      const p = Think.pending;
      think = !moves.length || !!(p && ticketLive(p) && performance.now() - p.at >= SHIMMER_AFTER_MS);
    }
    if (!Line || !live) { el.hidden = true; el.className = ""; return; }
    el.hidden = false;
    el.className = (think && !Line.end ? "think" : "") + (Line.end === "fade" ? " fade" : "");
    const fill = el.firstElementChild, shim = el.lastElementChild, pct = (100 * Line.fill).toFixed(2) + "%";
    fill.style.width = pct; fill.style.background = teamColor(Line.team);
    shim.style.clipPath = `inset(0 0 0 ${Line.fill >= 1 ? "0" : pct})`;   // full and still thinking: the shimmer runs over the whole line
    shim.style.setProperty("--shim", SK.tagColor(Line.team));
    el.dataset.fill = Line.fill.toFixed(4); el.dataset.team = Line.team;
  }
  function act(action) {
    const st = App.st, ui = App.ui;
    if (App.lesson) { const g = GGApp.lessonGate(action); if (g) return g; }   // Brief 046: untaught actions do nothing; End turn ends the attempt
    const before = st.actions.length, nEv = st.events ? st.events.length : 0, actor = st.toMove, turn0 = st.turn, skip0 = skipping();
    if (!isBot(actor) && Anim.plays.length) finishAll(true);   // §4.11: your own actions never overlap
    const r = E.act(st, action, roll);
    if (!r.ok) { toast(named(st, r.error)); GGApp.render(); return r; }
    startPlay(st, action, st.events ? st.events.slice(nEv).find((e) => e.action) : null, actor, turn0, skip0);
    App.match.actions = E.clone(st.actions);
    ui.confirmEnd = false; ui.ghost = null; ui.armed = null; ui.sheet = null; ui.spRow = false;
    if (r.die && !st.steadyDice) toast(UI.diceToast(st, r.die));   // Brief 046: steady dice (lessons) roll nothing to report   // Brief 039 §6: the damage is on the field now; the pill keeps only the dice
    const u = action.uid && E.unitByUid(st, action.uid);
    if (!u || u.hp <= 0 || u.done || action.type === "end") ui.sel = null;
    if (action.type === "end" && st.phase === "play" && !isBot(st.toMove)) ui.botReason = "";
    if (App.match.lesson) GGApp.lessonAfter();   // Brief 046: a lesson is never saved, never the live match, and has no end-of-match sheet
    else {
      if (st.result) Store.clearLive(); else Store.saveLive(App.match);
      if (st.result && before < st.actions.length) { ui.sheet = { kind: "over" }; Store.saveFinished(App.match, st).then(loadMatches); }
    }
    GGApp.render();
    return r;
  }

  Object.assign(GGApp, { Think, stopWorker, ticketLive, botTick, botBarLine, updateTurnLine, act });
})();

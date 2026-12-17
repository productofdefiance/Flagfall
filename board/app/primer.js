/* Flagfall Arena — board app (Brief 046, Approved UI v12; Brief 053, v14): the learn-to-play primer's screens. Home's
   Learn to play card, the Learn to play screen, a chapter's lessons, and a lesson in play: the lesson card, the dimmed
   untaught actions, the highlighted goal hexes, the opponent's scripted turn, and the lesson-done and missed-goal sheets. Every lesson is data (primer/lessons.js) and is
   built, checked and solved by primer/primer.js; nothing here knows any one lesson. A lesson is a real match on the
   newest rule set, but it never becomes the live match, is never saved, and leaves no record: leaving it discards it.
   Progress is kept on this device only (Store.local("primer"): the ids of finished lessons). */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, BR, SK, $, esc, P, ic, Store, App, resetUi, Anim, show, backbar, paintView, Bot, WT, FORMATS, sideName } = GGApp;   // core.js
  const PR = window.GGPrimer;

  // Icons drawn for v12: the open book of the Learn to play card, the replay arrow, the done tick, the row's chevron.
  P.primer = '<path d="M4 6.5C6.5 5 9.5 5 12 6.5V19c-2.5-1.5-5.5-1.5-8 0z"/><path d="M20 6.5C17.5 5 14.5 5 12 6.5V19c2.5-1.5 5.5-1.5 8 0z"/>';
  P.replay = '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>';
  P.tick = '<path d="M6 12.5l4 4 8-9"/>';

  // ---------- Progress (this device only) ----------
  const doneIds = () => PR.doneSet(Store.local("primer"));
  function markDone(id) { const s = doneIds(); if (s.has(id)) return; s.add(id); Store.local("primer", [...s]); }
  /** Home's card line: "Chapter 1 · 1 of 3 lessons done". */
  function homeLine() {
    const done = doneIds(), ch = PR.homeChapter(done);
    if (!ch) return null;
    const p = PR.progress(ch.id, done);
    return `Chapter ${ch.n} · ${p.done} of ${p.of} lessons done`;
  }
  /** Home's Learn to play card, in Home's own menu-item look (`item` is Home's builder). */
  function learnItem(item) { const line = homeLine(); return line === null ? "" : item("go-learn", "primer", "Learn to play", esc(line)); }

  // ---------- The rule set lessons run on: the newest preset, as a new game uses ----------
  function lessonRules() {
    const id = D.PRESETS && D.PRESETS.length ? D.PRESETS[D.PRESETS.length - 1].id : D.DEFAULT_RULESET.id;
    return App.rulesets[id] || PR.newestRules(D);
  }

  // ---------- Learn to play (v12-02, desktop v12-16) ----------
  function renderLearn() {
    App.firstSheet = null;
    const done = doneIds(), cur = PR.homeChapter(done);
    const card = (ch) => {
      const p = PR.progress(ch.id, done), main = cur && cur.id === ch.id, pct = p.of ? (100 * p.done) / p.of : 0;
      const prev = PR.PRIMER.chapters.find((c) => c.n === ch.n - 1);
      const fin = PR.finaleOf(ch), finNext = fin && fin.next && PR.finaleState(fin, done) === "next";   // Brief 054: Your first match is next once the lessons are done
      const foot = main ? (p.next ? `Next: ${esc(p.next.name)}` : finNext ? `Next: ${esc(fin.next.title)}` : "All done") : esc(ch.hint || (prev ? `Best after chapter ${prev.n}` : ""));
      const go = main ? (p.done && p.next ? "Continue" : p.next ? "Start" : "Open") : "Open";
      return `<div class="lp-ch${main ? " main" : ""}"><div class="lp-top"><span class="lp-k">Chapter ${ch.n}</span><span class="lp-n">${p.done} of ${p.of}</span></div>
        <div class="lp-t">${esc(ch.title)}</div><div class="lp-b">${esc(ch.blurb)}</div>
        <span class="lp-bar" role="img" aria-label="${p.done} of ${p.of} lessons done"><span style="width:${pct.toFixed(1)}%"></span></span>
        <div class="lp-foot"><span>${foot}</span><button type="button" class="lp-go${main ? " primary" : ""}" data-act="lp-chapter" data-ch="${esc(ch.id)}">${go}</button></div></div>`;
    };
    paintView($("view-learn"), `<div class="scroll"><div class="wrap lp-wrap">${backbar("Learn to play", "home")}
      <p class="note lp-note">Every lesson is a short real match on today’s rules.</p>
      <div class="lp-chs">${PR.chapters().map(card).join("")}</div></div></div>`);
  }

  // ---------- A chapter (v12-03) ----------
  function renderChapter() {
    const ch = PR.PRIMER.chapters.find((c) => c.id === App.primerChapter) || PR.chapters()[0];
    if (!ch) { show("learn"); return; }
    const done = doneIds(), all = PR.lessonsOf(ch.id);
    const row = (l) => {
      const s = PR.rowState(l, done), n = all.indexOf(l) + 1, open = s !== "locked";
      const mark = s === "done" ? `<span class="cr-ic done">${ic("tick", 16, "#fff", "", 2.4)}</span>` : `<span class="cr-ic num">${n}</span>`;
      const btn = s === "done" ? `<button type="button" class="cr-rp" data-act="lesson-start" data-id="${esc(l.id)}">${ic("replay", 14, "currentColor", "", 2)}<span>Replay</span></button>`
        : s === "next" || s === "open" ? `<button type="button" class="cr-go" data-act="lesson-start" data-id="${esc(l.id)}">Start</button>` : "";
      return `<div class="cr ${s}"${open ? ` data-act="lesson-start" data-id="${esc(l.id)}" role="button" tabindex="0"` : ` aria-disabled="true"`} aria-label="Lesson ${n}, ${esc(l.name)}${s === "done" ? ", done" : s === "locked" ? ", locked" : ""}">
        ${mark}<span class="cr-tx"><span class="cr-t">${esc(l.name)}</span><span class="cr-s">${esc(l.subject)}</span></span>${btn}</div>`;
    };
    let h = `<div class="scroll"><div class="wrap lp-wrap ch-wrap">${backbar(`Chapter ${ch.n} · ${ch.title}`, "learn")}<p class="note lp-note">${esc(PR.introOf(ch))}</p>`;
    for (const g of PR.groupsOf(ch)) h += `<div class="cg">${g.title ? `<span class="cg-t">${esc(g.title)}</span>` : ""}<span class="cg-r">${esc(g.range)}</span></div>${g.lessons.map(row).join("")}`;
    const fin = PR.finaleOf(ch);
    if (fin) h += finaleRow(fin, done);
    paintView($("view-chapter"), h + `</div></div>` + firstSheet(ch));
  }
  /** The chapter's last row (Brief 054, v14-14): before the last lesson is done, the preview as before; then Your first
      match, outlined with Start; once its match has ended, done with Replay. Start, Replay and the row open its sheet. */
  function finaleRow(fin, done) {
    const s = PR.finaleState(fin, done);
    if (s === "locked" || !fin.next) return `<div class="cr finale"><span class="cr-tx"><span class="cr-t">${esc(fin.title)}</span><span class="cr-s">${esc(fin.line)}</span></span>${ic("fwd", 18)}</div>`;
    const mark = s === "done" ? `<span class="cr-ic done">${ic("tick", 16, "#fff", "", 2.4)}</span>` : "";
    const btn = s === "done" ? `<button type="button" class="cr-rp" data-act="first-open">${ic("replay", 14, "currentColor", "", 2)}<span>Replay</span></button>`
      : `<button type="button" class="cr-go" data-act="first-open">Start</button>`;
    return `<div class="cr ${s} cr-first" data-act="first-open" role="button" tabindex="0" aria-label="${esc(fin.next.title)}${s === "done" ? ", done" : ""}">${mark}<span class="cr-tx"><span class="cr-t">${esc(fin.next.title)}</span><span class="cr-s">${esc(fin.next.line)}</span></span>${btn}</div>`;
  }
  /** Your first match's sheet (Brief 054, v14-15), over the chapter while App.firstSheet names it. */
  function firstSheet(ch) {
    const fin = PR.finaleOf(ch);
    if (!fin || !fin.sheet || App.firstSheet !== fin.id) return "";
    const sh = fin.sheet;
    return `<div class="lsnscrim" data-act="first-back"></div><section class="lsnsheet fm-sheet" role="dialog" aria-modal="true" aria-label="${esc(sh.title)}">
      <div class="ls-h"><span></span></div><div class="ls-k">${esc(sh.kicker)}</div><h2 class="ls-t">${esc(sh.title)}</h2><p class="ls-l">${esc(sh.line)}</p>
      <dl class="fm-rows">${sh.rows.map(([k, v]) => `<div class="fm-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <div class="ls-b"><button type="button" class="btn" data-act="first-back">Back</button><button type="button" class="btn primary" data-act="first-start" data-id="${esc(fin.id)}">Start match</button></div></section>`;
  }

  // ---------- Your first match (Brief 054 §B) ----------
  /** Start match on the sheet: a real match through the New game path (startMatch), with the finale's settings: the
      lesson field's format, its squad rule, the player as South and human, North the computer with today's default
      opponent, South first. South's lineup is the computer's Pick lineup under that rule. Nothing marks it in the
      record; the primer keeps its id on this device, and its row is done when that match ends (primerMatchEnded). The
      player's own New game choices are left as they were (the set-up is used, not saved). */
  async function startFirst(id) {
    const fin = PR.finaleById(id);
    if (!fin || !fin.match) return;
    if (!(await GGApp.abandonCurrent())) return;
    const rs = lessonRules(), side = PR.PRIMER.side, foe = side === "N" ? "S" : "N", rule = fin.match.squad;
    const fm = FORMATS.find((f) => f.size === PR.PRIMER.size && !f.soon);
    const player = (t, type) => ({ type, name: sideName(t), brainId: "default", era: "TEST", region: "TEST", difficulty: "TEST", persona: { preset: "default", custom: null } });
    const setup = Object.assign({ v: 30, first: side, squad: rule, seed: E.makeSeed(), keptSeed: null }, GGApp.SETTINGS_DEFAULTS,
      { format: fm.id, rulesetId: rs.id, players: { [side]: player(side, "human"), [foe]: player(foe, "bot") } });
    const keep = { setup: App.setup, picks: App.picks, botPicks: App.botPicks, rematch: App.rematch };
    App.setup = setup; App.rematch = null; App.botPicks = {};
    App.picks = { [side]: WT.squadCounts(rs, fm.size, rule, setup.seed, side, App.brains[BR.DEFAULT_OPPONENT]) };
    App.firstSheet = null;
    const ok = GGApp.startMatch({ remember: false });
    App.setup = keep.setup; App.picks = keep.picks;
    if (!ok) { App.botPicks = keep.botPicks; App.rematch = keep.rematch; return; }
    Store.local("primerFirst", { id: fin.id, match: App.match.id });
  }
  /** Called when any match is filed (finished or abandoned): the finale whose match it is, is done. */
  function primerMatchEnded(matchId) {
    const f = Store.local("primerFirst");
    if (f && f.match === matchId && PR.finaleById(f.id)) markDone(f.id);
  }

  // ---------- A lesson in play ----------
  /** Start (or restart) a lesson from scratch: a real match on the newest rule set, never saved. */
  function startLesson(id) {
    const lesson = PR.lessonById(id);
    if (!lesson) return;
    const rs = lessonRules(), real = PR.realDice(lesson);
    // Brief 054: a deployment lesson's opponent deploys as the computer does (its placements kept for a rebuild).
    let placed = null;
    const foeDeploy = (st, t) => placed || (placed = Bot.deploy(st, t, BR.DEFAULT_BRAINS[BR.DEFAULT_OPPONENT] || BR.DEFAULT_BRAINS.standard, Math.random));
    let built;
    try { built = PR.build(lesson, rs, { realDice: real, foeDeploy }); } catch (e) { GGApp.toast("This lesson can't be set up on today's rules: " + e.message); return; }
    const side = built.side, foe = side === "N" ? "S" : "N", st = built.st;
    const lineups = { N: [], S: [] };
    for (const u of st.units) lineups[u.team].push({ id: u.id, card: u.card, fk: false });
    const fm = GGApp.FORMATS.find((f) => f.size === PR.PRIMER.size && !f.soon) || GGApp.FORMATS.find((f) => f.size === PR.PRIMER.size);
    App.match = { id: "lesson", lesson: { id }, started: new Date().toISOString(), rs: E.clone(rs),
      opts: { first: side, players: { [side]: { type: "human" }, [foe]: { type: "bot", brainId: BR.DEFAULT_OPPONENT } }, names: { N: "North", S: "South" },
        lineups, size: PR.PRIMER.size, format: fm ? fm.id : undefined, steadyDice: !real },
      brains: { [foe]: E.clone(BR.DEFAULT_BRAINS[BR.DEFAULT_OPPONENT] || BR.DEFAULT_BRAINS.standard) }, actions: [], draws: 0, view: "handoff" };
    App.st = st;
    if (App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }   // an opponent's turn still waiting from before
    const pill = $("toast"); if (pill) pill.hidden = true;   // Brief 054: the last lesson's dice pill doesn't carry into this one
    App.lesson = { id, built, state: "play", cursor: 0, foeDeploy };
    App.primerChapter = lesson.chapter;
    Anim.plays = []; Anim.last = null;
    resetUi();
    if (st.phase === "deploy") GGApp.beginDeploy();   // Brief 054: the real deployment screen, the squad in the tray
    else App.lesson.frame = true;   // once drawn, the lesson's hexes are framed below the card
    show("play");
  }
  /** A lesson's match rebuilt from its own set-up and actions (the board's rebuild, for a lesson). */
  function rebuildLesson(m) {
    const lesson = PR.lessonById(m.lesson.id), b = PR.build(lesson, m.rs, { realDice: PR.realDice(lesson), foeDeploy: App.lesson && App.lesson.foeDeploy });
    for (const a of m.actions) { const r = E.act(b.st, a, () => a.die); if (!r.ok) break; }
    if (App.lesson && App.lesson.id === m.lesson.id) App.lesson.built = Object.assign({}, App.lesson.built, { roles: b.roles, marks: b.marks });
    return b.st;
  }
  /** Leaving a lesson discards it: nothing of it is kept. */
  function leaveLesson() {
    if (!App.lesson) return;
    App.lesson = null;
    if (App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }
    if (App.match && App.match.lesson) { App.match = null; App.st = null; }
    resetUi();
    const c = $("lsncard"); if (c) c.hidden = true;
    renderLessonSheet();
  }
  /** Called by the board's act() first: a lesson's gate. Returns a result to stop the action, or null to let it play.
      Untaught actions do nothing (display only: the engine would allow them). End turn on the last turn, with no
      opponent that acts, ends the attempt at once (as in Brief 046); otherwise it plays, and the opponent's turn follows
      (lessonTick). During the opponent's turn only its own scripted actions pass. */
  function lessonGate(action) {
    const L = App.lesson, st = App.st;
    if (!L) return null;
    if (L.state === "opponent") return st.toMove !== L.built.side ? null : { ok: false, error: "The opponent is playing." };
    if (L.state !== "play") return { ok: false, error: "The lesson is over." };
    if (!PR.allowed(PR.lessonById(L.id), action, st)) return { ok: false, error: "Not in this lesson." };
    if (action.type === "end" && PR.endsAtOnce(L.built, st)) {
      settle(L, PR.final(L.built, st), PR.missedWhy(L.built, st));
      Object.assign(App.ui, { confirmEnd: false });
      GGApp.render();
      return { ok: true };
    }
    return null;
  }
  /** The attempt is over: done or missed (why: which missed line). The field is framed again above the sheet. */
  function settle(L, state, why) {
    L.state = state; L.why = state === "missed" ? why : null; L.frame = true;
    if (state === "done") markDone(L.id);
    if (App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }
    Object.assign(App.ui, { sheet: null, sel: null, armed: null, ghost: null, confirmEnd: false });
  }
  /** Called by the board's act() after a lesson's action played: done as soon as a goal decided at once is met, mid-turn;
      missed at once when the lesson's first attack decides it and fell short, or the match ended mid-turn. The player's
      End turn starts the opponent's turn. */
  function lessonAfter() {
    const L = App.lesson;
    if (!L || L.state !== "play") return;
    const st = App.st, acts = App.match.actions, a = acts[acts.length - 1], lesson = PR.lessonById(L.id);
    if (a && a.type === "end" && st.phase === "play") {
      L.state = "opponent"; L.cursor = 0;
      Object.assign(App.ui, { sheet: null, sel: null, armed: null, ghost: null, confirmEnd: false });
      return;
    }
    const d = PR.decided(L.built, st, a);
    if (!d) return;
    settle(L, d, lesson.goal.decide === "firstAttack" && a && ["attack", "special", "pull"].includes(a.type) && st.phase === "play" ? "attack" : PR.missedWhy(L.built, st));
  }
  /** The opponent's turn (Brief 053 §A): its scripted actions one at a time, each through the board's act() like the
      computer's in a match (the same turn tag, beats and pace, Skip included), but no brain, no thinking time and no
      "scheming" line. Then the goal is decided (the last turn), or its turn ends and the player's next one starts.
      Called from botTick on every redraw; App.bot.timer holds the wait, so Skip and leaving cut it short. */
  function lessonTick() {
    const L = App.lesson, st = App.st;
    if (!L || L.state !== "opponent" || App.view !== "play" || !st || App.bot.timer || App.ui.cover) return;
    const step = st.phase === "play" && st.toMove !== L.built.side ? PR.opponentStep(L.built, st, L.cursor) : null;
    const wait = App.noAnim ? 0 : Math.max(0, GGApp.botLandAt(st, step ? step.action : { type: "end" }) - performance.now());
    App.bot.timer = setTimeout(() => {
      App.bot.timer = null;
      if (App.lesson !== L || L.state !== "opponent" || App.st !== st) return;
      if (step) {
        L.cursor = step.next;
        GGApp.revealAction(st, step.action);
        const r = GGApp.act(step.action);   // redraws, and the redraw asks lessonTick for the next
        if (!r.ok) finishOpponent(L);
        return;
      }
      finishOpponent(L);
    }, wait);
  }
  /** The opponent has nothing more to do this turn: decide the goal on the last turn (or when the match ended), else end
      its turn so the player's next one starts. */
  function finishOpponent(L) {
    const st = App.st, lesson = PR.lessonById(L.id), last = PR.lastTurn(L.built, st);
    if (st.phase === "play" && last && PR.playsOut(lesson)) GGApp.act({ type: "end" });   // Brief 054: its End turn ends the match (the turn limit)
    if (st.phase !== "play" || last) { settle(L, PR.final(L.built, st), PR.missedWhy(L.built, st)); GGApp.render(); return; }
    GGApp.act({ type: "end" });
    L.state = "play"; L.cursor = 0;
    GGApp.render();
  }
  /** The lesson's text now, with its runtime values ({hpLeft}) read from the match. */
  const textNow = (lesson, L) => PR.lessonText(lesson, App.st.rs, L.built.st, PR.runtimeText(L.built, App.st));

  // ---------- The lesson card (v12-06 to v12-08; desktop v12-17: in the left panel) ----------
  function cardEl() {
    let c = $("lsncard");
    if (!c) { c = document.createElement("section"); c.id = "lsncard"; c.setAttribute("aria-label", "Lesson"); c.setAttribute("aria-live", "polite"); }
    return c;
  }
  function renderLessonCard() {
    const L = App.lesson, c = cardEl();
    if (!L || App.view !== "play" || !App.st) { c.hidden = true; return; }
    const lesson = PR.lessonById(L.id), tx = textNow(lesson, L), pl = PR.placeOf(lesson);
    const side = $("logside"), inPanel = GGApp.wide() && side && !side.hidden;
    const want = inPanel ? side : $("fieldwrap");
    if (c.parentNode !== want) want.appendChild(c);
    c.className = inPanel ? "in-panel" : "";
    c.innerHTML = `<div class="lc-top"><span class="lc-k">Lesson ${pl.n} of ${pl.of} · ${esc(tx.name)}</span><button type="button" class="lc-x" data-act="lsn-exit">Exit</button></div>
      <div class="lc-g">${esc(tx.goal)}</div><div class="lc-w">${esc(tx.why)}</div>`;
    c.hidden = L.state !== "play" && L.state !== "opponent";   // it stays up through the opponent's turn
  }

  // ---------- Marks on the field: the goal's highlighted hexes, and nothing written (the Editor, 14 Dec) ----------
  /** The hexes the field highlights: the goal's mark for reach, hold and keepOut goals (Brief 053 §C.2); none else. */
  function goalHexes(L) {
    const g = PR.lessonById(L.id).goal;
    return ["reach", "hold", "keepOut"].includes(g.type) ? (L.built.marks[g.mark] || []) : [];
  }
  /** The flag hexes the goal names (flagDown, flagStands), for framing. */
  function goalFlags(L, G) {
    const g = PR.lessonById(L.id).goal;
    if (g.type !== "flagDown" && g.type !== "flagStands") return [];
    const team = g.side === "player" ? L.built.side : L.built.side === "N" ? "S" : "N";
    return [G.FLAG[team]];
  }
  function lessonMarks(svg) {
    const L = App.lesson;
    if (!L || !App.st || !svg) return;
    const st = App.st, R = SK.board.hexRadius, g = PR.lessonById(L.id).goal;
    let out = "";
    if (L.state === "play" || L.state === "opponent") {
      const u = g.unit && E.unitByUid(st, L.built.roles[g.unit]);
      for (const h of goalHexes(L)) {
        if (g.type === "reach" && u && u.hex === h) continue;   // reached: the lesson is decided
        const taken = st.units.some((x) => x.hp > 0 && x.hex === h);
        const [x, y] = GGApp.pos(h), pts = [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 3 * i; return `${(x + (R - 3) * Math.cos(a)).toFixed(1)},${(y + (R - 3) * Math.sin(a)).toFixed(1)}`; }).join(" ");
        out += `<polygon class="lsn-goal" points="${pts}" fill="${taken ? "none" : "rgba(217,165,20,.16)"}" stroke="#d9a514" stroke-width="3" stroke-linejoin="round"/>`;
      }
    }
    let layer = svg.querySelector("#lsnlayer");
    if (!layer) { layer = document.createElementNS("http://www.w3.org/2000/svg", "g"); layer.id = "lsnlayer"; layer.setAttribute("pointer-events", "none"); }
    svg.appendChild(layer);   // on top of the field and its tokens
    layer.innerHTML = out;
  }

  // ---------- Untaught actions: dimmed and inert (display only) ----------
  const ACT_OF = { "arm-attack": "attack", "attack-confirm": "attack", "arm-reach": "reach", special: "special", "sp-big": "special", "sp-warm": "special",
    "special-confirm": "special", brace: "brace", "pull-confirm": "pull", swap: "swap", "move-confirm": "move", "deploy-fill": "fill" };   // Brief 054: Fill rest
  // Undo is never dimmed either (the Editor, F046-3): what a match allows, a lesson allows.
  function lessonDim(el) {
    const L = App.lesson;
    if (!L || !el) return;
    const t = PR.lessonById(L.id).teaches || [];
    for (const b of el.querySelectorAll("button[data-act]")) {
      let a = ACT_OF[b.dataset.act];
      if (!a) continue;   // Cancel, End unit, End turn, Undo, Take back, Ready: never dimmed
      if (b.dataset.act === "attack-confirm" && PR.isReach(App.st, { type: "attack", uid: b.dataset.uid, target: b.dataset.target })) a = "reach";
      if (t.includes(a)) continue;
      b.disabled = true; b.removeAttribute("aria-disabled"); delete b.dataset.why; delete b.dataset.pill; b.removeAttribute("title");
      b.classList.add("lsn-dim");
    }
  }

  // ---------- Sheets: lesson done (v12-11) and missed goal (v12-10) ----------
  function renderLessonSheet() {
    const L = App.lesson, sh = $("lsnsheet"), scrim = $("lsnscrim");
    if (!sh) return;
    const open = !!(L && App.view === "play" && (L.state === "done" || L.state === "missed"));
    sh.hidden = scrim.hidden = !open;
    if (!open) { sh.innerHTML = ""; return; }
    const lesson = PR.lessonById(L.id), tx = textNow(lesson, L), pl = PR.placeOf(lesson);
    if (L.state === "done") {
      const next = PR.nextLesson(lesson);
      sh.innerHTML = `<div class="ls-h"><span></span></div><div class="ls-k">Lesson ${pl.n} of ${pl.of} · ${esc(tx.name)}</div><h2 class="ls-t">${esc(tx.done.title)}</h2><p class="ls-l">${esc(tx.done.line)}</p>
        <div class="ls-b"><button type="button" class="btn" data-act="lsn-all">All lessons</button>${next ? `<button type="button" class="btn primary" data-act="lsn-next" data-id="${esc(next.id)}">Next: ${esc(next.name)}</button>` : `<button type="button" class="btn primary" data-act="lsn-all">All lessons</button>`}</div>
        <button type="button" class="ls-rp" data-act="lsn-retry">${ic("replay", 14, "currentColor", "", 2)}<span>Replay</span></button>`;
      if (!next) sh.querySelector(".ls-b .btn").remove();   // after the last built lesson, Next becomes All lessons
    } else {
      const m = L.why === "attack" && tx.afterAttack ? tx.afterAttack : L.why === "removed" && tx.removed ? tx.removed : tx.missed;   // what the player did decides the line
      sh.innerHTML = `<div class="ls-h"><span></span></div><div class="ls-k">Lesson ${pl.n} of ${pl.of} · not quite</div><h2 class="ls-t">${esc(m.title)}</h2><p class="ls-l">${esc(m.line)}</p>
        <div class="ls-b"><button type="button" class="btn" data-act="lsn-all">All lessons</button><button type="button" class="btn primary" data-act="lsn-retry">Try again</button></div>`;
    }
  }
  /** Everything a lesson adds to the play screen, after the board has drawn it. */
  function renderLesson() {
    renderLessonCard(); renderLessonSheet();
    if (App.lesson && App.lesson.frame) { App.lesson.frame = false; requestAnimationFrame(frameLesson); }
  }
  /** How far down the field the lesson card reaches (phone, where it sits on the field), in px; 0 otherwise. */
  function lessonCardOver() {
    const c = $("lsncard"), sc = $("fieldscroll");
    if (!c || c.hidden || c.parentNode !== $("fieldwrap") || !sc) return 0;
    return Math.max(0, c.getBoundingClientRect().bottom - sc.getBoundingClientRect().top);
  }
  /** Scroll the field so every unit, every highlighted hex and any flag the goal names sit in the middle of the part
      of the field left free: below the lesson card (phone) and, once the attempt is over, above the sheet (Brief 053
      §E.2). When they can't all fit (lesson 1's opponent stands five hexes off), the view keeps the most that matters:
      the player's units first, then the opponent's units and the goal's flag, then each highlighted hex. */
  const FRAME_WEIGHT = { mine: 4, theirs: 3, flag: 3, mark: 2 };
  function frameLesson() {
    const L = App.lesson, sc = $("fieldscroll"), svg = $("board");
    if (!L || !sc || !svg || !App.st || App.st.phase === "deploy") return;   // deployment frames its own half (Brief 054)
    const st = App.st, G = E.fieldOf(st), r = sc.getBoundingClientRect();
    const items = st.units.filter((u) => u.hp > 0).map((u) => ({ h: u.hex, w: u.team === L.built.side ? FRAME_WEIGHT.mine : FRAME_WEIGHT.theirs }))
      .concat(goalHexes(L).map((h) => ({ h, w: FRAME_WEIGHT.mark })), goalFlags(L, G).map((h) => ({ h, w: FRAME_WEIGHT.flag })));
    let hexH = 0;
    for (const it of items) {
      const g = svg.querySelector(`.cell[data-hex="${it.h}"] polygon`), b = g && g.getBoundingClientRect();
      if (b) { it.x = b.left + b.width / 2 - r.left + sc.scrollLeft; it.y = b.top + b.height / 2 - r.top + sc.scrollTop; hexH = Math.max(hexH, b.height); }
    }
    const at = items.filter((it) => it.y !== undefined);
    if (!at.length) return;
    const top = lessonCardOver(), sh = $("lsnsheet");
    const bottom = sh && !sh.hidden ? Math.min(sc.clientHeight, Math.max(top + 1, sh.getBoundingClientRect().top - r.top)) : sc.clientHeight;
    // The window of the band's height that holds the most weight (each item's whole hex inside), tried from each item.
    const band = Math.max(hexH, bottom - top), inside = (y0) => at.filter((it) => it.y - hexH / 2 >= y0 - 0.5 && it.y + hexH / 2 <= y0 + band + 0.5);
    let pick = at, best = -1;
    for (const it of at.slice().sort((p, q) => p.y - q.y)) {
      const inn = inside(it.y - hexH / 2), score = inn.reduce((s2, x) => s2 + x.w, 0);
      if (score > best) { best = score; pick = inn; }
    }
    const ys = pick.map((it) => it.y), xs = pick.map((it) => it.x);
    sc.scrollTop = Math.max(0, (Math.min(...ys) + Math.max(...ys)) / 2 - (top + bottom) / 2);
    if (sc.scrollWidth > sc.clientWidth + 2) sc.scrollLeft = Math.max(0, (Math.min(...xs) + Math.max(...xs)) / 2 - sc.clientWidth / 2);
    GGApp.updateEdges();
  }

  /** The primer's own buttons. Returns true when it handled one. */
  function onPrimerAction(a, el) {
    switch (a) {
      case "go-learn": show("learn"); return true;
      case "lp-chapter": App.primerChapter = el.dataset.ch; show("chapter"); return true;
      case "lesson-start": startLesson(el.dataset.id); return true;
      case "lsn-next": startLesson(el.dataset.id); return true;
      case "lsn-retry": if (App.lesson) startLesson(App.lesson.id); return true;
      case "lsn-all": case "lsn-exit": show("chapter"); return true;
      case "first-open": { const ch = PR.PRIMER.chapters.find((c) => c.id === App.primerChapter), f = ch && PR.finaleOf(ch); if (f && f.id) { App.firstSheet = f.id; renderChapter(); const b = document.querySelector('.fm-sheet [data-act="first-start"]'); if (b) b.focus(); } return true; }
      case "first-back": App.firstSheet = null; renderChapter(); return true;
      case "first-start": startFirst(el.dataset.id); return true;
      default: return false;
    }
  }

  Object.assign(GGApp, { primerHomeLine: homeLine, learnItem, renderLearn, renderChapter, startLesson, rebuildLesson, leaveLesson, lessonGate,
    lessonAfter, lessonTick, lessonCardOver, renderLesson, renderLessonCard, renderLessonSheet, lessonMarks, lessonDim, onPrimerAction, startFirst, primerMatchEnded });
})();

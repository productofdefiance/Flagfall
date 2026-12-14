/* Flagfall Arena — board app (Brief 046, Approved UI v12): the learn-to-play primer's screens. Home's Learn to play card,
   the Learn to play screen, a chapter's lessons, and a lesson in play: the lesson card, the dimmed untaught actions, the
   the highlighted goal hex, and the lesson-done and missed-goal sheets. Every lesson is data (primer/lessons.js) and is
   built, checked and solved by primer/primer.js; nothing here knows any one lesson. A lesson is a real match on the
   newest rule set, but it never becomes the live match, is never saved, and leaves no record: leaving it discards it.
   Progress is kept on this device only (Store.local("primer"): the ids of finished lessons). */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, BR, SK, $, esc, P, ic, Store, App, resetUi, Anim, show, backbar } = GGApp;   // core.js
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
    const done = doneIds(), cur = PR.homeChapter(done);
    const card = (ch) => {
      const p = PR.progress(ch.id, done), main = cur && cur.id === ch.id, pct = p.of ? (100 * p.done) / p.of : 0;
      const prev = PR.PRIMER.chapters.find((c) => c.n === ch.n - 1);
      const foot = main ? (p.next ? `Next: ${esc(p.next.name)}` : "All done") : esc(ch.hint || (prev ? `Best after chapter ${prev.n}` : ""));
      const go = main ? (p.done && p.next ? "Continue" : p.next ? "Start" : "Open") : "Open";
      return `<div class="lp-ch${main ? " main" : ""}"><div class="lp-top"><span class="lp-k">Chapter ${ch.n}</span><span class="lp-n">${p.done} of ${p.of}</span></div>
        <div class="lp-t">${esc(ch.title)}</div><div class="lp-b">${esc(ch.blurb)}</div>
        <span class="lp-bar" role="img" aria-label="${p.done} of ${p.of} lessons done"><span style="width:${pct.toFixed(1)}%"></span></span>
        <div class="lp-foot"><span>${foot}</span><button type="button" class="lp-go${main ? " primary" : ""}" data-act="lp-chapter" data-ch="${esc(ch.id)}">${go}</button></div></div>`;
    };
    $("view-learn").innerHTML = `<div class="scroll"><div class="wrap lp-wrap">${backbar("Learn to play", "home")}
      <p class="note lp-note">Every lesson is a short real match on today’s rules.</p>
      <div class="lp-chs">${PR.chapters().map(card).join("")}</div></div></div>`;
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
    if (fin) h += `<div class="cr finale"><span class="cr-tx"><span class="cr-t">${esc(fin.title)}</span><span class="cr-s">${esc(fin.line)}</span></span>${ic("fwd", 18)}</div>`;
    $("view-chapter").innerHTML = h + `</div></div>`;
  }

  // ---------- A lesson in play ----------
  /** Start (or restart) a lesson from scratch: a real match on the newest rule set, never saved. */
  function startLesson(id) {
    const lesson = PR.lessonById(id);
    if (!lesson) return;
    const rs = lessonRules();
    let built;
    try { built = PR.build(lesson, rs); } catch (e) { GGApp.toast("This lesson can't be set up on today's rules: " + e.message); return; }
    const side = built.side, foe = side === "N" ? "S" : "N", st = built.st;
    const lineups = { N: [], S: [] };
    for (const u of st.units) lineups[u.team].push({ id: u.id, card: u.card, fk: false });
    const fm = GGApp.FORMATS.find((f) => f.size === PR.PRIMER.size && !f.soon) || GGApp.FORMATS.find((f) => f.size === PR.PRIMER.size);
    App.match = { id: "lesson", lesson: { id }, started: new Date().toISOString(), rs: E.clone(rs),
      opts: { first: side, players: { [side]: { type: "human" }, [foe]: { type: "bot", brainId: BR.DEFAULT_OPPONENT } }, names: { N: "North", S: "South" },
        lineups, size: PR.PRIMER.size, format: fm ? fm.id : undefined, steadyDice: true },
      brains: { [foe]: E.clone(BR.DEFAULT_BRAINS[BR.DEFAULT_OPPONENT] || BR.DEFAULT_BRAINS.standard) }, actions: [], draws: 0, view: "handoff" };
    App.st = st;
    App.lesson = { id, built, state: "play" };
    App.primerChapter = lesson.chapter;
    Anim.plays = []; Anim.last = null;
    resetUi();
    App.lesson.frame = true;   // once drawn, the lesson's hexes are framed below the card
    show("play");
  }
  /** A lesson's match rebuilt from its own set-up and actions (the board's rebuild, for a lesson). */
  function rebuildLesson(m) {
    const lesson = PR.lessonById(m.lesson.id), b = PR.build(lesson, m.rs);
    for (const a of m.actions) { const r = E.act(b.st, a, () => a.die); if (!r.ok) break; }
    if (App.lesson && App.lesson.id === m.lesson.id) App.lesson.built = Object.assign({}, App.lesson.built, { roles: b.roles, marks: b.marks });
    return b.st;
  }
  /** Leaving a lesson discards it: nothing of it is kept. */
  function leaveLesson() {
    if (!App.lesson) return;
    App.lesson = null;
    if (App.match && App.match.lesson) { App.match = null; App.st = null; }
    resetUi();
    const c = $("lsncard"); if (c) c.hidden = true;
    renderLessonSheet();
  }
  /** Called by the board's act() first: a lesson's gate. Returns a result to stop the action, or null to let it play.
      Untaught actions do nothing (display only: the engine would allow them). End turn ends the attempt. */
  function lessonGate(action) {
    const L = App.lesson;
    if (!L) return null;
    if (L.state !== "play") return { ok: false, error: "The lesson is over." };
    if (!PR.allowed(PR.lessonById(L.id), action, App.st)) return { ok: false, error: "Not in this lesson." };
    if (action.type === "end") {
      L.state = PR.goalMet(L.built, App.st) ? "done" : "missed"; L.why = "turn";
      if (L.state === "done") markDone(L.id);
      Object.assign(App.ui, { confirmEnd: false, sheet: null, armed: null, ghost: null, sel: null });
      GGApp.render();
      return { ok: true };
    }
    return null;
  }
  /** Called by the board's act() after a lesson's action played: done as soon as the goal is met, mid-turn; missed at
      once when the lesson's first attack decides it and fell short. */
  function lessonAfter() {
    const L = App.lesson;
    if (!L || L.state !== "play") return;
    const acts = App.match.actions, d = PR.decided(L.built, App.st, acts[acts.length - 1]);
    if (!d) return;
    L.state = d; L.why = d === "missed" ? "attack" : null;
    if (d === "done") markDone(L.id);
    Object.assign(App.ui, { sheet: null, sel: null, armed: null, ghost: null });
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
    c.hidden = L.state !== "play";
  }

  // ---------- Marks on the field: the highlighted hex of a reach goal, and nothing written (the Editor, 14 Dec) ----------
  function lessonMarks(svg) {
    const L = App.lesson;
    if (!L || !App.st || !svg) return;
    const st = App.st, R = SK.board.hexRadius;
    let out = "";
    const g = PR.lessonById(L.id).goal;
    if (g.type === "reach" && L.state === "play") {
      const h = L.built.marks[g.mark], u = E.unitByUid(st, L.built.roles[g.unit]);
      if (h && !(u && u.hex === h)) {
        const [x, y] = GGApp.pos(h), pts = [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 3 * i; return `${(x + (R - 3) * Math.cos(a)).toFixed(1)},${(y + (R - 3) * Math.sin(a)).toFixed(1)}`; }).join(" ");
        out += `<polygon class="lsn-goal" points="${pts}" fill="rgba(217,165,20,.16)" stroke="#d9a514" stroke-width="3" stroke-linejoin="round"/>`;
      }
    }
    let layer = svg.querySelector("#lsnlayer");
    if (!layer) { layer = document.createElementNS("http://www.w3.org/2000/svg", "g"); layer.id = "lsnlayer"; layer.setAttribute("pointer-events", "none"); }
    svg.appendChild(layer);   // on top of the field and its tokens
    layer.innerHTML = out;
  }

  // ---------- Untaught actions: dimmed and inert (display only) ----------
  const ACT_OF = { "arm-attack": "attack", "attack-confirm": "attack", "arm-reach": "reach", special: "special", "sp-big": "special", "sp-warm": "special",
    "special-confirm": "special", brace: "brace", "pull-confirm": "pull", swap: "swap", "move-confirm": "move" };
  // Undo is never dimmed either (the Editor, F046-3): what a match allows, a lesson allows.
  function lessonDim(el) {
    const L = App.lesson;
    if (!L || !el) return;
    const t = PR.lessonById(L.id).teaches || [];
    for (const b of el.querySelectorAll("button[data-act]")) {
      let a = ACT_OF[b.dataset.act];
      if (!a) continue;   // Cancel, End unit, End turn, Undo: never dimmed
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
      const m = L.why === "attack" && tx.afterAttack ? tx.afterAttack : tx.missed;   // what the player did decides the line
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
  /** Scroll the field so the lesson's units and marks sit in the middle of the part the card leaves free. */
  function frameLesson() {
    const L = App.lesson, sc = $("fieldscroll"), svg = $("board");
    if (!L || !sc || !svg) return;
    const st = App.st, G = E.fieldOf(st), anchor = G.centre;
    const hexes = st.units.filter((u) => u.hp > 0 && G.dist(u.hex, anchor) <= 3).map((u) => u.hex).concat(Object.values(L.built.marks));
    if (!hexes.length) return;
    const r = sc.getBoundingClientRect(), at = hexes.map((h) => { const g = svg.querySelector(`.cell[data-hex="${h}"] polygon`); const b = g && g.getBoundingClientRect(); return b ? [b.left + b.width / 2 - r.left + sc.scrollLeft, b.top + b.height / 2 - r.top + sc.scrollTop] : null; }).filter(Boolean);
    if (!at.length) return;
    const over = lessonCardOver();
    const y = (Math.min(...at.map((p) => p[1])) + Math.max(...at.map((p) => p[1]))) / 2, x = at.reduce((s, p) => s + p[0], 0) / at.length;
    sc.scrollTop = Math.max(0, y - (over + (sc.clientHeight - over) / 2));
    if (sc.scrollWidth > sc.clientWidth + 2) sc.scrollLeft = Math.max(0, x - sc.clientWidth / 2);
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
      default: return false;
    }
  }

  Object.assign(GGApp, { primerHomeLine: homeLine, learnItem, renderLearn, renderChapter, startLesson, rebuildLesson, leaveLesson, lessonGate,
    lessonAfter, lessonCardOver, renderLesson, renderLessonCard, renderLessonSheet, lessonMarks, lessonDim, onPrimerAction });
})();

/* Flagfall Arena — board app (Brief 045): the attack overlay (Brief 039). */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, $, FXD, UI, fmt, Store, App, Anim, iconKey, iconShape } = GGApp;   // core.js
  const { isBot, brainOf, rebuild } = GGApp;   // matches.js
  const { R, H, fld, boardH, pos, tr, svgOff, revealHex } = GGApp;   // field.js
  const { rideNow, setRideSeq } = GGApp;   // ride.js
  const { reduced } = GGApp;   // zoom.js
  // ---------- The attack overlay (Brief 039, Approved UI v10) ----------
  /* Every applied action plays in beats (fx.js): the attacker's line draws, the number floats from the unit hit, the
     reactions follow, a token moves only when the engine moved it. The beats are built from the action's own match-log
     entry (st.events) and draw over the engine's state: during them, a token can be shown where it was and with the HP
     it had until its hit lands; after them the field is exactly the engine's state. Nothing here reaches the rules. */
  const animSpeed = () => FXD.speedOf(Store.local("animSpeed"));
  const turnKeyNow = () => (App.match && App.st ? App.match.id + ":" + App.st.turn + App.st.toMove : "");
  // Brief 012-2: a watch link's t= starts showing at that turn: every turn before it plays as Skip plays it (no beats).
  const watchSkip = () => !!(App.match && App.match.watch && App.match.watch.t && App.st && App.st.phase === "play" && App.st.turn < App.match.watch.t);
  const skipping = () => (!!Anim.skip && Anim.skip === turnKeyNow()) || watchSkip();
  const botPause = () => (App.st && isBot(App.st.toMove) ? Math.max(0, +brainOf(App.st.toMove).settings.pauseMs || 0) : 0);
  /** The flag pill's centre (renderBoard draws it on the flag hex's outer edge). */
  function flagPillAt(team) {
    const G = fld(), [fx, fy] = pos(G.FLAG[team]), midY = pos(G.centre)[1];
    return [fx, fy < midY ? fy - H / 2 : fy + H / 2];
  }
  function fxCtx(st) {
    return { pos, fmt, line: (card) => UI.lineKind(st.rs, card), flagHex: (t) => fld().FLAG[t], flagPill: flagPillAt, specialKind: null };
  }
  /** Start the beats for an action just applied (ev: its match-log entry). Every action is remembered for the bot's
      timing, even one with nothing to draw. */
  function startPlay(st, action, ev, actor, turn, skip) {
    const now = performance.now();
    let play = null;
    if (!App.noAnim && !skip && ev && App.view === "play") {
      const ctx = fxCtx(st);
      if (action.type === "special" && ev.unit) ctx.specialKind = E.specialOf(st, E.unitByUid(st, ev.unit.uid));
      try { play = FXD.build(ev, ctx); } catch (e) { console.error("Attack overlay:", e); play = null; }
    }
    const rec = { t0: now, dur: 0, uids: play ? play.uids : new Set([action.uid, action.target, action.with].filter(Boolean)), play };
    if (play) {
      play.factor = FXD.SPEEDS[animSpeed()].factor; play.reduced = reduced();
      rec.dur = FXD.duration(play);
      if (rec.dur > 0) Anim.plays.push(rec);
    }
    Anim.last = rec;
    Anim.log.push({ t0: now, dur: rec.dur, uids: [...rec.uids], type: action.type, team: actor, turn, bot: isBot(actor), skip: !!skip });   // for the tests (GGAnim)
    if (Anim.log.length > 400) Anim.log.shift();
  }
  /** A tap, Skip or your own action: everything playing jumps to its end state. `quiet`: the caller redraws. */
  function finishAll(quiet) {
    if (!Anim.plays.length) return;
    const now = performance.now();
    for (const r of Anim.plays) r.dur = Math.min(r.dur, now - r.t0);
    if (Anim.last && Anim.last.dur > now - Anim.last.t0) Anim.last.dur = now - Anim.last.t0;
    Anim.plays = [];
    if (!quiet) fxPaint();
    if (GGApp.Think.ready && App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; GGApp.botTick(); }   // a held bot action may go sooner now
  }
  /** The units an action involves (for "two actions overlap only when they share no unit"). */
  function actionUids(st, a) {
    const out = new Set([a.uid, a.target, a.with].filter(Boolean));
    if (a.type === "special") { try { const u = E.unitByUid(st, a.uid), t = E.unitByUid(st, a.target); for (const h of E.specialHits(st, u, t)) out.add(h.uid); } catch (e) { /* the engine refuses it anyway */ } }
    return out;
  }
  /** When the bot's decided action may land (performance.now() clock). */
  function botLandAt(st, a) {
    return FXD.nextStart(animSpeed(), Anim.last, { pause: botPause(), skip: skipping(), reduced: reduced(), plays: Anim.plays.filter((r) => performance.now() < r.t0 + r.dur), uids: actionUids(st, a), all: a.type === "end" });
  }
  /** §4.9: before an opponent's attack plays, the acting unit is in view; if the target is out of view, both. */
  function revealAction(st, a) {
    const u = a.uid && E.unitByUid(st, a.uid);
    if (!u || u.hp <= 0 || !u.hex) return;
    const t = a.target && E.unitByUid(st, a.target);
    if (t && t.hex && t.hp > 0) revealPair(u.hex, t.hex); else revealHex(u.hex);
  }
  function revealPair(h1, h2) {
    const sc = $("fieldscroll"), svg = $("board");
    if (!sc || !svg.clientHeight) return;
    if (GGApp.stopSlide) GGApp.stopSlide();
    const k = svg.clientHeight / boardH(), off = svgOff(svg), ys = [h1, h2].map((h) => pos(h)[1] * k + off[1]), xs = [h1, h2].map((h) => pos(h)[0] * k + off[0]);
    const vis = sc.clientHeight, visW = sc.clientWidth, m = R * k + 10;
    const inY = (y) => y > sc.scrollTop + 70 && y < sc.scrollTop + vis - 70, inX = (x) => x > sc.scrollLeft + 50 && x < sc.scrollLeft + visW - 50;
    if (ys.every(inY) && xs.every(inX)) return;
    const to = { behavior: reduced() ? "auto" : "smooth" };
    const lo = Math.min(...ys), hi = Math.max(...ys);
    to.top = Math.max(0, hi - lo + 2 * m <= vis ? (lo + hi) / 2 - vis / 2 : ys[0] - vis / 2);
    if (sc.scrollWidth > visW + 2) { const l = Math.min(...xs), r = Math.max(...xs); to.left = Math.max(0, r - l + 2 * m <= visW ? (l + r) / 2 - visW / 2 : xs[0] - visW / 2); }
    sc.scrollTo(to);
  }
  /** A token as the field draws it, for a unit the engine has removed while its beats still show it. */
  function ghostSvg(st, k) {
    const [x, y] = k.p, team = k.team === "N" ? "north" : "south";
    let g = `<g class="fxghost" opacity="${k.o.toFixed(3)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${tr}" fill="var(--${team})" stroke="${k.fk ? "var(--keeper)" : `var(--${team}Dark)`}" stroke-width="${k.fk ? 3 : 1.2}"/>`;
    if (App.ui.iconsOnly) g += iconShape(iconKey(st.rs, k.card), x, y, tr * 0.42, "#fff", 1.8);
    else g += iconShape(iconKey(st.rs, k.card), x, y - 3.5, tr * 0.33, "#fff", 1.6) + `<text x="${x.toFixed(1)}" y="${(y + tr * 0.76).toFixed(1)}" text-anchor="middle" font-size="${(tr * 0.55).toFixed(1)}" font-weight="600" fill="#fff" font-family="var(--num)">${fmt(k.hp)}</text>`;
    return g + `</g>`;
  }
  /** Draw the overlay for now and put each animated token where its beats have it; reset every other token to the
      engine's state. Called after every field redraw and on each animation frame while anything plays. */
  function fxPaint() {
    const svg = $("board"), layer = svg && svg.querySelector("#fxlayer"), st = App.st;
    if (!layer || !st) return;
    const now = performance.now();
    Anim.plays = Anim.plays.filter((r) => now < r.t0 + r.dur);
    const tok = {}, flags = {};
    let lines = "", ghosts = "";
    for (const r of Anim.plays) { const s = FXD.sample(r.play, now - r.t0); Object.assign(tok, s.tokens); Object.assign(flags, s.flags); lines += s.svg; }
    for (const g of svg.querySelectorAll("g.unit[data-uid], .reloaddot")) {   // Brief 066: a reload dot rides with its token
      const k = tok[g.dataset.uid || g.dataset.dot], hp = g.querySelector("text.hp");
      if (k && !k.ghost) {
        const [x, y] = pos(g.dataset.hex);
        g.setAttribute("transform", `translate(${(k.p[0] - x).toFixed(1)} ${(k.p[1] - y).toFixed(1)})`);
        if (hp) hp.textContent = fmt(k.hp);
        g.setAttribute("opacity", ((+g.dataset.op || 1) * k.o).toFixed(3));
      } else if (g.hasAttribute("transform") || (hp && hp.textContent !== hp.dataset.hp) || g.getAttribute("opacity") !== g.dataset.op) {
        g.removeAttribute("transform");
        if (hp) hp.textContent = hp.dataset.hp;
        if (g.dataset.op) g.setAttribute("opacity", g.dataset.op);
      }
    }
    for (const uid in tok) if (tok[uid].ghost) ghosts += ghostSvg(st, tok[uid]);
    for (const el of svg.querySelectorAll("text[data-flag]")) { const v = flags[el.dataset.flag]; el.textContent = v != null ? fmt(v) : el.dataset.val; }
    layer.innerHTML = ghosts + lines;
    if (Anim.plays.length && !Anim.raf) Anim.raf = requestAnimationFrame(() => { Anim.raf = 0; fxPaint(); });
  }
  window.GGAnim = () => ({ playing: Anim.plays.length, speed: animSpeed(), skip: skipping(), last: Anim.last ? { t0: Anim.last.t0, dur: Anim.last.dur } : null, log: Anim.log.slice(), now: performance.now() });
  /** Why Undo is unavailable (Undo is a board feature, not a rule: it can't take back a roll of the dice). */
  function undoWhy() {
    const a = App.match && App.match.actions[App.match.actions.length - 1];
    if (!a || a.type === "deploy") return "Nothing to undo this turn";
    if (a.type === "end") return "Can't undo past the start of the turn";
    if (["attack", "pull"].includes(a.type)) return "Can't undo an attack or pull: the dice have been rolled";
    if (a.type === "special") return "Can't undo a special once fired";   // Brief 026 §9
    return null;
  }
  function canUndo() {
    const r = App.st && App.st.phase === "play" && rideNow();
    if (r && (r.kind === "charge" ? r.from : r.taps.length || r.strike)) return true;   // Brief 012: Undo takes back a ride's last tap first
    const a = App.match && App.match.actions[App.match.actions.length - 1];
    return !!(a && App.st.phase === "play" && !isBot(App.st.toMove) && ["move", "swap", "brace", "warmup", "done"].includes(a.type));   // Brief 026: a warm-up too (no dice)
  }
  function undo() {
    if (!canUndo()) return;
    const r = rideNow();
    if (r && (r.kind === "charge" ? r.from : r.taps.length || r.strike)) {   // Brief 012: the last tap of the ride being aimed
      if (r.kind === "charge") r.from = null; else setRideSeq(r, r.seq.slice(0, -1));   // Brief 012-2 (F3): one tap back
      // Brief 060: a Breakaway tap taken back puts the ride back as it was, its strike's sheet included (Parry, Trample)
      App.ui.sheet = r.kind === "breakaway" && r.strike ? GGApp.specialSheet(r.strike) : null; GGApp.render(); return;
    }
    finishAll(true);
    App.match.actions.pop();
    rebuild();
    Object.assign(App.ui, { sel: null, ghost: null, armed: null, sheet: null, spRow: false, confirmEnd: false });
    Store.saveLive(App.match);
    GGApp.render();
  }

  Object.assign(GGApp, { animSpeed, turnKeyNow, skipping, startPlay, finishAll, botLandAt, revealAction, fxPaint,
    undoWhy, canUndo, undo });
})();

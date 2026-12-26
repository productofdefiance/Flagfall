/* Flagfall Arena — board app (Brief 045): field zoom, gestures, hot-seat views and the turn cue; the turn-start view (Brief 056).
   */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, SK, $, LIGHT, P, ic, Store, FORMATS, formatOf, App, Anim } = GGApp;   // core.js
  const { bothHuman, deployTeam, isBot } = GGApp;   // matches.js
  const { R, H, PAD, fld, boardW, boardH, pos, renderBoard, svgOff, updateEdges } = GGApp;   // field.js
  const { wide } = GGApp;   // sheets.js
  // ---------- Field zoom, gestures, hot-seat views and the turn cue (Brief 018, Approved UI v4) ----------
  /* Zoom is k, screen px per field unit (a hex is 2R = 60 units wide, so k = 1 is "close", 60 px hexes). ui.zoom null
     means "far" (fill the width on a phone, the whole field on desktop) and follows the screen size. */
  // The Editor, 22 Nov (second review of #54): "zoom in" goes to 100 px hexes on every format and screen. Pinch reaches 120 px.
  const K_CLOSE = 100 / (2 * R), K_MAX = 120 / (2 * R);
  /* The Editor, 23 Nov (fourth review): on a phone "zoom in" is the field's width (the old far view) and "zoom out" is
     the whole field; a phone starts zoomed in. Desktop: in = 100 px hexes, out = the whole field, starts zoomed out. */
  // Brief 012 (decision D): fields wider than 7v7's 9 columns (9v9, 13v13) open with 7v7's hexes, not the whole width.
  const kWidth = () => { const v = viewBox(), cols = Math.min(fld().NCOL, 9); return v.w ? Math.min(v.w, 560) / ((1.5 * (cols - 1) + 2) * R + 2 * PAD) : 1; };
  const kClose = () => (wide() ? K_CLOSE : kWidth());
  const viewBox = () => { const w = $("fieldwrap"); return { w: w.clientWidth, h: w.clientHeight }; };
  function kFar() {
    const v = viewBox();
    if (!v.w) return 1;
    // The whole field in view, phone and desktop (the Editor: third and fourth reviews of #54, closing F018-2).
    return Math.min(v.w / boardW(), v.h / boardH(), kWidth());
  }
  /** Where a match starts and what "no zoom chosen" means: the whole field on desktop, the field's width on a phone. */
  const kDefault = () => (wide() ? kFar() : kClose());
  function kMin() { const v = viewBox(); return Math.min(kFar(), v.w / boardW(), v.h / boardH()); }
  const clampK = (k) => Math.max(kMin(), Math.min(K_MAX, k));
  const curK = () => (App.ui.zoom == null ? kDefault() : clampK(App.ui.zoom));
  const hexPx = () => 2 * R * curK();
  /** Deployment (the Editor, 23 Nov): the deploying side's half of the field fills the view, its own end in view, on
      phone and desktop alike (no nearer than "zoom in", no further than "zoom out"). */
  function deployFit() {
    const t = App.ui.deployView, v = viewBox();
    if (!v.w) return;
    App.ui.deployView = null;
    const k = Math.max(kFar(), Math.min(kClose(), v.w / boardW(), v.h / (boardH() / 2)));
    App.ui.zoom = Math.abs(k - kDefault()) < 1e-6 ? null : k;
    App.ui.scrollEnd = t;
  }
  /** Size the field for the current zoom; redraw when icons-only switches (Brief 018 §8). */
  function applyZoom() {
    const svg = $("board"), sc = $("fieldscroll"), k = curK(), v = viewBox();
    if (!App.st || !v.w) return;
    const w = boardW() * k, h = boardH() * k;
    svg.style.width = w.toFixed(1) + "px"; svg.style.height = h.toFixed(1) + "px";
    svg.style.marginLeft = svg.style.marginRight = w < v.w ? ((v.w - w) / 2).toFixed(1) + "px" : "0";
    svg.style.marginTop = h < v.h && App.ui.zoom != null ? ((v.h - h) / 2).toFixed(1) + "px" : "0";
    sc.classList.toggle("panx", w > v.w + 1);
    if ((hexPx() < 50) !== !!App.ui.iconsOnly && App.view === "play") renderBoard();
    renderZoomBtn(); renderHexPill();
  }
  // ---- Brief 042: the hex size readout, a tuning tool (Settings → FIELD → Hex size; kept on this phone only) ----
  const hexPillOn = () => Store.local("hexSize") === true;
  /** The zoom state's word: default (no zoom chosen), in, out, or custom (a pinch, the wheel or the deployment fit
      landing anywhere else). */
  function zoomWord() {
    if (App.ui.zoom == null) return "default";
    const k = curK(), near = (x) => Math.abs(k - x) / x < 1e-3;
    return near(kClose()) ? "in" : near(kFar()) ? "out" : "custom";
  }
  /** The readout's line: the hex's width corner to corner (hexPx, CSS px), the field area, the screen's pixel ratio,
      the match's format and the zoom state. */
  function hexLine() {
    const v = viewBox(), r = window.devicePixelRatio || 1, o = (App.match && App.match.opts) || {};
    const fm = o.format ? formatOf(o.format) : FORMATS.find((f) => f.size === o.size) || formatOf(null);
    return `Hex ${Math.round(hexPx())} px \u00b7 view ${Math.round(v.w)} \u00d7 ${Math.round(v.h)} \u00b7 \u00d7${Number.isInteger(r) ? r : r.toFixed(2)} \u00b7 ${GGApp.sizeLabel(fm)} \u00b7 ${zoomWord()}`;
  }
  function renderHexPill() {
    const el = $("hexpill"); if (!el) return;
    const on = hexPillOn() && App.view === "play" && !!App.st && !!viewBox().w;
    el.hidden = !on;
    if (!on) return;
    const line = hexLine();
    el.dataset.line = line;
    if (!(App.ui.hexCopied > Date.now())) el.textContent = line;
  }
  async function copyHexLine() {
    const el = $("hexpill"), line = el.dataset.line || hexLine();
    try { await navigator.clipboard.writeText(line); } catch (e) {
      const ta = document.createElement("textarea"); ta.value = line; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (err) { /* nothing more to try */ } ta.remove();
    }
    App.ui.hexCopied = Date.now() + 1000; el.textContent = "Copied";
    clearTimeout(App.ui.hexCopyTimer);
    App.ui.hexCopyTimer = setTimeout(() => { App.ui.hexCopied = 0; renderHexPill(); }, 1000);
  }
  /** The board point (field units) under a point of the field view (px from its top left). */
  function boardAt(fx, fy) {
    const sc = $("fieldscroll"), svg = $("board"), k = curK();
    return [(sc.scrollLeft + fx - svgOff(svg)[0]) / k, (sc.scrollTop + fy - svgOff(svg)[1]) / k];
  }
  /** Zoom to k keeping board point bp at view point (fx, fy). */
  function zoomTo(k, bp, fx, fy) {
    App.ui.zoom = clampK(k);
    applyZoom();
    const sc = $("fieldscroll"), svg = $("board"), kk = curK();
    sc.scrollLeft = bp[0] * kk + svgOff(svg)[0] - fx;
    sc.scrollTop = bp[1] * kk + svgOff(svg)[1] - fy;
    requestAnimationFrame(updateEdges);
  }
  /** The zoom button (§6): snaps to close (on the selected unit, else the view's centre) or far, 250 ms. */
  function zoomStep(dir) {
    const v = viewBox(), k0 = curK(), inward = dir ? dir > 0 : k0 < kClose() * 0.98;
    const k1 = inward ? kClose() : kFar();
    const c = [v.w / 2, v.h / 2], from = boardAt(c[0], c[1]);
    const sel = App.ui.sel && E.unitByUid(App.st, App.ui.sel);
    const to = inward && sel && sel.hp > 0 && sel.hex ? pos(sel.hex) : from;
    const t0 = performance.now(), dur = reduced() ? 0 : 250;
    const step = (now) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const k = k0 * Math.pow(k1 / k0, e), bp = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
      zoomTo(k, bp, c[0], c[1]);
      if (t < 1) requestAnimationFrame(step); else { App.ui.zoom = Math.abs(k1 - kDefault()) < 1e-6 ? null : k1; applyZoom(); }
    };
    requestAnimationFrame(step);
  }
  const ZOOM_IN = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M8.5 12h7"/><path d="M12 8.5v7"/>';
  const ZOOM_OUT = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M8.5 12h7"/>';
  P.zoomIn = ZOOM_IN; P.zoomOut = ZOOM_OUT;
  P.showField = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M12 8v8"/><path d="M8.5 10l7 4"/><path d="M15.5 10l-7 4"/>';
  function renderZoomBtn() {
    const b = $("zoombtn"); if (!b) return;
    // "Within 10% of each other": the gap measured against the smaller of the two (7v7 on a 393 px phone: 54 and 60 px
    // hexes, 11% apart, so the button shows).
    const far = kFar(), close = kClose(), hide = Math.abs(far - close) / Math.min(far, close) < 0.1;
    b.hidden = hide;
    const inward = curK() < kClose() * 0.98, want = inward ? "in" : "out";
    if (b.dataset.dir !== want) { b.dataset.dir = want; b.innerHTML = ic(inward ? "zoomIn" : "zoomOut", 20); b.setAttribute("aria-label", inward ? "Zoom in" : "Zoom out"); }
  }
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---- Gestures (§6): one finger pans, two pinch; a touch that moves more than 8 px is never a tap ----
  const GS = { pts: new Map(), mode: null, sx: 0, sy: 0, sl: 0, stp: 0, vx: 0, vy: 0, lt: 0, lx: 0, ly: 0 };
  const blockTaps = (ms) => { App.ui.tapBlock = Date.now() + (ms || 350); };
  const tapsBlocked = () => Date.now() < (App.ui.tapBlock || 0);
  /** A pointer's position in the field view, in its own (unturned) coordinates: in view 3 on South's turn the whole
      screen is turned, so physical movement runs the other way. */
  function local(x, y) {
    const r = $("fieldscroll").getBoundingClientRect();
    return App.ui.rot ? [r.right - x, r.bottom - y] : [x - r.left, y - r.top];
  }
  /** Once a gesture is a pan or a pinch, the field area holds its fingers: a redraw replaces the hexes under them, and
      a finger whose element is gone would stop reporting (review of #54: a pinch that started on your own unit did nothing). */
  function holdPointers() {
    const sc = $("fieldscroll");
    for (const id of GS.pts.keys()) { try { sc.setPointerCapture(id); } catch (err) { /* finger already lifted */ } }
  }
  function gDown(e) {
    if (App.view !== "play" || !App.st || (e.pointerType === "mouse" && e.button !== 0)) return;
    GS.pts.set(e.pointerId, local(e.clientX, e.clientY));
    const sc = $("fieldscroll");
    if (GS.pts.size === 1) {
      const [x, y] = GS.pts.get(e.pointerId);
      Object.assign(GS, { mode: App.ui.drag ? "drag" : "tap", sx: x, sy: y, sl: sc.scrollLeft, stp: sc.scrollTop, vx: 0, vy: 0, lt: performance.now(), lx: x, ly: y });
      cancelAnimationFrame(GS.inertia);
    } else if (GS.pts.size === 2) {
      // A second finger cancels any tap, preview drag or swap in progress.
      if (App.ui.drag) { const was = App.ui.drag.active; App.ui.drag = null; if (was) { App.ui.ghost = null; GGApp.render(); } }
      const [a, b] = [...GS.pts.values()];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      Object.assign(GS, { mode: "pinch", d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k0: curK(), bp: boardAt(m[0], m[1]) });
      blockTaps(); holdPointers();
    }
  }
  function gMove(e) {
    if (!GS.pts.has(e.pointerId)) return;
    const p = local(e.clientX, e.clientY); GS.pts.set(e.pointerId, p);
    const sc = $("fieldscroll");
    if (GS.mode === "tap" && !App.ui.drag && Math.hypot(p[0] - GS.sx, p[1] - GS.sy) > 8) { GS.mode = "pan"; blockTaps(); holdPointers(); }
    if (GS.mode === "pan") {
      e.preventDefault();
      sc.scrollLeft = GS.sl - (p[0] - GS.sx); sc.scrollTop = GS.stp - (p[1] - GS.sy);
      const now = performance.now(), dt = Math.max(1, now - GS.lt);
      GS.vx = 0.7 * GS.vx + 0.3 * ((p[0] - GS.lx) / dt); GS.vy = 0.7 * GS.vy + 0.3 * ((p[1] - GS.ly) / dt);
      GS.lt = now; GS.lx = p[0]; GS.ly = p[1];
    } else if (GS.mode === "pinch" && GS.pts.size >= 2) {
      e.preventDefault();
      const [a, b] = [...GS.pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoomTo(GS.k0 * d / GS.d0, GS.bp, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
  }
  function gUp(e) {
    if (!GS.pts.has(e.pointerId)) return;
    GS.pts.delete(e.pointerId);
    if (GS.mode === "pan" || GS.mode === "pinch") blockTaps();
    if (GS.pts.size) { if (GS.mode === "pinch") GS.mode = "lifting"; return; }
    if (GS.mode === "pan" && e.type === "pointerup" && performance.now() - GS.lt < 80) {
      const sc = $("fieldscroll"); let vx = GS.vx * 16, vy = GS.vy * 16;
      const glide = () => { vx *= 0.94; vy *= 0.94; sc.scrollLeft -= vx; sc.scrollTop -= vy; if (Math.abs(vx) + Math.abs(vy) > 0.5) GS.inertia = requestAnimationFrame(glide); };
      GS.inertia = requestAnimationFrame(glide);
    }
    GS.mode = null;
  }
  function gWheel(e) {
    if (App.view !== "play" || !App.st) return;
    e.preventDefault();
    const [fx, fy] = local(e.clientX, e.clientY);
    zoomTo(curK() * Math.exp(-e.deltaY * 0.0015), boardAt(fx, fy), fx, fy);
  }

  // ---- Hot-seat views (§3, §4) ----
  const VIEWS3 = [["handoff", "Handoff", "Pass the phone. North stays at the top."], ["flip", "Flip", "Pass the phone. The field turns so your flag is always at the bottom."], ["table", "Face to Face", "Phone flat between you. The screen turns to face whoever is playing."]];
  /** The view this match is shown in: always Handoff unless both players are human; Face to Face only under 900 px. */
  function hsView() {
    const m = App.match;
    if (!m || !bothHuman()) return "handoff";
    const v = m.view || "handoff";
    return v === "table" && wide() ? "handoff" : v;
  }
  function moverNow() {
    const st = App.st;
    if (!st) return "N";
    if (st.phase === "play") return st.toMove;
    if (st.phase === "deploy") return deployTeam() || App.ui.lastMover || "N";
    return App.ui.lastMover || "N";
  }
  /** How the screen should be for the side to move: flip = the field drawn turned; rot = the interface turned (view 3). */
  function wantOrient() {
    const v = hsView(), t = moverNow();
    if (v === "flip") return { flip: t === "N", rot: false };
    if (v === "table") return { flip: t === "N", rot: t === "S" };
    return { flip: false, rot: false };
  }
  /** Put the orientation in place now (no animation), keeping the same part of the field in view. */
  function setOrient(w) {
    const ui = App.ui, sc = $("fieldscroll"), v = viewBox();
    const flipChanged = !!ui.flip !== w.flip;
    const c = flipChanged && App.st ? boardAt(v.w / 2, v.h / 2) : null;
    ui.flip = w.flip; ui.rot = w.rot;
    document.body.classList.toggle("turned", !!w.rot);
    if (c) { renderBoard(); const k = curK(), svg = $("board"); sc.scrollLeft = (boardW() - c[0]) * k + svgOff(svg)[0] - v.w / 2; sc.scrollTop = (boardH() - c[1]) * k + svgOff(svg)[1] - v.h / 2; }
  }
  /** The turn animation (§4): view 2 spins the field 180° about the middle of the view; view 3 turns everything but
      the field (the field is turned back the other way meanwhile, so it stays put). 400 ms; at once with reduced motion. */
  function turnAnim(w, done) {
    const ui = App.ui, sc = $("fieldscroll"), svg = $("board"), body = document.body;
    if (reduced()) { setOrient(w); done(); return; }
    ui.anim = true; renderTag();
    const finish = () => {
      for (const el of [svg, sc, body]) { el.style.transition = "none"; el.style.transform = ""; el.style.transformOrigin = ""; }
      setOrient(w);
      void body.offsetWidth;
      for (const el of [svg, sc, body]) el.style.transition = "";
      ui.anim = false; done();
    };
    const ease = "transform 400ms ease-in-out";
    if (w.rot !== !!ui.rot) {
      body.style.transition = "none"; body.style.transformOrigin = "50% 50%";
      body.style.transform = w.rot ? "rotate(0deg)" : "rotate(180deg)";
      body.classList.remove("turned");
      void body.offsetWidth;
      body.style.transition = ease; sc.style.transition = ease;
      body.style.transform = w.rot ? "rotate(180deg)" : "rotate(0deg)";
      sc.style.transform = w.rot ? "rotate(-180deg)" : "rotate(180deg)";
    } else {
      const v = viewBox();
      svg.style.transformOrigin = `${(sc.scrollLeft + v.w / 2 - svgOff(svg)[0]).toFixed(1)}px ${(sc.scrollTop + v.h / 2 - svgOff(svg)[1]).toFixed(1)}px`;
      svg.style.transition = ease; void svg.offsetWidth;
      svg.style.transform = "rotate(180deg)";
    }
    setTimeout(finish, 420);
  }

  // ---- The turn cue (§2): the edge tag ----
  /** The turn the tag is about: play turns, and each side's hot-seat deployment once its cover is down. */
  function tagKey() {
    const st = App.st;
    if (!st || App.ui.cover) return null;   // every game type (the Editor, 23 Nov: bot games, watch and replay too)
    if (st.phase === "play") return "P" + st.turn + st.toMove;
    if (st.phase === "deploy" && deployTeam()) return "D" + deployTeam();
    return null;
  }
  function renderTag() {
    const el = $("edgetag"); if (!el) return;
    const st = App.st, key = tagKey();
    // The Editor, 22 Nov (review of #54): the tag stays up for the whole turn; it goes when the turn passes.
    const show = !!key && !App.ui.anim && App.view === "play";
    if (key && st) {
      const t = st.phase === "play" ? st.toMove : deployTeam(), bg = SK.tagColor ? SK.tagColor(t) : LIGHT[t];
      el.className = "edgetag " + (t === "N" ? "n" : "s");
      el.style.background = bg; el.style.color = SK.tagInk ? SK.tagInk(bg) : "#1f2421";
      el.textContent = `${st.names[t]} ${st.phase === "play" ? "plays" : "deploys"}`;
      // Desktop (third review): the tag hangs under its side's name in the scoreboard, never off at the field's far edge.
      const names = document.querySelectorAll("#topbar .tb-row .tb-name"), nm = names[t === "N" ? 0 : 1], fw = $("fieldwrap");
      el.style.left = el.style.right = "";
      el.classList.toggle("float", wide() && !!nm);
      if (wide() && nm) {
        const r = nm.getBoundingClientRect(), f = fw.getBoundingClientRect(), pad = 12;
        if (t === "N") el.style.left = Math.max(0, r.left - f.left - pad) + "px";
        else el.style.right = Math.max(0, f.right - r.right - pad) + "px";
      }
    }
    el.classList.toggle("up", !show);
    el.setAttribute("aria-hidden", show ? "false" : "true");
  }

  // ---------- The turn-start view (Brief 056; replaces Brief 014's hot-seat snap) ----------
  /* Once at the start of each turn of a human side in play (against the bot once its turn has played out; in hot seat
     once the turn animation is done; the first turn when a human moves first; a saved match reopened on a human's turn),
     the field slides so that side's furthest-forward unit is in the middle of the view, at the zoom the player has. Not
     in deployment, a lesson, a bot-against-bot match or while a cover is up. It does not move again that turn
     (App.ui.snapped, the once-per-turn marker); the player can scroll freely after it, and a touch stops it.
     App.noTurnSlide (never set by the board) turns it off: sims/screens/compare.js sets it so its scripted screens compare
     like with like (F056-1). */
  const SLIDE_MS = 450;
  let Slide = null;
  function focusDue() {
    const st = App.st;
    return !!(st && st.phase === "play" && App.view === "play" && !App.lesson && !App.noTurnSlide && !isBot(st.toMove) && !App.ui.cover && !App.ui.anim && App.ui.snapped !== st.turn + st.toMove);
  }
  /** The side's living unit nearest the enemy's end of the field, along the field's length (from the field's own
      coordinates, so the same in every view); ties: fewer hexes to the enemy flag, then the lower unit id. */
  function frontUnit(st, team) {
    const G = fld(), ef = G.FLAG[E.foeOf(team)], row = (h) => G.geo(...G.parse(h))[1];
    const dir = row(ef) > row(G.FLAG[team]) ? 1 : -1;
    let best = null, bk = null;
    for (const u of E.alive(st)) {
      if (u.team !== team || !u.hex) continue;
      const k = [dir * row(u.hex), -G.dist(u.hex, ef)];
      if (!best || k[0] > bk[0] || (k[0] === bk[0] && (k[1] > bk[1] || (k[1] === bk[1] && u.uid < best.uid)))) { best = u; bk = k; }
    }
    return best;
  }
  /** Where the scroll goes to put a hex in the middle of the visible field, clamped at the field's edges. */
  function centreOn(h) {
    const sc = $("fieldscroll"), svg = $("board"), k = svg.clientHeight / boardH(), off = svgOff(svg), [px, py] = pos(h);
    const cl = (v, hi) => Math.max(0, Math.min(v, Math.max(0, hi)));
    return { top: cl(py * k + off[1] - sc.clientHeight / 2, sc.scrollHeight - sc.clientHeight), left: cl(px * k + off[0] - sc.clientWidth / 2, sc.scrollWidth - sc.clientWidth), hexH: H * k, hexW: 2 * R * k };
  }
  function stopSlide() {
    const s = Slide;
    if (!s) return;
    Slide = null; cancelAnimationFrame(s.raf);
    for (const ev of ["pointerdown", "touchstart", "wheel"]) s.sc.removeEventListener(ev, stopSlide, true);
  }
  /** A smooth slide (at once under reduced motion). The player's touch, wheel or any other scroll stops it. */
  function slideTo(top, left) {
    const sc = $("fieldscroll");
    stopSlide();
    sc.scrollTo({ top: sc.scrollTop, left: sc.scrollLeft, behavior: "auto" });   // ends a reveal's smooth scroll still running (the bot's last action, under Skip)
    if (reduced()) { sc.scrollTop = top; sc.scrollLeft = left; return; }
    const t0 = performance.now(), y0 = sc.scrollTop, x0 = sc.scrollLeft, s = { sc, raf: 0, at: [x0, y0] };
    for (const ev of ["pointerdown", "touchstart", "wheel"]) sc.addEventListener(ev, stopSlide, { capture: true, passive: true });
    const step = () => {
      if (Slide !== s) return;
      if (Math.abs(sc.scrollLeft - s.at[0]) > 2 || Math.abs(sc.scrollTop - s.at[1]) > 2 || App.ui.sel || App.ui.armed || App.ui.sheet) { stopSlide(); return; }   // moved by someone else, or the player has begun: they win
      const p = Math.min(1, (performance.now() - t0) / SLIDE_MS), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      sc.scrollTop = y0 + (top - y0) * e; sc.scrollLeft = x0 + (left - x0) * e;
      s.at = [sc.scrollLeft, sc.scrollTop];
      if (p < 1) s.raf = requestAnimationFrame(step); else stopSlide();
    };
    Slide = s; s.raf = requestAnimationFrame(step);
  }
  /** The turn-start view, for the turn `key` (turn + side). Waits for anything still playing on the field to end. */
  function turnFocus(key) {
    const st = App.st, sc = $("fieldscroll"), svg = $("board");
    if (!st || App.view !== "play" || st.phase !== "play" || st.turn + st.toMove !== key || !sc || !svg.clientHeight) return;
    const left = Math.max(0, ...Anim.plays.map((r) => r.t0 + r.dur - performance.now()));
    if (left > 0) { setTimeout(() => turnFocus(key), left + 20); return; }
    if (App.ui.sel || App.ui.armed || App.ui.sheet) return;   // the player has already started the turn: their view wins
    const u = frontUnit(st, st.toMove);
    if (!u) return;
    const to = centreOn(u.hex);
    if (Math.abs(to.top - sc.scrollTop) < to.hexH && Math.abs(to.left - sc.scrollLeft) < to.hexW) return;   // under a hex away: stay (no jitter)
    slideTo(to.top, to.left);
  }
  /** Scroll so a side's own end of the field is in view (its flag's end as drawn), across onto its flag if wider.
      Deployment's view (deployFit). */
  function scrollToEnd(t) {
    const sc = $("fieldscroll"), k = curK(), [fx, fy] = pos(fld().FLAG[t]), off = svgOff($("board")), v = viewBox();
    sc.scrollTop = fy < boardH() / 2 ? 0 : sc.scrollHeight - sc.clientHeight;
    sc.scrollLeft = Math.max(0, fx * k + off[0] - v.w / 2);
  }

  Object.assign(GGApp, { viewBox, curK, hexPx, deployFit, applyZoom, hexPillOn, hexLine, copyHexLine, boardAt,
    zoomTo, zoomStep, reduced, GS, tapsBlocked, gDown, gMove, gUp, gWheel, VIEWS3, moverNow, wantOrient, setOrient,
    turnAnim, renderTag, focusDue, frontUnit, turnFocus, stopSlide, scrollToEnd });
})();

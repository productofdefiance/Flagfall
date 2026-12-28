/* Flagfall Arena — the attack overlay (Brief 039, Approved UI v10). Screen only: no rules, nothing hashed or saved.
   Two halves, both free of the page so the tests can check them in Node:
   - drawing: each kind of unit's line (cut, thrust, arrow, lance), the specials' gold lines, the burst, the floating
     number, and Cavalry's helpers for Brief 012 (Charge, Breakaway, Trample, Pursuit). Everything is an SVG string in
     field units (a hex is 60 wide, a token's radius 18.6).
   - timing: a "play" is one applied action as beats (strike, hit, reactions, movement, fade). build() turns the
     match log's own entry for the action (st.events, Brief 018 §10.8) into a play; sample() says what the field shows
     at a moment: the overlay, and each animated token's position, HP number and opacity. After the last beat every
     token is exactly where the engine put it (sample returns nothing for it).
   Times are Slow's (factor 1). Medium and Fast multiply every time by their factor (§11.1). */
(function (root) {
  "use strict";
  const RED = "#c62828", GOLD = "#d9a514", INK = "#1f2421", WHITE = "#fff";
  // §4: the beats at Slow, in ms from the moment the action is applied.
  const T = { strike: 350, burst: 350, react: 800, step: 250, hold: 1400, fade: 300, end: 1700, hex: 120, rise: 1200, killFade: 300, ride: 700, swap: 350, reduced: 1000 };
  // §11.1: each speed's factor, and when the bot's next action may start ("end": after this one's beats and the
  // bot's pause; a number: that many ms after this one started).
  const SPEEDS = {
    slow: { factor: 1, gap: "end", label: "Slow", hint: "One attack at a time." },
    medium: { factor: 0.65, gap: 750, label: "Medium", hint: "Quicker attacks with a little overlap." },
    fast: { factor: 0.4, gap: 80, label: "Fast", hint: "Fastest, attacks almost at once." }
  };
  const DEFAULT_SPEED = "medium";
  const speedOf = (s) => (SPEEDS[s] ? s : DEFAULT_SPEED);

  // ---------- Vectors ----------
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const len = (a) => Math.hypot(a[0], a[1]), norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const perp = (u) => [-u[1], u[0]];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  const P = (p) => f1(p[0]) + " " + f1(p[1]);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const opAttr = (o) => (o >= 0.999 ? "" : ` opacity="${(Math.max(0, o)).toFixed(3)}"`);

  /** A stroke with its white underlay (3 units wider), along points; `p` (0..1) draws only that much of its length. */
  function stroke(pts, color, w, p, extra) {
    const cut = partial(pts, p == null ? 1 : p);
    if (cut.length < 2) return "";
    const d = "M" + cut.map(P).join("L");
    return `<path d="${d}" fill="none" stroke="${WHITE}" stroke-width="${f1(w + 3)}" stroke-linecap="round" stroke-linejoin="round"${extra || ""}/><path d="${d}" fill="none" stroke="${color}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${extra || ""}/>`;
  }
  /** The first fraction `p` of a polyline, by length. */
  function partial(pts, p) {
    if (p >= 1) return pts.slice();
    if (p <= 0) return [pts[0]];
    let total = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = len(sub(pts[i], pts[i - 1])); seg.push(l); total += l; }
    let want = total * p; const out = [pts[0]];
    for (let i = 0; i < seg.length; i++) {
      if (want <= seg[i]) { out.push(lerp(pts[i], pts[i + 1], seg[i] ? want / seg[i] : 0)); return out; }
      want -= seg[i]; out.push(pts[i + 1]);
    }
    return out;
  }
  /** A filled shape with a white edge `edge` wide outside it (the stroke is drawn under the fill). */
  const shape = (d, color, edge) => `<path d="${d}" fill="${color}" stroke="${WHITE}" stroke-width="${f1(2 * edge)}" stroke-linejoin="round" paint-order="stroke"/>`;
  /** A quadratic curve through mid-point m (between a and b): its control point. */
  const ctrlThrough = (a, b, m) => sub(mul(m, 2), mul(add(a, b), 0.5));

  // ---------- §2 The four lines ----------
  /** Cut (Melee): a lead stroke, then a crescent laid across the target. `head`: the slash shows. */
  function cut(A, B, color, p, head) {
    const u = norm(sub(B, A)), n = perp(u), S = sub(B, mul(u, 2));
    let out = stroke([add(A, mul(u, 15)), sub(S, mul(u, 16))], color, 3, p);
    if (head) {
      const t1 = add(sub(S, mul(u, 7)), mul(n, 20)), t2 = sub(sub(S, mul(u, 7)), mul(n, 20));
      const co = ctrlThrough(t1, t2, add(S, mul(u, 9))), ci = ctrlThrough(t1, t2, add(S, mul(u, 1)));
      out += shape(`M${P(t1)}Q${P(co)} ${P(t2)}Q${P(ci)} ${P(t1)}Z`, color, 2.4);
    }
    return out;
  }
  /** A leaf-shaped spearhead from `base` along u: `L` long, `W` wide at `at` from its base. */
  function leaf(base, u, L, W, at) {
    const n = perp(u), tip = add(base, mul(u, L)), mid = add(base, mul(u, at));
    const l1 = add(mid, mul(n, W / 2)), l2 = sub(mid, mul(n, W / 2));
    return `M${P(base)}Q${P(add(add(base, mul(u, at * 0.35)), mul(n, W * 0.5)))} ${P(l1)}Q${P(add(add(mid, mul(u, (L - at) * 0.45)), mul(n, W * 0.4)))} ${P(tip)}Q${P(add(sub(mid, mul(n, W * 0.4)), mul(u, (L - at) * 0.45)))} ${P(l2)}Q${P(add(sub(base, mul(n, W * 0.5)), mul(u, at * 0.35)))} ${P(base)}Z`;
  }
  /** Thrust (Anti-Cavalry; Reach the same, longer): a shaft and a leaf spearhead, its tip 5 short of the target. */
  function thrust(A, B, color, p, head) {
    const u = norm(sub(B, A)), tip = sub(B, mul(u, 5)), base = sub(tip, mul(u, 20));
    let out = stroke([add(A, mul(u, 15)), base], color, 3, p);
    if (head) out += shape(leaf(base, u, 20, 13, 8), color, 2.2);
    return out;
  }
  /** The arc's points: a quadratic from A to B bulging `bulge` × the distance, to the left of the line of fire. */
  function arcPts(A, B, bulge, t0, t1, n0) {
    const d = len(sub(B, A)), u = norm(sub(B, A)), n = perp(u), M = add(lerp(A, B, 0.5), mul(n, bulge * d)), C = ctrlThrough(A, B, M);
    const q = (t) => add(add(mul(A, (1 - t) * (1 - t)), mul(C, 2 * t * (1 - t))), mul(B, t * t));
    const out = [], k = n0 || 24;
    for (let i = 0; i <= k; i++) out.push(q(t0 + ((t1 - t0) * i) / k));
    return { pts: out, q };
  }
  /** A notched arrowhead whose tip is at `tip`, pointing along d. */
  function arrowHead(tip, d, color) {
    const n = perp(d), back = sub(tip, mul(d, 13)), notch = sub(tip, mul(d, 9));
    return shape(`M${P(tip)}L${P(add(back, mul(n, 6)))}L${P(notch)}L${P(sub(back, mul(n, 6)))}Z`, color, 1.6);
  }
  /** Fletching: four short strokes at the bow end, along the direction of flight d from point F. */
  function fletch(F, d, color) {
    const n = perp(d); let pts = "";
    for (const k of [0, 5]) { const a = add(F, mul(d, k)); for (const s of [1, -1]) pts += `M${P(a)}L${P(add(sub(a, mul(d, 5)), mul(n, 4 * s)))}`; }
    return `<path d="${pts}" fill="none" stroke="${WHITE}" stroke-width="4" stroke-linecap="round"/><path d="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  /** Arrow (Ranged): a curve over everything, drawn from 15% to 86% along it, a notched head and fletching. */
  function arrow(A, B, color, p, head, bulge) {
    const b = bulge == null ? 0.28 : bulge, pp = p == null ? 1 : p;
    const a = arcPts(A, B, b, 0.15, 0.15 + 0.71 * pp);
    let out = "";
    const dir0 = norm(sub(a.q(0.17), a.q(0.15)));
    out += fletch(a.q(0.15), dir0, color);
    out += stroke(a.pts, color, 2.4, 1);
    if (head) { const e = a.q(0.86), d = norm(sub(e, a.q(0.84))); out += arrowHead(add(e, mul(d, 4)), d, color); }
    return out;
  }
  /** Lance (Cavalry): a shaft 4.4 wide and a narrow point, its tip 3 short of the target. No speed marks. */
  function lance(A, B, color, p, head) {
    const u = norm(sub(B, A)), n = perp(u), tip = sub(B, mul(u, 3)), base = sub(tip, mul(u, 24));
    let out = stroke([add(A, mul(u, 8)), add(base, mul(u, 2))], color, 4.4, p);
    if (head) out += shape(`M${P(add(base, mul(n, 4.5)))}L${P(tip)}L${P(sub(base, mul(n, 4.5)))}Z`, color, 2.2);
    return out;
  }
  const LINES = { cut, thrust, arrow, lance };

  // ---------- §7 The specials, in gold ----------
  /** Arc Hit: one long gold blade swept round the attacker through every target, sharp at both ends. */
  function arcBlade(A, targets, color, p, head) {
    if (!targets.length) return "";
    const r = len(sub(targets[0], A)), angs = targets.map((t) => Math.atan2(t[1] - A[1], t[0] - A[0]));
    const mid = Math.atan2(angs.reduce((s, a) => s + Math.sin(a), 0), angs.reduce((s, a) => s + Math.cos(a), 0));
    const rel = angs.map((a) => { let d = a - mid; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; });
    const a0 = mid + Math.min(...rel) - 0.42, a1 = mid + Math.max(...rel) + 0.42, k = 32;
    const at = (a, rr) => [A[0] + rr * Math.cos(a), A[1] + rr * Math.sin(a)];
    const guide = []; for (let i = 0; i <= k; i++) guide.push(at(a0 + ((a1 - a0) * i) / k, r));
    let out = "";
    if (!head) return stroke(guide, color, 2, p);
    const outer = [], inner = [];
    for (let i = 0; i <= k; i++) { const s = i / k, w = 13 * Math.sin(Math.PI * s), a = a0 + (a1 - a0) * s; outer.push(at(a, r + 0.62 * w)); inner.push(at(a, r - 0.38 * w)); }
    out += `<path d="M${outer.map(P).join("L")}L${inner.reverse().map(P).join("L")}Z" fill="${color}" stroke="${WHITE}" stroke-width="4.8" stroke-linejoin="miter" paint-order="stroke"/>`;
    return out;
  }
  /** Arrow Storm: three gold arrows from the same point to the same point, apart only in the middle. */
  function storm(A, B, color, p, head) {
    return [-0.2, 0, 0.2].map((b) => arrow(A, B, color, p, head, b)).join("");
  }
  /** Javelin: straight; a gap from the thrower, a dotted gold trail, then the spear (shaft and leaf head). */
  function javelin(A, B, color, p, head) {
    const u = norm(sub(B, A)), D = len(sub(B, A)), tip = sub(B, mul(u, 4)), hb = sub(tip, mul(u, 19)), tail = sub(hb, mul(u, 18));
    const s0 = add(A, mul(u, 24)), da = `${f1(D * 0.05)} ${f1(D * 0.045)}`;
    const pp = p == null ? 1 : p;
    let out = stroke([s0, tail], color, 2.4, pp, ` stroke-dasharray="${da}" stroke-linecap="butt"`);
    if (head) out += stroke([tail, hb], color, 3, 1) + shape(leaf(hb, u, 19, 14, 7), color, 2.2);
    return out;
  }
  const SPECIAL_LINE = { arcHit: "arc", pickOff: "cut", bullseye: "arrow", arrowStorm: "storm", skewer: "thrust", javelin: "javelin" };
  /** One strike as drawn: `kind` a line (cut, thrust, arrow, lance) or a special shape (arc, storm, javelin). */
  function strike(s, p) {
    const color = s.gold ? GOLD : RED, head = p >= 1;
    if (s.shape === "route") return routeTrace(s.points, color, p);
    if (s.shape === "arc") return arcBlade(s.from, s.targets, color, p, head);
    if (s.shape === "storm") return storm(s.from, s.to, color, p, head);
    if (s.shape === "javelin") return javelin(s.from, s.to, color, p, head);
    return (LINES[s.shape] || cut)(s.from, s.to, color, p, head);
  }

  /** Brief 012-3: a ride's route traced behind the rider, solid gold (white edge), drawn out along `points` to the
      fraction p of its length, so the line follows the rider hex by hex. */
  function routeTrace(points, color, p) {
    if (!points || points.length < 2) return "";
    const segs = []; let total = 0;
    for (let i = 1; i < points.length; i++) { const l = len(sub(points[i], points[i - 1])); segs.push(l); total += l; }
    let want = total * clamp(p, 0, 1); const pts = [points[0]];
    for (let i = 1; i < points.length && want > 0; i++) {
      if (want >= segs[i - 1]) { pts.push(points[i]); want -= segs[i - 1]; } else { pts.push(lerp(points[i - 1], points[i], want / segs[i - 1])); want = 0; }
    }
    if (pts.length < 2) return "";
    const d = "M" + pts.map(P).join("L");
    return `<path d="${d}" fill="none" stroke="${WHITE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // ---------- §4 The burst and §5 the floating number ----------
  /** 8 short rays at 45°, from 24 to 31 from the unit's centre, 2.6 wide. */
  function burst(C, color, o) {
    let d = "";
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); d += `M${P([C[0] + 24 * c, C[1] + 24 * s])}L${P([C[0] + 31 * c, C[1] + 31 * s])}`; }
    return `<g${opAttr(o == null ? 1 : o)}><path d="${d}" stroke="${WHITE}" stroke-width="5.6" stroke-linecap="round"/><path d="${d}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  }
  // The board's 24-grid icons the numbers and badges carry (§5.4, §8). swap, pursuit and sliders are placeholders,
  // named so they're easy to replace (§8, §11.4).
  const ICONS = {
    parry: '<path d="M4 20 18 6"/><path d="M15 4h5v5"/><path d="M6 15l3 3"/><path d="M20 20 6 6"/><path d="M9 4H4v5"/><path d="M18 15l-3 3"/>',
    setspear: '<path d="M4.5 20.5 16 9"/><path d="M14.2 6.2 19.8 4.2l-2 5.6-2.4.2-1.4-1.4z"/><path d="M3 20.5h8"/><path d="M8.5 16.5l2 2"/>',
    special: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    placeholderSwap: '<path d="M4 8h15l-4-4"/><path d="M20 16H5l4 4"/>',
    placeholderPursuit: '<path d="M3 12h13"/><path d="M12 7l5 5-5 5"/><path d="M20 6v12"/>',
    placeholderSliders: '<path d="M4 6h10"/><path d="M18 6h2"/><circle cx="16" cy="6" r="2"/><path d="M4 12h3"/><path d="M11 12h9"/><circle cx="9" cy="12" r="2"/><path d="M4 18h12"/><circle cx="18" cy="18" r="2"/>',
    placeholderSkip: '<path d="M4.5 6l6 6-6 6"/><path d="M11.5 6l6 6-6 6"/><path d="M20 5v14"/>'
  };
  ICONS.swap = ICONS.placeholderSwap; ICONS.pursuit = ICONS.placeholderPursuit;
  // Rough text widths for IBM Plex Sans 700 at 14 (tabular digits), so the pill fits its number.
  const CW = { "−": 8.6, "-": 5.5, ".": 3.9, "·": 4.2, " ": 3.6, O: 10.6, U: 10, T: 8.4 };
  const textW = (s) => [...String(s)].reduce((w, c) => w + (CW[c] != null ? CW[c] : 8.4), 0);
  /** The floating number's pill (§5): centred 36 above the unit's centre (38 below with `below`); `rise` 0..1 lifts it
      7 units with a soft ease-out. kind: "hit" (red), "special" (gold edge, bolt), "kill" (ink), or a reaction with
      its icon (parry, setspear, swap, pursuit). */
  function floatPill(C, text, opt) {
    opt = opt || {};
    const icon = opt.icon ? ICONS[opt.icon] : null, rise = opt.rise == null ? 1 : opt.rise;
    const ease = 1 - Math.pow(1 - clamp(rise, 0, 1), 3);
    const cy = C[1] + (opt.below ? 38 : -36) - 7 * ease, iw = icon ? 13.2 + 3 : 0;
    const w = Math.max(30, textW(text) + iw + 16), x0 = C[0] - w / 2;
    const fill = opt.kill ? INK : RED, edge = opt.gold ? GOLD : WHITE, ew = opt.gold ? 2.2 : 1.6;
    let g = `<g class="fxnum"${opAttr(opt.o == null ? 1 : opt.o)}><rect x="${f1(x0)}" y="${f1(cy - 11.5)}" width="${f1(w)}" height="23" rx="11.5" fill="${fill}" stroke="${edge}" stroke-width="${ew}"/>`;
    if (icon) g += `<g transform="translate(${f1(x0 + 8)} ${f1(cy - 6.6)}) scale(0.55)" fill="none" stroke="${WHITE}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${icon}</g>`;
    g += `<text x="${f1(x0 + 8 + iw + textW(text) / 2)}" y="${f1(cy + 5)}" text-anchor="middle" font-size="14" font-weight="700" fill="${WHITE}" font-family="'IBM Plex Sans', system-ui, sans-serif">${text}</text></g>`;
    return g;
  }

  // ---------- §9 Cavalry's helpers (built here, wired by Brief 012) ----------
  /** Speed marks behind a rider moving along d: three strokes 9, 13 and 9 long, 8 apart, starting 24 behind it. */
  function speedMarks(C, d, o) {
    const u = norm(d), n = perp(u); let pts = "";
    [[9, -8], [13, 0], [9, 8]].forEach(([l, off]) => { const s = add(sub(C, mul(u, 24)), mul(n, off)); pts += `M${P(s)}L${P(sub(s, mul(u, l)))}`; });
    return `<g${opAttr(o == null ? 1 : o)}><path d="${pts}" stroke="${WHITE}" stroke-width="5" stroke-linecap="round"/><path d="${pts}" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  }
  /** A gold count disc (radius 9.5, ink number 11.5 bold). */
  const disc = (C, n) => `<circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="9.5" fill="${GOLD}" stroke="${WHITE}" stroke-width="1.6"/><text x="${f1(C[0])}" y="${f1(C[1] + 4)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}" font-family="'IBM Plex Sans', system-ui, sans-serif">${n}</text>`;
  const dashed = (pts, color, w, dash) => `<path d="M${pts.map(P).join("L")}" fill="none" stroke="${WHITE}" stroke-width="${f1(w + 3)}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map(P).join("L")}" fill="none" stroke="${color}" stroke-width="${f1(w)}" stroke-dasharray="${dash}" stroke-linecap="butt" stroke-linejoin="round"/>`;
  const hexOutline = (C, r, color, dash) => { const pts = [0, 1, 2, 3, 4, 5].map((i) => [C[0] + r * Math.cos((Math.PI / 3) * i), C[1] + r * Math.sin((Math.PI / 3) * i)]); return `<polygon points="${pts.map((p) => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${color}" stroke-width="2.2" stroke-dasharray="${dash}"/>`; };
  /** A badge (icon only) in the board's pill style: red = hurts you. */
  const badgePill = (C, icon, color) => `<g><rect x="${f1(C[0] - 9.5)}" y="${f1(C[1] - 7.5)}" width="19" height="15" rx="7.5" fill="${color || RED}" stroke="${WHITE}" stroke-width="1.2"/><g transform="translate(${f1(C[0] - 6)} ${f1(C[1] - 6)}) scale(0.5)" fill="none" stroke="${WHITE}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</g></g>`;
  const ring = (C, r, color, w) => `<circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="${r}" fill="none" stroke="${WHITE}" stroke-width="${w + 2.5}"/><circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  /** Charge, aiming (frame 25): the ride dashed in gold, a count disc on each ridden hex (1 to 3), HEAD-ON beside the
      last segment when head-on, the gold lance from the last hex into the target. `route`: rider's hex first. */
  function chargeAim(route, target, headOn) {
    let out = dashed(route, GOLD, 2.6, "7 5");
    route.slice(1).forEach((h, i) => (out += disc(h, i + 1)));
    const last = route[route.length - 1];
    out += lance(last, target, GOLD, 1, true);
    if (headOn && route.length > 1) {
      const a = route[route.length - 2], m = lerp(a, last, 0.5), n = perp(norm(sub(last, a))), c = add(m, mul(n, 20)), w = 58;
      out += `<g><rect x="${f1(c[0] - w / 2)}" y="${f1(c[1] - 8.5)}" width="${w}" height="17" rx="8.5" fill="${GOLD}" stroke="${WHITE}" stroke-width="1.4"/><text x="${f1(c[0])}" y="${f1(c[1] + 3.7)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${INK}" font-family="'IBM Plex Sans', system-ui, sans-serif" letter-spacing="0.4">HEAD-ON</text></g>`;
    }
    return out;
  }
  /** Breakaway, aiming (frame 27): the route dashed in gold to a dashed gold end hex, a gold ring and count disc on
      each enemy hit on the way, the red ring on the final target, the gold lance from the end hex to it.
      Brief 060 (Approved UI v15): `from`, parallel to `over`, the point a unit hit from the side is hit from (null when
      ridden over): it gets the same short gold lance as the strike, and its disc moves to the top left when that lance
      comes in from the right, so a lance never covers a number. */
  function breakawayAim(route, over, target, hexR, from) {
    let out = dashed(route, GOLD, 2.6, "7 5"), end = route[route.length - 1];
    out += hexOutline(end, (hexR || 30) - 3, GOLD, "5 3");
    over.forEach((c, i) => {
      const f = from && from[i];
      out += ring(c, 24.6, GOLD, 3);
      if (f) out += lance(f, c, GOLD, 1, true);
      out += disc(add(c, [f && f[0] > c[0] + 0.5 ? -16 : 16, -16]), i + 1);
    });
    out += ring(target, 24.6, RED, 4.5) + lance(end, target, GOLD, 1, true);
    return out;
  }
  /** Trample, aiming (frame 29): the attacker's own line, the dashed red "where you'll stand" hex on the swap hex and a
      red swap badge (icon only) at its top left. `line`: the attacker's line kind. */
  function trampleAim(A, B, line, hexR) {
    const r = hexR || 30;
    return (LINES[line] || cut)(A, B, RED, 1, true) + hexOutline(B, r - 3, RED, "5 3") + badgePill(add(B, [-0.86 * r * Math.cos(Math.PI / 6), -0.86 * r * Math.sin(Math.PI / 6)]), "swap", RED);
  }
  /** Pursuit, move preview (frame 31): the red pursuit badge at the top left of the hex where contact breaks. */
  function pursuitBadge(C, hexR) {
    const r = hexR || 30;
    return badgePill(add(C, [-0.86 * r * Math.cos(Math.PI / 6), -0.86 * r * Math.sin(Math.PI / 6)]), "pursuit", RED);
  }

  // ---------- Plays: an action as beats ----------
  /* A play: { t0, factor, reduced, strikes: [{shape, from, to, targets?, gold, at: 0}], hits: [{uid?, at: [x, y],
     text, kind, icon, t, below}], tokens: {uid: {path: [{t, p}], hp: [{t, v}], fadeAt?, gone?, ghost?}}, flags: {N|S:
     [{t, v}]}, marks: [{t0, t1, uid}], end }. Times are Slow's ms after t0. */
  /** The text in a floating number (§5.3, §4.6): "−6", "−4.5", "−9 · OUT". */
  const floatText = (n, out, fmt) => "−" + (fmt ? fmt(n) : String(Math.round(n * 100) / 100)) + (out ? " · OUT" : "");
  /** The HP a side of a match-log entry had left before the action, as shown: its HP, plus its flag's for a holder
      (the pool they share). The Editor, 4 Dec: no damage number shown may exceed it. */
  const leftOf = (ev, s) => Math.max(0, (s.hpBefore || 0) + (s.holder && ev.flag && ev.flag[s.team] ? ev.flag[s.team][0] : 0));
  /** A damage number capped at the HP left (display only). */
  const capTo = (n, left) => Math.min(n, Math.max(0, left));

  /** A play from the action's match-log entry. ctx: { pos(hex) → [x, y], line(card) → cut|thrust|arrow|lance,
      specialKind (the attacker's special key), flagPill(team) → [x, y], fmt }. Returns null for actions with nothing
      to draw (brace, warm-up, done, end). */
  function build(ev, ctx) {
    if (!ev || !ev.unit) return null;
    const fmt = ctx.fmt, u = ev.unit, pos = ctx.pos;
    const play = { strikes: [], hits: [], tokens: {}, flags: {}, marks: [], uids: new Set([u.uid]), end: 0, attacker: u.uid };
    const tok = (s) => (play.tokens[s.uid] = play.tokens[s.uid] || { path: [{ t: 0, p: pos(s.from) }], hp: [{ t: 0, v: s.hpBefore }], removed: s.removed, team: s.team, card: s.card, fk: s.fk, final: s.hpAfter, uid: s.uid });
    const slide = (s, hexes, t, perHex) => { const k = tok(s); let tt = t; for (let i = 1; i < hexes.length; i++) { tt += perHex; k.path.push({ t: tt, p: pos(hexes[i]), from: t + perHex * (i - 1) }); } return tt; };
    const hpStep = (s, t, v) => tok(s).hp.push({ t, v: Math.max(0, v) });
    const killAt = (s, t) => { const k = tok(s); k.fadeAt = t; };
    let last = 0;
    const act = ev.action;
    if (act === "move" || act === "swap") {
      const hexes = act === "swap" ? [u.from, u.to] : [u.from].concat((ev.path || [u.to]).filter((h, i, a) => !(i === 0 && h === u.from)));
      const tEnd = slide(u, hexes, 0, T.hex);
      if (act === "swap" && ev.targets) for (const o of ev.targets) { play.uids.add(o.uid); slide(o, [o.from, o.to], 0, T.hex); }
      let hp = u.hpBefore, left = leftOf(ev, u);
      for (const sp of ev.spear || []) {
        const i = Math.max(1, hexes.indexOf(sp.hex)), t = i * T.hex;
        hp -= sp.amount; play.uids.add(sp.by.uid);
        const out = sp.removed, n = capTo(sp.amount, left); left -= n;
        play.hits.push({ uid: u.uid, at: pos(sp.hex), text: floatText(n, out, fmt), kind: out ? "kill" : "hit", icon: out ? null : "setspear", t });
        hpStep(u, t, out ? 0 : hp); if (out) killAt(u, t);
        last = Math.max(last, t);
      }
      if (u.removed && !(ev.spear || []).length) killAt(u, tEnd);
      play.end = (ev.spear || []).length ? Math.max(tEnd, last + T.hold - T.burst + T.fade) : tEnd;
      return play;
    }
    if (act === "attack" || act === "special" || act === "pull") {
      const A = pos(u.from);
      if (act === "pull") {
        const team = ev.flagOf, at = ctx.flagPill(team);
        play.strikes.push({ shape: ctx.line(u.card), from: A, to: pos(ctx.flagHex(team)), gold: false });
        play.hits.push({ at, text: floatText(ev.flag && ev.flag[team] ? capTo(ev.dmg, ev.flag[team][0]) : ev.dmg, false, fmt), kind: "hit", t: T.strike, flag: true });
        if (ev.flag && ev.flag[team]) play.flags[team] = [{ t: 0, v: ev.flag[team][0] }, { t: T.strike, v: ev.flag[team][1] }];
        play.end = T.end;
        return play;
      }
      const tg = ev.targets || [];
      for (const x of tg) play.uids.add(x.uid);
      // Brief 012-3: Charge and Breakaway ride their route first (the Editor, 11 Dec). The rider slides hex by hex with
      // the gold route traced behind it; each enemy ridden over takes its hit as the rider reaches its hex, a set spear
      // or Pursuit on the rider floats where it happened; then the strike from where the ride ended, then the reactions.
      // A ride from where it stands (no hexes) plays as any special. Every fact is the engine's (ev.ride, ev.spear,
      // ev.pursuit); the field after the beats is the engine's state.
      const rideHexes = act === "special" && ev.ride && Array.isArray(ev.ride.path) && ev.ride.path.length > 1 ? ev.ride.path : null;
      let t0 = 0, from = A, here0 = u.from;
      const rideHit = new Set();   // spear and Pursuit entries already played during the ride
      let hpRide = u.hpBefore, leftRide = leftOf(ev, u);
      if (rideHexes) {
        const n = rideHexes.length - 1, per = Math.max(T.hex, T.ride / Math.max(n, 3)), at = (i) => per * i;
        const pts = rideHexes.map(pos);
        slide(u, rideHexes, 0, per);
        // The trace stays until the strike lands, then clears, so it doesn't sit on the HP numbers along the route.
        play.strikes.push({ shape: "route", from: pts[0], to: pts[n], points: pts, gold: true, t: 0, dur: per * n, fadeAt: per * n + T.strike });
        play.marks.push({ uid: u.uid, t0: 0, t1: per * n, dir: sub(pts[n], pts[0]) });
        for (const o of ev.ride.overHits || []) {   // ridden over: hit as the rider reaches the unit's hex
          const x = tg.find((y) => y.uid === o.uid); if (!x) continue;
          // Brief 060 (v3.15): hit from the side, as the rider reaches the hex the hit comes from (o.at on the route),
          // with the hit's own short gold lance from that hex to the unit.
          const i = rideHexes.indexOf(x.from), t = o.side && o.at ? at(o.at) : at(i > 0 ? i : rideHexes.indexOf(o.from) + 1);
          if (o.side) play.strikes.push({ shape: "lance", from: pos(o.from), to: pos(x.from), gold: true, t: Math.max(0, t - T.strike / 2), dur: T.strike / 2 });
          const out = x.removed;
          play.hits.push({ uid: x.uid, at: pos(x.from), text: floatText(capTo(x.dmg, leftOf(ev, x)), out, fmt), kind: out ? "kill" : "special", gold: true, icon: out ? null : "special", t });
          hpStep(x, t, out ? 0 : x.hpAfter); if (out) killAt(x, t);
          rideHit.add(x.uid); last = Math.max(last, t);
        }
        for (const [key, icon] of [["spear", "setspear"], ["pursuit", "pursuit"]]) for (const r of ev[key] || []) {   // on the rider, on the way
          const victim = r.victim ? r.victim.uid : r.uid, i = rideHexes.indexOf(r.hex);
          if (victim !== u.uid || i < 1 || !(r.amount > 0)) continue;   // Brief 069: a Pursuit without damage floats no number
          const t = at(i), by = r.by && r.by.uid ? r.by.uid : r.by;
          if (by) play.uids.add(by);
          hpRide -= r.amount; const out = r.removed, k = capTo(r.amount, leftRide); leftRide -= k;
          play.hits.push({ uid: u.uid, at: pos(r.hex), text: floatText(k, out, fmt), kind: out ? "kill" : "hit", icon: out ? null : icon, t });
          hpStep(u, t, out ? 0 : hpRide); if (out) killAt(u, t);
          rideHit.add(r); last = Math.max(last, t);
        }
        t0 = per * n; from = pts[n]; here0 = rideHexes[n];
      }
      if (act === "attack") {
        const x = tg[0]; if (!x) return null;
        play.strikes.push({ shape: ctx.line(u.card), from: A, to: pos(x.from), gold: false });
      } else {
        const kind = ctx.specialKind, sh = SPECIAL_LINE[kind] || "cut";
        const main = tg.find((x) => x.uid === ev.target) || tg[0];
        if (!main) return null;
        // Brief 041: an Arc Hit centred on a hex (empty or a friend's) sweeps through that hex too
        if (sh === "arc") play.strikes.push({ shape: "arc", from: A, targets: (ev.centre && !tg.some((x) => x.from === ev.centre) ? [pos(ev.centre)] : []).concat(tg.map((x) => pos(x.from))), gold: true });
        else if (kind === "skewer") play.strikes.push({ shape: "thrust", from: A, to: pos(tg[tg.length - 1].from), gold: true });
        else play.strikes.push({ shape: rideHexes ? "lance" : sh, from, to: pos(main.from), gold: true, t: t0 });
      }
      // The hit: every target's number at once (one hit each), its HP changes at the same moment (after a ride, only
      // the strike's target: the units ridden over were hit on the way).
      const tHit = t0 + T.strike;
      for (const x of tg) {
        if (rideHit.has(x.uid)) continue;
        const out = x.removed;
        play.hits.push({ uid: x.uid, at: pos(x.from), text: floatText(capTo(x.dmg, leftOf(ev, x)), out, fmt), kind: out ? "kill" : act === "special" ? "special" : "hit", gold: act === "special", icon: act === "special" && !out ? "special" : null, t: tHit });
        hpStep(x, tHit, out ? 0 : x.hpAfter); if (out) killAt(x, tHit);
      }
      for (const team of ["N", "S"]) if (ev.flag && ev.flag[team] && ev.flag[team][0] !== ev.flag[team][1]) play.flags[team] = [{ t: 0, v: ev.flag[team][0] }, { t: tHit, v: ev.flag[team][1] }];
      last = Math.max(last, tHit);
      // Beat 2 (Laws 1.12): parry, then taking the hex (a melee kill), then the set spear it sets off.
      let t = t0 + T.react, hp = hpRide, here = here0, left = leftRide;
      // Brief 012-2: the fort blocks a parry (a holder attacking from its own flag) and the engine notes { by, fort: true }
      // with no amount: no parry float then (it read "NaN").
      if (ev.parry && !ev.parry.fort) {
        const by = tg.find((x) => x.uid === ev.parry.by);
        hp -= ev.parry.amount; play.uids.add(ev.parry.by);
        const out = ev.parry.removed, n = capTo(ev.parry.amount, left); left -= n;
        play.hits.push({ uid: u.uid, at: A, text: floatText(n, out, fmt), kind: out ? "kill" : "hit", icon: out ? null : "parry", t, by: by && by.uid });
        hpStep(u, t, out ? 0 : hp); if (out) killAt(u, t);
        last = t; t += T.step;
      }
      // Brief 069 (6.4): Quick Draw, in Parry's place: the archer's normal shot at the attacker, then the number.
      if (ev.quickDraw && !ev.quickDraw.fort) {
        const by = tg.find((x) => x.uid === ev.quickDraw.by);
        if (by) { play.strikes.push({ shape: ctx.line(by.card), from: pos(by.from), to: A, gold: false, t }); t += T.strike; }
        hp -= ev.quickDraw.amount; play.uids.add(ev.quickDraw.by);
        const out = ev.quickDraw.removed, n = capTo(ev.quickDraw.amount, left); left -= n;
        play.hits.push({ uid: u.uid, at: A, text: floatText(n, out, fmt), kind: out ? "kill" : "hit", icon: out ? null : "parry", t, by: by && by.uid });
        hpStep(u, t, out ? 0 : hp); if (out) killAt(u, t);
        last = t; t += T.step;
      }
      if (ev.take) {
        const tEnd = slide(u, [here0, ev.take], t, T.hex); here = ev.take;
        last = Math.max(last, t); t = tEnd;
      }
      for (const sp of ev.spear || []) {
        if (rideHit.has(sp)) continue;   // Brief 012-3: already played on the way
        play.uids.add(sp.by.uid);
        hp -= sp.amount; const out = sp.removed, n = capTo(sp.amount, left); left -= n;
        play.hits.push({ uid: u.uid, at: pos(sp.hex || here), text: floatText(n, out, fmt), kind: out ? "kill" : "hit", icon: out ? null : "setspear", t });
        hpStep(u, t, out ? 0 : hp); if (out) killAt(u, t);
        last = t; t += T.step;
      }
      if (rideHexes) for (const pu of ev.pursuit || []) {   // Brief 012-3: Pursuit after taking the hex (not on the way)
        if (rideHit.has(pu) || pu.uid !== u.uid || !(pu.amount > 0)) continue;
        play.uids.add(pu.by);
        hp -= pu.amount; const out = pu.removed, n = capTo(pu.amount, left); left -= n;
        play.hits.push({ uid: u.uid, at: pos(pu.hex || here), text: floatText(n, out, fmt), kind: out ? "kill" : "hit", icon: out ? null : "pursuit", t });
        hpStep(u, t, out ? 0 : hp); if (out) killAt(u, t);
        last = t; t += T.step;
      }
      if (hp !== u.hpAfter && !u.removed) hpStep(u, last, u.hpAfter);
      // Lines and numbers hold to 1.4 s and are gone by 1.7 s (§4.4); a later reaction's number still gets 0.6 s up.
      play.end = Math.max(t0 + T.end, t, last + (T.hold - T.react) + T.fade);
      placeBelow(play);
      return play;
    }
    return null;
  }


  // ---------- §9 Cavalry's plays (Brief 012 calls these with its engine's facts) ----------
  /* Each takes points and numbers, not engine state: unit = { uid, team, card, fk, hpBefore, hpAfter, removed }. */
  const newPlay = () => ({ strikes: [], hits: [], tokens: {}, flags: {}, marks: [], uids: new Set(), end: 0 });
  function tokOf(play, unit, p0) {
    play.uids.add(unit.uid);
    return (play.tokens[unit.uid] = play.tokens[unit.uid] || { path: [{ t: 0, p: p0 }], hp: [{ t: 0, v: unit.hpBefore }], removed: !!unit.removed, team: unit.team, card: unit.card, fk: unit.fk, uid: unit.uid });
  }
  function hitOn(play, unit, at, n, t, opt) {
    const k = play.tokens[unit.uid] || tokOf(play, unit, at), out = !!unit.removed && !(opt && opt.notOut);
    play.hits.push(Object.assign({ uid: unit.uid, at, text: floatText(unit.hpBefore !== undefined ? capTo(n, unit.hpBefore) : n, out, opt && opt.fmt), kind: out ? "kill" : opt && opt.gold ? "special" : "hit", t }, opt || {}, { icon: out ? null : opt && opt.icon }));
    k.hp.push({ t, v: out ? 0 : unit.hpAfter });
    if (out) k.fadeAt = t;
    return t;
  }
  /** Charge (frame 26) and Breakaway (frame 28), played: speed marks, the rider slides along its route over 0.7 s
      (each enemy ridden over floats its number as the rider passes it), then the gold lance strikes the target. spec:
      { rider, route: [points, rider's first], target: { unit, at, dmg }, over: [{ unit, at, dmg, i }] (i: the route
      index where the rider passes it), fmt }. */
  function ride(spec) {
    const play = newPlay(), route = spec.route, n = route.length - 1, k = tokOf(play, spec.rider, route[0]), per = T.ride / Math.max(1, n);
    for (let i = 1; i <= n; i++) k.path.push({ from: per * (i - 1), t: per * i, p: route[i] });
    play.marks.push({ uid: spec.rider.uid, t0: 0, t1: T.ride, dir: sub(route[n], route[0]) });
    let last = 0;
    for (const o of spec.over || []) last = hitOn(play, o.unit, o.at, o.dmg, per * (o.i || 1), { gold: true, icon: "special", fmt: spec.fmt });
    const tg = spec.target;
    if (tg) {
      play.strikes.push({ shape: "lance", from: route[n], to: tg.at, gold: true, t: T.ride, dur: T.strike });
      last = hitOn(play, tg.unit, tg.at, tg.dmg, T.ride + T.strike, { gold: true, icon: "special", fmt: spec.fmt });
    }
    play.end = Math.max(T.ride, last + T.hold - T.burst + T.fade);
    return play;
  }
  /** Trample (frame 30), played: the attacker's hit (beat 1), then in beat 2 both tokens swap hexes (0.35 s) and the
      attacker's number floats with the swap icon, below its token. spec: { attacker, A, defender, B, line, dmg,
      trample, fmt }. */
  function trample(spec) {
    const play = newPlay(), ka = tokOf(play, spec.attacker, spec.A), kd = tokOf(play, spec.defender, spec.B);
    play.strikes.push({ shape: spec.line || "cut", from: spec.A, to: spec.B, gold: false });
    const d = Object.assign({}, spec.defender, { removed: false });
    hitOn(play, d, spec.B, spec.dmg, T.strike, { fmt: spec.fmt });
    ka.path.push({ from: T.react, t: T.react + T.swap, p: spec.B }); kd.path.push({ from: T.react, t: T.react + T.swap, p: spec.A });
    hitOn(play, spec.attacker, spec.B, spec.trample, T.react + T.swap, { icon: "swap", below: true, fmt: spec.fmt });
    play.end = T.react + T.swap + T.hold - T.burst + T.fade;
    return play;
  }
  /** Pursuit (frame 32), played: the unit moves; as it leaves contact the braced Light Cavalry's lance (red) strikes it
      and the number floats with the pursuit icon, no word. spec: { mover, path: [points], breakAt (index of the hex
      where contact breaks), pursuer: { uid, at }, dmg, fmt }. */
  function pursuit(spec) {
    const play = newPlay(), k = tokOf(play, spec.mover, spec.path[0]);
    for (let i = 1; i < spec.path.length; i++) k.path.push({ from: T.hex * (i - 1), t: T.hex * i, p: spec.path[i] });
    const tb = T.hex * (spec.breakAt || 1);
    play.uids.add(spec.pursuer.uid);
    play.strikes.push({ shape: "lance", from: spec.pursuer.at, to: spec.path[spec.breakAt || 1], gold: false, t: tb - T.strike / 2, dur: T.strike / 2 });
    const last = hitOn(play, spec.mover, spec.path[spec.breakAt || 1], spec.dmg, tb, { icon: "pursuit", fmt: spec.fmt });
    play.end = Math.max(T.hex * (spec.path.length - 1), last + T.hold - T.burst + T.fade);
    return play;
  }

  /** §5.1: a number goes 38 below its unit when 36 above would sit on another unit of the same action. */
  function placeBelow(play) {
    const others = (uid) => Object.values(play.tokens).filter((k) => k.uid !== uid).map((k) => k.path[0].p).concat(uid !== play.attacker ? play.strikes.map((s) => s.from) : []);
    for (const h of play.hits) {
      if (!h.uid || h.flag) continue;
      const c = [h.at[0], h.at[1] - 36];
      if (others(h.uid).some((p) => len(sub(p, c)) < 18.6 + 11.5)) h.below = true;
    }
  }
  /** When the lines and numbers start to fade, and when they're gone (Slow ms). */
  const fadeFrom = (play) => play.end - T.fade;
  /** What the field shows `ms` (real) after a play started: { svg, tokens: {uid: {p, hp, o, ghost}}, flags }. */
  function sample(play, ms) {
    const f = play.factor || 1, red = !!play.reduced;
    const t = red ? play.end : ms / f;   // reduced motion: the finished picture
    const out = { svg: "", tokens: {}, flags: {} };
    const life = red ? (ms < T.reduced ? 1 : 0) : t < fadeFrom(play) ? 1 : clamp(1 - (t - fadeFrom(play)) / T.fade, 0, 1);
    if (!red && ms >= play.end * f) return out;
    if (red && ms >= T.reduced) return out;
    // Tokens: position along their path, HP number, opacity; a removed unit is drawn as a ghost until the end.
    for (const uid in play.tokens) {
      const k = play.tokens[uid];
      let p = k.path[0].p;
      for (let i = 1; i < k.path.length; i++) { const s = k.path[i]; if (t >= s.t) p = s.p; else if (t > s.from) { p = lerp(k.path[i - 1].p, s.p, (t - s.from) / (s.t - s.from)); break; } else break; }
      let hp = k.hp[0].v; for (const s of k.hp) if (t >= s.t) hp = s.v;
      let o = 1; if (k.fadeAt != null && t >= k.fadeAt) o = red ? 0.25 : 1 - 0.75 * clamp((t - k.fadeAt) / T.killFade, 0, 1);
      out.tokens[uid] = { p, hp, o, ghost: !!k.removed, team: k.team, card: k.card, fk: k.fk };
    }
    for (const team in play.flags) { let v = play.flags[team][0].v; for (const s of play.flags[team]) if (t >= s.t) v = s.v; out.flags[team] = v; }
    // Lines: drawn out over the strike, then still, then fading with everything else.
    let lines = "";
    if (life > 0) for (const s of play.strikes) {
      const s0 = s.t || 0;
      if (!red && t < s0) continue;
      if (!red && s.fadeAt != null && t >= s.fadeAt + T.fade) continue;   // Brief 012-3: a route trace clears early
      const one = strike(s, red ? 1 : clamp((t - s0) / (s.dur || T.strike), 0, 1));
      lines += !red && s.fadeAt != null && t > s.fadeAt ? `<g opacity="${(1 - (t - s.fadeAt) / T.fade).toFixed(3)}">${one}</g>` : one;
    }
    // Speed marks (Charge and Breakaway only) behind the rider while it rides.
    for (const m of play.marks) if (!red && t >= m.t0 && t < m.t1 && out.tokens[m.uid]) lines += speedMarks(out.tokens[m.uid].p, m.dir);
    let bursts = "", nums = "";
    for (const h of play.hits) {
      if (t < h.t) continue;
      const color = h.gold ? GOLD : RED;
      if (!red && t < h.t + T.burst) bursts += burst(h.at, color, 1);
      if (life > 0) nums += floatPill(h.at, h.text, { gold: h.gold, icon: h.icon, kill: h.kind === "kill", below: h.below, rise: red ? 1 : (t - h.t) / T.rise, o: life });
    }
    out.svg = (life < 1 && lines ? `<g opacity="${life.toFixed(3)}">${lines}</g>` : lines) + bursts + nums;
    return out;
  }
  /** How long a play lasts in real ms. */
  const duration = (play) => (play.reduced ? (play.strikes.length || play.hits.length ? T.reduced : 0) : play.end * (play.factor || 1));

  /** §11.1: the earliest the bot's next action may land (ms on the same clock as `prev.t0`). prev: the last action's
      play record { t0, dur, uids }; plays: the ones still on screen; next: the units the next action involves. */
  function nextStart(speed, prev, opt) {
    opt = opt || {};
    const pause = Math.max(0, +opt.pause || 0), sp = SPEEDS[speedOf(speed)];
    if (opt.skip) return 0;
    if (!prev) return 0;
    let at;
    if (opt.reduced) at = prev.t0 + prev.dur;   // one at a time, 1 s each
    else if (sp.gap === "end") at = prev.t0 + prev.dur + pause;
    else if (speed === "medium") at = prev.t0 + Math.max(sp.gap, pause);   // the pause runs alongside
    else at = prev.t0 + sp.gap;   // Fast: the pause is not waited for
    // Two actions overlap only when they share no unit; an end of turn waits for everything.
    for (const p of opt.plays || []) {
      const shares = opt.all || (opt.uids && [...opt.uids].some((x) => p.uids && p.uids.has(x)));
      if (shares || opt.reduced) at = Math.max(at, p.t0 + p.dur);
    }
    return at;
  }

  const api = { T, SPEEDS, DEFAULT_SPEED, speedOf, ICONS, cut, thrust, arrow, lance, arcBlade, storm, javelin, strike, burst, floatPill, floatText, leftOf, capTo, textW,
    speedMarks, disc, ride, routeTrace, trample, pursuit, chargeAim, breakawayAim, trampleAim, pursuitBadge, badgePill, build, sample, duration, nextStart, SPECIAL_LINE, arcPts, RED, GOLD, INK };
  if (typeof module !== "undefined") module.exports = api; else root.GGFx = api;
})(this);

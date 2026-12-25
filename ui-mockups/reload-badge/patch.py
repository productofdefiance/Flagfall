import re
p='board/app/field.js'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep('    if (ep && ep.moves && ep.moves[enemy.hex]) {','    const epRel = !window.RBV?.today && !!(ep && E.card(st, enemy).reload && enemy.attackedThis); if (epRel) ep.canHit = [];\n    if (ep && ep.moves && ep.moves[enemy.hex]) {')
rep('if (ep) rangeOf(enemy,','if (ep && !epRel) rangeOf(enemy,')
# hollow variant
rep('''      out += `<circle cx="${x}" cy="${y}" r="${tr}" fill="var(--${team})" stroke="${u.fk''','''      const V = window.RBV || {}, rel = !V.today && st.phase === "play" && (s.reloading || (V.now && E.card(st, u).reload && u.attackedThis)), hol = rel && ((iconsOnly && V.far === "hollow") || V.hollow);
      const fgc = hol ? `var(--${team}Dark)` : "#fff";
      if (hol) out += `<circle cx="${x}" cy="${y}" r="${tr - 1}" fill="#f8f9f5" stroke="var(--${team})" stroke-width="${iconsOnly ? 3.6 : 3}"/>`; else out += `<circle cx="${x}" cy="${y}" r="${tr}" fill="var(--${team})" stroke="${u.fk''')
rep('x, y, tr * 0.42, "#fff", 1.8)','x, y, tr * 0.42, fgc, 1.8)')
rep('''out += iconShape(iconKey(st.rs, u.card), x, y - 3.5, tr * 0.33, "#fff", 1.6);
        out +=''','''out += iconShape(iconKey(st.rs, u.card), x, y - 3.5, tr * 0.33, fgc, 1.6);
        out +=''')
s=s.replace('''font-size="${(tr * 0.55).toFixed(1)}" font-weight="600" fill="#fff"''','''font-size="${(tr * 0.55).toFixed(1)}" font-weight="600" fill="${fgc}"''')
rep('''      if (dupLabel(st, u)) out +=''','''      if (rel) {
        const own = u.team === st.toMove;
        keyNote("reload", own && s.reloading ? `${UI.unitName(st, u)} attacked last turn: it can't attack this turn.` : `${UI.unitName(st, u)} has just attacked: it can't attack on its next turn.`);
        if (!(iconsOnly && V.far === "hollow")) {
          const br = iconsOnly ? (V.farR || 13) : (V.nearR || 9.5), d = iconsOnly ? (V.farD || tr + 4) : tr + 2, bx = x + d * 0.7071, by = y - d * 0.7071, k = br * 1.36 / 24;
          const inv = V.dark; tops += `<g pointer-events="none" opacity="${s.done ? 0.5 : 1}"><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${br}" fill="${inv ? "var(--ink)" : "#f8f9f5"}" stroke="${inv ? "#fff" : "var(--ink)"}" stroke-width="${iconsOnly ? 2 : 1.4}"/><g transform="translate(${(bx - 12 * k).toFixed(2)} ${(by - 12 * k).toFixed(2)}) scale(${k.toFixed(3)})" fill="none" stroke="${inv ? "#fff" : "var(--ink)"}" stroke-width="${iconsOnly ? 3.6 : 3}" stroke-linecap="round" stroke-linejoin="round">${P.reload}</g></g>`;
        }
      }
      if (dupLabel(st, u)) out +=''')
rep('    for (const u of shown) {\n','    let tops = "";\n    for (const u of shown) {\n')
rep('    if (opts && ui.drag && ui.drag.active) for','    out += tops;\n    if (opts && ui.drag && ui.drag.active) for')
open(p,'w').write(s)
p='board/app/bars.js'; s=open(p).read()
s=s.replace('>Next turn</span>`','>${!window.RBV?.today && E.card(st, sel).reload && sel.attackedThis ? "Can\'t attack next turn" : "Next turn"}</span>`'); open(p,'w').write(s)
p='board/app/sheets.js'; s=open(p).read()
s=s.replace('canHit: "It can hit you",','canHit: "It can hit you", reload: "Reloading",')
s=s.replace('''      case "bracedLast": g = tok''','''      case "reload": g = `<circle cx="14" cy="14" r="10.5" fill="#f8f9f5" stroke="var(--ink)" stroke-width="1.5"/><g transform="translate(6.6 6.6) scale(0.617)" fill="none" stroke="var(--ink)" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round">${P.reload}</g>`; break;
      case "bracedLast": g = tok''',1)
open(p,'w').write(s)

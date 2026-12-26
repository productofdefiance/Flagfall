s=open('frames.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]; s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r("[['Open', 'Any unit'], ['Light', 'Light units only'], ['Heavy', 'Heavy units only'], ['Infantry', 'No Cavalry'], ['Cavalry', 'Riders, plus one on foot']]",
  "[['Open', 'Any unit in this format'], ['Light', 'Light units only'], ['Heavy', 'Heavy units only'], ['Infantry', 'Units on foot only'], ['Cavalry', 'Cavalry plus one unit on foot']]")
r("[['Pick', 'Build your own squad'], ['Random', 'Squads drawn by chance'], ['Levy', 'Take turns picking from one pool'], ['Veto', 'Each side rules out one unit type'], ['Swap', 'Build the squad your rival plays']]",
  "[['Pick', 'Build your own squad'], ['Random', 'Both squads drawn by chance'], ['Levy', 'Take turns picking from one pool'], ['Veto', 'Rule out a unit type for both, then build'], ['Trade', 'You build theirs, they build yours']]")
r("height:72px;min-width:0;padding:10px 8px 6px","height:82px;min-width:0;padding:10px 8px 6px")
# squad boxes keep one height for the whole Levy, so nothing jumps
r("ts = size > 9 ? 20 : 24;","ts = 18;"); r("gap:3px;min-height:${ts}px","gap:3px;align-content:flex-start;min-height:${size > 7 ? 39 : 18}px")
# hybrid pools
r("    const poolHtml = o.crowd ?","""    const J = (i) => { const x = Math.sin(i * 57.3 + 11) * 9999.7; return x - Math.floor(x) - .5; };
    const clump = (c, n, on, w, s) => { const per = Math.min(5, Math.max(n <= 4 ? 2 : Math.ceil(n / 2), 1)), rows = n <= 3 ? 1 : 2, p = n <= 3 ? n : per, step = Math.min(s + 3, (w - s) / Math.max(p - 1, 1)), out = [];
      for (let i = 0; i < n; i++) { const rw = Math.floor(i / p), inRow = Math.min(p, n - rw * p), x = (w - (inRow - 1) * step - s) / 2 + (i % p) * step + J(i + c.charCodeAt(0) * 7 + c.charCodeAt(1)) * 4, y = (rows === 1 ? s / 2 : rw * (s - 1)) + J(i * 3 + c.charCodeAt(1)) * 4; const lead = on && i === n - 1;
        out.push(`<span style="position:absolute;left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${s}px;height:${s}px;border-radius:50%;box-shadow:0 0 0 1.5px ${on ? '#fff' : '#dfe3dc'}${lead ? ',0 0 0 4px ' + col(o.turn) : ''}">${tok(c, lead ? o.turn : null, s)}</span>`); }
      return `<span style="position:relative;display:block;width:${w}px;height:${2 * s + 1}px">${out.join('')}</span>`; };
    const groups = () => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;background:#dfe3dc;border:2px solid #b9beb6;border-radius:12px;padding:6px">${ord.map((c) => { const n = pool[c], on = o.sel === c, why = o.why && o.why[c]; return `<button type="button" aria-pressed="${on}"${n && !why ? '' : ' aria-disabled="true"'} style="min-width:0;border-radius:9px;padding:7px 4px 7px;display:flex;flex-direction:column;align-items:center;gap:5px;color:var(--ink);${on ? 'background:#fff;border:2px solid var(--ink)' : 'background:none;border:2px solid transparent'}">${n ? clump(c, n, on, 146, 26) : '<span style="display:block;height:53px"></span>'}<span style="font:600 13px/1.1 var(--body);white-space:nowrap${n && !why ? '' : ';color:var(--muted)'}">${why ? ic('lock', 12) + ' ' : ''}${n || 'No'} ${C[c].name}</span></button>`; }).join('')}</div>`;
    const ranks = () => `<div style="display:flex;flex-direction:column;background:#dfe3dc;border:2px solid #b9beb6;border-radius:12px;padding:4px">${ord.map((c) => { const n = pool[c], on = o.sel === c, s = 24, w = 178, step = Math.min(s + 3, (w - s) / Math.max(n - 1, 1)); return `<button type="button" aria-pressed="${on}"${n ? '' : ' aria-disabled="true"'} style="height:46px;display:flex;align-items:center;gap:8px;border-radius:9px;padding:0 8px;text-align:left;color:var(--ink);${on ? 'background:#fff;border:2px solid var(--ink)' : 'background:none;border:2px solid transparent'}"><span style="width:104px;flex-shrink:0;font:600 13px/1.15 var(--body)${n ? '' : ';color:var(--muted)'}">${C[c].name}</span><span style="position:relative;flex:1;height:${s}px">${Array.from({ length: n }, (_, i) => { const lead = on && i === n - 1; return `<span style="position:absolute;left:${(i * step).toFixed(0)}px;top:0;width:${s}px;height:${s}px;border-radius:50%;box-shadow:0 0 0 1.5px ${on ? '#fff' : '#dfe3dc'}${lead ? ',0 0 0 4px ' + col(o.turn) : ''}">${tok(c, lead ? o.turn : null, s)}</span>`; }).join('')}</span><span class="num" style="font:600 16px/1 var(--num)">${n}</span></button>`; }).join('')}</div>`;
    const poolHtml = o.mode === 'groups' ? groups() : o.mode === 'ranks' ? ranks() : o.crowd ?""")
r("const selLine = o.crowd && o.sel ?","const selLine = o.mode ? `<div class=\"urow\" style=\"min-height:54px;padding:6px 12px;${o.sel ? 'background:#fff' : 'background:none;border:1px dashed #b9beb6'}\">${o.sel ? `${tok(o.sel, o.turn, 28)}<span class=\"un-main\"><span style=\"font:600 14px/1.2 var(--body)\">${C[o.sel].name}</span><span class=\"un-nums\">${nums(o.sel)}</span></span>` : `<span class=\"hint\">${o.lockNote || 'Tap a group to see its numbers.'}</span>`}</div>` : o.crowd && o.sel ?")
i=s.index("  const F = [];")
s=s[:i]+"""  const F = [];
  const add = (page, row, id, title, html, o) => F.push(Object.assign({ page, row, id, title, html }, o || {}));
  const O7 = Object.assign({}, base, { help: 'Any unit in this format. You build your own squad.' });
  const R7 = Object.assign({}, base, { rule: 'Infantry · Random', help: 'Units on foot only. Both squads drawn by chance.', line: 'Newest rules · Default bot · New seed · Normal\u00a0draw', next: 'Start match' });
  add('setup', 'A', 'a1', 'A1 · Squad rules, wording checked · 7v7', over(newGame(O7), rulesSheet({ u: 'Open', q: 'Pick', off: CAV7 })));
  add('setup', 'A', 'a2', 'A2 · Squad rules · 13v13, Cavalry with Trade', over(newGame(Object.assign({}, O7, { format: '13v13', turns: 50 })), rulesSheet({ u: 'Cavalry', q: 'Trade' })));
  add('setup', 'A', 'a3', 'A3 · New game with Random: the draw reads in the Game settings line', newGame(R7));
  add('setup', 'A', 'a4', 'A4 · Game settings with Random: the Draw setting', settings({ draw: 'Normal' }));
  const P7 = { HM: 4, LM: 1, HR: 3, LR: 2, HA: 1, LA: 3 }, M7 = { HM: 2, LM: 1, HR: 1, LR: 1, HA: 1, LA: 2 }, P13 = { HM: 4, LM: 2, HR: 5, LR: 3, HA: 2, LA: 4, HC: 2, LC: 2 };
  const first = { head: '7v7 · Infantry', size: 7, turn: 'S', N: {}, S: {}, pool: P7, say: 'You move first, so you pick first.' };
  const mid = { head: '7v7 · Infantry', size: 7, turn: 'S', N: { HR: 1, HM: 1, LA: 1 }, S: { HM: 1, HR: 1, LR: 1 }, pool: M7, sel: 'LA', good: 1, say: 'North took <b>Light Anti-Cavalry</b>.' };
  const big = { head: '13v13 · Open', size: 13, turn: 'S', N: {}, S: {}, pool: P13, sel: 'HC', say: 'You move first, so you pick first.' };
  const cav = { head: '13v13 · Cavalry', size: 13, turn: 'S', N: { HC: 1, LC: 1 }, S: { LM: 1, LC: 1 }, pool: { HC: 6, LC: 8, HA: 1 }, order: ['HC', 'LC', 'HA'], good: 1, why: { HA: 1 }, lockNote: 'Heavy Anti-Cavalry is kept for North: it needs a unit on foot for its flag.', say: 'North took <b>Light Cavalry</b>.' };
  const G2 = (o, m) => levy(Object.assign({}, o, { mode: m }));
  add('levy', 'A', 'a1', 'A1 · Hybrid 1, groups: each type stands together · first pick', G2(first, 'groups'));
  add('levy', 'A', 'a2', 'A2 · Hybrid 1 · mid-draft, a group tapped: one steps forward in your colour', G2(mid, 'groups'));
  add('levy', 'A', 'a3', 'A3 · Hybrid 1 · 13v13, the biggest pool', G2(big, 'groups'));
  add('levy', 'A', 'a4', 'A4 · Hybrid 1 · the keeper guard, tapped', G2(cav, 'groups'));
  add('levy', 'B', 'b1', 'B1 · Hybrid 2, ranks: the list, with every unit standing in line', G2(mid, 'ranks'));
  add('levy', 'B', 'b2', 'B2 · Hybrid 2 · 13v13', G2(big, 'ranks'));
  const FT = ['HM', 'LM', 'HR', 'LR', 'HA', 'LA'], TN = 'You build it, <b>North plays it</b>. North is building yours.';
  add('swap', 'A', 'a1', 'A1 · Trade · a whole UC short: can’t hand it over', lineup({ title: 'North’s squad', strong: 1, note: TN, t: 'N', size: 7, types: FT, pick: { LM: 2, LR: 3, LA: 1 }, foot: [['Reset', 1], ['1 UC to fill', 2, 'pd']] }));
  add('swap', 'A', 'a2', 'A2 · Trade · 13v13, half a UC short: allowed', lineup({ title: 'North’s squad', strong: 1, note: TN, t: 'N', size: 13, pick: { LM: 4, LR: 4, HC: 1, LC: 2 }, foot: [['Reset', 1], ['Hand it over', 2, 'p']] }));
  add('swap', 'A', 'a3', 'A3 · The trade', page(`${back('Trade', '<span class="hint">7v7 · Infantry</span>')}${finBox('S', { HR: 4, LR: 2, HA: 1 }, 7, 'You play', 'Built for you by North')}${finBox('N', { LM: 2, LR: 4, LA: 1 }, 7, 'North plays', 'Built by you')}`, foot([['Start match', 1, 'p']])));
  return F;
})();
"""
r("style=\"${i < total(o.pick) ? `background:${col(o.t)}` : ''}\"","style=\"${i + 1 <= total(o.pick) ? `background:${col(o.t)}` : i < total(o.pick) ? `background:linear-gradient(90deg,${col(o.t)} 50%,#d6dbd3 50%)` : ''}\"")
open('frames2.js','w').write(s)
g=open('gen.js').read()
g=g.replace("'/frames.js'","'/frames2.js'").replace("'-r1-'","'-r2-'").replace("'Round 1 · '","'Round 2 · '").replace("idx.json","idx2.json").replace("'setup','levy','veto','swap'","'setup','levy','swap'")
open('gen2.js','w').write(g)

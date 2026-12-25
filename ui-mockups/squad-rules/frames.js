// New game setup, Levy, Veto and Swap screens (chat FF UI v4.11.00, 25 Dec 2026). Runs inside the board page:
// icons, tokens, cards and CSS are the board's own; only the layouts are new.
window.FRAMES = (() => {
  const G = GGApp, { ic, esc, tokenInline, iconKey } = G, rs = G.App.rulesets['v3.15'], C = rs.cards;
  const col = (t) => (t === 'N' ? 'var(--north)' : t === 'S' ? 'var(--south)' : '#5f6762'), nm = (t) => (t === 'N' ? 'North' : 'South');
  const arc = (t) => (t === 'N' ? 'var(--northArc)' : 'var(--southArc)');
  const tok = (c, t, s) => tokenInline(iconKey(rs, c), t || 'S', s).replace(/var\(--south\)/g, t ? col(t) : '#5f6762');
  const uc = (c) => (C[c].mounted ? 1.5 : 1);           // riders at 1.5 UC (Game Laws 6.7, awaiting build in 055)
  const TYPES = ['HM', 'LM', 'HR', 'LR', 'HA', 'LA', 'HC', 'LC'];
  const total = (o) => Object.entries(o).reduce((s, [c, n]) => s + n * uc(c), 0);
  const count = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const CAP = 'font:700 13px/1 var(--display);letter-spacing:.12em;color:var(--muted)';
  const back = (t, right) => `<div class="backbar"><button type="button" class="iconbtn" aria-label="Back">${ic('back', 22)}</button><h1 style="margin:0;font:700 24px/1 var(--display);letter-spacing:.04em;text-transform:uppercase;flex:1">${t}</h1>${right || ''}</div>`;
  const seg = (items, val, cls, st) => `<div class="seg ${cls || ''}" style="${st || ''}">${items.map(([l, dis]) => `<button type="button" aria-pressed="${l === val}"${dis ? ' disabled' : ''}>${l === 'Human' ? ic('person', 16) : l === 'Bot' ? ic('bot', 16) : ''}${l}</button>`).join('')}</div>`;
  const foot = (b) => `<div class="footer">${b.map(([l, f, k]) => `<button type="button" class="btn${k === 'p' || k === 'pd' ? ' primary' : ''}" style="flex:${f};padding:10px 8px;white-space:nowrap${k === 'd' || k === 'pd' ? ';opacity:.45' : ''}"${k === 'd' || k === 'pd' ? ' aria-disabled="true"' : ''}>${l}</button>`).join('')}</div>`;
  const page = (body, f, gap) => `<div style="display:flex;flex-direction:column;min-height:665px;background:var(--paper)"><div class="wrap" style="flex:1;width:100%;gap:${gap || 12}px;padding:14px 20px 18px">${body}</div>${f || ''}</div>`;
  const nb = '<span class="nb-tag">Not built yet</span>';

  // ---------- New game ----------
  const side = (t, type, name) => `<div class="blk" style="border-color:${col(t)};padding:9px 10px 9px 12px"><div style="display:flex;align-items:center;gap:8px"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span class="blk-t" style="color:${col(t)}">${nm(t)}</span>${name ? `<span class="hint" style="white-space:nowrap;overflow:hidden">${name}</span>` : ''}</span>${seg([['Human'], ['Bot']], type, 'hb')}<button type="button" class="pk-b" aria-label="${nm(t)}: more options">${ic('gear', 22)}</button></div></div>`;
  function newGame(o) {
    const fm = ['5v5', '7v7', '9v9', '13v13'];
    return page(`${back('New game')}
      <div class="blk" style="gap:8px"><div style="display:flex;align-items:baseline;justify-content:space-between"><span class="blk-t">Format</span><span class="hint">${o.turns} turns per player</span></div>${seg(fm.map((x) => [x]), o.format)}</div>
      <div style="display:flex;flex-direction:column;gap:8px">${side('N', o.n || 'Human', o.nn)}
      <div class="swaprow" style="margin:0"><span class="hair"></span><span class="vs">VS</span><button type="button" class="swapbtn">${ic('swap', 18)}Swap ends</button><span class="hair"></span></div>${side('S', o.s || 'Bot', o.sn)}</div>
      <div class="blk" style="padding:9px 10px 9px 12px"><div style="display:flex;align-items:center;gap:10px"><span class="blk-t" style="flex:1;font-size:16px;letter-spacing:.06em;white-space:nowrap">Moves first</span>${seg([['North'], ['South'], ['Coin']], o.first || 'Coin', '', 'width:216px;flex-shrink:0')}</div></div>
      <button type="button" class="blk" style="width:100%;text-align:left;color:var(--ink);background:#fff;border-color:var(--ink)"><span style="display:flex;align-items:center;gap:10px"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:7px"><span style="${CAP}">SQUAD RULES</span><span style="font:600 17px/1.15 var(--body)">${o.rule}</span><span class="hint" style="font-size:13px">${o.help}</span></span>${ic('fwd', 20)}</span></button>
      <button type="button" class="blk" style="width:100%;text-align:left;color:var(--ink)"><span style="display:flex;align-items:center;gap:10px"><span class="gs-main"><span class="gs-t" style="font-size:16px">${ic('gear', 18)}GAME SETTINGS</span><span class="gs-line">${o.line}</span></span>${ic('fwd', 18)}</span></button>`,
      foot([['Back', 1], [o.next, 2, 'p']]));
  }
  const LINE = 'Newest rules · Default bot · New seed';
  const base = { format: '7v7', turns: 35, rule: 'Open · Pick', help: 'Any unit. You build your own squad.', line: LINE, next: 'Next: Lineup' };

  // ---------- Squad rules sheet ----------
  const UNITS = [['Open', 'Any unit'], ['Light', 'Light units only'], ['Heavy', 'Heavy units only'], ['Infantry', 'No Cavalry'], ['Cavalry', 'Riders, plus one on foot']];
  const SQ = [['Pick', 'Build your own squad'], ['Random', 'Squads drawn by chance'], ['Levy', 'Take turns picking from one pool'], ['Veto', 'Each side rules out one unit type'], ['Swap', 'Build the squad your rival plays']];
  const LONG = { Open: 'Any unit, both sides.', Light: 'Light units only, both sides.', Heavy: 'Heavy units only, both sides.', Infantry: 'No Cavalry.', Cavalry: 'Riders, plus one unit on foot to hold the flag.', Pick: 'Each side builds its own squad.', Random: 'Both squads are drawn by chance.', Levy: 'One shared pool. Take turns picking from it.', Veto: 'Each side rules out one unit type for both, then builds its squad.', Swap: 'Build a squad, then trade: you play the one your rival built.' };
  const tile = ([n, h], on, off) => `<button type="button" aria-pressed="${on}"${off ? ' aria-disabled="true"' : ''} style="height:72px;min-width:0;padding:10px 8px 6px;border-radius:10px;text-align:left;display:flex;flex-direction:column;justify-content:flex-start;gap:5px;${on ? 'background:var(--ink);color:var(--card);border:1px solid var(--ink)' : off ? 'background:#eef0eb;color:var(--muted);border:1px dashed #b9beb6' : 'background:#fff;color:var(--ink);border:1px solid var(--line)'}"><span style="font:600 15px/1 var(--body)">${n}</span><span style="font:400 12px/1.25 var(--body);${on ? 'color:#d9ddd4' : 'color:var(--muted)'}">${off || h}</span></button>`;
  const grid = (list, val, offs) => `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${list.map((x) => tile(x, x[0] === val, offs[x[0]])).join('')}</div>`;
  const btns = (list, val, offs) => `<div class="seg sqr">${list.map(([n]) => `<button type="button" aria-pressed="${n === val}"${offs[n] ? ' disabled' : ''}>${n}</button>`).join('')}</div>`;
  const head = (t) => `<span style="font:700 16px/1 var(--display);letter-spacing:.1em">${t}</span>`;
  const drawRow = (v) => `<div style="display:flex;flex-direction:column;gap:7px"><div style="display:flex;align-items:center;gap:10px"><span style="flex:1;font:600 13px/1 var(--body)">Draw</span>${seg([['Mild'], ['Normal'], ['Wild']], v, '', 'width:246px')}</div><span class="hint">${{ Mild: 'An even spread of unit types.', Normal: 'Some types come up more than others.', Wild: 'One type takes over the squad.' }[v]}</span></div>`;
  function rulesSheet(o) {
    const offs = o.off || {}, g = o.kind === 'buttons';
    const grp = (t, list, v) => `<div style="display:flex;flex-direction:column;gap:9px">${head(t)}${g ? btns(list, v, offs) + `<span class="hint" style="font-size:13px">${LONG[v === 'Trade' ? 'Swap' : v]}${o.off && t === 'UNITS' ? ' Cavalry needs 9v9 or 13v13.' : ''}</span>` : grid(list, v, offs)}</div>`;
    const sq = o.trade ? SQ.map((x) => (x[0] === 'Swap' ? ['Trade', x[1]] : x)) : SQ;
    return `<div class="handle"></div><div class="ps-head"><h2 style="margin:0;font:700 20px/1 var(--display);letter-spacing:.06em">SQUAD RULES</h2><span class="hint">Same for both sides</span></div>
      ${grp('UNITS', UNITS, o.u)}<div style="height:12px"></div>${grp('SQUADS', sq, o.q)}${o.draw ? drawRow(o.draw) : ''}
      <button type="button" class="btn primary" style="height:50px;border-radius:12px;margin-top:4px">Done</button>`;
  }
  const over = (under, sheet) => `<div style="position:relative;height:665px;overflow:hidden">${under}<div style="position:absolute;left:0;top:0;width:393px;height:665px;background:rgba(31,36,33,.45)"></div><section style="position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;background:var(--card);border-radius:16px 16px 0 0;box-shadow:0 -8px 24px rgba(0,0,0,.18);gap:12px;padding:8px 16px 18px"><!--sheet-->${sheet}</section></div>`;
  const CAV7 = { Cavalry: 'Needs 9v9 or 13v13' };

  // ---------- Details sheets, Game settings ----------
  const pick = (l, v, cog) => `<div class="pk"><div class="pk-l"><span>${l}</span></div><div class="pk-row"><button type="button" class="pk-b" aria-label="Previous">${ic('back', 20)}</button><div class="pk-v">${v}</div>${cog ? `<button type="button" class="pk-b" aria-label="Settings">${ic('gear', 22)}</button>` : ''}<button type="button" class="pk-b" aria-label="Next">${ic('fwd', 20)}</button></div></div>`;
  const sheetHead = (t) => `<div class="handle"></div><div class="ps-head"><h2 style="margin:0;font:700 20px/1 var(--display);letter-spacing:.06em;color:${col(t)}">${nm(t).toUpperCase()}</h2></div>`;
  const done = '<button type="button" class="btn primary" style="height:50px;border-radius:12px">Done</button>';
  const nbHead = `<div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding-top:12px">${head('COMING LATER')}${nb}</div>`;
  const human = `${sheetHead('N')}<div class="field"><span class="lab">Name</span><div class="inp" style="display:flex;align-items:center;font-size:15px">North</div></div>${nbHead}${pick('ERA', 'TEST')}${pick('REGION', 'TEST')}${done}`;
  const botS = `${sheetHead('S')}${nbHead}${pick('ERA', 'TEST')}${pick('REGION', 'TEST')}${pick('DIFFICULTY', 'TEST')}${pick('PERSONALITY', 'DEFAULT', true)}${done}`;
  const sel = (l, v, h) => `<div class="field"><span class="set-l" style="font:600 13px/1 var(--body)">${l}</span><div class="inp" style="display:flex;align-items:center;justify-content:space-between">${v}${ic('fwd', 16, 'currentColor', ' style="transform:rotate(90deg)"')}</div>${h ? `<span class="hint">${h}</span>` : ''}</div>`;
  const nbField = (l, items, v) => `<div class="field"><span style="font:600 13px/1 var(--body)">${l}</span>${seg(items.map((x) => [x]), v)}</div>`;
  function settings(o) {
    return page(`${back('Game settings')}
      <div class="blk"><div class="grp-t">MATCH</div>${sel('Rule set', 'Newest (Rules v3.15)', '35 turns per player at 7v7.')}${o.draw ? `<div class="field"><span style="font:600 13px/1 var(--body)">Random’s draw</span>${seg([['Mild'], ['Normal'], ['Wild']], o.draw)}<span class="hint">Some types come up more than others.</span></div>` : ''}</div>
      <div class="blk"><div class="grp-t">BOT</div>${sel('South brain', 'Default (Brain 17)')}</div>
      <div class="blk"><div class="grp-t">SEED</div>${seg([['New seed'], ['Keep this seed']], 'New seed')}<div style="display:flex;gap:8px"><div class="seedbox num">D6XR-F6LD-79CH</div><button type="button" class="pk-b" aria-label="Copy seed">${ic('copy', 20)}</button><button type="button" class="pk-b" aria-label="New random seed">${ic('dice', 20)}</button></div><span class="hint">The same seed deals the same dice, coin toss and bot choices.</span></div>
      <div class="blk"><button type="button" style="display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;min-height:36px;text-align:left;color:var(--ink)"><span style="flex:1;display:flex;flex-direction:column;gap:5px">${head('COMING LATER')}<span class="hint">Overtime, rounds, dice</span></span>${nb}${ic('fwd', 18, 'currentColor', ` style="transform:rotate(${o.open ? -90 : 90}deg)"`)}</button>${o.open ? `${nbField('Overtime', ['None', 'Golden Flag', 'Flag Off'], 'None')}${nbField('Rounds', ['Best of 1', 'Best of 3', 'Best of 5'], 'Best of 1')}${nbField('Dice', ['Zero', 'One', 'Two'], 'Two')}` : ''}</div>`,
      foot([['Reset', 1], ['Done', 2, 'p']]));
  }

  // ---------- Levy ----------
  const pips = (n, size, c) => `<span style="display:flex;gap:2px">${Array.from({ length: size }, (_, i) => `<span style="flex:1;height:6px;border-radius:2px;background:${i + 1 <= n ? c : i < n ? `linear-gradient(90deg,${c} 50%,#d6dbd3 50%)` : '#d6dbd3'}"></span>`).join('')}</span>`;
  const list = (o) => TYPES.flatMap((c) => Array(o[c] || 0).fill(c));
  function squadBox(t, o, size, st, last) {
    const on = st === 'PICKS', ts = size > 9 ? 20 : 24;
    return `<div style="flex:1;min-width:0;border:2px solid ${on ? col(t) : 'var(--line)'};background:${on ? arc(t) : 'var(--card)'};border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px"><span style="display:flex;align-items:center;justify-content:space-between;gap:4px"><span style="font:700 16px/1 var(--display);letter-spacing:.06em;color:${col(t)};white-space:nowrap">${nm(t).toUpperCase()}${st ? ' ' + st : ''}</span><span class="num" style="font:600 13px/1 var(--num)">${total(o)}/${size}</span></span>${pips(total(o), size, col(t))}<span style="display:flex;flex-wrap:wrap;gap:3px;min-height:${ts}px">${list(o).map((c) => tok(c, t, ts)).join('')}</span></div>`;
  }
  const nums = (c) => { const k = C[c], n = (i, v) => `<span style="display:inline-flex;align-items:center;gap:3px">${ic(i, 13)}<b style="font-weight:600">${v}</b></span>`; return n('heart', k.hp) + n('maul', k.str) + (/Ranged/.test(k.name) ? n('target', k.range) : '') + n('arrow', k.cap) + (uc(c) > 1 ? '<span class="uc-tag">1.5 UC</span>' : ''); };
  const poolRow = (c, n, sel, why) => `<button type="button" aria-pressed="${!!sel}"${why || !n ? ' aria-disabled="true"' : ''} class="urow" style="width:100%;text-align:left;min-height:54px;padding:6px 14px 6px 12px;color:var(--ink);${sel ? 'border:2px solid var(--ink);padding:5px 13px 5px 11px;background:#fff' : why || !n ? 'background:#eef0eb;border:1px dashed #b9beb6;color:var(--muted)' : ''}">${why ? `<span class="lock">${ic('lock', 14, '#fff')}</span>` : tok(c, null, 28)}<span class="un-main"><span style="font:600 14px/1.2 var(--body)">${C[c].name}</span>${why ? `<span class="un-why">${why}</span>` : n ? `<span class="un-nums">${nums(c)}</span>` : ''}</span><span class="num" style="font:600 20px/1 var(--num)">${n || '0'}</span></button>`;
  function levy(o) {
    const pool = o.pool, ord = o.order || TYPES.filter((c) => c in pool), left = total(pool);
    const crowd = (s) => { const L = list(pool), W = 325, per = s > 45 ? 5 : 6, out = []; const r = (i) => { const x = Math.sin(i * 91.7 + 3) * 43758.5; return x - Math.floor(x); };
      const idx = L.map((_, i) => i).sort((a, b) => r(a) - r(b)), rows = Math.ceil(L.length / per), cw = W / per, ch = s + 14;
      idx.forEach((k, i) => { const c = L[k], x = (i % per) * cw + (cw - s) / 2 + (r(i + 50) - .5) * (cw - s - 2), y = Math.floor(i / per) * ch + 6 + (r(i + 90) - .5) * 10; const on = i === o.selAt; out.push(`<span style="position:absolute;left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${s}px;height:${s}px;border-radius:50%;${on ? 'box-shadow:0 0 0 3px #fff,0 0 0 6px var(--ink)' : ''}">${tok(c, null, s)}</span>`); if (on) o.sel = c; });
      return `<div class="blk" style="padding:12px;background:#dfe3dc"><div style="position:relative;height:${rows * ch + 4}px">${out.join('')}</div></div>`; };
    const poolHtml = o.crowd ? crowd(o.crowd) : `<div style="display:flex;flex-direction:column;gap:6px">${ord.map((c) => poolRow(c, pool[c], o.sel === c, o.why && o.why[c])).join('')}</div>`;
    const selLine = o.crowd && o.sel ? `<div class="urow" style="background:#fff;border:2px solid var(--ink);min-height:54px;padding:6px 12px">${tok(o.sel, null, 28)}<span class="un-main"><span style="font:600 14px/1.2 var(--body)">${C[o.sel].name}</span><span class="un-nums">${nums(o.sel)}</span></span><span class="hint">${pool[o.sel]} in the pool</span></div>` : '';
    return page(`${back('Levy', `<span class="hint">${o.head}</span>`)}
      <div style="display:flex;gap:8px;align-items:stretch">${squadBox('N', o.N, o.size, o.nst || (o.turn === 'N' ? 'PICKS' : ''))}${squadBox('S', o.S, o.size, o.sst || (o.turn === 'S' ? 'PICKS' : ''))}</div>
      <span class="note" style="font-size:13px;color:var(--ink)">${o.say}</span>
      <div style="display:flex;justify-content:space-between;align-items:baseline">${head('POOL')}<span class="hint num">${left} UC left</span></div>${poolHtml}${selLine}`,
      foot([["I’m good", 1, o.good ? '' : 'd'], [o.sel ? `Take ${C[o.sel].name}` : 'Tap a unit to take', 2.4, o.sel ? 'p' : 'pd']]), 10);
  }
  const chips = (t, o) => `<div class="bp-chips">${TYPES.filter((c) => o[c]).map((c) => `<span class="bp-chip" style="border:1px solid var(--line)">${tok(c, t, 16)}${o[c]} ${C[c].name}</span>`).join('')}</div>`;
  const finBox = (t, o, size, ttl, sub) => `<div class="bp-blk" style="border-color:${col(t)};background:${arc(t)}"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="blk-t" style="color:${col(t)}">${ttl}</span><span class="num" style="font:600 14px/1 var(--num)">${total(o)}/${size} UC</span></div>${sub ? `<span class="hint" style="color:var(--ink)">${sub}</span>` : ''}${chips(t, o)}</div>`;

  // ---------- Veto ----------
  const vt = (c, st, why) => `<button type="button" aria-pressed="${st === 'sel'}"${st === 'out' || st === 'lock' ? ' aria-disabled="true"' : ''} style="min-height:74px;min-width:0;border-radius:12px;padding:9px 10px;display:flex;align-items:center;gap:9px;text-align:left;${st === 'sel' ? 'border:2px solid var(--attack);background:#fff;color:var(--ink)' : st ? 'border:1px dashed #b9beb6;background:#eef0eb;color:var(--muted)' : 'border:1px solid var(--line);background:var(--card);color:var(--ink)'}">${st === 'lock' ? `<span class="lock" style="width:28px;height:28px;border-radius:14px;background:#5f6762;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">${ic('lock', 14, '#fff')}</span>` : tok(c, null, 28)}<span style="min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font:600 14px/1.15 var(--body);${st === 'out' ? 'text-decoration:line-through' : ''}">${C[c].name}</span>${why ? `<span style="font:400 12px/1.2 var(--body)">${why}</span>` : ''}</span></button>`;
  function veto(o) {
    const step = (t, l, on) => `<span style="flex:1;border:2px solid ${on ? col(t) : 'var(--line)'};background:${on ? arc(t) : 'var(--card)'};border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:5px"><span style="font:700 16px/1 var(--display);letter-spacing:.06em;color:${col(t)}">${nm(t).toUpperCase()}${on ? ' VETOES' : ''}</span><span class="hint" style="color:var(--ink)">${l}</span></span>`;
    return page(`${back('Veto', `<span class="hint">${o.head}</span>`)}<div style="display:flex;gap:8px">${o.steps.map((s) => step(...s)).join('')}</div>
      <span class="note" style="color:var(--ink)">${o.say}</span><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${(o.types || TYPES).map((c) => vt(c, (o.st[c] || [])[0], (o.st[c] || [])[1])).join('')}</div>`,
      foot([[o.sel ? `Veto ${C[o.sel].name}` : 'Tap a unit type to veto', 1, o.sel ? 'p' : 'pd']]));
  }
  // ---------- Lineup rows (as built), for Veto's next step and Swap's build ----------
  const lrow = (c, n, t, why) => why ? `<div class="urow locked"><span class="lock">${ic('lock', 14, '#fff')}</span><span class="un-main"><span style="font:600 14px/1.2 var(--body)">${C[c].name}</span><span class="un-why">${why}</span></span></div>` : `<div class="urow" style="${n ? `border-color:${col(t)}` : ''}">${tok(c, t, 26)}<span class="un-main"><span class="un-name">${C[c].name}${ic('info', 16, '#5f6762')}</span><span class="un-nums">${nums(c)}</span></span><span class="stepper"><button type="button" class="step-btn"${n ? '' : ' disabled style="opacity:.4"'} aria-label="One fewer">−</button><span class="cnt">${n || 0}</span><button type="button" class="step-btn" aria-label="One more">+</button></span></div>`;
  const lineup = (o) => page(`${back(o.title)}<p class="note"${o.strong ? ' style="color:var(--ink)"' : ''}>${o.note}</p>
      <div class="counter"><div style="display:flex;justify-content:space-between"><span style="font:600 13px/1 var(--body)">Unit cap (UC)</span><span class="num" style="font:600 15px/1 var(--num)">${total(o.pick)}/${o.size}</span></div><div class="pips">${Array.from({ length: o.size }, (_, i) => `<span style="${i < total(o.pick) ? `background:${col(o.t)}` : ''}"></span>`).join('')}</div></div>
      <div class="urows">${(o.types || TYPES).map((c) => lrow(c, o.pick[c], o.t, o.why && o.why[c])).join('')}</div>`, foot(o.foot));

  const F = [];
  const add = (page, row, id, title, html, o) => F.push(Object.assign({ page, row, id, title, html }, o || {}));
  // Page: New game setup
  add('setup', 'A', 'a0', 'Today (v4.11.00), for comparison: about two and a quarter phone screens', null, { live: 1 });
  add('setup', 'A', 'a1', 'A1 · New game, compact · a new player’s first look', newGame(base));
  add('setup', 'A', 'a2', 'A2 · 13v13 hot-seat, Cavalry with Levy · changed settings bold', newGame({ format: '13v13', turns: 50, n: 'Human', s: 'Human', first: 'North', rule: 'Cavalry · Levy', help: 'Riders, plus one unit on foot. Take turns picking from one pool.', line: 'Newest rules · New seed · <b>View: Flip</b>', next: 'Next: Levy' }));
  add('setup', 'A', 'a3', 'A3 · Random · the draw shows in the rule itself', newGame(Object.assign({}, base, { rule: 'Infantry · Random (Wild)', help: 'No Cavalry. Both squads drawn by chance; one type takes over.', next: 'Start match' })));
  add('setup', 'B', 'b1', 'B1 · Squad rules, option A: tiles, every choice explained · 7v7, Cavalry greyed', over(newGame(base), rulesSheet({ u: 'Open', q: 'Pick', off: CAV7 })));
  add('setup', 'B', 'b2', 'B2 · Squad rules, option A · 13v13, Cavalry with Levy', over(newGame(Object.assign({}, base, { format: '13v13', turns: 50 })), rulesSheet({ u: 'Cavalry', q: 'Levy' })));
  add('setup', 'B', 'b3', 'B3 · Squad rules, option B: today’s buttons, only the chosen one explained', over(newGame(base), rulesSheet({ kind: 'buttons', u: 'Open', q: 'Levy', off: CAV7 })));
  add('setup', 'B', 'b4', 'B4 · Option A with Swap named Trade', over(newGame(base), rulesSheet({ u: 'Open', q: 'Trade', off: CAV7, trade: 1 })));
  add('setup', 'C', 'c1', 'C1 · Draw, option A: under Squads, only while Random is chosen', over(newGame(base), rulesSheet({ u: 'Infantry', q: 'Random', off: CAV7, draw: 'Normal' })));
  add('setup', 'C', 'c2', 'C2 · Draw, option B: in Game settings, only while Random is chosen', settings({ draw: 'Normal' }));
  add('setup', 'D', 'd1', 'D1 · A side’s gear button, Human', over(newGame(base), human));
  add('setup', 'D', 'd2', 'D2 · A side’s gear button, Bot', over(newGame(base), botS));
  add('setup', 'D', 'd3', 'D3 · Game settings, Coming later closed (default)', settings({}));
  add('setup', 'D', 'd4', 'D4 · Game settings, Coming later open', settings({ open: 1 }));
  // Page: Levy
  const P7 = { HM: 4, LM: 1, HR: 3, LR: 2, HA: 1, LA: 3 };
  add('levy', 'A', 'a1', 'A1 · First pick · 7v7, you move first', levy({ head: '7v7 · Infantry', size: 7, turn: 'S', N: {}, S: {}, pool: P7, say: 'You move first, so you pick first.' }));
  add('levy', 'A', 'a2', 'A2 · Mid-draft · a unit tapped', levy({ head: '7v7 · Infantry', size: 7, turn: 'S', N: { HR: 1, HM: 1, LA: 1 }, S: { HM: 1, HR: 1, LR: 1 }, pool: { HM: 2, LM: 1, HR: 1, LR: 1, HA: 1, LA: 2 }, sel: 'HR', good: 1, say: 'North took <b>Light Anti-Cavalry</b>.' }));
  add('levy', 'A', 'a3', 'A3 · The keeper guard · 13v13, Cavalry with Levy', levy({ head: '13v13 · Cavalry', size: 13, turn: 'S', N: { HC: 1, LC: 1 }, S: { LM: 1, LC: 1 }, pool: { HC: 6, LC: 8, HA: 1 }, order: ['HC', 'LC', 'HA'], sel: 'HC', good: 1, why: { HA: 'Kept for North: it needs a unit on foot for its flag' }, say: 'North took <b>Light Cavalry</b>.' }));
  add('levy', 'A', 'a4', 'A4 · “I’m good” · North stopped one short', levy({ head: '7v7 · Infantry', size: 7, turn: 'S', nst: 'IS GOOD', N: { HM: 2, HR: 1, HA: 1, LA: 2 }, S: { HM: 2, HR: 2, LR: 1, LA: 1 }, pool: { HM: 0, LM: 1, HR: 0, LR: 1, HA: 0, LA: 0 }, sel: 'LR', good: 1, say: 'North is good with 6 UC. Keep picking until you’re full or good.' }));
  add('levy', 'A', 'a5', 'A5 · Both done', page(`${back('Levy', '<span class="hint">7v7 · Infantry</span>')}${finBox('N', { HM: 2, HR: 1, HA: 1, LA: 2 }, 7, 'North')}${finBox('S', { HM: 2, HR: 2, LR: 2, LA: 1 }, 7, 'South')}<div class="blk"><span style="${CAP}">LEFT IN THE POOL</span><span style="display:flex;align-items:center;gap:8px;font:600 14px/1 var(--body)">${tok('LM', null, 24)}1 Light Melee</span></div>`, foot([['Start match', 1, 'p']])));
  add('levy', 'B', 'b1', 'B1 · Option B: a crowd, not a list · first pick, 7v7', levy({ head: '7v7 · Infantry', size: 7, turn: 'S', N: {}, S: {}, pool: P7, crowd: 50, selAt: 6, say: 'You move first, so you pick first.' }));
  const P13 = { HM: 4, LM: 2, HR: 5, LR: 3, HA: 2, LA: 4, HC: 2, LC: 2 };
  add('levy', 'B', 'b2', 'B2 · Option A at 13v13 · the biggest pool, 26 UC', levy({ head: '13v13 · Open', size: 13, turn: 'S', N: {}, S: {}, pool: P13, sel: 'HC', say: 'You move first, so you pick first.' }));
  add('levy', 'B', 'b3', 'B3 · Option B at 13v13', levy({ head: '13v13 · Open', size: 13, turn: 'S', N: {}, S: {}, pool: P13, crowd: 42, selAt: 8, say: 'You move first, so you pick first.' }));
  // Page: Veto
  add('veto', 'A', 'a1', 'A1 · You veto first · 13v13, North moves first', veto({ head: '13v13 · Open', steps: [['S', 'First veto', 1], ['N', 'Second veto']], say: 'Rule out one unit type for both sides. North moves first, so you veto first.', st: { HR: ['sel'] }, sel: 'HR' }));
  add('veto', 'A', 'a2', 'A2 · You veto second · you see North’s veto first', veto({ head: '13v13 · Open', steps: [['N', 'Heavy Ranged'], ['S', 'Second veto', 1]], say: 'North ruled out <b>Heavy Ranged</b>. Your turn.', st: { HR: ['out', 'Vetoed by North'], LC: ['sel'] }, sel: 'LC' }));
  add('veto', 'A', 'a3', 'A3 · A veto that would leave no legal squad · Cavalry', veto({ head: '13v13 · Cavalry', steps: [['N', 'Heavy Cavalry'], ['S', 'Second veto', 1]], say: 'North ruled out <b>Heavy Cavalry</b>. Your turn.', st: { HC: ['out', 'Vetoed by North'], LC: ['lock', 'The last rider type'], HA: ['sel'] }, sel: 'HA' }));
  add('veto', 'A', 'a4', 'A4 · Next: Lineup, vetoed rows locked', lineup({ title: 'Your lineup', note: 'South · 13v13 · Open, Veto.', t: 'S', size: 13, pick: { HM: 3, LM: 2, LR: 2, HA: 2, LA: 1, HC: 2 }, why: { HR: 'Vetoed by North', LC: 'Vetoed by you' }, foot: [['Reset', 1], ['Start match', 2, 'p']] }));
  // Page: Swap
  const FT = ['HM', 'LM', 'HR', 'LR', 'HA', 'LA'];
  add('swap', 'A', 'a1', 'A1 · Build North’s squad · in North’s colour', lineup({ title: 'North’s squad', strong: 1, note: 'You build it, <b>North plays it</b>. North is building yours.', t: 'N', size: 7, types: FT, pick: { LM: 2, LR: 3, LA: 1 }, foot: [['Reset', 1], ['1 UC to fill', 2, 'pd']] }));
  add('swap', 'A', 'a2', 'A2 · Full, ready to hand over', lineup({ title: 'North’s squad', strong: 1, note: 'You build it, <b>North plays it</b>. North is building yours.', t: 'N', size: 7, types: FT, pick: { LM: 2, LR: 4, LA: 1 }, foot: [['Reset', 1], ['Hand it over', 2, 'p']] }));
  add('swap', 'A', 'a3', 'A3 · The swap', page(`${back('Swap', '<span class="hint">7v7 · Infantry</span>')}${finBox('S', { HR: 4, LR: 2, HA: 1 }, 7, 'You play', 'Built for you by North')}${finBox('N', { LM: 2, LR: 4, LA: 1 }, 7, 'North plays', 'Built by you')}`, foot([['Start match', 1, 'p']])));
  return F;
})();

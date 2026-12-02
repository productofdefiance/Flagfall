"""Bot thinking page, Round 2 (UI chat, 2 Dec 2026, for brief 034): the label moves into the unit bar.
"North is scheming" replaces "Thinking…" before the bot's first move; a line on the bar's top edge fills with the
moves played out of the bot's current plan and shimmers while the bot thinks. Same method as gen_bt.py: the real
v3.21.00 board at 393 x 665, North = bot, frozen between its actions; only the unit bar's line and words are added."""
import sys, os, re, json
from playwright.sync_api import sync_playwright
from base import click
src = open('gen_bt.py').read()
exec(src[src.index('SER = re.search'):src.index("OUT = 'out'")])
exec(src[src.index('def page('):src.index("WORD = ")])
OUT = 'out2'; os.makedirs(OUT + '/project', exist_ok=True)
NORTH, LIGHT, TRACK = '#2f6b55', '#8fd0b4', '#d3d8cf'
KF = "\n@keyframes ffdot{0%{opacity:.3}12%{opacity:1}34%{opacity:1}46%{opacity:.3}100%{opacity:.3}}\n@keyframes ffsweep{from{left:-45%}to{left:100%}}\n@media (prefers-reduced-motion: reduce){i{animation:none!important}}"

def dots(live):
    o = ''
    for i in range(3):
        st = 'display: block; width: 4px; height: 4px; border-radius: 50%; background: currentColor; '
        st += (f'opacity: .3; animation: ffdot 1.2s {i * 0.4:.1f}s infinite both;' if live else f'opacity: {1 if i == 1 else .3};')
        o += f'<i style="{st}"></i>'
    return f'<span aria-hidden="true" style="display: inline-flex; align-items: center; gap: 3px; margin-left: 7px">{o}</span>'

def line(fill, shimmer, live):
    """The line on the unit bar's top edge: 3 px, track, fill in the team colour, a shimmer over the unfilled part."""
    sh = ''
    if shimmer and fill < 100:
        an = 'left: -45%; animation: ffsweep 1.3s linear infinite;' if live else 'left: 28%;'
        sh = (f'<span style="position: absolute; top: 0; bottom: 0; left: {fill}%; right: 0; overflow: hidden">'
              f'<i style="position: absolute; top: 0; bottom: 0; width: 45%; background: linear-gradient(90deg, rgba(143,208,180,0), {LIGHT} 50%, rgba(143,208,180,0)); {an}"></i></span>')
    return (f'<div role="progressbar" aria-label="North’s turn" aria-valuenow="{fill}" style="position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: {TRACK}; overflow: hidden; z-index: 2">'
            f'<span style="position: absolute; top: 0; bottom: 0; left: 0; width: {fill}%; background: {NORTH}"></span>{sh}</div>')

def add_line(html, fill, shimmer, live):
    m = re.search(r'<\w+ id="unitbar"[^>]*>', html); assert m
    return html[:m.end()] + line(fill, shimmer, live) + html[m.end():]

def words(html, live):
    m = re.search(r'<span style="([^"]*)">Thinking…</span>', html); assert m
    st = re.sub(r'(?<![-\w])width: [\d.]+px; ', '', m.group(1)) + ' white-space: nowrap; display: inline-flex; align-items: center;'
    return html[:m.start()] + f'<span style="{st}">North is scheming{dots(live)}</span>' + html[m.end():]

def no_count(html):
    return re.sub(r' \(plan: \d+ steps? left\)', '', html)

states = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 393, 'height': 665}, has_touch=True, is_mobile=True)
    pg.goto('http://localhost:8102/index.html?shots=1'); pg.wait_for_timeout(1500)
    click(pg, 'New game'); pg.wait_for_timeout(400)
    pg.evaluate("""()=>{const G=GGShots,s=G.App.setup;s.players.N.type='bot';s.players.S.type='human';s.first='S';s.squad='random';s.seed='R28X-AJDH-DUP5';
      window.__allow=0;const o=GGBot.chooseAction;GGBot.chooseAction=function(){const r=o.apply(this,arguments);window.__allow--;if(window.__allow<=0)G.App.bot.timer=1;return r};
      G.setupNext()}""")
    pg.wait_for_timeout(600)
    for i in range(4):
        if click(pg, 'Fill rest'): pg.wait_for_timeout(300)
        if click(pg, 'Ready'): pg.wait_for_timeout(1200)
    pg.wait_for_timeout(1200)
    def end_turn(freeze):
        pg.evaluate("(f)=>{const G=GGShots;G.App.bot.timer=f?1:null;window.__allow=f?0:99}", freeze)
        click(pg, 'End turn'); pg.wait_for_timeout(250); click(pg, 'Confirm'); pg.wait_for_timeout(900)
    def wait_human():
        for i in range(60):
            if pg.evaluate("()=>GGShots.App.st.toMove") == 'S': return
            pg.wait_for_timeout(500)
        raise SystemExit('bot never finished')
    for t in range(int(os.environ.get('TURNS', '3'))): end_turn(False); wait_human(); pg.wait_for_timeout(700)
    end_turn(True); pg.wait_for_timeout(900)
    states.append(dict(k=0, reason='', html=pg.evaluate(SER), to='N'))
    tapped = None
    for k in range(1, 30):
        pg.evaluate("()=>{const G=GGShots;window.__allow=1;G.App.bot.timer=null;G.render()}"); pg.wait_for_timeout(2300)
        info = pg.evaluate("()=>{const G=GGShots,st=G.App.st,a=st.actions[st.actions.length-1];return [st.toMove,G.App.ui.botReason,a&&a.type]}")
        states.append(dict(k=k, reason=info[1], html=pg.evaluate(SER), to=info[0], last=info[2]))
        print(k, info)
        if k == 2:   # a unit tapped while the bot is mid-turn
            hx = pg.evaluate("()=>{const G=GGShots,st=G.App.st;const u=st.units.find(x=>x.team==='N'&&x.hp>0&&x.uid!=='N-HM');G.onBoardTap(u.hex);return [u.uid,u.hex,G.App.ui.sel]}")
            pg.wait_for_timeout(400); tapped = pg.evaluate(SER); print('tapped', hx)
            pg.evaluate("()=>{const G=GGShots;G.App.ui.sel=null;G.render()}"); pg.wait_for_timeout(300)
        if info[0] != 'N': break
    b.close()
json.dump([{k: v for k, v in s.items() if k != 'html'} for s in states], open(f'{OUT}/states.json', 'w'), indent=1)
import pickle; pickle.dump((states, tapped), open(f'{OUT}/states.pkl', 'wb'))

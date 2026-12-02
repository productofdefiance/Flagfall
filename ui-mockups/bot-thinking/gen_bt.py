"""Bot thinking page, Round 1 (UI chat, 2 Dec 2026, for brief 034): the bot's "thinking" label.
Opens the real board (main, v3.21.00, served from board/ on port 8102) at 393 x 665, plays a 7v7 bot game
(North = bot, South = human who only ends turns) to North's turn 4, freezes the bot before it thinks, and saves the
real screen as static .dc.html artboards (phone-fit/gen.py's serializer). The label, the dots and the changed
unit-bar line are added to the saved markup afterwards; nothing else is touched."""
import sys, os, re, json
from playwright.sync_api import sync_playwright
from base import click
SER = re.search(r'SER="""(.*?)"""', open('gen.py').read(), re.S).group(1)
SER = SER.replace("'grid-column-start',", "'grid-column-start','grid-column-end','grid-row-end',")
SER = SER.replace("walk(src,dst);", "walk(src,dst);const fs=document.querySelector('#fieldscroll'),fd=dst.querySelector('#fieldscroll');if(fs&&fd&&fs.scrollTop){const sv=fd.querySelector('svg');sv.setAttribute('style',sv.getAttribute('style')+' margin-top: -'+fs.scrollTop+'px;')}")
OUT = 'out'
DISP = "'Barlow Condensed', 'Arial Narrow', sans-serif"
INK, CARD = '#1f2421', '#f8f9f5'

def dots(size, lit=None, live=False, gap=3, ml=6):
    """Three dots of fixed width. lit = 0..2 for a still state; live = the 1.2 s loop."""
    o = ''
    for i in range(3):
        st = f'display: block; width: {size}px; height: {size}px; border-radius: 50%; background: currentColor; '
        if live: st += f'opacity: .3; animation: ffdot 1.2s {i * 0.4:.1f}s infinite both;'
        else: st += f'opacity: {1 if lit == i else .3};'
        o += f'<i style="{st}"></i>'
    return f'<span aria-hidden="true" style="display: inline-flex; align-items: center; gap: {gap}px; margin-left: {ml}px">{o}</span>'

def label_tab(text, h=12, fs=9, **kw):
    """Treatment 1: a slim dark tab hanging under the turn tag, on the same edge."""
    return (f'<div role="status" style="position: absolute; top: 25px; left: 0; height: {h}px; box-sizing: border-box; padding: 0 9px 0 16px; '
            f'display: flex; align-items: center; background: {INK}; color: {CARD}; font: 700 {fs}px/1 {DISP}; letter-spacing: .12em; '
            f'text-transform: uppercase; white-space: nowrap; border-radius: 0 0 7px 0; box-shadow: 0 3px 8px rgba(0,0,0,.18); z-index: 6; pointer-events: none">'
            f'{text}{dots(3 if fs < 10 else 4, gap=2.5 if fs < 10 else 3, ml=5, **kw)}</div>')

def tag_re(html):
    m = re.search(r'<div id="edgetag"[^>]*>(.*?)</div>', html, re.S); assert m; return m

def with_tab(html, text, **kw):
    m = tag_re(html); return html[:m.end()] + label_tab(text, **kw) + html[m.end():]

def with_tag_text(html, text, **kw):
    """Treatments 2 and 3: the tag's own text; its saved width is dropped so it grows with the words."""
    m = tag_re(html); el = m.group(0)
    el = re.sub(r'right: [\d.]+px; ', '', el, 1); el = re.sub(r' width: [\d.]+px;', ' width: auto; display: flex; align-items: center;', el, 1)
    el = el.replace('display: block; ', '', 1).replace('overflow-x: hidden; overflow-y: hidden;', '')
    el = el[:el.rfind(m.group(1) + '</div>')] + text + dots(4, **kw) + '</div>'
    return html[:m.start()] + el + html[m.end():]

def bar_line(html, new):
    m = re.search(r'<span style="([^"]*)">Thinking…</span>', html); assert m and html.count('Thinking…') == 1
    st = re.sub(r'(?<![-\w])width: [\d.]+px; ', '', m.group(1)) + ' white-space: nowrap;'   # the saved width was measured for "Thinking…"
    return html[:m.start()] + f'<span style="{st}">{new}</span>' + html[m.end():]

def page(title, body, live=False):
    kf = "\n@keyframes ffdot{0%{opacity:.3}12%{opacity:1}34%{opacity:1}46%{opacity:.3}100%{opacity:.3}}\n@media (prefers-reduced-motion: reduce){i{animation:none!important}}" if live else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap">
<style>
body{{margin:0}}{kf}
</style>
</helmet>
<div style="position: relative; width: 393px; height: 665px; overflow: hidden; background: #e9ece6; color: #1f2421; font: 15px/1.45 'IBM Plex Sans', system-ui, sans-serif">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview": {{"width": 393, "height": 665}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
"""

WORD = 'North is scheming'
NOMOVE = 'No move yet this turn'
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
    TURNS = int(os.environ.get('TURNS', '3'))
    for t in range(TURNS): end_turn(False); wait_human(); pg.wait_for_timeout(700)
    end_turn(True); pg.wait_for_timeout(900)
    info = pg.evaluate("()=>{const st=GGShots.App.st;return [st.toMove,st.turn,document.querySelector('#unitbar').innerText,document.querySelector('#edgetag').innerText]}")
    print('frozen', info)
    s0 = pg.evaluate(SER); pg.screenshot(path=f'{OUT}/real0.png')
    # let the bot take exactly one action, then freeze again (it is now "thinking" about the next)
    pg.evaluate("()=>{const G=GGShots;window.__allow=1;G.App.bot.timer=null;G.render()}"); pg.wait_for_timeout(2500)
    info = pg.evaluate("()=>{const st=GGShots.App.st;return [st.toMove,st.turn,document.querySelector('#unitbar').innerText,GGShots.App.ui.botReason]}")
    print('acted', info); reason = info[3]
    s1 = pg.evaluate(SER); pg.screenshot(path=f'{OUT}/real1.png')
    b.close()

F = [
 ('bt-r1-a1', 'Round 1 · A1 · Today, before the bot’s first move: the tag says NORTH PLAYS, the unit bar says Thinking…; nothing moves while it thinks', s0, False),
 ('bt-r1-a2', 'Round 1 · A2 · Today, thinking about its next move: the unit bar still shows the last move’s reason', s1, False),
 ('bt-r1-b1', 'Round 1 · B1 · Label under the tag, after 1 s: NORTH IS SCHEMING, first dot lit; the unit bar now says “No move yet this turn”', bar_line(with_tab(s0, WORD, lit=0), NOMOVE), False),
 ('bt-r1-b2', 'Round 1 · B2 · 0.4 s later: second dot lit (the dots never change the label’s width)', bar_line(with_tab(s0, WORD, lit=1), NOMOVE), False),
 ('bt-r1-b3', 'Round 1 · B3 · 0.4 s later: third dot lit, then round again', bar_line(with_tab(s0, WORD, lit=2), NOMOVE), False),
 ('bt-r1-b4', 'Round 1 · B4 · The dots moving (live; holds still if the phone asks for less motion)', bar_line(with_tab(s0, WORD, live=True), NOMOVE), True),
 ('bt-r1-b5', 'Round 1 · B5 · The bot acts: the label goes, its reason shows in the unit bar', s1, False),
 ('bt-r1-b6', 'Round 1 · B6 · A long think later in the turn: the label is back, the unit bar keeps the last move’s reason', with_tab(s1, WORD, lit=1), False),
 ('bt-r1-b7', 'Round 1 · B7 · Why the label is this small: there are 13 px between the tag and the menu button; a label at 18 px with 11 px type runs into the button', bar_line(with_tab(s0, WORD, h=18, fs=11, lit=0), NOMOVE), False),
 ('bt-r1-c1', 'Round 1 · C1 · Treatment 1: label under the tag (as row B)', bar_line(with_tab(s0, WORD, live=True), NOMOVE), True),
 ('bt-r1-c2', 'Round 1 · C2 · Treatment 2: the tag’s own words change, NORTH PLAYS becomes NORTH IS SCHEMING, full size', bar_line(with_tag_text(s0, WORD, live=True), NOMOVE), True),
 ('bt-r1-c3', 'Round 1 · C3 · Treatment 3: dots only, added to NORTH PLAYS', bar_line(with_tag_text(s0, 'North plays', live=True), NOMOVE), True),
]
meta = {'reason': reason}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, title, body, live in F:
        html = page(title, body, live); assert '{{' not in body
        open(f'{OUT}/project/{name}.dc.html', 'w').write(html)
        h = html.replace('<script src="./support.js"></script>', '').replace('<x-dc>', '').replace('</x-dc>', '').replace('<helmet>', '').replace('</helmet>', '')
        h = re.sub(r'<script type="text/x-dc".*?</script>', '', h, flags=re.S)
        open(f'{OUT}/chk_{name}.html', 'w').write(h)
        pg = b.new_page(viewport={'width': 393, 'height': 665}, device_scale_factor=2)
        pg.goto('file://' + os.path.abspath(f'{OUT}/chk_{name}.html')); pg.wait_for_timeout(700); pg.screenshot(path=f'{OUT}/chk_{name}.png')
        r = pg.evaluate("()=>{const t=document.querySelector('#edgetag'),l=t.nextElementSibling,q=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width*10)/10,Math.round(b.height)]};return [q(t),l&&l.getAttribute('role')==='status'?q(l):null,q(document.querySelector('#menubtn'))]}")
        meta[name] = dict(title=title, rects=r); pg.close()
    b.close()
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1); print(json.dumps(meta, indent=1))

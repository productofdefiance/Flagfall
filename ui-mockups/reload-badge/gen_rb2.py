"""Reload badge page, Rounds 1 and 2 (chat FF UI v4.11.00 - Reload badge, 25 Dec 2026). Real board (main v4.11.00) patched by patch.py; positions set by shot.py."""
import re,json,sys
from shot import *
SER=re.search(r'SER="""(.*?)"""',open('/home/claude/ff-gen/ui-mockups/phone-fit/gen.py').read(),re.S).group(1)
SER=SER.replace("'grid-column-start',","'grid-column-start','grid-column-end','grid-row-end',").replace("()=>{\nconst HP","(sel)=>{\nconst HP").replace("document.querySelector('#view-play')","document.querySelector(sel||'#view-play')")
SER=SER.replace("walk(src,dst);","walk(src,dst);const fs=document.querySelector('#fieldscroll'),fd=dst.querySelector('#fieldscroll');if(fs&&fd){const sv=fd.querySelector('svg');sv.setAttribute('style',sv.getAttribute('style')+' margin-top: '+(-fs.scrollTop+(parseFloat(getComputedStyle(fs.querySelector('svg')).marginTop)||0))+'px; margin-left: '+(-fs.scrollLeft+(parseFloat(getComputedStyle(fs.querySelector('svg')).marginLeft)||0))+'px;')}")
assert SER.startswith('(sel)=>')
D={'dot':1}
R='Round 2 · '
F=[('a1','A',R+'A1 · Up close, enemy tapped','g35',dict(sel='N-HR',c='G12',V=D)),
('a2','A',R+'A2 · Whole field, nothing tapped','g35',dict(zoom='out',V=D)),
('a3','A',R+'A3 · Your own, beside the braced and warm-up rings','own',dict(c='G14',V=D)),
('a4','A',R+'A4 · Your own, whole field','own',dict(zoom='out',V=D)),
('a5','A',R+'A5 · Your own tapped: the same dot on the unit and on Attack, no range','own',dict(c='G14',sel='S-HR',V=D)),
('a6','A',R+'A6 · The key','g35',dict(sel='N-HR',c='G12',V=D,key=1))]
def html(t,body): return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap">
<style>
body{{margin:0}}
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
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for id,row,t,s,k in F:
        k=dict(k); key=k.pop('key',0); pg=board(b); load(pg,s,**k)
        if key:
            pg.click('.ub-handle'); pg.wait_for_timeout(500); print(pg.evaluate("document.querySelector('#fieldkey')?.innerText"))
        pg.screenshot(path=f'shots/rb-{id}.png'); body=pg.evaluate(SER,'#view-play'); assert '{{' not in body
        open(f'out/rb-r2-{id}.dc.html','w').write(html(t,body)); pg.close()
        q=b.new_page(viewport={'width':393,'height':665},device_scale_factor=2); q.goto(f'file:///home/claude/mock/out/rb-r2-{id}.dc.html'); q.wait_for_timeout(300); q.screenshot(path=f'shots/fr-{id}.png'); q.close()
    b.close()
c=json.load(open('canvas.json')); pid='reload-badge'
Y=max(v['y']+v['h'] for v in c['boards'].values() if v.get('page')==pid)+520; X=0
for id,row,t,s,k in F:
    n=f'rb-r2-{id}.dc.html'; c['boards'][n]={'x':X,'y':Y,'w':393,'h':665,'title':t,'page':pid}; c['order'].append(n); X+=473
c['notes']['rb-r2-A']={'x':-430,'y':Y,'w':340,'page':pid,'size':'m','bold':True,'fill':'gray','text':'A · The Editor’s idea: the red dot from the Attack button, on the unit. The unit keeps its colour, no icon.'}
c['notes']['rb-r2-A-claude']={'x':X,'y':Y,'w':380,'page':pid,'size':'s','fill':'orange','text':'Claude: this one. It reads on the whole field, hides nothing, and already means “can’t attack” on the Attack button. The white edge keeps it clear on red units. Your own show it on the turn they can’t attack, as the button does today.'}
c['notes']['rb-r2-title']={'x':0,'y':Y-340,'page':pid,'kind':'title1','maxW':X-80,'text':'Round 2 · Reload: the red dot'}
json.dump(c,open('out/canvas.json','w'),ensure_ascii=False,indent=1)

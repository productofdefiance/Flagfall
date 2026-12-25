"""Reload badge page, Round 1 (chat FF UI v4.11.00 - Reload badge, 25 Dec 2026). Real board (main v4.11.00) patched by patch.py; positions set by shot.py."""
import re,json,sys
from shot import *
SER=re.search(r'SER="""(.*?)"""',open('/home/claude/ff-gen/ui-mockups/phone-fit/gen.py').read(),re.S).group(1)
SER=SER.replace("'grid-column-start',","'grid-column-start','grid-column-end','grid-row-end',").replace("()=>{\nconst HP","(sel)=>{\nconst HP").replace("document.querySelector('#view-play')","document.querySelector(sel||'#view-play')")
SER=SER.replace("walk(src,dst);","walk(src,dst);const fs=document.querySelector('#fieldscroll'),fd=dst.querySelector('#fieldscroll');if(fs&&fd){const sv=fd.querySelector('svg');sv.setAttribute('style',sv.getAttribute('style')+' margin-top: '+(-fs.scrollTop+(parseFloat(getComputedStyle(fs.querySelector('svg')).marginTop)||0))+'px; margin-left: '+(-fs.scrollLeft+(parseFloat(getComputedStyle(fs.querySelector('svg')).marginLeft)||0))+'px;')}")
assert SER.startswith('(sel)=>')
H={'hollow':1,'far':'hollow'}
R='Round 1 · '
F=[('t1','T',R+'Today · Heavy Ranged 1 has just attacked, yet it shows a range and marks your riders','g35',dict(sel='N-HR',c='G12',V={'today':1})),
('a1','A',R+'A1 · Up close, enemy tapped','g35',dict(sel='N-HR',c='G12',V=H)),
('a2','A',R+'A2 · Whole field, nothing tapped','g35',dict(zoom='out',V=H)),
('a3','A',R+'A3 · Your own, beside the braced and warm-up rings','own',dict(c='G14',V=H)),
('a4','A',R+'A4 · Your own, whole field','own',dict(zoom='out',V=H)),
('a5','A',R+'A5 · The key','g35',dict(sel='N-HR',c='G12',V=H,key=1)),
('b1','B',R+'B1 · Badge only, up close','g35',dict(sel='N-HR',c='G12')),
('b2','B',R+'B2 · Badge only, whole field, small','g35',dict(zoom='out')),
('b3','B',R+'B3 · Badge only, whole field, larger','g35',dict(zoom='out',V={'farR':17,'farD':14})),
('c1','C',R+'C1 · Your own, shown straight after it attacks','own',dict(c='G14',V=dict(H,now=1)))]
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
        open(f'out/rb-r1-{id}.dc.html','w').write(html(t,body)); pg.close()
        q=b.new_page(viewport={'width':393,'height':665},device_scale_factor=2); q.goto(f'file:///home/claude/mock/out/rb-r1-{id}.dc.html'); q.wait_for_timeout(300); q.screenshot(path=f'shots/fr-{id}.png'); q.close()
    b.close()
c=json.load(open('canvas.json')); pid='reload-badge'
c['pages'].append({'id':pid,'name':'Reload badge'})
ROW={'T':'Today. It can’t attack next turn, but the board says it can.','A':'A · The unit turns white while it reloads, at both zooms. Up close the reload badge joins it. Tapped: it still shows where it can move, but no range and no marks.','B':'B · Badge only, as first sketched. The unit keeps its colour.','C':'C · When your own shows it. Here Heavy Ranged 4 (faded) attacked this turn and shows it at once. In A3 it waits until your turn ends.'}
CL={'A':'Claude: this one. Zoomed out, a unit is 11 px wide. A white unit still reads there; a badge can’t. White against solid also works without telling colours apart.','B':'Claude: not this. Small, the arrow is lost. Larger, it hides the triangle that says which unit it is, and touches the units beside it.','C':'Claude: wait until the turn ends, as in A3. Then on your turn white always means “can’t attack now”. Shown at once, it would mix “can’t now” and “can’t next turn”, and that unit is already faded because it has finished.'}
y=0
for r in 'TABC':
    X=0
    for id,row,t,s,k in [f for f in F if f[1]==r]:
        n=f'rb-r1-{id}.dc.html'; c['boards'][n]={'x':X,'y':y,'w':393,'h':665,'title':t,'page':pid}; c['order'].append(n); X+=473
    c['notes'][f'rb-r1-{r}']={'x':-430,'y':y,'w':340,'page':pid,'size':'m','bold':True,'fill':'gray','text':ROW[r]}
    if r in CL: c['notes'][f'rb-r1-{r}-claude']={'x':X,'y':y,'w':380,'page':pid,'size':'s','fill':'orange','text':CL[r]}
    y+=665+140
c['notes']['rb-r1-title']={'x':0,'y':-340,'page':pid,'kind':'title1','maxW':2285,'text':'Round 1 · Reload: this unit can’t attack next turn'}
json.dump(c,open('out/canvas.json','w'),ensure_ascii=False,indent=1)

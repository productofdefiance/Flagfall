import json
F=[]
def fr(id,title,pos=None,state='',draw=''): F.append(dict(id=id,title=title,pos=pos or {},state=state,draw=draw))
KEEP="document.querySelector('#fieldscroll').scrollTop=window.__sc;"
# Row A: the shot, revised
fr('au-r2-a1','Round 2 · A1 · Shot, aiming: the red arc, nothing in the dark pill',
   state="ui.sel='N-LR';ui.sheet={kind:'attack',target:'S-LM'}",
   draw="AU.frameOn(['E9','E12']);AU.shot('E9','E12');const r=AU.read('N-LR','S-LM');window.__mode=r.mode")
fr('au-r2-a2','Round 2 · A2 · Attack tapped: the arc stays as the trail, no arrow flies; the hit floats up; the dark pill keeps only the dice',
   draw=KEEP+"AU.shot('E9','E12',{head:false});AU.burst('E12');AU.float('E12','−'+window.__mode,{rise:true});AU.setHp('S-LM',16-window.__mode);AU.toast('Dice 7')")
fr('au-r2-a3','Round 2 · A3 · About 1 s later (A4, your pick): trail and number gone, the HP stays changed',
   draw=KEEP+"AU.setHp('S-LM',16-window.__mode)")
# Row B: Reach, three options (Heavy Anti-Cavalry E10 -> Light Melee E12, E11 empty)
RP={'N-HA':'E10'}
AIM="ui.sel='N-HA';ui.sheet={kind:'attack',target:'S-LM'}"
SETR="AU.frameOn(['E9','E12']);const r=AU.read('N-HA','S-LM');window.__mode=r.mode;"
HIT=";AU.burst('E12');AU.float('E12','−'+window.__mode,{rise:true});AU.setHp('S-LM',16-window.__mode)"
fr('au-r2-b1','Round 2 · B1 · Reach, option 1, spear thrust: a straight line across the empty hex, a spearhead at the tip',
   pos=RP,state=AIM,draw=SETR+"AU.spear('E10','E12')")
fr('au-r2-b2','Round 2 · B2 · Option 1 tapped: the unit lunges as melee does, the thrust shows, the hit floats',
   pos=RP,draw=KEEP+"AU.lunge('N-HA','E11',0.3);AU.spear('E10','E12',{from:34})"+HIT)
fr('au-r2-b3','Round 2 · B3 · Reach, option 2, like a shot: a low red arc',
   pos=RP,state=AIM,draw=SETR+"AU.shot('E10','E12',{lift:0.22})")
fr('au-r2-b4','Round 2 · B4 · Option 2 tapped: the arc stays as the trail, the hit floats',
   pos=RP,draw=KEEP+"AU.shot('E10','E12',{lift:0.22,head:false})"+HIT)
fr('au-r2-b5','Round 2 · B5 · Reach, option 3, its own: the spear line dashed through a dot on the hex it reaches across',
   pos=RP,state=AIM,draw=SETR+"AU.spear('E10','E12',{dash:'6 4',mid:'E11'})")
fr('au-r2-b6','Round 2 · B6 · Option 3 tapped: the spear goes solid and the unit stays put (Reach never takes the hex); the hit floats',
   pos=RP,draw=KEEP+"AU.spear('E10','E12',{mid:'E11'})"+HIT)
# Row C: repetition, the attack preview today and with the two repeats taken out
CP={'N-LM':'F11'}
CS="u('S-HM2').braced=true;ui.sel='N-LM';ui.sheet={kind:'attack',target:'S-HM2'}"
fr('au-r2-c1','Round 2 · C1 · Today: the hexes "F11 → F12" repeat what the field shows; the Evade chip (3) repeats the blue Evade hexes',
   pos=CP,state=CS,draw="AU.frameOn(['F10','F12']);AU.thrust('F11','F12')")
fr('au-r2-c2','Round 2 · C2 · Proposed: the arrow alone between the HP bars; the Evade chip goes, the field keeps the Evade hexes',
   pos=CP,state=CS,draw="AU.frameOn(['F10','F12']);AU.thrust('F11','F12');const m=document.querySelector('#sheet .mid');[...m.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());document.querySelectorAll('#sheet .fo-stat').forEach(s=>{if(/^Evade/.test(s.getAttribute('aria-label')||''))s.remove()})")
json.dump(F,open('frames_r2.json','w'),indent=1);print(len(F))

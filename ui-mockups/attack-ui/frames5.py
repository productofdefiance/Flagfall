import json
F=[]
def fr(id,title,pos=None,state='',draw='',anim=False): F.append(dict(id=id,title=title,pos=pos or {},state=state,draw=draw,anim=anim))
KEEP="document.querySelector('#fieldscroll').scrollTop=window.__sc;"
# Trample: braced Heavy Cavalry (on the Heavy Melee 2 token) at F12; the Light Melee at F11 attacks it
TP={'N-LM':'F11'};TS="u('S-HM2').braced=true;"
TCAV="AU.cav('S-HM2',true);AU.setHp('S-HM2',25);"
fr('au-r5-a1','Round 5 · A1 · Into a braced Heavy Cavalry, aiming: the Light Melee’s own cut; the field marks where you’ll stand after Trample (ghost hex); the sheet carries the number (Trample 2.5, where Parry sits for Heavy Melee)',
   pos=TP,state=TS+"ui.sel='N-LM';ui.sheet={kind:'attack',target:'S-HM2'}",
   draw="AU.frameOn(['F10','F12']);"+TCAV+"AU.cut('F11','F12');AU.hexDash('F12',AU.RED);AU.badge('F12','tl','swap');const r=AU.read('N-LM','S-HM2');window.__mode=r.mode;"
   "AU.sheetRep([['Heavy Melee 2','Heavy Cavalry'],['20/20','25/25'],['HP 20 of 20','HP 25 of 25'],['aria-label=\"Parry 2\"><span class=\"fo-num hurt\">2</span>','aria-label=\"Trample 2.5\"><span class=\"fo-num hurt\">2.5</span>']]);AU.sheetCavTok(1,true);const ts=document.querySelector('#sheet .fo-stat[aria-label=\\'Trample 2.5\\'] svg');if(ts)ts.innerHTML='<path d=\\'M4 8h15l-4-4\\'/><path d=\\'M20 16H5l4 4\\'/>'")
fr('au-r5-a2','Round 5 · A2 · Attack tapped (live, loops): the cut and the hit, then Trample: the two really swap hexes (so both tokens move) and −2.5 floats on the attacker',
   pos=TP,state=TS,anim=True,
   draw=KEEP+TCAV+"AU.cut('F11','F12');AU.hit('F12','S-HM2',window.__mode);AU.ride('N-LM',['F11','F12'],{t0:0.28,t1:0.38});AU.ride('S-HM2',['F12','F11'],{t0:0.28,t1:0.38});AU.hit('F12',null,2.5,{late:true,f:{icon:'swap',dy:38}});"
   "const g=AU.unitG('N-LM');const t=[...g.querySelectorAll('text')][0];const c=t.cloneNode(true);c.textContent='13.5';t.setAttribute('au-anim','hpold2');c.setAttribute('au-anim','hpnew2');t.after(c)")
# Pursuit: braced Light Cavalry (on the Light Melee token) at E12; your Light Melee at E11 steps back to E10
HP={'N-LM':'E11'};HS="u('S-LM').braced=true;"
HCAV="AU.cav('S-LM',false);AU.setHp('S-LM',18);"
fr('au-r5-b1','Round 5 · B1 · Move preview leaving a braced Light Cavalry: an icon-only badge on the hex where contact breaks (top left = hurts you); the number in the move row (Pursued −1.5)',
   pos=HP,state=HS+"ui.sel='N-LM';ui.ghost='E10'",
   draw="AU.frameOn(['E9','E12']);"+HCAV+"AU.badge('E10','tl','pursue');AU.ubChip('Pursued −1.5')")
fr('au-r5-b2','Round 5 · B2 · Move tapped (live, loops): the unit steps back; as contact breaks, the Light Cavalry’s lance strikes and −1.5 floats on the mover with the Pursuit icon',
   pos=HP,state=HS,anim=True,
   draw=KEEP+HCAV+"AU.ride('N-LM',['E11','E10'],{t0:0,t1:0.14});AU.ph='2';AU.lance('E12','E10',{from:12});AU.ph='';AU.hit('E10',null,1.5,{late:true,f:{icon:'pursue'}});"
   "const g=AU.unitG('N-LM');const t=[...g.querySelectorAll('text')][0];const c=t.cloneNode(true);c.textContent='14.5';t.setAttribute('au-anim','hpold2');c.setAttribute('au-anim','hpnew2');t.after(c)")
fr('au-r5-b3','Round 5 · B3 · Afterwards, unit tapped: a Pursued chip in the unit bar until its next turn starts',
   pos={'N-LM':'E10'},state=HS+"u('N-LM').hp=14.5;ui.sel='N-LM'",
   draw="AU.frameOn(['E9','E12']);"+HCAV+"AU.ubChip('Pursued')")
json.dump(F,open('frames_r5.json','w'),indent=1);print(len(F))

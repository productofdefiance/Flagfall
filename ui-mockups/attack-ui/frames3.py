import json
F=[]
def fr(id,title,pos=None,state='',draw='',anim=False): F.append(dict(id=id,title=title,pos=pos or {},state=state,draw=draw,anim=anim))
KEEP="document.querySelector('#fieldscroll').scrollTop=window.__sc;"
def pair(k,label,pos,att,tgt,ah,th,frame,fn,extra_aim='',extra_play='',hp_uid=None,cav=None):
    st0="ui.sel='%s';ui.sheet={kind:'attack',target:'%s'}"%(att,tgt)
    cv=''
    if cav: cv="AU.cav('%s',true);"%att
    fr(f'au-r3-{k}1',f'Round 3 · {k.upper()}1 · {label}, aiming: the line drawn in full; the attacker stays on its hex',pos=pos,state=st0,
       draw=f"AU.frameOn({json.dumps(frame)});{cv}{fn}('{ah}','{th}');const r=AU.read('{att}','{tgt}');window.__mode=r.mode;"+extra_aim)
    fr(f'au-r3-{k}2',f'Round 3 · {k.upper()}2 · {label}, Attack tapped (live, loops): the line traces from the attacker, the hit floats up, both gone after about 1 s',pos=pos,anim=True,
       draw=KEEP+f"{cv}{fn}('{ah}','{th}');AU.hit('{th}','{tgt}',window.__mode);"+extra_play)
pair('a','Melee, a sword cut',{'N-LM':'F11'},'N-LM','S-HM2','F11','F12',['F10','F12'],'AU.cut')
pair('b','Anti-Cavalry next to its target, a spear thrust',{'N-HA':'F11'},'N-HA','S-HM2','F11','F12',['F10','F12'],'AU.thrust2')
pair('c','Anti-Cavalry Reach from two hexes, the same thrust, longer',{'N-HA':'E10'},'N-HA','S-LM','E10','E12',['E9','E12'],'AU.thrust2')
pair('d','Ranged, an arrow',{},'N-LR','S-LM','E9','E12',['E9','E12'],'AU.arrow2')
pair('e','Cavalry, a lance strike, no speed marks: a hand guard near the rider instead (Heavy Cavalry shown on a foot token)',{'N-HM':'F11'},'N-HM','S-HM2','F11','F12',['F10','F12'],'AU.lance',
     extra_aim="AU.sheetRep([['Heavy Melee 1','Heavy Cavalry']]);AU.sheetCavTok(0,true);AU.setHp('N-HM',25)",cav=True)
# a reaction in sequence: melee into a braced Heavy Melee, parry a beat later
fr('au-r3-f1','Round 3 · F1 · A reaction keeps the order (live, loops): the cut and the hit, then a beat later the parry floats on the attacker; nobody leaves its hex',
   pos={'N-LM':'F11'},state="u('S-HM2').braced=true",anim=True,
   draw="AU.frameOn(['F10','F12']);AU.cut('F11','F12');const r=AU.read('N-LM','S-HM2');AU.hit('F12','S-HM2',r.mode);AU.hit('F11','N-LM',2,{late:true,f:{icon:'parry'}})")
json.dump(F,open('frames_r3.json','w'),indent=1);print(len(F))

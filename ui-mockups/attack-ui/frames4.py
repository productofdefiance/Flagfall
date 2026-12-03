import json
F=[]
def fr(id,title,pos=None,state='',draw='',anim=False): F.append(dict(id=id,title=title,pos=pos or {},state=state,draw=draw,anim=anim))
KEEP="document.querySelector('#fieldscroll').scrollTop=window.__sc;"
SF="{icon:'bolt',edge:AU.GOLD,edgeW:2.2}"
def hits_js(late=False):
    return "for(const [id,d,k] of window.__hits){const t=st.units.find(x=>x.uid===id);AU.hit(t.hex,id,d,{col:AU.GOLD,late:%s,text:k?'−'+d+' · OUT':undefined,f:Object.assign(%s,k?{bg:'#1f2421'}:{})});if(k)AU.fadeOut(id,%s)}"%('true' if late else 'false',SF,'true' if late else 'false')
def pair(k,label,pos,att,tgt,frame,glyph,extra_live='',late=False):
    st0="u('%s').sp='charged';ui.sel='%s';ui.sheet={kind:'special',target:'%s'}"%(att,att,tgt)
    grab="const o=E.options(st,'%s').special.targets.find(t=>t.target==='%s');window.__hits=o.hits.map(h=>[h.uid,h.dmg,h.kills]);"%(att,tgt)
    fr(f'au-r4-{k}1',f'Round 4 · {k.upper()}1 · {label}, aiming: the line in gold, the gold sheet below',pos=pos,state=st0,
       draw=f"AU.frameOn({json.dumps(frame)});{grab}{glyph}")
    fr(f'au-r4-{k}2',f'Round 4 · {k.upper()}2 · {label}, fired (live, loops)',pos=pos,state="u('%s').sp='used'"%att,anim=True,
       draw=KEEP+glyph+";"+hits_js(late)+extra_live)
pair('a','Arc Hit (Heavy Melee): one long gold arc swept through every target',{'N-HM':'E11','S-HM':'D11','S-HM2':'F11'},'N-HM','S-LM',['E10','E12'],
     "AU.sweep('E11',['D11','E12','F11'])")
pair('b','Pick Off (Light Melee): a gold cut; on a kill it takes the hex, as any melee kill does',{'N-LM':'F11'},'N-LM','S-LA',['F10','G11'],
     "AU.cut('F11','G11',{col:AU.GOLD})",extra_live=";AU.ride('N-LM',['F11','G11'],{t0:0.3,t1:0.42})")
pair('c','Bullseye (Heavy Ranged): one gold arrow',{'N-HR':'E9','N-LR':'D9'},'N-HR','S-LM',['E9','E12'],
     "AU.arrow2('E9','E12',{col:AU.GOLD})")
pair('d','Arrow Storm (Light Ranged): three gold arrows from one point to one point, apart only in the middle',{},'N-LR','S-LM',['E9','E12'],
     "AU.arrowsN('E9','E12')")
pair('e','Skewer (Heavy Anti-Cavalry): one gold thrust through the first target into the one behind',{'N-HA':'E11'},'N-HA','S-LM',['E10','E13'],
     "AU.skewer('E11','E12','E13')")
pair('f','Javelin, option 1, curved: a thrown gold spear on an arc, no feathers',{'N-LA':'E10'},'N-LA','S-LM',['E9','E12'],
     "AU.javelin('E10','E12',{lift:0.32})")
pair('i','Javelin, option 2, straight (recommended): the spear leaves the hand and flies along its straight line',{'N-LA':'E10'},'N-LA','S-LM',['E9','E12'],
     "AU.javelinS('E10','E12')")
# Charge: Heavy Cavalry (shown on the Heavy Ranged token) at F8 rides F9-F11 and strikes F12 head-on
CP={'N-HR':'F8','N-HM':'E7'}
CCAV="AU.noSp();AU.onlyRings(['F12']);AU.cav('N-HR',true);AU.setHp('N-HR',25);AU.ubName('Heavy Ranged','Heavy Cavalry');AU.ubName('14/14','25/25');AU.ubName('Bullseye','Charge');AU.tokCav('ub',true);"
fr('au-r4-g1','Round 4 · G1 · Charge, aiming: the line counted 1 to 3, HEAD-ON, the gold lance at the end; the gold sheet shows ×2.25',
   pos=CP,state="u('N-HR').sp='charged';ui.sel='N-HR';ui.sheet={kind:'special',target:'S-HM2'}",
   draw="AU.frameOn(['F8','F12']);"+CCAV+"AU.route(['F8','F9','F10','F11'],{col:AU.GOLD,dash:'7 5',w:2.6});AU.count('F9',1);AU.count('F10',2);AU.count('F11',3);AU.lance('F11','F12',{col:AU.GOLD,from:12});"
   +"const [x1,y1]=AU.C('F11'),[x2,y2]=AU.C('F12');AU.tag((x1+x2)/2+38,(y1+y2)/2,'HEAD-ON',{bg:AU.GOLD,fg:AU.INK});AU.sheetRep([['BULLSEYE','CHARGE'],['Heavy Ranged','Heavy Cavalry'],['×1.5','×2.25'],['−13.5','−16'],['>9<','>10<']]);AU.sheetCavTok(0,true)")
fr('au-r4-g2','Round 4 · G2 · Charge fired (live, loops): speed marks, the rider really rides the line (it moves, so its token moves), then the lance strikes',
   pos=CP,state="u('N-HR').sp='used'",anim=True,
   draw=KEEP+CCAV+"AU.speed('F8','F9');AU.ride('N-HR',['F8','F9','F10','F11'],{t1:0.26});AU.ph='2';AU.lance('F11','F12',{col:AU.GOLD,from:12});AU.ph='';AU.hit('F12','S-HM2',16,{col:AU.GOLD,late:true,f:"+SF+"})")
# Breakaway: Light Cavalry (on the Light Anti-Cavalry token) at G8 rides over G11, ends G12, strikes F12
GCAV="AU.noSp();AU.onlyRings(['F12']);AU.cav('N-LA',false);AU.setHp('N-LA',18);AU.ubName('Light Anti-Cavalry','Light Cavalry');AU.ubName('15/15','18/18');AU.ubName('Javelin','Breakaway');AU.tokCav('ub',false);"
fr('au-r4-h1','Round 4 · H1 · Breakaway, aiming: the route dashed in gold, the enemy it rides over numbered, the gold lance on the final target',
   state="u('N-LA').sp='charged';ui.sel='N-LA'",
   draw="AU.frameOn(['G9','F12']);"+GCAV+"AU.route(['G8','G9','G10','G11','G12'],{dash:'7 5',w:2.6});AU.ring('G11',AU.GOLD,3);AU.count('G11','1');AU.lance('G12','F12',{col:AU.GOLD,from:12})")
fr('au-r4-h2','Round 4 · H2 · Breakaway fired (live, loops): speed marks, the rider rides the route, the enemy passed over floats as it passes, then the lance on the final target',
   state="u('N-LA').sp='used'",anim=True,
   draw=KEEP+GCAV+"AU.speed('G8','G9');AU.ride('N-LA',['G8','G9','G10','G11','G12'],{t1:0.26});AU.hit('G11','S-LA',3,{col:AU.GOLD,f:"+SF+"});AU.ph='2';AU.lance('G12','F12',{col:AU.GOLD,from:12});AU.ph='';AU.hit('F12','S-HM2',5,{col:AU.GOLD,late:true,f:"+SF+"})")
json.dump(F,open('frames_r4.json','w'),indent=1);print(len(F))

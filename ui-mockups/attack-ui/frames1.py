import json
F=[]
def fr(id,title,pos=None,state='',draw='',scroll=None): F.append(dict(id=id,title=title,pos=pos or {},state=state,draw=draw,scroll=scroll))
SC=""
KEEP="document.querySelector('#fieldscroll').scrollTop=window.__sc;"
# ---- Row A: a shot (Light Ranged E9 -> Light Melee E12)
fr('au-r1-a1','Round 1 · A1 · Shot, aiming: the arc traces to the target; the read line in the dark pill',
   state="ui.sel='N-LR';ui.sheet={kind:'attack',target:'S-LM'}",
   draw="AU.frameOn(['E9','E12']);AU.shot('E9','E12');const r=AU.read('N-LR','S-LM');AU.pillAboveSheet(r.s);window.__mode=r.mode")
fr('au-r1-a2','Round 1 · A2 · Attack tapped: the arrow flies along the arc (about 0.35 s)',
   draw=KEEP+"AU.flight('E9','E12',0.62)")
fr('au-r1-a3','Round 1 · A3 · It lands: the damage floats up from the target, HP ticks down',
   draw=KEEP+"AU.shot('E9','E12',{faint:true,head:false});AU.burst('E12');AU.float('E12','−'+window.__mode,{rise:true});AU.setHp('S-LM',16-window.__mode)")
fr('au-r1-a4','Round 1 · A4 · Option 1, gone: about 1 s later the field is clean',
   draw=KEEP+"AU.setHp('S-LM',16-window.__mode)")
fr('au-r1-a5','Round 1 · A5 · Option 2, lingers: a faint trail and a small tag stay until the next tap (shows what the bot or the other player just did)',
   draw=KEEP+"AU.setHp('S-LM',16-window.__mode);AU.shot('E9','E12',{faint:true,head:false});AU.float('E12','−'+window.__mode,{small:true,dy:-31,faint:0.8})")
# ---- Row B: a kill (Light Ranged E9 -> Light Anti-Cavalry G11 on 7 HP)
fr('au-r1-b1','Round 1 · B1 · Shot that can kill: the read line leads with the kill chance',
   state="u('S-LA').hp=7;ui.sel='N-LR';ui.sheet={kind:'attack',target:'S-LA'}",
   draw="AU.frameOn(['E9','G11']);AU.shot('E9','G11');const r=AU.read('N-LR','S-LA');AU.pillAboveSheet(r.s);window.__mode=r.mode")
fr('au-r1-b2','Round 1 · B2 · A kill: the number, then OUT, and the token fades off the field',
   state="u('S-LA').hp=7",
   draw=KEEP+"AU.shot('E9','G11',{faint:true,head:false});AU.burst('G11');AU.fade('S-LA',0.3);AU.setHp('S-LA',0);AU.float('G11','−'+window.__mode+' · OUT',{bg:'#1f2421',rise:true})")
# ---- Row C: melee into a braced Heavy Melee (Light Melee F11 -> F12), parry
MP="{'N-LM':'F11'}"
fr('au-r1-c1','Round 1 · C1 · Melee, aiming: a short thrust into the target; the read line names the parry',
   pos={'N-LM':'F11'},state="u('S-HM2').braced=true;ui.sel='N-LM';ui.sheet={kind:'attack',target:'S-HM2'}",
   draw="AU.frameOn(['F10','F12']);AU.thrust('F11','F12');const r=AU.read('N-LM','S-HM2');AU.pillAboveSheet(r.s+' · you take 2 (parry)');window.__mode=r.mode")
fr('au-r1-c2','Round 1 · C2 · Attack tapped: the attacker lunges and the hit floats on the target',
   pos={'N-LM':'F11'},state="u('S-HM2').braced=true",
   draw=KEEP+"AU.lunge('N-LM','F12',0.32);AU.burst('F12');AU.float('F12','−'+window.__mode,{rise:true});AU.setHp('S-HM2',20-window.__mode)")
fr('au-r1-c3','Round 1 · C3 · Then the reaction, a beat later: parry floats on the attacker with its icon',
   pos={'N-LM':'F11'},state="u('S-HM2').braced=true",
   draw=KEEP+"AU.setHp('S-HM2',20-window.__mode);AU.burst('F11');AU.float('F11','−2',{icon:'parry',rise:true});AU.setHp('N-LM',14)")

# ---- Row D: a special (Arc Hit from E11 on three)
DP={'N-HM':'E11','S-HM':'D11','S-HM2':'F11'}
fr('au-r1-d1','Round 1 · D1 · Special, aiming: the sweep in gold through every target; the read line counts them',
   pos=DP,state="u('N-HM').sp='charged';ui.sel='N-HM';ui.sheet={kind:'special',target:'S-LM'}",
   draw="AU.frameOn(['E10','E12']);const o=E.options(st,'N-HM').special.targets.find(t=>t.target==='S-LM');window.__hits=o.hits.map(h=>[h.uid,h.dmg,h.kills]);"
   +"const hx={};for(const x of st.units)hx[x.uid]=x.hex;window.__hx=hx;for(const h of o.hits)AU.thrust('E11',hx[h.uid],{col:AU.GOLD});AU.pillAboveSheet('Sure hit · '+o.hits.length+' targets · no kills')")
fr('au-r1-d2','Round 1 · D2 · It lands: every target floats its own number at once (special numbers carry the gold bolt)',
   pos=DP,state="u('N-HM').sp='used'",
   draw=KEEP+"for(const [id,d,k] of window.__hits){const h=window.__hx[id];AU.burst(h,AU.GOLD);AU.float(h,'−'+d,{icon:'bolt',edge:AU.GOLD,edgeW:2.2,rise:true,dx:(h==='D11'?-16:h==='F11'?16:0),dy:(h==='E12'?36:-36)});const t=st.units.find(x=>x.uid===id);AU.setHp(id,t.hp-d)}")
# ---- Row E: Trample (braced Heavy Cavalry at F12; the Light Melee at F11 attacks it)
TS="u('S-HM2').braced=true;"
TCAV="AU.cav('S-HM2',true);AU.setHp('S-HM2',25);"
fr('au-r1-e1','Round 1 · E1 · Into a braced Heavy Cavalry: the thrust, plus where Trample will put you (dashed hex) and the swap',
   pos={'N-LM':'F11'},state=TS+"ui.sel='N-LM';ui.sheet={kind:'attack',target:'S-HM2'}",
   draw="AU.frameOn(['F10','F12']);"+TCAV+"AU.thrust('F11','F12');AU.hexDash('F12',AU.RED);const r=AU.read('N-LM','S-HM2');window.__mode=r.mode;AU.pillAboveSheet('Can’t kill · usually '+r.mode+' · Trample: you take 2.5, swap');"
   +"AU.sheetRep([['Heavy Melee 2','Heavy Cavalry'],['20/20','25/25'],['HP 20 of 20','HP 25 of 25'],['aria-label=\"Parry 2\"><span class=\"fo-num hurt\">2</span>','aria-label=\"Trample 2.5\"><span class=\"fo-num hurt\">2.5</span>']]);AU.sheetCavTok(1,true)")
fr('au-r1-e2','Round 1 · E2 · Attack tapped: the hit lands on the Heavy Cavalry',
   pos={'N-LM':'F11'},state=TS,
   draw=KEEP+TCAV+"AU.lunge('N-LM','F12',0.32);AU.burst('F12');AU.float('F12','−'+window.__mode,{rise:true});AU.setHp('S-HM2',25-window.__mode)")
fr('au-r1-e3','Round 1 · E3 · Then Trample: the two swap places along the arrows, and the attacker floats −2.5',
   pos={'N-LM':'F11'},state=TS,
   draw=KEEP+TCAV+"AU.setHp('S-HM2',25-window.__mode);AU.swap('F11','F12');AU.relocate('N-LM','F12');AU.relocate('S-HM2','F11');AU.burst('F12');AU.float('F12','−2.5',{icon:'swap',rise:true});AU.setHp('N-LM',13.5)")
# ---- Row F: Charge (Heavy Cavalry at F8 rides F9, F10, F11 and strikes F12 head-on)
CP={'N-HR':'F8','N-HM':'E7'}
CCAV="AU.noSp();AU.cav('N-HR',true);AU.setHp('N-HR',25);AU.ubName('Heavy Ranged','Heavy Cavalry');AU.ubName('14/14','25/25');AU.ubName('Bullseye','Charge');AU.tokCav('ub',true);"
fr('au-r1-f1','Round 1 · F1 · Charge charged and tapped: each straight line rings the enemy it would really hit',
   pos=CP,state="u('N-HR').sp='charged';ui.sel='N-HR'",
   draw="AU.frameOn(['F8','F12']);"+CCAV+"AU.onlyRings(['F12']);AU.pill('Tap a target · Charge rides a straight line')")
fr('au-r1-f2','Round 1 · F2 · Target tapped: the line in gold, the hexes counted 1 to 3, HEAD-ON; the gold sheet shows the multiplier',
   pos=CP,state="u('N-HR').sp='charged';ui.sel='N-HR';ui.sheet={kind:'special',target:'S-HM2'}",
   draw="AU.frameOn(['F8','F12']);"+CCAV+"AU.onlyRings(['F12']);AU.route(['F8','F9','F10','F11','F12'],{trimEnd:24,head:true});AU.count('F9',1);AU.count('F10',2);AU.count('F11',3);"
   +"const [x1,y1]=AU.C('F11'),[x2,y2]=AU.C('F12');AU.tag((x1+x2)/2+34,(y1+y2)/2,'HEAD-ON',{bg:AU.GOLD,fg:AU.INK});AU.sheetRep([['BULLSEYE','CHARGE'],['Heavy Ranged','Heavy Cavalry'],['×1.5','×2.25'],['−13.5','−16'],['>9<','>10<']]);AU.sheetCavTok(0,true);AU.pillAboveSheet('Sure hit · 3 hexes +75%, head-on +50% = ×2.25')")
fr('au-r1-f3','Round 1 · F3 · Attack tapped: the rider runs the line and strikes; the number floats with the bolt',
   pos=CP,state="u('N-HR').sp='used'",
   draw=KEEP+CCAV+"AU.route(['F8','F9','F10','F11'],{col:AU.GOLD,w:2.4});AU.relocate('N-HR','F11');AU.burst('F12',AU.GOLD);AU.float('F12','−16',{icon:'bolt',edge:AU.GOLD,edgeW:2.2,rise:true});AU.setHp('S-HM2',4)")
# ---- Row G: Breakaway (Light Cavalry at G8 rides over the Light Anti-Cavalry at G11, ends G12, hits F12)
GP={}
GCAV="AU.noSp();AU.cav('N-LA',false);AU.setHp('N-LA',18);AU.ubName('Light Anti-Cavalry','Light Cavalry');AU.ubName('15/15','18/18');AU.ubName('Javelin','Breakaway');AU.tokCav('ub',false);"
fr('au-r1-g1','Round 1 · G1 · Breakaway: tap up to two enemies to ride over (numbered), then the final target; the route in gold',
   pos=GP,state="u('N-LA').sp='charged';ui.sel='N-LA'",
   draw="AU.frameOn(['G8','G12']);"+GCAV+"AU.route(['G8','G9','G10','G11','G12'],{dash:'7 5'});AU.onlyRings(['F12']);AU.ring('G11',AU.GOLD,3);AU.count('G11','1');AU.ring('F12',AU.RED,3);AU.hexDash('G12',AU.GOLD);AU.pill('Rides over 1 · then strikes Heavy Melee 2 · then Evade')")
fr('au-r1-g2','Round 1 · G2 · Attack tapped: the rider passes over and each enemy floats as it is passed, then the final hit',
   pos=GP,state="u('N-LA').sp='used'",
   draw=KEEP+GCAV+"AU.route(['G8','G9','G10','G11','G12'],{w:2.4});AU.relocate('N-LA','G12');AU.burst('G11',AU.GOLD);AU.float('G11','−3',{icon:'bolt',edge:AU.GOLD,edgeW:2.2});AU.burst('F12',AU.GOLD);AU.float('F12','−5',{icon:'bolt',edge:AU.GOLD,edgeW:2.2,rise:true});AU.setHp('S-LA',12);AU.setHp('S-HM2',15)")
# ---- Row H: Pursuit (braced Light Cavalry at E12; your Light Melee at E11 steps back to E10)
HS="u('S-LM').braced=true;"
HCAV="AU.cav('S-LM',false);AU.setHp('S-LM',18);"
fr('au-r1-h1','Round 1 · H1 · Move preview leaving a braced Light Cavalry: a red badge where contact breaks, and the cost in the dark pill',
   pos={'N-LM':'E11'},state=HS+"ui.sel='N-LM';ui.ghost='E10'",
   draw="AU.frameOn(['E9','E12']);"+HCAV+"AU.float('E10','−1.5',{icon:'pursue',small:true,dy:-30});AU.ubChip('Pursued −1.5');AU.pill('Pursued as you leave: −1.5 now, −1 Stamina next turn',12)")
fr('au-r1-h2','Round 1 · H2 · Move tapped: as it breaks contact the Pursuit hits, and −1.5 floats with PURSUED',
   pos={'N-LM':'E11'},state=HS,
   draw=KEEP+HCAV+"AU.relocate('N-LM','E10');AU.thrust('E12','E10',{w:3,from:22,to:22});AU.burst('E10');AU.float('E10','−1.5 · PURSUED',{icon:'pursue',rise:true});AU.setHp('N-LM',14.5)")
fr('au-r1-h3','Round 1 · H3 · Afterwards: the unit bar carries a Pursued chip until its next turn starts (one Stamina square short then)',
   pos={'N-LM':'E10'},state=HS+"u('N-LM').hp=14.5;ui.sel='N-LM'",
   draw=KEEP+HCAV+"AU.ubChip('Pursued')")
json.dump(F,open('frames_r1.json','w'),indent=1)
print(len(F))

import json
from playwright.sync_api import sync_playwright
L=lambda s:[{'id':c if i==0 else c+str(i+1),'card':c} for c,n in s for i in range(n)]
SQ1={'N':L([('HM',5),('HR',4),('HA',4)]),'S':L([('HA',1),('HC',4),('LC',4)])}
# Game 35, start of South's turn 8 positions (HP approximate)
G35={'pos':{'N-HR':'G12','N-HR4':'G10','N-HR3':'F8','N-HM2':'G14','N-HM4':'F13','N-HM3':'H11','N-HA2':'F11','N-HA3':'D12','N-HA4':'G9','N-HM5':'G11','N-HA':'G8','N-HM':'G4','S-HC':'G15','S-HC3':'I13','S-HC4':'H13','S-HA':'G22'},
 'set':{'N-HR':{'attackedThis':True,'sp':'used','hp':11},'N-HR4':{'attackedThis':True},'N-HM3':{'sp':'warm'},'N-HM2':{'hp':9},'N-HM4':{'hp':12},'S-HC':{'hp':16},'S-HC3':{'sp':'charged'},'S-HC4':{'sp':'charged'}}}
SQ2={'N':L([('HC',1),('LC',1),('HM',2),('HA',2),('HR',2),('LR',1),('LA',1),('LM',2)]),'S':L([('HC',1),('HM',2),('HA',2),('HR',4),('LR',2),('LM',2)])}
OWN={'pos':{'N-HM':'F10','N-HM2':'H10','N-HA':'G10','N-HR':'G8','N-HR2':'I9','N-LR':'E9','N-LM':'D11','N-HA2':'G4','S-HM':'G13','S-HM2':'E13','S-HA':'H14','S-HR':'G15','S-HR2':'F15','S-HR3':'I15','S-HR4':'E15','S-LR':'D14','S-LM':'J13','S-HA2':'G22','S-HC':'H16'},
 'set':{'N-HR':{'attackedThis':True,'hp':10},'S-HR':{'attackedLast':True},'S-HR2':{'attackedLast':True,'braced':True},'S-HR3':{'attackedLast':True,'sp':'warm'},'S-HR4':{'attackedThis':True,'done':True},'S-HM':{'hp':13},'N-HM':{'hp':15}}}
SETUPS={'g35':(SQ1,G35),'own':(SQ2,OWN)}
JS="""([sq,P,V,zoom,sel,c,ui])=>{window.RBV=V;const G=GGShots,A=G.App,E=G.E,rs=G.D.PRESETS.find(p=>p.id==='v3.15');
 const opts={first:'N',players:{N:{type:'bot',brainId:'brain17'},S:{type:'human'}},names:{N:'North',S:'South'},lineups:sq,seed:'AAAA-BBBB-CCCC',format:'s13',size:13};
 const m={id:'mock',rs,opts,actions:[],draws:0,brains:{}};A.match=m;A.live=m;G.rebuild();const st=A.st;
 for(const t of ['N','S']){const z=E.deployZone(st,t),p={};st.units.filter(u=>u.team===t).forEach((u,i)=>p[u.uid]=z[i]);const r=E.act(st,{type:'deploy',team:t,placements:p});if(!r.ok)throw new Error(r.error);}
 if(st.toMove==='N'){const r=E.act(st,{type:'end'});if(!r.ok)throw new Error(r.error);}
 st.turn=8;st.cmd=16;for(const u of st.units){const h=P.pos[u.uid];u.hex=h||null;if(!h){u.hp=0;continue}Object.assign(u,P.set[u.uid]||{});}
 G.resetUi();G.show('play');A.ui.sel=sel;A.ui.zoom=zoom==='out'?0.0001:null;if(ui)Object.assign(A.ui,ui);G.render();return st.toMove}"""
def board(b,scale=2):
    pg=b.new_page(viewport={'width':393,'height':665},device_scale_factor=scale,has_touch=True,is_mobile=True)
    pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('http://localhost:8102/index.html?shots=1'); pg.wait_for_timeout(700); return pg
def load(pg,setup,V={},zoom='in',sel=None,c='G12',ui=None):
    sq,P=SETUPS[setup]; pg.evaluate(JS,[sq,P,V,zoom,sel,c,ui]); pg.wait_for_timeout(300)
    pg.evaluate("""([zoom,c])=>{const sc=document.querySelector('#fieldscroll');if(zoom!=='out'){const g=document.querySelector('#board .cell[data-hex="'+c+'"] polygon').getBoundingClientRect(),r=sc.getBoundingClientRect();sc.scrollTop+=g.top+g.height/2-r.top-r.height/2;sc.scrollLeft+=g.left+g.width/2-r.left-r.width/2;}GGApp.updateEdges&&GGApp.updateEdges();}""",[zoom,c]); pg.wait_for_timeout(500)
if __name__=='__main__':
    T=[('a','g35',dict(sel='N-HR')),('b','g35',dict(zoom='out')),('c','g35',dict(zoom='out',V={'farR':17,'farD':14})),('d','g35',dict(zoom='out',V={'far':'hollow'})),('e','own',dict(c='G14')),('f','own',dict(zoom='out')),('g','own',dict(c='G14',V={'dark':1},sel='N-HR')),('h','g35',dict(zoom='out',V={'dark':1,'farR':16}))]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for n,s,k in T:
            pg=board(b); load(pg,s,**k); print(n,pg.evaluate("GGApp.hexPx()")); pg.screenshot(path=f'shots/{n}.png'); pg.close()
        b.close()

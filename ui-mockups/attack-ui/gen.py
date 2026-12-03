"""Attack UI, Round 1 (UI chat FF UI v3.19.00 - Attack UI, 27 Nov 2026).
Opens the real board (main, v3.19.00, served from board/ on port 8102) at 393 x 665 through the ?shots=1 hook,
sets up 7v7 positions, opens the board's own previews, then draws the attack graphics on top of the field
(paths, flying arrow, lunge, floating damage, swap, Charge count, Breakaway route, Pursuit). Cavalry doesn't exist on
main yet: two foot tokens get Cavalry's circle glyphs (skin.js shapes) and the sheets get the brief-012 wording.
Saves static .dc.html artboards with inlined styles (serializer from phone-fit/gen.py)."""
import sys, os, re, json
sys.path.insert(0, '../phone-fit')
from base import *
SER = re.search(r'SER="""(.*?)"""', open('../phone-fit/gen.py').read(), re.S).group(1)
SER = SER.replace("'grid-column-start',", "'grid-column-start','grid-column-end','grid-row-end',")
SER = SER.replace("walk(src,dst);", "walk(src,dst);const fs=document.querySelector('#fieldscroll'),fd=dst.querySelector('#fieldscroll');if(fs&&fd&&fs.scrollTop){const sv=fd.querySelector('svg');sv.setAttribute('style',sv.getAttribute('style')+' margin-top: -'+fs.scrollTop+'px;')}")
OUT = '/home/claude/gen/au/canvas/project'
os.makedirs(OUT, exist_ok=True)

LIB = r"""()=>{
window.AU={};const NS='http://www.w3.org/2000/svg';
const G=GGShots;
AU.svg=()=>document.querySelector('#board');
AU.C=(h)=>{const g=[...AU.svg().querySelectorAll('g.cell[data-hex="'+h+'"]')].find(x=>!x.classList.contains('unit'))||AU.svg().querySelector('g.cell[data-hex="'+h+'"]');
 const p=g.querySelector('polygon');const pts=p.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
 return [pts.reduce((a,b)=>a+b[0],0)/pts.length,pts.reduce((a,b)=>a+b[1],0)/pts.length]};
AU.layer=()=>{let g=AU.svg().querySelector('#aulayer');if(!g){g=document.createElementNS(NS,'g');g.setAttribute('id','aulayer');AU.svg().appendChild(g)}return g};
AU.under=()=>{let g=AU.svg().querySelector('#auunder');if(!g){g=document.createElementNS(NS,'g');g.setAttribute('id','auunder');const first=AU.svg().querySelector('g.cell.unit');AU.svg().insertBefore(g,first)}return g};
AU.add=(html,under)=>{(under?AU.under():AU.layer()).insertAdjacentHTML('beforeend',html)};
AU.RED='#c62828';AU.GOLD='#d9a514';AU.INK='#1f2421';
AU.FONT="'IBM Plex Sans', system-ui, sans-serif";
// a shot's path: an arc over everything (shots fly over units, Game Laws 4.9 aside)
AU.arcD=(a,b,lift)=>{const [x1,y1]=AU.C(a),[x2,y2]=AU.C(b);const mx=(x1+x2)/2,my=(y1+y2)/2;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);
 const k=(lift===undefined||lift===null?0.28:lift)*L;const nx=-dy/L,ny=dx/L;const s=(nx<0?-1:1);return {d:'M'+x1+','+y1+' Q'+(mx+s*nx*k)+','+(my+s*ny*k)+' '+x2+','+y2,c:[mx+s*nx*k,my+s*ny*k],p1:[x1,y1],p2:[x2,y2]}};
AU.qpt=(P,t)=>{const [x1,y1]=P.p1,[cx,cy]=P.c,[x2,y2]=P.p2;return [(1-t)*(1-t)*x1+2*(1-t)*t*cx+t*t*x2,(1-t)*(1-t)*y1+2*(1-t)*t*cy+t*t*y2]};
AU.qtan=(P,t)=>{const [x1,y1]=P.p1,[cx,cy]=P.c,[x2,y2]=P.p2;return Math.atan2(2*(1-t)*(cy-y1)+2*t*(y2-cy),2*(1-t)*(cx-x1)+2*t*(x2-cx))*180/Math.PI};
// trimmed arc: stop short of the target token
AU.shot=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const P=AU.arcD(a,b,o.lift);const t1=o.upto||0.86,t0=0.14;
 let d='';for(let i=0;i<=24;i++){const t=t0+(t1-t0)*i/24;const [x,y]=AU.qpt(P,t);d+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
 const dash=o.dash?' stroke-dasharray="6 5"':'';const op=o.faint?' opacity="0.35"':'';
 AU.add('<path d="'+d+'" fill="none" stroke="#fff" stroke-width="'+(o.w?o.w+3:6)+'" stroke-linecap="round"'+op+'/>'+'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(o.w||3)+'" stroke-linecap="round"'+dash+op+'/>');
 if(o.head!==false&&!o.faint){const [x,y]=AU.qpt(P,t1);const ang=AU.qtan(P,t1);AU.add('<g transform="translate('+x+','+y+') rotate('+ang+')"><path d="M-9,-6 L2,0 L-9,6 Z" fill="'+col+'" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>')}
 return P};
// the arrow in flight at t along the arc, with a solid trail behind it
AU.flight=(a,b,t,o)=>{o=o||{};const col=o.col||AU.RED;const P=AU.arcD(a,b,o.lift);let d='';const t0=0.14;for(let i=0;i<=20;i++){const tt=t0+(t-t0)*i/20;const [x,y]=AU.qpt(P,tt);d+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
 AU.add('<path d="'+d+'" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.9"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>');
 const [x,y]=AU.qpt(P,t);const ang=AU.qtan(P,t);
 AU.add('<g transform="translate('+x+','+y+') rotate('+ang+')"><line x1="-16" y1="0" x2="6" y2="0" stroke="#fff" stroke-width="5" stroke-linecap="round"/><line x1="-16" y1="0" x2="5" y2="0" stroke="'+AU.INK+'" stroke-width="2.2" stroke-linecap="round"/><path d="M2,-5 L10,0 L2,5 Z" fill="'+AU.INK+'" stroke="#fff" stroke-width="1"/><path d="M-16,0 L-20,-4 M-16,0 L-20,4 M-12,0 L-16,-4 M-12,0 L-16,4" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round"/></g>')};
// melee: a short thrust from the attacker's edge into the target's edge
AU.thrust=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const [x1,y1]=AU.C(a),[x2,y2]=AU.C(b);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
 const sx=x1+ux*(o.from||21),sy=y1+uy*(o.from||21),ex=x2-ux*(o.to||22),ey=y2-uy*(o.to||22);const ang=Math.atan2(dy,dx)*180/Math.PI;
 AU.add('<line x1="'+sx+'" y1="'+sy+'" x2="'+ex+'" y2="'+ey+'" stroke="#fff" stroke-width="'+(o.w?o.w+3:7)+'" stroke-linecap="round"/><line x1="'+sx+'" y1="'+sy+'" x2="'+ex+'" y2="'+ey+'" stroke="'+col+'" stroke-width="'+(o.w||4)+'" stroke-linecap="round"/>'
 +'<g transform="translate('+ex+','+ey+') rotate('+ang+')"><path d="M-8,-7 L3,0 L-8,7 Z" fill="'+col+'" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>')};
// impact burst on a token
AU.burst=(h,col)=>{const [x,y]=AU.C(h);col=col||AU.RED;let s='';for(let i=0;i<8;i++){const a=i*Math.PI/4+0.39;s+='<line x1="'+(x+Math.cos(a)*24)+'" y1="'+(y+Math.sin(a)*24)+'" x2="'+(x+Math.cos(a)*31)+'" y2="'+(y+Math.sin(a)*31)+'" stroke="'+col+'" stroke-width="2.6" stroke-linecap="round"/>'}AU.add(s)};
// a floating number: a pill above the token. kind: hit (red), out (ink), special (red with gold edge), react (red, icon)
AU.float=(h,text,o)=>{o=o||{};let [x,y]=AU.C(h);x+=(o.dx||0);const dy=o.dy!==undefined?o.dy:-36;const fs=o.small?11:14;const pad=o.small?6:8;
 const w=Math.max(30,text.length*(o.small?6.6:8.2)+pad*2+(o.icon?16:0)),hh=o.small?17:23;const bg=o.bg||AU.RED;const edge=o.edge||'#fff';
 const op=o.faint?' opacity="'+o.faint+'"':'';
 const IC={parry:'<path d="M4 20 18 6"/><path d="M15 4h5v5"/><path d="M6 15l3 3"/><path d="M20 20 6 6"/><path d="M9 4H4v5"/><path d="M18 15l-3 3"/>',spear:'<path d="M4.5 20.5 16 9"/><path d="M14.2 6.2 19.8 4.2l-2 5.6-2.4.2-1.4-1.4z"/><path d="M3 20.5h8"/><path d="M8.5 16.5l2 2"/>',swap:'<path d="M4 8h15l-4-4"/><path d="M20 16H5l4 4"/>',bolt:'<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',pursue:'<path d="M3 12h13"/><path d="M12 7l5 5-5 5"/><path d="M20 6v12"/>'};
 let ic='';if(o.icon)ic='<g transform="translate('+(-w/2+pad+5)+',0) scale(0.55) translate(-12,-12)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+IC[o.icon]+'</g>';
 const tx=o.icon?8:0;
 const rise=(o.rise&&dy<0)?'<line x1="'+x+'" y1="'+(y+dy+hh/2+4)+'" x2="'+x+'" y2="'+(y+dy+hh/2+14)+'" stroke="'+bg+'" stroke-width="1.6" stroke-dasharray="2 3" opacity="0.6"/>':'';
 AU.add('<g'+op+'>'+rise+'<g transform="translate('+x+','+(y+dy)+')"><rect x="'+(-w/2)+'" y="'+(-hh/2)+'" width="'+w+'" height="'+hh+'" rx="'+(hh/2)+'" fill="'+bg+'" stroke="'+edge+'" stroke-width="'+(o.edgeW||1.6)+'"/>'+ic
  +'<text x="'+tx+'" y="'+(fs*0.36)+'" text-anchor="middle" font-family="'+AU.FONT+'" font-size="'+fs+'" font-weight="700" fill="'+(o.fg||'#fff')+'">'+text+'</text></g></g>')};
AU.tag=(x,y,text,o)=>{o=o||{};const fs=o.fs||10.5,w=text.length*fs*0.58+14,hh=fs+8;AU.add('<g transform="translate('+x+','+y+')"><rect x="'+(-w/2)+'" y="'+(-hh/2)+'" width="'+w+'" height="'+hh+'" rx="'+(hh/2)+'" fill="'+(o.bg||AU.INK)+'" stroke="#fff" stroke-width="1.3"/><text x="0" y="'+(fs*0.36)+'" text-anchor="middle" font-family="'+AU.FONT+'" font-size="'+fs+'" font-weight="700" fill="'+(o.fg||'#fff')+'">'+text+'</text></g>')};
AU.unitG=(uid)=>AU.svg().querySelector('g.unit[data-uid="'+uid+'"]');
AU.setHp=(uid,hp)=>{const g=AU.unitG(uid);const t=[...g.querySelectorAll('text')][0];t.textContent=hp};
// move a token a fraction of the way toward a hex (a lunge), leaving a faint ghost where it stood
AU.lunge=(uid,toHex,frac,ghost)=>{const g=AU.unitG(uid);const from=AU.C(g.getAttribute('data-hex')),to=AU.C(toHex);
 if(ghost!==false){const gh=g.cloneNode(true);gh.removeAttribute('data-uid');gh.setAttribute('opacity','0.22');g.parentNode.insertBefore(gh,g)}
 g.setAttribute('transform','translate('+((to[0]-from[0])*frac)+','+((to[1]-from[1])*frac)+')')};
AU.moveTok=(uid,toHex,ghost)=>AU.lunge(uid,toHex,1,ghost);
AU.fade=(uid,op)=>{AU.unitG(uid).setAttribute('opacity',String(op))};
// Cavalry glyphs (skin.js: heavyCav = filled circle, lightCav = hollow circle with a dot)
AU.cav=(uid,heavy)=>{const g=AU.unitG(uid);
 const c=[...g.querySelectorAll('circle')].find(x=>/north|south/.test(x.getAttribute('fill')||''));const cx=+c.getAttribute('cx'),cy=+c.getAttribute('cy');
 [...g.children].forEach((e,i)=>{if(e!==c&&e.tagName!=='text'&&!(e.tagName==='circle'&&(e.getAttribute('fill')==='none')))e.remove()});
 const ns=heavy?'<circle cx="'+cx+'" cy="'+(cy-3.5)+'" r="6.6" fill="#fff" stroke="#fff" stroke-width="1"/>':'<circle cx="'+cx+'" cy="'+(cy-3.5)+'" r="5.9" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="'+cx+'" cy="'+(cy-3.5)+'" r="1.9" fill="#fff"/>';
 c.insertAdjacentHTML('afterend',ns)};
AU.ring=(h,col,w,dash)=>{const [x,y]=AU.C(h);AU.add('<circle cx="'+x+'" cy="'+y+'" r="24" fill="none" stroke="#fff" stroke-width="'+((w||3)+2.5)+'"/><circle cx="'+x+'" cy="'+y+'" r="24" fill="none" stroke="'+col+'" stroke-width="'+(w||3)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>')};
AU.hexFill=(h,col,op)=>{const g=[...AU.svg().querySelectorAll('g.cell[data-hex="'+h+'"]')].find(x=>!x.classList.contains('unit'));const p=g.querySelector('polygon');AU.add('<polygon points="'+p.getAttribute('points')+'" fill="'+col+'" fill-opacity="'+op+'" stroke="none"/>',true)};
AU.hexDash=(h,col)=>{const g=[...AU.svg().querySelectorAll('g.cell[data-hex="'+h+'"]')].find(x=>!x.classList.contains('unit'));const p=g.querySelector('polygon');AU.add('<polygon points="'+p.getAttribute('points')+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-dasharray="5 4"/>',true)};
// a straight line through hex centres (Charge's line, Breakaway's route)
AU.route=(hexes,o)=>{o=o||{};const col=o.col||AU.GOLD;const pts=hexes.map(AU.C);let d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
 if(o.trimEnd){const a=pts[pts.length-2],b=pts[pts.length-1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const e=[b[0]-(b[0]-a[0])/L*o.trimEnd,b[1]-(b[1]-a[1])/L*o.trimEnd];d=pts.slice(0,-1).map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('')+'L'+e[0].toFixed(1)+','+e[1].toFixed(1);
  if(o.head){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;AU.add('<path d="'+d+'" fill="none" stroke="#fff" stroke-width="'+((o.w||3.4)+3)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(o.w||3.4)+'" stroke-linecap="round" stroke-linejoin="round"'+(o.dash?' stroke-dasharray="'+o.dash+'"':'')+'/>'+'<g transform="translate('+e[0]+','+e[1]+') rotate('+ang+')"><path d="M-9,-7 L3,0 L-9,7 Z" fill="'+col+'" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>');return}}
 AU.add('<path d="'+d+'" fill="none" stroke="#fff" stroke-width="'+((o.w||3.4)+3)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(o.w||3.4)+'" stroke-linecap="round" stroke-linejoin="round"'+(o.dash?' stroke-dasharray="'+o.dash+'"':'')+'/>')};
AU.count=(h,n,col)=>{const [x,y]=AU.C(h);AU.add('<circle cx="'+x+'" cy="'+y+'" r="9.5" fill="'+(col||AU.GOLD)+'" stroke="#fff" stroke-width="1.6"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-family="'+AU.FONT+'" font-size="11.5" font-weight="700" fill="'+AU.INK+'">'+n+'</text>')};
// swap: two curved arrows between two hexes
AU.swap=(a,b,col)=>{col=col||AU.RED;const [x1,y1]=AU.C(a),[x2,y2]=AU.C(b);const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L*16,ny=dx/L*16;
 const arc=(sx,sy,ex,ey,cx,cy)=>{const ang=Math.atan2(ey-cy,ex-cx)*180/Math.PI;return '<path d="M'+sx+','+sy+' Q'+cx+','+cy+' '+ex+','+ey+'" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><path d="M'+sx+','+sy+' Q'+cx+','+cy+' '+ex+','+ey+'" fill="none" stroke="'+col+'" stroke-width="2.8" stroke-linecap="round"/><g transform="translate('+ex+','+ey+') rotate('+ang+')"><path d="M-7,-5.5 L2,0 L-7,5.5 Z" fill="'+col+'" stroke="#fff" stroke-width="1"/></g>'};
 const ux=dx/L,uy=dy/L;AU.add(arc(x1+ux*14+nx*0.3,y1+uy*14+ny*0.3,x2-ux*16+nx*0.3,y2-uy*16+ny*0.3,mx+nx*1.6,my+ny*1.6)+arc(x2-ux*14-nx*0.3,y2-uy*14-ny*0.3,x1+ux*16-nx*0.3,y1+uy*16-ny*0.3,mx-nx*1.6,my-ny*1.6))};
// the dark pill above the panel or sheet, with the read line
AU.pill=(text,bottom)=>{const h=document.querySelector('#hint');h.innerHTML=text;h.hidden=false;h.style.bottom=(bottom||52)+'px';h.style.maxWidth='370px';h.style.whiteSpace='nowrap'};
AU.pillAboveSheet=(text)=>{const sh=document.querySelector('#sheet');const fw=document.querySelector('#fieldwrap').getBoundingClientRect();const r=sh.getBoundingClientRect();AU.pill(text,Math.round(fw.bottom-r.top+8))};

AU.noSp=()=>{[...AU.svg().querySelectorAll('polygon')].filter(p=>!p.closest('#aulayer')&&!p.closest('#auunder')&&p.getAttribute('fill')==='none'&&/gold|e2b53c|d9a514|specialRange/i.test(p.getAttribute("stroke")||'')).forEach(p=>p.remove())};
AU.ubName=(a,b)=>{const ub=document.querySelector('#unitbar');ub.innerHTML=ub.innerHTML.split(a).join(b);const ac=document.querySelector('#actions');ac.innerHTML=ac.innerHTML.split(a).join(b)};
AU.onlyRings=(keep)=>{const K=keep.map(AU.C);[...AU.svg().querySelectorAll('circle')].filter(c=>!c.closest('#aulayer')&&!c.closest('g.unit')&&/attack/.test(c.getAttribute('stroke')||'')).forEach(c=>{const x=+c.getAttribute('cx'),y=+c.getAttribute('cy'),r=c.getAttribute('r');if(K.some(k=>Math.abs(k[0]-x)<1.5&&Math.abs(k[1]-y)<1.5))return;[...AU.svg().querySelectorAll('circle')].filter(d=>d.getAttribute('cx')===c.getAttribute('cx')&&d.getAttribute('cy')===c.getAttribute('cy')&&d.getAttribute('stroke')==='#fff'&&!d.closest('g.unit')).forEach(d=>d.remove());c.remove()})};
AU.tokCav=(sel,heavy)=>{if(sel==='ub')sel='#unitbar svg[viewBox="0 0 20 20"]';const sv=document.querySelector(sel);if(!sv)return;[...sv.children].forEach((e,i)=>{if(i>0)e.remove()});sv.insertAdjacentHTML('beforeend',heavy?'<circle cx="10" cy="10" r="4.2" fill="#fff"/>':'<circle cx="10" cy="10" r="4" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="10" cy="10" r="1.3" fill="#fff"/>')};
AU.toast=(text)=>{const t=document.querySelector('#toast');t.textContent=text;t.hidden=false;const vp=document.querySelector('#view-play');vp.appendChild(t);t.style.position='absolute';t.style.bottom='200px'};
AU.spear=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const [x1,y1]=AU.C(a),[x2,y2]=AU.C(b);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
 const sx=x1+ux*(o.from||21),sy=y1+uy*(o.from||21),ex=x2-ux*(o.to||22),ey=y2-uy*(o.to||22);const ang=Math.atan2(dy,dx)*180/Math.PI;const dash=o.dash?' stroke-dasharray="'+o.dash+'"':'';
 AU.add('<line x1="'+sx+'" y1="'+sy+'" x2="'+(ex-ux*8)+'" y2="'+(ey-uy*8)+'" stroke="#fff" stroke-width="6" stroke-linecap="round"/><line x1="'+sx+'" y1="'+sy+'" x2="'+(ex-ux*8)+'" y2="'+(ey-uy*8)+'" stroke="'+col+'" stroke-width="3" stroke-linecap="round"'+dash+'/>'
 +'<g transform="translate('+ex+','+ey+') rotate('+ang+')"><path d="M-15,-5 L3,0 L-15,5 L-11,0 Z" fill="'+col+'" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></g>');
 if(o.mid){const [mx,my]=AU.C(o.mid);AU.add('<circle cx="'+mx+'" cy="'+my+'" r="4" fill="#fff" stroke="'+col+'" stroke-width="2"/>')}};
AU.relocate=(uid,toHex)=>{const g=AU.unitG(uid);const [fx,fy]=AU.C(g.getAttribute('data-hex')),[tx,ty]=AU.C(toHex);const T='translate('+(tx-fx)+','+(ty-fy)+')';
 g.setAttribute('transform',T);[...AU.svg().querySelectorAll('circle')].filter(c=>!g.contains(c)&&Math.abs(+c.getAttribute('cx')-fx)<1.5&&Math.abs(+c.getAttribute('cy')-fy)<1.5).forEach(c=>c.setAttribute('transform',T))};
AU.half=(x)=>Math.round(x*2)/2;
AU.f=(x)=>String(x).replace('-','−');
AU.read=(att,tgt)=>{const G=GGShots,st=G.App.st,E=G.E;const a=E.options(st,att).attacks.find(x=>x.target===tgt);let mode=a.cases[0];for(const c of a.cases)if(c[1]>mode[1])mode=c;
 const kc=a.killChance;let s=kc>0.999?'Kills':kc>0?'Kills '+Math.round(kc*100)+'%':'Can’t kill';
 if(kc<=0.999)s+=' · '+a.low+' to '+a.high+', usually '+mode[0];
 const t=st.units.find(x=>x.uid===tgt),u=st.units.find(x=>x.uid===att);
 if(t.braced&&E.fieldOf(st).dist(u.hex,t.hex)===1&&st.rs.cards[t.card||t.code]&&false){}
 return {s,a,mode:mode[0]}};
AU.sheetRep=(pairs)=>{const sh=document.querySelector('#sheet');let h=sh.innerHTML;for(const [a,b] of pairs)h=h.split(a).join(b);sh.innerHTML=h};
AU.sheetCavTok=(nameIdx,heavy)=>{const sv=[...document.querySelectorAll('#sheet .nb svg[viewBox="0 0 20 20"]')][nameIdx];if(!sv)return;[...sv.children].forEach((e,i)=>{if(i>0)e.remove()});
 sv.insertAdjacentHTML('beforeend',heavy?'<circle cx="10" cy="10" r="4.2" fill="#fff"/>':'<circle cx="10" cy="10" r="4" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="10" cy="10" r="1.3" fill="#fff"/>')};
AU.ubChip=(text)=>{const r1=document.querySelector('#unitbar .ub-r1')||document.querySelector('#unitbar');const ch=r1.querySelector('.ub-chips');const html='<span style="display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;border-radius:10px;background:#c62828;color:#fff;font:700 11px/1 IBM Plex Sans,sans-serif;white-space:nowrap">'+text+'</span>';if(ch)ch.insertAdjacentHTML('afterbegin',html);else r1.insertAdjacentHTML('beforeend',html)};

AU.frameOn=(hexes)=>{const sc=document.querySelector('#fieldscroll'),sv=AU.svg();const vb=sv.viewBox.baseVal;const k=sv.getBoundingClientRect().height/vb.height;
 const sh=document.querySelector('#sheet');const top=sc.getBoundingClientRect().top;let bot=sc.getBoundingClientRect().bottom;if(sh&&!sh.hidden&&sh.getBoundingClientRect().height>0)bot=Math.min(bot,sh.getBoundingClientRect().top);
 const ys=hexes.map(h=>AU.C(h)[1]*k);const mid=(Math.min(...ys)+Math.max(...ys))/2;const vis=bot-top;sc.scrollTop=Math.max(0,mid-vis/2+10);window.__sc=sc.scrollTop};

// ---- Round 3: one line per kind of unit; the token never moves. A = animation attribute (kept by the serializer).
AU.A=(k)=>AU.anim?' au-anim="'+k+(k==='trace0'?'':(AU.ph||''))+'"':'';
AU.ends=(a,b,r1,r2)=>{const [x1,y1]=AU.C(a),[x2,y2]=AU.C(b);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;return {sx:x1+ux*r1,sy:y1+uy*r1,ex:x2-ux*r2,ey:y2-uy*r2,ux,uy,nx:-uy,ny:ux,ang:Math.atan2(dy,dx)*180/Math.PI,L}};
AU.stroke2=(d,col,w,extra)=>'<path d="'+d+'" pathLength="1" fill="none" stroke="#fff" stroke-width="'+(w+3)+'" stroke-linecap="round" stroke-linejoin="round"'+AU.A('trace')+'/><path d="'+d+'" pathLength="1" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+AU.A('trace')+(extra||'')+'/>';
// Melee: a sword cut. A short stroke from the attacker, then a curved slash laid across the target token.
AU.cut=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const e=AU.ends(a,b,15,0);const cx=e.ex-e.ux*2,cy=e.ey-e.uy*2;
 const p1=[cx+e.nx*20-e.ux*7,cy+e.ny*20-e.uy*7],p2=[cx-e.nx*20-e.ux*7,cy-e.ny*20-e.uy*7],qo=[cx+e.ux*9,cy+e.uy*9],qi=[cx+e.ux*1,cy+e.uy*1];
 const lead='M'+e.sx+','+e.sy+' L'+(cx-e.ux*16)+','+(cy-e.uy*16);
 const slash='M'+p1[0]+','+p1[1]+' Q'+qo[0]+','+qo[1]+' '+p2[0]+','+p2[1]+' Q'+qi[0]+','+qi[1]+' '+p1[0]+','+p1[1]+' Z';
 AU.add(AU.stroke2(lead,col,3)+'<path d="'+slash+'" fill="'+col+'" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"'+AU.A('pop')+'/>')};
// Anti-Cavalry: a spear thrust. A straight shaft, a long leaf-shaped spearhead driven into the target token.
AU.thrust2=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const e=AU.ends(a,b,15,0);const tip=[e.ex-e.ux*5,e.ey-e.uy*5],base=[tip[0]-e.ux*20,tip[1]-e.uy*20];
 const shaft='M'+e.sx+','+e.sy+' L'+base[0]+','+base[1];
 const head='M'+tip[0]+','+tip[1]+' L'+(base[0]+e.ux*8+e.nx*6.5)+','+(base[1]+e.uy*8+e.ny*6.5)+' L'+base[0]+','+base[1]+' L'+(base[0]+e.ux*8-e.nx*6.5)+','+(base[1]+e.uy*8-e.ny*6.5)+' Z';
 AU.add(AU.stroke2(shaft,col,3)+'<path d="'+head+'" fill="'+col+'" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"'+AU.A('pop')+'/>')};
// Ranged: an arrow. The arc over everything, fletching at the bow end, an arrowhead at the target.
AU.arrow2=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const P=AU.arcD(a,b,o.lift);const t0=0.15,t1=0.86;let d='';for(let i=0;i<=28;i++){const t=t0+(t1-t0)*i/28;const [x,y]=AU.qpt(P,t);d+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
 const [hx,hy]=AU.qpt(P,t1),ha=AU.qtan(P,t1),[fx,fy]=AU.qpt(P,t0),fa=AU.qtan(P,t0);
 AU.add(AU.stroke2(d,col,2.4)
  +'<g transform="translate('+hx+','+hy+') rotate('+ha+')"'+AU.A('pop')+'><path d="M-10,-6 L3,0 L-10,6 L-6,0 Z" fill="'+col+'" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>'
  +'<g transform="translate('+fx+','+fy+') rotate('+fa+')"'+AU.A('trace0')+'><path d="M0,0 L-6,-5 M4,0 L-2,-5 M0,0 L-6,5 M4,0 L-2,5" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0,0 L-6,-5 M4,0 L-2,-5 M0,0 L-6,5 M4,0 L-2,5" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round"/></g>')};
// Cavalry: a lance strike. A heavy straight line, a long narrow point in the target; speed marks only when the rider really rides.
AU.lance=(a,b,o)=>{o=o||{};const col=o.col||AU.RED;const e=AU.ends(a,b,o.from!==undefined?o.from:8,0);const tip=[e.ex-e.ux*3,e.ey-e.uy*3],base=[tip[0]-e.ux*24,tip[1]-e.uy*24];
 const shaft='M'+e.sx+','+e.sy+' L'+base[0]+','+base[1];
 const head='M'+tip[0]+','+tip[1]+' L'+(base[0]+e.nx*4.5)+','+(base[1]+e.ny*4.5)+' L'+(base[0]-e.nx*4.5)+','+(base[1]-e.ny*4.5)+' Z';
 AU.add(AU.stroke2(shaft,col,4.4)+'<path d="'+head+'" fill="'+col+'" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"'+AU.A('pop')+'/>')};
// the hit: burst and float, animated when AU.anim; HP swaps old -> new at the hit
AU.hit=(h,uid,dmg,o)=>{o=o||{};const k=o.late?'2':'';const before=AU.layer().children.length;AU.burst(h,o.col);const kids=[...AU.layer().children].slice(before);if(AU.anim)kids.forEach(c=>c.setAttribute('au-anim','burst'+k));
 const b2=AU.layer().children.length;AU.float(h,o.text||('−'+dmg),Object.assign({rise:true},o.f||{}));const fk=[...AU.layer().children].slice(b2);if(AU.anim)fk.forEach(c=>c.setAttribute('au-anim','float'+k));
 if(uid){const g=AU.unitG(uid);const t=[...g.querySelectorAll('text')][0];const old=+t.textContent;const nv=Math.round((old-dmg)*2)/2;
  if(AU.anim){const c=t.cloneNode(true);c.textContent=nv;t.setAttribute('au-anim','hpold'+k);c.setAttribute('au-anim','hpnew'+k);t.after(c)}else t.textContent=nv}};
AU.coordsOff=()=>{const m=document.querySelector('#sheet .mid');if(m)[...m.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove())};

// ---- Round 4: specials in gold, as their unit's own line
AU.arrowsN=(a,b,o)=>{o=o||{};const col=o.col||AU.GOLD;
 [-0.2,0.0001,0.2].forEach((lift,i)=>{const P=AU.arcD(a,b,lift);let d='';const t0=0.13,t1=0.86;for(let k=0;k<=26;k++){const t=t0+(t1-t0)*k/26;const [x,y]=AU.qpt(P,t);d+=(k?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
  const [hx,hy]=AU.qpt(P,t1),ha=AU.qtan(P,t1);AU.add(AU.stroke2(d,col,2.1)+'<g transform="translate('+hx+','+hy+') rotate('+ha+')"'+AU.A('pop')+'><path d="M-9,-5.5 L3,0 L-9,5.5 L-5.5,0 Z" fill="'+col+'" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>')})};
// Arc Hit: one long gold blade swept round the attacker through every target, sharp at both ends like the sword cut
AU.sweep=(a,hexes,o)=>{o=o||{};const col=o.col||AU.GOLD;const [cx,cy]=AU.C(a);const pts=hexes.map(AU.C);const R=Math.hypot(pts[0][0]-cx,pts[0][1]-cy);
 const angs=pts.map(p=>Math.atan2(p[1]-cy,p[0]-cx));let a0=Math.min(...angs),a1=Math.max(...angs);if(a1-a0>Math.PI){const t=a0;a0=a1;a1=t+2*Math.PI}
 a0-=0.42;a1+=0.42;const N=40,W=o.w||13;const out=[],inn=[];
 for(let i=0;i<=N;i++){const t=i/N,an=a0+(a1-a0)*t,w=W*Math.pow(Math.sin(Math.PI*t),0.8);out.push([cx+(R+w*0.62)*Math.cos(an),cy+(R+w*0.62)*Math.sin(an)]);inn.push([cx+(R-w*0.38)*Math.cos(an),cy+(R-w*0.38)*Math.sin(an)])}
 const blade='M'+out.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L')+' L'+inn.reverse().map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L')+' Z';
 let guide='';for(let i=0;i<=N;i++){const an=a0+(a1-a0)*i/N;guide+=(i?'L':'M')+(cx+R*Math.cos(an)).toFixed(1)+','+(cy+R*Math.sin(an)).toFixed(1)}
 AU.add('<path d="'+guide+'" pathLength="1" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round"'+AU.A('trace')+'/>'
  +'<path d="'+blade+'" fill="'+col+'" stroke="#fff" stroke-width="2.4" stroke-linejoin="miter" stroke-miterlimit="10"'+AU.A('pop')+'/>')};
// a field badge, icon only (approved UI v3: top left of the hex = hurts you)
AU.badge=(h,corner,icon,col)=>{const g=[...AU.svg().querySelectorAll('g.cell[data-hex="'+h+'"]')].find(x=>!x.classList.contains('unit'));const pts=g.querySelector('polygon').getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
 const [cx,cy]=AU.C(h);const tl=pts.reduce((m,p)=>(p[0]<cx&&p[1]<cy&&(!m||p[1]<m[1]||p[0]<m[0]))?p:m,null);const tr=pts.filter(p=>p[1]<cy).sort((a,b)=>b[0]-a[0])[0];const ul=pts.filter(p=>p[1]<cy).sort((a,b)=>a[0]-b[0])[0];
 const x=(corner==='tl'?(ul[0]+cx-15)/2:(tr[0]+cx+15)/2),y=cy-17;
 const IC={pursue:'<path d="M3 12h13"/><path d="M12 7l5 5-5 5"/><path d="M20 6v12"/>',swap:'<path d="M4 8h15l-4-4"/><path d="M20 16H5l4 4"/>'};
 AU.add('<g transform="translate('+x+','+y+')"><rect x="-11" y="-8" width="22" height="16" rx="8" fill="'+(col||AU.RED)+'" stroke="#fff" stroke-width="1.6"/><g transform="scale(0.5) translate(-12,-12)" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+IC[icon]+'</g></g>')};
// Javelin, straight: the spear leaves the hand (a gap and a light trail) and flies along its spoke
AU.javelinS=(a,b,o)=>{o=o||{};const col=o.col||AU.GOLD;const e=AU.ends(a,b,24,0);const tip=[e.ex-e.ux*4,e.ey-e.uy*4],base=[tip[0]-e.ux*26,tip[1]-e.uy*26];
 const trail='M'+e.sx+','+e.sy+' L'+base[0]+','+base[1];const shaft='M'+base[0]+','+base[1]+' L'+(tip[0]-e.ux*8)+','+(tip[1]-e.uy*8);
 const head='M'+tip[0]+','+tip[1]+' L'+(tip[0]-e.ux*11+e.nx*7)+','+(tip[1]-e.uy*11+e.ny*7)+' L'+(tip[0]-e.ux*19)+','+(tip[1]-e.uy*19)+' L'+(tip[0]-e.ux*11-e.nx*7)+','+(tip[1]-e.uy*11-e.ny*7)+' Z';
 AU.add('<path d="'+trail+'" pathLength="1" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"'+AU.A('trace')+'/><path d="'+trail+'" pathLength="1" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.05 0.045"'+AU.A('trace')+'/>'
  +AU.stroke2(shaft,col,3)+'<path d="'+head+'" fill="'+col+'" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"'+AU.A('pop')+'/>')};
AU.javelin=(a,b,o)=>{o=o||{};const col=o.col||AU.GOLD;const P=AU.arcD(a,b,o.lift||0.3);const t0=0.15,t1=0.84;let d='';for(let i=0;i<=28;i++){const t=t0+(t1-t0)*i/28;const [x,y]=AU.qpt(P,t);d+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
 const [hx,hy]=AU.qpt(P,t1),ha=AU.qtan(P,t1);AU.add(AU.stroke2(d,col,2.8)+'<g transform="translate('+hx+','+hy+') rotate('+ha+')"'+AU.A('pop')+'><path d="M6,0 L-4,-6 L-12,0 L-4,6 Z" fill="'+col+'" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></g>')};
AU.skewer=(a,b1,b2,o)=>{o=o||{};const col=o.col||AU.GOLD;const e=AU.ends(a,b2,15,0);const tip=[e.ex-e.ux*5,e.ey-e.uy*5],base=[tip[0]-e.ux*20,tip[1]-e.uy*20];
 const shaft='M'+e.sx+','+e.sy+' L'+base[0]+','+base[1];
 const head='M'+tip[0]+','+tip[1]+' L'+(base[0]+e.ux*8+e.nx*6.5)+','+(base[1]+e.uy*8+e.ny*6.5)+' L'+base[0]+','+base[1]+' L'+(base[0]+e.ux*8-e.nx*6.5)+','+(base[1]+e.uy*8-e.ny*6.5)+' Z';
 AU.add(AU.stroke2(shaft,col,3)+'<path d="'+head+'" fill="'+col+'" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"'+AU.A('pop')+'/>')};
// speed marks behind a rider at the start of its ride
AU.speed=(a,b,o)=>{o=o||{};const col=o.col||AU.GOLD;const e=AU.ends(a,b,0,0);const bx=e.sx-e.ux*24,by=e.sy-e.uy*24;let t='';for(const k of [-1,0,1]){const ox=e.nx*8*k,oy=e.ny*8*k,l=k?9:13;t+='M'+(bx+ox)+','+(by+oy)+' L'+(bx+ox-e.ux*l)+','+(by+oy-e.uy*l)+' '}
 AU.add('<path d="'+t+'" stroke="#fff" stroke-width="5" stroke-linecap="round"'+AU.A('trace0')+'/><path d="'+t+'" stroke="'+col+'" stroke-width="2.4" stroke-linecap="round"'+AU.A('trace0')+'/>')};
// a unit that really moves: static = moved to the end; live = rides along the hexes during the first quarter (SMIL, loops)
AU.ride=(uid,hexes,o)=>{o=o||{};const g=AU.unitG(uid);const [fx,fy]=AU.C(hexes[0]);const pts=hexes.map(h=>{const [x,y]=AU.C(h);return (x-fx).toFixed(1)+','+(y-fy).toFixed(1)});
 if(!AU.anim){const [tx,ty]=AU.C(hexes[hexes.length-1]);g.setAttribute('transform','translate('+(tx-fx)+','+(ty-fy)+')');return}
 const t0=o.t0||0,t1=o.t1||0.25;const n=pts.length;const kt=[0];const vals=[pts[0]];if(t0>0){kt.push(t0);vals.push(pts[0])}
 for(let i=1;i<n;i++){kt.push(+(t0+(t1-t0)*i/(n-1)).toFixed(3));vals.push(pts[i])}kt.push(1);vals.push(pts[n-1]);
 g.insertAdjacentHTML('beforeend','<animateTransform attributeName="transform" type="translate" dur="2.8s" repeatCount="indefinite" calcMode="linear" keyTimes="'+kt.join(';')+'" values="'+vals.join(';')+'"/>')};
AU.fadeOut=(uid,late)=>{const g=AU.unitG(uid);if(AU.anim)g.setAttribute('au-anim','out'+(late?'2':''));else g.setAttribute('opacity','0.3')};
return true}"""

SETUP = """(pos)=>{const G=GGShots,st=G.App.st;window.__orig=window.__orig||JSON.stringify(st.units.map(u=>({uid:u.uid,hex:u.hex,hp:u.hp,stam:u.stam})));
const o=JSON.parse(window.__orig);for(const x of o){const u=st.units.find(z=>z.uid===x.uid);u.hex=x.hex;u.hp=x.hp;u.stam=x.stam;u.braced=false;u.wasBraced=false;u.sp=null;u.done=false;u.moved=0}
const u=id=>st.units.find(x=>x.uid===id);for(const k in pos)u(k).hex=pos[k];
const tt=document.querySelector('#toast');if(tt)tt.hidden=true;Object.assign(G.App.ui,{sel:null,ghost:null,armed:null,sheet:null,spRow:false,keyOpen:false});G.render();return true}"""

BASE = {'N-LR':'E9','N-HA':'C9','N-LM':'D8','N-HM':'F8','N-HM2':'B8','N-HR':'E7','N-LA':'G8',
        'S-HM':'D12','S-HM2':'F12','S-LM':'E12','S-LR':'C12','S-HA':'E13','S-LA':'G11','S-HR':'E14'}

def P(**kw):
    d = dict(BASE); d.update({k.replace('_','-'): v for k, v in kw.items()}); return d

ANIM_CSS='''[au-anim=trace]{stroke-dasharray:1;stroke-dashoffset:1;animation:au-trace 2.8s linear infinite}
[au-anim=trace0],[au-anim=pop]{opacity:0;animation:au-pop 2.8s linear infinite}
[au-anim=trace0]{animation-name:au-pop0}
[au-anim=burst]{opacity:0;animation:au-burst 2.8s linear infinite}
[au-anim=burst2]{opacity:0;animation:au-burst2 2.8s linear infinite}
[au-anim=float]{opacity:0;animation:au-float 2.8s ease-out infinite}
[au-anim=float2]{opacity:0;animation:au-float2 2.8s ease-out infinite}
[au-anim=hpold]{animation:au-hpold 2.8s steps(1) infinite}[au-anim=hpnew]{opacity:0;animation:au-hpnew 2.8s steps(1) infinite}
[au-anim=hpold2]{animation:au-hpold2 2.8s steps(1) infinite}[au-anim=hpnew2]{opacity:0;animation:au-hpnew2 2.8s steps(1) infinite}
@keyframes au-trace{0%{stroke-dashoffset:1;opacity:1}12%{stroke-dashoffset:0;opacity:1}50%{stroke-dashoffset:0;opacity:1}62%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes au-pop0{0%{opacity:1}50%{opacity:1}62%,100%{opacity:0}}
@keyframes au-pop{0%,11%{opacity:0}12%{opacity:1}50%{opacity:1}62%,100%{opacity:0}}
@keyframes au-burst{0%,11%{opacity:0}12%{opacity:1}24%,100%{opacity:0}}
@keyframes au-burst2{0%,27%{opacity:0}28%{opacity:1}40%,100%{opacity:0}}
@keyframes au-float{0%,11%{opacity:0;transform:translateY(5px)}14%{opacity:1;transform:translateY(0)}44%{opacity:1;transform:translateY(-7px)}54%,100%{opacity:0;transform:translateY(-9px)}}
@keyframes au-float2{0%,27%{opacity:0;transform:translateY(5px)}30%{opacity:1;transform:translateY(0)}60%{opacity:1;transform:translateY(-7px)}70%,100%{opacity:0;transform:translateY(-9px)}}
@keyframes au-hpold{0%{opacity:1}12%,100%{opacity:0}}@keyframes au-hpnew{0%{opacity:0}12%,100%{opacity:1}}
@keyframes au-hpold2{0%{opacity:1}28%,100%{opacity:0}}@keyframes au-hpnew2{0%{opacity:0}28%,100%{opacity:1}}
[au-anim=trace2]{stroke-dasharray:1;stroke-dashoffset:1;animation:au-trace2 2.8s linear infinite}\n[au-anim=pop2]{opacity:0;animation:au-pop2 2.8s linear infinite}\n[au-anim=out]{animation:au-out 2.8s linear infinite}[au-anim=out2]{animation:au-out2 2.8s linear infinite}\n@keyframes au-trace2{0%,26%{stroke-dashoffset:1;opacity:1}30%{stroke-dashoffset:0;opacity:1}62%{stroke-dashoffset:0;opacity:1}72%,100%{stroke-dashoffset:0;opacity:0}}\n@keyframes au-pop2{0%,29%{opacity:0}30%{opacity:1}62%{opacity:1}72%,100%{opacity:0}}\n@keyframes au-out{0%,14%{opacity:1}24%,96%{opacity:0.25}100%{opacity:1}}@keyframes au-out2{0%,30%{opacity:1}40%,96%{opacity:0.25}100%{opacity:1}}\n@media (prefers-reduced-motion: reduce){[au-anim]{animation:none!important}}'''

def html(title, body, H=665, W=393, anim=False):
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
body{{margin:0}}
{ANIM_CSS if anim else ''}
</style>
</helmet>
<div style="position: relative; width: {W}px; height: {H}px; overflow: hidden; background: #e9ece6; color: #1f2421; font: 15px/1.45 'IBM Plex Sans', system-ui, sans-serif">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview": {{"width": {W}, "height": {H}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
"""

R = sys.argv[1] if len(sys.argv)>1 else 'r1'
FRAMES = json.load(open(f'/home/claude/gen/au/frames_{R}.json'))
meta = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = start(b)
    pg.evaluate(LIB)
    for fr in FRAMES:
        pos = dict(BASE); pos.update(fr.get('pos', {}))
        pg.evaluate(SETUP, pos); pg.wait_for_timeout(150)
        if fr.get('state'): pg.evaluate("()=>{const G=GGShots,st=G.App.st,ui=G.App.ui,E=G.E;const u=id=>st.units.find(x=>x.uid===id);" + fr['state'] + ";G.render();return true}"); pg.wait_for_timeout(250)
        if fr.get('scroll') is not None: pg.evaluate("(y)=>{document.querySelector('#fieldscroll').scrollTop=y}", fr['scroll'])
        pg.wait_for_timeout(200)
        pg.evaluate('(a)=>{AU.anim=a;return 1}', bool(fr.get('anim')))
        r = pg.evaluate("()=>{const G=GGShots,st=G.App.st,ui=G.App.ui,E=G.E;const u=id=>st.units.find(x=>x.uid===id);" + fr.get('draw', '') + ";return true}")
        pg.wait_for_timeout(150)
        body = pg.evaluate(SER)
        assert '{{' not in body
        open(f"{OUT}/{fr['id']}.dc.html", 'w').write(html(fr['title'], body, anim=bool(fr.get('anim'))))
        pg.screenshot(path=f"/home/claude/gen/au/shots/{fr['id']}.png")
        meta[fr['id']] = fr['title']
        print('ok', fr['id'])
    b.close()
json.dump(meta, open(f'/home/claude/gen/au/meta_{R}.json', 'w'), indent=1)

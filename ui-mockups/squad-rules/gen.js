const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
const OUT='/home/claude/cv/project/',PRE={setup:'ng',levy:'lv',veto:'vt',swap:'sw'};
const SER=`(root)=>{const vars={};const rs0=getComputedStyle(document.documentElement);const V=(s)=>{for(let i=0;i<4&&/var\\(/.test(s);i++)s=s.replace(/var\\((--[\\w-]+)(?:,[^)]*)?\\)/g,(_,n)=>rs0.getPropertyValue(n).trim());return s};
const R=[];let n=0;const spec=(s)=>{const a=(s.match(/#[\\w-]+/g)||[]).length,b=(s.match(/\\.[\\w-]+|\\[[^\\]]+\\]|:(?!:)[\\w-]+/g)||[]).length,c=(s.replace(/[#.][\\w-]+|\\[[^\\]]+\\]|:[\\w-]+(\\([^)]*\\))?/g,' ').match(/[a-zA-Z][\\w-]*/g)||[]).length;return a*1e4+b*100+c};
const walk=(rules)=>{for(const r of rules){if(r.type===4){if(matchMedia(r.conditionText||r.media.mediaText).matches)walk(r.cssRules)}else if(r.type===1){for(const s of r.selectorText.split(/,(?![^(]*\\))/)){const t=s.trim();if(/:hover|:focus|:active|::/.test(t))continue;R.push([spec(t),n++,t,r.style.cssText])}}}};
for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}R.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
const split=(t)=>t.split(/;(?![^(]*\\))/).map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf(':');return[x.slice(0,i).trim(),x.slice(i+1).trim()]});
const ap=(m,t)=>{for(let[k,v]of split(t)){v=V(v.replace(/\\s*!important/,''));for(const o of[...m.keys()])if(o===k||(o.startsWith(k+'-')&&!/^(flex-(direction|wrap)|border-radius)\$/.test(o))||(k==='background'&&o.startsWith('background')))m.delete(o);m.set(k,v)}};
const go=(src,dst)=>{if(src.nodeType===3){dst.appendChild(document.createTextNode(src.data));return}if(src.nodeType!==1)return;const svg=src.namespaceURI.includes('svg');const e=document.createElementNS(src.namespaceURI,src.localName);const m=new Map();
for(const[,,s,t]of R){try{if(src.matches(s))ap(m,t)}catch(x){}}if(src.getAttribute('style'))ap(m,src.getAttribute('style'));
for(const a of src.attributes){if(/^(style|class|id)$/.test(a.name)||a.name.startsWith('data-'))continue;e.setAttribute(a.name,V(a.value))}
m.delete('cursor');const st=[...m].map(([k,v])=>k+': '+v).join('; ');if(st)e.setAttribute('style',st.replace(/"/g,"'"));for(const c of src.childNodes)go(c,e);dst.appendChild(e)};
const h=document.createElement('div');go(root,h);return h.innerHTML}`;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const doc=(t,b,H)=>`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(t)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div style="position: relative; width: 393px; height: ${H}px; overflow: hidden; background: #e9ece6; color: #1f2421; font: 15px/1.45 'IBM Plex Sans', system-ui, sans-serif; font-variant-numeric: tabular-nums">
${b}${H>665?`\n<div style="position: absolute; left: 0; top: 664px; width: 393px; border-top: 1px dashed #5f6762"></div>\n<div style="position: absolute; right: 4px; top: 648px; font: 600 10px/1 'IBM Plex Sans', sans-serif; color: #5f6762; background: #e9ece6; padding: 2px 4px">Fold</div>`:''}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":393,"height":${H}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:393,height:665}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///home/claude/flagfall/board/index.html?shots=1');await p.waitForTimeout(1200);
await p.evaluate(()=>{GGApp.App.setup=GGApp.App.setup||GGApp.loadSetup();GGApp.App.setup.seed='D6XR-F6LD-79CH';GGApp.show('setup');GGApp.renderSetup()});
await p.addScriptTag({path:__dirname+'/frames.js'});const n=await p.evaluate(()=>FRAMES.length);const idx=[];
for(let i=0;i<n;i++){const r=await p.evaluate(([i,S])=>{const f=FRAMES[i];let h=document.getElementById('mk');if(!h){h=document.createElement('div');h.id='mk';h.style.cssText='position:absolute;left:0;top:0;width:393px;z-index:999';document.body.appendChild(h)}
let root;if(f.live){h.innerHTML='';const c=document.querySelector('#view-setup .scroll').cloneNode(true);c.style.height='auto';c.style.overflow='visible';h.appendChild(c)}else h.innerHTML=f.html;root=h.firstElementChild;const sec=root.querySelector('section');
const H=Math.max(665,Math.ceil(root.getBoundingClientRect().height));const bad=[];for(const e of root.querySelectorAll('*'))if(!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>0&&getComputedStyle(e).display!=='inline')bad.push((e.innerText||e.className).slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth);
return{page:f.page,row:f.row,id:f.id,title:f.title,H,sheet:sec?Math.round(sec.getBoundingClientRect().height):0,bad,html:eval('('+S+')')(root)}},[i,SER]);
const file=PRE[r.page]+'-r1-'+r.id+'.dc.html';fs.writeFileSync(OUT+file,doc('Round 1 · '+r.title,r.html,r.H));idx.push({file,...r,html:undefined});console.log(file,r.H,r.sheet||'',r.bad.join(' | '),fs.statSync(OUT+file).size)}
fs.writeFileSync(__dirname+'/idx.json',JSON.stringify(idx));
// proof sheets from the written files
await p.setViewportSize({width:1700,height:900});
for(const pg of['setup','levy','veto','swap']){const L=idx.filter(x=>x.page===pg);for(const row of[...new Set(L.map(x=>x.row))]){const body=L.filter(x=>x.row===row).map(x=>{const t=fs.readFileSync(OUT+x.file,'utf8');return t.split('</helmet>')[1].split('</x-dc>')[0]}).join('');
await p.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"><body style="margin:0"><div id="z" style="display:inline-flex;gap:24px;padding:12px;background:#fff;align-items:flex-start">'+body+'</div>');await p.waitForTimeout(700);await(await p.$('#z')).screenshot({path:`/tmp/p-${pg}-${row}.png`})}}
await b.close()})()

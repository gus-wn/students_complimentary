'use strict';
const $=s=>document.querySelector(s),el=(t,a={},...k)=>{const e=document.createElement(t);for(const i in a){if(i.startsWith('on'))e.addEventListener(i.slice(2),a[i]);else if(i in e&&i!=='list')e[i]=a[i];else e.setAttribute(i,a[i])}e.append(...k);return e};
const btn=(t,f,o={})=>el('button',{className:'btn '+(o.c||''),type:'button',textContent:t,onclick:f,disabled:!!o.d});
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- 저장 (이 기기 안에만) ---------- */
let db=null;
const openDB=()=>new Promise(r=>{try{const q=indexedDB.open('visionboard2027',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(_){r(null)}});
const tx=(m,f)=>new Promise((r,j)=>{if(!db)return r(undefined);const t=db.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error)});
const get=k=>tx('readonly',s=>s.get(k)),put=(k,v)=>tx('readwrite',s=>s.put(v,k)),del=k=>tx('readwrite',s=>s.delete(k));

const uid=()=>Math.random().toString(36).slice(2,10);
const SLOTS=['되고 싶은 나','가고 싶은 곳','함께할 사람','갖고 싶은 것','해 보고 싶은 일','꿈꾸는 공간','건강한 하루','맛있는 순간','나를 웃게 하는 것'];
function fresh(){const items=SLOTS.map((l,i)=>({id:uid(),t:'photo',img:null,label:l,col:CK[i%6],shape:'rect',x:[125,397,669][i%3],y:[165,545,942][i/3|0],w:[245,289,245][i%3],h:[325,425,358][i/3|0],r:0}));
 items.push({id:uid(),t:'text',s:'2027',st:'title',col:'pink',x:W/2,y:H*.5,z:150,r:-.04},{id:uid(),t:'text',s:'나답게, 꾸준히',st:'label',col:'sky',x:W/2+20,y:H*.5+96,z:27,r:.02},{id:uid(),t:'text',s:'천천히 가도 괜찮아',st:'tape',col:'butter',x:150,y:262,z:25,r:-.06},{id:uid(),t:'text',s:'좋은 일은 이미 시작됐어',st:'tape',col:'mint',x:590,y:1040,z:25,r:.05},
 {id:uid(),t:'stk',n:'blossom',col:'pink',x:690,y:670,z:96,r:.2},{id:uid(),t:'stk',n:'star',col:'pink',x:104,y:650,z:84,r:-.2},{id:uid(),t:'stk',n:'ribbon',col:'lilac',x:690,y:250,z:96,r:.12});
 return {v:1,mode:'fill',items,data:{},off:{},stk:{},peeled:{},sheets:[]}}
let st;
const imgs=new Map();
async function loadImg(id,blob){blob=blob||await get('img:'+id).catch(()=>null);if(!blob)return;const im=new Image();const u=URL.createObjectURL(blob);im.src=u;try{await im.decode()}catch(_){try{await new Promise((r,j)=>{if(im.complete&&im.naturalWidth)r();im.onload=r;im.onerror=j})}catch(_){return}}imgs.set(id,im)}
let sv;function save(){clearTimeout(sv);sv=setTimeout(flush,350)}
async function flush(){clearTimeout(sv);try{await put('state',JSON.parse(JSON.stringify(st)))}catch(_){toast('저장 공간이 부족해요. 사진을 조금 줄여 주세요.')}}
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});

/* 사진 줄여서 보관. 배경이 투명한 사진(누끼)은 PNG로 */
async function importFile(f){const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,1300/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k));const c=el('canvas',{width:w,height:h}),x=c.getContext('2d');x.drawImage(im,0,0,w,h);
  let cut=false;if(!/jpe?g|hei[cf]/i.test(f.type)){const d=x.getImageData(0,0,w,h).data;let n=0;for(let i=3;i<d.length;i+=4*37)if(d[i]<128)n++;cut=n>d.length/(4*37)*.04}
  const b=await new Promise(r=>c.toBlob(r,cut?'image/png':'image/jpeg',.88));c.width=c.height=0;const id=uid();await put('img:'+id,b);await loadImg(id,b);return {id,cut,ar:w/h}}finally{URL.revokeObjectURL(u)}}
function pick(multi){return new Promise(r=>{const i=$(multi?'#files':'#file');i.value='';i.onchange=()=>r([...i.files]);i.oncancel=()=>r([]);i.click()})}
async function importMany(fs){const out=[];let bad=0;for(const f of fs){if(fs.length>2)toast(`사진 넣는 중 ${out.length+1}/${fs.length}`);try{out.push(await importFile(f))}catch(_){bad++}}if(bad)toast(`사진 ${bad}장은 열 수 없는 형식이라 빼고 넣었어요.`);return out}

/* ---------- 앞장 ---------- */
const photos=()=>st.items.filter(i=>i.t==='photo'&&!i.stick);
const arOf=i=>{const m=i.img&&imgs.get(i.img);return m?m.naturalWidth/m.naturalHeight:null};
function split(n,x,y,w,h,out){if(n===1){out.push([x,y,w,h]);return}const a=n===2?1:Math.max(1,Math.min(n-1,Math.round(n/2+(Math.random()-.5)*n*.35)));let r=a/n+(Math.random()-.5)*.14;r=Math.max(.2,Math.min(.8,r));if(w/h>.75+Math.random()*.5){split(a,x,y,w*r,h,out);split(n-a,x+w*r,y,w*(1-r),h,out)}else{split(a,x,y,w,h*r,out);split(n-a,x,y+h*r,w,h*(1-r),out)}}
function layout(){const all=photos(),cut=all.filter(i=>i.cut),ps=all.filter(i=>!i.cut);const n=ps.length;
 for(const i of ps)i._k=Math.random();ps.sort((a,b)=>a._k-b._k);ps.forEach(i=>delete i._k);
 if(st.mode==='fill'&&n){let best,bs=1e9;for(let t=0;t<160;t++){const o=[];split(n,0,0,W,H,o);const left=[...ps];let s=0;const as=o.map(b=>{const ba=b[2]/b[3];let bi=0,bd=1e9;left.forEach((p,i)=>{const d=Math.abs(Math.log((arOf(p)||(ba>1.2?1.2:ba<.7?.7:ba))/ba));if(d<bd){bd=d;bi=i}});s+=bd*bd;return left.splice(bi,1)[0]});if(s<bs){bs=s;best=[o,as]}}
  best[0].forEach((b,i)=>Object.assign(best[1][i],{x:b[0]+b[2]/2,y:b[1]+b[3]/2,w:b[2]-5,h:b[3]-5,r:0}))}
 if(st.mode==='scrap'&&n){const cols=Math.max(1,Math.round(Math.sqrt(n*W/H))),rw=Math.ceil(n/cols),ch=(H-70)/rw;ps.forEach((p,i)=>{const r=i/cols|0,inRow=r===rw-1?n-r*cols:cols,cw=(W-60)/inRow,a=arOf(p)||[.8,1.2,1][i%3],k=1.06;let w=cw*k,h=w/a;if(h>ch*k){h=ch*k;w=h*a}Object.assign(p,{x:30+cw*(i%cols+.5)+(Math.random()-.5)*14,y:35+ch*(r+.5)+(Math.random()-.5)*20,w,h,r:(Math.random()-.5)*.17})})}
 cut.forEach((p,i)=>{const a=arOf(p)||1,sz=Math.min(330,560/Math.sqrt(cut.length));const w=a>1?sz:sz*a,h=w/a,c=(i+.5)/cut.length;Object.assign(p,{x:90+Math.random()*40+(W-220)*((i*.618+.12)%1),y:120+(H-240)*c,w,h,r:(Math.random()-.5)*.14})});
 st.items=[...ps,...cut,...st.items.filter(i=>i.t!=='photo'||i.stick)]}
function bounds(d,i){if(i.t==='photo')return[i.w,i.h];if(i.t==='stk')return[i.z,i.z];d.font(i.z,i.st==='title'?'t':'');const L=i.s.split('\n'),w=Math.max(20,...L.map(l=>d.c.measureText(l).width)),p=i.st==='title'?.12:.62;return[w+i.z*p*2,L.length*i.z*(i.st==='title'?1.05:1.35)+i.z*(i.st==='title'?.1:.5)]}
const LS=()=>cur?(st.stk[cur.id]||(st.stk[cur.id]=[])):st.items,setLS=a=>{if(cur)st.stk[cur.id]=a;else st.items=a};
function drawFront(d){d.paper();drawItems(d,st.items)}
function drawItems(d,list){const c=d.c;
 for(const i of list){c.save();c.translate(i.x,i.y);c.rotate(i.r||0);const [w,h]=bounds(d,i);i._b=[w,h];
  if(i.t==='photo'){const im=i.img&&imgs.get(i.img),x=-w/2,y=-h/2,sh=i.shape,scrap=st.mode==='scrap'&&!i.cut;
   if(im&&i.cut)c.drawImage(im,x,y,w,h);
   else{if(sh==='pola'){c.fillStyle='#fff';c.strokeStyle=LINE;c.fillRect(x-9,y-9,w+18,h+46);c.strokeRect(x-9,y-9,w+18,h+46)}else if(scrap&&sh==='rect'){c.fillStyle='#fff';c.strokeStyle=LINE;c.fillRect(x-7,y-7,w+14,h+14);c.strokeRect(x-7,y-7,w+14,h+14)}
    c.beginPath();if(sh==='heart')heartPath(c,x,y,w,h);else if(sh==='circle')c.ellipse(0,0,w/2,h/2,0,0,7);else c.roundRect(x,y,w,h,sh==='round'?26:2);
    if(im){c.clip();d.cover(im,x,y,w,h,i.py??50)}
    else{const k=C[i.col];c.fillStyle=k[0];c.fill();if(i.label){const ly=sh==='heart'||sh==='circle'?-8:y+44;d.text(i.label,0,ly,{a:'center',bl:'middle',z:26,k:'t',c:k[1],max:w*.8});if(!d.blank)d.text('+ 사진',0,ly+30,{a:'center',bl:'middle',z:15,c:k[1]})}}}}
  else if(i.t==='stk'&&!STK[i.n]){const b=stickerBmp(i.n);if(b)c.drawImage(b,-i.z/2,-i.z/2,i.z,i.z)}
  else if(i.t==='stk'){c.scale(i.z/100,i.z/100);STK[i.n](c,i.col)}
  else{const L=i.s.split('\n'),z=i.z,T=i.st==='title',lh=z*(T?1.05:1.35);if(i.st==='label'){c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=1;c.fillRect(-w/2,-h/2,w,h);c.strokeRect(-w/2,-h/2,w,h)}
   if(i.st==='tape'){const k=C[i.col];c.fillStyle=k[0];c.globalAlpha=.94;c.beginPath();const t=z*.13;c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2);for(let j=0;j<=6;j++)c.lineTo(w/2+(j%2?-t:0),-h/2+h*j/6);c.lineTo(-w/2,h/2);for(let j=6;j>=0;j--)c.lineTo(-w/2+(j%2?t:0),-h/2+h*j/6);c.fill();c.globalAlpha=1}
   d.font(z,T?'t':'',i.st==='label');c.textAlign='center';c.textBaseline='middle';L.forEach((l,j)=>{const y=(j-(L.length-1)/2)*lh+z*.03;if(T){c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=z*.2;c.strokeText(l,0,y);c.fillStyle=C[i.col][1]}else c.fillStyle=INK;c.fillText(l,0,y)})}
  c.restore()}
}
/* ---------- 그리기 공통 ---------- */
const active=()=>PAGES.filter(p=>!st.off[p.id]);
function number(){active().forEach((p,i)=>p.no=i+2);PAGES.filter(p=>st.off[p.id]).forEach(p=>p.no='')}
function paint(cv,p,w,blank){w=Math.round(w);const h=Math.round(w*H/W);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');c.setTransform(w/W,0,0,h/H,0,0);
 const d=new Pen(c,{data:p?(st.data[p.id]||{}):{},phs:p?p.phs:{},no:p?p.no:1,blank,imgs:i=>imgs.get(i),pages:active()});if(p){d.paper();p.draw(d);drawItems(d,st.stk[p.id]||[])}else drawFront(d);return d}
const dpr=()=>Math.min(2,devicePixelRatio||1);
const drawHero=()=>paint($('#frontCv'),null,$('#frontSheet').clientWidth*dpr());
const cells={};
function filled(p){const d=st.data[p.id]||{};return p.keys.filter(k=>d[k]).length}
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
function drawCell(p){const x=cells[p.id],off=!!st.off[p.id];paint(x.cv,p,x.sh.clientWidth*dpr());x.root.classList.toggle('off',off);x.nm.textContent=p.name;const n=filled(p);x.ct.textContent=off?' 뺌':n?` ${n}/${p.keys.length}`:'';x.eye.innerHTML=EYE+(off?'<path d="M4 20L20 4"/>':'')+'</svg>';x.eye.setAttribute('aria-label',`${p.name} ${off?'다시 넣기':'빼기'}`);x.eye.setAttribute('aria-pressed',off)}
function drawAll(){number();drawHero();PAGES.forEach(drawCell);$('#backCount').textContent=`뒷장 ${active().length}장이 이어져요.`}
function buildCells(){for(const p of PAGES){const cv=el('canvas'),sh=el('button',{className:'sheet',type:'button',onclick:()=>openEd(p,'edit')},cv),nm=el('span'),ct=el('small'),eye=el('button',{className:'eye',type:'button',onclick:()=>{st.off[p.id]?delete st.off[p.id]:st.off[p.id]=1;save();drawAll()}});sh.setAttribute('aria-label',p.name+' 채우기');const lab=el('span',{},nm,ct);const root=el('div',{className:'pg'},sh,el('div',{className:'cap'},lab,eye));cells[p.id]={root,cv,sh,nm,ct,eye};$('#pages').append(root)}}

/* ---------- 편집 창 ---------- */
let cur=null,sel=null,raf=0,undo=[],tab='edit',board='spring';
const deco=()=>!cur||tab==='stk';
const norm=s=>{s.off=s.off||{};s.stk=s.stk||{};s.peeled=s.peeled||{};s.sheets=s.sheets||[];return s};
const seq=()=>[null,...active()];
function edW(){const v=$('.ed-view'),cs=getComputedStyle(v);const w=v.clientWidth-2*parseFloat(cs.paddingLeft),h=v.clientHeight-2*parseFloat(cs.paddingTop);return Math.max(200,Math.min(w,h*W/H))}
function redraw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!$('#ed').open)return;const cv=$('#edCv'),w=edW();cv.style.width=w+'px';const d=paint(cv,cur,w*Math.min(2.5,devicePixelRatio||1));if(cur){const x=$('#warn');if(x)x.textContent=d.warn}if(deco())drawSel(d,cv.width/W)})}
function openEd(p,t){cur=p;sel=null;undo=[];if(t)tab=t;const e=$('#ed');if(!e.open){e.showModal();document.body.style.overflow='hidden'}$('#edName').textContent=p?p.name:'비전보드 꾸미기';const s=seq(),i=s.indexOf(p);$('#edPrev').disabled=i<=0;$('#edNext').disabled=i<0||i>=s.length-1;panel();$('#edForm').scrollTop=0;redraw()}
function setTab(t){tab=t;sel=null;panel();$('#edForm').scrollTop=0;redraw()}
function seg(){const b=(v,l)=>{const x=el('button',{type:'button',textContent:l,onclick:()=>{if(tab!==v)setTab(v)}});x.setAttribute('aria-pressed',tab===v);return x};return el('div',{className:'seg'},b('edit',cur?'글 쓰기':'사진 · 글'),b('stk','스티커'))}
function panel(){$('#ed').classList.toggle('deco',deco());$('#ed').classList.toggle('stk',tab==='stk');redraw();if(tab==='stk')stickers();else if(cur)form(cur);else tools();$('#edForm').prepend(seg())}
function go(n){const s=seq();done(cur);openEd(s[s.indexOf(cur)+n])}
function done(p){save();if(p)drawCell(p);else drawHero()}
$('#edPrev').onclick=()=>go(-1);$('#edNext').onclick=()=>go(1);$('#edClose').onclick=()=>$('#ed').close();
$('#ed').addEventListener('close',()=>{document.body.style.overflow='';drawAll();flush()});

function form(p){const D=st.data[p.id]=st.data[p.id]||{},F=$('#edForm');F.replaceChildren();
 const inp=(k,l,o={})=>{const i=el(o.area?'textarea':'input',{value:D[k]||'',placeholder:p.phs[k]?(o.area?p.phs[k]:'예) '+p.phs[k]):'',oninput:()=>{if(i.value)D[k]=i.value;else delete D[k];save();redraw()}});if(!o.area)i.type='text';if(o.area)i.rows=o.rows||4;return el('label',{className:'f'},el('span',{textContent:l}),i)};
 const pic=(k,l)=>{const box=el('div',{className:'f'});const r=()=>{box.replaceChildren(el('span',{textContent:l}));const row=el('div',{className:'ph'},btn(D[k]?'사진 바꾸기':'사진 넣기',async()=>{const[f]=await pick();if(!f)return;const[m]=await importMany([f]);if(!m)return;const old=D[k];D[k]=m.id;delete D[k+'_y'];if(old)drop(old);save();r();redraw()}));if(D[k])row.append(btn('빼기',()=>{const o=D[k];delete D[k];delete D[k+'_y'];drop(o);save();r();redraw()}));box.append(row);if(D[k])box.append(el('label',{},el('span',{className:'hint',textContent:'사진 위치'}),el('input',{type:'range',min:0,max:100,value:D[k+'_y']??50,oninput:e=>{D[k+'_y']=+e.target.value;save();redraw()}})))};r();return box};
 F.append(el('p',{className:'hint',textContent:'흐린 글씨는 예시예요. 저장하면 빈칸으로 나와서 인쇄한 뒤 손으로 써도 돼요.'}),el('p',{className:'warn',id:'warn',role:'status'}));
 let at=el('fieldset');F.append(at);
 for(const f of p.fields){
  if(f.sec){at=el('fieldset',{},el('legend',{textContent:f.sec}));F.append(at);continue}
  if(f.rows){const fs=el('fieldset',{},el('legend',{textContent:f.title||f.cols[0][1]}));for(let i=0;i<f.n;i++){const g=el('div',{className:'cols'});g.style.setProperty('--n',f.cols.length);f.cols.forEach(c=>g.append(inp(`${f.rows}${i}_${c[0]}`,f.cols.length>1?(i?'':c[1]):`${i+1}`)));if(i&&f.cols.length>1)g.querySelectorAll('.f').forEach((x,j)=>{x.firstChild.remove();x.querySelector('input').setAttribute('aria-label',`${f.cols[j][1]} ${i+1}`)});fs.append(g)}F.append(fs);at=el('fieldset');F.append(at);continue}
  if(f.grid){const fs=el('fieldset',{},el('legend',{textContent:f.title})),g=el('div',{className:'cols'});g.style.setProperty('--n',2);let n=0;for(let i=0;i<f.n;i++)if(i!==f.skip)g.append(inp(f.grid+i,f.lab?f.lab(i):`${++n}`,{area:f.area,rows:3}));fs.append(g);F.append(fs);at=el('fieldset');F.append(at);continue}
  at.append(f.t==='photo'?pic(f.k,f.l):inp(f.k,f.l,{area:f.t==='area',rows:p.id==='letter'?10:4}))}
 F.querySelectorAll('fieldset').forEach(x=>{if(!x.children.length)x.remove()});
 const s=seq(),i=s.indexOf(p);F.append(i>=0&&i<s.length-1?btn(`다음: ${s[i+1].name}`,()=>go(1),{c:'primary'}):btn('완료',()=>$('#ed').close(),{c:'primary'}))}
/* 더 안 쓰는 사진 지우기 */
function drop(id){if(!id)return;const used=JSON.stringify([st,undo]).includes(id);if(!used){imgs.delete(id);del('img:'+id).catch(()=>{})}}

/* ---------- 앞장 꾸미기 ---------- */
const pack=()=>JSON.stringify([st.mode,LS(),st.peeled]);
const snap=()=>{undo.push(pack());if(undo.length>30)undo.shift()};
const keep=()=>{save();redraw();panel()};
function undoIt(){const u=undo.pop();if(u){const[m,l,p]=JSON.parse(u);st.mode=m;st.peeled=p;setLS(l);sel=null;keep()}}
function drawSel(d,k){const i=LS().find(x=>x.id===sel);if(!i||!i._b)return;const c=d.c,[w,h]=i._b,s=(devicePixelRatio>1?2:1)/k;c.save();c.translate(i.x,i.y);c.rotate(i.r||0);c.strokeStyle='#2f3a46';c.lineWidth=1.5*s;c.setLineDash([6*s,4*s]);c.strokeRect(-w/2,-h/2,w,h);c.setLineDash([]);c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,10*s,0,7);c.fill();c.stroke();c.restore()}
function toLocal(i,x,y){const a=-(i.r||0),dx=x-i.x,dy=y-i.y;return[dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]}
const pt=e=>{const r=$('#edCv').getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*W/r.width]};
function scaleBy(i,k){const big=i.t==='photo'?Math.max(i.w,i.h):i.z;k=Math.max((i.t==='photo'?60:14)/big,Math.min((i.t==='photo'?1600:400)/big,k));if(i.t==='photo'){i.w*=k;i.h*=k}else i.z*=k}
const ptr=new Map();let g=null;
const cv=$('#edCv');
cv.addEventListener('pointerdown',e=>{if(!deco())return;e.preventDefault();cv.setPointerCapture(e.pointerId);const[x,y]=pt(e);ptr.set(e.pointerId,[x,y]);let i=LS().find(q=>q.id===sel);const u=W/cv.getBoundingClientRect().width;
 if(ptr.size===2&&i){const[a,b]=[...ptr.values()];g={k:'pinch',i,d:Math.hypot(a[0]-b[0],a[1]-b[1]),a:Math.atan2(b[1]-a[1],b[0]-a[0]),o:{...i},pre:g&&g.pre||pack(),mv:1};return}
 const pre=pack();
 if(i){const[lx,ly]=toLocal(i,x,y);if(Math.hypot(lx-i._b[0]/2,ly-i._b[1]/2)<24*u){g={k:'scale',i,d:Math.hypot(x-i.x,y-i.y),a:Math.atan2(y-i.y,x-i.x),o:{...i},pre};return}}
 const hit=[...LS()].reverse().find(q=>{const[lx,ly]=toLocal(q,x,y),m=q.t==='photo'?0:8*u;return Math.abs(lx)<=q._b[0]/2+m&&Math.abs(ly)<=q._b[1]/2+m});
 const was=sel;sel=hit?hit.id:null;g=hit?{k:'move',i:hit,sx:x,sy:y,o:{...hit},pre,again:was===sel}:null;if(was!==sel){if(!cur&&hit&&hit.t!=='stk'&&!hit.stick)tab='edit';else if(hit)tab='stk';panel()}redraw()});
cv.addEventListener('pointermove',e=>{if(!g||!ptr.has(e.pointerId))return;const[x,y]=pt(e);ptr.set(e.pointerId,[x,y]);const i=g.i;
 if(g.k==='move'){if(!g.mv&&Math.hypot(x-g.sx,y-g.sy)<6)return;g.mv=1;i.x=Math.max(0,Math.min(W,g.o.x+x-g.sx));i.y=Math.max(0,Math.min(H,g.o.y+y-g.sy))}
 else{let D,A;if(g.k==='pinch'){if(ptr.size<2)return;const[a,b]=[...ptr.values()];D=Math.hypot(a[0]-b[0],a[1]-b[1]);A=Math.atan2(b[1]-a[1],b[0]-a[0])}else{D=Math.hypot(x-i.x,y-i.y);A=Math.atan2(y-i.y,x-i.x)}g.mv=1;Object.assign(i,{w:g.o.w,h:g.o.h,z:g.o.z});if(i.t==='photo')delete i.z;else{delete i.w;delete i.h}scaleBy(i,D/Math.max(1,g.d));let r=g.o.r+A-g.a;const q=Math.round(r/(Math.PI/2))*Math.PI/2;if(Math.abs(r-q)<.035)r=q;i.r=r}
 redraw()});
const up=e=>{ptr.delete(e.pointerId);if(!g)return;if(g.mv){if(ptr.size===0){undo.push(g.pre);save();g=null;panel()}else if(g.k==='pinch'){/* 한 손가락이 남으면 멈춤 */g={k:'rest',i:g.i,pre:g.pre,mv:1,o:g.o,d:1}}return}const i=g.i,again=g.again;g=null;if(e.type==='pointerup'&&i.t==='photo'&&!i.img)fill(i)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
document.addEventListener('keydown',e=>{if(!deco()||!$('#ed').open||/INPUT|TEXTAREA/.test(e.target.tagName))return;const i=LS().find(q=>q.id===sel);if(!i)return;const m={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(m){e.preventDefault();i.x+=m[0];i.y+=m[1];save();redraw()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();rm(i)}});
function setImg(i,m){i.img=m.id;i.cut=m.cut;i.py=50;if(m.cut){const s=Math.max(i.w,i.h);i.w=m.ar>1?s:s*m.ar;i.h=i.w/m.ar;st.items=st.items.filter(q=>q!==i).concat(i)}}
async function fill(i){const[f]=await pick();if(!f)return;const[m]=await importMany([f]);if(!m)return;snap();const old=i.img;setImg(i,m);drop(old);sel=i.id;keep()}
function rm(i){snap();setLS(LS().filter(q=>q!==i));sel=null;keep()}
async function addPhotos(){const fs=await pick(true);if(!fs.length)return;const ms=await importMany(fs);if(!ms.length)return;snap();const was=photos().filter(i=>i.img).length;
 for(const m of ms){let s=!m.cut&&photos().find(i=>!i.img);if(s)Object.assign(s,{img:m.id,cut:false,py:50});else st.items.push({id:uid(),t:'photo',img:m.id,cut:m.cut,col:CK[Math.random()*6|0],shape:'rect',x:W/2,y:H/2,w:200,h:200/m.ar,r:0})}
 if(was+ms.length>=5)st.items=st.items.filter(i=>i.t!=='photo'||i.img);layout();save();drawHero();if($('#ed').open&&!cur)keep();toast(`사진 ${ms.length}장을 넣었어요`)}
function shuffle(){snap();layout();save();drawHero();if($('#ed').open&&!cur)keep()}
function tools(){if(cur)return;const F=$('#edForm'),i=st.items.find(q=>q.id===sel);F.replaceChildren();const row=(...b)=>{const r=el('div',{className:'pal'},...b.filter(Boolean));r.style.marginBottom='14px';return r};
 const undoB=btn('되돌리기',undoIt,{d:!undo.length});
 if(i){const colors=()=>row(...CK.map(k=>{const b=btn('',()=>{snap();i.col=k;keep()});b.style.background=C[k][0];b.style.width='44px';b.setAttribute('aria-label','색 '+({pink:'분홍',sky:'하늘',mint:'민트',butter:'노랑',lilac:'보라',peach:'살구'})[k]);b.setAttribute('aria-pressed',i.col===k);if(i.col===k)b.style.borderColor=INK;return b}));
  const cyc=(k,m)=>row(...Object.entries(m).map(([v,l])=>{const b=btn(l,()=>{snap();i[k]=v;if(v==='circle'&&i.t==='photo')i.w=i.h=Math.min(i.w,i.h);keep()});b.setAttribute('aria-pressed',i[k]===v);return b}));
  if(i.t==='text'){const t=el('textarea',{value:i.s,rows:2,oninput:()=>{i.s=t.value||' ';save();redraw()},onfocus:snap});t.style.minHeight='64px';F.append(el('label',{className:'f'},el('span',{textContent:'문구'}),t),cyc('st',{label:'흰 종이',tape:'테이프',title:'큰 글씨'}));if(i.st!=='label')F.append(colors())}
  if(i.t==='photo'){F.append(row(btn(i.img?'사진 바꾸기':'사진 넣기',()=>fill(i),{c:i.img?'':'primary'})));if(!i.cut)F.append(cyc('shape',{rect:'네모',round:'둥근 네모',circle:'동그라미',heart:'하트',pola:'폴라로이드'}));if(i.img&&!i.cut)F.append(el('label',{className:'f'},el('span',{textContent:'사진 위치'}),el('input',{type:'range',min:0,max:100,value:i.py??50,oninput:e=>{i.py=+e.target.value;save();redraw()}})))}
  if(i.t==='stk')F.append(colors());
  F.append(row(btn('크게',()=>{snap();scaleBy(i,1.12);keep()}),btn('작게',()=>{snap();scaleBy(i,1/1.12);keep()}),btn('돌리기',()=>{snap();i.r=(i.r||0)+Math.PI/24;keep()}),btn('맨 앞으로',()=>{snap();setLS(LS().filter(q=>q!==i).concat(i));keep()}),btn('맨 뒤로',()=>{snap();setLS([i,...LS().filter(q=>q!==i)]);keep()}),btn('지우기',()=>rm(i))),row(btn('선택 풀기',()=>{sel=null;keep()}),undoB));return}
 F.append(row(btn('사진 여러 장 넣기',addPhotos,{c:'primary'}),btn('다시 섞기',shuffle),undoB));
 const m=(v,l)=>{const b=btn(l,()=>{snap();st.mode=v;layout();keep()});b.setAttribute('aria-pressed',st.mode===v);return b};
 F.append(row(m('fill','꽉 차게'),m('scrap','스크랩북처럼')));
 F.append(row(btn('글 붙이기',()=>{snap();const n={id:uid(),t:'text',s:'쓰고 싶은 말',st:'label',col:'pink',x:W/2,y:H*.3,z:30,r:-.03};st.items.push(n);sel=n.id;keep()})));
 F.append(el('p',{className:'hint',textContent:'끌어서 옮기고, 모서리 동그라미나 두 손가락으로 크기와 기울기를 바꿔요. 배경을 지운 사진(PNG)을 넣으면 오려 붙인 것처럼 들어가요.'}))}

/* ---------- 스티커판: 떼서 붙이기 ---------- */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const boards=()=>[...SHEETS,...st.sheets.map(s=>({...s,mine:1,bg:'#d0e4f6',in:'#eaf3fb',ink:'#3f78a8'}))];
/* 스티커 하나의 그림(캔버스/이미지)과 비율 */
function art(b,k){const i=b.list[k];if(b.mine)return imgs.get(i.img);if(i[1])return stickerBmp(b.id+':'+k);const id='~'+b.id+k;if(SBMP[id])return SBMP[id];const c=el('canvas',{width:240,height:240}),x=c.getContext('2d');x.translate(120,120);x.scale(2.2,2.2);STK[i[3]](x,i[4]);return SBMP[id]=c}
const dims=a=>[a.naturalWidth||a.width,a.naturalHeight||a.height];
function stickers(){const F=$('#edForm'),old=F.querySelector('.in'),sx=old&&old.dataset.b===board?old.scrollLeft:0,cx=F.querySelector('.chips')?.scrollLeft||0;F.replaceChildren();const i=LS().find(q=>q.id===sel);
 const row=(...b)=>{const r=el('div',{className:'pal'},...b);r.style.marginBottom='10px';return r};const B=boards(),b=B.find(x=>x.id===board)||B[0];board=b.id;
 const ch=el('div',{className:'chips'},...B.map(x=>{const t=btn(x.name,()=>{board=x.id;stickers();$('#edForm').prepend(seg())});t.setAttribute('aria-pressed',x.id===b.id);return t}));F.append(ch);ch.scrollLeft=cx;
 const inn=el('div',{className:'in'});inn.dataset.b=b.id;inn.style.background=b.in;
 b.list.forEach((it,k)=>{const a=art(b,k);if(!a)return;const key=b.id+':'+k,gone=!!st.peeled[key],[aw,ah]=dims(a),S=(b.mine?74:Math.min(88,68*it[2])),q=S/Math.max(aw,ah),dp=dpr();const c=el('canvas',{width:Math.round(aw*q*dp),height:Math.round(ah*q*dp)});c.style.width=aw*q+'px';c.style.height=ah*q+'px';c.getContext('2d').drawImage(gone?silhouette(a,'#fff'):a,0,0,c.width,c.height);
  const p=el('button',{className:'peel'+(gone?' gone':''),type:'button',disabled:gone},c);p.setAttribute('aria-label',(b.mine?`스티커 ${k+1}`:it[0])+(gone?' (뗀 자리)':' 떼어 붙이기'));if(!gone)peelable(p,c,a,b,k,key);inn.append(p)});
 const bd=el('div',{className:'board'},el('h3',{textContent:b.name}),inn);bd.style.background=b.bg;bd.style.color=b.ink;F.append(bd);inn.scrollLeft=sx;
 if(i)F.append(row(btn('크게',()=>{snap();scaleBy(i,1.15);keep()}),btn('작게',()=>{snap();scaleBy(i,1/1.15);keep()}),btn('돌리기',()=>{snap();i.r=(i.r||0)+Math.PI/12;keep()}),btn('맨 앞으로',()=>{snap();setLS(LS().filter(q=>q!==i).concat(i));keep()}),btn('지우기',()=>rm(i))));
 F.append(row(btn('되돌리기',undoIt,{d:!undo.length}),btn('새 판으로 바꾸기',()=>{snap();for(const k in st.peeled)if(k.startsWith(b.id+':'))delete st.peeled[k];keep()},{d:!Object.keys(st.peeled).some(k=>k.startsWith(b.id+':'))}),btn('내 스티커판 넣기',addSheet)));
 if(b.mine)F.append(row(btn('이 스티커판 지우기',()=>{const s=st.sheets.find(x=>x.id===b.id);st.sheets=st.sheets.filter(x=>x!==s);board='spring';undo=[];s.list.forEach(x=>drop(x.img));keep()})));
 F.append(el('p',{className:'hint',textContent:'스티커를 끌어서 떼고, 붙이고 싶은 곳에 놓으세요. 톡 누르면 가운데에 붙어요. 내 스티커판은 배경이 투명한 PNG를 넣으면 한 장씩 나눠 드리고, 이 기기에만 저장돼요.'}))}

/* 모서리부터 말려 올라가는 그림. t: 0 붙어 있음 → 1 다 떨어짐 */
function curl(c,a,back,w,h,t,dp){const pad=.35,W2=w*(1+pad*2),H2=h*(1+pad*2);if(c.width!==Math.round(W2*dp)){c.width=Math.round(W2*dp);c.height=Math.round(H2*dp);c.style.width=W2+'px';c.style.height=H2+'px'}
 const x=c.getContext('2d');x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W2,H2);x.translate(W2/2,H2/2);if(t<=0||t>=1){x.drawImage(a,-w/2,-h/2,w,h);return}
 const n=Math.hypot(w,h),nx=w/n,ny=h/n,R=(w*w+h*h)/n/2,p=R-t*R*1.5,big=n*2,ang=Math.atan2(ny,nx);
 x.save();x.rotate(ang);x.beginPath();x.rect(-big,-big,big+p,big*2);x.clip();x.rotate(-ang);x.drawImage(a,-w/2,-h/2,w,h);x.restore();
 x.save();x.rotate(ang);x.beginPath();x.rect(-big,-big,big+p,big*2);x.clip();x.translate(2*p,0);x.scale(-1,1);x.rotate(-ang);x.shadowColor='#2f3a4666';x.shadowBlur=6*dp;x.drawImage(back,-w/2,-h/2,w,h);x.restore();
 x.save();x.rotate(ang);x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(p-w*.32,0,p,0);g.addColorStop(0,'#0000');g.addColorStop(.7,'#2f3a4618');g.addColorStop(1,'#2f3a4640');x.fillStyle=g;x.fillRect(p-w*.32,-big,w*.32,big*2);x.restore()}
function anim(ms,f){return new Promise(r=>{if(calm()){f(1);return r()}const t0=performance.now();const k=t=>{const q=Math.min(1,(t-t0)/ms);f(q);q<1?requestAnimationFrame(k):r()};requestAnimationFrame(k)})}
function peelable(btnEl,cv0,a,b,k,key){let on=null,skip=false;
 const size=()=>{const z=b.mine?130:105*b.list[k][2]*(b.shape?1:1.3),[aw,ah]=dims(a),q=z/Math.max(aw,ah);return[aw*q,ah*q,z]};
 const start=(x,y)=>{const r=cv0.getBoundingClientRect(),gh=el('canvas',{className:'ghost'});$('#ed').append(gh);cv0.style.visibility='hidden';const o={gh,r,x0:x,y0:y,cx:r.left+r.width/2,cy:r.top+r.height/2,back:silhouette(a,'#f1ece4'),off:false,k:1,w:r.width,h:r.height};put(o,0);return o};
 const place=(o,x,y,s=1,rot=0)=>{const W2=o.w*1.7,H2=o.h*1.7;o.gh.style.transform=`translate(${x-W2/2}px,${y-H2/2}px) rotate(${rot}rad) scale(${s})`};
 const put=(o,t)=>{curl(o.gh,a,o.back,o.w,o.h,t,Math.min(3,devicePixelRatio||1)*(o.off?1:1.5));place(o,o.cx,o.cy)};
 const full=()=>{const s=$('#edCv').getBoundingClientRect().width/W,[w,h]=size();return[w*s,h*s]};
 const loose=o=>{o.off=true;const[w]=full();o.s=w/o.w;put(o,1)};
 const back=async o=>{const x=o.x??o.cx,y=o.y??o.cy,s=o.off?o.s:1;await anim(180,q=>{if(o.off)place(o,x+(o.cx-x)*q,y+(o.cy-y)*q,s+(1-s)*q);else put(o,(o.t||0)*(1-q))});o.gh.remove();cv0.style.visibility=''};
 const stick=async(o,x,y)=>{const R=$('#edCv').getBoundingClientRect(),q=W/R.width,[w,h,z]=size();const rot=(Math.random()-.5)*.16;await anim(130,t=>place(o,x,y,o.s*(1.14-.14*t),rot*t));snap();const it=b.mine?{id:uid(),t:'photo',img:b.list[k].img,cut:true,stick:1,shape:'rect',col:'sky',w,h}:b.shape?{id:uid(),t:'stk',n:b.list[k][3],col:b.list[k][4],z}:{id:uid(),t:'stk',n:key,z};Object.assign(it,{x:Math.max(0,Math.min(W,(x-R.left)*q)),y:Math.max(0,Math.min(H,(y-R.top)*q)),r:rot});LS().push(it);st.peeled[key]=1;sel=it.id;keep();requestAnimationFrame(()=>requestAnimationFrame(()=>o.gh.remove()))};
 btnEl.addEventListener('pointerdown',e=>{if(on||e.button)return;btnEl.setPointerCapture(e.pointerId);on=start(e.clientX,e.clientY);on.id=e.pointerId;put(on,on.t=.16)});
 btnEl.addEventListener('pointermove',e=>{const o=on;if(!o||o.id!==e.pointerId||o.end)return;const d=Math.hypot(e.clientX-o.x0,e.clientY-o.y0);if(d>6)o.mv=1;if(!o.off){if(d>58)loose(o);else return put(o,o.t=.16+d/58*.74)}o.x=e.clientX;o.y=e.clientY-(e.pointerType==='touch'?34:0);place(o,o.x,o.y,o.s*1.14,-.05)});
 btnEl.addEventListener('pointerup',async e=>{const o=on;if(!o||o.end)return;o.end=1;skip=true;setTimeout(()=>skip=false,400);if(!o.mv)return auto(o);const R=$('#edCv').getBoundingClientRect();if(o.off&&o.x>R.left&&o.x<R.right&&o.y>R.top&&o.y<R.bottom)await stick(o,o.x,o.y);else await back(o);on=null});
 btnEl.addEventListener('pointercancel',async()=>{const o=on;if(!o||o.end)return;o.end=1;await back(o);on=null});
 const auto=async o=>{const t0=o.t||0;await anim(300,q=>put(o,o.t=t0+(.92-t0)*q));loose(o);const R=$('#edCv').getBoundingClientRect(),x=R.left+R.width*(.35+Math.random()*.3),y=R.top+R.height*(.35+Math.random()*.3);await anim(320,q=>{const u=1-(1-q)**3;place(o,o.cx+(x-o.cx)*u,o.cy+(y-o.cy)*u,1+(o.s*1.14-1)*u)});await stick(o,x,y);on=null};
 btnEl.addEventListener('click',()=>{if(skip||on)return;const r=cv0.getBoundingClientRect();on=start(r.left,r.top);on.end=1;auto(on)});
 btnEl.addEventListener('contextmenu',e=>e.preventDefault())}

/* 내 스티커판: 배경(투명 또는 한 가지 색)을 빼고 덩어리마다 한 장으로 */
async function addSheet(){const i=$('#sheetFile');i.value='';const f=await new Promise(r=>{i.onchange=()=>r(i.files[0]);i.oncancel=()=>r();i.click()});if(!f)return;toast('스티커를 나누는 중이에요');await new Promise(r=>setTimeout(r,60));
 const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const parts=cutSheet(im);if(!parts.length){toast('스티커를 나누지 못했어요. 배경이 투명한 PNG로 해 보세요.');return}
  const list=[];for(const c of parts){const b=await new Promise(r=>c.toBlob(r,'image/png')),id=uid();await put('img:'+id,b);await loadImg(id,b);list.push({img:id})}
  const s={id:'my'+uid(),name:'내 스티커 '+(st.sheets.length+1),list};st.sheets.push(s);board=s.id;keep();toast(`스티커 ${list.length}장으로 나눴어요`)}catch(_){toast('이 이미지는 열 수 없어요.')}finally{URL.revokeObjectURL(u)}}
function cutSheet(im){const k=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k),c=el('canvas',{width:w,height:h}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const I=x.getImageData(0,0,w,h),d=I.data,N=w*h,on=new Uint8Array(N),qu=new Int32Array(N);let clear=0;for(let i=0;i<N;i++)if(d[i*4+3]<40)clear++;
 if(clear>N*.03){for(let i=0;i<N;i++)on[i]=d[i*4+3]>=40?1:0}
 else{on.fill(1);const b=[d[0],d[1],d[2]],near=i=>Math.abs(d[i*4]-b[0])+Math.abs(d[i*4+1]-b[1])+Math.abs(d[i*4+2]-b[2])<48;let a=0,z=0;const add=i=>{if(on[i]&&near(i)){on[i]=0;qu[z++]=i}};for(let i=0;i<w;i++){add(i);add(N-1-i)}for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}while(a<z){const i=qu[a++],q=i%w;if(q)add(i-1);if(q<w-1)add(i+1);if(i>=w)add(i-w);if(i<N-w)add(i+w)}if(z<N*.05)return[]}
 /* 가까운 조각은 한 장으로 묶기 */
 const g=Math.max(2,Math.round(Math.max(w,h)/500)),gw=Math.ceil(w/g),gh=Math.ceil(h/g),m=new Uint8Array(gw*gh),lab=new Int32Array(gw*gh);for(let i=0;i<N;i++)if(on[i])m[((i/w|0)/g|0)*gw+((i%w)/g|0)]=1;
 const out=[];let n=0;const q=[];for(let s=0;s<gw*gh;s++){if(!m[s]||lab[s])continue;n++;lab[s]=n;q.length=0;q.push(s);let x0=gw,x1=0,y0=gh,y1=0;for(let a=0;a<q.length;a++){const i=q[a],X=i%gw,Y=i/gw|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);for(let v=-1;v<=1;v++)for(let t=-1;t<=1;t++){const A=X+t,B=Y+v;if(A<0||B<0||A>=gw||B>=gh)continue;const j=B*gw+A;if(m[j]&&!lab[j]){lab[j]=n;q.push(j)}}}
  if((x1-x0+1)*g<w*.012||(y1-y0+1)*g<w*.012||q.length<12)continue;out.push({n,x0:x0*g,y0:y0*g,x1:Math.min(w,(x1+1)*g),y1:Math.min(h,(y1+1)*g),s:q.length})}
 return out.sort((a,b)=>b.s-a.s).slice(0,80).sort((a,b)=>(a.y0-b.y0)||(a.x0-b.x0)).map(o=>{const W2=o.x1-o.x0,H2=o.y1-o.y0,p=el('canvas',{width:W2,height:H2}),y=p.getContext('2d'),J=y.createImageData(W2,H2);for(let Y=0;Y<H2;Y++)for(let X=0;X<W2;X++){const i=(Y+o.y0)*w+X+o.x0;if(on[i]&&lab[((Y+o.y0)/g|0)*gw+((X+o.x0)/g|0)]===o.n)J.data.set(d.subarray(i*4,i*4+4),(Y*W2+X)*4)}y.putImageData(J,0,0);return p})}

/* ---------- 저장하기 (PDF / 이미지) ---------- */
const enc=s=>new TextEncoder().encode(s);
function makePDF(js){const parts=[],off=[];let n=0;const add=x=>{const b=typeof x==='string'?enc(x):x;parts.push(b);n+=b.length},obj=(i,...b)=>{off[i]=n;add(`${i} 0 obj\n`);b.forEach(add);add('\nendobj\n')};add('%PDF-1.4\n%\u00e2\u00e3\n');const N=js.length;obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${N}/Kids[${js.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 js.forEach((j,i)=>{const a=3+i*3,s='q 595.28 0 0 841.89 0 0 cm /I Do Q';obj(a,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Contents ${a+1} 0 R/Resources<</XObject<</I ${a+2} 0 R>>>>>>`);obj(a+1,`<</Length ${s.length}>>stream\n${s}\nendstream`);obj(a+2,`<</Type/XObject/Subtype/Image/Width ${j.w}/Height ${j.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.b.length}>>stream\n`,j.b,'\nendstream')});
 const x=n,T=3+N*3;add(`xref\n0 ${T}\n0000000000 65535 f \n`+Array.from({length:T-1},(_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${T}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^c>>>1:c>>>1;t[i]=c}return b=>{let c=-1;for(const x of b)c=t[(c^x)&255]^c>>>8;return(c^-1)>>>0}})();
function makeZip(fs){const out=[],cd=[];let o=0;for(const f of fs){const nm=enc(f.name),h=new DataView(new ArrayBuffer(30)),c=CRC(f.b),L=f.b.length;const put=(v,p)=>{v.setUint16(p,20,1);v.setUint16(p+2,0x800,1);v.setUint16(p+8,0x5c21,1);v.setUint32(p+10,c,1);v.setUint32(p+14,L,1);v.setUint32(p+18,L,1);v.setUint16(p+22,nm.length,1)};h.setUint32(0,0x04034b50,1);put(h,4);const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,1);e.setUint16(4,20,1);put(e,6);e.setUint32(42,o,1);out.push(h.buffer,nm,f.b);cd.push(e.buffer,nm);o+=30+nm.length+L}const cs=cd.reduce((a,b)=>a+(b.byteLength??b.length),0),z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,1);z.setUint16(8,fs.length,1);z.setUint16(10,fs.length,1);z.setUint32(12,cs,1);z.setUint32(16,o,1);return new Blob([...out,...cd,z.buffer],{type:'application/zip'})}
function dl(b,name){const u=URL.createObjectURL(b),a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
let busy=false;
async function exportAll(kind){if(busy)return;busy=true;const L=[null,...active()],D=$('#dlg'),B=$('#dlgBody');const pr=el('progress',{max:L.length,value:0}),h=el('h2',{textContent:'만드는 중이에요'});B.replaceChildren(h,pr);D.showModal();let stop=false;D.onclose=()=>stop=true;
 try{number();const js=[],c=el('canvas');for(const[i,p]of L.entries()){paint(c,p,1654,true);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));js.push({b:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height,name:`${String(i+1).padStart(2,'0')}_${p?p.name:'비전보드'}.jpg`});pr.value=i+1;await new Promise(r=>setTimeout(r));if(stop)return}
  c.width=c.height=0;const touch=matchMedia('(pointer:coarse)').matches;const files=kind==='pdf'?[new File([makePDF(js)],'2027_비전보드.pdf',{type:'application/pdf'})]:js.map(j=>new File([j.b],j.name,{type:'image/jpeg'}));
  const can=touch&&navigator.canShare&&navigator.canShare({files});h.textContent='다 됐어요';pr.remove();
  const down=()=>kind==='pdf'?dl(files[0],files[0].name):dl(makeZip(js),'2027_비전보드_이미지.zip');
  B.append(el('p',{className:'hint',textContent:kind==='pdf'?`A4 ${L.length}장이에요.`:`이미지 ${L.length}장이에요.${can?' 공유 창에서 이미지 저장을 고르면 사진 앱에 들어가요.':' 한 파일(ZIP)로 묶어 드려요.'}`}));
  if(can)B.append(btn('저장 · 공유',()=>navigator.share({files}).catch(e=>{if(e.name!=='AbortError'){down()}}),{c:'primary'}),btn('파일로 내려받기',down));else B.append(btn('내려받기',down,{c:'primary'}));B.append(btn('닫기',()=>D.close()))
 }catch(e){h.textContent='만들지 못했어요';pr.remove();B.append(el('p',{textContent:'다른 앱을 닫고 다시 해 보세요. 몇 장을 빼면 더 가벼워져요.'}),btn('닫기',()=>D.close()))}finally{busy=false}}
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>exportAll(b.dataset.x));

/* ---------- 백업 ---------- */
const b64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
const usedIds=s=>{const o=new Set();[...s.items,...Object.values(s.stk||{}).flat(),...(s.sheets||[]).flatMap(x=>x.list)].forEach(i=>i.img&&o.add(i.img));for(const p of PAGES)for(const f of p.fields)if(f.t==='photo'&&s.data[p.id]?.[f.k])o.add(s.data[p.id][f.k]);return[...o]};
$('#menuBtn').onclick=()=>{const D=$('#dlg'),B=$('#dlgBody');D.onclose=null;B.replaceChildren(el('h2',{textContent:'백업 · 초기화'}),el('p',{className:'hint',textContent:'휴대폰에서 만든 걸 컴퓨터로 옮기거나, 브라우저 기록이 지워질 때를 대비해 백업해 두세요.'}),
 btn('백업 파일 저장',async()=>{const im={};for(const i of usedIds(st)){const b=await get('img:'+i);if(b)im[i]=await b64(b)}dl(new Blob([JSON.stringify({app:'visionboard2027',state:st,imgs:im})],{type:'application/json'}),'2027_비전보드_백업.json')}),
 btn('백업 파일 불러오기',()=>{const r=$('#restore');r.value='';r.onchange=async()=>{try{const j=JSON.parse(await r.files[0].text());if(j.app!=='visionboard2027'||!Array.isArray(j.state.items)||typeof j.state.data!=='object')throw 0;for(const[i,u]of Object.entries(j.imgs)){if(!/^data:image\//.test(u))continue;const b=await(await fetch(u)).blob();await put('img:'+i,b);await loadImg(i,b)}st=norm(j.state);await flush();drawAll();D.close();toast('불러왔어요')}catch(_){toast('이 비전보드의 백업 파일이 아니에요.')}};r.click()}),
 btn('처음부터 다시 만들기',e=>{const b=e.target;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='정말 다 지울까요? 한 번 더 누르면 지워져요';return}usedIds(st).forEach(i=>del('img:'+i));imgs.clear();st=fresh();flush();drawAll();D.close();toast('새로 시작해요')}),btn('닫기',()=>D.close()));D.showModal()};
$('#frontSheet').onclick=$('#decorate').onclick=()=>openEd(null,'edit');$('#stick1').onclick=()=>openEd(null,'stk');$('#addPhotos').onclick=addPhotos;$('#shuffle1').onclick=shuffle;
$('#startFill').onclick=()=>{const a=active();if(a.length)openEd(a[0],'edit');else toast('눈 모양을 눌러 넣을 장을 골라 주세요.')};
let rz,lw=innerWidth;addEventListener('resize',()=>{redraw();clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!==lw){lw=innerWidth;drawAll()}},200)});

(async()=>{db=await openDB();const s=await get('state').catch(()=>null);st=norm(s&&s.items?s:fresh());buildCells();
 const font=document.fonts.load('40px "BM Kkubulim"','비전보드').catch(()=>{});await Promise.race([font,new Promise(r=>setTimeout(r,2500))]);drawAll();
 await Promise.all(usedIds(st).map(i=>loadImg(i)));drawAll();await font;drawAll();if(!db)toast('이 창에서는 저장이 안 돼요. 끝나면 PDF로 저장하세요.');else navigator.storage?.persist?.().catch(()=>{})})();

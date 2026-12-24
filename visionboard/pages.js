/* 종이 한 장 = 794 x 1123 (A4). 화면 미리보기와 저장본을 같은 코드로 그린다. */
const W=794,H=1123,M=58,CW=W-M*2;
const INK='#2f3a46',MUTE='#6f7c87',LINE='#cfd8de',GRID='#edf2f4',EX='#8f9ca7';
const C={pink:['#f7d3dc','#b8516d'],sky:['#d0e4f6','#3f78a8'],mint:['#cdeadb','#3f8566'],butter:['#fae8b4','#94700f'],lilac:['#e0d8f4','#7460a8'],peach:['#fad8c2','#b0602c']};
const CK=Object.keys(C);
const FT='"BM Kkubulim","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const FB='"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';

/* 스티커 (크기 100 기준, 중심 0,0) */
const STK={
 heart(c,k){c.beginPath();c.moveTo(0,40);c.bezierCurveTo(-70,-8,-40,-52,0,-20);c.bezierCurveTo(40,-52,70,-8,0,40);c.closePath();fs(c,C[k])},
 star(c,k){c.beginPath();for(let i=0;i<10;i++){const r=i%2?20:46,a=-Math.PI/2+i*Math.PI/5;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.lineJoin='round';fs(c,C[k])},
 blossom(c,k){for(let i=0;i<5;i++){c.save();c.rotate(i*Math.PI*2/5);c.beginPath();c.moveTo(0,-6);c.bezierCurveTo(-30,-22,-17,-48,-5,-46);c.lineTo(0,-39);c.lineTo(5,-46);c.bezierCurveTo(17,-48,30,-22,0,-6);fs(c,C[k]);c.restore()}c.beginPath();c.arc(0,0,7,0,7);c.fillStyle=C.butter[0];c.fill();c.stroke()},
 clover(c,k){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,30,18,46);c.lineWidth=3;c.strokeStyle=C[k][1];c.stroke();for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+.1);c.beginPath();c.moveTo(0,-2);c.bezierCurveTo(-36,-20,-20,-46,0,-32);c.bezierCurveTo(20,-46,36,-20,0,-2);fs(c,C[k]);c.restore()}},
 sparkle(c,k){for(const [x,y,s] of [[-8,4,1],[28,-28,.42],[24,30,.3]]){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,-42);c.quadraticCurveTo(5,-5,34,0);c.quadraticCurveTo(5,5,0,42);c.quadraticCurveTo(-5,5,-34,0);c.quadraticCurveTo(-5,-5,0,-42);fs(c,C[k]);c.restore()}},
 ribbon(c,k){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-14,-34,-52,-32,-46,-6);c.bezierCurveTo(-44,20,-14,14,0,0);c.bezierCurveTo(14,-34,52,-32,46,-6);c.bezierCurveTo(44,20,14,14,0,0);fs(c,C[k]);c.beginPath();c.moveTo(-3,5);c.lineTo(-24,42);c.lineTo(-13,38);c.lineTo(0,10);c.lineTo(13,38);c.lineTo(24,42);c.lineTo(3,5);c.closePath();fs(c,C[k]);c.beginPath();c.ellipse(0,0,8,9,0,0,7);fs(c,C[k])},
 cloud(c,k){c.beginPath();c.arc(-22,8,19,Math.PI*.5,Math.PI*1.4);c.arc(-4,-10,22,Math.PI*1.1,Math.PI*1.8);c.arc(24,6,20,Math.PI*1.4,Math.PI*.5);c.closePath();fs(c,C[k])},
 smile(c,k){c.beginPath();c.arc(0,0,40,0,7);fs(c,C[k]);c.fillStyle=C[k][1];for(const x of [-14,14]){c.beginPath();c.ellipse(x,-9,4,6,0,0,7);c.fill()}c.beginPath();c.arc(0,4,18,.25,Math.PI-.25);c.lineCap='round';c.lineWidth=3;c.stroke()}
};
const STKN={heart:'하트',star:'별',blossom:'벚꽃',clover:'클로버',sparkle:'반짝',ribbon:'리본',cloud:'구름',smile:'스마일'};
function fs(c,p){c.fillStyle=p[0];c.fill();c.strokeStyle=p[1];c.lineWidth=1.6;c.stroke()}
function heartPath(c,x,y,w,h){c.beginPath();c.moveTo(x+w/2,y+h*.97);c.bezierCurveTo(x-w*.32,y+h*.42,x+w*.12,y-h*.2,x+w/2,y+h*.2);c.bezierCurveTo(x+w*.88,y-h*.2,x+w*1.32,y+h*.42,x+w/2,y+h*.97);c.closePath()}

class Pen{
 /* o: {data, imgs(id), blank(저장본이면 true), phs(예시), pages, no} */
 constructor(c,o){this.c=c;Object.assign(this,o);this.warn=''}
 font(z,k,b){const c=this.c;c.font=`${b?'bold ':''}${z}px ${k==='t'?FT:FB}`;if('letterSpacing' in c)c.letterSpacing=k==='t'?'0px':(-z*.045).toFixed(2)+'px'}
 text(s,x,y,o={}){ if(!s)return 0;const c=this.c;let z=o.z||17;const mx=o.max||9999,mn=Math.min(z,o.min||11);
  this.font(z,o.k,o.b);while(z>mn&&c.measureText(s).width>mx){z-=.5;this.font(z,o.k,o.b)}
  if(c.measureText(s).width>mx){while(s.length>1&&c.measureText(s+'…').width>mx)s=s.slice(0,-1);s+='…'}
  c.textAlign=o.a||'left';c.textBaseline=o.bl||'alphabetic';c.fillStyle=o.c||INK;c.fillText(s,x,y);return c.measureText(s).width}
 wrapLines(s,w){const c=this.c,out=[];for(const para of s.split('\n')){let l='';for(const word of (para.match(/\S+ *| +/g)||[])){if(c.measureText((l+word).trimEnd()).width<=w){l+=word;continue}
   if(l){out.push(l);l=''} if(c.measureText(word).width<=w){l=word;continue}
   for(const ch of word){if(l&&c.measureText(l+ch).width>w){out.push(l);l=''}l+=ch}}out.push(l)}return out}
 para(s,x,y,w,h,o={}){ if(!s)return;let z=o.z||17,L;const mn=Math.min(z,11);for(;;z-=.5){this.font(z,o.k,o.b);L=this.wrapLines(s,w);if(L.length*z*1.5<=h||z<=mn)break}
  const lh=o.lh||z*1.5,n=Math.max(1,Math.floor((h+2)/lh));if(L.length>n){L=L.slice(0,n);L[n-1]=L[n-1].slice(0,-1)+'…';this.warn='글이 길어서 끝부분이 잘렸어요. 조금 줄여 주세요.'}
  const top=o.mid?y+(h-L.length*lh)/2:y;L.forEach((l,i)=>this.text(l.trimEnd(),x,top+lh*i+lh*.72,{...o,z,min:z,max:0}))}
 val(k){const v=(this.data[k]||'').trim();return v?[v,0]:this.blank?['',0]:[this.phs[k]||'',1]}
 f(k,x,y,o={}){const [s,e]=this.val(k);return this.text(s,x,y,e?{...o,c:EX}:o)}
 fp(k,x,y,w,h,o={}){const [s,e]=this.val(k);this.para(s,x,y,w,h,e?{...o,c:EX}:o)}
 ln(x1,y1,x2,y2,col=LINE,w=1,dash){const c=this.c;c.save();c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;if(dash)c.setLineDash(dash);c.stroke();c.restore()}
 box(x,y,w,h,o={}){const c=this.c;c.save();c.beginPath();c.roundRect(x,y,w,h,o.r??6);if(o.f){c.fillStyle=o.f;c.fill()}if(o.s!==0){c.strokeStyle=o.s||LINE;c.lineWidth=o.w||1;if(o.dash)c.setLineDash(o.dash);c.stroke()}c.restore()}
 circ(x,y,r,f,s){const c=this.c;c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=1.2;c.stroke()}}
 stk(n,x,y,z,col,rot=0){const c=this.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(z/100,z/100);STK[n](c,col);c.restore()}
 cover(im,x,y,w,h,py=50){const iw=im.naturalWidth,ih=im.naturalHeight,r=Math.max(w/iw,h/ih),sw=w/r,sh=h/r,q=py/100;this.c.drawImage(im,(iw-sw)*(iw/ih>w/h?q:.5),(ih-sh)*(iw/ih>w/h?.5:q),sw,sh,x,y,w,h)}
 photo(k,x,y,w,h,o={}){const c=this.c,col=C[o.col||'sky'];c.save();
  if(o.rot){c.translate(x+w/2,y+h/2);c.rotate(o.rot);x=-w/2;y=-h/2}
  if(o.pola){this.box(x-10,y-10,w+20,h+44,{f:'#fff',r:2,s:LINE})}
  const path=()=>{if(o.shape==='heart')heartPath(c,x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,o.r??4)}};
  const im=this.data[k]&&this.imgs(this.data[k]);c.save();path();
  if(im){c.clip();this.cover(im,x,y,w,h,this.data[k+'_y']??50)}
  else{c.fillStyle=col[0];c.globalAlpha=.45;c.fill();c.globalAlpha=1;c.setLineDash([5,5]);c.strokeStyle=col[1];c.lineWidth=1;c.stroke();if(!this.blank)this.text('+ 사진',x+w/2,y+h/2,{a:'center',bl:'middle',z:15,c:col[1]})}
  c.restore();c.restore()}
 paper(){const c=this.c;c.fillStyle='#fff';c.fillRect(0,0,W,H);c.beginPath();for(let x=W/2%22;x<W;x+=22){c.moveTo(x,0);c.lineTo(x,H)}for(let y=11;y<H;y+=22){c.moveTo(0,y);c.lineTo(W,y)}c.strokeStyle=GRID;c.lineWidth=1;c.stroke()}
 head(t,sub,col,st){const c=this.c;this.font(50,'t');const w=c.measureText(t).width;c.fillStyle=C[col][0];c.fillRect(M-6,92,w+12,18);this.text(t,M,106,{z:50,k:'t'});this.text(sub,M,142,{z:16,c:MUTE});
  if(st)this.stk(st,W-M-28,92,62,col,.12);this.ln(M,160,W-M,160,INK);
  this.text(String(this.no),W/2,H-28,{a:'center',z:13,c:MUTE})}
 sub(t,x,y,col){this.circ(x+5,y-7,5,C[col][0],C[col][1]);this.text(t,x+18,y,{z:23,k:'t'})}
 table(x,y,w,rh,n,cols,pre,col){ /* cols:[[key,label,비율,align]] */
  this.box(x,y,w,rh*(n+1),{f:'#fff',r:4});const c=this.c;c.save();c.beginPath();c.roundRect(x,y,w,34<rh?34:rh,[4,4,0,0]);c.fillStyle=C[col][0];c.fill();c.restore();
  const hh=Math.min(34,rh),r2=(rh*(n+1)-hh)/n;let cx=x;cols.forEach(([k,l,r],i)=>{const cw=w*r;this.text(l,cx+12,y+hh/2,{z:14,bl:'middle',b:1,c:C[col][1]});if(i)this.ln(cx,y,cx,y+rh*(n+1));
   for(let j=0;j<n;j++)this.f(`${pre}${j}_${k}`,cx+12,y+hh+r2*(j+.5),{bl:'middle',max:cw-22,b:i===0});cx+=cw});
  for(let j=1;j<n;j++)this.ln(x,y+hh+r2*j,x+w,y+hh+r2*j)}
}
const rows=(pre,n,cols,title)=>({rows:pre,n,cols,title});
const T=(k,l,ph='')=>({k,l,ph}),A=(k,l,ph='')=>({k,l,ph,t:'area'}),P=(k,l)=>({k,l,t:'photo'}),S=s=>({sec:s});

/* 2027년 관공서 공휴일 (우주항공청 2027년 월력요항) */
const HOL={'1/1':1,'2/6':1,'2/7':1,'2/8':1,'2/9':1,'3/1':1,'5/1':1,'5/3':1,'5/5':1,'5/13':1,'6/6':1,'7/17':1,'7/19':1,'8/15':1,'8/16':1,'9/14':1,'9/15':1,'9/16':1,'10/3':1,'10/4':1,'10/9':1,'10/11':1,'12/25':1,'12/27':1};

const PAGES=[
{id:'toc',name:'차례',fields:[A('one','올해를 한 문장으로','좋아하는 일을 좋아하는 사람들과 오래 하기'),P('p','사진')],
 draw(d){d.head('차례','2027년에 하고 싶은 것들을 한 장씩','sky','cloud');const L=d.pages.filter(p=>p.id!=='toc'),g=Math.min(35,640/L.length);
  d.text('비전보드',M+4,200,{z:19});d.text('1',W-M-4,200,{a:'right',z:17,c:MUTE});d.ln(M+90,196,W-M-26,196,LINE,1,[2,5]);
  L.forEach((p,i)=>{const y=200+g*(i+1);const w=d.text(p.name,M+4,y,{z:19});d.ln(M+14+w,y-4,W-M-34,y-4,LINE,1,[2,5]);d.text(String(p.no),W-M-4,y,{a:'right',z:17,c:MUTE})});
  d.photo('p',M+10,870,190,150,{pola:1,rot:-.035,col:'sky'});
  d.box(M+250,866,CW-250,170,{f:C.butter[0],s:C.butter[1],r:3});d.text('올해를 한 문장으로',M+272,900,{z:21,k:'t',c:C.butter[1]});d.fp('one',M+272,914,CW-294,108,{z:21,mid:1})}},

{id:'promise',name:'나와의 약속',fields:[rows('a',5,[['t','실망한 행동',['할 일을 알면서 미룬 것','피곤하다고 말투가 날카로웠던 것','힘든데 괜찮다고 한 것','사 놓고 안 쓴 것들','자기 전까지 휴대폰 본 것']]],'2026년 나에게 실망한 행동'),rows('b',5,[['t','고쳐야 할 모습',['생각나면 5분 안에 시작하기','대답하기 전에 한 번 숨 쉬기','어려운 부탁은 거절하기','사기 전에 하루 기다리기','휴대폰은 거실에 두고 자기']]],'2027년 내가 고쳐야 할 모습'),T('name','약속하는 사람','이름')],
 draw(d){d.head('나와의 약속','아쉬웠던 나를 돌아보고, 달라질 나와 약속하기','pink','ribbon');const c=d.c;
  [['a','2026년 나에게 실망한 행동',204,'lilac'],['b','2027년 내가 고쳐야 할 모습',610,'pink']].forEach(([k,l,y0,hc],q)=>{d.sub(l,M,y0,hc);
   for(let i=0;i<5;i++){const y=y0+20+i*68,p=q?C[CK[i]]:['#eceff2','#7d8994'];d.box(M,y,CW,56,{f:'#fff',r:8,s:p[1]});c.save();c.beginPath();c.roundRect(M,y,70,56,[8,0,0,8]);c.fillStyle=p[0];c.fill();c.restore();
    d.ln(M+70,y+6,M+70,y+50,p[1],1.3,[2,6]);d.text(String(i+1),M+35,y+30,{a:'center',bl:'middle',z:32,k:'t',c:p[1]});d.fp(`${k}${i}_t`,M+90,y+3,CW-110,50,{z:20,mid:1})}});
  d.text('2027년의 내가 지키겠습니다.',M,1024,{z:19});d.ln(W-M-250,1034,W-M,1034,INK);d.f('name',W-M-160,1024,{a:'center',z:24,k:'t',max:150});d.text('(서명)',W-M-4,1024,{a:'right',z:15,c:MUTE})}},

{id:'word',name:'올해의 단어',fields:[T('w','단어 (1~4글자)','꾸준'),A('q1','이 단어를 고른 이유','시작은 늘 잘하는데 끝까지 가 본 적이 드물어서'),A('q2','이 단어가 필요한 순간','하루 빼먹고 그냥 그만두고 싶어질 때'),A('q3','이 단어대로 산다면','작아도 매일 하는 게 하나 생긴다')],
 draw(d){d.head('올해의 단어','흔들릴 때 돌아올 한 단어','butter','star');const c=d.c;d.circ(W/2,392,196,C.butter[0]);c.save();c.setLineDash([3,7]);d.circ(W/2,392,208,null,C.butter[1]);c.restore();
  const [s,e]=d.val('w');d.text(s,W/2,400,{a:'center',bl:'middle',z:150,min:40,k:'t',max:350,c:e?'#c3b178':INK});
  d.stk('sparkle',M+70,250,60,'pink');d.stk('sparkle',W-M-60,540,54,'sky');
  [['q1','이 단어를 고른 이유'],['q2','이 단어가 필요한 순간'],['q3','이 단어대로 산다면']].forEach(([k,l],i)=>{const y=664+i*126;d.sub(l,M,y,['pink','sky','mint'][i]);d.fp(k,M+18,y+14,CW-18,56,{z:19,lh:29});d.ln(M+18,y+44,W-M,y+44);d.ln(M+18,y+73,W-M,y+73)})}},

{id:'letgo',name:'내려놓기',fields:[rows('r',6,[['a','내려놓을 것',['자기 전 끝없는 스크롤','남과 비교하기','완벽할 때까지 미루기','거절 못 하고 떠안기','안 입는 옷','지나간 일 곱씹기']],['b','그 자리에 채울 것',['책 세 쪽','작년의 나와 비교하기','일단 70점으로 내기','하루 생각하고 답하기','빈 옷걸이','산책 한 바퀴']]]),A('m','2026년의 나에게 한마디','여기까지 데려와 줘서 고마워.')],
 draw(d){d.head('내려놓기','비운 만큼 들어올 자리가 생겨요','lilac','cloud');d.text('여기 두고 갈 것',M+140,214,{a:'center',z:24,k:'t',c:MUTE});d.text('그 자리에 채울 것',W-M-150,214,{a:'center',z:24,k:'t',c:C.mint[1]});
  for(let i=0;i<6;i++){const y=236+i*98;d.box(M,y,284,76,{f:'#f3f5f7',r:4,dash:[5,4]});d.box(W-M-310,y,310,76,{f:C.mint[0],s:C.mint[1],r:4});
   const [s]=d.val(`r${i}_a`);d.fp(`r${i}_a`,M+16,y+8,252,60,{z:18,mid:1,c:MUTE});
   if(s&&d.data[`r${i}_a`]){d.font(18);const w=Math.min(252,d.c.measureText(s).width);if(d.c.measureText(s).width<=252)d.ln(M+12,y+38,M+20+w,y+38,C.pink[1],1.5)}
   d.fp(`r${i}_b`,W-M-294,y+8,278,60,{z:18,mid:1});const ax=M+300;d.ln(ax,y+38,ax+50,y+38,INK);d.ln(ax+42,y+31,ax+50,y+38,INK);d.ln(ax+42,y+45,ax+50,y+38,INK)}
  d.box(M,856,CW,176,{f:C.lilac[0],s:C.lilac[1],r:4});d.text('2026년의 나에게',M+24,894,{z:24,k:'t',c:C.lilac[1]});d.fp('m',M+24,906,CW-48,110,{z:20,mid:1})}},

{id:'body',name:'건강',fields:[rows('g',3,[['n','습관',['수면 시간','걷기','물 마시기']],['a','지금',['5시간 반','하루 4천 보','2잔']],['b','2027 목표',['7시간','하루 7천 보','6잔']]],'지금에서 목표로'),rows('w',3,[['n','운동',['필라테스','저녁 산책','스트레칭']],['d','하는 요일 (예: 월수금)',['화목','월수금','월화수목금토일']]],'일주일 움직임'),rows('c',4,[['t','챙길 것',['건강검진 예약','스케일링','안과 검진','영양제 정리']],['m','언제',['3월','1월·7월','5월','매달 1일']]],'올해 챙길 것'),P('p','사진'),T('why','왜 중요한지','오래, 가볍게 다니고 싶어서')],
 draw(d){d.head('건강','숫자보다 습관을 먼저','mint','clover');d.sub('지금에서 목표로',M,204,'mint');
  for(let i=0;i<3;i++){const y=226+i*88;d.f(`g${i}_n`,M+18,y+22,{z:19,b:1,max:420});d.ln(M+22,y+46,M+440,y+46,C.mint[0],9);d.circ(M+30,y+46,8,'#fff',C.mint[1]);d.circ(M+432,y+46,11,C.mint[1]);d.f(`g${i}_a`,M+18,y+76,{z:15,c:MUTE,max:200});d.f(`g${i}_b`,M+444,y+76,{z:17,a:'right',b:1,max:210})}
  d.photo('p',W-M-194,216,180,220,{pola:1,rot:.03,col:'mint'});
  d.sub('일주일 움직임',M,532,'sky');const D='월화수목금토일';for(let j=0;j<7;j++)d.text(D[j],M+300+j*56,562,{a:'center',z:15,c:j>4?C.pink[1]:MUTE});
  for(let i=0;i<3;i++){const y=594+i*52;d.f(`w${i}_n`,M+18,y,{z:18,bl:'middle',max:230});const [v,e]=d.val(`w${i}_d`);for(let j=0;j<7;j++){const on=v.includes(D[j]);d.circ(M+300+j*56,y,16,on?C.sky[0]:'#fff',on&&!e?C.sky[1]:LINE);if(on)d.ln(M+293+j*56,y,M+298+j*56,y+6,e?EX:C.sky[1],2),d.ln(M+298+j*56,y+6,M+308+j*56,y-6,e?EX:C.sky[1],2)}}
  d.sub('올해 챙길 것',M,768,'butter');for(let i=0;i<4;i++){const x=M+(i%2)*(CW/2+8),y=788+(i>>1)*78,w=CW/2-8;d.box(x,y,w,64,{f:'#fff'});d.box(x+16,y+22,20,20,{r:4,s:C.butter[1]});d.f(`c${i}_t`,x+50,y+33,{bl:'middle',max:w-150,z:18});d.f(`c${i}_m`,x+w-16,y+33,{bl:'middle',a:'right',max:80,z:15,c:C.butter[1]})}
  d.box(M,964,CW,72,{f:C.mint[0],s:0,r:4});d.text('왜 중요한가요?',M+20,1000,{z:21,k:'t',bl:'middle',c:C.mint[1]});d.f('why',M+176,1000,{bl:'middle',z:19,max:CW-196})}},

{id:'money',name:'자산',fields:[T('goal','2027년 12월까지 모을 금액','1,000만 원'),rows('r',5,[['d','언제까지',['매달','3월','6월','9월','12월']],['g','목표',['월급날 먼저 저축','비상금 300만 원','안 쓰는 구독 정리','여행 통장 100만 원','1년 결산']],['h','방법',['자동이체','적금','결제 내역 훑기','주 1회 이체','가계부 보기']]],'목표 통장'),A('up','늘릴 것','배우는 데 쓰는 돈\n좋은 사람과 먹는 밥'),A('dn','줄일 것','야식 배달\n세일이라서 산 것'),T('why','왜 모으나요?','하고 싶은 걸 고를 수 있으려고'),P('p','모아서 하고 싶은 것 사진')],
 draw(d){d.head('자산','돈에도 이름표 붙이기','butter','star');d.box(M,190,CW-230,188,{f:C.butter[0],s:C.butter[1],r:12});d.text('2027년 12월까지',M+26,232,{z:24,k:'t',c:C.butter[1]});d.f('goal',M+26,310,{z:52,k:'t',min:22,max:CW-282});d.f('why',M+26,352,{z:16,max:CW-282,c:C.butter[1]});
  d.photo('p',W-M-200,194,186,150,{pola:1,rot:.03,col:'butter'});
  d.sub('목표 통장',M,434,'sky');d.table(M,452,CW,56,5,[['d','언제까지',.2],['g','목표',.45],['h','방법',.35]],'r','sky');
  [['up','늘릴 것','mint'],['dn','줄일 것','pink']].forEach(([k,l,col],i)=>{const x=M+i*(CW/2+10),w=CW/2-10;d.sub(l,x,840,col);d.box(x,858,w,180,{f:'#fff',s:C[col][1]});d.fp(k,x+20,874,w-40,150,{z:19,lh:32})})}},

{id:'career',name:'커리어',fields:[T('now','지금의 나','4년 차'),T('mid','올해 디딜 계단','발표 한 번 맡기'),T('to','2027 끝의 나','먼저 찾아오는 사람'),P('p','사진'),rows('s',3,[['n','배울 것',['영어 회화','데이터 분석','글쓰기']],['g','목표',['발표 5분 해 보기','자격증 합격','한 달에 한 편']],['m','언제까지',['6월','8월','12월']]],'배우기'),rows('j',3,[['n','해낼 일',['포트폴리오 정리','사이드 프로젝트 공개','스터디 완주']],['m','언제까지',['3월','9월','11월']]],'해내기'),T('why','일에서 놓치고 싶지 않은 것','재미있게 일하기')],
 draw(d){d.head('커리어','한 칸씩 올라가는 계단','sky','sparkle');const st=[['now','지금의 나','sky',250],['mid','올해 디딜 계단','lilac',196],['to','2027 끝의 나','pink',142]];
  st.forEach(([k,l,col],i)=>{const w=155,x=M+i*w,y=440-(i+1)*66+0;const c=d.c;c.beginPath();c.rect(x,y,w,480-y);c.fillStyle=C[col][0];c.fill();c.strokeStyle=C[col][1];c.lineWidth=1;c.stroke();d.text(l,x+12,y+28,{z:18,k:'t',c:C[col][1]});d.fp(k,x+12,y+36,w-24,60,{z:17,b:1})});
  d.stk('star',M+155*2+78,206,40,'butter');d.photo('p',W-M-190,200,176,220,{pola:1,rot:.03,col:'sky'});
  d.sub('배우기',M,538,'mint');d.table(M,556,CW,48,3,[['n','배울 것',.32],['g','목표',.46],['m','언제까지',.22]],'s','mint');
  d.sub('해내기',M,802,'peach');d.table(M,820,CW,44,3,[['n','해낼 일',.74],['m','언제까지',.26]],'j','peach');
  d.text('놓치고 싶지 않은 것',M,1040,{z:21,k:'t',c:C.sky[1]});d.ln(M+176,1048,W-M,1048);d.f('why',M+186,1040,{z:19,max:CW-196})}},

{id:'people',name:'소중한 사람들',fields:[P('p0','사진 1'),P('p1','사진 2'),P('p2','사진 3'),rows('r',5,[['n','누구와',['부모님','오랜 친구','동료들','동생','나']],['h','어떻게',['일요일마다 전화하기','계절마다 한 번 만나기','고맙다는 말 미루지 않기','생일에 손편지 쓰기','혼자 밥 먹는 날 만들기']]],'더 자주 챙기기'),A('m','올해 꼭 전하고 싶은 말','늘 내 편이어서 고마워.')],
 draw(d){d.head('소중한 사람들','마음은 말해야 보여요','pink','heart');d.photo('p0',M+6,206,210,196,{shape:'heart',col:'pink'});d.photo('p1',W/2-105,232,210,196,{shape:'heart',col:'peach'});d.photo('p2',W-M-216,206,210,196,{shape:'heart',col:'lilac'});
  d.sub('더 자주 챙기기',M,492,'pink');for(let i=0;i<5;i++){const y=518+i*66;d.box(M,y,150,46,{f:C[CK[i]][0],s:0,r:23});d.f(`r${i}_n`,M+75,y+24,{a:'center',bl:'middle',z:18,b:1,max:130});d.f(`r${i}_h`,M+174,y+24,{bl:'middle',z:19,max:CW-180});d.ln(M+170,y+50,W-M,y+50)}
  d.box(M,872,CW,164,{f:'#fff',s:C.pink[1],r:4});d.ln(M,872,W/2,934,C.pink[0],1.5);d.ln(W-M,872,W/2,934,C.pink[0],1.5);d.stk('heart',W/2,932,36,'pink');d.text('올해 꼭 전하고 싶은 말',M+22,966,{z:20,k:'t',c:C.pink[1]});d.fp('m',M+22,974,CW-44,56,{z:20,mid:1})}},

{id:'hobby',name:'취미',fields:[...[0,1,2].flatMap(i=>[S('취미 '+(i+1)),P('p'+i,'사진'),T('n'+i,'이름',['독서','베이킹','사진'][i]),T('g'+i,'올해 목표',['한 달에 두 권','케이크 하나 완성','필름 한 롤 채우기'][i])]),rows('r',4,[['n','새로 해 볼 것',['도자기 원데이 클래스','테니스 배우기','뜨개질로 목도리','기타 한 곡']],['g','첫걸음',['1월에 예약','집 근처 코트 찾기','실 고르기','먼지 털기']]],'올해 처음'),T('m','아무 목적 없이 좋아하는 것','비 오는 날 창가에 앉아 있기')],
 draw(d){d.head('취미','잘하지 않아도 좋은 일','lilac','smile');const w=212,g=(CW-w*3)/2;for(let i=0;i<3;i++){const x=M+i*(w+g),col=['lilac','peach','mint'][i];d.box(x,190,w,360,{f:'#fff',s:C[col][1],r:10});d.photo('p'+i,x+12,202,w-24,220,{col,r:6});d.f('n'+i,x+w/2,464,{a:'center',z:28,k:'t',max:w-30});d.box(x+14,484,w-28,48,{f:C[col][0],s:0,r:6});d.f('g'+i,x+w/2,508,{a:'center',bl:'middle',z:17,max:w-44})}
  d.sub('올해 처음',M,612,'butter');d.table(M,630,CW,58,4,[['n','새로 해 볼 것',.55],['g','첫걸음',.45]],'r','butter');
  d.box(M,952,CW,88,{f:C.lilac[0],s:0,r:4});d.text('아무 목적 없이 좋아하는 것',M+22,984,{z:20,k:'t',c:C.lilac[1]});d.f('m',M+22,1018,{z:20,max:CW-44})}},

{id:'care',name:'셀프케어',fields:[rows('r',5,[['n','나를 돌보는 일',['혼자 영화 보기','반신욕','꽃 한 송이 사기','손톱 정리','늦잠 자는 토요일']],['f','얼마나 자주',['한 달 1번','주 1번','한 달 2번','2주 1번','한 달 1번']]],'루틴'),rows('s',4,[['t','꺼내 볼 방법',['따뜻한 물 한 잔','플레이리스트 틀고 걷기','친구에게 "나 오늘 힘들어"','일단 씻고 눕기']]],'지친 날에 꺼내 보기'),P('p0','사진 1'),P('p1','사진 2'),A('m','나에게 해 주는 말','오늘은 여기까지 해도 충분해.')],
 draw(d){d.head('셀프케어','나를 손님처럼 대하기','peach','blossom');d.sub('루틴',M,204,'peach');d.table(M,222,CW,54,5,[['n','나를 돌보는 일',.68],['f','얼마나 자주',.32]],'r','peach');
  d.photo('p0',M+14,598,200,190,{pola:1,rot:-.04,col:'peach'});d.photo('p1',M+112,800,190,176,{pola:1,rot:.04,col:'pink'});
  d.sub('지친 날에 꺼내 보기',M+344,612,'sky');for(let i=0;i<4;i++){const y=632+i*62;d.box(M+344,y,CW-344,50,{f:'#fff',s:C.sky[1],r:25});d.f(`s${i}_t`,M+366,y+26,{bl:'middle',z:17,max:CW-388})}
  d.box(M+344,900,CW-344,136,{f:C.peach[0],s:0,r:4});d.fp('m',M+362,912,CW-380,112,{z:21,k:'t',mid:1,c:C.peach[1]})}},

{id:'wish',name:'위시리스트',fields:[...[0,1,2,3,4,5].flatMap(i=>[S('갖고 싶은 것 '+(i+1)),P('p'+i,'사진'),T('n'+i,'이름',['헤드폰','필름 카메라','러닝화','원목 책상','향수','여행 가방'][i]),T('c'+i,'가격 (숫자)',['320000','180000','139000','450000','98000','210000'][i]),T('w'+i,'언제 살까',['생일에','여행 전에','10번 뛰면','이사하면','봄에','여름휴가 전'][i])])],
 draw(d){d.head('위시리스트','한 달 뒤에도 갖고 싶으면 사기','sky','ribbon');const w=218,g=(CW-w*3)/2;let sum=0,ex=0;for(let i=0;i<6;i++){const x=M+(i%3)*(w+g),y=190+(i/3|0)*376,col=CK[i];d.box(x,y,w,354,{f:'#fff'});d.photo('p'+i,x+10,y+10,w-20,196,{col,r:4});d.f('n'+i,x+14,y+240,{z:20,b:1,max:w-28});
   const [v,e]=d.val('c'+i),n=+v.replace(/[^\d]/g,'');if(n){sum+=e?0:n;ex+=e?n:0}d.text(n?n.toLocaleString('ko-KR')+'원':v,x+14,y+276,{z:25,k:'t',c:e?EX:C[col][1],max:w-28});d.ln(x+14,y+292,x+w-14,y+292,LINE,1,[3,4]);d.f('w'+i,x+46,y+324,{z:16,max:w-62,c:MUTE});d.box(x+16,y+309,19,19,{r:4,s:C[col][1]})}
  d.box(M,950,CW,84,{f:C.sky[0],s:0,r:4});d.text('모두 더하면',M+24,993,{z:24,k:'t',bl:'middle',c:C.sky[1]});const t=sum||(d.blank?0:ex);d.text(t?t.toLocaleString('ko-KR')+'원':'',W-M-24,993,{z:34,k:'t',a:'right',bl:'middle',c:sum?INK:'#8ba4b8'})}},

{id:'bingo',name:'빙고',fields:[{grid:'b',n:25,skip:12,title:'빙고 칸 (가운데는 자유 칸)',ph:['혼자 여행','새벽 바다','책 12권','5km 달리기','콘서트','김장 돕기','필름 사진','영화관 혼자','새 요리 5개','손편지','캠핑','별 보기','','일출 보기','전시 3번','헌혈하기','하루 디지털 쉼','등산','새 친구','자격증','벚꽃 도시락','방 구조 바꾸기','일기 100일','중고 거래','눈사람']},T('r1','한 줄 완성하면','먹고 싶은 것 고르기'),T('r3','세 줄 완성하면','당일치기 여행'),T('r5','다 채우면','나에게 큰 선물')],
 draw(d){d.head('2027 빙고','해낸 칸에 동그라미','pink','smile');const s=CW/5,y0=188;for(let i=0;i<25;i++){const x=M+(i%5)*s,y=y0+(i/5|0)*s,c=d.c;c.fillStyle=i===12?C.pink[0]:'#fff';c.fillRect(x,y,s,s);if(i!==12&&(i%5+(i/5|0))%2===0){c.fillStyle=C[CK[(i/5|0)+1]][0];c.globalAlpha=.32;c.fillRect(x,y,s,s);c.globalAlpha=1}
   if(i===12){d.stk('blossom',x+s/2,y+s/2-10,68,'pink');d.text('자유 칸',x+s/2,y+s-18,{a:'center',z:18,k:'t',c:C.pink[1]})}else{const [v,e]=d.val('b'+i);d.c.save();d.para2(v,x+s/2,y+12,s-22,s-24,e);d.c.restore()}}
  for(let i=0;i<6;i++){d.ln(M+i*s,y0,M+i*s,y0+CW,INK);d.ln(M,y0+i*s,W-M,y0+i*s,INK)}
  [['r1','한 줄'],['r3','세 줄'],['r5','전부']].forEach(([k,l],i)=>{const y=912+i*48,col=['butter','mint','lilac'][i];d.box(M,y,92,36,{f:C[col][0],s:0,r:18});d.text(l,M+46,y+19,{a:'center',bl:'middle',z:19,k:'t',c:C[col][1]});d.f(k,M+112,y+19,{bl:'middle',z:19,max:CW-116});d.ln(M+108,y+40,W-M,y+40)})}},

{id:'bucket',name:'버킷리스트',fields:[rows('r',12,[['t','하고 싶은 일',['오로라 보러 가기','가족사진 다시 찍기','10km 달리기 완주','한 달에 한 도시 걷기','직접 만든 책 한 권','외국인 친구에게 요리해 주기','아침형 인간 일주일','바다에서 수영','좋아하는 작가 만나기','혼자 캠핑','춤 하나 외우기','아무 계획 없는 하루']]]),P('p0','사진 1'),P('p1','사진 2'),P('p2','사진 3')],
 draw(d){d.head('버킷리스트','언젠가 말고 올해','peach','heart');for(let i=0;i<12;i++){const y=212+i*49;d.text(String(i+1),M+16,y,{a:'center',z:24,k:'t',c:C[CK[i%6]][1]});d.f(`r${i}_t`,M+48,y,{z:20,max:CW-110});d.ln(M,y+15,W-M,y+15);const c=d.c;c.save();heartPath(c,W-M-34,y-20,26,25);c.strokeStyle=C.pink[1];c.lineWidth=1.3;c.stroke();c.restore()}
  for(let i=0;i<3;i++)d.photo('p'+i,M+14+i*230,824,192,172,{pola:1,rot:[-.03,.02,-.015][i],col:['peach','sky','mint'][i]})}},

{id:'months',name:'월별 주요 일정',fields:[{grid:'m',n:12,area:1,title:'월마다 세 줄까지',lab:i=>`${i+1}월`,ph:['신년 모임\n건강검진 예약','설 연휴\n졸업식','새 학기\n삼일절','벚꽃 여행','어버이날\n연휴 여행','상반기 돌아보기','여름휴가 예약','여름휴가','추석 연휴','단풍 구경','김장\n2028 다이어리 고르기','크리스마스\n연말 정리']}],
 draw(d){d.head('월별 주요 일정','생일, 여행, 시험처럼 큰 일만','mint','cloud');const w=214,g=(CW-w*3)/2,h=202;for(let i=0;i<12;i++){const x=M+(i%3)*(w+g),y=186+(i/3|0)*(h+13),col=CK[(i/3|0)*1+[0,1,2,3][0]]&&['sky','pink','mint','peach'][i/3|0];d.box(x,y,w,h,{f:'#fff',r:6});const c=d.c;c.save();c.beginPath();c.roundRect(x,y,w,44,[6,6,0,0]);c.fillStyle=C[col][0];c.fill();c.restore();d.text(`${i+1}월`,x+14,y+31,{z:26,k:'t',c:C[col][1]});for(let j=0;j<3;j++)d.ln(x+14,y+90+j*44,x+w-14,y+90+j*44);
   const [v,e]=d.val('m'+i),L=v.split('\n').filter(Boolean);L.slice(0,3).forEach((l,j)=>d.text(l,x+16,y+80+j*44,{z:17,max:w-32,c:e?EX:INK}));if(L.length>3)d.warn='한 달에 세 줄까지만 보여요.'}}},

{id:'cal',name:'2027 달력',fields:[A('d','표시할 날 (한 줄에 하나, 예: 3/14 내 생일)','3/14 내 생일\n5/21 여행 출발\n10/2 결혼기념일')],
 draw(d){d.head('2027 달력','빨간 날은 공휴일과 대체공휴일','lilac','star');const [v,e]=d.val('d'),mk=[];for(const l of v.split('\n')){const m=l.match(/^\s*(\d{1,2})\s*[\/.월-]\s*(\d{1,2})일?\s*(.*)$/);if(m&&+m[1]>=1&&+m[1]<=12&&+m[2]>=1&&+m[2]<=new Date(2027,+m[1],0).getDate())mk.push([+m[1],+m[2],m[3]]);else if(l.trim()&&!e)d.warn='날짜는 3/14처럼 적어 주세요.'}
  const has={};mk.forEach(m=>has[m[0]+'/'+m[1]]=1);const w=214,g=(CW-w*3)/2,cw=w/7;for(let m=0;m<12;m++){const x=M+(m%3)*(w+g),y=184+(m/3|0)*190,col=['sky','pink','mint','peach'][m/3|0];d.text(String(m+1),x+4,y+22,{z:28,k:'t',c:C[col][1]});d.ln(x,y+30,x+w,y+30,C[col][1]);
   const f=new Date(2027,m,1).getDay(),n=new Date(2027,m+1,0).getDate();[...'일월화수목금토'].forEach((s,i)=>d.text(s,x+cw*(i+.5),y+45,{a:'center',z:10.5,c:i?MUTE:'#c2455a'}));
   for(let i=1;i<=n;i++){const p=f+i-1,cx=x+cw*(p%7+.5),cy=y+62+(p/7|0)*20.5,k=`${m+1}/${i}`;if(has[k])d.circ(cx,cy-4.5,10,e?'#f0f2f4':C.butter[0],e?LINE:C.butter[1]);d.text(String(i),cx,cy,{a:'center',z:13,c:p%7===0||HOL[k]?'#c2455a':INK})}}
  d.box(M,950,CW,100,{f:C.lilac[0],s:0,r:4});if(mk.length>9)d.warn='아래 목록에는 9개까지만 보여요. 달력 동그라미는 모두 표시돼요.';mk.slice(0,9).forEach((m,i)=>d.text(`${m[0]}/${m[1]} ${m[2]}`,M+18+(i%3)*(CW/3),980+(i/3|0)*28,{z:16,max:CW/3-26,c:e?'#968cae':INK}))}},

{id:'quarter',name:'분기 목표',fields:[0,1,2,3].flatMap(i=>[S(['1분기 (1~3월)','2분기 (4~6월)','3분기 (7~9월)','4분기 (10~12월)'][i]),T('t'+i,'테마',['가볍게 시작','꾸준히 자라기','과감히 도전','다정하게 마무리'][i]),A('g'+i,'목표 (한 줄에 하나, 네 줄까지)',['생활 리듬 잡기\n책상 정리\n운동 등록','영어 수업 듣기\n봄 여행','대회 나가기\n포트폴리오 공개\n여름휴가','올해 사진첩 만들기\n고마운 사람에게 편지\n2028 계획'][i])]),
 draw(d){d.head('분기 목표','한 해를 네 번으로 나눠서','butter','sparkle');const c=d.c,X=W/2;c.save();c.beginPath();c.moveTo(X,196);for(let i=0;i<4;i++){const y=196+i*212;c.bezierCurveTo(X+(i%2?-90:90),y+60,X+(i%2?-90:90),y+150,X,y+212)}c.strokeStyle=C.butter[0];c.lineWidth=20;c.lineCap='round';c.stroke();c.setLineDash([8,9]);c.strokeStyle=C.butter[1];c.lineWidth=1.3;c.stroke();c.restore();
  for(let i=0;i<4;i++){const y=192+i*212,col=['sky','pink','mint','peach'][i],w=296,x=i%2?W-M-w:M;d.box(x,y,w,198,{f:'#fff',s:C[col][1],r:10});d.box(x+16,y+16,64,30,{f:C[col][0],s:0,r:15});d.text(`${i+1}분기`,x+48,y+31,{a:'center',bl:'middle',z:18,k:'t',c:C[col][1]});d.f('t'+i,x+92,y+39,{z:23,k:'t',max:w-108});
   const [v,e]=d.val('g'+i),L=v.split('\n').filter(Boolean);if(L.length>4)d.warn='분기마다 네 줄까지만 보여요.';for(let j=0;j<4;j++){const yy=y+82+j*31;d.box(x+18,yy-14,15,15,{r:3,s:C[col][1]});if(L[j])d.text(L[j],x+42,yy,{z:17,max:w-58,c:e?EX:INK})}
   const px=i%2?M+120:W-M-120;d.text(['1 · 2 · 3월','4 · 5 · 6월','7 · 8 · 9월','10 · 11 · 12월'][i],px,y+108,{a:'center',z:24,k:'t',c:C[col][1]})}}},

{id:'letter',name:'2027의 나에게',fields:[A('m','편지 (원고지 20칸 × 18줄)','한 해 동안 수고했어.\n올해 초의 나는 조금 설레고 조금 걱정돼. 그래도 이 편지를 읽는 너는 분명 뭔가를 해냈을 거야.\n\n잘 안된 일이 있어도 괜찮아. 우리는 또 시작하면 되니까.\n\n고마워.'),T('from','보내는 사람','2026년 12월의 내가')],
 draw(d){d.head('2027의 나에게','2027년 12월 31일에 열어 보기','pink','blossom');const n=20,s=CW/n,R=18,g=11,y0=190,c=d.c;const [v,e]=d.val('m');let r=0,q=0,over=0;c.save();c.strokeStyle='#e3a9b7';c.lineWidth=.9;for(let i=0;i<R;i++){const y=y0+i*(s+g);c.strokeRect(M,y,CW,s);c.beginPath();for(let j=1;j<n;j++){c.moveTo(M+j*s,y);c.lineTo(M+j*s,y+s)}c.stroke()}c.restore();
  for(const ch of v){if(ch==='\n'){r++;q=0;continue}if(q===n){r++;q=0;if(ch===' ')continue}if(r>=R){over++;continue}d.text(ch,M+(q+.5)*s,y0+r*(s+g)+s/2+1,{a:'center',bl:'middle',z:20,c:e?EX:INK});q++}
  if(over)d.warn=`원고지보다 ${over}글자 길어요. 넘친 글은 보이지 않아요.`;
  d.f('from',W-M,1034,{a:'right',z:26,k:'t',max:400,c:C.pink[1]});}},

{id:'review',name:'12월의 결산',fields:[rows('r',3,[['t','올해 잘한 일',['','','']]]),A('a','예상 못 한 좋은 일'),A('b','다음엔 다르게 해 볼 일'),T('w','2028년의 단어')],
 draw(d){d.head('12월의 결산','이 장은 연말의 나를 위해 비워 두기','sky','clover');d.sub('올해 잘한 일 세 가지',M,206,'butter');for(let i=0;i<3;i++){const y=226+i*66;d.stk('star',M+24,y+28,40,'butter');d.f(`r${i}_t`,M+60,y+34,{z:20,max:CW-66});d.ln(M+56,y+48,W-M,y+48)}
  d.sub('올해의 점수',M,476,'pink');for(let i=0;i<5;i++)d.stk('heart',M+230+i*78,468,58,'pink');
  [['a','예상 못 한 좋은 일','mint'],['b','다음엔 다르게 해 볼 일','lilac']].forEach(([k,l,col],i)=>{const x=M+i*(CW/2+10),w=CW/2-10;d.sub(l,x,552,col);d.box(x,570,w,236,{f:'#fff',s:C[col][1]});d.fp(k,x+20,586,w-40,204,{z:19,lh:32})});
  d.box(M,846,CW,186,{f:C.sky[0],s:C.sky[1],r:10});d.text('2028년의 단어',W/2,888,{a:'center',z:24,k:'t',c:C.sky[1]});d.ln(W/2-160,1000,W/2+160,1000,C.sky[1]);d.f('w',W/2,984,{a:'center',z:64,k:'t',max:310,min:24})}}
];
/* 빙고 칸: 가운데 정렬 문단 */
Pen.prototype.para2=function(s,cx,y,w,h,e){if(s)this.para(s,cx,y,w,h,{z:18,mid:1,a:'center',c:e?EX:INK})};
/* 필드 펼치기: 키 목록과 예시 */
for(const p of PAGES){p.phs={};p.keys=[];const add=(k,ph)=>{p.keys.push(k);p.phs[k]=ph||''};
 for(const f of p.fields){if(f.rows)for(let i=0;i<f.n;i++)f.cols.forEach(c=>add(`${f.rows}${i}_${c[0]}`,c[2][i]));else if(f.grid){for(let i=0;i<f.n;i++)if(i!==f.skip)add(f.grid+i,f.ph[i])}else if(f.k)add(f.k,f.ph)}}

/* Team / R&D / Sustainability tabs: one visual per tab, drawn on canvas (no libraries) */
(()=>{
const root=document.getElementById('trio'); if(!root) return;
const tabs=[...root.querySelectorAll('[role=tab]')],panels=[...root.querySelectorAll('.tr-pn')],cvs=[...root.querySelectorAll('.tr-v canvas')];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const L=640,ctxs=cvs.map(c=>c.getContext('2d')),BG='#161616';
const fit=()=>cvs.forEach(c=>{const w=Math.max(2,Math.round(c.clientWidth*Math.min(devicePixelRatio||1,2)));if(c.width!==w){c.width=w;c.height=w}});

/* ---------- 0 · TEAM: an abstract shape built from blocks, one photo per block ---------- */
const FACES=Array.from({length:18},(_,i)=>{const im=new Image();im.src=`/a/face-p${String(i+1).padStart(2,'0')}-bw.jpg`;return{im,c:null}});
const prep=f=>{const im=f.im,s=Math.min(im.naturalWidth,im.naturalHeight),sx=(im.naturalWidth-s)/2,sy=(im.naturalHeight-s)*.2,c=document.createElement('canvas');
  c.width=c.height=160;c.getContext('2d').drawImage(im,sx,sy,s,s,0,0,160,160);f.c=c};
const G=10,CELL=L/G;
const BL=[{r:.18,a:.55,b:.43,p:0,q:1.3},{r:.16,a:.37,b:.61,p:2,q:.4},{r:.19,a:.48,b:.52,p:4,q:2.6},{r:.15,a:.66,b:.34,p:1,q:3.5}];
function drawTeam(ctx,t){
  FACES.forEach(f=>{if(!f.c&&f.im.complete&&f.im.naturalWidth)prep(f)});
  ctx.clearRect(0,0,L,L);
  const rd=FACES.filter(f=>f.c);if(rd.length<6)return;
  const cs=BL.map(b=>({x:.5+.26*Math.cos(t*b.a+b.p),y:.5+.26*Math.sin(t*b.b+b.q),r:b.r}));
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){
    const x=(i+.5)/G,y=(j+.5)/G;let f=0;
    for(const c of cs)f+=c.r*c.r/((x-c.x)**2+(y-c.y)**2+1e-4);
    if(f<1)continue;
    const sc=Math.min(1,(f-1)*3),sz=(CELL-6)*sc,cx=i*CELL+CELL/2,cy=j*CELL+CELL/2;
    if(f<1.35&&Math.sin(t*3+i*12.9+j*7.7)>.55){ctx.fillStyle='rgb(255,95,15)';ctx.fillRect(cx-sz/2,cy-sz/2,sz,sz);continue}
    const h=(i*7+j*13+i*j)%rd.length,k=(h+Math.floor(t*.3+(i*3+j*5)%7))%rd.length;
    ctx.drawImage(rd[k].c,0,0,160,160,cx-sz/2,cy-sz/2,sz,sz)}
}

/* ---------- 1 · R&D: blocks stacking, slowly turning ---------- */
const CUBES=[];
for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)CUBES.push({x:i,y:0,z:j});
for(let j=0;j<2;j++)for(let i=0;i<2;i++)CUBES.push({x:i-.5,y:1,z:j-.5});
CUBES.push({x:0,y:2,z:0});
const PAL=[[236,236,236],[168,168,168],[255,95,15]];
CUBES.forEach((c,i)=>{c.col=PAL[[2,0,1,0,0,1,0,1,0,0,2,0,1,2][i]%3]});
const FACE=[[[0,1,0],[[-.5,.5,-.5],[.5,.5,-.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,-1],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5]]],[[1,0,0],[[.5,-.5,-.5],[.5,-.5,.5],[.5,.5,.5],[.5,.5,-.5]]],[[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]]];
const eo=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
function drawBlocks(ctx,t){
  ctx.clearRect(0,0,L,L);
  const T=t%9,th=t*.5+.6,ph=.6,cT=Math.cos(th),sT=Math.sin(th),cP=Math.cos(ph),sP=Math.sin(ph),S=L*.155,cx=L/2,cy=L*.56;
  const rot=(x,y,z)=>{const X=x*cT+z*sT,Z=-x*sT+z*cT;return[X,y*cP-Z*sP,y*sP+Z*cP]};
  const P=(x,y,z)=>{const r=rot(x,y-1,z);return[cx+r[0]*S,cy-r[1]*S,r[2]]};
  /* floor outline */
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.2;
  for(let k=-2;k<=2;k++){let a=P(k,-.5,-2.5),b=P(k,-.5,2.5);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);a=P(-2.5,-.5,k);b=P(2.5,-.5,k);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  const n=CUBES.length,list=[];
  CUBES.forEach((c,i)=>{
    let s=(T-i*.32)/.7;if(s<=0)return;
    let drop=(1-eo(s))*7,sc=1,al=Math.min(1,s*3);
    const tr=6.9+(n-1-i)*.1;if(T>tr){const q=eo((T-tr)/.45);sc=1-q;al=1-q;if(sc<=.01)return}
    const p=rot(c.x*1.04,(c.y+drop)-1,c.z*1.04);list.push({c,drop,sc,al,z:p[2]})});
  list.sort((a,b)=>a.z-b.z);
  list.forEach(({c,drop,sc,al})=>{
    FACE.forEach(([nm,vs])=>{
      const r=rot(nm[0],nm[1],nm[2]);if(r[2]<=0)return;
      const sh=nm[1]>0?1:.5+.5*Math.max(0,r[0]*-.5+r[1]*.3+r[2]*.8);
      ctx.beginPath();vs.forEach((v,k)=>{const p=P(c.x*1.04+v[0]*sc,c.y+drop+.5+v[1]*sc,c.z*1.04+v[2]*sc);k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();
      ctx.globalAlpha=al;ctx.fillStyle=`rgb(${c.col.map(v=>Math.round(v*sh)).join(',')})`;ctx.fill();ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1.2;ctx.stroke()});
  });
  ctx.globalAlpha=1;
}

/* ---------- 2 · SUSTAINABILITY: leaves as rotating 3D ASCII ---------- */
const LEAF=(()=>{
  /* a sprig: curved stem + 5 cupped leaves around it (phyllotaxis), sampled densely for a z-buffered ASCII render */
  const pts=[],UL=64,VL=30;
  const W=u=>.36*Math.pow(Math.sin(Math.PI*Math.pow(u,.7)),.8);
  const stemX=y=>.16*Math.sin(1.5*y+.4),NODES=[[-.62,.8,0],[-.34,.74,2.4],[-.04,.64,4.8],[.26,.56,7.2],[.56,.5,9.6]];
  NODES.forEach(([ny0,sc,ph],k)=>{
    const al=(k===4?.28:.95-.07*k),ca=Math.cos(al),sa=Math.sin(al),cp=Math.cos(ph),sp=Math.sin(ph),ox=stemX(ny0),oy=ny0;
    const surf=(u,v)=>{const x=v*W(u)*sc,y=u*1.5*sc,z=(-.34*Math.abs(v*W(u))-.28*u*u)*sc;return[x,y,z]};
    const tf=(p)=>{let y=p[1]*ca-p[2]*sa,z=p[1]*sa+p[2]*ca,x=p[0];return[x*cp+z*sp+ox,y+oy,-x*sp+z*cp]};
    const tn=(n)=>{let y=n[1]*ca-n[2]*sa,z=n[1]*sa+n[2]*ca,x=n[0];return[x*cp+z*sp,y,-x*sp+z*cp]};
    for(let a=0;a<=UL;a++)for(let b=0;b<=VL;b++){
      const u=a/UL*.985+.01,v=b/VL*2-1,p=surf(u,v),pu=surf(Math.min(.995,u+.01),v),pv=surf(u,Math.max(-1,Math.min(1,v+.03)));
      const du=[pu[0]-p[0],pu[1]-p[1],pu[2]-p[2]],dv=[pv[0]-p[0],pv[1]-p[1],pv[2]-p[2]];
      let nx=du[1]*dv[2]-du[2]*dv[1],ny=du[2]*dv[0]-du[0]*dv[2],nz=du[0]*dv[1]-du[1]*dv[0];const m=Math.hypot(nx,ny,nz)||1;
      const P=tf(p),N=tn([nx/m,ny/m,nz/m]);
      const vein=Math.abs(v)<.05?1:Math.sin(u*34-Math.abs(v)*7)>.93?1:0;
      pts.push(P[0],P[1],P[2],N[0],N[1],N[2],vein?1:0)}});
  for(let q=0;q<=60;q++){const y=-.78+q/60*1.58;pts.push(stemX(y),y,0,0,0,1,2)}
  return new Float32Array(pts)})();
const CW=8,CH=14,COLS=80,ROWS=46;
const ZB=new Float32Array(COLS*ROWS),LB=new Float32Array(COLS*ROWS),NB=new Float32Array(COLS*ROWS*2);
const hs=(c,r)=>{const n=Math.sin(c*12.9898+r*78.233)*43758.5453;return n-Math.floor(n)};
function glyph(l,nx,ny,c,r){
  const h=hs(c,r);
  if(l>.78)return h<.5?'#':h<.8?'O':'0';
  if(l>.58)return h<.45?'0':h<.75?'O':(nx>0?'>':'<');
  if(l>.4)return Math.abs(ny)>Math.abs(nx)*1.2?'/':(nx>0?'>':'<');
  if(l>.26)return h<.5?'-':h<.8?':':(nx>0?'>':'<');
  return h<.6?'.':h<.85?',':'-'}
function drawLeaves(ctx,t){
  ctx.clearRect(0,0,L,L);
  ZB.fill(-1e9);LB.fill(-1);
  const th=t*.6,cT=Math.cos(th),sT=Math.sin(th),tl=.2+.12*Math.sin(t*.7),cP=Math.cos(tl),sP=Math.sin(tl),S=L*.46;
  for(let i=0;i<LEAF.length;i+=7){
    const x=LEAF[i],y=LEAF[i+1]-.05,z=LEAF[i+2],nx=LEAF[i+3],ny=LEAF[i+4],nz=LEAF[i+5];
    const X=x*cT+z*sT,Z=-x*sT+z*cT,NX=nx*cT+nz*sT,NZ=-nx*sT+nz*cT;
    const Y=y*cP-Z*sP,Z2=y*sP+Z*cP,NY=ny*cP-NZ*sP,NZ2=ny*sP+NZ*cP;
    const c=Math.floor((L/2+X*S)/CW),r=Math.floor((L/2-Y*S)/CH);if(c<0||c>=COLS||r<0||r>=ROWS)continue;
    const id=r*COLS+c;if(Z2<=ZB[id])continue;ZB[id]=Z2;
    const kind=LEAF[i+6];let lum;
    if(kind===2)lum=.5;else{const d=Math.abs(NX*-.35+NY*.5+NZ2*.8),sp=Math.pow(d,14);lum=.12+.66*d+.3*sp;if(kind===1)lum*=.55}
    LB[id]=Math.min(1,lum);NB[id*2]=NX;NB[id*2+1]=NY}
  ctx.font='600 13px ui-monospace,Menlo,Consolas,monospace';ctx.textBaseline='top';
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const id=r*COLS+c,l=LB[id];if(l<0)continue;
    ctx.fillStyle=`rgba(238,238,238,${(.22+.78*Math.min(1,l*1.15)).toFixed(2)})`;ctx.fillText(glyph(l,NB[id*2],NB[id*2+1],c,r),c*CW,r*CH)}
}

/* ---------- tabs + loop ---------- */
const SC=[drawTeam,drawBlocks,drawLeaves],STILL=[3,5.4,1.2];
let cur=0,vis=false,raf=0,ts=performance.now(),auto=0,userDid=false;
const paint=t=>{const c=cvs[cur],k=c.width/L,x=ctxs[cur];x.setTransform(k,0,0,k,0,0);SC[cur](x,t)};
const frame=now=>{raf=0;if(!vis||document.hidden)return;paint((now-ts)/1000);raf=requestAnimationFrame(frame)};
const kick=()=>{if(reduce){paint(STILL[cur]);return}if(!raf&&vis)raf=requestAnimationFrame(frame)};
function select(i,user){
  cur=i;ts=performance.now();
  tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});
  panels.forEach((p,k)=>{p.hidden=k!==i});cvs.forEach((c,k)=>c.classList.toggle('on',k===i));
  if(user){userDid=true;clearInterval(auto)}
  fit();kick();
}
/* scroll-driven: the section is 300vh tall and sticky; scroll position picks the tab */
const run=root.querySelector('.tr-run');
const span=()=>run.offsetHeight-innerHeight;
const onScroll=()=>{if(reduce&&false)return;const r=run.getBoundingClientRect(),p=Math.min(.9999,Math.max(0,-r.top/Math.max(1,span())));const i=Math.floor(p*3);if(i!==cur)select(i)};
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
const goTo=i=>{const top=scrollY+run.getBoundingClientRect().top+(i+.5)/3*span();scrollTo({top,behavior:reduce?'auto':'smooth'})};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>goTo(i));
  b.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const n=(cur+d+3)%3;goTo(n);tabs[n].focus()})});
new ResizeObserver(()=>{fit();if(reduce)paint(STILL[cur])}).observe(root);
new IntersectionObserver(e=>{vis=e[0].isIntersecting;
  if(vis){kick();onScroll()}},{threshold:.01}).observe(root);
FACES.forEach(f=>f.im.addEventListener('load',()=>{if(reduce&&cur===0)paint(STILL[0])}));
fit();
})();

/* Team / R&D / Sustainability tabs: one visual per tab, drawn on canvas (no libraries) */
(()=>{
const root=document.getElementById('trio'); if(!root) return;
const tabs=[...root.querySelectorAll('[role=tab]')],panels=[...root.querySelectorAll('.tr-pn')],cvs=[...root.querySelectorAll('.tr-v canvas')];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const L=640,ctxs=cvs.map(c=>c.getContext('2d')),BG='#161616';
const fit=()=>cvs.forEach(c=>{const w=Math.max(2,Math.round(c.clientWidth*Math.min(devicePixelRatio||1,2)));if(c.width!==w){c.width=w;c.height=w}});

/* ---------- 0 · TEAM: blobs of pixel blocks cut from team photos ---------- */
const FACES=['p03','p06','p09','p11'].map(n=>{const im=new Image();im.src=`/a/face-${n}-bw.jpg`;return{im,big:null,mid:null,sm:null}});
const prep=f=>{const im=f.im,s=Math.min(im.naturalWidth,im.naturalHeight),sx=(im.naturalWidth-s)/2,sy=(im.naturalHeight-s)*.25;
  const mk=n=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,sx,sy,s,s,0,0,n,n);return c};
  f.big=mk(480);f.mid=mk(36);f.sm=mk(12)};
const G=16,CELL=L/G;
const BL=[{r:.19,a:.55,b:.43,p:0,q:1.3},{r:.17,a:.37,b:.61,p:2,q:.4},{r:.2,a:.48,b:.52,p:4,q:2.6},{r:.16,a:.66,b:.34,p:1,q:3.5}];
function drawTeam(ctx,t){
  FACES.forEach(f=>{if(!f.big&&f.im.complete&&f.im.naturalWidth)prep(f)});
  ctx.fillStyle=BG;ctx.fillRect(0,0,L,L);
  if(!FACES.every(f=>f.big))return;
  const cs=BL.map(b=>({x:.5+.27*Math.cos(t*b.a+b.p),y:.5+.27*Math.sin(t*b.b+b.q),r:b.r}));
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){
    const x=(i+.5)/G,y=(j+.5)/G;let f=0,best=0,bv=0;
    for(let k=0;k<cs.length;k++){const c=cs[k],v=c.r*c.r/((x-c.x)**2+(y-c.y)**2+1e-4);f+=v;if(v>bv){bv=v;best=k}}
    if(f<1)continue;
    const d=f-1,c=cs[best],F=FACES[best],dx=i*CELL,dy=j*CELL,span=c.r*2.7;
    if(d<.14&&Math.sin(t*5+i*12.9+j*7.7)>.2){ctx.fillStyle='rgb(255,95,15)';ctx.fillRect(dx,dy,CELL-1,CELL-1);continue}
    const u=Math.min(.999,Math.max(0,(x-c.x)/span+.5)),v=Math.min(.999,Math.max(0,(y-c.y)/span+.5));
    if(d<1.1){const sm=d<.45,src=sm?F.sm:F.mid,n=sm?12:36;ctx.imageSmoothingEnabled=false;ctx.drawImage(src,Math.floor(u*n),Math.floor(v*n),1,1,dx,dy,CELL-1,CELL-1)}
    else{ctx.imageSmoothingEnabled=true;const w=CELL/(span*L)*480;ctx.drawImage(F.big,u*480,v*480,Math.max(1,Math.min(w,480-u*480)),Math.max(1,Math.min(w,480-v*480)),dx,dy,CELL-1,CELL-1)}
  }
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
  ctx.fillStyle=BG;ctx.fillRect(0,0,L,L);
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
  const pts=[],N=7,UL=70,VL=26,rad=Math.PI/180;
  const surf=(u,v)=>{const w=.3*Math.pow(Math.sin(Math.PI*Math.pow(u,.75)),.85);const x=v*w;return[x,u*1.5,-.35*Math.abs(x)-.28*u*u]};
  for(let k=0;k<N;k++){
    const sc=1-k*.07,h=k*.19,tilt=(30+k*7)*rad,ang=k*137.5*rad,ct=Math.cos(tilt),st=Math.sin(tilt),ca=Math.cos(ang),sa=Math.sin(ang);
    const place=p=>{let x=p[0]*sc,y=p[1]*sc,z=p[2]*sc;let y2=y*ct-z*st,z2=y*st+z*ct;y=y2+h;z=z2;return[x*ca+z*sa,y,-x*sa+z*ca]};
    for(let a=0;a<=UL;a++)for(let b=0;b<=VL;b++){
      const u=a/UL*.98+.01,v=b/VL*2-1,p=surf(u,v),pu=surf(u+.01,v),pv=surf(u,v+.02);
      const du=[pu[0]-p[0],pu[1]-p[1],pu[2]-p[2]],dv=[pv[0]-p[0],pv[1]-p[1],pv[2]-p[2]];
      let nx=du[1]*dv[2]-du[2]*dv[1],ny=du[2]*dv[0]-du[0]*dv[2],nz=du[0]*dv[1]-du[1]*dv[0];const m=Math.hypot(nx,ny,nz)||1;
      const q=place(p),o=place([p[0]+nx/m*.1,p[1]+ny/m*.1,p[2]+nz/m*.1]);
      const mn=Math.hypot(o[0]-q[0],o[1]-q[1],o[2]-q[2])||1;
      pts.push(q[0],q[1],q[2],(o[0]-q[0])/mn,(o[1]-q[1])/mn,(o[2]-q[2])/mn,Math.abs(v)<.06?1:0)}
  }
  for(let s=0;s<=60;s++){const y=s/60*1.05;pts.push(0,y,0,0,0,1,2)}
  return new Float32Array(pts)})();
const CW=10,CH=18,COLS=64,ROWS=36,RAMP=' .:-=+*#%@';
const ZB=new Float32Array(COLS*ROWS),LB=new Float32Array(COLS*ROWS);
function drawLeaves(ctx,t){
  ctx.fillStyle=BG;ctx.fillRect(0,0,L,L);
  ZB.fill(-1e9);LB.fill(-1);
  const th=t*.6,cT=Math.cos(th),sT=Math.sin(th),tl=.5+.1*Math.sin(t*.7),cP=Math.cos(tl),sP=Math.sin(tl),S=L*.34;
  for(let i=0;i<LEAF.length;i+=7){
    let x=LEAF[i],y=LEAF[i+1]-.55,z=LEAF[i+2],nx=LEAF[i+3],ny=LEAF[i+4],nz=LEAF[i+5];
    let X=x*cT+z*sT,Z=-x*sT+z*cT,NX=nx*cT+nz*sT,NZ=-nx*sT+nz*cT;
    const Y=y*cP-Z*sP,Z2=y*sP+Z*cP,NY=ny*cP-NZ*sP,NZ2=ny*sP+NZ*cP;
    const c=Math.floor((L/2+X*S)/CW),r=Math.floor((L/2-Y*S)/CH);if(c<0||c>=COLS||r<0||r>=ROWS)continue;
    const id=r*COLS+c;if(Z2<=ZB[id])continue;ZB[id]=Z2;
    const kind=LEAF[i+6];let lum=kind===2?.45:.18+.82*Math.abs(NX*.35+NY*.55+NZ2*.75);if(kind===1)lum=Math.min(1,lum+.25);LB[id]=Math.min(1,lum)}
  ctx.font='bold 16px ui-monospace,Menlo,Consolas,monospace';ctx.textBaseline='top';
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const l=LB[r*COLS+c];if(l<0)continue;
    ctx.fillStyle=`rgba(140,222,108,${(.3+.7*l).toFixed(2)})`;ctx.fillText(RAMP[Math.max(1,Math.min(9,Math.floor(l*9.99)))],c*CW,r*CH)}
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
tabs.forEach((b,i)=>{b.addEventListener('click',()=>select(i,true));
  b.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const n=(cur+d+3)%3;select(n,true);tabs[n].focus()})});
new ResizeObserver(()=>{fit();if(reduce)paint(STILL[cur])}).observe(root);
new IntersectionObserver(e=>{vis=e[0].isIntersecting;
  if(vis){kick();if(!reduce&&!userDid){clearInterval(auto);auto=setInterval(()=>select((cur+1)%3),8000)}}else clearInterval(auto)},{threshold:.2}).observe(root);
FACES.forEach(f=>f.im.addEventListener('load',()=>{if(reduce&&cur===0)paint(STILL[0])}));
fit();
})();

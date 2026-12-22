/* Shared silver 3D ASCII objects (the Home solution icons: megaphone, play, cursor), as used on Solutions.
   Usage: CrowdAscii.obj(boxElement, 'megaphone'|'play'|'cursor', {cell:9}); CrowdAscii.steps(boxElement,{cell:9}).to(0..3) for the process shapes.
   The box holds a <canvas>. Reduced motion: a still frame. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s);
const MONO='ui-monospace,Menlo,Consolas,monospace',TAU=Math.PI*2;
/* point clouds: [x,y,z,nx,ny,nz] */
const lathe=(rf,nu,nv,y0,y1)=>{const P=[],e=1e-3;for(let a=0;a<nv;a++){const y=y0+(y1-y0)*a/(nv-1),r=rf(y);if(r<=0)continue;const dr=(rf(y+e)-rf(y-e))/(2*e);
  for(let b=0;b<nu;b++){const t=TAU*b/nu,n=Math.hypot(1,dr);P.push([r*Math.cos(t),y,r*Math.sin(t),Math.cos(t)/n,-dr/n,Math.sin(t)/n])}}return P};
const capsule=(ax,ay,bx,by,r,nl=40,nt=28)=>{const P=[],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,vx=-uy,vy=ux;
  for(let i=0;i<nl;i++){const s=i/(nl-1),cx=ax+dx*s,cy=ay+dy*s;for(let k=0;k<nt;k++){const t=TAU*k/nt,c=Math.cos(t),sn=Math.sin(t);P.push([cx+vx*r*c,cy+vy*r*c,r*sn,vx*c,vy*c,sn])}}return P};
const torus=(cy,R,r,nu=90,nv=14)=>{const P=[];for(let i=0;i<nu;i++){const u=TAU*i/nu;for(let k=0;k<nv;k++){const v=TAU*k/nv,x=(R+r*Math.cos(v))*Math.cos(u),z=(R+r*Math.cos(v))*Math.sin(u);
  P.push([x,cy+r*Math.sin(v),z,Math.cos(v)*Math.cos(u),Math.sin(v),Math.cos(v)*Math.sin(u)])}}return P};
const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if(((yi>y)!==(yj>y))&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const extrude=(poly,d,st=.022)=>{const P=[];let x0=9,x1=-9,y0=9,y1=-9;poly.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
  for(let x=x0;x<=x1;x+=st)for(let y=y0;y<=y1;y+=st)if(inPoly(poly,x,y)){P.push([x,y,d/2,0,0,1]);P.push([x,y,-d/2,0,0,-1])}
  let A=0;poly.forEach(([x,y],i)=>{const [a,b]=poly[(i+1)%poly.length];A+=x*b-a*y});const sg=A>0?1:-1;
  poly.forEach(([ax,ay],i)=>{const [bx,by]=poly[(i+1)%poly.length],L=Math.hypot(bx-ax,by-ay),nx=sg*(by-ay)/L,ny=-sg*(bx-ax)/L;
    for(let s=0;s<=L;s+=st*.7)for(let z=-d/2;z<=d/2;z+=st*.7)P.push([ax+(bx-ax)*s/L,ay+(by-ay)*s/L,z,nx,ny,0])});return P};
const fit=(P,sc=1)=>{let m=0;P.forEach(p=>m=Math.max(m,Math.hypot(p[0],p[1],p[2])));const k=sc/m;return P.map(p=>[p[0]*k,p[1]*k,p[2]*k,p[3],p[4],p[5]])};
const rotZ=(P,a)=>{const c=Math.cos(a),s=Math.sin(a);return P.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2],p[3]*c-p[4]*s,p[3]*s+p[4]*c,p[5]])};
/* the Home icons: megaphone (Campaigns), play (Social Media), cursor (Digital) */
const MEGA=(()=>{const T=[[-.86,0],[-.85,.08],[-.82,.13],[-.76,.16],[-.7,.165],[-.34,.165],[-.3,.18],[-.22,.2],[-.06,.25],[.12,.33],[.3,.44],[.45,.55],[.55,.62],[.6,.65]];
  const rf=y=>{if(y<T[0][0]||y>.6)return 0;for(let i=1;i<T.length;i++)if(y<=T[i][0]){const k=(y-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i-1][1]+(T[i][1]-T[i-1][1])*k}return 0};
  let P=lathe(rf,160,230,-.86,.6).concat(torus(.6,.635,.03),torus(-.66,.168,.014,60,8),torus(-.52,.168,.014,60,8),capsule(.2,-.3,.48,-.72,.095));
  return fit(rotZ(P,-1.15),1)})();
const PLAY=fit(extrude([[-.42,.62],[-.42,-.62],[.62,0]],.42),.95);
const CURS=fit(extrude([[-.4,.7],[-.4,-.44],[-.13,-.19],[.05,-.64],[.22,-.57],[.04,-.13],[.4,-.13]],.3,.018),.95);
const SHAPES=[MEGA,PLAY,CURS];
/* how-we-work steps: listen (sound rings), create (spark), launch (rocket), optimise (rising bars) */
const box=(cx,cy,cz,sx,sy,sz,d=70)=>{const P=[],S=[sx,sy,sz],C=[cx,cy,cz];for(let ax=0;ax<3;ax++)for(const sg of[1,-1]){const u=(ax+1)%3,v=(ax+2)%3,nu=Math.max(3,Math.round(S[u]*d)),nv=Math.max(3,Math.round(S[v]*d));
  for(let i=0;i<=nu;i++)for(let k=0;k<=nv;k++){const p=[0,0,0],n=[0,0,0];p[ax]=C[ax]+sg*S[ax]/2;p[u]=C[u]-S[u]/2+S[u]*i/nu;p[v]=C[v]-S[v]/2+S[v]*k/nv;n[ax]=sg;P.push([...p,...n])}}return P};
const rotX=(P,a)=>{const c=Math.cos(a),s=Math.sin(a);return P.map(p=>[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c,p[3],p[4]*c-p[5]*s,p[4]*s+p[5]*c])};
const LISTEN=fit(rotX([].concat(...[.22,.45,.68,.9].map((R,i)=>torus(0,R,.045,Math.round(60+R*90),10))).concat(lathe(y=>Math.sqrt(Math.max(0,.0144-y*y)),40,30,-.12,.12)),Math.PI/2),1);
const CREATE=(()=>{const P=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.34:1;P.push([Math.cos(a)*r,Math.sin(a)*r])}return fit(extrude(P,.32,.02),.95)})();
const LAUNCH=fit(rotZ([].concat(lathe(y=>y>.95?0:y>.45?.26*Math.sqrt(Math.max(0,1-((y-.45)/.5)**2)):y>-.6?.26:y>-.75?.17:0,90,170,-.75,.95),
  ...[0,1,2].map(i=>{const a=i*TAU/3,c=Math.cos(a),s=Math.sin(a);return extrude([[.24,-.6],[.56,-.85],[.56,-.5],[.24,-.2]],.04,.02).map(p=>[p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c,p[3]*c-p[5]*s,p[4],p[3]*s+p[5]*c])})),-.5),1);
const OPTIM=fit([].concat(...[[-.66,.5],[-.22,.85],[.22,1.25],[.66,1.7]].map(([x,h])=>box(x,-.85+h/2,0,.32,h,.32))),1);
const STEPS=[LISTEN,CREATE,LAUNCH,OPTIM];
/* resample to a fixed count so the hero can morph between shapes */
const N=7000,res=P=>{const A=new Float32Array(N*6);for(let i=0;i<N;i++){const p=P[(Math.random()*P.length)|0];A.set(p,i*6)}return A};
const L0=(()=>{const l=[-.45,.55,.7],n=Math.hypot(...l);return l.map(v=>v/n)})(),SR=' .:-=+*#%@';
function Obj(box,shape,{morph=false,cell=8,set=SHAPES}={}){
  const box0=box;const cv=$('canvas',box),ctx=cv.getContext('2d');let W=0,H=0,dp=1,cols=0,rows=0,zb,lb,sb;
  const R=set.map(res);let cur=R[shape].slice(),tgt=R[shape],k=shape;
  let ry=.6+shape*.9,t=0,mx=0,my=0,tx=0,ty=0,vis=false,raf=0,last=0;
  const size=()=>{dp=Math.min(devicePixelRatio||1,2);const w=box.clientWidth,h=box.clientHeight;W=Math.round(w*dp);H=Math.round(h*dp);cv.width=W;cv.height=H;
    cols=Math.max(24,Math.round(w/cell));rows=Math.max(24,Math.round(h/(cell*1.25)));zb=new Float32Array(cols*rows);lb=new Float32Array(cols*rows);sb=new Float32Array(cols*rows)};
  const draw=now=>{if(!W)size();const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!RM){t+=dt;ry+=dt*.5}
    /* the megaphone sways around its side profile instead of spinning edge-on (as on Home) */
    const yaw=(set===SHAPES||set===STEPS)&&k===0?Math.sin(t*.7)*.45:ry;
    tx+=(mx-tx)*.06;ty+=(my-ty)*.06;
    if(morph&&cur!==tgt){let d=0;for(let i=0;i<cur.length;i++){const v=tgt[i]-cur[i];cur[i]+=v*(RM?1:.09);d+=Math.abs(v)}if(d<.5)cur.set(tgt)}
    const a=yaw+tx*.9,cy=Math.cos(a),sy=Math.sin(a),tl=-.15+ty*.5,ct=Math.cos(tl),st=Math.sin(tl);
    const S=Math.min(W,H)*.44,cw=W/cols,ch=H/rows;zb.fill(-9);lb.fill(-1);sb.fill(0);
    for(let i=0;i<cur.length;i+=6){const x0=cur[i],y0=cur[i+1],z0=cur[i+2],nx0=cur[i+3],ny0=cur[i+4],nz0=cur[i+5];
      const x=x0*cy+z0*sy,z=-x0*sy+z0*cy,nx=nx0*cy+nz0*sy,nz=-nx0*sy+nz0*cy,y=y0*ct-z*st,z2=y0*st+z*ct,ny=ny0*ct-nz*st,nz2=ny0*st+nz*ct;
      const xp=((W/2+x*S)/cw)|0,yp=((H/2-y*S)/ch)|0;if(xp<0||xp>=cols||yp<0||yp>=rows)continue;const id=yp*cols+xp;
      if(z2>zb[id]){zb[id]=z2;const d=nx*L0[0]+ny*L0[1]+nz2*L0[2];lb[id]=Math.max(0,d);const h=Math.max(0,2*d*nz2-L0[2]);sb[id]=Math.pow(h,24)}}
    ctx.clearRect(0,0,W,H);ctx.font=`600 ${Math.round(ch*1.02)}px ${MONO}`;ctx.textAlign='center';ctx.textBaseline='middle';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const id=j*cols+i;if(lb[id]<0)continue;const l=Math.min(1,lb[id]*.9+.12+sb[id]*.6),g=150+105*l|0;
      ctx.fillStyle=`rgba(${g-8},${g},${Math.min(255,g+8)},${(.35+.65*l).toFixed(2)})`;ctx.fillText(SR[Math.min(9,(l*10)|0)],(i+.5)*cw,(j+.5)*ch)}};
  const loop=n=>{raf=0;if(!vis)return;draw(n);if(!RM)raf=requestAnimationFrame(loop)};
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf){last=0;raf=requestAnimationFrame(loop)}},{rootMargin:'10%'}).observe(box);
  new ResizeObserver(()=>{size();draw(performance.now())}).observe(box);
  if(FINE){const host=box.closest('section');host.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();mx=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/r.width));my=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/r.height))});
    host.addEventListener('pointerleave',()=>{mx=my=0})}
  return{to(i){if(i===k)return;k=i;tgt=R[i];if(RM||!vis)draw(performance.now())}}}


const NAMES={megaphone:0,play:1,cursor:2};
window.CrowdAscii={obj:(box,name,o={})=>Obj(box,NAMES[name]??0,o),
  /* the four process shapes (rings, spark, rocket, bars); .to(i) morphs between them */
  steps:(box,o={})=>Obj(box,0,{...o,morph:true,set:STEPS})};
})();

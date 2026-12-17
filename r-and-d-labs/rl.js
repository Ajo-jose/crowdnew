/* R&D Labs: (1) hero ASCII fluid field (characters exist only where the cursor has just been),
   (2) pinned horizontal product track with continuous 3D ASCII mark rotation, (3) pixel cover/reveal between panels. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MARKS=['/a/rl-consistica.svg','/a/rl-sight.svg','/a/rl-muse.svg'];
const load=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
const IMG={};const getImg=src=>IMG[src]||(IMG[src]=load(src));
/* alpha mask of a mark, fitted inside n x n with padding; returns {m:Uint8Array,n,sx,sy} (sx,sy = half extents 0..1) */
const mask=async(src,n,pad=.08)=>{const im=await getImg(src);if(!im)return null;
  const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});
  const k=(1-pad*2)*n/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
  x.drawImage(im,(n-w)/2,(n-h)/2,w,h);const d=x.getImageData(0,0,n,n).data,m=new Uint8Array(n*n);
  for(let i=0;i<n*n;i++)m[i]=d[i*4+3]>110?1:0;return{m,n}};

/* ---------- 1 · HERO ASCII FLUID FIELD: characters exist only where the cursor has just been, flowing and fading like liquid ---------- */
(()=>{
  const cv=$('.rlh-f'),hero=$('.rlh');if(!cv||RM)return;
  const ctx=cv.getContext('2d'),CELL=12,RAMP=' .:-=+*#%@';
  let cols=0,rows=0,D,VX,VY,D2,w=0,h=0,dpr=1,vis=true,raf=0,px=-1,py=-1,qx=-1,qy=-1,lastMove=-1e9,t0=performance.now();
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);w=hero.clientWidth;h=hero.clientHeight;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    const c=Math.ceil(w/CELL),r=Math.ceil(h/CELL);if(c!==cols||r!==rows){cols=c;rows=r;D=new Float32Array(c*r);D2=new Float32Array(c*r);VX=new Float32Array(c*r);VY=new Float32Array(c*r)}};
  const inject=(x,y,dx,dy)=>{const cx=x/CELL,cy=y/CELL,R=8,sp=Math.min(1,Math.hypot(dx,dy)/CELL/1.2+.25);
    for(let j=Math.max(0,Math.floor(cy-R));j<=Math.min(rows-1,Math.ceil(cy+R));j++)for(let i=Math.max(0,Math.floor(cx-R));i<=Math.min(cols-1,Math.ceil(cx+R));i++){
      const k=Math.hypot(i-cx,j-cy)/R;if(k>1)continue;const f=(1-k)*(1-k),id=j*cols+i;D[id]=Math.min(1.2,D[id]+f*sp*1.1);VX[id]+=dx/CELL*f*.35;VY[id]+=dy/CELL*f*.35}};
  const step=()=>{
    /* advect density along velocity (semi-Lagrangian), diffuse slightly, decay */
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const id=j*cols+i;
      const sx=Math.min(cols-1,Math.max(0,i-VX[id])),sy=Math.min(rows-1,Math.max(0,j-VY[id])),x0=sx|0,y0=sy|0,x1=Math.min(cols-1,x0+1),y1=Math.min(rows-1,y0+1),fx=sx-x0,fy=sy-y0;
      const a=D[y0*cols+x0]*(1-fx)+D[y0*cols+x1]*fx,b=D[y1*cols+x0]*(1-fx)+D[y1*cols+x1]*fx;
      let v=a*(1-fy)+b*fy;
      const l=i>0?D[id-1]:v,r=i<cols-1?D[id+1]:v,u=j>0?D[id-cols]:v,d=j<rows-1?D[id+cols]:v;
      D2[id]=(v*.6+(l+r+u+d)*.1)*.972}
    const T=D;D=D2;D2=T;for(let i=0;i<VX.length;i++){VX[i]*=.93;VY[i]*=.93}};
  const draw=()=>{
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=`500 ${CELL+1}px ui-monospace,Menlo,Consolas,monospace`;ctx.textBaseline='top';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const d=D[j*cols+i];if(d<.05)continue;
      const g=RAMP[Math.min(9,Math.floor(d*9))];if(g===' ')continue;
      ctx.fillStyle=d>.62?`rgba(255,240,230,${Math.min(.9,d).toFixed(2)})`:`rgba(255,95,15,${Math.min(.85,d*1.4).toFixed(2)})`;ctx.fillText(g,i*CELL,j*CELL)}};
  const loop=n=>{raf=0;if(!vis||document.hidden)return;
    const t=(n-t0)/1000;
    if(n-lastMove>1800){/* nobody steering: a virtual cursor wanders */
      const nx=w*(.62+.3*Math.sin(t*.55)),ny=h*(.5+.34*Math.sin(t*.83+1.3));if(px>=0)inject(nx,ny,nx-px,ny-py);px=nx;py=ny;
      const mx=w*(.4+.35*Math.sin(t*.37+2)),my=h*(.55+.3*Math.sin(t*.61));if(qx>=0)inject(mx,my,mx-qx,my-qy);qx=mx;qy=my}
    step();draw();raf=requestAnimationFrame(loop)};
  const kick=()=>{if(!raf&&vis)raf=requestAnimationFrame(loop)};
  size();new ResizeObserver(()=>{size()}).observe(hero);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;kick()}).observe(hero);
  if(FINE){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(px>=0&&performance.now()-lastMove<400)inject(x,y,x-px,y-py);px=x;py=y;lastMove=performance.now()});
    hero.addEventListener('pointerleave',()=>{lastMove=-1e9})}
  kick();
})();

/* ---------- 2 + 3 · MOSAIC TILES + ASCII MARK ---------- */
const RAMP=glyph=>glyph;
const hs=(c,r)=>{const n=Math.sin(c*12.9898+r*78.233)*43758.5453;return n-Math.floor(n)};
const glyph=(l,nx,ny,c,r)=>{const h=hs(c,r);
  if(l>.78)return h<.5?'#':h<.8?'O':'0';
  if(l>.58)return h<.45?'0':h<.75?'O':(nx>0?'>':'<');
  if(l>.4)return Math.abs(ny)>Math.abs(nx)*1.2?'/':(nx>0?'>':'<');
  if(l>.26)return h<.5?'-':h<.8?':':(nx>0?'>':'<');
  return h<.6?'.':h<.85?',':'-'};
/* extrude a mark: faces front/back + side walls at edge pixels, in -1..1 space */
const extrude=async src=>{const n=96,mk=await mask(src,n,.04);if(!mk)return null;const m=mk.m,P=[],D=.2,LY=6;
  const at=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&m[y*n+x];
  let minx=n,maxx=0,miny=n,maxy=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y*n+x]){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  const cx=(minx+maxx)/2,cy=(miny+maxy)/2,S=Math.max(maxx-minx,maxy-miny)/2||1;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!m[y*n+x])continue;
    const X=(x-cx)/S,Y=-(y-cy)/S,l=!at(x-1,y),r=!at(x+1,y),u=!at(x,y-1),d=!at(x,y+1),edge=l||r||u||d;
    P.push(X,Y,D,0,0,1);P.push(X,Y,-D,0,0,-1);
    if(edge){let nx=(r?1:0)-(l?1:0),ny=(u?1:0)-(d?1:0);const q=Math.hypot(nx,ny)||1;nx/=q;ny/=q;
      for(let z=1;z<LY;z++)P.push(X,Y,-D+z*2*D/LY,nx,ny,0)}}
  return new Float32Array(P)};

/* continuous 3D ASCII rotation of a mark */
class Mark{
  constructor(el){this.el=el;this.cv=$('canvas',el);this.cx=this.cv.getContext('2d');this.COLS=64;this.pts=null;this.vis=false;this.ZB=null;this.t0=performance.now();
    extrude(el.dataset.logo).then(p=>{this.pts=p;this.draw(this.vis?performance.now():this.t0+2600)});
    new ResizeObserver(()=>this.draw(performance.now())).observe(el)}
  draw(now){
    const pts=this.pts;if(!pts)return;const W=Math.max(2,Math.round(this.el.clientWidth*Math.min(devicePixelRatio||1,2)));
    if(this.cv.width!==W){this.cv.width=W;this.cv.height=W}
    const c=this.cx,COLS=this.COLS,ROWS=COLS,CW=W/COLS,t=(now-this.t0)/1000;
    c.clearRect(0,0,W,W);
    if(!this.ZB){this.ZB=new Float32Array(COLS*ROWS);this.LB=new Float32Array(COLS*ROWS);this.NB=new Float32Array(COLS*ROWS*2)}
    const ZB=this.ZB,LB=this.LB,NB=this.NB;ZB.fill(-1e9);LB.fill(-1);
    const yaw=RM?.5:t*.75,pit=RM?.12:.16*Math.sin(t*.6+1),cT=Math.cos(yaw),sT=Math.sin(yaw),cP=Math.cos(pit),sP=Math.sin(pit),S=COLS*.5*.74;
    for(let i=0;i<pts.length;i+=6){
      const x=pts[i],y=pts[i+1],z=pts[i+2],nx=pts[i+3],ny=pts[i+4],nz=pts[i+5];
      const X=x*cT+z*sT,Z=-x*sT+z*cT,NX=nx*cT+nz*sT,NZ=-nx*sT+nz*cT;
      const Y=y*cP-Z*sP,Z2=y*sP+Z*cP,NY=ny*cP-NZ*sP,NZ2=ny*sP+NZ*cP;
      const col=Math.floor(COLS/2+X*S),row=Math.floor(ROWS/2-Y*S);if(col<0||col>=COLS||row<0||row>=ROWS)continue;
      const id=row*COLS+col;if(Z2<=ZB[id])continue;ZB[id]=Z2;
      const d=Math.abs(NX*-.4+NY*.5+NZ2*.75);LB[id]=Math.min(1,.2+.8*d+.25*Math.pow(d,12));NB[id*2]=NX;NB[id*2+1]=NY}
    c.font=`600 ${Math.round(CW*1.15)}px ui-monospace,Menlo,Consolas,monospace`;c.textBaseline='top';
    for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++){const id=r*COLS+q,l=LB[id];if(l<0)continue;
      c.fillStyle=`rgba(244,244,244,${(.3+.7*l).toFixed(2)})`;c.fillText(glyph(l,NB[id*2],NB[id*2+1],q,r),q*CW,r*CW)}
  }
}

/* pixel cover: cells flash orange as they flip, then sit in page ink */
class Pix{
  constructor(cv){this.cv=cv;this.cx=cv.getContext('2d');this.c=-1;this.cols=34;this.w=0;this.h=0;this.th=null;this.st=null;this.ft=null}
  size(w,h){if(w===this.w&&h===this.h)return;this.w=this.cv.width=w;this.h=this.cv.height=h;this.u=Math.ceil(w/this.cols);this.rows=Math.ceil(h/this.u);
    const n=this.cols*this.rows;this.th=Float32Array.from({length:n},()=>Math.random());this.st=new Uint8Array(n);this.ft=new Float32Array(n).fill(-1e9)}
  set(cover,now){
    this.size(Math.max(2,this.cv.clientWidth),Math.max(2,this.cv.clientHeight));
    const x=this.cx,n=this.th.length,u=this.u;let busy=false;x.clearRect(0,0,this.w,this.h);
    for(let i=0;i<n;i++){const on=this.th[i]<cover?1:0;if(on!==this.st[i]){this.st[i]=on;this.ft[i]=now}
      const age=now-this.ft[i],fl=age<260?1-age/260:0;
      if(!on&&!fl)continue;if(fl)busy=true;
      const px=(i%this.cols)*u,py=Math.floor(i/this.cols)*u;
      x.fillStyle=fl>0?`rgb(255,${Math.round(95+(on?0:80)*(1-fl))},15)`:'#101010';
      x.globalAlpha=on||fl>0?1:0;x.fillRect(px,py,u+1,u+1)}
    x.globalAlpha=1;this.c=cover;return busy}
}

(()=>{
  const sec=$('#products');if(!sec)return;
  const panels=$$('.rlx-p'),N=panels.length,marks=$$('.rlx-a').map(el=>new Mark(el));
  const stacked=matchMedia('(max-width:900px)'),track=$('.rlx-track'),tabs=$$('.rlx-t button'),bar=$('.rlx-bar i'),pix=new Pix($('.rlx-px'));
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t);
  let vis=false,raf=0,entered=RM,tEnter=0,pos=0;
  const frame=now=>{
    raf=0;if(!vis||document.hidden)return;
    if(stacked.matches||RM){
      /* stacked / reduced motion: just spin whichever mark is on screen */
      marks.forEach(m=>{const r=m.el.getBoundingClientRect();m.vis=r.bottom>0&&r.top<innerHeight;if(m.vis)m.draw(now)});
      track.style.transform='';if(!RM)raf=requestAnimationFrame(frame);return}
    const r=sec.getBoundingClientRect(),span=sec.offsetHeight-innerHeight,p=clamp(-r.top/span),f=p*(N-1),i=Math.min(N-2,Math.floor(f)),fr=f-i;
    const tt=clamp((fr-.3)/.4),e=sm(tt);pos=p>=1?N-1:i+e;
    track.style.transform=`translate3d(${(-pos*100/N).toFixed(3)}%,0,0)`;
    if(!entered&&r.top<innerHeight*.4){entered=true;tEnter=now}
    const cEnter=entered?1-sm(clamp((now-tEnter)/1200)):1,cTr=p>=1||tt<=0||tt>=1?0:Math.pow(Math.sin(Math.PI*tt),.7);
    const busy=pix.set(Math.max(cEnter,cTr),now);
    const cur=Math.round(pos);tabs.forEach((b,k)=>b.setAttribute('aria-current',k===cur?'true':'false'));bar.style.transform=`scaleX(${p.toFixed(3)})`;
    marks.forEach((m,k)=>{m.vis=Math.abs(pos-k)<.95;if(m.vis)m.draw(now)});
    raf=requestAnimationFrame(frame)};
  const kick=()=>{if(!raf&&vis)raf=requestAnimationFrame(frame)};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;kick()},{rootMargin:'20% 0px 20% 0px'}).observe(sec);
  stacked.addEventListener('change',()=>{if(!stacked.matches)marks.forEach(m=>m.draw(performance.now()));kick()});
  tabs.forEach((b,k)=>b.addEventListener('click',()=>{const span=sec.offsetHeight-innerHeight,top=scrollY+sec.getBoundingClientRect().top+k/(N-1)*span+(k===N-1?-2:2);scrollTo({top,behavior:RM?'auto':'smooth'})}));
})();

/* ---------- motion: GSAP + Lenis when the CDN delivers ---------- */
const g=window.gsap;
if(g&&window.ScrollTrigger&&!RM){
  g.registerPlugin(ScrollTrigger);
  g.timeline({defaults:{ease:'power4.out'}}).from('.rl-w',{yPercent:112,duration:1.25,stagger:.08}).from('.rlh p',{y:26,opacity:0,duration:.9},'-=.8');
  g.to('.rlh h1',{yPercent:-14,ease:'none',scrollTrigger:{trigger:'.rlh',start:'top top',end:'bottom top',scrub:true}});
  g.from('.rli h2',{y:40,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:'.rli',start:'top 75%',once:true}});
  $$('.rle-a').forEach(a=>g.from(a.children,{y:30,opacity:0,duration:.9,stagger:.08,ease:'power3.out',scrollTrigger:{trigger:a,start:'top 85%',once:true}}));
  if(FINE&&window.Lenis){const lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);g.ticker.add(t=>lenis.raf(t*1000));g.ticker.lagSmoothing(0)}
  addEventListener('load',()=>ScrollTrigger.refresh());
}
})();

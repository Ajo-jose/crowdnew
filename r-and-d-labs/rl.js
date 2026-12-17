/* R&D Labs: (1) hero pixel field that switches on one pixel at a time and cycles through the three product marks,
   (2) mosaic tiles that flip in to reveal the product image, (3) hover: the mark becomes a rotating 3D ASCII extrusion. */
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

/* ---------- 1 · HERO PIXEL FIELD ---------- */
(async()=>{
  const cv=$('.rlh-v canvas');if(!cv)return;const ctx=cv.getContext('2d'),G=40;
  const ms=(await Promise.all(MARKS.map(s=>mask(s,G,.14)))).filter(Boolean);if(!ms.length)return;
  const cells=Array.from({length:G*G},()=>({v:0,t:0,w:0,f:-9e9,p:0}));
  let k=0,next=0,mx=-9,my=-9,vis=true,raf=0,t0=performance.now();
  const fit=()=>{const w=Math.max(2,Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2)));if(cv.width!==w){cv.width=w;cv.height=w}};
  const target=(i,now)=>{const m=ms[i%ms.length].m;cells.forEach((c,j)=>{c.t=m[j];c.w=RM?0:now+Math.random()*2200})};
  const draw=now=>{
    fit();const W=cv.width,u=W/G,p=u*.78;ctx.clearRect(0,0,W,W);
    if(now>=next){target(k++,now);next=now+6200}
    let busy=false;
    for(let j=0;j<G*G;j++){const c=cells[j],cx=(j%G)*u+u/2,cy=Math.floor(j/G)*u+u/2;
      if(now>=c.w){if(c.t!==c.p){c.p=c.t;c.f=now}c.v+=(c.t-c.v)*(RM?1:.16)}if(Math.abs(c.t-c.v)>.01)busy=true;
      const dx=(j%G)-mx,dy=Math.floor(j/G)-my,near=Math.max(0,1-Math.hypot(dx,dy)/4.2);
      if(c.v<.02&&!near){ctx.fillStyle='rgba(255,255,255,.07)';const q=u*.12;ctx.fillRect(cx-q,cy-q,q*2,q*2);continue}
      const s=Math.max(c.v,near*.55),sz=p*(.15+.85*s)*(1+near*.22);
      const fl=Math.max(0,1-(now-c.f)/700);ctx.fillStyle=near>.05?`rgba(255,95,15,${.5+.5*near})`:fl>0?`rgb(255,${Math.round(95+160*(1-fl))},${Math.round(15+240*(1-fl))})`:'rgba(255,255,255,.92)';
      ctx.fillRect(cx-sz/2,cy-sz/2,sz,sz)}
    return busy};
  const loop=n=>{raf=0;if(!vis||document.hidden)return;draw(n-t0);raf=requestAnimationFrame(loop)};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf&&!RM)raf=requestAnimationFrame(loop)}).observe(cv);
  const hero=$('.rlh');
  if(FINE)hero.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*G-.5;my=(e.clientY-r.top)/r.height*G-.5});
  hero.addEventListener('pointerleave',()=>{mx=my=-9});
  if(RM){target(0,0);draw(1)}else raf=requestAnimationFrame(loop);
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
const extrude=async src=>{const n=96,mk=await mask(src,n,.04);if(!mk)return null;const m=mk.m,P=[],D=.16,LY=5;
  const at=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&m[y*n+x];
  let minx=n,maxx=0,miny=n,maxy=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y*n+x]){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  const cx=(minx+maxx)/2,cy=(miny+maxy)/2,S=Math.max(maxx-minx,maxy-miny)/2||1;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!m[y*n+x])continue;
    const X=(x-cx)/S,Y=-(y-cy)/S,l=!at(x-1,y),r=!at(x+1,y),u=!at(x,y-1),d=!at(x,y+1),edge=l||r||u||d;
    P.push(X,Y,D,0,0,1);P.push(X,Y,-D,0,0,-1);
    if(edge){let nx=(r?1:0)-(l?1:0),ny=(u?1:0)-(d?1:0);const q=Math.hypot(nx,ny)||1;nx/=q;ny/=q;
      for(let z=1;z<LY;z++)P.push(X,Y,-D+z*2*D/LY,nx,ny,0)}}
  return new Float32Array(P)};

class Tile{
  constructor(el){
    this.el=el;this.cv=$('canvas',el);this.cx=this.cv.getContext('2d');this.G=12;
    this.order=Array.from({length:this.G*this.G},(_,i)=>i).sort(()=>Math.random()-.5).map((c,i,a)=>a.indexOf(c)/(a.length-1));
    this.r=RM?1:0;this.a=0;this.aT=0;this.t0=performance.now();this.revT=null;this.vis=false;this.raf=0;
    Promise.all([getImg(el.dataset.bg),getImg(el.dataset.logo)]).then(([b,l])=>{this.bg=b;this.logo=l;this.ready=true;this.kick()});
    new ResizeObserver(()=>{this.size();this.kick()}).observe(el);
    new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;if(this.vis&&this.revT===null){this.revT=performance.now()}this.kick()},{threshold:.3}).observe(el);
    if(FINE){el.addEventListener('pointerenter',()=>this.hover(1));el.addEventListener('pointerleave',()=>this.hover(0))}
    else el.addEventListener('click',()=>this.hover(this.aT?0:1));
    this.pts=null;this.ptsP=extrude(el.dataset.logo).then(p=>{this.pts=p;this.kick()});
    this.COLS=56;this.ZB=null}
  size(){const w=Math.max(2,Math.round(this.el.clientWidth*Math.min(devicePixelRatio||1,2)));if(this.cv.width!==w){this.cv.width=w;this.cv.height=w}}
  hover(v){this.aT=v;if(RM){this.a=v;}this.kick()}
  kick(){if(!this.raf&&this.ready)this.raf=requestAnimationFrame(n=>this.frame(n))}
  frame(now){
    this.raf=0;this.size();const W=this.cv.width,c=this.cx,G=this.G,u=W/G;
    if(this.revT!==null&&this.r<1)this.r=RM?1:Math.min(1,(now-this.revT)/1700);
    this.a+=(this.aT-this.a)*(RM?1:.12);if(Math.abs(this.aT-this.a)<.005)this.a=this.aT;
    c.fillStyle='#0b0b0b';c.fillRect(0,0,W,W);
        /* mosaic: each tile of the image scales in at its own moment */
    if(this.bg){const bw=this.bg.naturalWidth,bh=this.bg.naturalHeight,ss=Math.min(bw,bh),ox=(bw-ss)/2,oy=(bh-ss)/2,iw=ss/G;
      for(let j=0;j<G*G;j++){const o=this.order[j],p=Math.max(0,Math.min(1,(this.r*1.35-o*.35)/.5));if(p<=0)continue;
        const e=1-Math.pow(1-p,3),cx=(j%G)*u,cy=Math.floor(j/G)*u,s=e,sz=u*s;
        c.globalAlpha=Math.min(1,p*3);c.drawImage(this.bg,ox+(j%G)*iw,oy+Math.floor(j/G)*iw,iw,iw,cx+(u-sz)/2,cy+(u-sz)/2,sz+.6,sz+.6)}
      c.globalAlpha=1;{const gr=c.createLinearGradient(0,0,0,W);gr.addColorStop(0,'rgba(11,11,11,.18)');gr.addColorStop(.5,'rgba(11,11,11,.42)');gr.addColorStop(1,'rgba(11,11,11,.18)');c.globalAlpha=Math.min(1,this.r*1.2);c.fillStyle=gr;c.fillRect(0,0,W,W);c.globalAlpha=1}if(this.a>.01){c.fillStyle=`rgba(11,11,11,${(.78*this.a).toFixed(3)})`;c.fillRect(0,0,W,W)}}
    /* sharp mark, fades out into the ASCII version on hover */
    if(this.logo&&this.r>.55){const k=Math.min(1,(this.r-.55)/.3),ar=this.logo.naturalWidth/this.logo.naturalHeight,lw=Math.min(W*.46,W*.46*ar),lh=lw/ar;
      c.globalAlpha=k*(1-this.a);c.drawImage(this.logo,(W-lw)/2,(W-lh)/2,lw,lh);c.globalAlpha=1}
    if(this.a>.01&&this.pts)this.ascii(now/1000,W);
    const going=(this.revT!==null&&this.r<1)||this.a!==this.aT||(this.a>.01&&!RM);
    if(going&&(this.vis||this.a>.01))this.raf=requestAnimationFrame(n=>this.frame(n));
  }
  ascii(t,W){
    const c=this.cx,COLS=this.COLS,ROWS=COLS,CW=W/COLS,P=this.pts;
    if(!this.ZB||this.ZB.length!==COLS*ROWS){this.ZB=new Float32Array(COLS*ROWS);this.LB=new Float32Array(COLS*ROWS);this.NB=new Float32Array(COLS*ROWS*2)}
    const ZB=this.ZB,LB=this.LB,NB=this.NB;ZB.fill(-1e9);LB.fill(-1);
    const yaw=RM?.45:.62*Math.sin(t*.9),pit=RM?.1:.14*Math.sin(t*.7+1),cT=Math.cos(yaw),sT=Math.sin(yaw),cP=Math.cos(pit),sP=Math.sin(pit),S=COLS*.5*.46;
    for(let i=0;i<P.length;i+=6){
      const x=P[i],y=P[i+1],z=P[i+2],nx=P[i+3],ny=P[i+4],nz=P[i+5];
      const X=x*cT+z*sT,Z=-x*sT+z*cT,NX=nx*cT+nz*sT,NZ=-nx*sT+nz*cT;
      const Y=y*cP-Z*sP,Z2=y*sP+Z*cP,NY=ny*cP-NZ*sP,NZ2=ny*sP+NZ*cP;
      const col=Math.floor(COLS/2+X*S),row=Math.floor(ROWS/2-Y*S);if(col<0||col>=COLS||row<0||row>=ROWS)continue;
      const id=row*COLS+col;if(Z2<=ZB[id])continue;ZB[id]=Z2;
      const d=Math.abs(NX*-.4+NY*.5+NZ2*.75);LB[id]=Math.min(1,.2+.8*d+.25*Math.pow(d,12));NB[id*2]=NX;NB[id*2+1]=NY}
    c.font=`600 ${Math.round(CW*1.15)}px ui-monospace,Menlo,Consolas,monospace`;c.textBaseline='top';
    for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++){const id=r*COLS+q,l=LB[id];if(l<0)continue;
      c.fillStyle=`rgba(244,244,244,${(this.a*(.3+.7*l)).toFixed(2)})`;c.fillText(glyph(l,NB[id*2],NB[id*2+1],q,r),q*CW,r*CW)}
  }
}
$$('.rlp-t').forEach(el=>new Tile(el));

/* ---------- motion: GSAP + Lenis when the CDN delivers ---------- */
const g=window.gsap;
if(g&&window.ScrollTrigger&&!RM){
  g.registerPlugin(ScrollTrigger);
  g.timeline({defaults:{ease:'power4.out'}}).from('.rl-w',{yPercent:112,duration:1.25,stagger:.08}).from('.rlh p',{y:26,opacity:0,duration:.9},'-=.8');
  g.to('.rlh h1',{yPercent:-14,ease:'none',scrollTrigger:{trigger:'.rlh',start:'top top',end:'bottom top',scrub:true}});
  g.from('.rli h2',{y:40,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:'.rli',start:'top 75%',once:true}});
  $$('.rlp-x').forEach(x=>g.from(x.children,{y:30,opacity:0,duration:.9,stagger:.08,ease:'power3.out',scrollTrigger:{trigger:x,start:'top 80%',once:true}}));
  $$('.rle-a').forEach(a=>g.from(a.children,{y:30,opacity:0,duration:.9,stagger:.08,ease:'power3.out',scrollTrigger:{trigger:a,start:'top 85%',once:true}}));
  if(FINE&&window.Lenis){const lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);g.ticker.add(t=>lenis.raf(t*1000));g.ticker.lagSmoothing(0)}
  addEventListener('load',()=>ScrollTrigger.refresh());
}
})();

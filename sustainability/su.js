/* Sustainability: (1) hero video rendered as ASCII on a curved screen that flattens and goes full-bleed on scroll,
   (2) pinned pillars (Venn) that step with scroll, (3) rotating ASCII rings on the certification cards and an ASCII globe on the guide. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const MONO='ui-monospace,Menlo,Consolas,monospace',RAMP=' .,:;-=+*#%@',GRN=[79,208,138];
const stacked=matchMedia('(max-width:900px)');

/* ---------- 1 · HERO ---------- */
(()=>{
  const sec=$('#suh'),cv=$('.suh-cv'),vid=$('.suh-v'),h1=$('.suh-t');if(!sec||!cv)return;
  const ctx=cv.getContext('2d'),sc=document.createElement('canvas'),sx=sc.getContext('2d',{willReadFrequently:true}),COLS=132;
  const poster=new Image();poster.src=vid.getAttribute('poster');
  let W=0,H=0,dpr=1,vis=false,raf=0,mx=-1e4,my=-1e4,smx=-1e4,smy=-1e4,ready=false;
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)};
  const src=()=>vid.readyState>=2&&vid.videoWidth?vid:(poster.complete&&poster.naturalWidth?poster:null);
  const draw=now=>{
    const s=src();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(!s)return;
    const span=sec.offsetHeight-innerHeight,p=stacked.matches?0:clamp(-sec.getBoundingClientRect().top/span),pe=sm(clamp(p/.85));
    const th=h1.offsetHeight,stk=stacked.matches;
    const rw=stk?W:lerp(W*.66,W,pe),rx=(W-rw)/2,ry=stk?0:lerp(84,0,pe),rb=stk?H:lerp(H-th-30,H,pe),rh=rb-ry;
    const cw=rw/COLS,fs=cw/.6,ch=fs*1.02,ROWS=Math.max(8,Math.round(rh/ch));
    if(sc.width!==COLS||sc.height!==ROWS){sc.width=COLS;sc.height=ROWS}
    const vw=s.videoWidth||s.naturalWidth,vh=s.videoHeight||s.naturalHeight,ar=rw/rh,va=vw/vh;let cx0=0,cy0=0,cw0=vw,ch0=vh;
    if(va>ar){cw0=vh*ar;cx0=(vw-cw0)/2}else{ch0=vw/ar;cy0=(vh-ch0)/2}
    sx.drawImage(s,cx0,cy0,cw0,ch0,0,0,COLS,ROWS);const d=sx.getImageData(0,0,COLS,ROWS).data;
    const k=.1*(1-pe),R=Math.min(rw,rh)*.16;ctx.font=`500 ${fs.toFixed(1)}px ${MONO}`;ctx.textBaseline='middle';ctx.textAlign='center';
    for(let j=0;j<ROWS;j++){const v=(j+.5)/ROWS*2-1;
      for(let i=0;i<COLS;i++){const o=(j*COLS+i)*4;let r=d[o],g=d[o+1],b=d[o+2],l=(.299*r+.587*g+.114*b)/255;
        const u=(i+.5)/COLS*2-1,X=rx+rw/2+u*(1-k*v*v)*rw/2,Y=ry+rh/2+v*(1-k*u*u)*rh/2;
        const dx=X-smx,dy=Y-smy,dd=dx*dx+dy*dy;if(dd<R*R){const f=1-Math.sqrt(dd)/R;l+=.55*f*f}
        l=Math.min(1,Math.pow(l,.78)*1.55);if(l<.07){ctx.fillStyle='rgba(79,208,138,.13)';ctx.fillText('.',X,Y);continue}
        const m=.4,cr=lerp(r,GRN[0],m)*1.2,cg=lerp(g,GRN[1],m)*1.2,cb=lerp(b,GRN[2],m)*1.2;
        ctx.fillStyle=`rgba(${Math.min(255,cr)|0},${Math.min(255,cg)|0},${Math.min(255,cb)|0},${(.3+.7*l).toFixed(2)})`;
        ctx.fillText(RAMP[Math.min(RAMP.length-1,Math.floor(l*RAMP.length))],X,Y)}}
    h1.style.opacity=stk?1:(1-clamp((pe-.45)/.4)).toFixed(3);h1.style.transform=`translate3d(0,${(pe*70).toFixed(1)}px,0)`;
  };
  const loop=now=>{raf=0;if(!vis||document.hidden)return;smx+=(mx-smx)*.2;smy+=(my-smy)*.2;draw(now);raf=requestAnimationFrame(loop)};
  const kick=()=>{if(!raf&&vis)raf=requestAnimationFrame(loop)};
  size();new ResizeObserver(()=>{size();draw()}).observe(cv);poster.onload=()=>draw();
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!RM)vid.play().catch(()=>{});else vid.pause();kick()},{rootMargin:'10% 0px'}).observe(sec);
  if(RM){vid.removeAttribute('autoplay');vid.pause()}
  if(FINE)sec.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(smx<-1e3){smx=mx;smy=my}});
  sec.addEventListener('pointerleave',()=>{mx=my=-1e4});
  if(RM)addEventListener('scroll',()=>draw(),{passive:true});
})();

/* ---------- 2 · PILLARS ---------- */
(()=>{
  const sec=$('#commitments');if(!sec)return;const bar=$('.suc-bar i'),els=$$('.su-vc,.su-vt,.suc-k li'),N=3;let cur=-1;
  const upd=()=>{if(stacked.matches)return;const span=sec.offsetHeight-innerHeight,p=clamp(-sec.getBoundingClientRect().top/span),i=Math.min(N-1,Math.floor(p*N));
    if(i!==cur){cur=i;els.forEach(e=>{const k=+e.dataset.i;e.classList.toggle('on',e.matches('.su-vc')?k<=i:k===i)})}bar.style.transform=`scaleX(${p.toFixed(3)})`};
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
})();

/* ---------- 3 · ASCII RINGS ---------- */
(()=>{
  const cvs=$$('.su-cv');if(!cvs.length)return;
  const GC=90,GR=45,COLS=108,ROWS=45,P=[{R1:1,R2:2,a:.9,b:.6,sa:.7,sb:.35},{R1:.72,R2:2.1,a:1.2,b:2.1,sa:-.55,sb:.3},{globe:1}];
  const rings=cvs.map(el=>{const cv=$('canvas',el),ctx=cv.getContext('2d'),k=P[+el.dataset.k]||P[0];
    const o={el,cv,ctx,k,boost:1,vis:false,t:0,last:0};
    const c=el.closest('.su-c');if(FINE&&c){c.addEventListener('pointerenter',()=>o.boost=3);c.addEventListener('pointerleave',()=>o.boost=1)}
    return o});
  const zb=new Float32Array(COLS*ROWS),lb=new Float32Array(COLS*ROWS);
  const globe=(o,now)=>{
    const dt=o.last?Math.min(.05,(now-o.last)/1000):0;o.last=now;o.t+=dt*(RM?0:o.boost)*.35;
    const W=Math.max(2,Math.round(o.el.clientWidth*Math.min(devicePixelRatio||1,2))),hh=Math.round(o.el.clientHeight*Math.min(devicePixelRatio||1,2));
    if(o.cv.width!==W||o.cv.height!==hh){o.cv.width=W;o.cv.height=hh}
    const c=o.ctx,cw=W/GC,ch=hh/GR;c.clearRect(0,0,W,hh);c.font=`600 ${Math.round(ch*1.05)}px ${MONO}`;c.textBaseline='middle';c.textAlign='center';
    for(let j=0;j<GR;j++)for(let i=0;i<GC;i++){
      const x=((i+.5)/GC-.5)*2*1.02,y=-((j+.5)/GR-.5)*2*1.02,r2=x*x+y*y;if(r2>1)continue;const z=Math.sqrt(1-r2),lat=Math.asin(y),lon=Math.atan2(x,z)+o.t;
      const land=Math.sin(2.6*lon+.5)*Math.cos(1.5*lat)+.7*Math.sin(4.7*lon-2.4*lat+1)+.5*Math.sin(7.9*lon+3.1*lat)+.3*Math.sin(11*lon-5*lat)>.85;
      const grid=(Math.abs((lon*57.3+360)%30)<1.1||Math.abs((lat*57.3+90)%30)<1.1);
      const L=clamp(z*.85+x*.25+.1);let ch2,a;
      if(land){ch2=RAMP[Math.min(RAMP.length-1,Math.floor(L*RAMP.length)+1)];a=.35+.65*L;c.fillStyle=`rgba(${GRN[0]},${GRN[1]},${GRN[2]},${a.toFixed(2)})`}
      else{ch2=grid?':':'.';a=(grid?.22:.14)+.2*L;c.fillStyle=`rgba(235,255,244,${a.toFixed(2)})`}
      c.fillText(ch2,(i+.5)*cw,(j+.5)*ch)}
  };
  const draw=(o,now)=>{
    if(o.k.globe)return globe(o,now);
    const dt=o.last?Math.min(.05,(now-o.last)/1000):0;o.last=now;o.t+=dt*(RM?0:o.boost);
    const W=Math.max(2,Math.round(o.el.clientWidth*Math.min(devicePixelRatio||1,2)));
    const hh=Math.round(o.el.clientHeight*Math.min(devicePixelRatio||1,2));
    if(o.cv.width!==W||o.cv.height!==hh){o.cv.width=W;o.cv.height=hh}
    const {R1,R2}=o.k,A=o.t*o.k.sa+o.k.a,B=o.t*o.k.sb+o.k.b,cA=Math.cos(A),sA=Math.sin(A),cB=Math.cos(B),sB=Math.sin(B);
    zb.fill(0);lb.fill(-2);const K2=5.5,K1=ROWS*K2*3/(8*(R1+R2));
    const kx=K1*(hh/ROWS)/(W/COLS);
    for(let th=0;th<6.283;th+=.07){const ct=Math.cos(th),st=Math.sin(th);
      for(let ph=0;ph<6.283;ph+=.03){const cp=Math.cos(ph),sp=Math.sin(ph),cx=R2+R1*ct,cy=R1*st;
        const x=cx*(cB*cp+sA*sB*sp)-cy*cA*sB,y=cx*(sB*cp-sA*cB*sp)+cy*cA*cB,z=K2+cA*cx*sp+cy*sA,oz=1/z;
        const xp=Math.floor(COLS/2+kx*oz*x*1.02),yp=Math.floor(ROWS/2-K1*oz*y*1.02);if(xp<0||xp>=COLS||yp<0||yp>=ROWS)continue;
        const L=cp*ct*sB-cA*ct*sp-sA*st+cB*(cA*st-ct*sA*sp),id=yp*COLS+xp;if(oz>zb[id]){zb[id]=oz;lb[id]=L}}}
    const c=o.ctx,cw=W/COLS,ch=hh/ROWS;c.clearRect(0,0,W,hh);c.font=`600 ${Math.round(ch*1.05)}px ${MONO}`;c.textBaseline='middle';c.textAlign='center';
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const L=lb[j*COLS+i];if(L<-1.5)continue;const l=clamp((L+.4)/1.8);
      c.fillStyle=l>.8?`rgba(235,255,244,${(.5+.5*l).toFixed(2)})`:`rgba(${GRN[0]},${GRN[1]},${GRN[2]},${(.25+.75*l).toFixed(2)})`;
      c.fillText(RAMP[Math.min(RAMP.length-1,Math.floor(l*RAMP.length))],(i+.5)*cw,(j+.5)*ch)}
  };
  let raf=0;const loop=n=>{raf=0;let any=false;rings.forEach(o=>{if(o.vis){any=true;draw(o,n)}});if(any&&!RM)raf=requestAnimationFrame(loop)};
  const io=new IntersectionObserver(es=>{es.forEach(e=>{const o=rings.find(r=>r.el===e.target);o.vis=e.isIntersecting;if(o.vis){o.last=0;draw(o,performance.now())}});if(!raf)raf=requestAnimationFrame(loop)},{rootMargin:'10% 0px'});
  rings.forEach(o=>io.observe(o.el));new ResizeObserver(()=>rings.forEach(o=>o.vis&&draw(o,performance.now()))).observe(document.body);
})();

/* ---------- motion ---------- */
const g=window.gsap;
if(g&&window.ScrollTrigger&&!RM){
  g.registerPlugin(ScrollTrigger);
  g.from('.su-w',{yPercent:112,duration:1.25,ease:'power4.out',stagger:.08,delay:.2});
  const up=(sel,trig)=>$$(sel).forEach(el=>g.from(el,{y:34,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:trig||el,start:'top 85%',once:true}}));
  up('.sue-h');up('.su-c');up('.sua-h');up('.sua-p');up('.sua-b');up('.sua-g');up('.sux h2');up('.sux-b');
  if(FINE&&window.Lenis){const lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);g.ticker.add(t=>lenis.raf(t*1000));g.ticker.lagSmoothing(0)}
  addEventListener('load',()=>ScrollTrigger.refresh());
}
})();

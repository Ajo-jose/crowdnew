/* Sustainability: (1) hero video shown as supplied,
   (2) three silver 3D ASCII objects for the pillars, (3) rotating ASCII rings on the certification cards and an ASCII globe on the guide. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const MONO='ui-monospace,Menlo,Consolas,monospace',RAMP=' .,:;-=+*#%@',GRN=[79,208,138];
const stacked=matchMedia('(max-width:900px)');

/* ---------- 1 · HERO: the supplied video, shown as is ---------- */
(()=>{const v=$('.suh-v');if(v&&RM){v.removeAttribute('autoplay');v.pause()}})();

/* ---------- 2 · PILLARS: silver 3D ASCII objects (light bulb, queen, wind turbine) ---------- */
(()=>{
  const els=$$('.suo-v');if(!els.length)return;
  const COLS=70,ROWS=56,SR=' .:-=+*#%@';
  const revolve=(rf,ys,nt,crown)=>{const P=[];for(let a=0;a<ys;a++){const y=-.92+1.87*a/(ys-1),e=.004,r0=rf(y),dr=(rf(y+e)-rf(y-e))/(2*e);
    for(let b=0;b<nt;b++){const t=6.2832*b/nt;let r=r0;if(crown&&y>.5)r*=1+crown*Math.max(0,Math.cos(8*t));
      const n=Math.hypot(1,dr),nx=Math.cos(t)/n,ny=-dr/n,nz=Math.sin(t)/n;P.push([r*Math.cos(t),y,r*Math.sin(t),nx,ny,nz])}}return P};
  const interp=(T)=>y=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const k=(y-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i-1][1]+(T[i][1]-T[i-1][1])*k*k*(3-2*k)}return T[T.length-1][1]};
  const bulb=revolve(y=>y<-.2?(y<-.9?0:.25+(y<-.5?.025*Math.sin(y*62):0)):Math.sqrt(Math.max(0,.36-(y-.35)**2)),220,120);
  const queen=revolve(interp([[-.92,.02],[-.9,.55],[-.8,.6],[-.7,.46],[-.5,.3],[-.1,.18],[.1,.2],[.2,.36],[.34,.3],[.5,.36],[.72,.56],[.86,.5],[.94,.1]]),240,120,.18);
  const tower=revolve(y=>y<-.92||y>.33?0:.075-.04*(y+.92)/1.25,120,48).concat(revolve(y=>Math.sqrt(Math.max(0,.0121-(y-.34)**2)),30,40).filter(p=>p[1]>.2));
  const turbine=t=>{const P=tower.slice(),hx=0,hy=.34,hz=.12;
    for(let bl=0;bl<3;bl++){const ang=t*1.1+bl*2.0944,ux=Math.cos(ang),uy=Math.sin(ang),vx=-uy,vy=ux;
      for(let q=0;q<46;q++){const s=q/45,w=.085*(1-.72*s)+.012,L=.06+.66*s;
        for(let k=0;k<14;k++){const f=6.2832*k/14,cf=Math.cos(f),sf=Math.sin(f);
          const nx=vx*cf/w,ny=vy*cf/w,nz=sf/.014,nn=Math.hypot(nx,ny,nz);
          P.push([hx+ux*L+vx*w*cf,hy+uy*L+vy*w*cf,hz+.014*sf,nx/nn,ny/nn,nz/nn])}}}
    for(let a=0;a<14;a++)for(let b=0;b<24;b++){const p=3.1416*a/13,t2=6.2832*b/24;P.push([hx+.07*Math.sin(p)*Math.cos(t2),hy+.07*Math.cos(p),hz+.07*Math.sin(p)*Math.sin(t2),Math.sin(p)*Math.cos(t2),Math.cos(p),Math.sin(p)*Math.sin(t2)])}
    return P};
  const objs=els.map(el=>({el,cv:$('canvas',el),ctx:$('canvas',el).getContext('2d'),m:el.dataset.m,vis:false,t:0,last:0}));
  const zb=new Float32Array(COLS*ROWS),lb=new Float32Array(COLS*ROWS),sb=new Float32Array(COLS*ROWS);
  const L0=(()=>{const l=[-.45,.55,.7],n=Math.hypot(...l);return l.map(v=>v/n)})();
  const draw=(o,now)=>{
    const dt=o.last?Math.min(.05,(now-o.last)/1000):0;o.last=now;o.t+=dt*(RM?0:1);
    const dp=Math.min(devicePixelRatio||1,2),W=Math.max(2,Math.round(o.el.clientWidth*dp)),H=Math.max(2,Math.round(o.el.clientHeight*dp));
    if(o.cv.width!==W||o.cv.height!==H){o.cv.width=W;o.cv.height=H}
    const turb=o.m==='turbine',pts=turb?turbine(o.t):o.m==='bulb'?bulb:queen,ry=turb?Math.sin(o.t*.5)*.45+.25:o.t*.6,cy=Math.cos(ry),sy=Math.sin(ry);
    const K=ROWS*.46,kx=(H/ROWS)/(W/COLS);zb.fill(-9);lb.fill(-1);sb.fill(0);
    for(let i=0;i<pts.length;i++){const p=pts[i],x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy,y=p[1],nx=p[3]*cy+p[5]*sy,nz=-p[3]*sy+p[5]*cy,ny=p[4];
      const xp=Math.round(COLS/2+x*K*kx),yp=Math.round(ROWS/2-y*K+1);if(xp<0||xp>=COLS||yp<0||yp>=ROWS)continue;
      const id=yp*COLS+xp;if(z>zb[id]){zb[id]=z;const d=nx*L0[0]+ny*L0[1]+nz*L0[2];lb[id]=Math.max(0,d);const h=Math.max(0,2*d*nz-L0[2]);sb[id]=Math.pow(h,24)}}
    const c=o.ctx,cw=W/COLS,ch=H/ROWS;c.clearRect(0,0,W,H);c.font=`600 ${Math.round(ch*1.05)}px ${MONO}`;c.textBaseline='middle';c.textAlign='center';
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const id=j*COLS+i;if(lb[id]<0)continue;const l=Math.min(1,lb[id]*.9+.12+sb[id]*.6);
      const g=150+105*l|0;c.fillStyle=`rgba(${g-8},${g},${Math.min(255,g+8)},${(.35+.65*l).toFixed(2)})`;
      c.fillText(SR[Math.min(SR.length-1,Math.floor(l*SR.length))],(i+.5)*cw,(j+.5)*ch)}
  };
  let raf=0;const loop=n=>{raf=0;let any=false;objs.forEach(o=>{if(o.vis){any=true;draw(o,n)}});if(any&&!RM)raf=requestAnimationFrame(loop)};
  const io=new IntersectionObserver(es=>{es.forEach(e=>{const o=objs.find(r=>r.el===e.target);o.vis=e.isIntersecting;if(o.vis){o.last=0;draw(o,performance.now())}});if(!raf)raf=requestAnimationFrame(loop)},{rootMargin:'10% 0px'});
  objs.forEach(o=>io.observe(o.el));new ResizeObserver(()=>objs.forEach(o=>o.vis&&draw(o,performance.now()))).observe(document.body);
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
  up('.suc-t');up('.suo');up('.sue-h');up('.su-c');up('.sua-h');up('.sua-p');up('.sua-b');up('.sua-g');up('.sux h2');up('.sux-b');
  if(FINE&&window.Lenis){const lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);g.ticker.add(t=>lenis.raf(t*1000));g.ticker.lagSmoothing(0)}
  addEventListener('load',()=>ScrollTrigger.refresh());
}
})();

/* Solution group template behaviour (Campaigns, Social Media, Digital).
   (1) silver ASCII icon in the hero (components/ascii-obj.js)
   (2) sticky rows: as the next row rises, the current photo closes from the bottom (GSAP scrub, clip-path only)
   (3) featured cases: the hovered row's image follows the cursor and reveals in pixels
   Plus the related-product cards' orange pixel fill (same as Solutions sectors and Worldwide offices).
   Reduced motion: still icon, no scrub, no follower. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

/* (1) hero icon */
const hv=$('.sgh-v');if(hv&&window.CrowdAscii)CrowdAscii.obj(hv,hv.dataset.shape||'megaphone',{cell:9});

/* related products: orange pixel fill on hover/focus */
$$('.sgp-a').forEach(a=>{const cv=document.createElement('canvas');cv.className='sgp-px';cv.setAttribute('aria-hidden','true');a.prepend(cv);const g=cv.getContext('2d');
  let p=0,tp=0,th=null,cw=0,ch=0,raf=0,lp=0;
  const fill=()=>{const dp=Math.min(devicePixelRatio||1,2),W=Math.round(a.clientWidth*dp),H=Math.round(a.clientHeight*dp),S=Math.round(14*dp);
    if(cv.width!==W||cv.height!==H||!th){cv.width=W;cv.height=H;cw=Math.ceil(W/S);ch=Math.ceil(H/S);th=new Float32Array(cw*ch);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)th[y*cw+x]=(1-y/ch)*.55+Math.random()*.45}
    g.clearRect(0,0,W,H);if(p<=0)return;g.fillStyle='#FF5F0F';const q=p*1.02;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(th[y*cw+x]<q)g.fillRect(x*S,y*S,S+1,S+1)};
  const loop=n=>{raf=0;const dt=lp?Math.min(.05,(n-lp)/1000):.016;lp=n;const sp=dt/.4;p=tp>p?Math.min(tp,p+sp):Math.max(tp,p-sp*1.4);fill();if(p!==tp)raf=requestAnimationFrame(loop);else lp=0};
  const go=v=>{tp=v;a.classList.toggle('on',!!v);if(RM){p=v;fill();return}if(!raf)raf=requestAnimationFrame(loop)};
  a.addEventListener('mouseenter',()=>go(1));a.addEventListener('mouseleave',()=>go(0));a.addEventListener('focus',()=>go(1));a.addEventListener('blur',()=>go(0));
  new ResizeObserver(()=>{th=null;if(p>0)fill()}).observe(a)});

/* (3) featured cases: cursor-follow image, revealed in pixel blocks */
const f=$('.sgc-f');
if(f&&FINE&&!RM){const cv=$('canvas',f),g=cv.getContext('2d'),imgs=new Map();let cur=null,p=0,tx=0,ty=0,x=0,y=0,raf=0,th=null,lp=0;
  const load=src=>{if(!imgs.has(src)){const im=new Image();im.src=src;imgs.set(src,im)}return imgs.get(src)};
  $$('.sgc-a').forEach(a=>load(a.dataset.img));
  const draw=()=>{const dp=Math.min(devicePixelRatio||1,2),W=Math.round(f.clientWidth*dp),H=Math.round(f.clientHeight*dp),S=Math.round(16*dp),cw=Math.ceil(W/S),ch=Math.ceil(H/S);
    if(cv.width!==W||cv.height!==H||!th||th.length!==cw*ch){cv.width=W;cv.height=H;th=new Float32Array(cw*ch);for(let i=0;i<th.length;i++)th[i]=Math.random()}
    g.clearRect(0,0,W,H);if(!cur||!cur.complete||!cur.naturalWidth)return;
    const s=Math.max(W/cur.naturalWidth,H/cur.naturalHeight),dw=cur.naturalWidth*s,dh=cur.naturalHeight*s,ox=(W-dw)/2,oy=(H-dh)/2;
    g.save();g.beginPath();for(let j=0;j<ch;j++)for(let i=0;i<cw;i++)if(th[j*cw+i]<p)g.rect(i*S,j*S,S,S);g.clip();g.drawImage(cur,ox,oy,dw,dh);g.restore()};
  const loop=n=>{raf=0;const dt=lp?Math.min(.05,(n-lp)/1000):.016;lp=n;x+=(tx-x)*.16;y+=(ty-y)*.16;
    f.style.transform=`translate3d(${x-f.offsetWidth/2}px,${y-f.offsetHeight/2}px,0)`;
    p=f.classList.contains('on')?Math.min(1,p+dt/.45):0;draw();
    if(f.classList.contains('on')||Math.abs(tx-x)>.5)raf=requestAnimationFrame(loop);else lp=0};
  const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  $$('.sgc-a').forEach(a=>{a.addEventListener('mouseenter',e=>{const im=load(a.dataset.img);if(cur!==im){cur=im;p=0;th=null}if(!f.classList.contains('on')){x=tx=e.clientX;y=ty=e.clientY}f.classList.add('on');go()});
    a.addEventListener('mouseleave',()=>{f.classList.remove('on');go()})});
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;if(f.classList.contains('on'))go()},{passive:true});
  addEventListener('scroll',()=>{if(f.classList.contains('on')&&!document.elementFromPoint(tx,ty)?.closest('.sgc-a'))f.classList.remove('on')},{passive:true})}

/* GSAP: Lenis + (2) the row stack */
const boot=()=>{const gs=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!gs||!ST)return false;gs.registerPlugin(ST);
  if(L&&!RM){const l=new L({lerp:.1});l.on('scroll',ST.update);gs.ticker.add(t=>l.raf(t*1000));gs.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();l.scrollTo(t,{offset:0})}))}
  const rows=$$('.sgr-i');
  /* the row whose top is at the top of the screen is "on": its photo comes to colour */
  rows.forEach(r=>ST.create({trigger:r,start:'top 60%',end:'bottom 40%',toggleClass:{targets:r,className:'on'}}));
  const mm=gs.matchMedia();
  mm.add('(min-width:901px) and (prefers-reduced-motion:no-preference)',()=>{
    rows.slice(0,-1).forEach((r,i)=>{const next=rows[i+1],m=$('.sgr-m',r),t=$('.sgr-t',r);
      gs.fromTo(m,{clipPath:'inset(0% 0% 0% 0%)'},{clipPath:'inset(0% 0% 100% 0%)',ease:'none',scrollTrigger:{trigger:next,start:'top bottom',end:'top top',scrub:true}});
      gs.fromTo(t,{opacity:1,y:0},{opacity:0,y:-40,ease:'none',scrollTrigger:{trigger:next,start:'top 60%',end:'top top',scrub:true}})});
  });
  mm.add('(max-width:900px) and (prefers-reduced-motion:no-preference)',()=>{
    rows.forEach(r=>gs.fromTo($('.sgr-m',r),{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:r,start:'top 80%',once:true}}));
  });
  if(!RM){
    [['.sgh-l li',.08],['.sgp-g li',.1],['.sgc-l li',.08]].forEach(([s,st])=>ST.batch(s,{start:'top 90%',once:true,onEnter:b=>gs.from(b,{y:28,opacity:0,duration:.8,stagger:st,ease:'power3.out',overwrite:true})}));
  }
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());
  return true};
let tries=0;(function w(){if(!boot()&&tries++<50)setTimeout(w,100)})();
})();

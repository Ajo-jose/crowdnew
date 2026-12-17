/* Team page: render roster, filter + search (FLIP reflow), flip bio, hero block-shape, GSAP/Lenis if available */
(()=>{
const D=window.TEAM;if(!D)return;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PLUS='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
const DL=Object.fromEntries(D.depts);
const SZ=['lg','md','sm'];

/* ---------- render ---------- */
const root=$('#tg-root');
root.innerHTML=D.tiers.map((title,t)=>{
  const ps=D.people.filter(p=>p.t===t);
  return `<section class="tg tg--${SZ[t]}" aria-label="${esc(title)}"><h2 class="tg-h d">${esc(title)}<small>${ps.length}</small></h2><ul>${ps.map(p=>`<li class="tc" data-d="${p.d}" data-q="${esc((p.n+' '+p.r+' '+DL[p.d]).toLowerCase())}">
<button class="tc-b" type="button" aria-expanded="false" aria-label="${esc(p.n)}, ${esc(p.r)}. Show bio">
<span class="tc-in"><span class="tc-f"><span class="tc-i"><img src="/a/${p.img}" alt="" width="480" height="480" loading="lazy" decoding="async"></span><span class="tc-t"><b>${esc(p.n)}</b><i>${esc(p.r)}</i><em class="tc-h">${PLUS}Show bio</em></span></span>
<span class="tc-k" aria-hidden="true"><span class="tc-bio">${esc(p.b)}</span><span class="tc-d">${DL[p.d]}</span><em class="tc-h">${PLUS}Close</em></span></span></button></li>`).join('')}</ul></section>`}).join('');
const cards=$$('.tc'),empty=$('.tl-empty'),cnt=$('#tfn'),dbox=$('.tf-d'),inp=$('.tf-s input');
dbox.innerHTML=[['all','All']].concat(D.depts).map(([k,l])=>`<button class="tf-b" type="button" data-k="${k}" aria-pressed="${k==='all'}">${l}<sup>${k==='all'?D.people.length:D.people.filter(p=>p.d===k).length}</sup></button>`).join('');

/* ---------- flip bio ---------- */
let open=null;
const setOpen=(li,on)=>{li.classList.toggle('on',on);const b=$('.tc-b',li);b.setAttribute('aria-expanded',on);$('.tc-k',li).setAttribute('aria-hidden',!on);
  b.setAttribute('aria-label',`${$('b',li).textContent}, ${$('i',li).textContent}. ${on?$('.tc-bio',li).textContent+' Close bio':'Show bio'}`)};
root.addEventListener('click',e=>{const li=e.target.closest('.tc');if(!li)return;const on=!li.classList.contains('on');if(open&&open!==li)setOpen(open,false);setOpen(li,on);open=on?li:null});
addEventListener('keydown',e=>{if(e.key==='Escape'&&open){const li=open;setOpen(li,false);open=null;$('.tc-b',li).focus()}});

/* ---------- filter + search ---------- */
let dept='all',q='',revealed=false;
const kill=()=>{if(window.ScrollTrigger&&!revealed){ScrollTrigger.getAll().forEach(s=>s.vars&&s.vars.id==='rev'&&s.kill());gsap.set(cards,{clearProps:'opacity,transform'})}revealed=true};
function apply(){
  if(open){setOpen(open,false);open=null}
  kill();
  const first=new Map(cards.filter(l=>!l.hidden).map(l=>[l,l.getBoundingClientRect()]));
  let n=0;cards.forEach(l=>{const ok=(dept==='all'||l.dataset.d===dept)&&(!q||l.dataset.q.includes(q));l.hidden=!ok;if(ok)n++});
  $$('.tg').forEach(g=>{const c=$$('.tc:not([hidden])',g).length;g.hidden=!c;$('small',g).textContent=c});
  empty.hidden=n>0;
  cnt.textContent=n===1?'1 person':n+' people';
  if(RM)return;
  let k=0;
  cards.filter(l=>!l.hidden).forEach(l=>{
    const r=l.getBoundingClientRect(),f=first.get(l);
    if(f){const dx=f.left-r.left,dy=f.top-r.top;if(dx||dy)l.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.7,.1,1)'})}
    else l.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:600,delay:Math.min(k++,12)*28,easing:'cubic-bezier(.2,.7,.1,1)',fill:'backwards'})});
}
dbox.addEventListener('click',e=>{const b=e.target.closest('.tf-b');if(!b)return;dept=b.dataset.k;$$('.tf-b',dbox).forEach(x=>x.setAttribute('aria-pressed',x===b));apply()});
let tm=0;inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{q=inp.value.trim().toLowerCase();apply()},120)});

/* ---------- hero: morphing shape of photo blocks ---------- */
(()=>{
  const cv=$('.th-v canvas');if(!cv)return;const ctx=cv.getContext('2d'),L=800,G=12,CELL=L/G;
  const F=Array.from({length:20},(_,i)=>{const im=new Image();im.src=`/a/face-p${String(i+1).padStart(2,'0')}-bw.jpg`;return{im,c:null}});
  const prep=f=>{const im=f.im,s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas');c.width=c.height=200;c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)*.2,s,s,0,0,200,200);f.c=c};
  const BL=[{r:.17,a:.5,b:.4,p:0,q:1.3},{r:.15,a:.34,b:.58,p:2,q:.4},{r:.18,a:.45,b:.49,p:4,q:2.6},{r:.14,a:.6,b:.31,p:1,q:3.5},{r:.12,a:.28,b:.66,p:3,q:5}];
  let mx=.5,my=.5,sx=.5,sy=.5,vis=true,raf=0,t0=performance.now();
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight},{passive:true});
  const draw=t=>{
    const w=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2));if(cv.width!==w){cv.width=w;cv.height=w}
    const k=cv.width/L;ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,L,L);
    F.forEach(f=>{if(!f.c&&f.im.complete&&f.im.naturalWidth)prep(f)});const rd=F.filter(f=>f.c);if(rd.length<8)return;
    sx+=(mx-sx)*.04;sy+=(my-sy)*.04;
    const cs=BL.map(b=>({x:.5+.27*Math.cos(t*b.a+b.p)+(sx-.5)*.1,y:.5+.27*Math.sin(t*b.b+b.q)+(sy-.5)*.1,r:b.r}));
    ctx.imageSmoothingQuality='high';
    for(let j=0;j<G;j++)for(let i=0;i<G;i++){
      const x=(i+.5)/G,y=(j+.5)/G;let f=0;for(const c of cs)f+=c.r*c.r/((x-c.x)**2+(y-c.y)**2+1e-4);
      if(f<1)continue;const sc=Math.min(1,(f-1)*3),sz=(CELL-6)*sc,cx=i*CELL+CELL/2,cy=j*CELL+CELL/2;
      if(f<1.3&&Math.sin(t*3+i*12.9+j*7.7)>.6){ctx.fillStyle='#ff5f0f';ctx.fillRect(cx-sz/2,cy-sz/2,sz,sz);continue}
      const kk=((i*7+j*13+i*j)+Math.floor(t*.3+(i*3+j*5)%7))%rd.length;ctx.drawImage(rd[kk].c,0,0,200,200,cx-sz/2,cy-sz/2,sz,sz)}
  };
  const loop=n=>{raf=0;if(!vis||document.hidden)return;draw((n-t0)/1000);raf=requestAnimationFrame(loop)};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf&&!RM)raf=requestAnimationFrame(loop)}).observe(cv);
  if(RM)F.forEach(f=>f.im.addEventListener('load',()=>draw(4)));else raf=requestAnimationFrame(loop);
})();

/* ---------- motion: GSAP + Lenis when the CDN delivers; everything works without ---------- */
const g=window.gsap;
if(g&&window.ScrollTrigger&&!RM){
  g.registerPlugin(ScrollTrigger);
  const tl=g.timeline({defaults:{ease:'power4.out'}});
  tl.from('.th-w',{yPercent:112,duration:1.25,stagger:.08}).from('.th p',{y:26,opacity:0,duration:.9},'-=.8').from('.th-v',{opacity:0,scale:.9,duration:1.5},'-=1.2');
  g.to('.th-v',{yPercent:-10,ease:'none',scrollTrigger:{trigger:'.th',start:'top top',end:'bottom top',scrub:true}});
  g.to('.th h1',{yPercent:-14,ease:'none',scrollTrigger:{trigger:'.th',start:'top top',end:'bottom top',scrub:true}});
  g.set(cards,{opacity:0,y:34});
  ScrollTrigger.batch(cards,{id:'rev',start:'top 94%',once:true,onEnter:b=>g.to(b,{opacity:1,y:0,duration:.9,stagger:.06,ease:'power3.out',overwrite:true,clearProps:'opacity,transform'})});
  $$('.tg-h').forEach(h=>g.from(h,{y:30,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 92%',once:true}}));
  $$('.tcta h2 span').forEach((s,i)=>g.from(s.firstElementChild,{yPercent:110,duration:1.1,ease:'power4.out',delay:i*.08,scrollTrigger:{trigger:'.tcta',start:'top 70%',once:true}}));
  g.from('.tcta-a',{y:20,opacity:0,duration:.8,delay:.3,scrollTrigger:{trigger:'.tcta',start:'top 60%',once:true}});
  if(FINE&&window.Lenis){const lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);g.ticker.add(t=>lenis.raf(t*1000));g.ticker.lagSmoothing(0)}
  addEventListener('load',()=>ScrollTrigger.refresh());
}
})();

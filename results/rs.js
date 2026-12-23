/* Results page behaviour.
   (1) Hero collage: on desktop the stage pins while the side images drift out and the centre image grows to fill the screen.
   (2) Case chapters: pinned horizontal track on desktop; each image opens and its number counts up as the chapter arrives.
   (3) Numbers: count-ups, with the sticky ASCII object changing shape per number.
   Sector tags highlight matching chapters. Reduced motion: static layout, final numbers, still shapes. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=(v,s)=>Math.round(v).toLocaleString('en-US')+(s||'');

/* sector tags: highlight, never hide */
const tags=$$('.rst-l .pill'),cases=$$('.rsc-p'),msg=$('.rst-m');
tags.forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.sec;
  tags.forEach(t=>{const on=t===b;t.classList.toggle('on',on);t.setAttribute('aria-pressed',String(on))});
  let n=0;cases.forEach(c=>{const hit=s==='all'||c.dataset.sec===s;c.classList.toggle('dim',!hit);if(hit)n++});
  msg.textContent=s==='all'?'':n?`${n} featured ${n>1?'cases':'case'} in ${b.textContent}.`:`No featured case in ${b.textContent} yet. All work stays visible below.`;
  if(s==='all')cases.forEach(c=>c.classList.remove('dim'))}));

/* numbers: the object takes a new shape for each count (rings, rocket, bars) */
const box=$('.rsn-v'),items=$$('.rsn-i'),SHAPE=[0,2,3];
let ob=null;if(box&&window.CrowdAscii)ob=CrowdAscii.steps(box,{cell:9});
let cur=-1;const act=i=>{if(i===cur)return;cur=i;ob&&ob.to(SHAPE[i]);items.forEach((x,k)=>x.classList.toggle('on',k===i))};act(0);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)act(items.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'});items.forEach(x=>io.observe(x));

const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!g||!ST)return false;g.registerPlugin(ST);
  if(L&&!RM){const l=new L({lerp:.1});l.on('scroll',ST.update);g.ticker.add(t=>l.raf(t*1000));g.ticker.lagSmoothing(0)}
  const count=(el,o)=>{const n=+el.dataset.n,s=el.dataset.s||'%',v={v:0};el.textContent=fmt(0,s);
    ST.create({...o,once:true,onEnter:()=>g.to(v,{v:n,duration:1.4,ease:'power2.out',onUpdate:()=>el.textContent=fmt(v.v,s)})})};
  if(RM){addEventListener('load',()=>ST.refresh());return true}
  const mm=g.matchMedia();

  mm.add('(min-width:901px)',()=>{
    /* (1) hero collage */
    const st=$('.rsh-c'),c0=$('.rsh-i0'),side=$$('.rsh-i:not(.rsh-i0)');
    const cover=()=>{const r=st.getBoundingClientRect(),w=c0.offsetWidth,h=c0.offsetHeight;return Math.max(r.width/w,r.height/h)*1.02};
    const tl=g.timeline({scrollTrigger:{trigger:st,pin:true,start:'top top',end:'+=110%',scrub:.6,invalidateOnRefresh:true}});
    tl.to(c0,{scale:cover,ease:'power1.inOut',duration:1},0);
    side.forEach(el=>{const r=st.getBoundingClientRect(),b=el.getBoundingClientRect(),dx=(b.left+b.width/2)-(r.left+r.width/2),dy=(b.top+b.height/2)-(r.top+r.height/2);
      tl.to(el,{x:dx*1.4,y:dy*1.4,scale:.8,opacity:0,ease:'power1.in',duration:.8},0)});

    /* (2) case chapters: horizontal track */
    const sec=$('.rsc'),tr=$('.rsc-track'),dist=()=>tr.scrollWidth-innerWidth;
    const tw=g.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:sec,pin:true,scrub:.6,start:'top top',end:()=>'+='+dist(),invalidateOnRefresh:true,onUpdate:s=>g.set('.rsc-bar i',{scaleX:s.progress})}});
    cases.forEach((p,i)=>{const m=$('.rsc-m',p),s=$('.rsc-s',p),o=i?{containerAnimation:tw,start:'left 60%',end:'left 10%'}:{start:'top 70%',end:'top top'};
      g.fromTo(m,{clipPath:'inset(10% 30% 10% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:p,scrub:true,...o}});
      g.fromTo($('img',m),{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:p,scrub:true,...o}});
      g.fromTo(s,{yPercent:30,opacity:0},{yPercent:0,opacity:1,ease:'none',scrollTrigger:{trigger:p,scrub:true,...o}});
      count($('.rsc-n',p),i?{trigger:p,containerAnimation:tw,start:'left 55%'}:{trigger:p,start:'top 40%'})});
    return()=>{}});

  mm.add('(max-width:900px)',()=>{
    g.from('.rsh-i',{opacity:0,y:30,duration:.9,stagger:.06,ease:'power3.out',delay:.2});
    cases.forEach(p=>{g.fromTo($('.rsc-m',p),{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 85%',once:true}});
      count($('.rsc-n',p),{trigger:p,start:'top 75%'})})});

  $$('.rsn-n').forEach(e=>count(e,{trigger:e,start:'top 85%'}));
  ST.batch('.rst-l li',{start:'top 92%',once:true,onEnter:b=>g.from(b,{y:20,opacity:0,duration:.6,stagger:.05,ease:'power3.out',overwrite:true})});
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());
  return true};
let tries=0;(function w(){if(!boot()&&tries++<50)setTimeout(w,100)})();
})();

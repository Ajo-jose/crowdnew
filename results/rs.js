/* Results page behaviour.
   (1) Hero collage: on desktop the stage pins while the side images drift out and the centre image grows to fill the screen.
   (2) Projects: on desktop the section pins with the sector links on top; scrolling moves the projects sideways, each image opening as it arrives.
   (3) Numbers: count-ups in ruled rows.
   Sector links go to the sector pages. Reduced motion: static layout, final numbers, still shapes. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=(v,s,d)=>(d?v.toFixed(1):Math.round(v).toLocaleString('en-US'))+(s||'');

const cases=$$('.rsw-p');

const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!g||!ST)return false;g.registerPlugin(ST);
  let l=null;if(L&&!RM){l=new L({lerp:.1});l.on('scroll',ST.update);g.ticker.add(t=>l.raf(t*1000));g.ticker.lagSmoothing(0)}
  const tick=el=>{const n=+el.dataset.n,s=el.dataset.s||'%',d=!Number.isInteger(n),v={v:0};g.killTweensOf(el);g.to(v,{v:n,duration:1.3,ease:'power2.out',onUpdate:()=>el.textContent=fmt(v.v,s,d)})};
  const count=(el,o)=>{el.textContent=fmt(0,el.dataset.s||'%',!Number.isInteger(+el.dataset.n));ST.create({...o,once:true,onEnter:()=>tick(el)})};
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

    return()=>{}});

  mm.add('(min-width:1101px)',()=>{
    /* (2) projects: sideways track under the pinned sector bar */
    const sec=$('.rsw'),tr=$('.rsw-tr');sec.classList.add('is-pin');
    /* panels are sized to the visible width (no scrollbar), so every step is exactly one screen */
    const vw=()=>sec.style.setProperty('--vw',document.documentElement.clientWidth+'px');vw();ST.addEventListener('refreshInit',vw);
    const dist=()=>Math.max(0,tr.scrollWidth-document.documentElement.clientWidth);
    const tw=g.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:sec,pin:true,scrub:.6,start:'top top',end:()=>'+='+dist(),invalidateOnRefresh:true,onUpdate:s=>g.set('.rsw-bar i',{scaleX:s.progress})}});
    cases.forEach((p,i)=>{const v=$('.rsw-v',p),o=i?{containerAnimation:tw,start:'left 85%',end:'left 35%'}:{start:'top 60%',end:'top top'};
      g.fromTo(v,{clipPath:'inset(8% 26% 8% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:p,scrub:true,...o}});
      g.fromTo($('.rsw-m img',v),{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:p,scrub:true,...o}});
      const m2=$('.rsw-m2',v);if(m2)g.fromTo(m2,{yPercent:35,opacity:0},{yPercent:0,opacity:1,ease:'none',scrollTrigger:{trigger:p,scrub:true,...o}});
      /* the project nearest the middle is lit; its stats count up the first time */
      if(!i)p.classList.add('on');
      ST.create({trigger:p,containerAnimation:tw,start:i?'left 62%':'left 100%',end:'right 38%',onToggle:t=>p.classList.toggle('on',t.isActive||(!i&&t.progress===0))});
      $$('.rsw-n',p).forEach(e=>count(e,i?{trigger:p,containerAnimation:tw,start:'left 60%'}:{trigger:p,start:'top 50%'}))});
    return()=>{sec.classList.remove('is-pin');ST.removeEventListener('refreshInit',vw);sec.style.removeProperty('--vw')}});

  mm.add('(max-width:1100px)',()=>{
    cases.forEach(p=>{g.fromTo($('.rsw-v',p),{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 85%',once:true}});
      $$('.rsw-n',p).forEach(e=>count(e,{trigger:p,start:'top 70%'}))})});

  $$('.rsn-n').forEach(e=>count(e,{trigger:e,start:'top 85%'}));
  ST.batch('.rst-l li',{start:'top 92%',once:true,onEnter:b=>g.from(b,{y:20,opacity:0,duration:.6,stagger:.05,ease:'power3.out',overwrite:true})});
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());
  return true};
let tries=0;(function w(){if(!boot()&&tries++<50)setTimeout(w,100)})();
})();

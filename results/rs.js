/* Results page behaviour.
   (1) Hero collage: on desktop the stage pins while the side images drift out and the centre image grows to fill the screen.
   (2) Projects: split screen on desktop. The section pins; scrolling moves the gallery on the right and slides the matching project in on the left.
   (3) Numbers: count-ups, with the sticky ASCII object changing shape per number.
   Sector tags dim the other projects and jump to the first match. Reduced motion: static layout, final numbers, still shapes. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=(v,s,d)=>(d?v.toFixed(1):Math.round(v).toLocaleString('en-US'))+(s||'');

/* sector tags: dim the rest (nothing is hidden); on desktop, jump to the first match */
const tags=$$('.rst-l .pill'),cases=$$('.rsw-p'),thumbs=$$('.rsw-g'),msg=$('.rst-m');let goTo=null;
tags.forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.sec;
  tags.forEach(t=>{const on=t===b;t.classList.toggle('on',on);t.setAttribute('aria-pressed',String(on))});
  let n=0,first=-1;cases.forEach((c,i)=>{const hit=s==='all'||c.dataset.sec===s;c.classList.toggle('dim',!hit);thumbs[i]?.classList.toggle('dim',!hit);if(hit){n++;if(first<0)first=i}});
  msg.textContent=s==='all'?'':n?`${n} ${n>1?'projects':'project'} in ${b.textContent}.`:`No projects in ${b.textContent} yet. All work stays visible below.`;
  if(first>=0&&goTo)goTo(first)}));
thumbs.forEach((t,i)=>t.addEventListener('click',()=>goTo&&goTo(i)));

/* numbers: the object takes a new shape for each count (rings, rocket, bars) */
const box=$('.rsn-v'),items=$$('.rsn-i'),SHAPE=[0,2,3];
let ob=null;if(box&&window.CrowdAscii)ob=CrowdAscii.steps(box,{cell:9});
let cur=-1;const act=i=>{if(i===cur)return;cur=i;ob&&ob.to(SHAPE[i]);items.forEach((x,k)=>x.classList.toggle('on',k===i))};act(0);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)act(items.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'});items.forEach(x=>io.observe(x));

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
    /* (2) projects: pinned split screen (desktop only; tablet and phone get the vertical list) */
    const sec=$('.rsw'),tr=$('.rsw-tr'),rcol=$('.rsw-r'),N=cases.length;sec.classList.add('is-pin');
    let act=-1;
    const show=(i,dir,quiet)=>{if(i===act)return;const prev=cases[act];act=i;const nx=cases[i];
      cases.forEach((c,k)=>{c.inert=k!==i;c.style.zIndex=k===i?2:1});thumbs.forEach((t,k)=>{t.classList.toggle('on',k===i);t.setAttribute('aria-current',k===i?'true':'false')});
      nx.classList.add('on');g.set(nx,{xPercent:0,opacity:1});
      if(prev){const pv=$('.rsw-v',prev),pt=$$('.rsw-k,.rsw-h,.rsw-t,.rsw-d,.rsw-s li,.rsw-sv,.pill',prev);g.killTweensOf([prev,pv,...pt]);
        /* outgoing: its text clears first, then its image slides away under the incoming one */
        g.to(pt,{x:-40*dir,opacity:0,duration:.3,stagger:.015,ease:'power2.in'});
        g.to(pv,{xPercent:-22*dir,duration:.9,ease:'power3.inOut',onComplete:()=>{if(prev!==cases[act]){prev.classList.remove('on');g.set([pv,...pt],{clearProps:'transform,opacity'})}}})}
      const v=$('.rsw-v',nx),txt=$$('.rsw-k,.rsw-h,.rsw-t,.rsw-d,.rsw-s li,.rsw-sv,.pill',nx);
      g.killTweensOf([v,$('.rsw-m img',v),$('.rsw-m2',v),...txt]);g.set(v,{xPercent:0});
      if(quiet){g.set([v,...txt],{clearProps:'all'})}else{
        g.fromTo(v,{clipPath:dir>0?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.95,ease:'power3.inOut'});
        g.fromTo($('.rsw-m img',v),{scale:1.14,xPercent:8*dir},{scale:1,xPercent:0,duration:1.2,ease:'power3.out'});
        g.fromTo($('.rsw-m2',v),{yPercent:40,opacity:0},{yPercent:0,opacity:1,duration:.8,delay:.35,ease:'power3.out'});
        g.fromTo(txt,{x:48*dir,opacity:0},{x:0,opacity:1,duration:.7,stagger:.05,delay:.35,ease:'power3.out'})}
      $$('.rsw-n',nx).forEach(tick)};
    const mid=k=>{const t=thumbs[k].parentElement;return t.offsetTop+t.offsetHeight/2};
    const yTo=g.quickTo(tr,'y',{duration:.7,ease:'power3.out'});
    /* the gallery glides so the active thumbnail sits in the middle of the column */
    const place=()=>{if(act>=0)yTo(rcol.clientHeight/2-mid(act))};
    const pst=ST.create({trigger:sec,pin:true,start:'top top',end:()=>'+='+Math.round((N-1)*innerHeight*.85),invalidateOnRefresh:true,
      onUpdate:s=>{const i=Math.min(N-1,Math.round(s.progress*(N-1)));if(i!==act){show(i,i>act?1:-1);place()}g.set('.rsw-bar i',{scaleX:s.progress})},
      onRefresh:()=>place()});
    show(0,1,true);g.set(tr,{y:rcol.clientHeight/2-mid(0)});
    goTo=i=>{const y=pst.start+(pst.end-pst.start)*(i/(N-1))+2;l?l.scrollTo(y,{duration:1.2}):scrollTo({top:y,behavior:'smooth'})};
    return()=>{sec.classList.remove('is-pin');goTo=null;cases.forEach(c=>{c.inert=false;c.classList.remove('on');c.style.zIndex=''})}});

  mm.add('(max-width:900px)',()=>{
    g.from('.rsh-i',{opacity:0,y:30,duration:.9,stagger:.06,ease:'power3.out',delay:.2});
});

  mm.add('(max-width:1100px)',()=>{
    cases.forEach(p=>{g.fromTo($('.rsw-v',p),{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 85%',once:true}});
      $$('.rsw-n',p).forEach(e=>count(e,{trigger:p,start:'top 70%'}))})});

  $$('.rsn-n').forEach(e=>count(e,{trigger:e,start:'top 85%'}));
  ST.batch('.rst-l li',{start:'top 92%',once:true,onEnter:b=>g.from(b,{y:20,opacity:0,duration:.6,stagger:.05,ease:'power3.out',overwrite:true})});
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());
  return true};
let tries=0;(function w(){if(!boot()&&tries++<50)setTimeout(w,100)})();
})();

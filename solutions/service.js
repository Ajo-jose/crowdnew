/* Service page template behaviour (all 9 service pages). group.js already runs the tool cards' pixel fill and the cursor-follow case images.
   Here: (1) the hero photo opens from a framed crop to full width on scroll, (2) the capabilities accordion,
   (3) the sticky ASCII process shapes, (4) the FAQ bubbles (same pattern as Solutions and Our Crowd).
   Reduced motion: photo shown full, no scrub, still shapes. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

/* capabilities: one open at a time; hover opens on desktop, click or tap toggles */
const items=$$('.svk-i');
const open=(li,force)=>{const on=force??!li.classList.contains('on');items.forEach(x=>{const o=x===li&&on;x.classList.toggle('on',o);$('.svk-b',x).setAttribute('aria-expanded',String(o))})};
items.forEach(li=>{const b=$('.svk-b',li);b.addEventListener('click',()=>open(li));if(FINE)li.addEventListener('mouseenter',()=>open(li,true))});

/* how we work: the sticky object morphs into the step in the middle of the screen */
const box=$('.svw-v');
if(box&&window.CrowdAscii){const ob=CrowdAscii.steps(box,{cell:9}),steps=$$('.svw-s'),num=$('.svw-k b');let cur=-1;
  const act=i=>{if(i===cur)return;cur=i;ob.to(i);steps.forEach((s,k)=>s.classList.toggle('on',k===i));if(num)num.textContent='0'+(i+1)};act(0);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)act(steps.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'});steps.forEach(s=>io.observe(s))}

/* FAQ: questions as pills, answers as orange bubbles; the first opens when the section comes into view */
const fq=$('#svfq');
if(fq){let QA=[];try{QA=JSON.parse(fq.dataset.faq||'[]')}catch(e){}
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  fq.innerHTML=QA.map((x,i)=>`<button type="button" class="q" id="svq${i}" aria-expanded="false" aria-controls="sva${i}" role="listitem">${esc(x[0])}</button><div class="a" id="sva${i}" role="region" aria-labelledby="svq${i}"><div><p>${esc(x[1])}</p><img src="/our-crowd/a-mark.svg" alt=""></div></div>`).join('');
  const show=i=>$$('.q',fq).forEach((b,k)=>{const on=k===i&&b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(on));$('#sva'+k).classList.toggle('open',on)});
  fq.addEventListener('click',e=>{const b=e.target.closest('.q');if(b)show(+b.id.slice(3))});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){setTimeout(()=>show(0),350);o.disconnect()}},{threshold:.4}).observe(fq)}

/* GSAP: the hero photo opens on scroll (desktop and tablet) */
const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger;if(!g||!ST)return false;g.registerPlugin(ST);
  const m=$('.svh-m');
  if(m&&!RM){const mm=g.matchMedia();
    mm.add('(min-width:901px)',()=>{
      g.fromTo(m,{clipPath:'inset(0% 18% 0% 18%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:m,start:'top 90%',end:'top 15%',scrub:true}});
      g.fromTo($('img',m),{scale:1.18},{scale:1,ease:'none',scrollTrigger:{trigger:m,start:'top 90%',end:'bottom top',scrub:true}})});
    mm.add('(max-width:900px)',()=>{g.fromTo(m,{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:m,start:'top 85%',once:true}})})}
  if(!RM)[['.svk-i',.08],['.sva-t li',.05],['.svt-pl li',.05]].forEach(([s,st])=>ST.batch(s,{start:'top 90%',once:true,onEnter:b=>g.from(b,{y:24,opacity:0,duration:.7,stagger:st,ease:'power3.out',overwrite:true})}));
  return true};
let tries=0;(function w(){if(!boot()&&tries++<50)setTimeout(w,100)})();
})();

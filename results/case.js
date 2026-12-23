/* Case study behaviour (desktop and phone):
   (1) images open from the bottom as they scroll in; (2) the film grows from a framed crop to full width and plays only while visible;
   (3) the result numbers count up. Other-project cards rise in. Reduced motion: no smoothing, static images, final numbers, film paused. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=(v,s,d)=>(d?v.toFixed(1):Math.round(v).toLocaleString('en-US'))+(s||'');
const vid=document.querySelector('.csv-v');
if(vid&&!RM)new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){vid.play?.().catch(()=>{})}else vid.pause?.()}),{threshold:.25}).observe(vid);
const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!g||!ST)return false;g.registerPlugin(ST);
  if(RM)return true;
  if(L){const l=new L({lerp:.1});window.crowdLenis=l;l.on('scroll',ST.update);g.ticker.add(t=>l.raf(t*1000));g.ticker.lagSmoothing(0)}
  $$('.csi-f').forEach((f,i)=>{g.fromTo(f,{clipPath:'inset(18% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:f,start:'top 95%',end:'top 45%',scrub:true}});
    g.fromTo(f.querySelector('img'),{scale:1.18},{scale:1,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}})});
  if(vid)g.fromTo(vid,{clipPath:'inset(0% 10% 0% 10%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:vid,start:'top 90%',end:'top 20%',scrub:true}});
  $$('.csn-n').forEach(el=>{const n=+el.dataset.n,s=el.dataset.s||'',d=!Number.isInteger(n),v={v:0};el.textContent=fmt(0,s,d);
    ST.create({trigger:el,start:'top 85%',once:true,onEnter:()=>g.to(v,{v:n,duration:1.4,ease:'power2.out',onUpdate:()=>el.textContent=fmt(v.v,s,d)})})});
  ST.batch('.cso-l li',{start:'top 88%',once:true,onEnter:b=>g.from(b,{y:50,opacity:0,duration:.9,stagger:.12,ease:'power3.out'})});
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());return true};
let t=0;(function w(){if(!boot()&&t++<50)setTimeout(w,100)})();
})();

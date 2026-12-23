/* Sector page behaviour: Lenis (shared as window.crowdLenis for the split-show jumps), other-case cards rise in, proof count-ups.
   The featured split screen runs itself (/components/split-show.js). Reduced motion: no smoothing, final numbers. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=(v,s,d)=>(d?v.toFixed(1):Math.round(v).toLocaleString('en-US'))+(s||'');
const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!g||!ST)return false;g.registerPlugin(ST);
  if(RM)return true;
  if(L){const l=new L({lerp:.1});window.crowdLenis=l;l.on('scroll',ST.update);g.ticker.add(t=>l.raf(t*1000));g.ticker.lagSmoothing(0)}
  ST.batch('.spo-l li',{start:'top 88%',once:true,onEnter:b=>g.from(b,{y:50,opacity:0,duration:.9,stagger:.12,ease:'power3.out'})});
  document.querySelectorAll('.spp-n').forEach(el=>{const n=+el.dataset.n,s=el.dataset.s||'',d=!Number.isInteger(n),v={v:0};el.textContent=fmt(0,s,d);
    ST.create({trigger:el,start:'top 85%',once:true,onEnter:()=>g.to(v,{v:n,duration:1.4,ease:'power2.out',onUpdate:()=>el.textContent=fmt(v.v,s,d)})})});
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());return true};
let t=0;(function w(){if(!boot()&&t++<50)setTimeout(w,100)})();
})();

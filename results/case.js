/* Case study behaviour: Lenis (shared as window.crowdLenis for the split-show jumps), hero result count-up,
   hero photo opening from a framed crop to full width on scroll. The approach split screen runs itself (/components/split-show.js).
   Reduced motion: no smoothing, final number, static photo. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!g||!ST)return false;g.registerPlugin(ST);
  if(RM)return true;
  if(L){const l=new L({lerp:.1});window.crowdLenis=l;l.on('scroll',ST.update);g.ticker.add(t=>l.raf(t*1000));g.ticker.lagSmoothing(0)}
  const n=document.querySelector('.csh-n');if(n){const to=+n.dataset.n,s=n.dataset.s||'',v={v:0};n.textContent='0'+s;
    g.to(v,{v:to,duration:1.6,delay:.5,ease:'power2.out',onUpdate:()=>n.textContent=Math.round(v.v)+s})}
  const m=document.querySelector('.csh-m');
  if(m){g.fromTo(m,{clipPath:'inset(0% 12% 0% 12%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:m,start:'top 90%',end:'top 15%',scrub:true}});
    g.fromTo(m.querySelector('img'),{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:m,start:'top 90%',end:'bottom top',scrub:true}})}
  addEventListener('load',()=>ST.refresh());document.fonts?.ready.then(()=>ST.refresh());return true};
let t=0;(function w(){if(!boot()&&t++<50)setTimeout(w,100)})();
})();

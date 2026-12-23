/* Split-screen showcase (shared, see split-show.css). Auto-starts every section.ssw once GSAP + ScrollTrigger are on the page.
   Desktop (>1100px, motion allowed): pins the section; each scroll step activates the next item. The left side slides the item in
   (image wipe, text stagger, stats count up) and the right-hand gallery glides so the active thumbnail sits in the middle.
   Thumbnails are buttons that jump to their item. Tablet/phone and reduced motion: vertical list; stats count up as they scroll in.
   Uses window.crowdLenis for smooth jumps when the page has one. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=(v,s,d)=>(d?v.toFixed(1):Math.round(v).toLocaleString('en-US'))+(s||'');
const TXT='.ssw-k,.ssw-h,.ssw-t,.ssw-d,.ssw-s li,.ssw-sv,.ssw-c .pill';

function setup(sec,g,ST){
  const items=$$('.ssw-p',sec),N=items.length;if(!N)return;
  /* gallery (right): one button per item, using the item's first image */
  const r=document.createElement('div');r.className='ssw-r';r.setAttribute('aria-label',sec.dataset.galleryLabel||'Gallery');
  const tr=document.createElement('ol');tr.className='ssw-tr';r.appendChild(tr);
  const thumbs=items.map((p,i)=>{const im=$('.ssw-m img',p),li=document.createElement('li'),b=document.createElement('button');
    b.type='button';b.className='ssw-g';b.setAttribute('aria-label','Show '+(p.dataset.label||('item '+(i+1))));
    b.innerHTML=`<img src="${im?im.currentSrc||im.src:''}" alt="" loading="lazy" decoding="async" style="object-position:${im?im.style.objectPosition:''}"><span>${String(i+1).padStart(2,'0')}</span>`;
    li.appendChild(b);tr.appendChild(li);return b});
  const bar=document.createElement('div');bar.className='ssw-bar';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';
  sec.appendChild(r);sec.appendChild(bar);

  const tick=el=>{const n=+el.dataset.n,s=el.dataset.s||'',d=!Number.isInteger(n),v={v:0};g.killTweensOf(v);g.to(v,{v:n,duration:1.3,ease:'power2.out',onUpdate:()=>el.textContent=fmt(v.v,s,d)})};
  const zero=el=>el.textContent=fmt(0,el.dataset.s||'',!Number.isInteger(+el.dataset.n));
  let goTo=null;thumbs.forEach((t,i)=>t.addEventListener('click',()=>goTo&&goTo(i)));

  if(RM){return}
  const mm=g.matchMedia();
  mm.add('(min-width:1101px)',()=>{
    sec.classList.add('is-pin');let act=-1;
    const show=(i,dir,quiet)=>{if(i===act)return;const prev=items[act];act=i;const nx=items[i];
      items.forEach((c,k)=>{c.inert=k!==i;c.style.zIndex=k===i?2:1});thumbs.forEach((t,k)=>{t.classList.toggle('on',k===i);t.setAttribute('aria-current',k===i?'true':'false')});
      nx.classList.add('on');
      if(prev){const pv=$('.ssw-v',prev),pt=$$(TXT,prev);g.killTweensOf([pv,...pt]);
        /* outgoing: text clears first, then the image slides away under the incoming one */
        g.to(pt,{x:-40*dir,opacity:0,duration:.3,stagger:.015,ease:'power2.in'});
        g.to(pv,{xPercent:-22*dir,duration:.9,ease:'power3.inOut',onComplete:()=>{if(prev!==items[act]){prev.classList.remove('on');g.set([pv,...pt],{clearProps:'transform,opacity'})}}})}
      const v=$('.ssw-v',nx),txt=$$(TXT,nx),img=$('.ssw-m img',v),m2=$('.ssw-m2',v);
      g.killTweensOf([v,img,m2,...txt].filter(Boolean));g.set(v,{xPercent:0});
      if(quiet){g.set([v,...txt],{clearProps:'all'})}else{
        g.fromTo(v,{clipPath:dir>0?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.95,ease:'power3.inOut'});
        if(img)g.fromTo(img,{scale:1.14,xPercent:8*dir},{scale:1,xPercent:0,duration:1.2,ease:'power3.out'});
        if(m2)g.fromTo(m2,{yPercent:40,opacity:0},{yPercent:0,opacity:1,duration:.8,delay:.35,ease:'power3.out'});
        g.fromTo(txt,{x:48*dir,opacity:0},{x:0,opacity:1,duration:.7,stagger:.05,delay:.35,ease:'power3.out'})}
      $$('.ssw-n',nx).forEach(tick)};
    const mid=k=>{const t=thumbs[k].parentElement;return t.offsetTop+t.offsetHeight/2};
    const yTo=g.quickTo(tr,'y',{duration:.7,ease:'power3.out'});
    const place=()=>{if(act>=0)yTo(r.clientHeight/2-mid(act))};
    const pst=ST.create({trigger:sec,pin:true,start:'top top',end:()=>'+='+Math.round(Math.max(1,N-1)*innerHeight*.85),invalidateOnRefresh:true,
      onUpdate:s=>{const i=Math.min(N-1,Math.round(s.progress*(N-1)));if(i!==act){show(i,i>act?1:-1);place()}g.set($('i',bar),{scaleX:s.progress})},
      onRefresh:()=>place()});
    $$('.ssw-n',sec).forEach(zero);show(0,1,true);g.set(tr,{y:r.clientHeight/2-mid(0)});
    goTo=i=>{const y=pst.start+(pst.end-pst.start)*(N>1?i/(N-1):0)+2,l=window.crowdLenis;l?l.scrollTo(y,{duration:1.2}):scrollTo({top:y,behavior:'smooth'})};
    return()=>{sec.classList.remove('is-pin');goTo=null;items.forEach(c=>{c.inert=false;c.classList.remove('on');c.style.zIndex=''})}});
  mm.add('(max-width:1100px)',()=>{
    items.forEach(p=>{g.fromTo($('.ssw-v',p),{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 85%',once:true}});
      $$('.ssw-n',p).forEach(e=>{zero(e);ST.create({trigger:p,start:'top 70%',once:true,onEnter:()=>tick(e)})})})});
}
let tries=0;(function w(){const g=window.gsap,ST=window.ScrollTrigger;if(!g||!ST){if(tries++<60)setTimeout(w,100);return}
  g.registerPlugin(ST);$$('section.ssw').forEach(s=>setup(s,g,ST));addEventListener('load',()=>ST.refresh())})();
})();

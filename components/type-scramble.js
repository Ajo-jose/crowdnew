/* Cursor Scramble — body-copy reveal.
   Effect after "Cursor Scramble" from Codrops TextCharacterAnimations (MIT), after the SQNCR help panel by halfof8.
   Vanilla port, no GSAP/SplitText needed. Usage: add data-scramble to any text element.
   Plays once when scrolled into view; inside a .wp panel it replays each time the panel becomes .on.
   Options: data-scramble-delay="0.2" (seconds). Reduced motion: text is shown as-is. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const G='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>=+*';
const rg=()=>G[Math.random()*G.length|0];
const S={letter:.03,shuffle:.05,guesses:3,fade:4,blink:.25,blinks:2};
const css=document.createElement('style');
css.textContent='[data-scramble].ts-on{position:relative}[data-scramble].ts-on .ts-c{opacity:0}'+
'[data-scramble] .ts-w{display:inline-block;white-space:nowrap}'+
'.ts-t{position:absolute;left:0;top:0;white-space:nowrap;pointer-events:none;visibility:hidden;will-change:transform}'+
'.ts-g{opacity:.4}.ts-k{display:inline-block;width:.45em;height:.7em;margin-left:.06em;background:currentColor}';
document.head.appendChild(css);

function build(el){
  const txt=el.textContent.trim();el.setAttribute('aria-label',txt);
  el.textContent='';const chars=[];
  txt.split(/(\s+)/).forEach(tok=>{
    if(/^\s+$/.test(tok)){el.appendChild(document.createTextNode(' '));return}
    const w=document.createElement('span');w.className='ts-w';w.setAttribute('aria-hidden','true');
    [...tok].forEach(ch=>{const c=document.createElement('span');c.className='ts-c';c.textContent=ch;w.appendChild(c);chars.push(c)});
    el.appendChild(w)});
  const t=document.createElement('span');t.className='ts-t';t.setAttribute('aria-hidden','true');
  const g=document.createElement('span');g.className='ts-g';const k=document.createElement('span');k.className='ts-k';
  t.append(g,k);el.appendChild(t);el.classList.add('ts-on');
  return {el,chars,t,g,k,raf:0,done:false};
}
function stops(o){
  const b=o.el.getBoundingClientRect(),r=o.chars.map(c=>c.getBoundingClientRect()),l=r[r.length-1];
  const s=r.map(x=>({x:x.left-b.left,y:x.top-b.top}));s.push({x:l.right-b.left,y:l.top-b.top});return s}
function reset(o){cancelAnimationFrame(o.raf);o.chars.forEach(c=>c.style.opacity='');o.g.textContent='';o.t.style.visibility='hidden'}
function show(o){cancelAnimationFrame(o.raf);o.chars.forEach(c=>c.style.opacity=1);o.g.textContent='';o.t.style.visibility='hidden'}
function play(o,delay){
  reset(o);const st=stops(o),n=o.chars.length,t0=performance.now()+delay*1000;
  let head=0,lastSh=0,gl=Array.from({length:S.guesses},rg),endT=0;
  const place=h=>{const p=st[Math.min(h,n)];o.t.style.transform=`translate(${p.x}px,${p.y}px)`};
  const tick=now=>{
    const s=(now-t0)/1000;
    if(s<0){o.raf=requestAnimationFrame(tick);return}
    const h=Math.min(n,Math.floor(s/S.letter));
    if(h<n||!endT){
      o.t.style.visibility='visible';
      if(h!==head||now-lastSh>S.shuffle*1000){
        if(now-lastSh>S.shuffle*1000){gl=gl.map(rg);lastSh=now}
        for(let i=Math.max(0,head-S.fade);i<h;i++)o.chars[i].style.opacity=Math.min(1,(h-i)/S.fade);
        o.g.textContent=gl.slice(0,Math.min(S.guesses,n-h)).join('');head=h;place(h)}
      if(h>=n){endT=now}
    }else{
      const e=(now-endT)/1000;
      // last letters finish brightening, then the cursor blinks out
      for(let i=Math.max(0,n-S.fade);i<n;i++)o.chars[i].style.opacity=Math.min(1,(n-i+e/S.letter)/S.fade);
      o.g.textContent='';
      const b=Math.floor(e/S.blink);
      if(b>=S.blinks*2+1){show(o);return}
      o.k.style.opacity=b%2===0?1:0;
    }
    o.raf=requestAnimationFrame(tick)};
  o.k.style.opacity=1;o.raf=requestAnimationFrame(tick)}

function init(){
  const els=[...document.querySelectorAll('[data-scramble]')];if(!els.length||RM)return;
  const items=els.map(build);
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>items.forEach(o=>{if(o.playing)return}),200)});
  items.forEach(o=>{
    const d=parseFloat(o.el.dataset.scrambleDelay||0),panel=o.el.closest('.wp');o.playing=false;
    if(panel){
      let was=panel.classList.contains('on');if(was)play(o,d);
      new MutationObserver(()=>{const on=panel.classList.contains('on');if(on&&!was)play(o,d);if(!on&&was)reset(o);was=on}).observe(panel,{attributes:true,attributeFilter:['class']});
    }else{
      new IntersectionObserver((es,io)=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(o.el);play(o,d)}}),{threshold:.6}).observe(o.el);
    }});
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(init);else addEventListener('load',init);
})();
